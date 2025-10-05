import React, { useState, useEffect, useRef } from 'react'
import { useChat } from '../../context/ChatContext'
import { useAuth } from '../../context/AuthContext'
import './ChatWindow.css'

const ChatWindow = ({ chat, onBack }) => {
  const [message, setMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  
  const { 
    messages, 
    sendMessage, 
    loadMessages, 
    markMessageAsRead, 
    startTyping, 
    stopTyping,
    typingUsers 
  } = useChat()
  
  const { user } = useAuth()
  const chatMessages = messages[chat.id] || []
  const chatTypingUsers = typingUsers[chat.id] || []

  useEffect(() => {
    if (chat?.id) {
      loadMessages(chat.id)
    }
  }, [chat?.id])

  useEffect(() => {
    scrollToBottom()
  }, [chatMessages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSend = async () => {
    if (message.trim()) {
      const result = await sendMessage(chat.id, { text: message.trim() }, 'text')
      if (result.success) {
        setMessage('')
        stopTyping(chat.id)
      }
    }
  }

  const handleTyping = (e) => {
    setMessage(e.target.value)
    
    if (!isTyping) {
      setIsTyping(true)
      startTyping(chat.id)
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // Set new timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false)
      stopTyping(chat.id)
    }, 1000)
  }

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const formatLastSeen = (lastSeen) => {
    if (!lastSeen) return 'Unknown'
    
    const now = new Date()
    const lastSeenDate = new Date(lastSeen)
    const diffMs = now - lastSeenDate
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
    return lastSeenDate.toLocaleDateString()
  }

  return (
    <div className="chat-window">
      <div className="chat-window-header">
        <button className="back-btn" onClick={onBack}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="currentColor"/>
          </svg>
        </button>
        
        <div className="chat-window-info">
          <img src={chat.avatar} alt={chat.name} className="chat-window-avatar" />
          <div className="chat-window-details">
            <span className="chat-window-name">{chat.name}</span>
            <span className="chat-window-status">
              {chat.isOnline ? 'Active now' : `Last seen ${formatLastSeen(chat.lastSeen)}`}
            </span>
          </div>
        </div>
        
        <div className="chat-window-actions">
          <button className="chat-window-action-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill="currentColor"/>
            </svg>
          </button>
          <button className="chat-window-action-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="messages-container">
        {chatMessages.map((msg) => {
          const isOwn = msg.sender.id === user?.id
          return (
            <div key={msg.id} className={`message ${isOwn ? 'me' : 'other'}`}>
              <div className="message-bubble">
                {msg.content?.text && (
                  <span className="message-text">{msg.content.text}</span>
                )}
                {msg.content?.media && (
                  <div className="message-media">
                    {msg.type === 'image' && (
                      <img src={msg.content.media} alt="Shared image" />
                    )}
                    {msg.type === 'video' && (
                      <video src={msg.content.media} controls />
                    )}
                  </div>
                )}
                <span className="message-timestamp">
                  {formatTimestamp(msg.timestamp)}
                </span>
                {msg.isSnap && (
                  <div className="snap-indicator">
                    <span>🔥 {msg.snapDuration}s</span>
                  </div>
                )}
              </div>
            </div>
          )
        })}
        
        {chatTypingUsers.length > 0 && (
          <div className="typing-indicator">
            <span>Typing...</span>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div className="message-input-container">
        <button className="attachment-btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
          </svg>
        </button>
        
        <div className="message-input-wrapper">
          <input
            type="text"
            value={message}
            onChange={handleTyping}
            placeholder="Send a chat"
            className="message-input"
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          />
          <button className="emoji-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
            </svg>
          </button>
        </div>
        
        <button className="send-btn" onClick={handleSend} disabled={!message.trim()}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" fill="currentColor"/>
          </svg>
        </button>
      </div>
    </div>
  )
}

export default ChatWindow
