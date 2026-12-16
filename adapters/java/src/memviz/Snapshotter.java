package memviz;

import com.sun.jdi.AbsentInformationException;
import com.sun.jdi.ArrayReference;
import com.sun.jdi.BooleanValue;
import com.sun.jdi.ByteValue;
import com.sun.jdi.CharValue;
import com.sun.jdi.DoubleValue;
import com.sun.jdi.Field;
import com.sun.jdi.FloatValue;
import com.sun.jdi.IncompatibleThreadStateException;
import com.sun.jdi.IntegerValue;
import com.sun.jdi.LocalVariable;
import com.sun.jdi.Location;
import com.sun.jdi.LongValue;
import com.sun.jdi.ObjectCollectedException;
import com.sun.jdi.ObjectReference;
import com.sun.jdi.PrimitiveValue;
import com.sun.jdi.ReferenceType;
import com.sun.jdi.ShortValue;
import com.sun.jdi.StackFrame;
import com.sun.jdi.StringReference;
import com.sun.jdi.ThreadReference;
import com.sun.jdi.Value;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Captures one memory snapshot at a JDI suspend point:
 * stack frames (locals + this), the heap graph reachable from them, and static fields.
 */
public class Snapshotter {

    private static final int MAX_OBJECTS = 200;
    private static final int MAX_ARRAY = 100;
    private static final int MAX_FIELDS = 40;

    private final boolean verbose;

    public Snapshotter(boolean verbose) {
        this.verbose = verbose;
    }

    private void skipped(int step, String location, Exception error) {
        if (verbose) System.err.printf("[trace] step=%d skipped %s: %s%n", step, location, error);
    }

    public Snapshot capture(ThreadReference thread, ReferenceType mainRt, int step) throws IncompatibleThreadStateException {
        Snapshot snap = new Snapshot();
        List<StackFrame> frames = thread.frames();
        List<ObjectReference> roots = new ArrayList<>();
        Set<ReferenceType> userTypes = new LinkedHashSet<>();
        if (mainRt != null && !isJdk(mainRt.name())) userTypes.add(mainRt);

        for (int i = 0; i < frames.size(); i++) {
            StackFrame frame = frames.get(i);
            Location loc = frame.location();
            ReferenceType declaring = loc.declaringType();
            if (i == 0) {
                snap.line = loc.lineNumber();
                snap.cls = simple(declaring.name());
                snap.method = loc.method().name();
            }
            if (!isJdk(declaring.name())) userTypes.add(declaring);

            List<LocalVar> locals = new ArrayList<>();
            try {
                List<LocalVariable> vars = frame.visibleVariables();
                Map<LocalVariable, Value> values = frame.getValues(vars);
                for (LocalVariable v : vars) {
                    Value val = values.get(v);
                    locals.add(new LocalVar(v.name(), toVal(val)));
                    if (val instanceof ObjectReference o) roots.add(o);
                }
            } catch (AbsentInformationException e) {
                skipped(step, loc + " locals", e);
            }
            try {
                ObjectReference th = frame.thisObject();
                if (th != null) {
                    locals.add(0, new LocalVar("this", toVal(th)));
                    roots.add(th);
                }
            } catch (Exception e) {
                skipped(step, loc + " this", e);
            }
            snap.frames.add(new FrameInfo(simple(declaring.name()), loc.method().name(), loc.lineNumber(), locals));
        }

        for (ReferenceType rt : userTypes) {
            for (Field f : rt.fields()) {
                if (!f.isStatic() || f.isSynthetic()) continue;
                try {
                    Value v = rt.getValue(f);
                    snap.statics.put(simple(rt.name()) + "." + f.name(), toVal(v));
                    if (v instanceof ObjectReference o) roots.add(o);
                } catch (Exception e) {
                    skipped(step, rt.name() + "." + f.name(), e);
                }
            }
        }

        LinkedHashMap<String, HeapObj> heap = new LinkedHashMap<>();
        Deque<ObjectReference> queue = new ArrayDeque<>(roots);
        while (!queue.isEmpty() && heap.size() < MAX_OBJECTS) {
            ObjectReference o = queue.poll();
            String id = String.valueOf(o.uniqueID());
            if (heap.containsKey(id)) continue;
            ReferenceType rt = o.referenceType();
            String typeName = simple(rt.name());

            if (o instanceof StringReference sr) {
                String text;
                try {
                    text = sr.value();
                } catch (ObjectCollectedException e) {
                    text = "?";
                }
                heap.put(id, HeapObj.string(id, "\"" + text + "\""));
                continue;
            }

            if (o instanceof ArrayReference ar) {
                int total = ar.length();
                int n = Math.min(total, MAX_ARRAY);
                List<Value> vals = ar.getValues(0, n);
                List<Val> els = new ArrayList<>(n);
                for (int i = 0; i < n; i++) {
                    Value ev = vals.get(i);
                    els.add(toVal(ev));
                    if (ev instanceof ObjectReference eo) queue.add(eo);
                }
                heap.put(id, HeapObj.array(id, typeName, els, total));
                continue;
            }

            List<LocalVar> fields = new ArrayList<>();
            if (!isJdk(rt.name())) {
                for (Field f : rt.allFields()) {
                    if (f.isStatic() || f.isSynthetic()) continue;
                    if (fields.size() >= MAX_FIELDS) break;
                    try {
                        Value fv = o.getValue(f);
                        fields.add(new LocalVar(f.name(), toVal(fv)));
                        if (fv instanceof ObjectReference fo) queue.add(fo);
                    } catch (Exception e) {
                        skipped(step, typeName + "#" + id + "." + f.name(), e);
                    }
                }
            }
            heap.put(id, HeapObj.object(id, typeName, fields));
        }
        snap.heap = heap;
        return snap;
    }

    private static Val toVal(Value v) {
        if (v == null) return Val.NULL;
        if (v instanceof PrimitiveValue pv) {
            String type = pv.type().name();
            String value;
            if (pv instanceof BooleanValue x) value = String.valueOf(x.value());
            else if (pv instanceof ByteValue x) value = String.valueOf(x.value());
            else if (pv instanceof ShortValue x) value = String.valueOf(x.value());
            else if (pv instanceof IntegerValue x) value = String.valueOf(x.value());
            else if (pv instanceof LongValue x) value = String.valueOf(x.value());
            else if (pv instanceof FloatValue x) value = String.valueOf(x.value());
            else if (pv instanceof DoubleValue x) value = String.valueOf(x.value());
            else if (pv instanceof CharValue x) value = "'" + x.value() + "'";
            else value = pv.toString();
            return Val.primitive(type, value);
        }
        if (v instanceof StringReference sr) {
            String text;
            try {
                text = sr.value();
            } catch (ObjectCollectedException e) {
                text = "?";
            }
            return Val.reference("String", String.valueOf(sr.uniqueID()), "\"" + text + "\"");
        }
        if (v instanceof ObjectReference o) {
            return Val.reference(simple(o.referenceType().name()), String.valueOf(o.uniqueID()), null);
        }
        return Val.NULL;
    }

    private static String simple(String name) {
        int arr = name.indexOf('[');
        if (arr >= 0) return simple(name.substring(0, arr)) + name.substring(arr);
        int dot = name.lastIndexOf('.');
        return dot >= 0 ? name.substring(dot + 1) : name;
    }

    private static boolean isJdk(String name) {
        return name.startsWith("java.") || name.startsWith("javax.") || name.startsWith("jdk.")
                || name.startsWith("sun.") || name.startsWith("com.sun.");
    }
}
