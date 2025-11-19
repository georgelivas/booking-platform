const request = require('supertest');
const app = require('../app');

describe('Users Service', () => {
  describe('GET /users', () => {
    it('should return all users', async () => {
      const response = await request(app)
        .get('/users')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(5);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('name');
      expect(response.body[0]).toHaveProperty('email');
      expect(response.body[0]).toHaveProperty('phone');
    });

    it('should return users with correct structure', async () => {
      const response = await request(app)
        .get('/users')
        .expect(200);

      const user = response.body[0];
      expect(user.id).toBe('1');
      expect(user.name).toBe('John Doe');
      expect(user.email).toBe('john.doe@example.com');
      expect(user.phone).toBe('+1-555-0101');
    });
  });

  describe('GET /users/:id', () => {
    it('should return a specific user by id', async () => {
      const response = await request(app)
        .get('/users/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id', '1');
      expect(response.body).toHaveProperty('name', 'John Doe');
      expect(response.body).toHaveProperty('email', 'john.doe@example.com');
      expect(response.body).toHaveProperty('phone', '+1-555-0101');
    });

    it('should return another user correctly', async () => {
      const response = await request(app)
        .get('/users/2')
        .expect(200);

      expect(response.body.id).toBe('2');
      expect(response.body.name).toBe('Jane Smith');
    });

    it('should return 404 for non-existent user', async () => {
      const response = await request(app)
        .get('/users/999')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', 'User not found');
    });

    it('should return 404 for invalid user id', async () => {
      const response = await request(app)
        .get('/users/invalid-id')
        .expect(404);

      expect(response.body.error).toBe('User not found');
    });
  });
});
