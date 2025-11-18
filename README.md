# Maya Routine - Personal Productivity App

A beautiful, full-stack productivity application built with React.js and Node.js. Track your daily routines, plan your week, build lasting habits, and reflect on your journey.

![Maya Routine](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## Features

### 1. Daily Routine Dashboard
- Add, edit, and delete daily tasks
- Organize tasks by time slots (morning, afternoon, evening, night)
- Mark tasks as complete with visual feedback
- Real-time progress bar showing completion percentage
- Auto-saves to localStorage with optional backend sync
- Categories for task organization

### 2. Weekly Planner
- Visual weekly overview
- Drag-and-drop tasks between days
- Copy tasks from one day to another
- Track completion status
- Persistent storage

### 3. Habit Tracker
- Create and manage habits
- Streak counter to stay motivated
- GitHub-style calendar heatmap (90-day view)
- Click to toggle completion for any date
- Statistics: total completions, current streak, 90-day completion rate
- Visual progress indicators

### 4. Motivation Section
- Daily inspirational quotes (from ZenQuotes API)
- Refresh button for new quotes
- Daily journal with rich text support
- Browse recent journal entries
- Date picker for viewing historical entries
- Statistics tracking

### 5. Profile & Settings
- Theme switcher: Light, Dark, Blue, and Pink themes
- Neumorphic and glassmorphic design elements
- Custom task categories
- Browser notification settings
- Data reset option

### 6. Reminder System
- Browser notifications for task reminders
- Scheduled reminders at key times:
  - Morning (9 AM)
  - Afternoon (2 PM)
  - Evening (6 PM)
  - Habit reminder (9 PM)
- Customizable notification preferences

## Tech Stack

### Frontend
- **React 18** - UI library
- **React Router 6** - Navigation
- **TailwindCSS** - Styling
- **Framer Motion** - Animations
- **Axios** - HTTP client
- **React Beautiful DnD** - Drag and drop
- **React Hot Toast** - Notifications
- **date-fns** - Date utilities
- **Lucide React** - Icons
- **Vite** - Build tool

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variables

## Project Structure

```
maya-routine/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── hooks/
│   │   │   └── useNotifications.js
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── WeeklyPlanner.jsx
│   │   │   ├── HabitTracker.jsx
│   │   │   ├── Motivation.jsx
│   │   │   ├── Settings.jsx
│   │   │   └── Login.jsx
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   ├── habitController.js
│   │   ├── weeklyController.js
│   │   └── journalController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Task.js
│   │   ├── Habit.js
│   │   ├── WeeklyTask.js
│   │   └── Journal.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── taskRoutes.js
│   │   ├── habitRoutes.js
│   │   ├── weeklyRoutes.js
│   │   └── journalRoutes.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── .gitignore
├── LICENSE
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/maya-routine.git
cd maya-routine
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your settings
# PORT=5000
# MONGODB_URI=mongodb://localhost:27017/maya-routine
# JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
# NODE_ENV=development
```

**For MongoDB:**
- **Local**: Make sure MongoDB is running on your machine
- **Atlas**: Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas) and use the connection string

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install
```

### 4. Running the Application

**Development Mode:**

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

The app will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### 5. Build for Production

**Frontend:**
```bash
cd frontend
npm run build
```

**Backend:**
```bash
cd backend
npm start
```

## Deployment

### Option 1: Vercel (Frontend) + Render (Backend)

#### Deploy Frontend to Vercel

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
cd frontend
vercel
```

3. Follow the prompts and your site will be live!

#### Deploy Backend to Render

1. Create a new Web Service on [Render](https://render.com)
2. Connect your GitHub repository
3. Configure:
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Environment Variables**: Add your `MONGODB_URI`, `JWT_SECRET`, etc.

### Option 2: Full Stack on Railway

1. Install Railway CLI:
```bash
npm i -g railway
```

2. Initialize and deploy:
```bash
railway init
railway up
```

3. Add environment variables in Railway dashboard

### Option 3: Docker

```bash
# Build and run with Docker Compose
docker-compose up -d
```

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
NODE_ENV=production
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Tasks
- `GET /api/tasks` - Get all tasks (protected)
- `POST /api/tasks` - Create task (protected)
- `PUT /api/tasks/:id` - Update task (protected)
- `DELETE /api/tasks/:id` - Delete task (protected)

### Habits
- `GET /api/habits` - Get all habits (protected)
- `POST /api/habits` - Create habit (protected)
- `PUT /api/habits/:id` - Update habit (protected)
- `DELETE /api/habits/:id` - Delete habit (protected)

### Weekly Tasks
- `GET /api/weekly` - Get weekly tasks (protected)
- `POST /api/weekly` - Create weekly task (protected)
- `PUT /api/weekly/:id` - Update weekly task (protected)
- `DELETE /api/weekly/:id` - Delete weekly task (protected)

### Journal
- `GET /api/journal` - Get all journal entries (protected)
- `GET /api/journal/:date` - Get entry by date (protected)
- `POST /api/journal` - Create/update journal entry (protected)
- `DELETE /api/journal/:id` - Delete journal entry (protected)

## Features in Detail

### Theme System
The app includes 4 beautiful themes:
- **Light**: Clean, minimal design with soft shadows
- **Dark**: Eye-friendly dark mode
- **Blue**: Calming blue tones
- **Pink**: Warm, energetic pink theme

All themes use custom TailwindCSS colors and support both neumorphic and glassmorphic effects.

### LocalStorage Fallback
The app intelligently uses localStorage as a fallback when the backend is unavailable, ensuring your data is never lost even during offline usage.

### Responsive Design
Fully responsive across all devices:
- Mobile-first approach
- Tablet optimized layouts
- Desktop wide-screen support

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance
- Fast page loads with Vite
- Optimized React rendering
- Lazy loading where appropriate
- Smooth animations with Framer Motion

## Security
- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- CORS configuration
- Input validation

## Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

## License
This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments
- Quotes powered by [ZenQuotes API](https://zenquotes.io/)
- Icons by [Lucide](https://lucide.dev/)
- Inspired by modern productivity tools

## Support
For issues and questions, please open an issue on GitHub.

## Screenshots

(Add your screenshots here once deployed)

---

Built with ❤️ by Maya for personal productivity enthusiasts
