#!/usr/bin/env python3
"""Example: recursion — fact(4) pushes 5 frames (module + main + 3? see trace)."""


def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)


def main():
    result = fact(4)
    return result


main()
