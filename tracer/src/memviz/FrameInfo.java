package memviz;

import java.util.List;

public record FrameInfo(String cls, String method, int line, List<LocalVar> locals) {
}
