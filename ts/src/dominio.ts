import { z } from 'zod';

export const RolSchema = z.enum(['admin', 'cliente']);

export const UsuarioSchema = z.object({
  id: z.number().int().positive(),
  nombre: z.string().min(1),
  email: z.email(),
  rol: RolSchema,
});

export type Rol = z.infer<typeof RolSchema>;
export type Usuario = z.infer<typeof UsuarioSchema>;

const SalaBase = z.object({
  id: z.number().int().positive(),
  nombre: z.string().min(1),
  tematica: z.string().min(1),
  dificultad: z.number().int().min(1).max(5),
  duracionMin: z.number().int().positive(),
  reseteoMin: z.number().int().min(0),
  minJugadores: z.number().int().positive(),
  maxJugadores: z.number().int().positive(),
  precioPorJugador: z.number().positive(),
});

const rangoValido = (s: { minJugadores: number; maxJugadores: number }) =>
  s.minJugadores <= s.maxJugadores;

const mensajeRango = {
  message: 'minJugadores no puede superar a maxJugadores',
  path: ['minJugadores'],
};

export const SalaSchema = SalaBase.refine(rangoValido, mensajeRango);

export const CrearSalaSchema = SalaBase.omit({ id: true }).refine(rangoValido, mensajeRango);

export const ActualizarSalaSchema = SalaBase.omit({ id: true }).partial();

export type Sala = z.infer<typeof SalaSchema>;
export type CrearSala = z.infer<typeof CrearSalaSchema>;
export type ActualizarSala = z.infer<typeof ActualizarSalaSchema>;

export const EstadoReservaSchema = z.enum(['confirmada', 'cancelada']);

const ReservaBase = z.object({
  id: z.number().int().positive(),
  salaId: z.number().int().positive(),
  usuarioId: z.number().int().positive(),
  inicio: z.iso.datetime(),
  fin: z.iso.datetime(),
  jugadores: z.number().int().positive(),
  precioTotal: z.number().nonnegative(),
  estado: EstadoReservaSchema,
});

export const ReservaSchema = ReservaBase.refine(
  (r) => Date.parse(r.inicio) < Date.parse(r.fin),
  { message: 'inicio debe ser anterior a fin', path: ['fin'] },
);

export type Reserva = z.infer<typeof ReservaSchema>;

export const CrearReservaSchema = ReservaBase.pick({
  salaId: true,
  jugadores: true,
  inicio: true,
});

export const CrearUsuarioSchema = z.object({
  nombre: z.string().min(1),
  email: z.email(),
  password: z.string().min(8),
});

export type CrearReserva = z.infer<typeof CrearReservaSchema>;
export type CrearUsuario = z.infer<typeof CrearUsuarioSchema>;


import { fail, ok, type Resultado } from './narrowing';

export function calcularPrecio(sala: Sala, jugadores: number): Resultado {
  if (jugadores < sala.minJugadores || jugadores > sala.maxJugadores) {
    return fail(`La sala admite entre ${sala.minJugadores} y ${sala.maxJugadores} jugadores`);
  }
  return ok(jugadores * sala.precioPorJugador);
}

export function mostrarErrores(error: z.ZodError): string[] {
  return error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
}

