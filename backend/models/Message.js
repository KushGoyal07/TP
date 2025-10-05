import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  chat: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    text: {
      type: String,
      trim: true
    },
    media: {
      type: String, // URL to media file
    },
    mediaType: {
      type: String,
      enum: ['image', 'video', 'audio']
    }
  },
  type: {
    type: String,
    enum: ['text', 'image', 'video', 'audio', 'snap'],
    required: true
  },
  // Snap-specific fields
  isSnap: {
    type: Boolean,
    default: false
  },
  snapDuration: {
    type: Number, // seconds
    default: 10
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
  expiresAt: {
    type: Date
  },
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read', 'expired'],
    default: 'sent'
  },
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    emoji: {
      type: String
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// TTL index for snap expiration
messageSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Index for efficient queries
messageSchema.index({ chat: 1, createdAt: -1 });
messageSchema.index({ sender: 1 });

// Set expiration for snaps
messageSchema.pre('save', function(next) {
  if (this.isSnap && !this.expiresAt) {
    this.expiresAt = new Date(Date.now() + (this.snapDuration * 1000));
  }
  next();
});

export default mongoose.model('Message', messageSchema);