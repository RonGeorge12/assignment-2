# Resident Care & Task Tracker

## Application Description

Resident Care & Task Tracker is a professional web-based application designed to help caregivers and personal support workers manage resident information, track daily care tasks, and organize shift responsibilities in long-term care facilities. The application provides secure authentication, role-based access control, and a modern, intuitive interface for healthcare professionals.

## Live Site

**Note:** This application needs to be deployed to a cloud provider (Render, Heroku, Azure, AWS, or Digital Ocean).

🔗 Live Site: [To be deployed]

## Features

### Core Functionality
- **User Authentication**: Secure registration and login with local authentication and GitHub OAuth
- **Resident Management**: Full CRUD operations for resident profiles including medical history, emergency contacts, and care notes
- **Task Management**: Create, read, update, and delete care tasks with priority levels and status tracking
- **Role-Based Access**: Different permissions for caregivers, supervisors, and administrators
- **Public Directory**: Read-only public view of residents for transparency

### Additional Feature: Keyword Search

The application implements a **keyword search functionality** that allows users to quickly find residents by:
- First name or last name
- Room number
- Emergency contact name
- Care notes content

The search is available on the public residents page (`/residents/public/search`) and uses MongoDB's regex capabilities for case-insensitive partial matching across multiple fields.

**Implementation Details:**
- Route: `GET /residents/public/search`
- Query parameter: `q` (search term)
- Searches across: `firstName`, `lastName`, `roomNumber`, `emergencyContact.name`, `careNotes`
- Returns filtered results with highlighted search context

## Technology Stack

### Backend
- **Node.js** with **Express.js** framework
- **MongoDB** with **Mongoose** ODM for database management
- **Passport.js** for authentication (Local Strategy + GitHub OAuth)
- **Express-session** for session management
- **bcryptjs** for password hashing

### Frontend
- **Handlebars (HBS)** templating engine
- **Bootstrap 5** for responsive layout and components
- **Custom CSS** for unique styling, gradients, and animations
- **Font Awesome** for icons

### Additional Packages
- `dotenv` - Environment variable management
- `connect-flash` - Flash messages
- `method-override` - HTTP verb support (PUT, DELETE)
- `morgan` - HTTP request logger

## Project Structure

```
resident-care-tracker/
├── config/
│   ├── db.js              # MongoDB connection configuration
│   └── passport.js        # Passport authentication strategies
├── middleware/
│   └── auth.js            # Authentication middleware
├── models/
│   ├── User.js            # User schema and model
│   ├── Resident.js        # Resident schema and model
│   └── Task.js            # Task schema and model
├── routes/
│   ├── index.js           # Home and landing page routes
│   ├── auth.js            # Authentication routes
│   ├── dashboard.js       # Dashboard route
│   ├── residents.js       # Resident CRUD routes
│   └── tasks.js           # Task CRUD routes
├── views/
│   ├── partials/          # Shared header, footer, sidebar
│   ├── auth/              # Login and registration pages
│   ├── residents/         # Resident views
│   └── tasks/             # Task views
├── public/
│   └── stylesheets/       # Custom CSS
├── app.js                 # Express app configuration
└── package.json           # Dependencies
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- Git

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd resident-care-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file in the root directory:
   ```env
   SESSION_SECRET=your-secret-key-here
   GITHUB_CLIENT_ID=your-github-client-id
   GITHUB_CLIENT_SECRET=your-github-client-secret
   NODE_ENV=development
   ```

4. **Set up MongoDB**
   - Ensure MongoDB is running locally, or
   - Update `config/db.js` with your MongoDB Atlas connection string

5. **Start the application**
   ```bash
   npm start
   ```

6. **Access the application**
   Open your browser to `http://localhost:3000`

## Database Configuration

The MongoDB connection is configured in `config/db.js` (not in `app.js`), following best practices for separation of concerns. The database credentials should be stored in environment variables for production deployment.

## Authentication

### Local Authentication
- Users can register with username, email, and password
- Passwords are hashed using bcryptjs
- Session-based authentication with express-session

### GitHub OAuth
- Users can log in with their GitHub account
- Configured in `config/passport.js`
- Requires GitHub OAuth app credentials

## User Roles

- **Caregiver**: Can manage their own residents and tasks
- **Supervisor**: Can view all residents and tasks
- **Admin**: Full access to all features and data

## CSS & Design

The application uses a combination of:
- **Bootstrap 5** for responsive grid, components, and utilities
- **Custom CSS** for:
  - Unique color scheme with gradients
  - Modern typography (system fonts)
  - Smooth animations and transitions
  - Card-based layouts with shadows
  - Professional dashboard design

The design is intentionally different from class examples, featuring a modern, premium aesthetic with vibrant colors, glassmorphism effects, and micro-animations.

## External Code Sources

All code in this project is original work created for COMP 2068 Assignment 2, with the following exceptions:

1. **Bootstrap 5 Framework** - Used for responsive layout and UI components
   - Source: https://getbootstrap.com/
   - Usage: CSS framework for styling and layout

2. **Font Awesome Icons** - Used for icons throughout the application
   - Source: https://fontawesome.com/
   - Usage: Icon library

3. **Passport.js Documentation Examples** - Referenced for authentication setup
   - Source: http://www.passportjs.org/
   - Usage: Authentication strategy configuration patterns

All external code usage is under 10% of the total codebase and is properly understood and documented.

## Assignment Requirements Checklist

### Part 1: Project Plan ✅
- [x] Completed Project Plan Template with all questions answered

### Part 2: Technical Implementation ✅

#### Project Template and Home Page (2 marks)
- [x] Express application with HBS templating
- [x] Professional design with Bootstrap + Custom CSS
- [x] Home page serving as splash page
- [x] Shared header and footer partials

#### Authentication (8 marks)
- [x] Public read-only page (`/residents/public`)
- [x] User registration page
- [x] Login page
- [x] GitHub OAuth login
- [x] All pages except home, register, login, and public list are secured

#### CRUD (14 marks)
- [x] MongoDB database setup on mongodb.com (or local)
- [x] Database credentials in config file (not app.js)
- [x] Private pages for authenticated users
- [x] View/Read functionality (residents and tasks)
- [x] Add/Create functionality (residents and tasks)
- [x] Edit/Update functionality (residents and tasks)
- [x] Delete functionality with confirmation modal

#### Additional Feature (4 marks)
- [x] Keyword search on public residents page
- [x] Searches across multiple fields (name, room, notes)
- [x] Case-insensitive partial matching

#### CSS (2 marks)
- [x] Professional, modern design
- [x] Combination of Bootstrap 5 and custom CSS
- [x] Unique styling different from class examples

#### Code Commenting (2 marks)
- [x] README with application description
- [x] README with live site link placeholder
- [x] README with additional feature description

#### Version Control (2 marks)
- [ ] **ACTION REQUIRED**: Initialize git repository and make 4+ descriptive commits

#### Cloud Deployment (2 marks)
- [ ] **ACTION REQUIRED**: Deploy to cloud provider and update live link

## Deployment Instructions

### Deploying to Render (Recommended)

1. **Prepare for deployment**
   - Ensure all environment variables are set
   - Update GitHub OAuth callback URL in `config/passport.js`
   - Update MongoDB connection string for production

2. **Create Render account**
   - Sign up at https://render.com

3. **Create new Web Service**
   - Connect your GitHub repository
   - Set build command: `npm install`
   - Set start command: `npm start`
   - Add environment variables

4. **Update README**
   - Add live site URL to this README

## Contributing

This is a student project for COMP 2068. All work is individual and original.

## License

This project is created for educational purposes as part of COMP 2068 coursework.

## Author

Ron George - COMP 2068 Assignment 2

## Acknowledgments

- Georgian College - COMP 2068 JavaScript Frameworks course
- Instructor: Eduardo Jaime
