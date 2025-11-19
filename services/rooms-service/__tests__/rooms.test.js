const request = require('supertest');
const app = require('../app');

describe('Rooms Service', () => {
  describe('GET /rooms', () => {
    it('should return all rooms', async () => {
      const response = await request(app)
        .get('/rooms')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBe(8);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('name');
      expect(response.body[0]).toHaveProperty('description');
      expect(response.body[0]).toHaveProperty('price');
      expect(response.body[0]).toHaveProperty('capacity');
      expect(response.body[0]).toHaveProperty('image');
    });

    it('should return rooms with correct structure', async () => {
      const response = await request(app)
        .get('/rooms')
        .expect(200);

      const room = response.body[0];
      expect(room.id).toBe('1');
      expect(room.name).toBe('Deluxe Ocean View Suite');
      expect(room.price).toBe(299);
      expect(room.capacity).toBe(2);
    });

    it('should have valid price values', async () => {
      const response = await request(app)
        .get('/rooms')
        .expect(200);

      response.body.forEach(room => {
        expect(typeof room.price).toBe('number');
        expect(room.price).toBeGreaterThan(0);
      });
    });
  });

  describe('GET /rooms/:id', () => {
    it('should return a specific room by id', async () => {
      const response = await request(app)
        .get('/rooms/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id', '1');
      expect(response.body).toHaveProperty('name', 'Deluxe Ocean View Suite');
      expect(response.body).toHaveProperty('price', 299);
      expect(response.body).toHaveProperty('capacity', 2);
    });

    it('should return another room correctly', async () => {
      const response = await request(app)
        .get('/rooms/3')
        .expect(200);

      expect(response.body.id).toBe('3');
      expect(response.body.name).toBe('Executive City Suite');
      expect(response.body.price).toBe(349);
    });

    it('should return 404 for non-existent room', async () => {
      const response = await request(app)
        .get('/rooms/999')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Room not found');
    });

    it('should return 404 for invalid room id', async () => {
      const response = await request(app)
        .get('/rooms/invalid-id')
        .expect(404);

      expect(response.body.error).toBe('Room not found');
    });
  });
});
