import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import './RoomDetailPage.css'

function RoomDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [bookingData, setBookingData] = useState({
    userId: '1', // Default to first user for demo purposes
    checkIn: '',
    checkOut: '',
    guests: 1
  })
  const [bookingError, setBookingError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch(`http://localhost:3002/rooms/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Room not found')
        return res.json()
      })
      .then(data => {
        setRoom(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [id])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setBookingData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const calculateNights = () => {
    if (!bookingData.checkIn || !bookingData.checkOut) return 0
    const checkIn = new Date(bookingData.checkIn)
    const checkOut = new Date(bookingData.checkOut)
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
    return nights > 0 ? nights : 0
  }

  const calculateTotal = () => {
    return room ? room.price * calculateNights() : 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setBookingError(null)

    if (!bookingData.checkIn || !bookingData.checkOut) {
      setBookingError('Please select check-in and check-out dates')
      return
    }

    if (new Date(bookingData.checkIn) >= new Date(bookingData.checkOut)) {
      setBookingError('Check-out date must be after check-in date')
      return
    }

    if (bookingData.guests > room.capacity) {
      setBookingError(`This room can accommodate up to ${room.capacity} guests`)
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch('http://localhost:3003/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...bookingData,
          roomId: id,
          guests: parseInt(bookingData.guests)
        })
      })

      if (!response.ok) {
        throw new Error('Failed to create booking')
      }

      const booking = await response.json()
      navigate(`/booking-confirmation/${booking.id}`)
    } catch (err) {
      setBookingError(err.message)
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading room details...</div>
  }

  if (error) {
    return <div className="error">{error}</div>
  }

  const nights = calculateNights()
  const total = calculateTotal()

  return (
    <div className="room-detail-page">
      <div className="container">
        <div className="room-detail">
          <div className="room-images">
            <img src={room.image} alt={room.name} className="main-image" />
          </div>

          <div className="room-content">
            <h1 className="room-title">{room.name}</h1>
            <div className="room-meta">
              <span className="capacity">Max {room.capacity} guests</span>
              <span className="price">${room.price}/night</span>
            </div>
            <p className="description">{room.description}</p>
          </div>
        </div>

        <div className="booking-section">
          <h2>Book This Room</h2>
          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-group">
              <label htmlFor="checkIn">Check-in Date</label>
              <input
                type="date"
                id="checkIn"
                name="checkIn"
                value={bookingData.checkIn}
                onChange={handleInputChange}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="checkOut">Check-out Date</label>
              <input
                type="date"
                id="checkOut"
                name="checkOut"
                value={bookingData.checkOut}
                onChange={handleInputChange}
                min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="guests">Number of Guests</label>
              <input
                type="number"
                id="guests"
                name="guests"
                value={bookingData.guests}
                onChange={handleInputChange}
                min="1"
                max={room.capacity}
                required
              />
            </div>

            {nights > 0 && (
              <div className="booking-summary">
                <div className="summary-row">
                  <span>Number of nights:</span>
                  <span>{nights}</span>
                </div>
                <div className="summary-row">
                  <span>${room.price} × {nights} nights:</span>
                  <span>${total}</span>
                </div>
                <div className="summary-row total">
                  <span>Total:</span>
                  <span>${total}</span>
                </div>
              </div>
            )}

            {bookingError && <div className="booking-error">{bookingError}</div>}

            <button
              type="submit"
              className="book-button"
              disabled={submitting}
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RoomDetailPage
