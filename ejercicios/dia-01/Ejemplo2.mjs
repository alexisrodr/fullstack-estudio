async function f() {
  console.log(1);
  await null;
  console.log(2);
}
console.log(0);
f();
console.log(3);

//Respuesta: 0 3 1 2