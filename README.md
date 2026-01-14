# PiAxis - Mini Detail Library App

A web application that allows users to view, search, and get suggestions for architectural details.

## Features

- View all architectural details from the database
- Search details by title, tags, or description
- Get detail suggestions based on host element, adjacent element, and exposure context

## Tech Stack

- **Backend**: Node.js, Express.js, PostgreSQL
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Database**: PostgreSQL

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Database Setup

1. Create a PostgreSQL database named `Piaxis_local`:
   ```sql
   CREATE DATABASE Piaxis_local;
   ```

2. Run the database schema and seed data:
   ```bash
   psql -d Piaxis_local -f database/schema.sql
   ```

   Or connect to the database and run the SQL file manually:
   ```bash
   psql -d Piaxis_local
   \i database/schema.sql
   ```

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=Piaxis_local
   DB_USER=your_postgres_user
   DB_PASSWORD=your_postgres_password
   PORT=3000
   ```

4. Start the backend server:
   ```bash
   npm start
   ```

   The API will be available at `http://localhost:3000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies (if using a build tool):
   ```bash
   npm install
   ```

3. Open `index.html` in a browser, or serve it using a local server:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js http-server
   npx http-server -p 8000
   ```

4. Access the application at `http://localhost:8000`

## API Endpoints

### 1. List Details
- **GET** `/details`
- Returns all details from the database

### 2. Search Details
- **GET** `/details/search?q=<search_text>`
- Searches in title, tags, and description fields

### 3. Suggest Detail
- **POST** `/suggest-detail`
- Request body:
  ```json
  {
    "host_element": "string",
    "adjacent_element": "string",
    "exposure": "string"
  }
  ```
- Returns the most relevant detail with explanation

## Project Structure

```
piAxis/
├── backend/
│   ├── server.js
│   ├── routes/
│   ├── controllers/
│   ├── database/
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── database/
│   └── schema.sql
└── README.md
```

## Usage

1. **View Details**: The main page displays all available architectural details
2. **Search**: Use the search box to find details by keywords
3. **Get Suggestion**: Fill in the form with:
   - Host Element (e.g., "External Wall", "Window", "Internal Wall")
   - Adjacent Element (e.g., "Slab", "External Wall", "Floor")
   - Exposure (e.g., "External", "Internal")
   - Click "Get Suggestion" to receive a recommended detail
