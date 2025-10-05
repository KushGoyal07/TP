import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Plus, Play, Eye, Star, TrendingUp } from 'lucide-react'
import './Stories.css'

const Stories = () => {
  const [stories] = useState([
    {
      id: 1,
      user: 'Your Story',
      avatar: 'https://dummyimage.com/80x80/667eea/ffffff?text=You',
      isOwn: true,
      hasStory: false,
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      id: 2,
      user: 'Sarah Johnson',
      avatar: 'https://dummyimage.com/80x80/f093fb/ffffff?text=SJ',
      isOwn: false,
      hasStory: true,
      viewed: false,
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      lastSeen: '2h ago'
    },
    {
      id: 3,
      user: 'Mike Chen',
      avatar: 'https://dummyimage.com/80x80/4facfe/ffffff?text=MC',
      isOwn: false,
      hasStory: true,
      viewed: true,
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      lastSeen: '5h ago'
    },
    {
      id: 4,
      user: 'Emma Wilson',
      avatar: 'https://dummyimage.com/80x80/43e97b/ffffff?text=EW',
      isOwn: false,
      hasStory: true,
      viewed: false,
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      lastSeen: '1h ago'
    },
    {
      id: 5,
      user: 'Alex Rodriguez',
      avatar: 'https://dummyimage.com/80x80/fa7671/ffffff?text=AR',
      isOwn: false,
      hasStory: true,
      viewed: true,
      gradient: 'linear-gradient(135deg, #fa7671 0%, #ffecd2 100%)',
      lastSeen: '8h ago'
    },
    {
      id: 6,
      user: 'Lisa Park',
      avatar: 'https://dummyimage.com/80x80/a8edea/ffffff?text=LP',
      isOwn: false,
      hasStory: true,
      viewed: false,
      gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      lastSeen: '3h ago'
    }
  ])

  const [discoverStories] = useState([
    {
      id: 1,
      title: 'Travel Adventures',
      thumbnail: 'https://dummyimage.com/300x400/667eea/ffffff?text=🌍+Travel',
      views: '2.1M',
      category: 'Travel',
      trending: true,
      duration: '5:24'
    },
    {
      id: 2,
      title: 'Gourmet Delights',
      thumbnail: 'https://dummyimage.com/300x400/f093fb/ffffff?text=🍜+Food',
      views: '1.8M',
      category: 'Food',
      trending: false,
      duration: '3:15'
    },
    {
      id: 3,
      title: 'Sports Highlights',
      thumbnail: 'https://dummyimage.com/300x400/4facfe/ffffff?text=⚽+Sports',
      views: '3.2M',
      category: 'Sports',
      trending: true,
      duration: '8:42'
    },
    {
      id: 4,
      title: 'Music & Arts',
      thumbnail: 'https://dummyimage.com/300x400/43e97b/ffffff?text=🎵+Music',
      views: '1.5M',
      category: 'Music',
      trending: false,
      duration: '4:33'
    },
    {
      id: 5,
      title: 'Tech Reviews',
      thumbnail: 'https://dummyimage.com/300x400/fa7671/ffffff?text=📱+Tech',
      views: '2.7M',
      category: 'Technology',
      trending: true,
      duration: '6:18'
    }
  ])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        damping: 12,
        stiffness: 200
      }
    }
  }

  return (
    <div className="stories-container">
      {/* Premium Header */}
      <div className="stories-header glass-card">
        <div className="header-content">
          <h2 className="stories-title text-gradient">Stories</h2>
          <p className="stories-subtitle">Discover amazing moments</p>
        </div>
        <motion.button 
          className="search-btn glass-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Search size={20} />
        </motion.button>
      </div>

      <div className="stories-content">
        {/* Friends Stories */}
        <section className="friends-stories">
          <div className="section-header">
            <h3 className="section-title">
              <Star size={20} className="section-icon" />
              Friends
            </h3>
            <span className="story-count">{stories.filter(s => s.hasStory).length} new</span>
          </div>
          
          <motion.div 
            className="stories-scroll"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {stories.map((story, index) => (
              <motion.div 
                key={story.id} 
                className="story-item"
                variants={itemVariants}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.95 }}
              >
                <div 
                  className={`story-avatar-container ${story.isOwn ? 'own-story' : ''} ${story.hasStory && !story.viewed ? 'unviewed' : ''} ${story.hasStory && story.viewed ? 'viewed' : ''}`}
                  style={{ background: story.gradient }}
                >
                  <div className="story-ring"></div>
                  <img src={story.avatar} alt={story.user} className="story-avatar" />
                  {story.isOwn && !story.hasStory && (
                    <motion.div 
                      className="add-story-btn"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Plus size={16} />
                    </motion.div>
                  )}
                  {story.hasStory && (
                    <div className="story-indicator">
                      <div className="story-progress"></div>
                    </div>
                  )}
                </div>
                <div className="story-info">
                  <span className="story-username">{story.user}</span>
                  {story.lastSeen && (
                    <span className="story-time">{story.lastSeen}</span>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Discover Stories */}
        <section className="discover-stories">
          <div className="section-header">
            <h3 className="section-title">
              <TrendingUp size={20} className="section-icon" />
              Discover
            </h3>
            <motion.button 
              className="view-all-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              View All
            </motion.button>
          </div>
          
          <motion.div 
            className="discover-grid"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {discoverStories.map((story, index) => (
              <motion.div 
                key={story.id} 
                className="discover-item glass-card"
                variants={itemVariants}
                whileHover={{ 
                  y: -8,
                  scale: 1.02,
                  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.3)"
                }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="discover-thumbnail">
                  <img src={story.thumbnail} alt={story.title} />
                  <div className="discover-overlay">
                    <motion.div 
                      className="play-button"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Play size={24} fill="currentColor" />
                    </motion.div>
                    
                    {story.trending && (
                      <div className="trending-badge">
                        <TrendingUp size={12} />
                        <span>Trending</span>
                      </div>
                    )}
                    
                    <div className="duration-badge">
                      {story.duration}
                    </div>
                  </div>
                </div>
                
                <div className="discover-content">
                  <div className="discover-info">
                    <h4 className="discover-title">{story.title}</h4>
                    <span className="discover-category">{story.category}</span>
                  </div>
                  <div className="discover-stats">
                    <div className="stat-item">
                      <Eye size={14} />
                      <span>{story.views}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>
      </div>
    </div>
  )
}

export default Stories
