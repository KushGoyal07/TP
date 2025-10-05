# How to Start the Parul Chat App

## Prerequisites
- MongoDB running (locally or MongoDB Atlas)
- Node.js installed

## Test User Credentials
- **Email:** test1@example.com **Password:** password123
- **Email:** test2@example.com **Password:** password123  
- **Email:** test3@example.com **Password:** password123

## Starting the Application

### Terminal 1: Start Backend Server
```powershell
cd "C:\Users\91720\Downloads\Parul Chat - Snapchat Clone\backend"
npm run dev
```

### Terminal 2: Start Frontend Server
```powershell
cd "C:\Users\91720\Downloads\Parul Chat - Snapchat Clone"
npm run dev
```

### Terminal 3: Create Test Users (run once)
```powershell
cd "C:\Users\91720\Downloads\Parul Chat - Snapchat Clone\backend"
node seedUsers.js
```

## Access the App
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## Features Available
✅ User Authentication (Login/Register)
✅ Real-time Messaging
✅ Stories (24-hour expiration)
✅ Camera/Photo sharing
✅ User profiles
✅ Map/Location features
✅ Chat lists and windows

## Troubleshooting
- Make sure MongoDB is running
- Check that both servers start without errors
- Verify your MongoDB connection string in `.env`