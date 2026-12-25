import assert from 'node:assert/strict';
import { test } from 'node:test';
import jwt from 'jsonwebtoken';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/apiforge_http_tests';
process.env.JWT_SECRET = 'fixture-http-test-secret-with-32-bytes';
process.env.CORS_ORIGINS = 'http://localhost:3000';

const { app } = await import('../src/app.js');

function token(role = 'user', subject = '507f1f77bcf86cd799439011') {
  return jwt.sign({ role }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    subject,
    issuer: 'apiforge-validation',
    audience: 'apiforge-api',
    expiresIn: '15m',
  });
}

test('HTTP boundary, validation, and safe errors work without a database', async (t) => {
  await t.test('liveness is available and readiness reports unavailable MongoDB', async () => {
    await request(app).get('/health/live').expect(200);
    const response = await request(app).get('/health/ready').expect(503);
    assert.equal(response.body.error.code, 'NOT_READY');
  });

  await t.test('security headers and explicit CORS origins are applied', async () => {
    const allowed = await request(app).get('/health/live').set('Origin', 'http://localhost:3000').expect(200);
    assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:3000');
    assert.ok(allowed.headers['x-content-type-options']);
    const denied = await request(app).get('/health/live').set('Origin', 'https://untrusted.example').expect(200);
    assert.equal(denied.headers['access-control-allow-origin'], undefined);
  });

  await t.test('registration rejects malformed input before database access', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({ email: 'bad', password: 'short' }).expect(400);
    assert.equal(response.body.error.code, 'VALIDATION_ERROR');
    assert.ok(Array.isArray(response.body.error.details));
  });

  await t.test('unprotected access and invalid tokens are rejected', async () => {
    await request(app).get('/api/v1/notes').expect(401);
    await request(app).get('/api/v1/notes').set('Authorization', 'Bearer invalid').expect(401);
  });

  await t.test('route, query, and patch inputs are validated before any database call', async () => {
    const auth = { Authorization: `Bearer ${token()}` };
    const params = await request(app).get('/api/v1/notes/not-an-object-id').set(auth).expect(400);
    assert.equal(params.body.error.code, 'VALIDATION_ERROR');
    await request(app).get('/api/v1/notes?limit=5000').set(auth).expect(400);
    await request(app).patch('/api/v1/notes/507f1f77bcf86cd799439011').set(auth).send({ owner: 'attacker' }).expect(400);
  });

  await t.test('admin function access is checked before data access', async () => {
    await request(app).get('/api/v1/notes/admin/all').set({ Authorization: `Bearer ${token('user')}` }).expect(403);
  });

  await t.test('malformed and oversized request bodies receive safe errors', async () => {
    const malformed = await request(app).post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{').expect(400);
    assert.equal(malformed.body.error.code, 'INVALID_JSON');
    assert.equal(JSON.stringify(malformed.body).includes('SyntaxError'), false);
    const oversized = await request(app).post('/api/v1/auth/login').set('Content-Type', 'application/json').send({ payload: 'x'.repeat(17 * 1024) }).expect(413);
    assert.equal(oversized.body.error.code, 'PAYLOAD_TOO_LARGE');
    assert.equal(oversized.body.error.message, 'Request body is too large');
  });

  await t.test('unknown routes return structured 404 and request IDs', async () => {
    const response = await request(app).get('/missing').expect(404);
    assert.equal(response.body.error.code, 'ROUTE_NOT_FOUND');
    assert.equal(response.headers['x-request-id'].length, 36);
  });

  await t.test('authentication rate limits return the standard structured error', async () => {
    for (let index = 0; index < 9; index += 1) {
      await request(app).post('/api/v1/auth/register').send({}).expect(400);
    }
    const response = await request(app).post('/api/v1/auth/register').send({}).expect(429);
    assert.equal(response.body.error.code, 'RATE_LIMITED');
  });
});
