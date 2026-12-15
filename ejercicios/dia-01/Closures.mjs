function debounce(fn, ms) {
  let timer;
  function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  }
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

let llamadas = 0;
const d = debounce((x) => { llamadas++; console.log('ejecuta con', x); }, 100);
d(1); d(2); d(3); d(4); d(5);
setTimeout(() => console.log('llamadas:', llamadas), 300);