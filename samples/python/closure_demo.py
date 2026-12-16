#!/usr/bin/env python3
"""Example: closures — function objects with shared, mutable closure cells."""


def make_counter(start):
    count = start

    def inc(step):
        nonlocal count
        count = count + step
        return count

    return inc


def main():
    c1 = make_counter(0)
    c2 = make_counter(10)
    a = c1(1)
    b = c1(2)
    d = c2(5)
    return a, b, d


main()
