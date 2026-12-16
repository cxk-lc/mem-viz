#!/usr/bin/env python3
"""Example: variables and references in Python (main frame + heap objects)."""


class User:
    def __init__(self, name, age):
        self.name = name
        self.age = age


def birthday(u):
    u.age = u.age + 1


def main():
    user = User("Tom", 20)
    alias = user
    alias.name = "Jerry"
    birthday(user)
    alias = None
    return user


main()
