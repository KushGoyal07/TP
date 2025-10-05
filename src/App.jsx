import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ChatProvider } from './context/ChatContext'
import Auth from './components/Auth/Auth'
import Header from './components/Header/Header'
import Navigation from './components/Navigation/Navigation'
import Camera from './components/Camera/Camera'
import Chat from './components/Chat/Chat'
import Stories from './components/Stories/Stories'
import Map from './components/Map/Map'
import Profile from './components/Profile/Profile'
import './App.css'

// Page transition variants for smooth animations
const pageVariants = {
  initial: { opacity: 0, y: 30, scale: 0.95 },
  in: { opacity: 1, y: 0, scale: 1 },
  out: { opacity: 0, y: -30, scale: 1.05 }
}

const pageTransition = {
  type: "tween",
  ease: "anticipate", 
  duration: 0.5
}

const AppContent = () => {
  const { isAuthenticated, loading } = useAuth()
  const [currentView, setCurrentView] = useState('camera')

  if (loading) {
    return (
      <motion.div 
        className="loading-screen"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div 
          className="loading-spinner"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        ></motion.div>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          Loading your experience...
        </motion.p>
      </motion.div>
    )
  }

  // Skip auth for now as requested by user
  // if (!isAuthenticated) {
  //   return <Auth />
  // }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'chat':
        return <Chat />
      case 'camera':
        return <Camera />
      case 'stories':
        return <Stories />
      case 'map':
        return <Map />
      case 'profile':
        return <Profile />
      default:
        return <Camera />
    }
  }

  return (
    <ChatProvider>
      <div className="app">
        {/* Premium background with animated gradients */}
        <div className="app-background">
          <div className="gradient-orb gradient-orb-1"></div>
          <div className="gradient-orb gradient-orb-2"></div>
          <div className="gradient-orb gradient-orb-3"></div>
          <div className="mesh-gradient"></div>
        </div>
        
        <Header currentView={currentView} />
        
        <main className="main-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
              className="view-container"
            >
              {renderCurrentView()}
            </motion.div>
          </AnimatePresence>
        </main>
        
        <Navigation currentView={currentView} setCurrentView={setCurrentView} />
      </div>
    </ChatProvider>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App

