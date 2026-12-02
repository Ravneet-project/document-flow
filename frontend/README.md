# DocuFlow – Frontend

## Overview
DocuFlow is a modern document management interface that allows users to upload PDF files, process documents, and view extracted information through an interactive dashboard.

The frontend communicates with the DocuFlow backend through REST APIs.

## Tech Stack
- React.js
- Vite
- JavaScript
- React Router DOM
- Axios
- Bootstrap 5
- React Icons
- CSS

## Features

### 1. Authentication
- User registration.
- User login.
- JWT token management.
- Protected dashboard routes.
- Logout functionality.

### 2. Dashboard
- Overview of uploaded documents.
- Document statistics.
- Recent documents.
- Processing status.

### 3. PDF Upload
- Upload PDF files.
- Drag-and-drop file selection.
- PDF file validation.
- Upload progress indicator.
- Extraction summary.

### 4. Document Management
- View all uploaded documents.
- Search documents by filename.
- Refresh document listing.
- View individual document details.

### 5. Extracted Information
Display extracted PDF information, including:

- Document name and file size.
- Page count and word count.
- Extracted email addresses in a table.
- Extracted dates in a table.
- Complete extracted PDF text.
- Processing status.
- Email notification status.

### 6. User Interface
- Dashboard layout with sidebar navigation.
- Responsive document tables.
- Loading, success, and error states.
- Interactive buttons and navigation.

## Project Structure

```text
frontend/
├── public/
├── src/
│   ├── components/
│   ├── context/
│   ├── layouts/
│   ├── pages/
│   ├── services/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
└── package.json
```

## Installation

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

The Vite development server will provide a local URL, usually:

`http://localhost:5173`

## Backend Connection

The frontend communicates with the backend through Axios.

API configuration is maintained in:

`src/services/api.js`

Default backend API base URL:

`http://localhost:5000/api`

JWT authentication tokens are attached to protected API requests using an Axios request interceptor.

## Application Routes

| Route | Description |
|---|---|
| /login | User login |
| /register | User registration |
| /dashboard | Dashboard overview |
| /dashboard/upload | Upload PDF |
| /dashboard/documents | All documents |
| /dashboard/documents/:id | Document details |

## Running the Application

1. Start MongoDB.
2. Start the backend server.
3. Start the frontend development server.
4. Open the frontend URL in your browser.
5. Register or log in to access the dashboard.

## Author
Developed as part of the DocuFlow project.
