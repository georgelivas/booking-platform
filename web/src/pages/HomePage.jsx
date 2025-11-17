import { Link } from 'react-router-dom'
import './HomePage.css'

function HomePage() {
  return (
    <div className="home-page">
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">Find Your Perfect Stay</h1>
            <p className="hero-subtitle">
              Discover amazing rooms and book your next adventure with ease
            </p>
            <Link to="/rooms" className="cta-button">
              Browse Rooms
            </Link>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2 className="features-title">Why Choose Us</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🏨</div>
              <h3>Quality Rooms</h3>
              <p>Handpicked selection of the finest accommodations</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Best Prices</h3>
              <p>Competitive rates with no hidden fees</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Instant Booking</h3>
              <p>Quick and easy booking process</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🌟</div>
              <h3>Top Rated</h3>
              <p>Highly rated by our satisfied customers</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
