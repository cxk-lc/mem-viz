public class TraverseDemo {
    public static void main(String[] args) {
        int[] data = {12, 7, 30, 18};
        int max = data[0];
        int sum = 0;
        for (int i = 1; i < data.length; i++) {
            if (data[i] > max) {
                max = data[i];
            }
            sum += data[i];
        }
        System.out.println("max=" + max + " sum=" + sum);
    }
}
