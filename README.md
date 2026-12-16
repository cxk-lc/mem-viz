# MemViz · 多语言运行时内存可视化

一个**语言无关**的运行时内存可视化内核：各语言的 **adapter** 把真实执行过程转成同一份 trace JSON，语言无关的查看器再把每一步的**栈帧、堆对象、引用与静态区**画成可交互的 **64 格内存板**。目标用户是计算机系统课学生与编程初学者，用来直观看到变量 / 对象在哪里、属于谁、每一步怎么变。

- **统一模型**：`Region / Frame / Variable / Object / Event`，与语言无关；查看器按 `meta.config`（每格字节数、引用/对象头/数组头/对齐等）适配不同运行时（schema 见下文）。
- **已接入 adapter**：
  - **Java**（`adapters/java`，JDK JDI 真实执行追踪）——6 份示例；
  - **Python（基础版）**（`adapters/python`，`sys.settrace` 行级追踪 + 可达性 BFS）——3 份示例（遍历、递归、引用与对象）。
- **规划中**：C / C++（调试器 + DWARF，可展示真实地址与字节偏移）、JavaScript / TypeScript 等 adapter 按 [adapters/README.md](adapters/README.md) 的契约接入同一份 trace JSON 与同一个查看器；**新增一门语言 = 新增一个 adapter**。

![内存板预览](docs/preview.svg)

> TraverseDemo 第 10 步（Java adapter 产出）：栈帧框包住自己的变量；数组框包住数组头和连续元素格；蓝 / 青绿 / 紫区分 STACK / HEAP / META。

**在线示例**（GitHub Pages）：
Java：[数组遍历](https://memviz.movtrue.com/preview-traverse.html) · [递归压栈/弹栈](https://memviz.movtrue.com/preview-recursion.html) · [指针压缩开](https://memviz.movtrue.com/preview-size.html) · [指针压缩关](https://memviz.movtrue.com/preview-size-nooops.html)
Python：[遍历（游标 i）](https://memviz.movtrue.com/preview-py-traverse.html) · [递归 fact(4)](https://memviz.movtrue.com/preview-py-recursion.html) · [引用与对象](https://memviz.movtrue.com/preview-py-reference.html)
· [项目主页](https://memviz.movtrue.com/)

## 状态与路线

- **已完成**：Java adapter（JDI 真实执行追踪、可达堆图、事件 diff、操作数栈桥接）；Python adapter 基础版（`sys.settrace`、帧 locals/全局变量、对象/列表/字典/字符串堆图、返回逐帧弹栈）；语言无关查看器（容器包住自己的格子、按 `meta.config` 跨格、压栈 / 弹栈 / 入堆动画、移动 token、数组游标、悬停高亮）；9 份示例 + 对照；GitHub Actions CI 自动回归全部 trace 与预览。
- **下一步（进行中）**：Web 在线编程环境（页面内编辑并运行代码、Docker 沙箱、编译错误回显、分享 trace 链接）；完善 Python adapter（dict/set/闭包深入、类属性、生成器等）。
- **之后**：C / C++、JavaScript / TypeScript adapter；更多教学主题（值传递 vs 引用传递、GC 可达性、常量池、集合内部结构）；VS Code 扩展薄壳、多文件源码与返回值展示。

## 目录

```
mem-viz/
├── adapters/
│   ├── README.md             # adapter 契约：如何为任意语言产出统一 trace JSON
│   ├── java/src/memviz/      # Java adapter（纯 JDK，无第三方依赖）
│   │   ├── Tracer.java       # CLI：编译 → JDWP 启动 → JDI 单步 → 输出 trace
│   │   ├── Snapshotter.java  # 单步快照：栈帧 locals/this、可达堆图、静态字段
│   │   ├── Val / FrameInfo / HeapObj / LocalVar / Snapshot
│   │   └── Json.java         # 极简 JSON 序列化
│   └── python/memviz_py_adapter.py  # Python adapter（基础版）：sys.settrace 行级追踪
├── samples/                  # Java adapter 示例
│   ├── ReferenceDemo.java    # 构造器、别名引用、字段修改、静态字段、置 null
│   ├── ArrayDemo.java        # 数组创建、逐格写入、for 遍历（索引游标移动）
│   ├── SizeDemo.java         # int/long/double/boolean 变量与对象、静态 long（块跨度差异）
│   ├── RecursionDemo.java    # fact(4) 递归——5 帧逐层压栈、逐层弹栈
│   └── TraverseDemo.java     # 求最大值与和的 for 遍历——游标 i 1→3、max/sum 变化
├── samples/python/           # Python adapter 示例
│   ├── traverse_demo.py      # list 创建 + for 遍历（游标 i 1→3）
│   ├── recursion_demo.py     # fact(4) 递归——6 帧逐层压栈、逐帧弹栈
│   └── reference_demo.py     # 对象(User)、别名引用、字段修改、置 None
├── viewer/
│   ├── index.html            # 语言无关内存板查看器（容器嵌套 + 按配置跨格 + 动画）
│   └── build-preview.mjs     # 把任意 trace.json 内嵌成自包含的 preview.html
├── scripts/run.sh            # Java adapter：编译 → 追踪示例 → 生成 preview
├── scripts/run-python.sh     # Python adapter：追踪示例 → 生成 preview
├── scripts/verify.mjs        # 校验所有 trace 步数、config 与内嵌预览
├── web/index.html            # 演示站首页（GitHub Pages）
├── docs/preview.svg          # README 预览截图
├── .github/workflows/        # CI（追踪 + 校验）与 Pages 部署
├── out/                      # 提交的演示产物：trace*.json、preview*.html
├── LICENSE                   # MIT
└── README.md
```

## 快速开始

依赖：JDK 17+（Java adapter；开发环境 25，CI 用 21）、Python 3.10+（Python adapter；CI 用 3.13）、Node 18+（仅用于生成内嵌预览，CI 用 22）。查看器本身无依赖，可播放任意 adapter 产出的 trace JSON。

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
node scripts/verify.mjs                # 校验步数、config 与预览脚本
```

- 产物：`out/trace-*.json` 是追踪结果（含 `meta.config` 实际 JVM 布局参数）；`out/preview-*.html` 是内嵌数据的自包含页面，直接双击打开。
- `JVM_ARGS` 会同时传给被追踪 JVM 和配置探测（`-XX:+PrintFlagsFinal -version`），所以尺寸随真实开关变化。
- 在页面里用 `◀ ▶`、滑动条、`播放` 或键盘 `←` `→` 切换步骤；URL 加 `#step=9` 可直达某一步。
- 也可以走服务器方式看原始页面：`python3 -m http.server 8000`，打开
  `http://localhost:8000/viewer/index.html`（该页面会 `fetch('../out/trace.json')`）。

单独调用追踪器：

```bash
java --add-modules jdk.jdi -cp out/adapter-classes memviz.Tracer \
  --source samples/SizeDemo.java --out out/trace.json \
  [--class Main] [--max-steps 400] [--verbose] [--jvm-args "-XX:-UseCompressedOops"]
```

## 查看器交互（内存地图）

- **竖着看的一整块 64 格内存板（纵向三区：3 + 4 + 1 列，各 8 行）**，数据按"**申请块（容器）包住自己的格子**"组织：
  - **栈帧 = 一个蓝色容器框**：`STACK` 左侧 3 列，每个栈帧一个容器，里面依次是帧头格（跨 2 格：`帧 d · 栈顶 / 方法() / 行号 · 帧共 X 格`）和该帧的 `this` / 参数 / 局部变量槽格（变量就在所属栈帧框内）；帧从上到下排，压栈 = 新帧容器绿框落入栈底（`framePush`），弹栈 = 栈顶帧容器原位蓝色残影上移淡出（`回收栈帧 … · N 格 / XB`）。
  - **对象 / 数组 / 字符串 = 一个带颜色的容器框**：`HEAP` 中间 4 列（关闭指针压缩时自动 5 列），每个分配单元一个容器，里面是对象头 / 数组头格和字段格；**数组的元素格 `[0] [1] [2] …` 紧跟在数组头格下面、放在同一个数组容器框内**（按元素类型跨 1/2 格，行尾不够的地方在容器内换行）；对齐填充格也在容器内。新对象整框绿框落下（`heapIn`），不可达对象整框残影淡出。
  - `META` 静态区 紫：右侧 1 列 × 8 行 = **8 格**；`static` 字段自上而下竖排，`long / double` 竖跨 2 行（`grid-row: span 2`）。
  - 基准容量：栈 3×8=24 格、堆 4×8=32 格（压缩关 5×8=40 格）、静态 1×8=8 格，默认共 **64 格**；容器之外的空位渲染为虚线 `空闲` 格，容器最后一行未排满的余量留在容器框内空白（不计作空闲格）。数据超出基准按行自动扩容；每个区域标题的 pill 实时显示 `已用/容量 格 · 字节`。
- **块大小由目标 JVM 的真实配置决定**（不是写死假设）：Java adapter 用与目标相同的 JVM 参数执行
  `java -XX:+PrintFlagsFinal -version`，把 `UseCompressedOops / UseCompressedClassPointers / ObjectAlignmentInBytes`
  推导出的尺寸写入 `meta.config`，查看器据此计算每块占几格（1 格 = 4B）：
  - 压缩指针开（默认）：引用 4B / 1 格、klass 4B、对象头 12B / 3 格、数组头 16B / 4 格；
  - `-XX:-UseCompressedOops`：引用 8B / 2 格、klass 8B、对象头 16B / 4 格、数组头 20B / 5 格；
  - 对象/数组按 `ObjectAlignmentInBytes`（默认 8B）对齐：差几格就补几块 `对齐 填充 4B`；
  - `long / double` 固定 8B / 2 格；局部与字段中的 `boolean / byte / char / short` 按槽位仍占 1 格 4B；
  - 对照样例（SizeDemo 第 12 步）：压缩开 → 栈 `10/24 格 · 40B`、堆 `12/32 格 · 48B`、0 块填充；
    压缩关 → 栈 `12/24 格 · 48B`、堆 `16/40 格 · 64B`（堆扩为 5 列）、2 块对齐填充。对比 `out/preview-size.html` 与 `out/preview-size-nooops.html`。
  - 栈帧头块固定 2 格 8B（"返回地址 + 调用者帧指针"的示意），不随压缩开关变化；对象头 = mark 8B + klass 指针。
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
node scripts/verify.mjs               # 校验全部 9 份 trace / 预览（6 Java + 3 Python）
```

- 采集：`sys.settrace` 行级事件（`line` / `return`），包含模块帧和函数帧（类体帧跳过）；局部变量取 `f_locals`，模块全局变量进静态区；从栈帧 locals 与全局变量做 BFS 可达性，支持 `str`、`list`、`tuple`、`dict` 与带 `__dict__` 的实例，循环引用安全。
- 尺寸（教学近似，`meta.config`）：**1 格 = 8B**（64 位字）、引用 8B / 1 格、对象头 16B / 2 格、list 头简化为 32B / 4 格、帧头 16B / 2 格、16B 对齐、`int/float/bool` 各占 1 个 8B 值槽。查看器按每份 trace 的 `meta.config` 动态计算格宽与字节数，不写死 4B。
- 已知限制（基础版）：单文件、主线程、仅追踪源文件内帧；`int/float` 简化成原始值槽（CPython 中它们实际上是对象）；不展示闭包 cell / 生成器内部结构 / 类属性（`__dict__` 之外的对象属性）；`id` 是首次出现顺序的逻辑 ID，不是真实地址；默认最多 400 步 / 200 对象 / 10 秒超时（触发则 `truncated: true`）。

## 当前 Java adapter：语义与已知限制（教学近似模型）

- **每步显示的是"即将执行第 `line` 行之前"的状态**（上一条语句已经生效）。
- `id` 是 JVM 的 `uniqueID`，**不是真实内存地址**——Java 引用本就不是裸指针，不要把 `#41` 讲成地址。
- **块大小由真实 JVM 配置推导，但仍是教学近似模型（不是真实地址）**：`meta.config` 来自与目标同参数的 `java -XX:+PrintFlagsFinal -version` 实测（压缩指针、压缩类指针、对象对齐），尺寸随 `--jvm-args` / `JVM_ARGS` 变化；但仍保留简化——以 4B 槽位为最小块（`boolean/byte/char/short` 仍占 1 格 4B，未做字段间字节级共享与 HotSpot 字段重排）、String 简化为"对象头 + 内容字节"（真实还有 value 引用 / hash / coder 等字段）、帧头 8B 只是"返回地址 + 调用者帧指针"的示意、未计对象年龄位 / TLAB 等细节；`块 n` 按首次出现（分配）顺序，不是地址或偏移。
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
- **语言适配器**：按 [adapters/README.md](adapters/README.md) 完善 Python（dict/set、闭包、类属性、生成器），再接 C / C++（调试器 + DWARF，可展示真实地址与字节偏移）、JavaScript / TypeScript。
- **形态**：Web 主产品稳定后，再做 VS Code 扩展薄壳（调用本地 adapter + Webview 复用 viewer）；IntelliJ 插件按需再评估。

## 开发与维护

- 修改 adapter / viewer 后：Java 运行 `./scripts/run.sh <示例>`，Python 运行 `./scripts/run-python.sh <示例>`，重新生成受影响的 `out/` 文件，并运行 `node scripts/verify.mjs`；提交时把 `out/` 中的演示产物一并带上。CI 在 JDK 21 + Python 3.13 + Node 22 下重新生成并校验全部 9 份示例。
- `.github/workflows/pages.yml` 在 `main` 分支更新后自动发布演示站到 GitHub Pages（`web/index.html` + `out/preview*.html` + 截图）。
- 欢迎提 Issue / PR；新增语言或运行时按"加一个 adapter 产出同一份 trace JSON"的方向扩展。
