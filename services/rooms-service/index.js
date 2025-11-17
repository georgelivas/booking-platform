const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

// Mock rooms database
const rooms = [
  {
    id: '1',
    name: 'Deluxe Ocean View Suite',
    description: 'Spacious suite with stunning ocean views, king-size bed, and private balcony.',
    price: 299,
    capacity: 2,
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'
  },
  {
    id: '2',
    name: 'Family Garden Room',
    description: 'Perfect for families, featuring two queen beds and a garden view.',
    price: 199,
    capacity: 4,
    image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800'
  },
  {
    id: '3',
    name: 'Executive City Suite',
    description: 'Modern suite in the heart of the city with panoramic skyline views.',
    price: 349,
    capacity: 2,
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'
  },
  {
    id: '4',
    name: 'Cozy Mountain Cabin',
    description: 'Rustic cabin with fireplace, perfect for a romantic getaway.',
    price: 179,
    capacity: 2,
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800'
  },
  {
    id: '5',
    name: 'Presidential Penthouse',
    description: 'Luxurious penthouse with private terrace, jacuzzi, and butler service.',
    price: 599,
    capacity: 4,
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'
  },
  {
    id: '6',
    name: 'Beach Bungalow',
    description: 'Charming beachfront bungalow with direct beach access.',
    price: 249,
    capacity: 3,
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800'
  },
  {
    id: '7',
    name: 'Standard Double Room',
    description: 'Comfortable room with modern amenities and city view.',
    price: 129,
    capacity: 2,
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800'
  },
  {
    id: '8',
    name: 'Spa Wellness Suite',
    description: 'Zen-inspired suite with in-room massage table and aromatherapy.',
    price: 399,
    capacity: 2,
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'
  }
];

// GET /rooms - Get all rooms
app.get('/rooms', (req, res) => {
  res.json(rooms);
});

// GET /rooms/:id - Get room by ID
app.get('/rooms/:id', (req, res) => {
  const room = rooms.find(r => r.id === req.params.id);

  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  res.json(room);
});

app.listen(PORT, () => {
  console.log(`Rooms service running on port ${PORT}`);
});
