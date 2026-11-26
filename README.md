# Streakly

A full-stack app to track daily habits, see streaks, and view the last 7 days at a glance.

**Stack:** React (Vite) · Tailwind CSS · Node.js + Express · PostgreSQL · Clerk authentication

## Features

* User Authentication: Sign up and log in using Clerk.
* Habit Management: Create and manage daily habits.
* Habit Tracking: Track daily habit completion.
* Completion Streaks: Monitor consecutive days of completed habits.
* User-Specific Data: Each user can access and manage their own habits.

## Technologies Used

Frontend

* React.js
* JavaScript
* Tailwind CSS

Backend

* Node.js
* Express.js

Database

* PostgreSQL
* Neon

Authentication

* Clerk

Deployment & Tools

* Render (Backend Hosting)
* Netlify (Frontend Hosting)
* Git & GitHub
* pgAdmin (Database Management)

## Project Structure

Habit-Tracker/
├── client/
│   ├── src/
│   └── package.json
│
├── server/
│   ├── index.js
│   ├── database.js
│   └── package.json
│
└── README.md

## Getting Started

Follow these instructions to run the project locally.

Prerequisites

* Node.js
* npm
* PostgreSQL

1. Clone the Repository

git clone YOUR_REPOSITORY_URL

2. Install Dependencies

Install frontend dependencies:

cd client
npm install

Install backend dependencies:

cd ../server
npm install

3. Environment Variables

Create a .env file inside the server directory and configure the following variables:

DATABASE_URL=your_postgresql_connection_string
CLERK_SECRET_KEY=your_clerk_secret_key
CLIENT_URL=http://localhost:5173

Configure the Clerk Publishable Key in the frontend environment according to the application’s configuration.

Important: Replace the example values with your own credentials. Never commit .env files or expose secret keys in the repository.

4. Database Setup

The application uses PostgreSQL to store habits and their daily completion records.

The database consists of two main tables:

* habits: Stores habit information, including the user ID, habit name, and creation timestamp.
* logs: Stores daily completion records linked to their corresponding habits.

The database schema is:

CREATE TABLE habits (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX habits_user_id_idx
ON habits (user_id);
CREATE TABLE logs (
    id SERIAL PRIMARY KEY,
    habit_id INTEGER NOT NULL
        REFERENCES habits(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    UNIQUE (habit_id, date)
);

Database Constraints:

* PRIMARY KEY uniquely identifies each record.
* FOREIGN KEY links each log to its corresponding habit.
* ON DELETE CASCADE automatically deletes associated logs when a habit is deleted.
* UNIQUE (habit_id, date) prevents duplicate completion records for the same habit on the same day.
* An index on user_id improves queries that retrieve habits belonging to a specific user.

5. Run the Application

Start the backend server:

cd server
npm start

Start the frontend in a separate terminal:

cd client
npm run dev

Open the local URL provided by Vite in your browser.

## Authentication & Security

* Clerk handles user authentication and session management.
* Backend routes verify Clerk session tokens before processing protected requests.
* User-specific data access is handled by the backend.
* Environment variables are used to keep sensitive credentials outside the source code.

## Deployment

The application is deployed using:

* Frontend: Netlify
* Backend: Render
* Database: Neon PostgreSQL

The backend is configured on Render with the following commands:

Build Command: npm install
Start Command: npm start

The backend uses environment variables configured through Render’s dashboard.
