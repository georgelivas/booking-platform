import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './RoomsPage.css'

function RoomsPage() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('http://localhost:3002/rooms')
      .then(res => res.json())
      .then(data => {
        setRooms(data)
        setLoading(false)
      })
      .catch(err => {
        setError('Failed to load rooms')
        setLoading(false)
      })
  }, [])

  if (loading) {
    return <div className="loading">Loading rooms...</div>
  }

  if (error) {
    return <div className="error">{error}</div>
  }

  return (
    <div className="rooms-page">
      <div className="container">
        <h1 className="page-title">Available Rooms</h1>
        <div className="rooms-grid">
          {rooms.map(room => (
            <div key={room.id} className="room-card">
              <img src={room.image} alt={room.name} className="room-image" />
              <div className="room-info">
                <h3 className="room-name">{room.name}</h3>
                <p className="room-description">{room.description}</p>
                <div className="room-details">
                  <span className="room-capacity">Capacity: {room.capacity} guests</span>
                  <span className="room-price">${room.price}/night</span>
                </div>
                <Link to={`/rooms/${room.id}`} className="view-button">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default RoomsPage
