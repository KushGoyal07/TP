import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, Search, Plus, Phone, Video, MoreHorizontal } from 'lucide-react'
import './Chat.css'

const Chat = () => {
  const [selectedChat, setSelectedChat] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  
  // Mock chat data for demo
  const mockChats = [
    {
      id: 1,
      name: 'Sarah Johnson',
      avatar: 'https://dummyimage.com/60x60/f093fb/ffffff?text=SJ',
      lastMessage: 'Hey! How are you doing? 😊',
      timestamp: '2m ago',
      unread: 2,
      online: true,
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      id: 2,
      name: 'Mike Chen',
      avatar: 'https://dummyimage.com/60x60/4facfe/ffffff?text=MC',
      lastMessage: 'Check out this new app!',
      timestamp: '1h ago',
      unread: 0,
      online: true,
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    },
    {
      id: 3,
      name: 'Emma Wilson',
      avatar: 'https://dummyimage.com/60x60/43e97b/ffffff?text=EW',
      lastMessage: 'Perfect! See you tomorrow',
      timestamp: '3h ago',
      unread: 0,
      online: false,
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
    },
    {
      id: 4,
      name: 'Alex Rodriguez',
      avatar: 'https://dummyimage.com/60x60/fa7671/ffffff?text=AR',
      lastMessage: 'Thanks for the help! 🙏',
      timestamp: '1d ago',
      unread: 1,
      online: false,
      gradient: 'linear-gradient(135deg, #fa7671 0%, #ffecd2 100%)'
    }
  ]

  const handleSelectChat = (chat) => {
    setSelectedChat(chat)
  }

  const handleBack = () => {
    setSelectedChat(null)
  }

  const filteredChats = mockChats.filter(chat => 
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="chat-container">
      {!selectedChat ? (
        <motion.div 
          className="chat-list"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Chat Header */}
          <div className="chat-header glass-card">
            <div className="header-content">
              <h2 className="chat-title text-gradient">Messages</h2>
              <p className="chat-subtitle">{mockChats.length} conversations</p>
            </div>
            <motion.button 
              className="new-chat-btn glass-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Plus size={20} />
            </motion.button>
          </div>

          {/* Search Bar */}
          <div className="search-container">
            <div className="search-input-wrapper glass-card">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>
          </div>

          {/* Chat List */}
          <div className="chats-list">
            {filteredChats.map((chat, index) => (
              <motion.div
                key={chat.id}
                className="chat-item glass-card"
                onClick={() => handleSelectChat(chat)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="chat-avatar-container">
                  <div 
                    className="chat-avatar-ring"
                    style={{ background: chat.gradient }}
                  />
                  <img src={chat.avatar} alt={chat.name} className="chat-avatar" />
                  {chat.online && <div className="online-indicator" />}
                </div>
                
                <div className="chat-content">
                  <div className="chat-header-row">
                    <h3 className="chat-name">{chat.name}</h3>
                    <span className="chat-time">{chat.timestamp}</span>
                  </div>
                  <div className="chat-message-row">
                    <p className="chat-last-message">{chat.lastMessage}</p>
                    {chat.unread > 0 && (
                      <span className="unread-badge">{chat.unread}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ) : (
        <ChatWindow 
          chat={selectedChat} 
          onBack={handleBack}
        />
      )}
    </div>
  )
}

// Mock ChatWindow component
const ChatWindow = ({ chat, onBack }) => {
  const [message, setMessage] = useState('')
  const [messages] = useState([
    {
      id: 1,
      text: 'Hey! How are you doing? 😊',
      sender: 'other',
      timestamp: '2:30 PM'
    },
    {
      id: 2,
      text: 'I\'m doing great! Just working on some new projects',
      sender: 'me',
      timestamp: '2:31 PM'
    },
    {
      id: 3,
      text: 'That sounds exciting! What kind of projects?',
      sender: 'other',
      timestamp: '2:32 PM'
    }
  ])

  return (
    <motion.div 
      className="chat-window"
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ duration: 0.3 }}
    >
      {/* Chat Window Header */}
      <div className="chat-window-header glass-card">
        <motion.button 
          className="back-btn"
          onClick={onBack}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          ←
        </motion.button>
        
        <div className="chat-user-info">
          <img src={chat.avatar} alt={chat.name} className="chat-user-avatar" />
          <div>
            <h3 className="chat-user-name">{chat.name}</h3>
            <p className="chat-user-status">{chat.online ? 'Online' : 'Last seen 1h ago'}</p>
          </div>
        </div>
        
        <div className="chat-actions">
          <motion.button className="action-btn" whileHover={{ scale: 1.1 }}>
            <Phone size={20} />
          </motion.button>
          <motion.button className="action-btn" whileHover={{ scale: 1.1 }}>
            <Video size={20} />
          </motion.button>
          <motion.button className="action-btn" whileHover={{ scale: 1.1 }}>
            <MoreHorizontal size={20} />
          </motion.button>
        </div>
      </div>

      {/* Messages */}
      <div className="messages-container">
        {messages.map((msg, index) => (
          <motion.div
            key={msg.id}
            className={`message ${msg.sender === 'me' ? 'sent' : 'received'}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="message-bubble">
              <p>{msg.text}</p>
              <span className="message-time">{msg.timestamp}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Message Input */}
      <div className="message-input-container glass-card">
        <input
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="message-input"
        />
        <motion.button 
          className="send-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Send
        </motion.button>
      </div>
    </motion.div>
  )
}

export default Chat
