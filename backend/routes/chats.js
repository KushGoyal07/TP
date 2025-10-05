import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';
import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import User from '../models/User.js';

const router = express.Router();

// Get all chats for the authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id,
      isActive: true
    })
    .populate('participants', 'username displayName avatar isOnline lastSeen')
    .populate('lastMessage', 'content type createdAt sender')
    .populate('lastMessage.sender', 'username displayName')
    .sort({ lastActivity: -1 });

    // Format chats for frontend
    const formattedChats = chats.map(chat => {
      const otherParticipant = chat.participants.find(p => p._id.toString() !== req.user._id.toString());
      
      return {
        id: chat._id,
        name: chat.type === 'group' ? chat.name : otherParticipant?.displayName,
        avatar: chat.type === 'group' ? chat.avatar : otherParticipant?.avatar,
        lastMessage: chat.lastMessage ? {
          text: chat.lastMessage.content?.text || 'Media',
          timestamp: chat.lastMessage.createdAt,
          sender: chat.lastMessage.sender?.displayName
        } : null,
        isOnline: chat.type === 'direct' ? otherParticipant?.isOnline : false,
        lastSeen: chat.type === 'direct' ? otherParticipant?.lastSeen : null,
        unreadCount: 0, // Will be calculated based on messages
        type: chat.type,
        participants: chat.participants
      };
    });

    res.json(formattedChats);
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({ error: 'Failed to fetch chats' });
  }
});

// Create or get direct chat
router.post('/direct', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Check if user exists
    const otherUser = await User.findById(userId);
    if (!otherUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if chat already exists
    let chat = await Chat.findOne({
      type: 'direct',
      participants: { $all: [req.user._id, userId] }
    }).populate('participants', 'username displayName avatar isOnline lastSeen');

    if (!chat) {
      // Create new chat
      chat = new Chat({
        participants: [req.user._id, userId],
        type: 'direct'
      });
      await chat.save();
      await chat.populate('participants', 'username displayName avatar isOnline lastSeen');
    }

    const otherParticipant = chat.participants.find(p => p._id.toString() !== req.user._id.toString());

    res.json({
      id: chat._id,
      name: otherParticipant.displayName,
      avatar: otherParticipant.avatar,
      isOnline: otherParticipant.isOnline,
      lastSeen: otherParticipant.lastSeen,
      type: 'direct',
      participants: chat.participants
    });
  } catch (error) {
    console.error('Create direct chat error:', error);
    res.status(500).json({ error: 'Failed to create chat' });
  }
});

// Create group chat
router.post('/group', authenticateToken, [
  body('name').trim().isLength({ min: 1, max: 50 }).withMessage('Group name is required (1-50 characters)'),
  body('participants').isArray({ min: 1 }).withMessage('At least one participant is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, participants, description } = req.body;

    // Add creator to participants if not included
    const allParticipants = [...new Set([req.user._id.toString(), ...participants])];

    // Verify all participants exist
    const users = await User.find({ _id: { $in: allParticipants } });
    if (users.length !== allParticipants.length) {
      return res.status(400).json({ error: 'One or more participants not found' });
    }

    const chat = new Chat({
      name,
      description,
      participants: allParticipants,
      type: 'group',
      admin: req.user._id
    });

    await chat.save();
    await chat.populate('participants', 'username displayName avatar isOnline lastSeen');

    res.status(201).json({
      id: chat._id,
      name: chat.name,
      description: chat.description,
      avatar: chat.avatar,
      type: 'group',
      admin: chat.admin,
      participants: chat.participants
    });
  } catch (error) {
    console.error('Create group chat error:', error);
    res.status(500).json({ error: 'Failed to create group chat' });
  }
});

// Get chat details
router.get('/:chatId', authenticateToken, async (req, res) => {
  try {
    const chat = await Chat.findOne({
      _id: req.params.chatId,
      participants: req.user._id
    }).populate('participants', 'username displayName avatar isOnline lastSeen');

    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    const otherParticipant = chat.type === 'direct' 
      ? chat.participants.find(p => p._id.toString() !== req.user._id.toString())
      : null;

    res.json({
      id: chat._id,
      name: chat.type === 'group' ? chat.name : otherParticipant?.displayName,
      description: chat.description,
      avatar: chat.type === 'group' ? chat.avatar : otherParticipant?.avatar,
      isOnline: chat.type === 'direct' ? otherParticipant?.isOnline : false,
      lastSeen: chat.type === 'direct' ? otherParticipant?.lastSeen : null,
      type: chat.type,
      admin: chat.admin,
      participants: chat.participants
    });
  } catch (error) {
    console.error('Get chat details error:', error);
    res.status(500).json({ error: 'Failed to fetch chat details' });
  }
});

// Update group chat
router.put('/:chatId', authenticateToken, [
  body('name').optional().trim().isLength({ min: 1, max: 50 }).withMessage('Group name must be 1-50 characters'),
  body('description').optional().trim().isLength({ max: 200 }).withMessage('Description must be less than 200 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const chat = await Chat.findOne({
      _id: req.params.chatId,
      admin: req.user._id,
      type: 'group'
    });

    if (!chat) {
      return res.status(404).json({ error: 'Group chat not found or you are not the admin' });
    }

    const { name, description, avatar } = req.body;

    if (name) chat.name = name;
    if (description !== undefined) chat.description = description;
    if (avatar) chat.avatar = avatar;

    await chat.save();
    await chat.populate('participants', 'username displayName avatar isOnline lastSeen');

    res.json({
      id: chat._id,
      name: chat.name,
      description: chat.description,
      avatar: chat.avatar,
      type: 'group',
      admin: chat.admin,
      participants: chat.participants
    });
  } catch (error) {
    console.error('Update group chat error:', error);
    res.status(500).json({ error: 'Failed to update group chat' });
  }
});

// Delete/Leave chat
router.delete('/:chatId', authenticateToken, async (req, res) => {
  try {
    const chat = await Chat.findOne({
      _id: req.params.chatId,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    if (chat.type === 'direct') {
      // For direct chats, just mark as inactive for this user
      chat.isActive = false;
      await chat.save();
    } else {
      // For group chats
      if (chat.admin.toString() === req.user._id.toString()) {
        // If admin is leaving, delete the entire chat
        await Chat.findByIdAndDelete(req.params.chatId);
        await Message.deleteMany({ chat: req.params.chatId });
      } else {
        // Remove user from participants
        chat.participants = chat.participants.filter(p => p.toString() !== req.user._id.toString());
        if (chat.participants.length === 0) {
          await Chat.findByIdAndDelete(req.params.chatId);
          await Message.deleteMany({ chat: req.params.chatId });
        } else {
          await chat.save();
        }
      }
    }

    res.json({ message: 'Successfully left chat' });
  } catch (error) {
    console.error('Delete chat error:', error);
    res.status(500).json({ error: 'Failed to leave chat' });
  }
});

export default router;