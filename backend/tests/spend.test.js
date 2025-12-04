// backend/tests/spend.test.js
const request = require('supertest');

// require server (server.js exports { app, server })
const { app, server } = require('../src/server');

describe('Spend API (integration)', () => {
  afterAll((done) => {
    // close the http server to allow Jest to exit cleanly
    if (server && server.close) {
      server.close(() => done());
    } else {
      done();
    }
  });

  test('GET /api/spend returns meta + data array', async () => {
    const res = await request(app).get('/api/spend').expect(200);
    expect(res.body).toBeDefined();
    expect(res.body.meta).toBeDefined();
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(typeof res.body.meta.total_items).toBe('number');
  });

  test('Filtering by cloud works (cloud=AWS returns only AWS provider rows)', async () => {
    const res = await request(app).get('/api/spend?cloud=AWS').expect(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    for (const row of res.body.data) {
      expect(String(row.cloud_provider).toLowerCase()).toBe('aws');
    }
  });

  test('Filtering by month works (YYYY-MM)', async () => {
    const res = await request(app).get('/api/spend?month=2025-02').expect(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    for (const row of res.body.data) {
      expect(row.date.slice(0, 7)).toBe('2025-02');
    }
  });

  test('GET /api/spend/export returns CSV with header', async () => {
    const res = await request(app)
      .get('/api/spend/export')
      .expect(200)
      .expect('Content-Type', /text\/csv/);

    const text = res.text;
    expect(text).toBeTruthy();
    const firstLine = text.split(/\r?\n/)[0];
    expect(firstLine.toLowerCase()).toContain('id');
    expect(firstLine.toLowerCase()).toContain('date');
    expect(firstLine.toLowerCase()).toContain('cloud_provider');
  });
});
