# Booking Platform - Microservices Demo

A demonstration booking platform built with microservices architecture for teaching advanced deployment techniques.

## Architecture

This project consists of:
- **Web App** (React + Vite) - Port 3000
- **Users Service** (Express) - Port 3001
- **Rooms Service** (Express) - Port 3002
- **Bookings Service** (Express) - Port 3003

## Tech Stack

- **Frontend**: React 18, React Router, Vite
- **Backend**: Node.js, Express
- **Communication**: HTTP/REST
- **Data Storage**: In-memory JSON (mock data)

## Getting Started

### Prerequisites

- Node.js (v20.x)
- Yarn package manager

### Installation

1. Install dependencies for all services:
```bash
yarn install
```

This will install dependencies for the web app and all microservices.

### Running the Application

Start all services simultaneously:
```bash
yarn start
```

This will start:
- Users service on http://localhost:3001
- Rooms service on http://localhost:3002
- Bookings service on http://localhost:3003
- Web app on http://localhost:3000

Visit http://localhost:3000 to use the application.

### Running Services Individually

You can also start services individually:

```bash
# Users service
yarn start:users

# Rooms service
yarn start:rooms

# Bookings service
yarn start:bookings

# Web app
yarn start:web
```

## API Endpoints

### Users Service (Port 3001)
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID

### Rooms Service (Port 3002)
- `GET /rooms` - Get all rooms
- `GET /rooms/:id` - Get room by ID

### Bookings Service (Port 3003)
- `GET /bookings` - Get all bookings (enriched with user and room data)
- `GET /bookings/:id` - Get booking by ID (enriched with user and room data)
- `POST /bookings` - Create new booking

## Features

- Browse available rooms
- View room details
- Book rooms with date selection
- View booking confirmation
- Inter-service communication (bookings service calls users and rooms services)

## Project Structure

```
booking-platform/
├── web/                        # React frontend
│   ├── src/
│   │   ├── components/         # React components
│   │   ├── pages/              # Page components
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── services/
│   ├── users-service/          # Users microservice
│   │   ├── index.js
│   │   └── package.json
│   ├── rooms-service/          # Rooms microservice
│   │   ├── index.js
│   │   └── package.json
│   └── bookings-service/       # Bookings microservice
│       ├── index.js
│       └── package.json
└── package.json                # Root package.json
```

## Notes

- This is a demonstration project for teaching deployment techniques
- No real authentication or authorization
- No persistent database (in-memory data only)
- Services communicate via HTTP (no event bus)
- Not production-ready (intentionally simplified for course material)
