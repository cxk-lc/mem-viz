class Point {
    int x;
    int y;
    long id;
    boolean visible;
}

public class SizeDemo {
    static long totalBytes = 0L;

    public static void main(String[] args) {
        int count = 2;
        long big = 123456789L;
        double ratio = 0.75;
        boolean flag = true;
        Point p = new Point();
        p.x = 3;
        p.y = 4;
        p.id = 99L;
        p.visible = true;
        totalBytes = big;
        System.out.println(count + " " + ratio + " " + flag + " " + p.x + " " + p.id + " " + totalBytes);
    }
}
