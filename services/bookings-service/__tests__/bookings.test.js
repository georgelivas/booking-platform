const request = require('supertest');
const nock = require('nock');
const app = require('../app');

const USERS_SERVICE_URL = process.env.USERS_SERVICE_URL || 'http://localhost:3001';
const ROOMS_SERVICE_URL = process.env.ROOMS_SERVICE_URL || 'http://localhost:3002';

describe('Bookings Service', () => {
  afterEach(() => {
    nock.cleanAll();
  });

  describe('GET /bookings', () => {
    it('should return all bookings with enriched data', async () => {
      // Mock user service responses
      nock(USERS_SERVICE_URL)
        .get('/users/1')
        .reply(200, { id: '1', name: 'John Doe', email: 'john@example.com' });

      nock(USERS_SERVICE_URL)
        .get('/users/2')
        .reply(200, { id: '2', name: 'Jane Smith', email: 'jane@example.com' });

      // Mock room service responses
      nock(ROOMS_SERVICE_URL)
        .get('/rooms/1')
        .reply(200, { id: '1', name: 'Deluxe Suite', price: 299 });

      nock(ROOMS_SERVICE_URL)
        .get('/rooms/4')
        .reply(200, { id: '4', name: 'Mountain Cabin', price: 179 });

      const response = await request(app)
        .get('/bookings')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBeGreaterThanOrEqual(2);

      const booking = response.body[0];
      expect(booking).toHaveProperty('id');
      expect(booking).toHaveProperty('userId');
      expect(booking).toHaveProperty('roomId');
      expect(booking).toHaveProperty('checkIn');
      expect(booking).toHaveProperty('checkOut');
      expect(booking).toHaveProperty('guests');
      expect(booking).toHaveProperty('status');
      expect(booking).toHaveProperty('totalPrice');
      expect(booking).toHaveProperty('user');
      expect(booking).toHaveProperty('room');
    });

    it('should return bookings even if external services fail', async () => {
      // Mock failed external service calls
      nock(USERS_SERVICE_URL)
        .get('/users/1')
        .reply(500);

      nock(ROOMS_SERVICE_URL)
        .get('/rooms/1')
        .reply(500);

      nock(USERS_SERVICE_URL)
        .get('/users/2')
        .reply(500);

      nock(ROOMS_SERVICE_URL)
        .get('/rooms/4')
        .reply(500);

      const response = await request(app)
        .get('/bookings')
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
      // Should still return bookings, just without enriched data
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('userId');
    });
  });

  describe('GET /bookings/:id', () => {
    it('should return a specific booking by id with enriched data', async () => {
      // Mock user service response
      nock(USERS_SERVICE_URL)
        .get('/users/1')
        .reply(200, { id: '1', name: 'John Doe', email: 'john@example.com' });

      // Mock room service response
      nock(ROOMS_SERVICE_URL)
        .get('/rooms/1')
        .reply(200, { id: '1', name: 'Deluxe Suite', price: 299 });

      const response = await request(app)
        .get('/bookings/1')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('id', '1');
      expect(response.body).toHaveProperty('userId', '1');
      expect(response.body).toHaveProperty('roomId', '1');
      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('room');
      expect(response.body.user.name).toBe('John Doe');
      expect(response.body.room.name).toBe('Deluxe Suite');
    });

    it('should return 404 for non-existent booking', async () => {
      const response = await request(app)
        .get('/bookings/999')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Booking not found');
    });

    it('should return booking without enrichment if services fail', async () => {
      // Mock failed external service calls
      nock(USERS_SERVICE_URL)
        .get('/users/1')
        .reply(500);

      nock(ROOMS_SERVICE_URL)
        .get('/rooms/1')
        .reply(500);

      const response = await request(app)
        .get('/bookings/1')
        .expect(200);

      expect(response.body.id).toBe('1');
      // Should return booking without user/room data
    });
  });

  describe('POST /bookings', () => {
    it('should create a new booking successfully', async () => {
      // Mock user verification
      nock(USERS_SERVICE_URL)
        .get('/users/1')
        .reply(200, { id: '1', name: 'John Doe' });

      // Mock room verification and price fetch
      nock(ROOMS_SERVICE_URL)
        .get('/rooms/1')
        .reply(200, { id: '1', name: 'Deluxe Suite', price: 200 });

      const newBooking = {
        userId: '1',
        roomId: '1',
        checkIn: '2025-12-20',
        checkOut: '2025-12-23',
        guests: 2
      };

      const response = await request(app)
        .post('/bookings')
        .send(newBooking)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('userId', '1');
      expect(response.body).toHaveProperty('roomId', '1');
      expect(response.body).toHaveProperty('checkIn', '2025-12-20');
      expect(response.body).toHaveProperty('checkOut', '2025-12-23');
      expect(response.body).toHaveProperty('guests', 2);
      expect(response.body).toHaveProperty('status', 'confirmed');
      expect(response.body).toHaveProperty('totalPrice', 600); // 3 nights * 200
      expect(response.body).toHaveProperty('createdAt');
    });

    it('should return 400 if required fields are missing', async () => {
      const incompleteBooking = {
        userId: '1',
        roomId: '1'
        // Missing checkIn, checkOut, guests
      };

      const response = await request(app)
        .post('/bookings')
        .send(incompleteBooking)
        .expect('Content-Type', /json/)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Missing required fields');
    });

    it('should return 404 if user does not exist', async () => {
      // Mock user not found
      nock(USERS_SERVICE_URL)
        .get('/users/999')
        .reply(404, { error: 'User not found' });

      const newBooking = {
        userId: '999',
        roomId: '1',
        checkIn: '2025-12-20',
        checkOut: '2025-12-23',
        guests: 2
      };

      const response = await request(app)
        .post('/bookings')
        .send(newBooking)
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', 'User or room not found');
    });

    it('should return 404 if room does not exist', async () => {
      // Mock user exists
      nock(USERS_SERVICE_URL)
        .get('/users/1')
        .reply(200, { id: '1', name: 'John Doe' });

      // Mock room not found
      nock(ROOMS_SERVICE_URL)
        .get('/rooms/999')
        .reply(404, { error: 'Room not found' });

      const newBooking = {
        userId: '1',
        roomId: '999',
        checkIn: '2025-12-20',
        checkOut: '2025-12-23',
        guests: 2
      };

      const response = await request(app)
        .post('/bookings')
        .send(newBooking)
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error', 'User or room not found');
    });

    it('should calculate total price correctly', async () => {
      nock(USERS_SERVICE_URL)
        .get('/users/1')
        .reply(200, { id: '1', name: 'John Doe' });

      nock(ROOMS_SERVICE_URL)
        .get('/rooms/1')
        .reply(200, { id: '1', name: 'Deluxe Suite', price: 150 });

      const newBooking = {
        userId: '1',
        roomId: '1',
        checkIn: '2025-12-20',
        checkOut: '2025-12-25', // 5 nights
        guests: 2
      };

      const response = await request(app)
        .post('/bookings')
        .send(newBooking)
        .expect(201);

      expect(response.body.totalPrice).toBe(750); // 5 nights * 150
    });
  });
});
