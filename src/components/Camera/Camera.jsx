import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera as CameraIcon, Zap, RotateCcw, Sparkles, Video, Image, Circle } from 'lucide-react'
import './Camera.css'

const Camera = () => {
  const [isRecording, setIsRecording] = useState(false)
  const [flashMode, setFlashMode] = useState('off')
  const [cameraMode, setCameraMode] = useState('photo')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState('none')

  const filters = [
    { name: 'none', label: 'Original', preview: '#ffffff' },
    { name: 'vintage', label: 'Vintage', preview: '#f4a261' },
    { name: 'cold', label: 'Cold', preview: '#219ebc' },
    { name: 'warm', label: 'Warm', preview: '#fb8500' },
    { name: 'noir', label: 'Noir', preview: '#343a40' },
    { name: 'vivid', label: 'Vivid', preview: '#f72585' }
  ]

  const handleCapture = () => {
    if (cameraMode === 'video') {
      setIsRecording(!isRecording)
    } else {
      // Photo capture logic with animation
      console.log('Photo captured!')
    }
  }

  const toggleFlash = () => {
    const modes = ['off', 'on', 'auto']
    const currentIndex = modes.indexOf(flashMode)
    setFlashMode(modes[(currentIndex + 1) % modes.length])
  }

  const getFlashIcon = () => {
    switch (flashMode) {
      case 'on': return <Zap className="w-5 h-5" />
      case 'auto': return <Zap className="w-5 h-5 opacity-60" />
      default: return <Zap className="w-5 h-5 opacity-30" />
    }
  }

  return (
    <div className="camera-container">
      {/* Main Camera Viewport */}
      <div className="camera-viewport">
        <motion.div 
          className="camera-preview"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className={`camera-feed filter-${selectedFilter}`}>
            <motion.div 
              className="camera-placeholder"
              animate={{ 
                scale: [1, 1.02, 1],
                opacity: [0.8, 1, 0.8]
              }}
              transition={{ 
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <CameraIcon size={64} className="camera-icon" />
              <p className="camera-text">Premium Camera</p>
              <div className="scan-line"></div>
            </motion.div>
          </div>
        </motion.div>

        {/* Top Controls */}
        <div className="camera-top-controls">
          <motion.button 
            className={`control-btn glass-btn ${flashMode !== 'off' ? 'active' : ''}`}
            onClick={toggleFlash}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {getFlashIcon()}
            <span className="control-label">{flashMode.toUpperCase()}</span>
          </motion.button>
          
          <motion.button 
            className="control-btn glass-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <RotateCcw className="w-5 h-5" />
          </motion.button>

          <motion.button 
            className={`control-btn glass-btn ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Sparkles className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Filter Selector */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              className="filter-selector"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="filter-grid">
                {filters.map((filter, index) => (
                  <motion.button
                    key={filter.name}
                    className={`filter-btn ${selectedFilter === filter.name ? 'selected' : ''}`}
                    onClick={() => setSelectedFilter(filter.name)}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <div 
                      className="filter-preview" 
                      style={{ backgroundColor: filter.preview }}
                    ></div>
                    <span className="filter-name">{filter.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Controls */}
        <div className="camera-bottom-controls">
          {/* Mode Selector */}
          <div className="mode-selector glass-card">
            <motion.button 
              className={`mode-btn ${cameraMode === 'photo' ? 'active' : ''}`}
              onClick={() => setCameraMode('photo')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Image className="w-4 h-4" />
              <span>PHOTO</span>
            </motion.button>
            <motion.button 
              className={`mode-btn ${cameraMode === 'video' ? 'active' : ''}`}
              onClick={() => setCameraMode('video')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Video className="w-4 h-4" />
              <span>VIDEO</span>
            </motion.button>
          </div>

          {/* Capture Controls */}
          <div className="capture-controls">
            <motion.button 
              className="gallery-btn glass-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="gallery-preview">
                <div className="gallery-placeholder"></div>
              </div>
            </motion.button>
            
            <motion.button 
              className={`capture-btn ${isRecording ? 'recording' : ''} ${cameraMode === 'video' ? 'video-mode' : 'photo-mode'}`}
              onClick={handleCapture}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              animate={isRecording ? { 
                scale: [1, 1.1, 1],
                boxShadow: [
                  "0 0 0 0 rgba(245, 87, 108, 0.4)",
                  "0 0 0 20px rgba(245, 87, 108, 0)",
                  "0 0 0 0 rgba(245, 87, 108, 0)"
                ]
              } : {}}
              transition={isRecording ? { 
                duration: 1.5, 
                repeat: Infinity 
              } : {}}
            >
              <div className="capture-inner">
                {isRecording ? (
                  <motion.div 
                    className="recording-square"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.2 }}
                  />
                ) : (
                  <Circle className="w-8 h-8" fill="currentColor" />
                )}
              </div>
              {isRecording && (
                <motion.div 
                  className="recording-pulse"
                  animate={{ 
                    scale: [1, 1.5, 1],
                    opacity: [0.5, 0, 0.5]
                  }}
                  transition={{ 
                    duration: 1.5,
                    repeat: Infinity
                  }}
                />
              )}
            </motion.button>
            
            <motion.button 
              className="flip-camera-btn glass-btn"
              whileHover={{ scale: 1.05, rotate: 180 }}
              whileTap={{ scale: 0.95 }}
            >
              <RotateCcw className="w-6 h-6" />
            </motion.button>
          </div>
        </div>

        {/* Recording Indicator */}
        <AnimatePresence>
          {isRecording && (
            <motion.div
              className="recording-indicator"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <motion.div 
                className="recording-dot"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
              <span>REC</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Camera
