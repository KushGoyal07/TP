import mongoose from 'mongoose';

const storySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    media: {
      type: String,
      required: true // URL to media file
    },
    mediaType: {
      type: String,
      enum: ['image', 'video'],
      required: true
    },
    text: {
      type: String,
      trim: true
    },
    filters: {
      type: String // JSON string of applied filters
    }
  },
  duration: {
    type: Number,
    default: 24 * 60 * 60 // 24 hours in seconds
  },
  expiresAt: {
    type: Date,
    required: true
  },
  viewedBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    viewedAt: {
      type: Date,
      default: Date.now
    }
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  allowedViewers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  location: {
    latitude: Number,
    longitude: Number,
    placeName: String
  },
  music: {
    title: String,
    artist: String,
    url: String
  }
}, {
  timestamps: true
});

// TTL index for story expiration
storySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Index for efficient queries
storySchema.index({ user: 1, createdAt: -1 });
storySchema.index({ isPublic: 1, createdAt: -1 });

// Set expiration date before saving
storySchema.pre('save', function(next) {
  if (!this.expiresAt) {
    this.expiresAt = new Date(Date.now() + (this.duration * 1000));
  }
  next();
});

export default mongoose.model('Story', storySchema);