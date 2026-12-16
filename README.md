# MemViz · 多语言运行时内存可视化

一个**语言无关**的运行时内存可视化内核：各语言的 **adapter** 把真实执行过程转成同一份 trace JSON，语言无关的查看器再把每一步的**栈帧、堆对象、引用与静态区**画成可交互的**无限画布内存板**：格数按实际占用动态分配，并对照运行时上报的最大内存显示已分配与空闲区域。目标用户是计算机系统课学生与编程初学者，用来直观看到变量 / 对象在哪里、属于谁、每一步怎么变。

- **统一模型**：`Region / Frame / Variable / Object / Event`，与语言无关；**单个格子 = 操作系统内存管理最小单位（内存页）**：adapter 用 `os.sysconf('SC_PAGE_SIZE')` / `getconf PAGESIZE` 探测（Linux 常见 4 KiB，macOS arm64 16 KiB），写入 `meta.config.cellBytes` / `pageBytes` 并标注 `cellUnit: "页"`；payload 字节仍由 `referenceBytes / objectHeaderBytes / arrayHeaderBytes / frameHeaderBytes / typeBytes` 给出，查看器按 `ceil(字节 / 页大小)` 换算占用格数。按 `meta.regions` 适配不同语言的内存模型（各区域按实际占用动态分配格数；schema 见下文）。
- **已接入 adapter（15 份示例）**：
  - **Java**（`adapters/java`，JDK JDI 真实执行追踪）——6 份示例；
  - **Python（基础版）**（`adapters/python`，`sys.settrace` 行级追踪 + 可达性 BFS）——5 份示例（遍历、递归、引用与对象、闭包 cell、类属性 / `__slots__` / dict / set）；
  - **C（基础版）**（`adapters/c`，LLDB 行断点 + `malloc` 断点）——2 份示例（`malloc` 数组遍历 / 结构体指针、别名、字符串、全局变量）；
  - **JavaScript（基础版）**（`adapters/js`，Node.js Inspector 子进程单步）——2 份示例（数组遍历与游标 / 对象、Set、模块全局环境）。
- **无限画布 + 内存页格子 + 点击查看**：查看器是可拖拽平移、滚轮 / 双指缩放、双击适应的无限画布；**画布容量 = 本次运行期间系统实际分配的页数峰值**（每步所有区域实际占用页数之和，取全 trace 最大值），右侧 `空闲内存` 区显示 `峰值 − 本步已用` 个真实空闲页格，每步分配变化时自动增减；左上角状态条显示 `1 页 = 16.0 KB · 峰值分配 N 页 · 本步已用 M 页 · 空闲 K 页`，运行时/系统上限（`meta.memory`：Java `-Xmx`、V8 `heap_size_limit`、cgroup/物理内存）保留在提示中。**点击任意格子**（变量/帧头/对象头/字段/数组元素/静态项/空闲格/对齐填充）弹出详情：存放内容、格子大小（1 页 = OS 页大小）、所在区域。所有内存格统一 58px 高、4px 间距，区域框高只由本步实际占用的格行数决定；**区域表头是 26px 细条，只写专业名称**（线程栈 / 堆 / 元空间 / 全局区 / 静态区 / 全局环境 / 空闲内存）。
- **内存模型完全由 adapter 驱动（不是固定三区）**：区域数量、顺序、`slot` 标识、标签、名称、配色、列数和渲染类型全部由 adapter 在 `meta.regions` 中声明（**不设固定格数/基准容量**，每个区域的格数按该步实际内容动态分配），查看器不再写死 `stack / heap / static` 或固定配色；没有区域数量/顺序限制、也不再强制补全 `stack` / `heap`（只声明 1 个或 4 个、换顺序、换配色均可）。当前四个 adapter 都声明了 3 个区域，但第三区语义不同：Java `META 元空间`、Python `GLOBAL 全局区`、C `DATA 静态区`、JS `GLOBAL 全局环境`。详见下文“区域模型”与 [adapters/README.md](adapters/README.md)。

![内存板预览](docs/preview.svg)

> TraverseDemo 第 10 步（Java adapter 产出）：无限画布中整块连续内存板由蓝 / 青绿 / 紫三色外框紧贴划分，右侧 `FREE` 空闲区对照 JVM `-Xmx` 上限（6.00 GB）显示本步已分配 76 B 与空闲；栈帧框包住自己的变量，数组框包住数组头和连续元素格。

**在线示例**（GitHub Pages）：
Java：[数组遍历](https://memviz.movtrue.com/preview-traverse.html) · [递归压栈/弹栈](https://memviz.movtrue.com/preview-recursion.html) · [指针压缩开](https://memviz.movtrue.com/preview-size.html) · [指针压缩关](https://memviz.movtrue.com/preview-size-nooops.html)
Python：[遍历（游标 i）](https://memviz.movtrue.com/preview-py-traverse.html) · [递归 fact(4)](https://memviz.movtrue.com/preview-py-recursion.html) · [引用与对象](https://memviz.movtrue.com/preview-py-reference.html) · [闭包 cell](https://memviz.movtrue.com/preview-py-closure.html) · [类属性 / dict / set](https://memviz.movtrue.com/preview-py-class.html)
C：[malloc 数组遍历](https://memviz.movtrue.com/preview-c-traverse.html) · [结构体指针与全局区](https://memviz.movtrue.com/preview-c-reference.html)
JS：[数组遍历与游标](https://memviz.movtrue.com/preview-js-traverse.html) · [对象 / Set / 全局环境](https://memviz.movtrue.com/preview-js-reference.html)
· [项目主页](https://memviz.movtrue.com/)

## 状态与路线

- **已完成**：Java adapter（JDI 真实执行追踪、可达堆图、事件 diff、操作数栈桥接）；Python adapter 基础版（`sys.settrace`、dict/set/闭包 cell/类属性/`__slots__`、返回逐帧弹栈）；C adapter 基础版（LLDB 行断点 + malloc 断点、栈帧/局部/全局、malloc 堆块、结构体/数组/字符串）；JavaScript adapter 基础版（Node Inspector 行级单步、对象/数组/Set/Map/函数、模块全局环境）；语言无关查看器（**完全由 `meta.regions` 驱动的动态区域数量/顺序/标签/配色/列数/渲染类型与按实际占用动态分配的格数**、**无限画布拖拽 / 缩放 / 适应（画布背景与空闲区全部铺满内存块）、`meta.memory` 运行时最大内存与 `FREE` 空闲区**、容器包住自己的格子、按 `meta.config` 跨格、动画、数组游标、set 元素格、悬停高亮）；15 份示例 + Java 对照；GitHub Actions CI 自动回归全部 trace 与预览。
- **已完成（基础版）**：Web 在线编程环境——`web/ide.html` 编辑器 + `server/server.mjs` 运行服务、Docker 沙箱（无网络 / 只读根 / 非 root / 资源与超时限制）、python + java 在线运行、编译/语法错误回显、运行结果内嵌查看器、`/s/<id>` 分享链接。
- **下一步（进行中）**：在线环境部署与打磨（持久化 / 分享过期清理 / 登录配额）、把 C / JS 也接入在线沙箱；继续完善各 adapter（Python 生成器/异常栈、C calloc/realloc 与数组表达式、JS 闭包环境）。
- **之后**：更多语言（C++ / Go / Rust 等）、更多教学主题（值传递 vs 引用传递、GC 可达性、常量池、集合内部结构）；VS Code 扩展薄壳、多文件源码与返回值展示。

## 目录

```
mem-viz/
├── adapters/
│   ├── README.md             # adapter 契约：trace JSON、meta.regions、如何接入新语言
│   ├── java/src/memviz/      # Java adapter（纯 JDK，无第三方依赖）
│   │   ├── Tracer.java       # CLI：编译 → JDWP 启动 → JDI 单步 → 输出 trace
│   │   ├── Snapshotter.java  # 单步快照：栈帧 locals/this、可达堆图、静态字段
│   │   ├── Val / FrameInfo / HeapObj / LocalVar / Snapshot
│   │   └── Json.java         # 极简 JSON 序列化
│   ├── python/memviz_py_adapter.py  # Python adapter（基础版）：sys.settrace 行级追踪
│   ├── c/memviz_c_adapter.py        # C adapter 包装器：cc 编译 + 调用 LLDB
│   ├── c/trace_lldb.py              # LLDB 驱动：行断点 / malloc 断点 / 帧与全局变量编码
│   └── js/memviz_js_adapter.mjs     # JS adapter：Node --inspect-brk 子进程 + CDP 单步
├── samples/                  # Java adapter 示例
│   ├── ReferenceDemo.java    # 构造器、别名引用、字段修改、静态字段、置 null
│   ├── ArrayDemo.java        # 数组创建、逐格写入、for 遍历（索引游标移动）
│   ├── SizeDemo.java         # int/long/double/boolean 变量与对象、静态 long（块跨度差异）
│   ├── RecursionDemo.java    # fact(4) 递归——5 帧逐层压栈、逐层弹栈
│   └── TraverseDemo.java     # 求最大值与和的 for 遍历——游标 i 1→3、max/sum 变化
├── samples/python/           # Python adapter 示例
│   ├── traverse_demo.py      # list 创建 + for 遍历（游标 i 1→3）
│   ├── recursion_demo.py     # fact(4) 递归——6 帧逐层压栈、逐帧弹栈
│   ├── reference_demo.py     # 对象(User)、别名引用、字段修改、置 None
│   ├── closure_demo.py       # 闭包：两个独立 function/cell 对象、nonlocal 修改共享 cell
│   └── class_demo.py         # 类属性 Counter.total、__slots__ 实例、dict 字段更新、set 增元素
├── samples/c/                # C adapter 示例
│   ├── traverse_demo.c       # malloc int[4] + for 遍历（游标 i）
│   └── reference_demo.c      # 结构体指针、别名、字符串指针、全局 counter
├── samples/js/               # JS adapter 示例
│   ├── traverse_demo.js      # 数组遍历与游标 i，模块全局 lastSum
│   └── reference_demo.js     # 对象别名/字段修改、Set、模块全局 totalBirthdays
├── viewer/
│   ├── index.html            # 语言无关内存板查看器（容器嵌套 + 按配置跨格 + 动画）
│   └── build-preview.mjs     # 把任意 trace.json 内嵌成自包含的 preview.html
├── server/
│   ├── server.mjs            # 零依赖 Node HTTP 服务：静态页 / API / 分享页
│   ├── sandbox.mjs           # Docker 沙箱执行（python / java adapter），支持本地调试回退
│   └── test.mjs              # 在线环境集成测试（运行、分享、错误、限额）
├── web/
│   ├── index.html            # 演示站首页
│   └── ide.html              # 在线编程页（编辑器 + 运行 + 内嵌内存板 + 分享）
├── scripts/run.sh            # Java adapter：编译 → 追踪示例 → 生成 preview
├── scripts/run-python.sh     # Python adapter（traverse/recursion/reference/closure/class）
├── scripts/run-c.sh          # C adapter（traverse/reference）
├── scripts/run-js.sh         # JS adapter（traverse/reference）
├── scripts/verify.mjs        # 校验全部 15 份 trace 步数、config、regions 与内嵌预览
├── web/index.html            # 演示站首页（GitHub Pages）
├── docs/preview.svg          # README 预览截图
├── .github/workflows/        # CI（追踪 + 校验）与 Pages 部署
├── out/                      # 提交的演示产物：trace*.json、preview*.html
├── LICENSE                   # MIT
└── README.md
```

## 快速开始

依赖：JDK 17+（Java adapter；开发环境 25，CI 用 21）、Python 3.10+（Python adapter；CI 用 3.13）、C 编译器 + LLDB（C adapter；macOS Xcode CLT，Linux 安装 `clang`/`lldb`）、Node 18+（JS adapter 与生成内嵌预览，CI 用 22）。查看器本身无依赖，可播放任意 adapter 产出的 trace JSON。

```bash
git clone https://github.com/sumrainli/mem-viz.git
cd mem-viz
./scripts/run.sh                       # ReferenceDemo → out/trace.json + out/preview.html
./scripts/run.sh ArrayDemo             # → out/trace-ArrayDemo.json + out/preview-array.html
./scripts/run.sh SizeDemo              # → out/trace-SizeDemo.json + out/preview-size.html
./scripts/run.sh RecursionDemo         # → out/trace-RecursionDemo.json + out/preview-recursion.html
./scripts/run.sh TraverseDemo          # → out/trace-TraverseDemo.json + out/preview-traverse.html
JVM_ARGS="-XX:-UseCompressedOops" ./scripts/run.sh SizeDemo nooops
                                       # → out/trace-SizeDemo-nooops.json + out/preview-size-nooops.html

./scripts/run-python.sh class          # Python → out/preview-py-class.html
./scripts/run-c.sh traverse            # C → out/trace-c-traverse.json + out/preview-c-traverse.html
./scripts/run-js.sh reference          # JS → out/trace-js-reference.json + out/preview-js-reference.html
node scripts/verify.mjs                # 校验全部 15 份 trace / 预览（6 Java + 5 Python + 2 C + 2 JS）
```

### 区域模型（`meta.regions`：完全按语言内存模型动态渲染）

并非所有语言都按 Java 的“堆 / 栈 / 元空间”划分。**查看器不预设任何区域**：渲染哪些区域、几个、什么顺序、叫什么、什么颜色、多宽、按什么方式展开，全部由 adapter 在 `meta.regions` 中声明。查看器提供三种渲染原语（`kind`）可以任意组合：

```jsonc
"regions": [
  { "slot": "regs",    "kind": "bindings", "tag": "REG",   "name": "寄存器 / 常量", "cols": 1, "color": "#ff8a7a" },
  { "slot": "call",    "kind": "frames",   "tag": "CALL",  "name": "调用栈",       "cols": 3, "color": "#38bdf8" },
  { "slot": "arena",   "kind": "objects",  "tag": "ARENA", "name": "对象区",       "cols": 4 },
  { "slot": "globals", "kind": "bindings", "tag": "GLOB",  "name": "全局表",       "cols": 1, "color": "#f2b84b" }
]
```

| 字段 | 说明 |
|---|---|
| `slot` | 区域唯一标识（任意字符串，不限于 `stack` / `heap` / `static`）；用于从 `step.regions[slot]` 取数据 |
| `kind` | 渲染原语：`frames`（调用栈帧容器，帧内放变量槽） / `objects`（对象、数组、字符串容器） / `bindings`（竖向排列的命名值，如全局、静态、寄存器） |
| `tag` / `name` | 区域外框角标标签 / 名称（未给时按 `kind` 默认） |
| `cols` | 该区域占外层内存板的列宽权重（帧头 / 数组头较宽时自动扩列）；**没有固定容量字段**，行数由本步实际内容决定 |
| `color` | 可选十六进制颜色；区域边框、标题带、底色、格子染色全部由它生成（未给时按 `kind` 取默认色） |

- **区域数量/顺序/颜色不限**：1 个、2 个、4 个或更多都可以，按 `regions` 数组顺序从左到右紧贴拼成同一块连续内存板；每个区域可单独声明颜色，查看器不再使用固定三色类名。
- **格数按实际内容动态分配（没有固定 64 格；单位 = 内存页）**：不再有 `baseCells` / 默认 24 + 32 + 8 格基准。`frames` / `objects` 区域的行数 = `ceil(本步已用页格数 / cols)`，容量 = 行数 × cols（最多只多出不足一行的行尾余位，渲染为 `空闲` 页格）；`bindings` 区域按条目实际页格数竖排，不预留空位；本步为空的区域仍渲染一行 `空闲` 页格（`0/cols 页`）。所以不同语言、不同示例、甚至同一次运行的每一步，内存板总格数都会随实际占用变化。
- **不再强制 `stack` / `heap` / `static`**：声明了 `regions` 就严格按其渲染；只有完全缺少 `meta.regions` 的旧 trace 才回退到默认三区（`stack/heap/static`）；旧字段按 `kind` 映射（`frames`→`step.frames`、`objects`→`step.heap`、`bindings`→`step.statics`），新模型可用 `step.regions[slot]` 精确对应任意 `slot`（甚至可以有多个 `bindings` 区）。
- **当前四个 adapter 的声明**（都是 3 个区域，但语义与取值不同）：

| adapter | 区域 1 (`frames`) | 区域 2 (`objects`) | 区域 3 (`bindings`) |
|---|---|---|---|
| Java | `STACK` **线程栈**（cols 3） | `HEAP` **堆**（cols 4） | `META` **元空间**（cols 1） |
| Python | `STACK` **调用栈**（cols 3） | `HEAP` **堆**（cols 4） | `GLOBAL` **全局区**（cols 1） |
| C | `STACK` **栈**（cols 3，帧头 4 格自动扩为 4 列） | `HEAP` **堆**（cols 4） | `DATA` **静态区**（cols 1） |
| JavaScript | `STACK` **调用栈**（cols 3） | `HEAP` **堆**（cols 4） | `GLOBAL` **全局环境**（cols 1） |

- 当前四个 adapter 都没有声明任何固定容量；表头只显示专业名称（26px 细条），各区域用量放在悬停提示里实时更新（例如 Java `TraverseDemo` 第 12 步为线程栈 `1 帧 · 7/9 页 · 112 KB`、堆 `2 对象 · 6/8 页 · 96.0 KB`，元空间无静态字段时显示一行空闲页 `0/1 页`）。

- 验证：除 15 份真实示例外，还构造了 **4 区（`REG` 寄存器 + `CALL` 栈 + `ARENA` 对象区 + `GLOB` 全局表，自定义顺序/颜色/列数，数据来自 `step.regions`）** 和 **2 区（无第三区）** 两类自定义内存模型 trace 实测：区域数量、顺序、配色、列宽、标签均按声明渲染，交互（悬停/连线/动画/游标）正常。

### 无限画布与运行时内存上限（`meta.memory`）

查看器把内存空间放进一个**无限画布**：整张画布铺着**统一的灰色页格底图**（56×34px 格、4px 间距，`--cw/--ch/--cg`），背景格随平移 / 缩放同步移动。区域不另画一套彩色块，而是**按本步实际占用把底图上的灰格染成对应区域的颜色**：每个区域按 `meta.regions[].cols` 占用整数个页格列宽，按实际页数占行；未使用的格子保持灰色，点击后显示「空闲」；右侧 `空闲内存` 区也是同一底图中的灰格。每个可交互格都带唯一页序号与行列坐标。交互：**拖拽平移**、**滚轮 / 触控板双指捏合缩放**（围绕指针位置）、**双击适应**；右上角工具栏提供 `−` / 缩放比例 / `＋` / **适应**（只框住已分配区域）/ **全部**（连空闲区一起框住）；初始视图自动 `全部` 适应。

- **格子大小 = 操作系统内存管理最小单位（内存页）**：
  - Java 用 `getconf PAGESIZE`、Python / C 用 `os.sysconf("SC_PAGE_SIZE")`、Node 用 `getconf PAGESIZE` 探测页大小（Linux 常见 4096 B，macOS arm64 16384 B，Windows 回退 4096 B），写入 `meta.config.cellBytes` / `pageBytes` 并标注 `cellUnit: "页"`。
  - `referenceBytes / objectHeaderBytes / arrayHeaderBytes / frameHeaderBytes / typeBytes` 仍记录 payload 的真实字节数（教学近似），查看器按 `ceil(字节 / 页大小)` 换算格数；因此当前子页结构（对象头 12/16B、数组头 16/20B、long/double 8B、int 4B…）都各占 **1 页 = 1 格**。压缩指针开关的差异保留在 `meta.config` 字节元数据中，不再改变页格数量。
  - **点击任意一格**：弹出格子详情：`存放内容`（变量名/类型/值、字段、数组元素、帧头方法行号、静态项、空闲/填充说明）、`格子大小`（`1 页 = 16.0 KB` 等）、`页序号`（`#N · 第 R 行 · 第 C 列`）、`所在区域`，并注明「单个格子 = 操作系统内存管理最小单位（内存页）」。
- **画布最大容量 = 运行期间实际分配页数峰值**：查看器对每一步累加所有区域实际占用的页格数（帧头 + 槽位、对象头 + 字段/元素 + 对齐、绑定项），取全 trace 的最大值作为峰值 `peakCells`；左侧各区域显示本步实际占用，右侧 `空闲内存` 显示 `peakCells − 本步已用` 个真实空闲页格（同一格尺寸、可点击，显示 `空闲`）。峰值步骤时该区只剩表头（0 页）；使用减少时自动出现空闲页格。
  - 左上角状态条：`1 页 = 16.0 KB · 峰值分配 21 页（336 KB） · 本步已用 19 页 · 空闲 2 页`；悬停状态条可看到运行时/系统最大内存上限与来源（`meta.memory`：JVM 最大堆 `-Xmx`、Node/V8 `heap_size_limit`、Python/C cgroup → `RLIMIT_AS` → 物理内存）以及画布取峰值的说明。
- **表头只标专业名称**：区域表头是 26px 细条（彩色小方块 + 名称），不放英文 tag、统计 pill 或说明文字；悬停区域外框时的提示里才有 `1 帧 · 7/9 页 · 112 KB` 这类用量。

- 产物：`out/trace-*.json` 是追踪结果（含 `meta.config` 实际 JVM 布局参数）；`out/preview-*.html` 是内嵌数据的自包含页面，直接双击打开。
- `JVM_ARGS` 会同时传给被追踪 JVM 和配置探测（`-XX:+PrintFlagsFinal -version`），所以尺寸随真实开关变化。
- 顶部 **`← 主站`**（或点击 `MemViz` 品牌）返回主站首页；在线 IDE 内嵌查看器里点击也会整页跳回主站；`file://` 直接打开预览时回到 `../web/index.html`。
- 在页面里用 `⏮` / `◀` / `▶`、滑动条、`播放` 或键盘 `←` `→` 切换步骤；`⏮`（或键盘 `Home`）可一键回到第 1 步，`End` 跳到末尾；URL 加 `#step=9` 可直达某一步。
- 也可以走服务器方式看原始页面：`python3 -m http.server 8000`，打开
  `http://localhost:8000/viewer/index.html`（该页面会 `fetch('../out/trace.json')`）。

单独调用追踪器：

```bash
java --add-modules jdk.jdi -cp out/adapter-classes memviz.Tracer \
  --source samples/SizeDemo.java --out out/trace.json \
  [--class Main] [--max-steps 400] [--verbose] [--jvm-args "-XX:-UseCompressedOops"]
```

## Web 在线编程环境

```bash
# 1) 准备沙箱镜像（默认镜像；也可用 MEMVIZ_PY_IMAGE / MEMVIZ_JAVA_IMAGE 指定已有镜像）
docker pull python:3.13-slim
docker pull eclipse-temurin:21-jdk-alpine   # 需要在线运行 Java 时

# 2) 启动服务（默认 http://127.0.0.1:8787）
node server/server.mjs
# 打开 http://127.0.0.1:8787/ide.html
```

- 页面能力（`web/ide.html`，无第三方前端依赖）：语言切换（Python / Java）、示例下拉、轻量编辑器（行号、Tab 缩进、`Enter` 自动缩进、`Ctrl/⌘+Enter` 运行）、`运行` 后右侧 iframe 展示内存板、底部控制台显示 stdout 与错误（语法/编译错误定位到行并在行号栏标红）、`复制分享链接`。
- 接口：`GET /api/health`（当前沙箱模式）、`GET /api/examples`、`POST /api/run {language, source}` → `{id, shareUrl, steps, truncated, stdout, stderr}` 或 `422 {ok:false, error, stderr}`；`GET /api/traces/:id` 取 trace；`GET /s/:id` 返回内嵌 trace 的独立查看器页面（分享链接）。
- 运行沙箱（`MEMVIZ_SANDBOX=docker`，默认）：
  - 每次运行一个 `docker run --rm --network=none --read-only --cap-drop ALL --security-opt no-new-privileges --user 65534:65534` 容器，加 `--pids-limit 64`、`--memory 256m`、`--cpus 0.5`（Java 为 `128 / 512m / 1`）、`--tmpfs /tmp`，只挂载本次临时工作目录与只读 adapter 文件。
  - 请求上限 160KB、源码上限 80KB、并发默认 2、每 IP 30 次/分钟；单次进程超时 12 秒（容器内 Python adapter 自身 8 秒 / 400 步 / 200 对象上限）；超时用 `docker kill` 回收容器。
  - Python：`python:3.13-slim` 中 `python3 -I /adapter/adapter.py --source /work/main.py --out /work/trace.json`；Java：`eclipse-temurin:21-jdk-alpine` 中编译 `adapters/java/src` 后调用 `memviz.Tracer`（单文件，自动识别 `public class X` 作为文件名）。
  - 分享内容存 `server/data/traces/<id>.json`（已 gitignore）；`server/data/work/` 为临时工作目录运行后清理。
- 测试：`node server/test.mjs`（本地回退模式，CI 运行）；`MEMVIZ_SANDBOX=docker node server/test.mjs`（真实 Docker 沙箱，需要对应镜像）。
- 本地调试回退：`MEMVIZ_SANDBOX=local node server/server.mjs` 在宿主机直接跑 adapter（**无容器隔离，只用于本机调试，切勿用于公网不可信代码**）。
- 公网部署提醒：放在 HTTPS 反向代理后，限制请求体/频率，持久化 `server/data/traces` 并定期清理，按需加账号/配额；GitHub Pages 是静态托管，`ide.html` 在 Pages 上只显示界面并提示需另行部署 `server/server.mjs`。服务端默认监听 `127.0.0.1`，用 `HOST`/`PORT` 调整。

## 查看器交互（内存地图）

- **无限画布 + 点击格子**：拖拽平移、滚轮 / 双指捏合缩放、双击适应；工具栏 `−` / 百分比 / `＋` / `适应`（仅已分配区域）/ `全部`（含空闲区）；左上角状态条显示 `1 页 = OS 页大小 · 峰值分配 N 页 · 本步已用 M 页 · 空闲 K 页`（提示中含运行时上限与来源）；右侧 `空闲内存` 区用同规格空闲页格呈现；点击任意格子查看存放内容 / 格子大小 / 所在区域；各区域框不等高，按各自实际页格数定高。
- **区域顶部对齐、按各自实际格数独立定高（不等高）**：区域按 `meta.regions` 声明的顺序和列宽紧贴相邻，但高度互不拉齐——例如 Java 第 12 步：`线程栈` 7/9 页约 3 行、`堆` 6/8 页约 2 行、`元空间` 空闲 1 页仅一行、`空闲内存` 按 `峰值−本步已用` 个空闲页格决定行数；短区域下方直接露出无限画布的内存格底纹。蓝 / 青绿 / 紫外框只负责给格子分区，**区域表头是 26px 细条，只显示专业名称**（`线程栈 / 堆 / 元空间 / 全局区 / 静态区 / 全局环境 / 空闲内存`）；所有格统一 58px 高、4px 间距，内存实际占格，数据按"**申请块（容器）包住自己的格子**"组织：
  - **栈帧 = 一个蓝色容器框**：`STACK` 左侧 3 列蓝框，每个栈帧一个容器，里面依次是帧头格（跨 2 格：`帧 d · 栈顶 / 方法() / 行号 · 帧共 X 格`）和该帧的 `this` / 参数 / 局部变量槽格（变量就在所属栈帧框内）；帧从上到下排，压栈 = 新帧容器绿框落入栈底（`framePush`），弹栈 = 栈顶帧容器原位蓝色残影上移淡出（`回收栈帧 … · N 格 / XB`）。
  - **对象 / 数组 / 字符串 = 一个带颜色的容器框**：`HEAP` 中间 4 列青绿框（关闭指针压缩时自动 5 列），每个分配单元一个容器，里面是对象头 / 数组头格和字段格；**数组的元素格 `[0] [1] [2] …` 紧跟在数组头格下面、放在同一个数组容器框内**（按元素类型跨 1/2 格，行尾不够的地方在容器内换行）；对齐填充格也在容器内。新对象整框绿框落下（`heapIn`），不可达对象整框残影淡出。
  - **第三区（`bindings` 类型）**：Java 为 `元空间`（1 列紫框，高度随静态字段数变化）；`static` 字段自上而下竖排，`long / double` 竖跨 2 行（`grid-row: span 2`）。其它语言改用各自声明的标签 / 颜色（Python / JS 为 `GLOBAL` 全局区，C 为 `DATA` 静态区）；没有字段时仍显示一行空闲内存块。
  - **格数按实际占用动态分配（每格 = 1 内存页，没有固定 64 格 / 基准容量）**：`frames` / `objects` 区域行数 = `ceil(本步已用页格数 / cols)`，容量 = 行数 × cols，因此只会有不足一行的行尾余位（< cols 格）渲染为虚线 `空闲` 格；`bindings` 区域按字段实际占用页格数竖排，不预留空位；空区域仍渲染一行 `空闲` 页格。**每个区域框高度 = 自身行数 × 格高**，各区域独立收尾、不等高；点击任意格子弹出详情（Contents / 格子大小 / 区域）；区域用量在悬停框体时的提示（title）中显示；峰值/空闲/页大小在左上角状态条及其提示中显示。
- **payload 字节仍由真实 JVM 配置推导，格子按 OS 页**：Java adapter 用与目标相同的 JVM 参数执行 `java -XX:+PrintFlagsFinal -version`，把 `UseCompressedOops / UseCompressedClassPointers / ObjectAlignmentInBytes` 推导出的引用宽度、对象头、数组头等 payload 字节写入 `meta.config`：
  - 压缩指针开（默认）：引用 4B、klass 4B、对象头 12B、数组头 16B；
  - `-XX:-UseCompressedOops`：引用 8B、klass 8B、对象头 16B、数组头 20B；
  - `long / double` 8B；`boolean / byte / char / short` 4B 槽位；帧头 8B；对象/数组对齐 8B。
  - 由于**单个格子 = OS 内存页（本机 macOS arm64 为 16384 B）**，上述 payload 均小于一页，查看器按 `ceil(字节 / 页大小)` 得到每项仍占 **1 页格**；压缩开关差异记录在 `meta.config` 元数据里，不再体现为跨 2 格或堆 5 列。SizeDemo 对照页（`preview-size.html` / `preview-size-nooops.html`）格数相同，可点击格子查看页大小与存放内容。
- **分配 / 回收**：新栈帧、新槽位（`+槽`）、新对象（块组绿框）弹出；返回时帧头原位虚线残影
  `回收栈帧 … · N 格 / XB` 淡出；不可达对象在原位虚线残影 `type #id · 回收` 淡出。
- **过渡动画（带弧线与光尾的 token）**：
  - 局部变量赋值 `alias = user`：`user` 槽块 → `alias` 槽块；
  - 字段赋值 `this.name = name`：构造器参数槽块 → `User #41` 的 `格 0 name` 块；
  - 调用传参 `birthday(user)`：调用者 `user` 槽块 → 新栈帧 `u` 槽块；`new` 出的引用从对象头块飞入 `this` / 参数块；
  - 数组读取 `total = total + a[i]`：从数组元素块飞到变量块（如 `90`）；
  - `alias = null`：旧引用以虚线 token 飘走淡出；不可达对象 / 返回的栈帧：原位残影淡出。
- **数组遍历游标**：当同帧某个 int 局部变量名为 `i / j / k / idx / index / p / pos` 且值在数组范围内时，
  对应元素块出现 `i = n` 游标标签并亮蓝框；`i` 变化时游标 token 沿元素块**水平移动**；被写入的元素块闪琥珀色。
- **对象身份 = 颜色 + `#id`**：每个对象 / 数组 / 字符串的整个容器框用同色左边框和描边，引用 chip 用同色边框和圆点；
  悬停引用 chip 或任一对象容器会高亮该对象的整个容器与所有指向它的 chip（反之亦然）。
- **连线开关**：右上角 `连线：关/开` 可按需切回常驻引用连线（彩色曲线指向对象头块）。
- 动画只在**前进**（下一步、播放）时播放；拖动进度条、后退、或系统开启 `prefers-reduced-motion` 时直接跳转。
- 来源按"新状态中同值的变量 / 字段 / 数组元素"启发式推断；`age + 1` 这类没有来源的计算结果只高亮、不飞 token。

## 多语言架构

- **统一 trace JSON 是唯一接口**：adapter 负责采集某门语言的执行快照并输出 `meta + steps`（格式见下节）；查看器不包含任何 Java 特化逻辑，只按 `meta.config` 与 trace 内容渲染。
- **每门语言放一个目录**：`adapters/java`（已实现）、后续 `adapters/python`、`adapters/c`、`adapters/js` 等；各 adapter 可以有独立的采集机制（调试器 / 运行时钩子 / 字节码或 IR 插桩），但输出同一份 trace。
- **语言差异进 `meta.config` 与字段**：引用宽度、对齐、对象头布局、是否压缩指针等都放在 `meta.config`，由 adapter 按目标运行时实测后写入；查看器只按这些数字换算“占几格”。
- **新增语言步骤**：① 按 [adapters/README.md](adapters/README.md) 实现一个 CLI / 库产出 `trace-*.json`；② 用 `node viewer/build-preview.mjs <trace.json> <out.html>` 生成预览；③ 在 `scripts/verify.mjs` 和 CI 中加入该 adapter 的示例校验；④ 在演示站与 README 增加示例卡片。查看器代码无需改动。
- **世界观差异要显式建模**：Java 的 `#id` 是 `uniqueID`（引用不是地址）；C / C++ 等可暴露真实指针地址与字节偏移，在 adapter 输出中标明 `addressable / pointerWidth / endianness` 等字段，查看器再决定显示 `#id` 还是地址。

### 当前 Java adapter 的采集链路（已实现）

- `adapters/java` 用 `Tracer.java` 编译目标源码、通过 JDWP + JDI 单步采集并输出 `out/trace.json`；`scripts/run.sh` 封装“采集 + 生成预览”。
- `viewer/` 是通用查看器；`samples/` 下全部为 Java 示例，用于验证当前 adapter 与查看器。

## 工作流程（Java adapter）

1. **编译**：`ToolProvider` 调 `javac -g`，把源码编译到临时目录（单文件，public 类名即主类）。
2. **启动目标 VM**：`java -agentlib:jdwp=transport=dt_socket,server=y,suspend=y,address=127.0.0.1:<port> -cp <classes> <Main>`。
3. **附着**：JDI `SocketAttach` 连接；`MethodEntryRequest` 过滤主类，进入 `main` 后创建
   `StepRequest(STEP_LINE, STEP_INTO)`，并排除 `java.* / javax.* / jdk.* / sun.* / com.sun.*`。
4. **每步快照**：`Snapshotter` 读当前线程所有栈帧的 locals / `this`；从栈帧与静态字段出发 BFS 可达堆图
   （`ObjectReference.uniqueID()` 作稳定 ID，读实例字段、数组元素，String 作为叶子）；读用户类静态字段。
5. **事件 diff**：比较相邻快照，产出 `call / return / local / field / static / new / gc` 事件。
6. **操作数栈桥接**：`bridgeOperandStack` 后处理——JDI 看不到操作数栈，构造器/方法返回时新对象可能"消失"一步再出现，这里把它补回来。
7. **输出**：写 `out/trace.json`；`viewer/build-preview.mjs` 内嵌生成 `out/preview.html`。

### trace.json 结构

```
meta  { mainClass, stepCount, truncated, source, generatedAt,
        config { arch, compressedOops, compressedClassPointers, objectAlignment,
                 referenceBytes, klassBytes, markWordBytes, objectHeaderBytes, arrayHeaderBytes,
                 typeBytes? { "<type>": <bytes> } } }   // typeBytes 为多语言通用扩展（见 adapters/README.md）
steps [] {
  index, line, cls, method,
  frames [ { class, method, line, locals [ { name, value } ] } ],   // frames[0] 为当前帧
  heap   [ { id, type, kind: "object"|"string"|"array", fields?, elements?, length?, display? } ],
  statics { "ReferenceDemo.created": value },
  events [ { type, text, ... } ]
}
value = { kind:"primitive", type, value } | { kind:"ref", type, id, display? } | { kind:"null" }
```

`frames` 按 JDI 顺序（栈顶在前）；查看器渲染时把 `main` 放最上、当前帧高亮。
事件类型：`start / call / return / local / field / static / new / gc / step`。
完整的跨语言字段约定、不变量与新 adapter 接入步骤见 [adapters/README.md](adapters/README.md)。

### Python adapter（基础版）

```bash
./scripts/run-python.sh traverse      # → out/trace-py-traverse.json + out/preview-py-traverse.html
./scripts/run-python.sh recursion     # → out/trace-py-recursion.json + out/preview-py-recursion.html
./scripts/run-python.sh reference     # → out/trace-py-reference.json + out/preview-py-reference.html
./scripts/run-python.sh closure       # → out/trace-py-closure.json + out/preview-py-closure.html
./scripts/run-python.sh class         # → out/trace-py-class.json + out/preview-py-class.html
node scripts/verify.mjs               # 校验全部 15 份 trace / 预览（6 Java + 5 Python + 2 C + 2 JS）
```

- 采集：`sys.settrace` 行级事件（`line` / `return`），包含模块帧和函数帧（类体帧跳过）；局部变量取 `f_locals`（Python 3.13 的 `f_locals` 含闭包自由变量），模块全局变量进静态区；从栈帧 locals 与全局变量做 BFS 可达性，支持 `str`、`list`、`tuple`、`dict`（键作字段）、`set` / `frozenset`（`kind: "set"`，按稳定顺序排成元素格）、带 `__dict__` 或 `__slots__` 的实例、闭包函数（`function <name>` 对象，字段 `cell <freevar>` 对应共享 cell）；循环引用安全。
- 类属性：源码中定义的类的数据属性（跳过方法 / 描述符 / dunder）写入静态区，键为 `Class.attr`（例如 `Counter.total`），修改时产生 `static` 事件。
- 尺寸（`meta.config`）：**1 格 = 1 个 OS 内存页**（Python adapter 探测 `os.sysconf('SC_PAGE_SIZE')`，本机 macOS arm64 为 16384 B；写入 `cellBytes/pageBytes`、`cellUnit: "页"`）；payload 字节仍保留为教学近似：引用 8B、对象头 16B、list 头 32B、帧头 16B、16B 对齐、`int/float/bool` 8B——均小于一页，因此每项占 1 页格；点击格子可看页大小与值。
- 已知限制：单文件、主线程、仅追踪源文件内帧；`int/float` 简化成原始值槽（CPython 中它们实际上是对象）；`set` 为确定性展示按 `repr` 排序，元素无语义顺序；不建模生成器帧、装饰器描述符内部、多继承 MRO 细节；`id` 是首次出现顺序的逻辑 ID，不是真实地址；默认最多 400 步 / 200 对象 / 10 秒超时（触发则 `truncated: true`）。

### C adapter（基础版，LLDB）

```bash
./scripts/run-c.sh traverse      # → out/trace-c-traverse.json + out/preview-c-traverse.html
./scripts/run-c.sh reference     # → out/trace-c-reference.json + out/preview-c-reference.html
```

- 采集：`cc -g -O0` 编译后由 LLDB 批处理驱动（`adapters/c/trace_lldb.py`）在源码每一行设断点；在 `malloc` 处设断点记录 `(size)`，`StepOut` 取返回值地址，从而把指针变量映射为“malloc 块”；每个源码行暂停时读取栈帧（参数 + 已声明局部变量）、全局/静态变量（stack/static 区域）、指向 malloc 块/字符串的指针，按 `line / call / return` 做事件 diff。
- 尺寸：**1 格 = 1 个 OS 内存页**（`trace_lldb.py` 探测 `os.sysconf('SC_PAGE_SIZE')`，写入 `cellBytes/pageBytes`、`cellUnit: "页"`）；payload 字节仍保留：指针 8B、帧头 16B、malloc 块头 16B、16B 对齐，`typeBytes` 按 C 类型（char 1 / short 2 / int 4 / long 8 / float 4 / double 8 / bool 1）——子页项各占 1 页格。
- 区域：`栈`、`堆`、`静态区`（.data/.bss 全局与静态变量），表头只写这三个专业名称。
- 已知限制：单文件 C、x86-64 / arm64（仅这两种 ABI 的寄存器）；只跟踪 `malloc`（不跟踪 `calloc/realloc`）；同一行上的声明在该行执行后下一步才显示；局部/全局聚合变量（结构体、数组）会展开为 `name.field` / `name[i]` 槽位；字符串字面量显示为 `char[]` 字符串堆块；需本机安装可用 LLDB。

### JavaScript adapter（基础版，Node Inspector）

```bash
./scripts/run-js.sh traverse      # → out/trace-js-traverse.json + out/preview-js-traverse.html
./scripts/run-js.sh reference     # → out/trace-js-reference.json + out/preview-js-reference.html
```

- 采集：子进程 `node --inspect-brk` 运行源码，adapter 通过 CDP WebSocket 附着并逐行 `Debugger.stepInto`（跳过 Node 内部帧），每个暂停点读取 callFrames 的 local/block 作用域变量；注入页面内的编码器用 `WeakMap` 给对象稳定逻辑 ID，递归编码对象/数组/Set/Map/函数/字符串；CommonJS 模块作用域的顶层数据绑定进入 `GLOBAL` 区域（函数声明跳过）。
- 尺寸：**1 格 = 1 个 OS 内存页**（JS adapter 用 `getconf PAGESIZE` 探测，写入 `cellBytes/pageBytes`、`cellUnit: "页"`）；payload 字节仍保留：引用 8B、对象头 16B、Array 头 32B、帧头 16B、8B 对齐，整数 `int`、非整数 `float`；子页项各占 1 页格；字符串、对象、数组、Set 都在 HEAP 中。
- 区域：`调用栈`、`堆`、`全局环境`。
- 已知限制：单文件 CommonJS 风格脚本、主线程；只跟踪源码文件内调用栈（跳过 Node 内部帧）；JS 引擎不通过标准 Inspector 暴露闭包环境，函数只显示为堆对象；getter 属性跳过、Map 键转字符串、Set 按插入顺序显示；`node --inspect-brk` 需 Node 18+（CI 用 22）。

## 当前 Java adapter：语义与已知限制（教学近似模型）

- **每步显示的是"即将执行第 `line` 行之前"的状态**（上一条语句已经生效）。
- `id` 是 JVM 的 `uniqueID`，**不是真实内存地址**——Java 引用本就不是裸指针，不要把 `#41` 讲成地址。
- **每格 = OS 内存页；payload 尺寸仍是教学近似（不是真实地址）**：`meta.config` 的 payload 字节来自与目标同参数的 `java -XX:+PrintFlagsFinal -version` 实测（压缩指针、压缩类指针、对象对齐），但每个子页槽/字段/元素按占 1 页格展示（未做页内字节级共享与 HotSpot 字段重排）；String 简化为"页格 + 内容"、帧头 8B 只是"返回地址 + 调用者帧指针"的示意、未计对象年龄位 / TLAB 等细节；`块 n` 按首次出现（分配）顺序，不是地址或偏移。
- **数组游标是启发式**：只识别命名为 `i / j / k / idx / index / p / pos` 的 int 局部变量，且数组要被同一帧的局部变量直接引用；2D 数组、对象字段里的数组、非典型索引命名不会出现游标。
- **操作数栈不可见**：已用前后两步桥接处理对象闪现；更彻底的说法需要 JVMTI 或字节码视角。
- `gc` 事件是**可达性推断**（上一步可达、本步不可达），不是真实 GC 发生的时刻。
- 只对触发事件的主线程做单步；只支持**单文件源码**（public 类名 = 主类名）；使用本机临时目录编译运行，**没有沙箱**，仅用于技术验证（对外服务前必须加容器隔离）。
- 上限：默认 400 步（超出标记 `truncated`）、单步最多 200 个堆对象、数组前 100 个元素、对象最多 40 个字段。

## 路线 / 待办

- **接下来（Web 在线环境）**：页面内编辑器（CodeMirror 6）+ `运行` 接口；每次运行单独 Docker 沙箱（`--network=none`、非 root、只读根文件系统、内存 / pids / CPU 限额、超时强杀）；javac 编译错误回显行号；返回 trace 并在同页查看；分享 trace 链接（`/s/<id>`，设置过期时间）。
- **示例库**：值传递 vs 引用传递、GC 可达性、不可变 String 与常量池、ArrayList 扩容、`equals` vs `==`、二维数组多游标。
- **查看器**：时间轴步骤缩略图、点击变量聚焦引用链、二维布局适配小屏。
- **数据层**：多文件源码、方法返回值展示（`MethodExitEvent` 可拿到返回值）、多线程切换。
- **语言适配器**：按 [adapters/README.md](adapters/README.md) 完善 Python（生成器、异常栈）、C（calloc/realloc、DWARF 类型）、JS（闭包环境）；再把 C / JS 接入在线沙箱；之后 C++ / Go / Rust 等。
- **形态**：Web 主产品稳定后，再做 VS Code 扩展薄壳（调用本地 adapter + Webview 复用 viewer）；IntelliJ 插件按需再评估。

## 开发与维护

- 修改 adapter / viewer 后：Java 运行 `./scripts/run.sh <示例>`，Python 运行 `./scripts/run-python.sh <示例>`，C 运行 `./scripts/run-c.sh <示例>`，JS 运行 `./scripts/run-js.sh <示例>`，重新生成受影响的 `out/` 文件，并运行 `node scripts/verify.mjs`；提交时把 `out/` 中的演示产物一并带上。修改在线服务后运行 `node server/test.mjs`。CI 在 JDK 21 + Python 3.13 + Node 22 + LLDB 下重新生成并校验全部 15 份示例，并跑在线服务集成测试（本地回退模式）。
- `.github/workflows/pages.yml` 在 `main` 分支更新后自动发布演示站到 GitHub Pages（`web/index.html` + `out/preview*.html` + 截图）。
- 欢迎提 Issue / PR；新增语言或运行时按"加一个 adapter 产出同一份 trace JSON"的方向扩展。
