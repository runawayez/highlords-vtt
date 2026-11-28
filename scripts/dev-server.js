#!/usr/bin/env node
/* Servidor estático mínimo para desenvolvimento local, sem dependências.
 * Serve a pasta p2p/ (a mesma que a Vercel publica) em http://localhost:8000.
 * Uso: npm start   |   PORT=3000 npm start
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.resolve(__dirname, '..', 'p2p');
const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

function criarServidor() {
  return http.createServer((req, res) => {
    let caminho;
    try {
      caminho = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      res.writeHead(400);
      return res.end('Requisição inválida');
    }
    if (caminho === '/') caminho = '/index.html';
    const arquivo = path.resolve(raiz, '.' + caminho);
    if (arquivo !== raiz && !arquivo.startsWith(raiz + path.sep)) {
      res.writeHead(403);
      return res.end('Acesso negado');
    }
    fs.readFile(arquivo, (erro, dados) => {
      if (erro) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        return res.end('Não encontrado');
      }
      res.writeHead(200, {
        'content-type': tipos[path.extname(arquivo).toLowerCase()] || 'application/octet-stream',
        'cache-control': 'no-store',
      });
      res.end(dados);
    });
  });
}

if (require.main === module) {
  const porta = Number(process.env.PORT) || 8000;
  criarServidor().listen(porta, () => {
    console.log(`Highlords VTT em http://localhost:${porta}  (Ctrl+C para encerrar)`);
  });
}

module.exports = { criarServidor };
