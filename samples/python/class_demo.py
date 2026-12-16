#!/usr/bin/env python3
"""Example: class attributes, __slots__ instances, dict fields and a set."""


class Counter:
    total = 0
    __slots__ = ("name", "value")

    def __init__(self, name, value):
        self.name = name
        self.value = value

    def add(self, n):
        self.value = self.value + n
        Counter.total = Counter.total + n


def main():
    scores = {"Tom": 80, "Jerry": 92}
    seen = {3, 1, 2}
    c = Counter("hits", 0)
    c.add(2)
    c.add(3)
    scores["Tom"] = 88
    seen.add(4)
    return c, scores, seen


main()
