#!/usr/bin/env python3
"""MemViz C adapter (basic) - compiles a single C file and drives LLDB.

Usage:
    python3 adapters/c/memviz_c_adapter.py --source samples/c/traverse_demo.c \
        --out out/trace-c-traverse.json [--max-steps 400] [--timeout 20] [--verbose]

Requires: a C compiler (`cc`/`clang`) and `lldb` with its Python scripting module
(macOS Command Line Tools / Xcode; on Linux install `clang` + `lldb`).
Limitations (basic): single-file C, line breakpoints only, heap blocks tracked
via an LLDB breakpoint on `malloc` (calloc/realloc not tracked), local/global
aggregates are flattened into individual slots, values before their declaration
line or on the declaration line itself are omitted, atomic/long double/stdint
aliases beyond int/long/short/char/float/double/bool are shown as int-like.
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent


def main() -> None:
    ap = argparse.ArgumentParser(description="MemViz C adapter (LLDB based, basic)")
    ap.add_argument("--source", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--max-steps", type=int, default=400)
    ap.add_argument("--max-objects", type=int, default=200)
    ap.add_argument("--timeout", type=float, default=20.0)
    ap.add_argument("--cc", default=os.environ.get("CC", "cc"))
    ap.add_argument("--lldb", default=os.environ.get("MEMVIZ_LLDB", "lldb"))
    ap.add_argument("--verbose", action="store_true")
    args = ap.parse_args()

    source = Path(args.source).resolve()
    out = Path(args.out).resolve()
    if not source.is_file():
        print(f"source not found: {source}", file=sys.stderr)
        raise SystemExit(2)

    with tempfile.TemporaryDirectory(prefix="memviz-c-") as td:
        exe = Path(td) / (source.stem + ".bin")
        cc = subprocess.run([args.cc, "-g", "-O0", "-fno-omit-frame-pointer", str(source), "-o", str(exe)],
                            capture_output=True, text=True)
        if cc.returncode != 0:
            text = (cc.stderr or cc.stdout or "").strip()
            text = text.replace(str(source), source.name)
            print(text, file=sys.stderr)
            raise SystemExit(1)
        if not exe.exists():
            print("编译失败：未生成可执行文件", file=sys.stderr)
            raise SystemExit(1)

        err_file = Path(td) / "error.txt"
        env = dict(os.environ)
        env.update({
            "MEMVIZ_C_SOURCE": str(source),
            "MEMVIZ_C_EXE": str(exe),
            "MEMVIZ_C_OUT": str(out),
            "MEMVIZ_C_ERR": str(err_file),
            "MEMVIZ_C_MAX_STEPS": str(max(1, args.max_steps)),
            "MEMVIZ_C_MAX_OBJECTS": str(max(1, args.max_objects)),
        })
        driver = str(HERE / "trace_lldb.py")
        try:
            res = subprocess.run(
                [args.lldb, "-b", "-o", f'command script import "{driver}"'],
                env=env, capture_output=True, text=True, timeout=max(2.0, args.timeout),
            )
            timed_out = False
        except subprocess.TimeoutExpired:
            timed_out = True
            res = None
        except FileNotFoundError:
            print(f"未找到 lldb（{args.lldb}）。请安装 LLDB 或设置 MEMVIZ_LLDB。", file=sys.stderr)
            raise SystemExit(1)

        if timed_out:
            print(f"追踪超时（>{args.timeout:g}s）", file=sys.stderr)
            raise SystemExit(124)
        if err_file.exists():
            msg = err_file.read_text(encoding="utf-8", errors="replace").strip()
            if msg:
                print(msg, file=sys.stderr)
                raise SystemExit(1)
        if not out.is_file():
            msg = ((res.stderr or "") + "\n" + (res.stdout or "")).strip()
            print("C 追踪失败：未生成 trace\n" + msg[-1500:], file=sys.stderr)
            raise SystemExit(1)

    print(f"C trace -> {out}", file=sys.stderr)


if __name__ == "__main__":
    main()
