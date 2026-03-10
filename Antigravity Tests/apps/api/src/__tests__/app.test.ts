import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../server.js';

describe('API Foundation', () => {
  it('should return 404 for an unknown route', async () => {
    const res = await request(app).get('/api/unknown-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('should return healthy on the healthcheck endpoint', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('healthy');
  });
});
