import assert from 'node:assert/strict';

const BASE_URL = process.env.API_URL || 'http://localhost:5000/api';

const runTests = async () => {
  console.log(`\nRunning IssuePulse API Smoke Tests against ${BASE_URL}\n`);
  let createdId = null;
  let passed = 0;

  const test = async (name, fn) => {
    await fn();
    passed += 1;
    console.log(`  [PASS] ${name}`);
  };

  try {
    await test('GET /health returns 200 ok', async () => {
      const res = await fetch(`${BASE_URL}/health`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.status, 'ok');
    });

    await test('POST /issues rejects invalid payload with 400', async () => {
      const res = await fetch(`${BASE_URL}/issues`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'ab', description: '', reporter: '' }),
      });
      const body = await res.json();
      assert.equal(res.status, 400);
      assert.equal(body.success, false);
      assert.ok(Array.isArray(body.errors) && body.errors.length >= 2);
    });

    await test('POST /issues creates a valid Critical issue (201)', async () => {
      const res = await fetch(`${BASE_URL}/issues`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Smoke Test: Auth token expiry race condition',
          description: 'Refresh token fails intermittently under concurrent API requests.',
          priority: 'Critical',
          category: 'Security',
          reporter: 'QA Bot',
        }),
      });
      const body = await res.json();
      assert.equal(res.status, 201);
      assert.equal(body.success, true);
      assert.equal(body.data.status, 'Open');
      createdId = body.data._id;
      assert.ok(createdId);
    });

    await test('GET /issues filters by priority & search query', async () => {
      const res = await fetch(`${BASE_URL}/issues?priority=Critical&search=Smoke+Test`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.ok(body.data.some((i) => i._id === createdId));
    });

    await test('GET /issues/stats returns aggregated counts', async () => {
      const res = await fetch(`${BASE_URL}/issues/stats`);
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.ok(body.data.total >= 1);
      assert.ok(body.data.critical >= 1);
    });

    await test('PUT /issues/:id updates status to Resolved', async () => {
      const res = await fetch(`${BASE_URL}/issues/${createdId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Resolved' }),
      });
      const body = await res.json();
      assert.equal(res.status, 200);
      assert.equal(body.data.status, 'Resolved');
    });

    await test('GET /issues/:id returns 400 for malformed ObjectId', async () => {
      const res = await fetch(`${BASE_URL}/issues/not-a-valid-id`);
      const body = await res.json();
      assert.equal(res.status, 400);
      assert.equal(body.success, false);
    });

    await test('DELETE /issues/:id deletes test issue & subsequent GET returns 404', async () => {
      const delRes = await fetch(`${BASE_URL}/issues/${createdId}`, { method: 'DELETE' });
      assert.equal(delRes.status, 200);

      const getRes = await fetch(`${BASE_URL}/issues/${createdId}`);
      assert.equal(getRes.status, 404);
    });

    console.log(`\nAll ${passed}/8 API tests passed.\n`);
  } catch (error) {
    console.error(`\n[FAIL] ${error.message}\n`);
    process.exit(1);
  }
};

runTests();
