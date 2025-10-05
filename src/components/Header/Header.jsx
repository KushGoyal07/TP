import React from 'react'
import './Header.css'

const Header = ({ currentView }) => {
  const getHeaderTitle = () => {
    switch (currentView) {
      case 'chat':
        return 'Chat'
      case 'camera':
        return 'Parul Chat'
      case 'stories':
        return 'Stories'
      case 'map':
        return 'Snap Map'
      case 'profile':
        return 'Profile'
      default:
        return 'Parul Chat'
    }
  }

  return (
    <header className="header">
      <div className="header-left">
        <button className="header-btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
          </svg>
        </button>
      </div>
      
      <div className="header-center">
        <h1 className="header-title">{getHeaderTitle()}</h1>
      </div>
      
      <div className="header-right">
        <button className="header-btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
          </svg>
        </button>
        <button className="header-btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" fill="currentColor"/>
          </svg>
        </button>
      </div>
    </header>
  )
}

export default Header
