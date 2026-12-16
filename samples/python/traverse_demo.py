#!/usr/bin/env python3
"""Example: list creation and a for-loop traversal with index cursor i."""


def main():
    data = [12, 7, 30, 18]
    max_v = data[0]
    total = 0
    for i in range(1, len(data)):
        if data[i] > max_v:
            max_v = data[i]
        total += data[i]
    return max_v, total


main()
