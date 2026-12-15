// eco.mjs
import http from 'node:http';

const server = http.createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString();

  const respuesta = { method: req.method, url: req.url, headers: req.headers, body: raw };
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(respuesta, null, 2));
});

server.listen(3000, () => console.log('Eco en http://localhost:3000'));