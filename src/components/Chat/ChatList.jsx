import React from 'react'
import './ChatList.css'

const ChatList = ({ chats, onSelectChat }) => {
  return (
    <div className="chat-list-container">
      <div className="chat-header">
        <h2 className="chat-title">Chat</h2>
        <div className="chat-actions">
          <button className="chat-action-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" fill="currentColor"/>
            </svg>
          </button>
          <button className="chat-action-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="search-bar">
        <input 
          type="text" 
          placeholder="Search" 
          className="search-input"
        />
      </div>

      <div className="chat-list">
        {chats.map((chat) => (
          <div 
            key={chat.id} 
            className="chat-item"
            onClick={() => onSelectChat(chat)}
          >
            <div className="chat-avatar-container">
              <img src={chat.avatar} alt={chat.name} className="chat-avatar" />
              {chat.online && <div className="online-indicator"></div>}
            </div>
            
            <div className="chat-info">
              <div className="chat-name-row">
                <span className="chat-name">{chat.name}</span>
                <span className="chat-timestamp">{chat.timestamp}</span>
              </div>
              <div className="chat-message-row">
                <span className="chat-last-message">{chat.lastMessage}</span>
                {chat.unread > 0 && (
                  <div className="unread-badge">{chat.unread}</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ChatList
