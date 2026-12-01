'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../src/server');
let server;
let origin;
before(async () => {
  server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = 'http://127.0.0.1:' + server.address().port;
});
after(async () => { await new Promise(resolve => server.close(resolve)); });
test('healthcheck повертає OK та JSON', async () => {
  const response = await fetch(origin + '/api/health');
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.status, 'ok');
  assert.equal(data.app, 'StudySprint');
});
test('головна сторінка доступна', async () => {
  const response = await fetch(origin);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /StudySprint/);
});
test('статичний CSS доступний', async () => {
  const response = await fetch(origin + '/style.css');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/css/);
});
test('API повертає пораду', async () => {
  const response = await fetch(origin + '/api/tip');
  assert.equal(response.status, 200);
  assert.ok((await response.json()).tip.length > 10);
});
test('неіснуючий шлях — 404', async () => {
  assert.equal((await fetch(origin + '/does-not-exist')).status, 404);
});
test('непідтримуваний метод — 405', async () => {
  assert.equal((await fetch(origin + '/api/health', {method:'POST'})).status, 405);
});
