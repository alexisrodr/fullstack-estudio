import { z } from 'zod';
import { fetchWithRetry } from './fetch-with-retry';

const TodoSchema = z.object({
  userId: z.number(),
  id: z.number(),
  title: z.string(),
  completed: z.boolean(),
});
type Todo = z.infer<typeof TodoSchema>;

const datos = await fetchWithRetry('https://jsonplaceholder.typicode.com/todos/1');
const r = TodoSchema.safeParse(datos);

if (r.success) {
  const todo: Todo = r.data;
  console.log(todo.title);
} else {
  console.log(r.error.issues);
}