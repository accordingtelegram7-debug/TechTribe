const express = require('express');
const serverless = require('serverless-http');
const { app: serverApp, initializeDatabase } = require('../../server');

const app = express();
let databaseInitialization;

app.use((req, res, next) => {
  const functionPath = '/.netlify/functions/api';
  const queryIndex = req.url.indexOf('?');
  const pathname = queryIndex === -1 ? req.url : req.url.slice(0, queryIndex);
  const query = queryIndex === -1 ? '' : req.url.slice(queryIndex);
  const routePath = pathname.startsWith(functionPath)
    ? pathname.slice(functionPath.length) || '/'
    : pathname;
  const apiPath = routePath === '/api' || routePath.startsWith('/api/')
    ? routePath
    : `/api${routePath === '/' ? '' : routePath}`;

  req.url = `${apiPath}${query}`;
  next();
});

app.use((req, res, next) => {
  databaseInitialization ||= initializeDatabase().then((ok) => {
    // Retry on the next request if initialization failed (e.g. transient DB error)
    if (!ok) databaseInitialization = undefined;
  });
  databaseInitialization.then(() => next(), next);
});

app.use(serverApp);

module.exports.handler = serverless(app);
