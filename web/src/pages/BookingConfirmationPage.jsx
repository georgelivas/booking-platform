import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import './BookingConfirmationPage.css'

function BookingConfirmationPage() {
  const { id } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(`http://localhost:3003/bookings/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Booking not found')
        return res.json()
      })
      .then(data => {
        setBooking(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [id])

  if (loading) {
    return <div className="loading">Loading booking details...</div>
  }

  if (error) {
    return <div className="error">{error}</div>
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <div className="confirmation-page">
      <div className="container">
        <div className="confirmation-card">
          <div className="success-icon">✓</div>
          <h1 className="confirmation-title">Booking Confirmed!</h1>
          <p className="confirmation-subtitle">
            Your reservation has been successfully created
          </p>

          <div className="booking-details">
            <h2>Booking Details</h2>
            <div className="detail-row">
              <span className="label">Booking ID:</span>
              <span className="value">#{booking.id}</span>
            </div>
            <div className="detail-row">
              <span className="label">Status:</span>
              <span className="value status">{booking.status}</span>
            </div>
          </div>

          {booking.room && (
            <div className="booking-details">
              <h2>Room Information</h2>
              <div className="detail-row">
                <span className="label">Room:</span>
                <span className="value">{booking.room.name}</span>
              </div>
              <div className="detail-row">
                <span className="label">Price per night:</span>
                <span className="value">${booking.room.price}</span>
              </div>
            </div>
          )}

          <div className="booking-details">
            <h2>Stay Details</h2>
            <div className="detail-row">
              <span className="label">Check-in:</span>
              <span className="value">{formatDate(booking.checkIn)}</span>
            </div>
            <div className="detail-row">
              <span className="label">Check-out:</span>
              <span className="value">{formatDate(booking.checkOut)}</span>
            </div>
            <div className="detail-row">
              <span className="label">Guests:</span>
              <span className="value">{booking.guests}</span>
            </div>
            <div className="detail-row total">
              <span className="label">Total Price:</span>
              <span className="value">${booking.totalPrice}</span>
            </div>
          </div>

          {booking.user && (
            <div className="booking-details">
              <h2>Guest Information</h2>
              <div className="detail-row">
                <span className="label">Name:</span>
                <span className="value">{booking.user.name}</span>
              </div>
              <div className="detail-row">
                <span className="label">Email:</span>
                <span className="value">{booking.user.email}</span>
              </div>
              <div className="detail-row">
                <span className="label">Phone:</span>
                <span className="value">{booking.user.phone}</span>
              </div>
            </div>
          )}

          <div className="action-buttons">
            <Link to="/rooms" className="button secondary">
              Book Another Room
            </Link>
            <Link to="/" className="button primary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookingConfirmationPage
