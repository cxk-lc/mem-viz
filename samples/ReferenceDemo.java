class User {
    String name;
    int age;

    User(String name, int age) {
        this.name = name;
        this.age = age;
    }
}

public class ReferenceDemo {
    static int created = 0;

    static void birthday(User u) {
        u.age = u.age + 1;
        created = created + 1;
    }

    public static void main(String[] args) {
        int count = 3;
        User user = new User("Tom", 20);
        User alias = user;
        alias.name = "Jerry";
        birthday(user);
        alias = null;
        System.out.println(user.name + " age=" + user.age + " count=" + count + " created=" + created);
    }
}
