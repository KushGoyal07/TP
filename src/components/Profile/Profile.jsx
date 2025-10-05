import React, { useState } from 'react'
import './Profile.css'

const Profile = () => {
  const [user] = useState({
    name: 'Your Name',
    username: 'yourname',
    avatar: 'https://dummyimage.com/120x120/FFFC00/000000?text=You',
    snapScore: 12543,
    friends: 156,
    snapStreak: 7
  })

  const [memories] = useState([
    {
      id: 1,
      thumbnail: 'https://dummyimage.com/150x200/667eea/ffffff?text=Memory1',
      date: '2 days ago'
    },
    {
      id: 2,
      thumbnail: 'https://dummyimage.com/150x200/f093fb/ffffff?text=Memory2',
      date: '1 week ago'
    },
    {
      id: 3,
      thumbnail: 'https://dummyimage.com/150x200/4facfe/ffffff?text=Memory3',
      date: '2 weeks ago'
    },
    {
      id: 4,
      thumbnail: 'https://dummyimage.com/150x200/43e97b/ffffff?text=Memory4',
      date: '1 month ago'
    }
  ])

  const [achievements] = useState([
    { id: 1, icon: '🔥', title: 'Snap Streak', description: '7 days' },
    { id: 2, icon: '⭐', title: 'Rising Star', description: 'New achievement' },
    { id: 3, icon: '📸', title: 'Photographer', description: '100 snaps sent' },
    { id: 4, icon: '👥', title: 'Social Butterfly', description: '50+ friends' }
  ])

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h2 className="profile-title">Profile</h2>
        <button className="profile-action-btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
          </svg>
        </button>
      </div>

      <div className="profile-content">
        <div className="profile-info">
          <div className="profile-avatar-section">
            <img src={user.avatar} alt={user.name} className="profile-avatar" />
            <button className="edit-avatar-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="currentColor"/>
              </svg>
            </button>
          </div>
          
          <div className="profile-details">
            <h3 className="profile-name">{user.name}</h3>
            <p className="profile-username">@{user.username}</p>
          </div>

          <div className="profile-stats">
            <div className="stat-item">
              <span className="stat-number">{user.snapScore.toLocaleString()}</span>
              <span className="stat-label">Snap Score</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{user.friends}</span>
              <span className="stat-label">Friends</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{user.snapStreak}</span>
              <span className="stat-label">Streak</span>
            </div>
          </div>
        </div>

        <div className="profile-actions">
          <button className="profile-btn primary">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
            </svg>
            Add Friends
          </button>
          <button className="profile-btn secondary">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
            </svg>
            My Story
          </button>
        </div>

        <section className="achievements-section">
          <h4 className="section-title">Achievements</h4>
          <div className="achievements-grid">
            {achievements.map((achievement) => (
              <div key={achievement.id} className="achievement-item">
                <div className="achievement-icon">{achievement.icon}</div>
                <div className="achievement-info">
                  <h5 className="achievement-title">{achievement.title}</h5>
                  <p className="achievement-description">{achievement.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="memories-section">
          <h4 className="section-title">Memories</h4>
          <div className="memories-grid">
            {memories.map((memory) => (
              <div key={memory.id} className="memory-item">
                <img src={memory.thumbnail} alt="Memory" className="memory-thumbnail" />
                <div className="memory-overlay">
                  <span className="memory-date">{memory.date}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="settings-section">
          <h4 className="section-title">Settings</h4>
          <div className="settings-list">
            <button className="setting-item">
              <div className="setting-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
                </svg>
              </div>
              <span className="setting-label">Privacy</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="setting-arrow">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" fill="currentColor"/>
              </svg>
            </button>
            
            <button className="setting-item">
              <div className="setting-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
                </svg>
              </div>
              <span className="setting-label">Notifications</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="setting-arrow">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" fill="currentColor"/>
              </svg>
            </button>
            
            <button className="setting-item">
              <div className="setting-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
                </svg>
              </div>
              <span className="setting-label">Support</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="setting-arrow">
                <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" fill="currentColor"/>
              </svg>
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Profile
