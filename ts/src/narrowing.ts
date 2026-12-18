export type Resultado =
  | { kind: 'ok'; value: number }
  | { kind: 'error'; message: string }
  | { kind: 'loading' };

export function ok(value: number): Resultado {
  return { kind: 'ok', value };
}

export function fail(message: string): Resultado {
  return { kind: 'error', message };
}

export function mostrar(r: Resultado): string{
  switch (r.kind) {
  case 'ok':
      return `Valor: ${r.value}`;
    case 'error':
      return `Error: ${r.message}`;
    case 'loading': 
      return 'Cargando...';
    default: {
      const exhaustivo: never = r;
      return exhaustivo;
    }
  }
}

export function dividir(a: number, b: number): Resultado {
  if (b === 0) return fail('No se puede dividir por cero');
  return ok(a / b);
}

//Qué escribir: parsearEdad(input: unknown): Resultado. Devuelve ok con la edad solo si es un número entero entre 0 y 120; en cualquier otro caso devuelve fail con un mensaje claro.
export function parsearEdad(input: unknown): Resultado {
  
  if(typeof input !== 'number') return fail('No es un numero.');

  if (!Number.isInteger(input)) return fail('La edad debe ser un entero');

  if (input < 0 || input > 120) return fail('La edad debe estar entre 0 y 120');

  return ok(input);

}

type Evento =
  | { type: 'click'; x: number; y: number }
  | { type: 'keypress'; key: string }
  | { type: 'scroll'; delta: number };

  export function describir(e: Evento): string {
    switch (e.type) {
    case 'click':
      return `Es un click en x: ${e.x}, y: ${e.y}`;
    case 'keypress':
      return `Es un keypress de: ${e.key}`;
    case 'scroll': 
      return `Es un scroll de: ${e.delta}`;
    default: {
      const exhaustivo: never = e;
      return exhaustivo;
    }
  }
  }

  export function posicion(e: Evento): string {
  if ('x' in e) return `(${e.x}, ${e.y})`; // acá e es la variante click
  return 'sin coordenadas';
}