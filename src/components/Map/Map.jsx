import React, { useState } from 'react'
import './Map.css'

const Map = () => {
  const [friends] = useState([
    {
      id: 1,
      name: 'Sarah Johnson',
      avatar: 'https://dummyimage.com/40x40/ff6b6b/ffffff?text=SJ',
      location: 'Central Park',
      timestamp: '2 min ago',
      x: 60,
      y: 40
    },
    {
      id: 2,
      name: 'Mike Chen',
      avatar: 'https://dummyimage.com/40x40/4ecdc4/ffffff?text=MC',
      location: 'Times Square',
      timestamp: '15 min ago',
      x: 45,
      y: 55
    },
    {
      id: 3,
      name: 'Emma Wilson',
      avatar: 'https://dummyimage.com/40x40/45b7d1/ffffff?text=EW',
      location: 'Brooklyn Bridge',
      timestamp: '1 hour ago',
      x: 75,
      y: 70
    }
  ])

  const [selectedFriend, setSelectedFriend] = useState(null)

  return (
    <div className="map-container">
      <div className="map-header">
        <h2 className="map-title">Snap Map</h2>
        <div className="map-actions">
          <button className="map-action-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="currentColor"/>
            </svg>
          </button>
          <button className="map-action-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="map-content">
        <div className="map-view">
          <div className="map-background">
            <div className="map-grid"></div>
            
            {friends.map((friend) => (
              <div
                key={friend.id}
                className="friend-marker"
                style={{
                  left: `${friend.x}%`,
                  top: `${friend.y}%`
                }}
                onClick={() => setSelectedFriend(friend)}
              >
                <img src={friend.avatar} alt={friend.name} className="marker-avatar" />
                <div className="marker-pulse"></div>
              </div>
            ))}

            <div className="user-marker">
              <div className="user-marker-inner">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="currentColor"/>
                </svg>
              </div>
            </div>
          </div>

          {selectedFriend && (
            <div className="friend-info-popup">
              <div className="popup-header">
                <img src={selectedFriend.avatar} alt={selectedFriend.name} className="popup-avatar" />
                <div className="popup-details">
                  <h3 className="popup-name">{selectedFriend.name}</h3>
                  <p className="popup-location">{selectedFriend.location}</p>
                  <p className="popup-timestamp">{selectedFriend.timestamp}</p>
                </div>
                <button 
                  className="popup-close"
                  onClick={() => setSelectedFriend(null)}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" fill="currentColor"/>
                  </svg>
                </button>
              </div>
              <div className="popup-actions">
                <button className="popup-action-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" fill="currentColor"/>
                  </svg>
                  Chat
                </button>
                <button className="popup-action-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
                  </svg>
                  Send Snap
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="map-controls">
          <button className="control-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0 0 13 3.06V1h-2v2.06A8.994 8.994 0 0 0 3.06 11H1v2h2.06A8.994 8.994 0 0 0 11 20.94V23h2v-2.06A8.994 8.994 0 0 0 20.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z" fill="currentColor"/>
            </svg>
          </button>
          <button className="control-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
            </svg>
          </button>
          <button className="control-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Map
