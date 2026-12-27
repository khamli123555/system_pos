const request = require('supertest');
const { app } = require('../index');

describe('Restaurant POS API', () => {
    test('GET / returns welcome message', async () => {
        const res = await request(app).get('/');
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('message', 'Welcome to Restaurant POS API');
    });

    test('GET /api/orders without token returns 401', async () => {
        const res = await request(app).get('/api/orders');
        expect(res.statusCode).toBe(401);
    });
});
