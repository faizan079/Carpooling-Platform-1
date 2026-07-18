# 🚗 Enterprise Carpooling Platform

An advanced, full-stack carpooling application built with Next.js, Python (FastAPI), and PostgreSQL. Features real-time tracking, animated UI, wallet payments, and comprehensive analytics.

## ✨ Features

### User Management
- Employee registration with organization codes
- Role-based access (Admin/Employee)
- Profile management
- Wallet system with recharge functionality

### Ride Management
- **Find Ride**: Search for rides matching your route with map visualization
- **Offer Ride**: Publish rides with your registered vehicles
- **Route Confirmation**: Interactive map route preview
- **Ride Matching**: Smart matching based on location and time
- **Trip Management**: View and manage all your trips
- **Live Trip Tracking**: Real-time GPS tracking with WebSocket
- **Ride History**: Complete trip history with details

### Vehicle Management
- Register multiple vehicles
- Update vehicle information
- Manage seat availability
- Vehicle-specific ride publishing

### Payment Management
- Multiple payment methods (Cash, Card, UPI, Wallet)
- Wallet recharge system
- Automatic fare calculation
- Payment history tracking

### Wallet Management
- View wallet balance
- Recharge wallet
- Wallet-based ride payments
- Transaction history

### Reports & Analytics
- Ride history with detailed statistics
- Travel reports and cost analysis
- Fuel consumption reports
- Vehicle-wise cost analysis
- Monthly trends visualization
- Interactive charts (Bar, Line, Pie)

### Admin Dashboard
- Organization management
- Employee management
- Vehicle oversight
- Participation rate tracking
- Organization-wide statistics

### Communication
- In-trip chat between driver and passenger
- Real-time messaging
- WebSocket-based communication

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **Framer Motion** - Advanced animations
- **Leaflet** - Interactive maps
- **Recharts** - Data visualization
- **Lucide React** - Icon library

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy 2** - SQL ORM with async support
- **SQLite** - Lightweight SQL database (file-based, no installation needed)
- **AioSQLite** - Async SQLite driver
- **Pydantic** - Data validation
- **Python-JOSE** - JWT authentication
- **Passlib** - Password hashing

## 📋 Prerequisites

- Node.js 18+ 
- Python 3.10+
- npm or yarn

## 🚀 Setup Instructions

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file (optional - defaults work for SQLite)
cp .env.example .env

# Run seed data (creates SQLite database automatically)
python seed.py

# Start backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: `http://localhost:8000`
API Documentation: `http://localhost:8000/docs`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at: `http://localhost:3000`

## 🎯 Demo Accounts

After running the seed script, use these accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@techcorp.com | admin123 |
| Driver | rahul@techcorp.com | demo123 |
| Passenger | priya@techcorp.com | demo123 |

Organization Code: `TECHCORP`

## 📱 Application Workflow

1. **Launch App**: Users open the application
2. **Authentication**: Login or register with organization code
3. **Choose Action**: 
   - Find a Ride (as passenger)
   - Offer a Ride (as driver)
4. **Route Confirmation**: View calculated route on map
5. **Book/Publish**: Complete booking or publish ride
6. **Trip Management**: View trips in "My Trips"
7. **Live Tracking**: Track trip progress in real-time
8. **Communication**: Chat with trip participants
9. **Payment**: Complete payment after trip
10. **History**: View completed rides in history

## 🏗️ Project Structure

```
carpooling-platform/
├── backend/
│   ├── app/
│   │   ├── models.py          # SQLAlchemy models
│   │   ├── schemas.py         # Pydantic schemas
│   │   ├── auth.py            # Authentication logic
│   │   ├── database.py        # Database connection
│   │   ├── config.py          # Configuration
│   │   ├── main.py            # FastAPI app
│   │   └── routes/            # API endpoints
│   │       ├── auth.py
│   │       ├── vehicles.py
│   │       ├── rides.py
│   │       ├── trips.py
│   │       ├── wallet.py
│   │       ├── admin.py
│   │       └── realtime.py
│   ├── requirements.txt
│   ├── seed.py
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx        # Landing page
│   │   │   ├── login/          # Login page
│   │   │   ├── register/       # Registration page
│   │   │   ├── dashboard/      # Main dashboard
│   │   │   ├── find-ride/      # Find rides
│   │   │   ├── offer-ride/     # Offer rides
│   │   │   ├── my-trips/       # Trip management
│   │   │   ├── track/[id]/     # Live tracking
│   │   │   ├── vehicles/       # Vehicle management
│   │   │   ├── wallet/         # Wallet & payments
│   │   │   ├── history/        # Ride history
│   │   │   ├── reports/        # Analytics dashboard
│   │   │   ├── admin/          # Admin dashboard
│   │   │   └── settings/       # User settings
│   │   ├── components/
│   │   │   ├── ui/             # UI components
│   │   │   ├── maps/           # Map components
│   │   │   └── layout/         # Layout components
│   │   ├── lib/
│   │   │   ├── api.ts          # API client
│   │   │   ├── auth.tsx        # Auth context
│   │   │   ├── types.ts        # TypeScript types
│   │   │   └── utils.ts        # Utility functions
│   │   └── globals.css         # Global styles
│   ├── package.json
│   └── tailwind.config.ts
└── README.md
```

## 🎨 UI Features

- **Glassmorphism Design**: Modern glass-effect cards
- **Gradient Backgrounds**: Beautiful animated gradients
- **Smooth Animations**: Framer Motion powered transitions
- **Responsive Layout**: Mobile-first design
- **Dark Theme**: Eye-friendly dark mode
- **Interactive Maps**: Leaflet integration for routes
- **Real-time Updates**: WebSocket for live tracking
- **Chart Visualizations**: Recharts for analytics

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- CORS protection
- SQL injection prevention (ORM)
- Input validation (Pydantic)

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PATCH /api/auth/profile` - Update profile

### Vehicles
- `GET /api/vehicles` - List user vehicles
- `POST /api/vehicles` - Create vehicle
- `PUT /api/vehicles/{id}` - Update vehicle
- `DELETE /api/vehicles/{id}` - Delete vehicle

### Rides
- `POST /api/rides/search` - Search rides
- `POST /api/rides` - Publish ride
- `GET /api/rides/my` - My rides
- `GET /api/rides/{id}` - Get ride details
- `DELETE /api/rides/{id}` - Cancel ride

### Trips
- `POST /api/trips/book` - Book a ride
- `GET /api/trips/my` - My trips
- `GET /api/trips/active` - Active trips
- `GET /api/trips/history` - Trip history
- `PATCH /api/trips/{id}/status` - Update trip status
- `POST /api/trips/{id}/cancel` - Cancel trip

### Wallet
- `GET /api/wallet/balance` - Get wallet balance
- `POST /api/wallet/recharge` - Recharge wallet
- `POST /api/wallet/pay` - Process payment

### Admin
- `GET /api/admin/stats` - Admin statistics
- `GET /api/admin/employees` - List employees
- `GET /api/reports/summary` - Report summary

### Real-time
- `GET /api/chat/{trip_id}` - Get chat history
- `POST /api/chat/{trip_id}` - Send message
- `WS /api/ws/tracking/{trip_id}` - Live tracking WebSocket
- `WS /api/ws/chat/{trip_id}` - Chat WebSocket

## 🧪 Testing

```bash
# Backend tests (if added)
cd backend
pytest

# Frontend tests (if added)
cd frontend
npm test
```

## 📝 Environment Variables

### Backend (.env)
```
DATABASE_URL=sqlite+aiosqlite:///./carpool_platform.db
SECRET_KEY=your-secret-key
ACCESS_TOKEN_EXPIRE_MINUTES=1440
CORS_ORIGINS=http://localhost:3000
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

## 🚀 Deployment

### Backend (Production)
```bash
# Use Gunicorn with Uvicorn workers
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Frontend (Production)
```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Team

Built for enterprise carpooling solutions.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- FastAPI for the elegant Python web framework
- Leaflet for the mapping library
- Framer Motion for smooth animations
