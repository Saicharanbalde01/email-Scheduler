# Email Scheduler

An Email Scheduler application built using React, Node.js, Express.js, and MongoDB.

## Features

- Schedule emails for a future date and time.
- Enter recipient email address, subject, and message.
- View scheduled emails.
- Store email scheduling information in a database.

## Technologies Used

**Frontend:**
- React.js
- CSS
- JavaScript

**Backend:**
- Node.js
- Express.js
- MongoDB

## Project Structure

```text
email-scheduler/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── backend/
    ├── server.js
    ├── package.json
    └── .env
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Start the backend

```bash
cd backend
npm install
npm start
```

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Configure your backend `.env` file with the required environment variables, such as your MongoDB connection string.

Never upload your `.env` file or database credentials to GitHub.

## Author

Created as a Full Stack Development Project.
