# Parul Chat - Premium Snapchat Clone

A premium Snapchat clone built with React.js featuring billion-dollar level UI/UX design, glassmorphism effects, and modern animations.

## 🚀 Features

- **Premium UI/UX**: Billion-dollar company level design
- **Glassmorphism Effects**: Modern glass-like design elements
- **Smooth Animations**: Framer Motion powered transitions
- **Responsive Design**: Optimized for all screen sizes
- **Chat System**: Real-time messaging with premium interface
- **Camera Integration**: Instagram/Snapchat level camera experience
- **Stories Feature**: Netflix-style content discovery
- **Professional Navigation**: Floating glassmorphism navigation bar

## 🛠️ Tech Stack

- **Frontend**: React.js 18 + Vite
- **Animations**: Framer Motion, React Spring
- **Icons**: Lucide React, Radix UI Icons
- **Styling**: CSS3 with Custom Properties
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Form Handling**: React Hook Form

## 📦 Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd parul-chat-snapchat-clone
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

## 🚀 Deployment

### Vercel Deployment

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy to Vercel:
```bash
npm run deploy
```

### Manual Deployment

1. Build the project:
```bash
npm run build
```

2. Preview the build:
```bash
npm run preview
```

## 📱 Features Overview

- **Authentication**: Modern login/signup system
- **Chat Interface**: WhatsApp/Telegram level messaging
- **Camera**: Professional photo/video capture
- **Stories**: Social media content discovery
- **Map Integration**: Location-based features
- **Profile Management**: User account management

## 🎨 Design System

- **Color Palette**: Premium gradient combinations
- **Typography**: Inter font family with multiple weights
- **Spacing**: Consistent spacing scale
- **Border Radius**: Smooth corner radius system
- **Shadows**: Professional shadow system
- **Glassmorphism**: Modern glass effects

## 📄 License

This project is for educational and portfolio purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🚀 Features

### Frontend (React.js)
- **Authentication System**: Login/Register with JWT tokens
- **Real-time Chat**: Send and receive messages instantly using Socket.io
- **Stories**: Create, view, and manage ephemeral stories with expiration
- **Camera Integration**: Photo/video capture and upload functionality
- **Map/Location**: Share location and view friends' locations
- **User Profiles**: Manage profile, friends, and settings
- **Responsive Design**: Mobile-first design optimized for smartphones

### Backend (Node.js/Express)
- **RESTful API**: Complete CRUD operations for all features
- **Real-time Communication**: Socket.io for instant messaging and typing indicators
- **File Upload**: Multer integration for photo/video uploads
- **User Management**: Registration, authentication, friend requests
- **Chat System**: Direct and group messaging with message status tracking
- **Stories**: Ephemeral content with automatic expiration (TTL)
- **Location Services**: Location sharing and nearby content discovery
- **Security**: JWT authentication, input validation, rate limiting

## 🛠️ Technology Stack

### Frontend
- React.js 18
- Socket.io Client
- Axios (API calls)
- React Context (State management)
- CSS3 (Responsive design)
- Vite (Build tool)

### Backend
- Node.js
- Express.js
- MongoDB (Database)
- Mongoose (ODM)
- Socket.io (Real-time communication)
- JWT (Authentication)
- Multer (File uploads)
- Bcrypt (Password hashing)
- Express Validator (Input validation)

## 📁 Project Structure

```
├── src/                          # Frontend React application
│   ├── components/               # React components
│   │   ├── Auth/                # Authentication components
│   │   ├── Camera/              # Camera functionality
│   │   ├── Chat/                # Chat interface
│   │   ├── Stories/             # Stories view
│   │   ├── Map/                 # Location/Map features
│   │   └── Profile/             # User profile
│   ├── context/                 # React Context providers
│   ├── services/                # API calls and Socket.io
│   └── hooks/                   # Custom React hooks
├── backend/                     # Backend Node.js application
│   ├── models/                  # MongoDB schemas
│   ├── routes/                  # API endpoints
│   ├── middleware/              # Express middleware
│   ├── socket/                  # Socket.io handlers
│   └── uploads/                 # File storage
└── package.json                 # Frontend dependencies
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd parul-chat-snapchat-clone
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

4. **Environment Configuration**
   
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/parul-chat
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```

5. **Start MongoDB**
   - Ensure MongoDB is running on your system
   - Default connection: `mongodb://localhost:27017/parul-chat`

6. **Start the Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   Backend server will run on `http://localhost:5000`

7. **Start the Frontend Development Server**
   ```bash
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

## 🌟 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/verify` - Verify JWT token

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/search` - Search users
- `POST /api/users/:userId/friend-request` - Send friend request
- `PUT /api/users/friend-request/:requestId` - Accept/decline friend request

### Chats
- `GET /api/chats` - Get user's chats
- `POST /api/chats/direct` - Create direct chat
- `POST /api/chats/group` - Create group chat
- `GET /api/chats/:chatId` - Get chat details

### Messages
- `GET /api/messages/chat/:chatId` - Get chat messages
- `POST /api/messages` - Send message
- `PUT /api/messages/:messageId/read` - Mark as read
- `POST /api/messages/:messageId/reaction` - Add reaction

### Stories
- `GET /api/stories` - Get friends' stories
- `POST /api/stories` - Create story
- `GET /api/stories/:storyId` - Get story details
- `DELETE /api/stories/:storyId` - Delete story

### Uploads
- `POST /api/uploads/avatar` - Upload avatar
- `POST /api/uploads/story` - Upload story media
- `POST /api/uploads/message` - Upload message media

### Location/Map
- `GET /api/map/friends` - Get friends' locations
- `POST /api/map/share` - Share location
- `POST /api/map/stop-sharing` - Stop sharing location

## 🔧 Key Features Implementation

### Real-time Messaging
- Socket.io integration for instant message delivery
- Typing indicators and online status
- Message read receipts and reactions
- Support for text, images, videos, and "snaps"

### Story System
- Ephemeral content with automatic expiration (24 hours default)
- TTL (Time To Live) implementation using MongoDB indexes
- Story viewing and viewer tracking
- Public and private story modes

### File Upload System
- Multer integration for handling file uploads
- Separate directories for avatars, stories, and message media
- File type validation and size limits
- Automatic file serving through Express

### Authentication & Security
- JWT-based authentication
- Password hashing with bcrypt
- Input validation with express-validator
- Rate limiting for API protection
- CORS configuration for cross-origin requests

## 🎯 Future Enhancements

- Push notifications
- Voice/video calling
- Advanced filters and AR effects
- Snap Map with location-based stories
- Group story collaboration
- Advanced privacy controls
- End-to-end encryption
- Story highlights and saved content

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Snapchat for the inspiration and UI/UX reference
- Socket.io team for excellent real-time communication tools
- MongoDB team for the powerful database platform
- React.js community for the amazing frontend framework

---

Built with ❤️ using React.js and Node.js