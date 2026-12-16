public class ArrayDemo {
    static int sum(int[] a, int count) {
        int total = 0;
        for (int i = 0; i < count; i++) {
            total = total + a[i];
        }
        return total;
    }

    public static void main(String[] args) {
        int[] scores = new int[3];
        scores[0] = 90;
        scores[1] = 85;
        scores[2] = 77;
        int result = sum(scores, 3);
        System.out.println(result);
    }
}
