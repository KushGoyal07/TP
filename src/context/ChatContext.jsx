import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { chatsAPI, messagesAPI } from '../services/api';
import socketService from '../services/socket';
import { useAuth } from './AuthContext';

const ChatContext = createContext();

// Chat reducer
const chatReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_CHATS':
      return { ...state, chats: action.payload, loading: false };
    case 'ADD_CHAT':
      return { ...state, chats: [action.payload, ...state.chats] };
    case 'UPDATE_CHAT':
      return {
        ...state,
        chats: state.chats.map(chat =>
          chat.id === action.payload.id ? { ...chat, ...action.payload } : chat
        ),
      };
    case 'SET_ACTIVE_CHAT':
      return { ...state, activeChat: action.payload };
    case 'SET_MESSAGES':
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.payload.chatId]: action.payload.messages,
        },
      };
    case 'ADD_MESSAGE':
      const { chatId, message } = action.payload;
      return {
        ...state,
        messages: {
          ...state.messages,
          [chatId]: [...(state.messages[chatId] || []), message],
        },
      };
    case 'UPDATE_MESSAGE':
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.payload.chatId]: state.messages[action.payload.chatId]?.map(msg =>
            msg.id === action.payload.messageId
              ? { ...msg, ...action.payload.updates }
              : msg
          ) || [],
        },
      };
    case 'SET_TYPING_USERS':
      return {
        ...state,
        typingUsers: {
          ...state.typingUsers,
          [action.payload.chatId]: action.payload.users,
        },
      };
    case 'SET_ONLINE_USERS':
      return { ...state, onlineUsers: action.payload };
    case 'ADD_ONLINE_USER':
      return {
        ...state,
        onlineUsers: { ...state.onlineUsers, [action.payload.userId]: true },
      };
    case 'REMOVE_ONLINE_USER':
      const newOnlineUsers = { ...state.onlineUsers };
      delete newOnlineUsers[action.payload.userId];
      return { ...state, onlineUsers: newOnlineUsers };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    default:
      return state;
  }
};

const initialState = {
  chats: [],
  activeChat: null,
  messages: {}, // chatId -> messages[]
  typingUsers: {}, // chatId -> userId[]
  onlineUsers: {}, // userId -> boolean
  loading: false,
  error: null,
};

export const ChatProvider = ({ children }) => {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const { isAuthenticated, user } = useAuth();

  // Set up socket listeners
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleNewMessage = (message) => {
      dispatch({
        type: 'ADD_MESSAGE',
        payload: {
          chatId: message.chatId || message.chat,
          message,
        },
      });

      // Update chat's last message
      dispatch({
        type: 'UPDATE_CHAT',
        payload: {
          id: message.chatId || message.chat,
          lastMessage: {
            text: message.content?.text || 'Media',
            timestamp: message.timestamp,
            sender: message.sender?.displayName,
          },
        },
      });
    };

    const handleMessageRead = (data) => {
      dispatch({
        type: 'UPDATE_MESSAGE',
        payload: {
          chatId: data.chatId,
          messageId: data.messageId,
          updates: { status: 'read' },
        },
      });
    };

    const handleReactionAdded = (data) => {
      dispatch({
        type: 'UPDATE_MESSAGE',
        payload: {
          chatId: data.chatId,
          messageId: data.messageId,
          updates: { reactions: data.reactions },
        },
      });
    };

    const handleUserTyping = (data) => {
      dispatch({
        type: 'SET_TYPING_USERS',
        payload: {
          chatId: data.chatId,
          users: [data.userId], // Simplified - in real app, track multiple users
        },
      });

      // Clear typing after 3 seconds
      setTimeout(() => {
        dispatch({
          type: 'SET_TYPING_USERS',
          payload: {
            chatId: data.chatId,
            users: [],
          },
        });
      }, 3000);
    };

    const handleUserStoppedTyping = (data) => {
      dispatch({
        type: 'SET_TYPING_USERS',
        payload: {
          chatId: data.chatId,
          users: [],
        },
      });
    };

    const handleUserOnline = (data) => {
      dispatch({
        type: 'ADD_ONLINE_USER',
        payload: { userId: data.userId },
      });
    };

    const handleUserOffline = (data) => {
      dispatch({
        type: 'REMOVE_ONLINE_USER',
        payload: { userId: data.userId },
      });
    };

    // Register socket listeners
    socketService.on('message_received', handleNewMessage);
    socketService.on('message_read', handleMessageRead);
    socketService.on('reaction_added', handleReactionAdded);
    socketService.on('user_typing', handleUserTyping);
    socketService.on('user_stopped_typing', handleUserStoppedTyping);
    socketService.on('user_online', handleUserOnline);
    socketService.on('user_offline', handleUserOffline);

    // Cleanup listeners
    return () => {
      socketService.off('message_received', handleNewMessage);
      socketService.off('message_read', handleMessageRead);
      socketService.off('reaction_added', handleReactionAdded);
      socketService.off('user_typing', handleUserTyping);
      socketService.off('user_stopped_typing', handleUserStoppedTyping);
      socketService.off('user_online', handleUserOnline);
      socketService.off('user_offline', handleUserOffline);
    };
  }, [isAuthenticated]);

  // Load chats
  const loadChats = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await chatsAPI.getChats();
      dispatch({ type: 'SET_CHATS', payload: response.data });
    } catch (error) {
      console.error('Failed to load chats:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load chats' });
    }
  };

  // Load messages for a chat
  const loadMessages = async (chatId, page = 1) => {
    try {
      const response = await messagesAPI.getMessages(chatId, page);
      dispatch({
        type: 'SET_MESSAGES',
        payload: {
          chatId,
          messages: response.data.messages,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Failed to load messages:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load messages' });
    }
  };

  // Send a message
  const sendMessage = async (chatId, content, type = 'text', options = {}) => {
    try {
      const messageData = {
        chatId,
        content,
        type,
        ...options,
      };

      // Use socket for real-time sending
      socketService.sendMessage(messageData);

      return { success: true };
    } catch (error) {
      console.error('Failed to send message:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to send message' });
      return { success: false, error: error.message };
    }
  };

  // Create or get direct chat
  const createDirectChat = async (userId) => {
    try {
      const response = await chatsAPI.createDirectChat(userId);
      const newChat = response.data;
      
      dispatch({ type: 'ADD_CHAT', payload: newChat });
      dispatch({ type: 'SET_ACTIVE_CHAT', payload: newChat });
      
      return { success: true, chat: newChat };
    } catch (error) {
      console.error('Failed to create chat:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create chat' });
      return { success: false, error: error.message };
    }
  };

  // Set active chat
  const setActiveChat = (chat) => {
    dispatch({ type: 'SET_ACTIVE_CHAT', payload: chat });
    
    if (chat) {
      socketService.joinChat(chat.id);
      loadMessages(chat.id);
    }
  };

  // Mark message as read
  const markMessageAsRead = (messageId) => {
    socketService.markMessageAsRead(messageId);
  };

  // Add reaction to message
  const addReaction = (messageId, emoji) => {
    socketService.addReaction(messageId, emoji);
  };

  // Typing indicators
  const startTyping = (chatId) => {
    socketService.startTyping(chatId);
  };

  const stopTyping = (chatId) => {
    socketService.stopTyping(chatId);
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    loadChats,
    loadMessages,
    sendMessage,
    createDirectChat,
    setActiveChat,
    markMessageAsRead,
    addReaction,
    startTyping,
    stopTyping,
    clearError,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export default ChatContext;