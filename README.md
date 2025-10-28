# AI Project Showcase Website

An internal AI project showcase platform that allows employees to browse, search, and manage AI projects within the organization.

## Features

### User Management
- **Registration**: Users can register with their company email
- **Authentication**: Secure login with JWT tokens and bcrypt password hashing
- **Role-Based Access Control (RBAC)**:
  - **Browser** (Default): Can view and search all projects
  - **Uploader**: Can create, edit, and delete their own projects
  - **Admin**: Can manage all users and projects

### Project Management
- **Create Projects**: Uploaders and Admins can create new projects with rich details
- **View Projects**: All authenticated users can browse project listings and view details
- **Edit Projects**: Project creators and Admins can edit projects
- **Delete Projects**: Project creators and Admins can delete projects
- **Search**: Search projects by title or tags
- **Tags**: Organize projects with multiple tags

### User Interface
- Responsive design with Tailwind CSS
- Modern UI components using shadcn/ui
- Project cards with cover images, summaries, and tags
- Detailed project pages with full information
- Rich text support for project details

## Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLite with SQLAlchemy ORM
- **Authentication**: JWT tokens with python-jose
- **Password Hashing**: bcrypt
- **CORS**: Configured for cross-origin requests

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Icons**: Lucide React
- **Routing**: React Router v6
- **HTTP Client**: Axios

## Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py          # FastAPI application and routes
│   │   ├── models.py        # SQLAlchemy database models
│   │   ├── schemas.py       # Pydantic schemas for validation
│   │   ├── database.py      # Database configuration
│   │   └── auth.py          # Authentication utilities
│   ├── pyproject.toml       # Python dependencies
│   └── poetry.lock
│
└── frontend/
    ├── src/
    │   ├── components/      # Reusable UI components
    │   ├── pages/           # Page components
    │   ├── contexts/        # React contexts (Auth)
    │   ├── services/        # API service layer
    │   └── App.tsx          # Main application component
    ├── package.json         # Node dependencies
    └── vite.config.ts       # Vite configuration
```

## Setup Instructions

### Prerequisites
- Python 3.12+
- Node.js 18+
- Poetry (Python package manager)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
poetry install
```

3. Start the development server:
```bash
poetry run fastapi dev app/main.py
```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```bash
echo "VITE_API_URL=http://localhost:8000" > .env
```

4. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/login` - Login and receive JWT token
- `GET /api/me` - Get current user information

### Projects
- `GET /api/projects` - List all projects (supports `?search=` and `?tag=` query params)
- `GET /api/projects/:id` - Get project details
- `POST /api/projects` - Create a new project (Uploader/Admin only)
- `PUT /api/projects/:id` - Update a project (Owner/Admin only)
- `DELETE /api/projects/:id` - Delete a project (Owner/Admin only)

## Database Schema

### Users Table
- `id`: Primary key
- `email`: Unique user email
- `password_hash`: Bcrypt hashed password
- `role`: User role (Browser/Uploader/Admin)
- `created_at`: Timestamp

### Projects Table
- `id`: Primary key
- `title`: Project title
- `summary`: Brief description
- `cover_image_url`: Cover image URL
- `details`: Full project details (supports HTML)
- `authors`: Project authors
- `demo_url`: Demo link
- `repo_url`: Repository link
- `user_id`: Foreign key to Users
- `created_at`: Timestamp

### Tags Table
- `id`: Primary key
- `name`: Unique tag name

### Project_Tags Table
- Many-to-many relationship between Projects and Tags

## Development Notes

- The database is SQLite and stored as `ai_showcase.db` in the backend directory
- Passwords are hashed using bcrypt before storage
- JWT tokens expire after 30 days
- CORS is configured to allow all origins for development
- The frontend uses React Router for client-side routing
- Protected routes require authentication
- Role-based routes check user permissions

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Role-based access control
- CORS protection
- Input validation with Pydantic
- SQL injection protection via SQLAlchemy ORM

## Future Enhancements

- File upload for project images
- User profile management
- Project categories
- Project comments and ratings
- Email notifications
- Advanced search filters
- Project analytics
- Export functionality

## License

Internal use only - Company proprietary software
