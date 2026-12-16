#include <stdlib.h>

int main(void) {
    int *data = (int *)malloc(4 * sizeof(int));
    data[0] = 12;
    data[1] = 7;
    data[2] = 30;
    data[3] = 18;
    int max_v = data[0];
    int sum = 0;
    for (int i = 1; i < 4; i++) {
        if (data[i] > max_v) {
            max_v = data[i];
        }
        sum = sum + data[i];
    }
    return max_v + sum;
}
