import { describir, posicion } from './narrowing';

console.log(describir({ type: 'click', x: 10, y: 20 })); // Click en (10, 20)
console.log(posicion({ type: 'scroll', delta: 5 }));     // sin coordenadas