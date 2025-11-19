const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 3003;

app.use(cors());
app.use(express.json());

// Service URLs (use environment variables for Docker, fallback to localhost for local development)
const USERS_SERVICE_URL = process.env.USERS_SERVICE_URL || 'http://localhost:3001';
const ROOMS_SERVICE_URL = process.env.ROOMS_SERVICE_URL || 'http://localhost:3002';

// Mock bookings database
let bookings = [
  {
    id: '1',
    userId: '1',
    roomId: '1',
    checkIn: '2025-12-01',
    checkOut: '2025-12-05',
    guests: 2,
    status: 'confirmed',
    totalPrice: 1196,
    createdAt: '2025-11-10T10:00:00Z'
  },
  {
    id: '2',
    userId: '2',
    roomId: '4',
    checkIn: '2025-12-15',
    checkOut: '2025-12-18',
    guests: 2,
    status: 'confirmed',
    totalPrice: 537,
    createdAt: '2025-11-12T14:30:00Z'
  }
];

let nextId = 3;

// GET /bookings - Get all bookings
app.get('/bookings', async (req, res) => {
  try {
    // Enrich bookings with user and room data
    const enrichedBookings = await Promise.all(
      bookings.map(async (booking) => {
        try {
          const [userResponse, roomResponse] = await Promise.all([
            axios.get(`${USERS_SERVICE_URL}/users/${booking.userId}`),
            axios.get(`${ROOMS_SERVICE_URL}/rooms/${booking.roomId}`)
          ]);

          return {
            ...booking,
            user: userResponse.data,
            room: roomResponse.data
          };
        } catch (error) {
          return booking;
        }
      })
    );

    res.json(enrichedBookings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// GET /bookings/:id - Get booking by ID
app.get('/bookings/:id', async (req, res) => {
  const booking = bookings.find(b => b.id === req.params.id);

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  try {
    // Enrich with user and room data
    const [userResponse, roomResponse] = await Promise.all([
      axios.get(`${USERS_SERVICE_URL}/users/${booking.userId}`),
      axios.get(`${ROOMS_SERVICE_URL}/rooms/${booking.roomId}`)
    ]);

    res.json({
      ...booking,
      user: userResponse.data,
      room: roomResponse.data
    });
  } catch (error) {
    res.json(booking);
  }
});

// POST /bookings - Create new booking
app.post('/bookings', async (req, res) => {
  const { userId, roomId, checkIn, checkOut, guests } = req.body;

  console.log('hello')

  // Validate required fields
  if (!userId || !roomId || !checkIn || !checkOut || !guests) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // Verify user exists
    await axios.get(`${USERS_SERVICE_URL}/users/${userId}`);

    // Verify room exists and get price
    const roomResponse = await axios.get(`${ROOMS_SERVICE_URL}/rooms/${roomId}`);
    const room = roomResponse.data;

    // Calculate total price (simple calculation: price per night * number of nights)
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const totalPrice = room.price * nights;

    // Create new booking
    const newBooking = {
      id: String(nextId++),
      userId,
      roomId,
      checkIn,
      checkOut,
      guests,
      status: 'confirmed',
      totalPrice,
      createdAt: new Date().toISOString()
    };

    bookings.push(newBooking);

    res.status(201).json(newBooking);
  } catch (error) {
    if (error.response && error.response.status === 404) {
      return res.status(404).json({ error: 'User or room not found' });
    }
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

app.listen(PORT, () => {
  console.log(`Bookings service running on port ${PORT}`);
});
