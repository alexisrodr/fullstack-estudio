type Funcion = (n: number) => number;

export function once(fn: Funcion) {
  let llamada = false;
  let resultado: number;
  return function (texto: number): number {
    if (!llamada) {
      llamada = true;
      resultado = fn(texto);
    }
    return resultado;
  };
}

//fn: (n: number) => number, devuelve (n: number) => number