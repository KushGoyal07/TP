import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const testUsers = [
  {
    username: 'testuser1',
    email: 'test1@example.com',
    password: 'password123',
    displayName: 'Test User 1'
  },
  {
    username: 'testuser2', 
    email: 'test2@example.com',
    password: 'password123',
    displayName: 'Test User 2'
  },
  {
    username: 'alice',
    email: 'alice@example.com',
    password: 'password123',
    displayName: 'Alice Johnson'
  },
  {
    username: 'bob',
    email: 'bob@example.com', 
    password: 'password123',
    displayName: 'Bob Smith'
  }
];

async function createTestUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/parul-chat');
    console.log('Connected to MongoDB');

    // Clear existing users (optional)
    // await User.deleteMany({});
    // console.log('Cleared existing users');

    // Create test users
    for (const userData of testUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email: userData.email }, { username: userData.username }]
      });

      if (existingUser) {
        console.log(`User ${userData.username} already exists, skipping...`);
        continue;
      }

      // Create new user
      const user = new User({
        ...userData,
        avatar: `https://dummyimage.com/100x100/4ecdc4/ffffff?text=${userData.displayName.charAt(0).toUpperCase()}`
      });

      await user.save();
      console.log(`Created user: ${userData.username} (${userData.email})`);
    }

    console.log('\n🎉 Test users created successfully!');
    console.log('\n📝 Login Credentials:');
    testUsers.forEach(user => {
      console.log(`  Email: ${user.email}`);
      console.log(`  Password: ${user.password}`);
      console.log(`  Username: ${user.username}`);
      console.log('  ---');
    });

  } catch (error) {
    console.error('Error creating test users:', error);
  } finally {
    mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

createTestUsers();