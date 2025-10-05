import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('friends', 'username displayName avatar isOnline lastSeen snapScore')
      .populate('friendRequests.from', 'username displayName avatar');

    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      displayName: user.displayName,
      avatar: user.avatar,
      snapScore: user.snapScore,
      isOnline: user.isOnline,
      lastSeen: user.lastSeen,
      friends: user.friends,
      friendRequests: user.friendRequests,
      settings: user.settings,
      location: user.location
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, [
  body('displayName').optional().trim().isLength({ min: 1, max: 50 }).withMessage('Display name must be 1-50 characters'),
  body('username').optional().trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters').matches(/^[a-zA-Z0-9_]+$/).withMessage('Username can only contain letters, numbers, and underscores'),
  body('email').optional().isEmail().withMessage('Please provide a valid email').normalizeEmail()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { displayName, username, email } = req.body;
    const user = await User.findById(req.user._id);

    // Check if username or email is already taken by another user
    if (username && username !== user.username) {
      const existingUser = await User.findOne({ username, _id: { $ne: user._id } });
      if (existingUser) {
        return res.status(400).json({ error: 'Username already taken' });
      }
      user.username = username;
    }

    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: user._id } });
      if (existingUser) {
        return res.status(400).json({ error: 'Email already registered' });
      }
      user.email = email;
    }

    if (displayName) user.displayName = displayName;

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        avatar: user.avatar,
        snapScore: user.snapScore
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Update user settings
router.put('/settings', authenticateToken, [
  body('allowLocationSharing').optional().isBoolean(),
  body('allowStoryViewing').optional().isBoolean(),
  body('pushNotifications').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { allowLocationSharing, allowStoryViewing, pushNotifications } = req.body;
    const user = await User.findById(req.user._id);

    if (allowLocationSharing !== undefined) user.settings.allowLocationSharing = allowLocationSharing;
    if (allowStoryViewing !== undefined) user.settings.allowStoryViewing = allowStoryViewing;
    if (pushNotifications !== undefined) user.settings.pushNotifications = pushNotifications;

    await user.save();

    res.json({
      message: 'Settings updated successfully',
      settings: user.settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

// Update user location
router.put('/location', authenticateToken, [
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180'),
  body('isShared').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { latitude, longitude, isShared = false } = req.body;
    const user = await User.findById(req.user._id);

    user.location = {
      latitude,
      longitude,
      timestamp: new Date(),
      isShared
    };

    await user.save();

    res.json({
      message: 'Location updated successfully',
      location: user.location
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ error: 'Failed to update location' });
  }
});

// Search users
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { q, limit = 20 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const searchRegex = new RegExp(q.trim(), 'i');

    const users = await User.find({
      $and: [
        { _id: { $ne: req.user._id } }, // Exclude current user
        {
          $or: [
            { username: searchRegex },
            { displayName: searchRegex },
            { email: searchRegex }
          ]
        }
      ]
    })
    .select('username displayName avatar snapScore isOnline lastSeen')
    .limit(parseInt(limit));

    const formattedUsers = users.map(user => ({
      id: user._id,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      snapScore: user.snapScore,
      isOnline: user.isOnline,
      lastSeen: user.lastSeen,
      isFriend: req.user.friends.includes(user._id)
    }));

    res.json({ users: formattedUsers });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

// Get user by username/id
router.get('/:identifier', authenticateToken, async (req, res) => {
  try {
    const { identifier } = req.params;
    
    // Try to find by ID first, then by username
    let user = await User.findById(identifier).select('username displayName avatar snapScore isOnline lastSeen friends');
    
    if (!user) {
      user = await User.findOne({ username: identifier }).select('username displayName avatar snapScore isOnline lastSeen friends');
    }

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user._id,
      username: user.username,
      displayName: user.displayName,
      avatar: user.avatar,
      snapScore: user.snapScore,
      isOnline: user.isOnline,
      lastSeen: user.lastSeen,
      isFriend: req.user.friends.includes(user._id),
      mutualFriends: user.friends.filter(friend => req.user.friends.includes(friend)).length
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Send friend request
router.post('/:userId/friend-request', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot send friend request to yourself' });
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already friends
    if (req.user.friends.includes(userId)) {
      return res.status(400).json({ error: 'You are already friends with this user' });
    }

    // Check if friend request already exists
    const existingRequest = targetUser.friendRequests.find(
      request => request.from.toString() === req.user._id.toString()
    );

    if (existingRequest) {
      return res.status(400).json({ error: 'Friend request already sent' });
    }

    // Add friend request
    targetUser.friendRequests.push({
      from: req.user._id,
      createdAt: new Date()
    });

    await targetUser.save();

    res.json({ message: 'Friend request sent successfully' });
  } catch (error) {
    console.error('Send friend request error:', error);
    res.status(500).json({ error: 'Failed to send friend request' });
  }
});

// Accept/decline friend request
router.put('/friend-request/:requestId', authenticateToken, [
  body('action').isIn(['accept', 'decline']).withMessage('Action must be accept or decline')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { requestId } = req.params;
    const { action } = req.body;

    const user = await User.findById(req.user._id);
    const requestIndex = user.friendRequests.findIndex(
      request => request._id.toString() === requestId
    );

    if (requestIndex === -1) {
      return res.status(404).json({ error: 'Friend request not found' });
    }

    const request = user.friendRequests[requestIndex];
    const fromUser = await User.findById(request.from);

    if (!fromUser) {
      return res.status(404).json({ error: 'User who sent request not found' });
    }

    if (action === 'accept') {
      // Add each other as friends
      user.friends.push(fromUser._id);
      fromUser.friends.push(user._id);
      await fromUser.save();
    }

    // Remove the friend request
    user.friendRequests.splice(requestIndex, 1);
    await user.save();

    res.json({ 
      message: action === 'accept' ? 'Friend request accepted' : 'Friend request declined'
    });
  } catch (error) {
    console.error('Handle friend request error:', error);
    res.status(500).json({ error: 'Failed to handle friend request' });
  }
});

// Remove friend
router.delete('/friend/:friendId', authenticateToken, async (req, res) => {
  try {
    const { friendId } = req.params;

    const user = await User.findById(req.user._id);
    const friend = await User.findById(friendId);

    if (!friend) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Remove from both users' friend lists
    user.friends = user.friends.filter(id => id.toString() !== friendId);
    friend.friends = friend.friends.filter(id => id.toString() !== req.user._id.toString());

    await user.save();
    await friend.save();

    res.json({ message: 'Friend removed successfully' });
  } catch (error) {
    console.error('Remove friend error:', error);
    res.status(500).json({ error: 'Failed to remove friend' });
  }
});

// Block user
router.post('/:userId/block', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot block yourself' });
    }

    const user = await User.findById(req.user._id);
    const targetUser = await User.findById(userId);

    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if already blocked
    if (user.blockedUsers.includes(userId)) {
      return res.status(400).json({ error: 'User is already blocked' });
    }

    // Add to blocked users
    user.blockedUsers.push(userId);

    // Remove from friends if they were friends
    user.friends = user.friends.filter(id => id.toString() !== userId);
    targetUser.friends = targetUser.friends.filter(id => id.toString() !== req.user._id.toString());

    await user.save();
    await targetUser.save();

    res.json({ message: 'User blocked successfully' });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({ error: 'Failed to block user' });
  }
});

// Unblock user
router.delete('/block/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(req.user._id);

    // Remove from blocked users
    user.blockedUsers = user.blockedUsers.filter(id => id.toString() !== userId);
    await user.save();

    res.json({ message: 'User unblocked successfully' });
  } catch (error) {
    console.error('Unblock user error:', error);
    res.status(500).json({ error: 'Failed to unblock user' });
  }
});

// Get blocked users
router.get('/blocked/list', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('blockedUsers', 'username displayName avatar');

    res.json({
      blockedUsers: user.blockedUsers.map(blockedUser => ({
        id: blockedUser._id,
        username: blockedUser.username,
        displayName: blockedUser.displayName,
        avatar: blockedUser.avatar
      }))
    });
  } catch (error) {
    console.error('Get blocked users error:', error);
    res.status(500).json({ error: 'Failed to fetch blocked users' });
  }
});

export default router;