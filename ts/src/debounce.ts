type Funcion = (texto: string) => void;

export function debounce(fn: Funcion, ms: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  
   function debounced(texto: string): void {
    clearTimeout(timer);
    timer = setTimeout(() => fn(texto), ms);
  }

  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

//Fijá un caso concreto: fn: (texto: string) => void. El retorno es esa misma función más cancel: ((texto: string) => void) & { cancel: () => void }