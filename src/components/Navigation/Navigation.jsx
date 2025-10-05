import React from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, Camera, Bookmark, MapPin, User } from 'lucide-react'
import './Navigation.css'

const Navigation = ({ currentView, setCurrentView }) => {
  const navItems = [
    {
      id: 'map',
      icon: MapPin,
      label: 'Map',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    },
    {
      id: 'chat',
      icon: MessageCircle,
      label: 'Chat',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      id: 'camera',
      icon: Camera,
      label: 'Camera',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      isCenter: true
    },
    {
      id: 'stories',
      icon: Bookmark,
      label: 'Stories',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      id: 'profile',
      icon: User,
      label: 'Profile',
      gradient: 'linear-gradient(135deg, #fa7671 0%, #ffecd2 100%)'
    }
  ]

  const navVariants = {
    hidden: { y: 100, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        damping: 25,
        stiffness: 200,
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
        damping: 20,
        stiffness: 300
      }
    }
  }

  return (
    <motion.nav 
      className="navigation glass-card"
      variants={navVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="nav-background"></div>
      <div className="nav-items">
        {navItems.map((item, index) => {
          const IconComponent = item.icon
          const isActive = currentView === item.id
          const isCenter = item.isCenter
          
          return (
            <motion.button
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''} ${isCenter ? 'center-item' : ''}`}
              onClick={() => setCurrentView(item.id)}
              variants={itemVariants}
              whileHover={{ 
                scale: isCenter ? 1.05 : 1.1,
                y: -2
              }}
              whileTap={{ 
                scale: isCenter ? 0.95 : 0.9,
                y: 0
              }}
              style={{
                '--item-gradient': item.gradient
              }}
            >
              <div className="nav-icon-container">
                <div className="nav-icon-bg"></div>
                <IconComponent 
                  size={isCenter ? 28 : 20} 
                  className="nav-icon"
                />
                {isActive && (
                  <motion.div 
                    className="active-indicator"
                    layoutId="activeIndicator"
                    transition={{
                      type: "spring",
                      damping: 25,
                      stiffness: 300
                    }}
                  />
                )}
              </div>
              
              <motion.span 
                className="nav-label"
                initial={{ opacity: 0, y: 5 }}
                animate={{ 
                  opacity: isActive ? 1 : 0.7, 
                  y: isActive ? 0 : 3 
                }}
                transition={{ duration: 0.2 }}
              >
                {item.label}
              </motion.span>

              {/* Hover ripple effect */}
              <motion.div 
                className="nav-ripple"
                initial={{ scale: 0, opacity: 0 }}
                whileHover={{ 
                  scale: 1, 
                  opacity: 0.1,
                  transition: { duration: 0.3 }
                }}
                whileTap={{ 
                  scale: 1.2, 
                  opacity: 0.2,
                  transition: { duration: 0.1 }
                }}
              />
            </motion.button>
          )
        })}
      </div>
      
      {/* Navigation glow effect */}
      <div className="nav-glow"></div>
    </motion.nav>
  )
}

export default Navigation
