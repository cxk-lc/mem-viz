let totalBirthdays = 0;

function makeUser(name, age) {
  return { name, age };
}

function birthday(u) {
  u.age += 1;
  totalBirthdays += 1;
}

function main() {
  const user = makeUser("Tom", 20);
  const alias = user;
  alias.name = "Jerry";
  birthday(user);
  const tags = new Set(["red", "blue"]);
  return [user, tags];
}

main();
