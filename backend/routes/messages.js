import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';
import Message from '../models/Message.js';
import Chat from '../models/Chat.js';

const router = express.Router();

// Get messages for a chat
router.get('/chat/:chatId', authenticateToken, async (req, res) => {
  try {
    const { chatId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Verify user is part of this chat
    const chat = await Chat.findOne({
      _id: chatId,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    const messages = await Message.find({
      chat: chatId,
      $or: [
        { isSnap: false },
        { isSnap: true, expiresAt: { $gt: new Date() } },
        { sender: req.user._id }
      ]
    })
    .populate('sender', 'username displayName avatar')
    .populate('replyTo', 'content type sender')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    // Mark messages as delivered if not already
    await Message.updateMany({
      chat: chatId,
      sender: { $ne: req.user._id },
      status: 'sent'
    }, {
      status: 'delivered'
    });

    const formattedMessages = messages.reverse().map(message => ({
      id: message._id,
      content: message.content,
      type: message.type,
      sender: {
        id: message.sender._id,
        displayName: message.sender.displayName,
        avatar: message.sender.avatar
      },
      timestamp: message.createdAt,
      status: message.status,
      isSnap: message.isSnap,
      snapDuration: message.snapDuration,
      expiresAt: message.expiresAt,
      viewedBy: message.viewedBy,
      replyTo: message.replyTo ? {
        id: message.replyTo._id,
        content: message.replyTo.content,
        type: message.replyTo.type,
        sender: message.replyTo.sender
      } : null,
      reactions: message.reactions
    }));

    res.json({
      messages: formattedMessages,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: messages.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// Send a message
router.post('/', authenticateToken, [
  body('chatId').notEmpty().withMessage('Chat ID is required'),
  body('type').isIn(['text', 'image', 'video', 'audio', 'snap']).withMessage('Invalid message type'),
  body('content').custom((value, { req }) => {
    if (req.body.type === 'text' && (!value.text || value.text.trim().length === 0)) {
      throw new Error('Text content is required for text messages');
    }
    if (['image', 'video', 'audio', 'snap'].includes(req.body.type) && !value.media) {
      throw new Error('Media content is required for media messages');
    }
    return true;
  })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { chatId, content, type, isSnap = false, snapDuration = 10, replyTo } = req.body;

    // Verify chat exists and user is participant
    const chat = await Chat.findOne({
      _id: chatId,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    // Create message
    const message = new Message({
      chat: chatId,
      sender: req.user._id,
      content,
      type,
      isSnap,
      snapDuration: isSnap ? snapDuration : undefined,
      replyTo: replyTo || undefined
    });

    await message.save();
    await message.populate('sender', 'username displayName avatar');

    // Update chat's last message and activity
    chat.lastMessage = message._id;
    chat.lastActivity = new Date();
    await chat.save();

    const formattedMessage = {
      id: message._id,
      content: message.content,
      type: message.type,
      sender: {
        id: message.sender._id,
        displayName: message.sender.displayName,
        avatar: message.sender.avatar
      },
      timestamp: message.createdAt,
      status: message.status,
      isSnap: message.isSnap,
      snapDuration: message.snapDuration,
      expiresAt: message.expiresAt,
      viewedBy: message.viewedBy,
      replyTo: message.replyTo,
      reactions: message.reactions
    };

    res.status(201).json(formattedMessage);
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Mark message as read
router.put('/:messageId/read', authenticateToken, async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Verify user is participant in the chat
    const chat = await Chat.findOne({
      _id: message.chat,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    // Don't mark own messages as read
    if (message.sender.toString() === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot mark own message as read' });
    }

    // For snaps, add to viewedBy array and potentially expire
    if (message.isSnap) {
      const alreadyViewed = message.viewedBy.some(view => 
        view.user.toString() === req.user._id.toString()
      );

      if (!alreadyViewed) {
        message.viewedBy.push({
          user: req.user._id,
          viewedAt: new Date()
        });

        // If all participants have viewed the snap, expire it immediately
        const totalParticipants = chat.participants.length;
        const viewedCount = message.viewedBy.length + 1; // +1 for sender

        if (viewedCount >= totalParticipants) {
          message.expiresAt = new Date();
        }
      }
    }

    // Update status to read
    if (message.status !== 'read') {
      message.status = 'read';
    }

    await message.save();

    res.json({ message: 'Message marked as read' });
  } catch (error) {
    console.error('Mark message as read error:', error);
    res.status(500).json({ error: 'Failed to mark message as read' });
  }
});

// Add reaction to message
router.post('/:messageId/reaction', authenticateToken, [
  body('emoji').notEmpty().withMessage('Emoji is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { emoji } = req.body;
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Verify user is participant in the chat
    const chat = await Chat.findOne({
      _id: message.chat,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    // Check if user already reacted
    const existingReactionIndex = message.reactions.findIndex(
      reaction => reaction.user.toString() === req.user._id.toString()
    );

    if (existingReactionIndex !== -1) {
      // Update existing reaction
      message.reactions[existingReactionIndex].emoji = emoji;
      message.reactions[existingReactionIndex].createdAt = new Date();
    } else {
      // Add new reaction
      message.reactions.push({
        user: req.user._id,
        emoji,
        createdAt: new Date()
      });
    }

    await message.save();

    res.json({ message: 'Reaction added successfully' });
  } catch (error) {
    console.error('Add reaction error:', error);
    res.status(500).json({ error: 'Failed to add reaction' });
  }
});

// Remove reaction from message
router.delete('/:messageId/reaction', authenticateToken, async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Verify user is participant in the chat
    const chat = await Chat.findOne({
      _id: message.chat,
      participants: req.user._id
    });

    if (!chat) {
      return res.status(404).json({ error: 'Chat not found' });
    }

    // Remove user's reaction
    message.reactions = message.reactions.filter(
      reaction => reaction.user.toString() !== req.user._id.toString()
    );

    await message.save();

    res.json({ message: 'Reaction removed successfully' });
  } catch (error) {
    console.error('Remove reaction error:', error);
    res.status(500).json({ error: 'Failed to remove reaction' });
  }
});

// Delete message
router.delete('/:messageId', authenticateToken, async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Only sender can delete their message
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only delete your own messages' });
    }

    await Message.findByIdAndDelete(req.params.messageId);

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
});

export default router;