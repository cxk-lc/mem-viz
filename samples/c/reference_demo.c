#include <stdlib.h>

struct User {
    char *name;
    int age;
};

int counter = 0;

void birthday(struct User *u) {
    u->age = u->age + 1;
    counter = counter + 1;
}

int main(void) {
    struct User *user = (struct User *)malloc(sizeof(struct User));
    user->name = "Tom";
    user->age = 20;
    struct User *alias = user;
    alias->name = "Jerry";
    birthday(user);
    alias = NULL;
    return counter;
}
