import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Chat from '../models/Chat.js';
import Message from '../models/Message.js';

const connectedUsers = new Map(); // userId -> socketId
const userSockets = new Map(); // socketId -> userId

export const handleSocketConnection = (io) => {
  io.on('connection', async (socket) => {
    console.log('User connected:', socket.id);

    // Authenticate socket connection
    socket.on('authenticate', async (token) => {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);
        
        if (user) {
          socket.userId = user._id.toString();
          connectedUsers.set(user._id.toString(), socket.id);
          userSockets.set(socket.id, user._id.toString());
          
          // Update user online status
          user.isOnline = true;
          user.lastSeen = new Date();
          await user.save();
          
          socket.join(`user_${user._id}`);
          
          // Emit to user's friends that they're online
          const userChats = await Chat.find({ participants: user._id })
            .populate('participants', '_id');
          
          userChats.forEach(chat => {
            chat.participants.forEach(participant => {
              if (participant._id.toString() !== user._id.toString()) {
                socket.to(`user_${participant._id}`).emit('user_online', {
                  userId: user._id,
                  username: user.username,
                  displayName: user.displayName
                });
              }
            });
          });
          
          socket.emit('authenticated', { userId: user._id });
          console.log(`User ${user.username} authenticated`);
        } else {
          socket.emit('authentication_error', { error: 'User not found' });
        }
      } catch (error) {
        console.error('Socket authentication error:', error);
        socket.emit('authentication_error', { error: 'Invalid token' });
      }
    });

    // Join chat room
    socket.on('join_chat', (chatId) => {
      socket.join(`chat_${chatId}`);
      console.log(`User ${socket.userId} joined chat ${chatId}`);
    });

    // Leave chat room
    socket.on('leave_chat', (chatId) => {
      socket.leave(`chat_${chatId}`);
      console.log(`User ${socket.userId} left chat ${chatId}`);
    });

    // Handle new message
    socket.on('send_message', async (data) => {
      try {
        if (!socket.userId) {
          socket.emit('error', { error: 'Not authenticated' });
          return;
        }

        const { chatId, content, type, isSnap = false, snapDuration = 10, replyTo } = data;

        // Verify chat exists and user is participant
        const chat = await Chat.findOne({
          _id: chatId,
          participants: socket.userId
        });

        if (!chat) {
          socket.emit('error', { error: 'Chat not found' });
          return;
        }

        // Create message
        const message = new Message({
          chat: chatId,
          sender: socket.userId,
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

        // Emit to all chat participants
        io.to(`chat_${chatId}`).emit('new_message', formattedMessage);

        // Send push notification to offline users
        const offlineParticipants = await User.find({
          _id: { $in: chat.participants },
          isOnline: false,
          _id: { $ne: socket.userId }
        });

        // Here you would integrate with a push notification service
        // For now, just log
        offlineParticipants.forEach(user => {
          console.log(`Would send push notification to ${user.username}`);
        });

      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { error: 'Failed to send message' });
      }
    });

    // Handle typing indicators
    socket.on('typing_start', (chatId) => {
      socket.to(`chat_${chatId}`).emit('user_typing', {
        userId: socket.userId,
        chatId
      });
    });

    socket.on('typing_stop', (chatId) => {
      socket.to(`chat_${chatId}`).emit('user_stopped_typing', {
        userId: socket.userId,
        chatId
      });
    });

    // Handle message read status
    socket.on('mark_message_read', async (data) => {
      try {
        if (!socket.userId) {
          socket.emit('error', { error: 'Not authenticated' });
          return;
        }

        const { messageId } = data;
        const message = await Message.findById(messageId);

        if (!message) {
          socket.emit('error', { error: 'Message not found' });
          return;
        }

        // Verify user is participant in the chat
        const chat = await Chat.findOne({
          _id: message.chat,
          participants: socket.userId
        });

        if (!chat) {
          socket.emit('error', { error: 'Chat not found' });
          return;
        }

        // Don't mark own messages as read
        if (message.sender.toString() === socket.userId) {
          return;
        }

        // For snaps, add to viewedBy array
        if (message.isSnap) {
          const alreadyViewed = message.viewedBy.some(view => 
            view.user.toString() === socket.userId
          );

          if (!alreadyViewed) {
            message.viewedBy.push({
              user: socket.userId,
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

        // Notify sender that message was read
        socket.to(`user_${message.sender}`).emit('message_read', {
          messageId: message._id,
          readBy: socket.userId,
          chatId: message.chat
        });

      } catch (error) {
        console.error('Mark message read error:', error);
        socket.emit('error', { error: 'Failed to mark message as read' });
      }
    });

    // Handle reactions
    socket.on('add_reaction', async (data) => {
      try {
        if (!socket.userId) {
          socket.emit('error', { error: 'Not authenticated' });
          return;
        }

        const { messageId, emoji } = data;
        const message = await Message.findById(messageId);

        if (!message) {
          socket.emit('error', { error: 'Message not found' });
          return;
        }

        // Verify user is participant in the chat
        const chat = await Chat.findOne({
          _id: message.chat,
          participants: socket.userId
        });

        if (!chat) {
          socket.emit('error', { error: 'Chat not found' });
          return;
        }

        // Check if user already reacted
        const existingReactionIndex = message.reactions.findIndex(
          reaction => reaction.user.toString() === socket.userId
        );

        if (existingReactionIndex !== -1) {
          // Update existing reaction
          message.reactions[existingReactionIndex].emoji = emoji;
          message.reactions[existingReactionIndex].createdAt = new Date();
        } else {
          // Add new reaction
          message.reactions.push({
            user: socket.userId,
            emoji,
            createdAt: new Date()
          });
        }

        await message.save();

        // Emit to all chat participants
        io.to(`chat_${message.chat}`).emit('reaction_added', {
          messageId: message._id,
          userId: socket.userId,
          emoji,
          reactions: message.reactions
        });

      } catch (error) {
        console.error('Add reaction error:', error);
        socket.emit('error', { error: 'Failed to add reaction' });
      }
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      try {
        console.log('User disconnected:', socket.id);
        
        if (socket.userId) {
          connectedUsers.delete(socket.userId);
          userSockets.delete(socket.id);
          
          // Update user offline status
          const user = await User.findById(socket.userId);
          if (user) {
            user.isOnline = false;
            user.lastSeen = new Date();
            await user.save();
            
            // Emit to user's friends that they're offline
            const userChats = await Chat.find({ participants: user._id })
              .populate('participants', '_id');
            
            userChats.forEach(chat => {
              chat.participants.forEach(participant => {
                if (participant._id.toString() !== user._id.toString()) {
                  socket.to(`user_${participant._id}`).emit('user_offline', {
                    userId: user._id,
                    username: user.username,
                    displayName: user.displayName,
                    lastSeen: user.lastSeen
                  });
                }
              });
            });
          }
        }
      } catch (error) {
        console.error('Disconnect error:', error);
      }
    });
  });
};

export { connectedUsers, userSockets };