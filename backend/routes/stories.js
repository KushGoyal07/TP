import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';
import Story from '../models/Story.js';
import User from '../models/User.js';

const router = express.Router();

// Get stories for the authenticated user (friends + public)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('friends', '_id');
    const friendIds = user.friends.map(friend => friend._id);

    // Get stories from friends and public stories
    const stories = await Story.find({
      $or: [
        { user: { $in: friendIds } },
        { isPublic: true },
        { allowedViewers: req.user._id }
      ],
      expiresAt: { $gt: new Date() }
    })
    .populate('user', 'username displayName avatar')
    .sort({ createdAt: -1 });

    // Group stories by user
    const storiesByUser = stories.reduce((acc, story) => {
      const userId = story.user._id.toString();
      
      if (!acc[userId]) {
        acc[userId] = {
          id: userId,
          user: story.user.displayName,
          username: story.user.username,
          avatar: story.user.avatar,
          stories: [],
          isOwn: userId === req.user._id.toString(),
          hasStory: true,
          viewed: false
        };
      }
      
      // Check if user has viewed this story
      const hasViewed = story.viewedBy.some(view => 
        view.user.toString() === req.user._id.toString()
      );
      
      acc[userId].stories.push({
        id: story._id,
        content: story.content,
        duration: story.duration,
        createdAt: story.createdAt,
        expiresAt: story.expiresAt,
        viewed: hasViewed,
        viewCount: story.viewedBy.length,
        location: story.location,
        music: story.music
      });
      
      // If any story is unviewed, mark user as unviewed
      if (!hasViewed && !acc[userId].viewed) {
        acc[userId].viewed = false;
      } else if (hasViewed) {
        acc[userId].viewed = acc[userId].stories.every(s => s.viewed);
      }
      
      return acc;
    }, {});

    // Add user's own story entry if they don't have stories
    if (!storiesByUser[req.user._id.toString()]) {
      storiesByUser[req.user._id.toString()] = {
        id: req.user._id.toString(),
        user: 'Your Story',
        username: req.user.username,
        avatar: req.user.avatar,
        stories: [],
        isOwn: true,
        hasStory: false,
        viewed: true
      };
    }

    // Convert to array and sort (own story first, then by recent activity)
    const formattedStories = Object.values(storiesByUser).sort((a, b) => {
      if (a.isOwn) return -1;
      if (b.isOwn) return 1;
      
      const aLatest = Math.max(...a.stories.map(s => new Date(s.createdAt).getTime()));
      const bLatest = Math.max(...b.stories.map(s => new Date(s.createdAt).getTime()));
      
      return bLatest - aLatest;
    });

    res.json({
      friends: formattedStories,
      discover: [] // Placeholder for discover stories
    });
  } catch (error) {
    console.error('Get stories error:', error);
    res.status(500).json({ error: 'Failed to fetch stories' });
  }
});

// Get discover/public stories
router.get('/discover', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const stories = await Story.find({
      isPublic: true,
      expiresAt: { $gt: new Date() }
    })
    .populate('user', 'username displayName avatar')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    const formattedStories = stories.map(story => ({
      id: story._id,
      title: `${story.user.displayName}'s Story`,
      thumbnail: story.content.media,
      user: {
        id: story.user._id,
        displayName: story.user.displayName,
        username: story.user.username,
        avatar: story.user.avatar
      },
      views: story.viewedBy.length,
      createdAt: story.createdAt,
      location: story.location
    }));

    res.json({
      stories: formattedStories,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore: stories.length === parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get discover stories error:', error);
    res.status(500).json({ error: 'Failed to fetch discover stories' });
  }
});

// Create a new story
router.post('/', authenticateToken, [
  body('content.media').notEmpty().withMessage('Media content is required'),
  body('content.mediaType').isIn(['image', 'video']).withMessage('Invalid media type'),
  body('duration').optional().isInt({ min: 1, max: 86400 }).withMessage('Duration must be between 1 and 86400 seconds'),
  body('isPublic').optional().isBoolean().withMessage('isPublic must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { content, duration = 24 * 60 * 60, isPublic = false, allowedViewers = [], location, music } = req.body;

    const story = new Story({
      user: req.user._id,
      content,
      duration,
      isPublic,
      allowedViewers: isPublic ? [] : allowedViewers,
      location,
      music
    });

    await story.save();
    await story.populate('user', 'username displayName avatar');

    res.status(201).json({
      id: story._id,
      content: story.content,
      duration: story.duration,
      expiresAt: story.expiresAt,
      isPublic: story.isPublic,
      allowedViewers: story.allowedViewers,
      location: story.location,
      music: story.music,
      user: {
        id: story.user._id,
        displayName: story.user.displayName,
        username: story.user.username,
        avatar: story.user.avatar
      },
      viewCount: 0,
      createdAt: story.createdAt
    });
  } catch (error) {
    console.error('Create story error:', error);
    res.status(500).json({ error: 'Failed to create story' });
  }
});

// Get specific story details
router.get('/:storyId', authenticateToken, async (req, res) => {
  try {
    const story = await Story.findOne({
      _id: req.params.storyId,
      expiresAt: { $gt: new Date() }
    }).populate('user', 'username displayName avatar');

    if (!story) {
      return res.status(404).json({ error: 'Story not found or expired' });
    }

    // Check if user can view this story
    const canView = story.isPublic || 
                   story.user._id.toString() === req.user._id.toString() ||
                   story.allowedViewers.includes(req.user._id) ||
                   req.user.friends.includes(story.user._id);

    if (!canView) {
      return res.status(403).json({ error: 'You do not have permission to view this story' });
    }

    // Mark as viewed if not already viewed and not own story
    if (story.user._id.toString() !== req.user._id.toString()) {
      const alreadyViewed = story.viewedBy.some(view => 
        view.user.toString() === req.user._id.toString()
      );

      if (!alreadyViewed) {
        story.viewedBy.push({
          user: req.user._id,
          viewedAt: new Date()
        });
        await story.save();
      }
    }

    res.json({
      id: story._id,
      content: story.content,
      duration: story.duration,
      expiresAt: story.expiresAt,
      isPublic: story.isPublic,
      location: story.location,
      music: story.music,
      user: {
        id: story.user._id,
        displayName: story.user.displayName,
        username: story.user.username,
        avatar: story.user.avatar
      },
      viewCount: story.viewedBy.length,
      createdAt: story.createdAt,
      isOwn: story.user._id.toString() === req.user._id.toString()
    });
  } catch (error) {
    console.error('Get story details error:', error);
    res.status(500).json({ error: 'Failed to fetch story details' });
  }
});

// Get story viewers
router.get('/:storyId/viewers', authenticateToken, async (req, res) => {
  try {
    const story = await Story.findById(req.params.storyId)
      .populate('viewedBy.user', 'username displayName avatar');

    if (!story) {
      return res.status(404).json({ error: 'Story not found' });
    }

    // Only story owner can see viewers
    if (story.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only view your own story viewers' });
    }

    const viewers = story.viewedBy.map(view => ({
      user: {
        id: view.user._id,
        displayName: view.user.displayName,
        username: view.user.username,
        avatar: view.user.avatar
      },
      viewedAt: view.viewedAt
    }));

    res.json({ viewers });
  } catch (error) {
    console.error('Get story viewers error:', error);
    res.status(500).json({ error: 'Failed to fetch story viewers' });
  }
});

// Delete story
router.delete('/:storyId', authenticateToken, async (req, res) => {
  try {
    const story = await Story.findOne({
      _id: req.params.storyId,
      user: req.user._id
    });

    if (!story) {
      return res.status(404).json({ error: 'Story not found or you do not have permission to delete it' });
    }

    await Story.findByIdAndDelete(req.params.storyId);

    res.json({ message: 'Story deleted successfully' });
  } catch (error) {
    console.error('Delete story error:', error);
    res.status(500).json({ error: 'Failed to delete story' });
  }
});

// Get user's own stories
router.get('/user/mine', authenticateToken, async (req, res) => {
  try {
    const stories = await Story.find({
      user: req.user._id,
      expiresAt: { $gt: new Date() }
    }).sort({ createdAt: -1 });

    const formattedStories = stories.map(story => ({
      id: story._id,
      content: story.content,
      duration: story.duration,
      expiresAt: story.expiresAt,
      isPublic: story.isPublic,
      location: story.location,
      music: story.music,
      viewCount: story.viewedBy.length,
      createdAt: story.createdAt
    }));

    res.json({ stories: formattedStories });
  } catch (error) {
    console.error('Get user stories error:', error);
    res.status(500).json({ error: 'Failed to fetch user stories' });
  }
});

export default router;