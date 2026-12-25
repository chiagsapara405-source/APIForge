import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import path from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import request from 'supertest';

let mongo;
let app;
let User;
let tokenA;
let tokenB;
let noteId;
let localTestDatabaseName;

before(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'fixture-test-secret-with-at-least-32-bytes';
  process.env.CORS_ORIGINS = 'http://localhost:3000';
  if (process.env.MONGODB_TEST_URI) {
    const testUrl = new URL(process.env.MONGODB_TEST_URI);
    if (testUrl.protocol !== 'mongodb:' || !['localhost', '127.0.0.1', '::1', '[::1]'].includes(testUrl.hostname)) {
      throw new Error('MONGODB_TEST_URI must point to a local mongodb:// service');
    }
    localTestDatabaseName = `apiforge_fixture_test_${randomUUID().replaceAll('-', '')}`;
    testUrl.pathname = `/${localTestDatabaseName}`;
    process.env.MONGODB_URI = testUrl.toString();
  } else {
    process.env.MONGOMS_DOWNLOAD_DIR = path.resolve(process.cwd(), '.cache', 'mongodb-binaries');
    process.env.MONGOMS_VERSION = '8.0.40';
    mongo = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongo.getUri('apiforge_fixture_test');
  }

  ({ app } = await import('../src/app.js'));
  ({ User } = await import('../src/models/user.js'));
  const { Note } = await import('../src/models/note.js');
  const { connectDatabase } = await import('../src/config/database.js');
  await connectDatabase(process.env.MONGODB_URI);
  await Promise.all([User.init(), Note.init()]);
});

after(async () => {
  const { closeDatabase } = await import('../src/config/database.js');
  if (localTestDatabaseName) {
    const mongoose = (await import('mongoose')).default;
    if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  }
  await closeDatabase();
  await mongo?.stop();
});

test('MongoDB-backed REST API enforces validation, authentication, ownership, roles, pagination, and CRUD', async (t) => {
  await t.test('health routes reflect database readiness', async () => {
    const live = await request(app).get('/health/live').expect(200);
    assert.equal(live.body.data.status, 'live');
    await request(app).get('/health/ready').expect(200);
  });

  await t.test('registration validates input and never serializes password hashes', async () => {
    await request(app).post('/api/v1/auth/register').send({ email: 'broken' }).expect(400);
    const response = await request(app).post('/api/v1/auth/register').send({ email: 'owner@example.test', password: 'correct-horse-1' }).expect(201);
    assert.equal(response.body.data.user.email, 'owner@example.test');
    assert.equal(response.body.data.user.role, 'user');
    assert.equal(typeof response.body.data.accessToken, 'string');
    assert.equal(JSON.stringify(response.body).includes('passwordHash'), false);
    tokenA = response.body.data.accessToken;
    await request(app).post('/api/v1/auth/register').send({ email: 'owner@example.test', password: 'correct-horse-1' }).expect(409);
  });

  await t.test('login uses a generic credential failure and returns a valid bearer token', async () => {
    await request(app).post('/api/v1/auth/login').send({ email: 'owner@example.test', password: 'incorrect-password' }).expect(401);
    const response = await request(app).post('/api/v1/auth/login').send({ email: 'owner@example.test', password: 'correct-horse-1' }).expect(200);
    tokenA = response.body.data.accessToken;
  });

  await t.test('protected routes reject missing and malformed credentials', async () => {
    await request(app).get('/api/v1/notes').expect(401);
    const response = await request(app).get('/api/v1/notes').set('Authorization', 'Bearer invalid').expect(401);
    assert.equal(response.body.error.code, 'INVALID_TOKEN');
  });

  await t.test('input is allowlisted and list pagination is bounded', async () => {
    await request(app).post('/api/v1/notes').set('Authorization', `Bearer ${tokenA}`).send({ title: 'one', owner: 'attacker' }).expect(400);
    await request(app).get('/api/v1/notes?limit=5000').set('Authorization', `Bearer ${tokenA}`).expect(400);
  });

  await t.test('owner can create, list, read, update, and delete a note', async () => {
    const created = await request(app).post('/api/v1/notes').set('Authorization', `Bearer ${tokenA}`).send({ title: 'First note', body: 'private' }).expect(201);
    noteId = created.body.data.id;
    assert.equal(created.headers.location, `/api/v1/notes/${noteId}`);

    await request(app).post('/api/v1/notes').set('Authorization', `Bearer ${tokenA}`).send({ title: 'Second note', status: 'done' }).expect(201);
    const list = await request(app).get('/api/v1/notes?page=1&limit=1&status=open&sort=newest').set('Authorization', `Bearer ${tokenA}`).expect(200);
    assert.equal(list.body.data.length, 1);
    assert.equal(list.body.pagination.total, 1);

    const read = await request(app).get(`/api/v1/notes/${noteId}`).set('Authorization', `Bearer ${tokenA}`).expect(200);
    assert.equal(read.body.data.title, 'First note');
    const update = await request(app).patch(`/api/v1/notes/${noteId}`).set('Authorization', `Bearer ${tokenA}`).send({ status: 'done' }).expect(200);
    assert.equal(update.body.data.status, 'done');
    await request(app).delete(`/api/v1/notes/${noteId}`).set('Authorization', `Bearer ${tokenA}`).expect(204);
    await request(app).get(`/api/v1/notes/${noteId}`).set('Authorization', `Bearer ${tokenA}`).expect(404);
  });

  await t.test('another user cannot read, change, or delete the resource', async () => {
    const registered = await request(app).post('/api/v1/auth/register').send({ email: 'other@example.test', password: 'another-horse-2' }).expect(201);
    tokenB = registered.body.data.accessToken;
    const owned = await request(app).post('/api/v1/notes').set('Authorization', `Bearer ${tokenA}`).send({ title: 'owner only' }).expect(201);
    const id = owned.body.data.id;
    await request(app).get(`/api/v1/notes/${id}`).set('Authorization', `Bearer ${tokenB}`).expect(404);
    await request(app).patch(`/api/v1/notes/${id}`).set('Authorization', `Bearer ${tokenB}`).send({ title: 'stolen' }).expect(404);
    await request(app).delete(`/api/v1/notes/${id}`).set('Authorization', `Bearer ${tokenB}`).expect(404);
  });

  await t.test('role middleware blocks users and allows admins on the admin route', async () => {
    await request(app).get('/api/v1/notes/admin/all').set('Authorization', `Bearer ${tokenA}`).expect(403);
    const bcrypt = (await import('bcryptjs')).default;
    const passwordHash = await bcrypt.hash('admin-password-3', 12);
    const admin = await User.create({ email: 'admin@example.test', passwordHash, role: 'admin' });
    const jwt = (await import('jsonwebtoken')).default;
    const { env } = await import('../src/config/env.js');
    const adminToken = jwt.sign({ role: admin.role }, env.JWT_SECRET, { algorithm: 'HS256', subject: admin.id, issuer: 'apiforge-validation', audience: 'apiforge-api', expiresIn: '15m' });
    await request(app).get('/api/v1/notes/admin/all').set('Authorization', `Bearer ${adminToken}`).expect(200);
  });

  await t.test('unknown routes and malformed JSON return safe structured errors', async () => {
    const route = await request(app).get('/does-not-exist').expect(404);
    assert.equal(route.body.error.code, 'ROUTE_NOT_FOUND');
    const malformed = await request(app).post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{').expect(400);
    assert.equal(malformed.body.error.code, 'INVALID_JSON');
    assert.equal(JSON.stringify(malformed.body).includes(' at '), false);
  });
});
