type Args = [number];

export function memoize(fn: (...args: Args) => number): (...args: Args) => number {
  const cache = new Map<string, number>();

  return (...args: Args): number => {
    const key = JSON.stringify(args);
    const guardado = cache.get(key);
    if (guardado !== undefined) return guardado;

    const resultado = fn(...args);
    cache.set(key, resultado);
    return resultado;
  };
}

//Igual, con Map<string, number> como caché