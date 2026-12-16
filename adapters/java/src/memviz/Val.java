package memviz;

import java.util.LinkedHashMap;
import java.util.Map;

/** A value stored in a local variable, object field or array slot. */
public record Val(String kind, String type, String value, String id, String display) {

    public static final Val NULL = new Val("null", null, null, null, null);

    public static Val primitive(String type, String value) {
        return new Val("primitive", type, value, null, null);
    }

    public static Val reference(String type, String id, String display) {
        return new Val("ref", type, null, id, display);
    }

    public String text() {
        if ("null".equals(kind)) return "null";
        if ("ref".equals(kind)) return display != null ? display : type + " #" + id;
        return value;
    }

    public Map<String, Object> toMap() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("kind", kind);
        if ("primitive".equals(kind)) {
            m.put("type", type);
            m.put("value", value);
        } else if ("ref".equals(kind)) {
            m.put("type", type);
            m.put("id", id);
            if (display != null) m.put("display", display);
        }
        return m;
    }
}
