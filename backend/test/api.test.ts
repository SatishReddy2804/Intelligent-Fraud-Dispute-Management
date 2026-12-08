import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app';
import { createSession } from '../src/services/sessionStore';

async function withServer(fn: (baseUrl: string) => Promise<void>) {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  if (!addr || typeof addr === 'string') throw new Error('Invalid address');
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

test('GET /api/health returns healthy envelope', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { success: boolean; data: { status: string } };
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'ok');
  });
});

test('Protected routes reject unauthenticated requests with 401', async () => {
  await withServer(async (baseUrl) => {
    const r1 = await fetch(`${baseUrl}/api/customer/accounts`);
    assert.equal(r1.status, 401);
    const r2 = await fetch(`${baseUrl}/api/operations/summary`);
    assert.equal(r2.status, 401);
  });
});

test('Customer session is forbidden from operations routes (403)', async () => {
  await withServer(async (baseUrl) => {
    const { token } = createSession(
      {
        username: 'cust1',
        displayName: 'Customer One',
        email: 'cust1@example.com',
        role: 'customer',
        customerProfile: { found: true, sys_id: 'abc' },
        hasStaffAccess: false,
        hasCustomerAccess: true,
      },
      'Basic dGVzdDp0ZXN0'
    );
    const res = await fetch(`${baseUrl}/api/operations/summary`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(res.status, 403);
  });
});

test('Staff-only session is forbidden from customer-only routes (403)', async () => {
  await withServer(async (baseUrl) => {
    const { token } = createSession(
      {
        username: 'agent1',
        displayName: 'Agent One',
        email: 'agent1@example.com',
        role: 'staff',
        customerProfile: null,
        hasStaffAccess: true,
        hasCustomerAccess: false,
      },
      'Basic dGVzdDp0ZXN0'
    );
    const res = await fetch(`${baseUrl}/api/customer/cases`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(res.status, 403);
  });
});

test('Unknown endpoint returns 404 UNSUPPORTED_OPERATION', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/nonexistent`);
    assert.equal(res.status, 404);
    const body = (await res.json()) as { success: boolean; error: { code: string } };
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'UNSUPPORTED_OPERATION');
  });
});

test('Login validates required fields', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: '', password: '' }),
    });
    assert.equal(res.status, 400);
  });
});
