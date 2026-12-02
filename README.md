# DocuFlow – Backend

## Overview
DocuFlow is a PDF document processing application backend built with Node.js, Express.js, and MongoDB.

It provides secure authentication, PDF uploads, duplicate detection, text extraction, email and date detection, document management, and email notifications.

## Tech Stack
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Multer
- PDF.js (pdfjs-dist)
- Nodemailer
- SHA-256

## Features

### 1. Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API routes.

### 2. PDF Upload and Validation
- Upload PDF documents using Multer.
- Validate PDF file signatures.
- Generate SHA-256 file hashes.
- Detect duplicate uploads for the same user.

### 3. PDF Processing
- Extract text from PDF documents.
- Calculate page count and word count.
- Extract email addresses.
- Detect and parse dates.

### 4. Document Management
- Store document information in MongoDB.
- Retrieve all uploaded documents.
- Fetch individual document details.
- Maintain processing status.

### 5. Email Notifications
- Send transactional email notifications using Nodemailer.
- SMTP integration with Mailtrap.
- Track email notification status.

### 6. Activity Logging
- Record document processing activities.
- Maintain activity logs for important operations.

## Project Structure

```text
backend/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── utils/
├── .env
├── package.json
└── server.js
```

## Installation

1. Navigate to the backend directory:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables in a `.env` file.

Example configuration (use the exact variable names required by your backend code):

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Also configure your SMTP credentials according to `utils/emailService.js`.

4. Start the backend server:

```bash
npm start
```

The server will run at:

`http://localhost:5000`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| POST | /api/documents/upload | Upload and process PDF |
| GET | /api/documents | Get all documents |
| GET | /api/documents/:id | Get document details |

Protected document routes require a valid JWT token.

## Email Testing

Mailtrap Email Sandbox is used to test transactional emails in a safe testing environment.

Emails captured in the sandbox are not delivered to real recipient inboxes.

## Security
- Password hashing.
- JWT authentication.
- Protected document routes.
- User-specific document access.
- Duplicate document detection.

## Author
Developed as part of the DocuFlow project.
