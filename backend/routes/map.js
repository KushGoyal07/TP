import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Get friends' locations (only if they've shared)
router.get('/friends', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('friends', '_id');
    const friendIds = user.friends.map(friend => friend._id);

    // Get friends who have shared their location
    const friendsWithLocation = await User.find({
      _id: { $in: friendIds },
      'location.isShared': true,
      'settings.allowLocationSharing': true
    }).select('username displayName avatar location');

    const formattedLocations = friendsWithLocation.map(friend => ({
      id: friend._id,
      username: friend.username,
      displayName: friend.displayName,
      avatar: friend.avatar,
      location: {
        latitude: friend.location.latitude,
        longitude: friend.location.longitude,
        timestamp: friend.location.timestamp
      }
    }));

    res.json({ friends: formattedLocations });
  } catch (error) {
    console.error('Get friends locations error:', error);
    res.status(500).json({ error: 'Failed to fetch friends locations' });
  }
});

// Share current location
router.post('/share', authenticateToken, [
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180'),
  body('duration').optional().isInt({ min: 1, max: 86400 }).withMessage('Duration must be between 1 and 86400 seconds')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { latitude, longitude, duration = 3600 } = req.body; // Default 1 hour

    const user = await User.findById(req.user._id);

    user.location = {
      latitude,
      longitude,
      timestamp: new Date(),
      isShared: true
    };

    await user.save();

    // Set timeout to stop sharing after duration
    setTimeout(async () => {
      try {
        const updatedUser = await User.findById(req.user._id);
        if (updatedUser && updatedUser.location.isShared) {
          updatedUser.location.isShared = false;
          await updatedUser.save();
        }
      } catch (error) {
        console.error('Auto-stop location sharing error:', error);
      }
    }, duration * 1000);

    res.json({
      message: 'Location shared successfully',
      location: {
        latitude: user.location.latitude,
        longitude: user.location.longitude,
        timestamp: user.location.timestamp,
        isShared: user.location.isShared
      },
      expiresIn: duration
    });
  } catch (error) {
    console.error('Share location error:', error);
    res.status(500).json({ error: 'Failed to share location' });
  }
});

// Stop sharing location
router.post('/stop-sharing', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user.location) {
      user.location.isShared = false;
      await user.save();
    }

    res.json({ message: 'Location sharing stopped' });
  } catch (error) {
    console.error('Stop location sharing error:', error);
    res.status(500).json({ error: 'Failed to stop location sharing' });
  }
});

// Get nearby public stories (within a certain radius)
router.get('/nearby-stories', authenticateToken, [
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180'),
  body('radius').optional().isFloat({ min: 0.1, max: 50 }).withMessage('Radius must be between 0.1 and 50 km')
], async (req, res) => {
  try {
    const { latitude, longitude, radius = 5 } = req.query; // Default 5km radius

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    // This is a simplified location query. In production, you'd use MongoDB's geospatial queries
    // For now, we'll return all public stories (you can implement proper geospatial queries later)
    const Story = (await import('../models/Story.js')).default;
    
    const nearbyStories = await Story.find({
      isPublic: true,
      expiresAt: { $gt: new Date() },
      'location.latitude': { $exists: true },
      'location.longitude': { $exists: true }
    })
    .populate('user', 'username displayName avatar')
    .sort({ createdAt: -1 })
    .limit(50);

    // Filter by distance (simplified calculation)
    const filteredStories = nearbyStories.filter(story => {
      if (!story.location || !story.location.latitude || !story.location.longitude) {
        return false;
      }

      const distance = calculateDistance(
        parseFloat(latitude),
        parseFloat(longitude),
        story.location.latitude,
        story.location.longitude
      );

      return distance <= parseFloat(radius);
    });

    const formattedStories = filteredStories.map(story => ({
      id: story._id,
      content: story.content,
      user: {
        id: story.user._id,
        displayName: story.user.displayName,
        username: story.user.username,
        avatar: story.user.avatar
      },
      location: story.location,
      distance: calculateDistance(
        parseFloat(latitude),
        parseFloat(longitude),
        story.location.latitude,
        story.location.longitude
      ),
      createdAt: story.createdAt,
      viewCount: story.viewedBy.length
    }));

    res.json({ stories: formattedStories });
  } catch (error) {
    console.error('Get nearby stories error:', error);
    res.status(500).json({ error: 'Failed to fetch nearby stories' });
  }
});

// Get user's location sharing status
router.get('/status', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    res.json({
      isSharing: user.location?.isShared || false,
      location: user.location?.isShared ? {
        latitude: user.location.latitude,
        longitude: user.location.longitude,
        timestamp: user.location.timestamp
      } : null,
      settings: {
        allowLocationSharing: user.settings.allowLocationSharing
      }
    });
  } catch (error) {
    console.error('Get location status error:', error);
    res.status(500).json({ error: 'Failed to fetch location status' });
  }
});

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c; // Distance in kilometers
  return distance;
}

export default router;