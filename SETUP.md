# Setup Guide

## Quick Start

### 1. Database Setup

#### Option A: Install PostgreSQL Locally (macOS)

If PostgreSQL is not installed, install it using Homebrew:

```bash
# Install PostgreSQL
brew install postgresql@15

# Start PostgreSQL service
brew services start postgresql@15

# Add PostgreSQL to PATH (add this to your ~/.zshrc)
echo 'export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc

# Create the database
createdb Piaxis_local

# Or using psql directly
psql postgres
CREATE DATABASE Piaxis_local;
\q

# Run the schema and seed data
psql -d Piaxis_local -f database/schema.sql
```

**Note**: If you installed a different version, adjust the path accordingly. For example:
- PostgreSQL 14: `/opt/homebrew/opt/postgresql@14/bin`
- PostgreSQL 16: `/opt/homebrew/opt/postgresql@16/bin`

#### Option B: Use Supabase (Cloud Database)

As mentioned in the assignment, you can use a free Supabase database:

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to Project Settings → Database
4. Copy your connection string (it will look like: `postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`)
5. Update your `.env` file with Supabase credentials:
   ```
   DB_HOST=db.[PROJECT-REF].supabase.co
   DB_PORT=5432
   DB_NAME=postgres
   DB_USER=postgres
   DB_PASSWORD=[YOUR-PASSWORD]
   PORT=3000
   ```
6. Run the schema using Supabase SQL Editor or psql:
   ```bash
   psql "postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres" -f database/schema.sql
   ```

#### Create Database and Run Schema

Once PostgreSQL is accessible:

```bash
# Navigate to project root
cd /Users/abhishekrajhirekari/Documents/piAxis

# Create database (if using local PostgreSQL)
createdb Piaxis_local

# Run the schema and seed data
psql -d Piaxis_local -f database/schema.sql

# Or if you need to specify user
psql -U postgres -d Piaxis_local -f database/schema.sql
```

### 2. Backend Setup

```bash
cd backend
npm install

# Create .env file with your database credentials
# For local PostgreSQL:
cat > .env << EOF
DB_HOST=localhost
DB_PORT=5432
DB_NAME=Piaxis_local
DB_USER=$(whoami)
DB_PASSWORD=
PORT=3000
EOF

# Note: On macOS with Homebrew PostgreSQL, the default user is your system username
# and often no password is required for local connections.
# If you set a password during installation, use that password.

# Start the server
npm start
```

**For Supabase users**, use the connection details from your Supabase project settings.

The backend will run on `http://localhost:3000`

### 3. Frontend Setup

The frontend is a simple static HTML/CSS/JS application. You can:

**Option 1: Open directly in browser**
- Open `frontend/index.html` in your browser
- Note: You may need to enable CORS or use a local server

**Option 2: Use a local server (Recommended)**

```bash
cd frontend

# Using Python
python3 -m http.server 8000

# Using Node.js http-server
npx http-server -p 8000

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## Testing the Application

1. **View Details**: The main page should display all 3 details from the database
2. **Search**: Try searching for "waterproofing", "window", or "wall"
3. **Get Suggestion**: 
   - Select "External Wall" as Host Element
   - Select "Slab" as Adjacent Element
   - Select "External" as Exposure
   - Click "Get Suggestion"
   - You should get Detail #1 (External Wall – Slab Junction Waterproofing)

## Troubleshooting

### PostgreSQL Not Found / Command Not Found

If you see `command not found: createdb` or `command not found: psql`:

1. **Check if PostgreSQL is installed:**
   ```bash
   brew list | grep postgresql
   ```

2. **If not installed, install it:**
   ```bash
   brew install postgresql@15
   brew services start postgresql@15
   ```

3. **Add to PATH:**
   ```bash
   # For Apple Silicon Macs
   echo 'export PATH="/opt/homebrew/opt/postgresql@15/bin:$PATH"' >> ~/.zshrc
   
   # For Intel Macs
   echo 'export PATH="/usr/local/opt/postgresql@15/bin:$PATH"' >> ~/.zshrc
   
   source ~/.zshrc
   ```

4. **Verify installation:**
   ```bash
   psql --version
   ```

### Database Connection Issues
- Make sure PostgreSQL is running: `brew services list` (should show `postgresql@15` as `started`)
- Verify database credentials in `.env` file
- Check that the database `Piaxis_local` exists: `psql -l | grep Piaxis_local`
- For local Homebrew installations, the default user is your system username (check with `whoami`)
- If connection fails, try: `psql -d Piaxis_local` to test connection

### CORS Issues
- Make sure the backend server is running
- Check that the API_BASE_URL in `frontend/app.js` matches your backend URL

### Port Already in Use
- Change the PORT in backend `.env` file
- Update API_BASE_URL in `frontend/app.js` accordingly
