# Campus Lost & Found Portal

A web-based **Campus Lost & Found Portal** developed as a Web Technology project to help students report, search, and manage lost and found items within a campus environment.

## Project Overview

The Campus Lost & Found Portal provides a centralized platform where users can interact with lost and found item information instead of relying on manual notices or scattered communication.

The project consists of:

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML | Structure of web pages |
| CSS | Styling and layout |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend/API framework |
| MongoDB | Database |
| Git & GitHub | Version control and project hosting |

## Project Structure

```text
Campus-Lost-and-Found/
│
├── backend/
│   ├── ...
│
├── frontend/
│   ├── ...
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Requirements

Before running the project, make sure you have:

- Node.js installed
- MongoDB available
- A modern web browser
- Git (optional, for development)

## Running the Backend

Open a terminal in the project folder and navigate to the backend directory:

```bash
cd backend
```

Install the required dependencies:

```bash
npm install
```

Start the backend server using the project's configured start command.

The backend runs on:

```text
http://localhost:5000
```

## Running the Frontend

The frontend runs on:

```text
http://localhost:5500
```

Open the frontend through the configured local development server and access the application in your browser.

## Database

The application uses **MongoDB** for storing project data.

Database configuration should be kept in environment variables and should **not** be uploaded publicly.

##  Environment Variables

Create a `.env` file for local configuration when required.

Example:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
```

> Do not upload your actual `.env` file or expose passwords, API keys, or database credentials on GitHub.

## Main Components

### Frontend

The frontend provides the user interface for interacting with the Campus Lost & Found Portal.

### Backend

The backend is built using Node.js and Express.js and handles server-side functionality and communication with the database.

### Database

MongoDB is used for persistent data storage.

## Project Goal

The main goal of this project is to provide a simple and centralized digital solution for managing lost and found items within a college campus.

## Future Enhancements

Possible future improvements include:

- Email or notification alerts
- Advanced item search and filtering
- Image-based item identification
- Improved user authentication
- Admin dashboard enhancements
- Mobile-friendly/PWA support

## Project

**Campus Lost & Found Portal**

Developed as a **Web Technology project**