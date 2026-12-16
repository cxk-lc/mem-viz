let lastSum = 0;

function main() {
  const data = [12, 7, 30, 18];
  let maxV = data[0];
  let sum = 0;
  for (let i = 1; i < data.length; i++) {
    if (data[i] > maxV) {
      maxV = data[i];
    }
    sum += data[i];
  }
  lastSum = sum;
  return [maxV, sum];
}

main();
