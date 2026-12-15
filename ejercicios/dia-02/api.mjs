import http from 'node:http';

let tasks = [];
let nextId = 1;

const sendJson = (res, status, data, headers = {}) => {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(data === undefined ? undefined : JSON.stringify(data));
};
const sendError = (res, status, code, message, headers = {}) =>
  sendJson(res, status, { error: { code, message } }, headers);

const readJson = async (req) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString().trim();
  return raw ? JSON.parse(raw) : undefined; // lanza SyntaxError si es inválido
};

// Devuelve el entero >= 0, el default si el param no vino, o null si es inválido
const parseNonNegInt = (value, fallback) => {
  if (value === null) return fallback;
  return /^\d+$/.test(value) ? Number(value) : null;
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const match = url.pathname.match(/^\/tasks(?:\/(\d+))?$/);
    if (!match) return sendError(res, 404, 'NOT_FOUND', 'Ruta inexistente');
    const id = match[1] ? Number(match[1]) : null;

    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Origin': 'http://localhost:5173',
          'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '600',
        });
        return res.end();
      }

    function validateTitle(title){
      const status = typeof title === 'string' && title.trim() ? true : false;
      return status
    }

    // GET /tasks  -> lista todas
    // GET /tasks/:id -> devuelve una
    if (req.method === 'GET') {
      // GET /tasks/:id
      res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
      if (id !== null) {
        const task = tasks.find((t) => t.id === id);
        if (!task) return sendError(res, 404, 'TASK_NOT_FOUND', 'Tarea inexistente');
        return sendJson(res, 200, task);
      }

      // GET /tasks?limit=10&offset=0&done=true
      const q = url.searchParams;

      const limit = parseNonNegInt(q.get('limit'), undefined);
      if (limit === null) return sendError(res, 400, 'INVALID_QUERY', 'limit debe ser un entero >= 0');

      const offset = parseNonNegInt(q.get('offset'), 0);
      if (offset === null) return sendError(res, 400, 'INVALID_QUERY', 'offset debe ser un entero >= 0');

      const doneParam = q.get('done');
      if (doneParam !== null && doneParam !== 'true' && doneParam !== 'false') {
        return sendError(res, 400, 'INVALID_QUERY', "done debe ser 'true' o 'false'");
      }

      let result = tasks;
      if (doneParam !== null) {
        const done = doneParam === 'true';
        result = result.filter((t) => t.done === done);
      }

      const total = result.length;
      result = result.slice(offset, limit === undefined ? undefined : offset + limit);

      return sendJson(res, 200, result, { 'X-Total-Count': String(total) });
    }

    //POST /tasks -> crea una tarea
    if (req.method === 'POST'){
      // POST /tasks/:id
      if (id !== null) return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'no está permitido sobre /tasks/:id', { Allow: 'GET, PUT, PATCH, DELETE' });
      const json = await readJson(req);
      if(typeof json !== 'object' || json === null || Array.isArray(json) || !validateTitle(json.title)){
        return sendError(res, 400, 'VALIDATION_ERROR', 'Title es obligatorio y debe ser un string no vacío');
      }
        
      const task = {
        id: nextId,
        title: json.title.trim(),
        done: false,
        createdAt: new Date()
      };

      tasks.push(task);

      nextId++;

      return sendJson(res, 201, task, { Location: `/tasks/${task.id}` });
    }

    //PATCH /tasks/:id
    if (req.method === 'PATCH'){
      if (id === null) return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Método no permitido', {Allow: 'GET, POST'});
      
      const task = tasks.find((t) => t.id === id);
      if (!task) return sendError(res, 404, 'TASK_NOT_FOUND', 'Tarea inexistente');
      
      const json = await readJson(req);
      if(typeof json !== 'object' || json === null || Array.isArray(json)){
        return sendError(res, 400, 'VALIDATION_ERROR', 'El body debe ser JSON.');
      }

      const update = {};

      if(Object.hasOwn(json, "title")){
        if(validateTitle(json.title)){
           update.title = json.title.trim();
        }
        else {
          return sendError(res, 400, 'VALIDATION_ERROR', 'Title debe ser un string no vacio.');
        }
      } 
      if (Object.hasOwn(json, "done")) {
        if(typeof json.done === 'boolean'){
          update.done = json.done;
        } else {
          return sendError(res, 400, 'VALIDATION_ERROR', 'Done debe ser un boolean.');
        }   
      } 


      if(Object.keys(update).length === 0) return sendError(res, 400, 'VALIDATION_ERROR', 'No se han modificado campos.');


      Object.assign(task, update);
      return sendJson(res, 200, task);

    }

    //PUT /tasks/:id
    if (req.method === 'PUT'){

      if (id === null) return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Método no permitido', {Allow: 'GET, POST'});

      const task = tasks.find((t) => t.id === id);
      if (!task) return sendError(res, 404, 'TASK_NOT_FOUND', 'Tarea inexistente');

      const json = await readJson(req);
      if(typeof json !== 'object' || json === null || Array.isArray(json)){
        return sendError(res, 400, 'VALIDATION_ERROR', 'El body debe ser JSON.');
      }

      const update = {};

      if(Object.hasOwn(json, "title")){
        if(validateTitle(json.title)){
           update.title = json.title.trim();
        }else {
          return sendError(res, 400, 'VALIDATION_ERROR', 'Title debe ser un string no vacio.');
        }
      }else {
        return sendError(res, 400, 'VALIDATION_ERROR', 'Se debe incluir un title.');
      }
      
      if(Object.hasOwn(json, "done")){
        if(typeof json.done === 'boolean'){
           update.done = json.done;
        }else {
          return sendError(res, 400, 'VALIDATION_ERROR', 'Done debe ser un boolean.');
        }  
      } else{
        update.done = false;
      }

      Object.assign(task, update);

      return sendJson(res, 200, task);

    }

    //DELETE /tasks/:id
    if (req.method === 'DELETE'){

      if (id === null) return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Método no permitido', {Allow: 'GET, POST'});

      const task = tasks.find((t) => t.id === id);
      if (!task) return sendError(res, 404, 'TASK_NOT_FOUND', 'Tarea inexistente');

      tasks = tasks.filter(t => t.id !== id);

      return sendJson(res, 204);

    }

    return sendError(res, 405, 'METHOD_NOT_ALLOWED', 'Método no permitido', { Allow: id === null ? 'GET, POST' : 'GET, PATCH, PUT, DELETE' });
  } catch (e) {
    if (e instanceof SyntaxError) return sendError(res, 400, 'INVALID_JSON', 'El body no es JSON válido');
    console.error(e);
    sendError(res, 500, 'INTERNAL_ERROR', 'Error interno');
  }
});

server.listen(4000, () => console.log('API en http://localhost:4000'));