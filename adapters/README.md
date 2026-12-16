# Adapter 契约（多语言接入）

MemViz 的核心约定是：**追踪器（adapter）与查看器（viewer）只通过一份 trace JSON 通信**。
查看器不 import 任何语言实现、不执行用户代码，只消费 `meta + steps`；因此接入一门新语言 = 新增一个 `adapters/<lang>/` 目录，产出同样结构的 JSON。

## 1. CLI 约定（推荐）

```
memviz-adapter-<lang> --source <源文件> --out <trace.json> [其他语言专属参数]
```

- 退出码 `0`：成功，`--out` 写出完整 trace JSON（UTF-8）。
- 退出码非 `0`：编译 / 语法 / 运行时失败，诊断信息写到 stderr（建议同时输出 JSON 诊断，供 Web 端回显行号）。
- 不要依赖 `viewer/` 目录；adapter 应可独立运行。

## 2. Trace JSON 结构

```jsonc
{
  "meta": {
    "mainClass": "Main",          // 入口：类名 / 模块名 / 脚本名
    "language": "java",           // 可选：java / python / c / javascript …（用于查看器徽标）
    "adapter": "java-jdi",        // 可选：适配器标识，显示在查看器顶部
    "stepCount": 16,              // 必须等于 steps.length
    "truncated": false,           // 超过步数上限时为 true
    "source": "…完整源码…",       // 查看器左侧源码区直接展示
    "generatedAt": "2026-…Z",     // ISO-8601，可选
    "regions": [                  // 区域声明：数量 / 顺序 / 标签 / 颜色 / 列数全由 adapter（语言内存模型）决定；无固定格数/基准容量
      { "slot": "stack",  "kind": "frames",   "tag": "STACK", "name": "调用栈", "cols": 3 },
      { "slot": "heap",   "kind": "objects",  "tag": "HEAP",  "name": "堆",     "cols": 4 },
      { "slot": "static", "kind": "bindings", "tag": "DATA",  "name": "静态区",  "cols": 1, "color": "#aa96f5" }
    ],
    "memory": {                   // 可选：运行时 / 系统给程序的最大内存上限；显示在状态条提示中
      "maxBytes": 6442450944,
      "source": "JVM 最大堆 -Xmx（MaxHeapSize）"
    },
    "config": {
      "cellBytes": 16384,         // 单个格子大小 = 操作系统内存管理最小单位（内存页），必须与 pageBytes 一致
      "cellUnit": "页",           // 格子显示单位（page 可选；缺省为"格"）
      "pageBytes": 16384,         // OS 页大小：Python/C 用 os.sysconf('SC_PAGE_SIZE')，Java/JS 用 getconf PAGESIZE（Linux 常见 4096，macOS arm64 16384）
      "referenceBytes": 4,        // 引用 / 指针宽度（字节）
      "objectHeaderBytes": 12,    // 对象头字节
      "arrayHeaderBytes": 16,     // 数组 / slice / list 头字节
      "frameHeaderBytes": 8,      // 栈帧头块字节（查看器按 ceil(frameHeaderBytes / cellBytes) 跨格）
      "objectAlignment": 8,       // 对象对齐（字节），未用尽的尾格显示“对齐 填充”
      "typeBytes": { "long": 8, "double": 8, "int": 4, "short": 2, "byte": 1, "char": 2, "boolean": 1 },
      "compressedOops": true,     // Java 兼容字段，可省略；省略时按 referenceBytes 推断
      "arch": "64", "endianness": "little"
    }
  },
  "steps": [ {
    "index": 0,
    "line": 6,                    // 当前源码行（“即将执行这一行之前”的状态）
    "cls": "Main",
    "method": "main",
    "frames": [ {                 // frames[0] = 当前栈顶帧；查看器按 main → callee 自上而下排
      "class": "Main", "method": "main", "line": 6,
      "locals": [ { "name": "args", "value": <Value> } ]
    } ],
    "heap": [ <HeapObject> ],     // 当前可达对象（含数组 / 字符串等）
    "statics": { "Main.count": <Value> },
    // 可选：按区域 slot 精确提供数据（任意数量的区域 / 多个 bindings 区 / 任意 slot 名）
    // "regions": { "stack": [...frames], "heap": [...objects], "static": {...bindings} }
    "events": [ { "type": "…", "text": "人类可读的一句话", "…": "可选字段" } ]
  } ]
}
```

### Region 声明（`meta.regions`）

- 查看器**不预设区域数量、顺序或名字**：`regions` 数组就是从左到右的完整区域列表（1 个、2 个、4 个或更多均可），每个区域独立声明标签、名称、配色与列宽；不再要求 `stack` / `heap` 必选，也不再强制第三区叫 `static`。
- **每格 = 1 个 OS 内存页，格数不固定、按实际内容动态分配**：不声明 `baseCells` / 固定容量；`cellBytes` 必须等于 `pageBytes`（操作系统内存管理最小单位），`cellUnit: "页"`；payload 字节仍写在各 `*Bytes` / `typeBytes` 中，查看器按 `ceil(字节 / 页大小)` 换算格数（子页对象头/字段/元素各占 1 页）。`frames` / `objects` 区域按 `ceil(本步已用页格数 / cols)` 行 × `cols` 列分配（最多只有行尾不足一行的 `空闲` 余位），`bindings` 区域按字段实际页格数竖排；空区域仍渲染一行空闲页格（`0/cols 页`）。**各区域框不等高**：高度 = 自身格行数 × 格高（顶部对齐、独立收尾），不随最长区域拉伸。表头只显示专业名称（26px 细条）。
- `slot` 是任意唯一标识；`kind` 选择渲染原语：
  - `frames`：调用栈帧容器（帧头 + 帧内变量槽）。
  - `objects`：对象 / 数组 / 字符串容器（对象头 / 数组头 + 字段 / 元素格）。
  - `bindings`：竖向排列的命名值（全局 / 静态 / 寄存器等；数据可为对象映射或 `[{name,value}]`）。
- 数据取值顺序：优先 `step.regions[slot]`（适用于任意 slot、同一 `kind` 多个区域）；否则按 `kind` 回退到旧字段 `step.frames` / `step.heap` / `step.statics`；完全没有 `meta.regions` 的旧 trace 才回退到默认三区。
- 未给 `tag` / `name` / `cols` / `color` 时按 `kind` 取默认值；`color` 为十六进制（3 或 6 位），自动派生边框、表头底色、区域底色与格子染色。表头只显示 `name`（建议用 `线程栈 / 堆 / 元空间 / 全局区 / 静态区 / 全局环境` 这类专业名称，简洁即可），`tag` 与用量统计不再铺在表头，统计保留在悬停提示里。
- 示例：只有寄存器和堆的语言可只声明 `[{slot:"reg",kind:"bindings"...},{slot:"heap",kind:"objects"...}]`；有多个全局表时可声明多个 `bindings` 区并用各自的 `slot` 在 `step.regions` 中取数。

### 运行时最大内存（`meta.memory`）

- `maxBytes`：程序本次运行时**系统 / 运行时给它的最大内存上限**（字节，信息性字段）：Java `MaxHeapSize`、Node/V8 `heap_size_limit`、Python/C cgroup → `RLIMIT_AS` → 物理内存。查看器将其显示在左上角状态条提示中；**画布容量本身取本次运行期间系统实际分配页数的峰值**（所有步骤中所有区域实际占用页格之和的最大值），右侧 `空闲内存` 区显示 `峰值 − 本步已用` 个真实空闲页格（同尺寸、可点击）；峰值步骤时为空。
- 建议探测方式（当前实现）：
  - Java：`-XX:+PrintFlagsFinal` 的 `MaxHeapSize`（与目标相同 JVM 参数），缺失时 `Runtime.maxMemory()`。
  - Python / C：cgroup v2 `memory.max` → cgroup v1 `memory.limit_in_bytes` → `RLIMIT_AS` → `sysconf` 物理内存（Docker 中自动反映容器内存限额）。
  - JavaScript：`v8.getHeapStatistics().heap_size_limit`。
- 可省略：`memory` 只影响状态条提示，不影响画布容量（容量由 trace 各步实际页格峰值决定）；若填写，`source` 会显示在状态条提示中，建议写清口径（最大堆 / V8 堆上限 / 物理内存 / 容器限额）。

### Value

| kind | 形状 | 示例 |
|---|---|---|
| `primitive` | `{ "kind": "primitive", "type": "int", "value": "42" }` | `value` 用字符串，避免精度 / 格式化问题 |
| `ref` | `{ "kind": "ref", "type": "User", "id": "41", "display": "User" }` | `id` 必须是 `heap[].id` 中存在的稳定逻辑 ID；`display` 可选 |
| `null` / 空引用 | `{ "kind": "null" }` | Python `None`、JS `null` 等 |

### HeapObject

```jsonc
{ "id": "41", "type": "User", "kind": "object", "fields": [ { "name": "name", "value": <Value> } ] }
{ "id": "38", "type": "int[]", "kind": "array", "length": 4, "elements": [ <Value>, … ] }
{ "id": "40", "type": "String", "kind": "string", "display": "\"Tom\"" }
```

- 当前查看器支持四种 `kind`：`object`（字段列表）、`array`（长度 + 有序元素列表）、`set`（长度 + 无序元素列表，按元素格展示、不参与索引游标）、`string`（单个显示值）。
- `id` 只需在**同一份 trace 内稳定**、全局唯一；**不是真实内存地址**（Java 用 `uniqueID()`）。C/C++ 等若要用真实地址，也放入 `id` 字符串，并建议在 `meta.config` 标注 `addressable: true` 与 `pointerBytes`。

### 事件

`events[].type` 建议使用：

- `call` / `return`：压栈 / 弹栈（查看器据此做新帧落入 / 旧帧残影动画）
- `local`：局部变量变化（`{ frame, name, from, to }`，其中 `frame` 是 `frames` 下标）
- `field`：对象字段变化（`{ id, field, from, to }`）
- `static`：静态 / 全局变量变化（`{ name, from, to }`）
- `new`：新对象进入堆（`{ id }`，就地高亮新容器）
- `gc`：对象变为不可达（`{ id }`；是“可达性推断”，不要求真实 GC 触发）
- `step`：其他无专属动画的步骤说明

`text` 会显示在查看器底部的事件条里，写清楚“这一步发生了什么”。

### 不变量（验证脚本与查看器依赖）

1. `meta.stepCount === steps.length`；`meta.truncated` 标明是否因达到上限截断。
2. 每一步的 `frames` 至少 1 帧；`frames[0]` 是当前执行帧（栈顶）。
3. 每个 `ref` 的 `id` 要么出现在同一步 `heap` 中，要么该对象已在更早的帧中出现（可达性由 adapter 负责，BFS 覆盖栈帧 locals / `this`、静态字段、对象字段和数组元素）。
4. 可选的 `meta.config.typeBytes` 用字节声明各原始类型宽度；查看器按 `ceil(typeBytes / cellBytes)` 换算跨格数（未声明时 `long` / `double` 兜底 2 格，其余 1 格；1 格 = 4B）。
5. 步数、单步对象数、数组元素数、字段数应有上限（当前 Java adapter 默认 400 步 / 200 对象 / 100 元素 / 40 字段），避免 trace 过大。

## 3. 当前 Java adapter（示例实现）

- 位置：`adapters/java/src/memviz/`（`Tracer`、`Snapshotter`、`Json` 等，无第三方依赖）。
- 采集：JDK JDI（JDWP attach、`MethodEntry` 后 `StepRequest(STEP_LINE, STEP_INTO)`、快照 `locals / this` + 可达堆图 + 静态字段、前后快照 diff）。
- 配置：执行 `java -XX:+PrintFlagsFinal -version`（与目标相同参数）读取 `UseCompressedOops / UseCompressedClassPointers / ObjectAlignmentInBytes` 后写入 `meta.config`。
- 运行：`./scripts/run.sh <示例>`（编译 adapter → 采集 `out/trace-*.json` → `viewer/build-preview.mjs` 生成自包含预览）。

### 当前 Python adapter（基础版，已实现）

- 位置：`adapters/python/memviz_py_adapter.py`（仅标准库，Python 3.10+）。
- 采集：`sys.settrace` 的 `line` / `return` 事件（跳过类体帧），模块帧 + 用户函数帧一起入栈帧列表；局部变量取 `f_locals`（3.13 含闭包自由变量），模块级全局变量进静态区；从栈帧/全局出发做可达性 BFS 收集 `str / list / tuple / dict / set / frozenset / __dict__ 实例 / __slots__ 实例 / 闭包函数`，循环引用安全；`return` 事件补齐逐帧弹栈（`return ... f(...)` 单行链也能看到逐层回收）。
- 扩展对象：`dict` 用键作字段名（新增/删除键会发 `field` 事件）；`set/frozenset` 输出 `kind: "set"`（按 `(类型, repr)` 排序展示，新增/删除元素发 `field` 事件）；闭包函数输出 `type: "function <name>"` 对象，字段 `cell <freevar>` 指向共享 cell 值；类数据属性进静态区 `Class.attr`（方法/描述符/dunder 跳过），修改发 `static` 事件。
- 配置（写入 `meta.config`）：`cellBytes/pageBytes = os.sysconf('SC_PAGE_SIZE')`、`cellUnit: "页"`（1 格 = 1 个 OS 内存页）；payload 字节：`referenceBytes: 8`、`objectHeaderBytes: 16`、`arrayHeaderBytes: 32`、`frameHeaderBytes: 16`、`objectAlignment: 16`、`typeBytes: { int: 8, float: 8, bool: 8 }`（小于一页 → 各占 1 页格）。
- 运行：`./scripts/run-python.sh traverse|recursion|reference|closure|class` → `out/trace-py-*.json` + `out/preview-py-*.html`（5 个示例）。
- 已知限制：单文件、主线程、仅源文件内帧；`int/float` 简化为 8B 原始值槽（CPython 里它们是对象）；`set` 元素顺序按排序展示、无集合语义顺序；不建模生成器帧、装饰器描述符内部；`id` 为首次出现顺序的逻辑 ID，不是真实地址；默认 400 步 / 200 对象 / 10 秒，超限置 `truncated: true`。

### 当前 C adapter（基础版，已实现）

- 位置：`adapters/c/memviz_c_adapter.py`（CLI 包装器，`cc -g -O0` 编译）+ `adapters/c/trace_lldb.py`（在 LLDB 内执行的驱动）。
- 采集：对源码每一行创建 LLDB 断点；在 `malloc` 上设断点记录请求字节数，`StepOut` 读取返回地址登记为 malloc 块；每行暂停读取栈帧参数/已声明局部变量、全局/静态变量、指针指向的 malloc 块/字符串并编码；逐行 diff 产出事件。
- 区域：`栈`（cols 3，帧头 16B/4 格自动扩为 4 列）、`堆`（cols 4）、`静态区`（cols 1）。
- 配置：`cellBytes/pageBytes = os.sysconf('SC_PAGE_SIZE')`、`cellUnit: "页"`；payload 字节：`referenceBytes 8`、`objectHeaderBytes 16`（malloc 块头）、`arrayHeaderBytes 16`、`frameHeaderBytes 16`、`objectAlignment 16`、`typeBytes {char:1, short:2, int:4, long:8, float:4, double:8, bool:1, pointer:8}`（子页项各占 1 页格）。
- 运行：`./scripts/run-c.sh traverse|reference`。
- 已知限制：单文件；需要 `cc`/`clang` 与 LLDB（含 Python 脚本支持）；只跟踪 `malloc`；x86-64 / arm64；局部/全局聚合变量展开为 `name.field` / `name[i]` 槽位；同一行声明在下一步才可见。

### 当前 JavaScript adapter（基础版，已实现）

- 位置：`adapters/js/memviz_js_adapter.mjs`（Node 18+，零依赖）。
- 采集：子进程 `node --inspect-brk` 运行源码，adapter 通过 CDP WebSocket 附着；`Debugger.stepInto` 逐行暂停并跳过 Node 内部脚本帧；读取 callFrames 的 local/block 作用域与底层 CommonJS 模块作用域；页面内编码器用 WeakMap/Map 分配稳定逻辑 ID，递归编码原始值、字符串、数组、Set、Map、Date、RegExp、Error、函数与普通对象；`return`/调用通过帧数变化发事件。
- 区域：`调用栈`（cols 3）、`堆`（cols 4）、`全局环境`（cols 1，顶层模块数据绑定；模块函数声明跳过）。
- 配置：`cellBytes/pageBytes = getconf PAGESIZE`（回退 4096）、`cellUnit: "页"`；payload 字节：`referenceBytes 8`、`objectHeaderBytes 16`、`arrayHeaderBytes 32`、`frameHeaderBytes 16`、`objectAlignment 8`、`typeBytes {int:8, float:8, boolean:4, undefined:4, bigint:8, symbol:4}`（子页项各占 1 页格）。
- 运行：`./scripts/run-js.sh traverse|reference`。
- 已知限制：单文件 CommonJS 风格脚本；标准 Inspector 不暴露闭包环境（函数显示为堆对象）；getter 属性跳过；Map 键字符串化；主线程。

## 4. 接入新语言的建议顺序

1. 先实现“单步快照 + 变量 / 引用 / 堆图”跑通一份 `trace.json`，用 `node viewer/build-preview.mjs <trace.json> <out.html>` 直接在查看器里看效果。
2. 补 `call / return / local / field / new / gc` 事件与 `meta.config.typeBytes` / 对齐等尺寸配置。
3. 在 `scripts/verify.mjs` 与 `.github/workflows/ci.yml` 加入该语言的示例校验；在 `web/index.html` 与 README 增加入口。

### 候选实现路径（待做）

| 语言 | 采集机制 | 状态 |
|---|---|---|
| Python | `sys.settrace` + 帧 locals / 可达对象 BFS | **已实现基础版**（`adapters/python`，dict/set/闭包/类属性/`__slots__`） |
| C | LLDB 行断点 + malloc 断点 | **已实现基础版**（`adapters/c`；GDB 驱动/`calloc`/DWARF 细节待补） |
| JavaScript | Node `--inspect-brk` + CDP 行级单步 | **已实现基础版**（`adapters/js`；闭包环境不可见，仅函数对象/属性） |
| C++ / Go / Rust … | 调试器 + DWARF / IR 插桩 | 待做 |
| 其他（Rust / Go …） | 调试器或 IR 插桩 | 按同一 trace JSON 输出 |

> 查看器现已支持无限画布平移 / 缩放 / 适应，按 `meta.config` 动态换算格宽/帧头/类型宽度，以 OS 内存页为格子（`cellBytes/pageBytes/cellUnit`），按 `meta.regions` 完全动态渲染区域（任意数量/顺序/`slot`/标签/配色/列数，`frames`/`objects`/`bindings` 任意组合，格数按每步实际占用动态分配、不固定 64 格），以运行分配峰值的真实空闲页格显示空闲区，并支持点击任意格子查看内容与格子大小（Java/C/Python/JS 共用同一份 viewer）。
> 仍需泛化的待办：真实指针地址 vs 逻辑 `#id` 的 UI 尚未区分、并发/线程视图未建模、DWARF/复杂类型布局待补；新语言 adapter 可按现有字段先跑通，再一起补齐。
