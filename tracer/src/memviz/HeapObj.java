package memviz;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** A reachable heap object (instance, String or array). */
public record HeapObj(String kind, String id, String type, String display,
                      List<LocalVar> fields, List<Val> elements, int length) {

    public static HeapObj object(String id, String type, List<LocalVar> fields) {
        return new HeapObj("object", id, type, null, fields, null, 0);
    }

    public static HeapObj string(String id, String display) {
        return new HeapObj("string", id, "String", display, null, null, 0);
    }

    public static HeapObj array(String id, String type, List<Val> elements, int length) {
        return new HeapObj("array", id, type, null, null, elements, length);
    }

    public Map<String, Object> toMap() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("type", type);
        m.put("kind", kind);
        if (display != null) m.put("display", display);
        if (fields != null) {
            List<Map<String, Object>> fs = new ArrayList<>();
            for (LocalVar f : fields) {
                Map<String, Object> fm = new LinkedHashMap<>();
                fm.put("name", f.name());
                fm.put("value", f.val().toMap());
                fs.add(fm);
            }
            m.put("fields", fs);
        }
        if (elements != null) {
            List<Map<String, Object>> es = new ArrayList<>();
            for (Val v : elements) es.add(v.toMap());
            m.put("elements", es);
            m.put("length", length);
        }
        return m;
    }
}
