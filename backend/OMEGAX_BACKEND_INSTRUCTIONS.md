# OmegaX Backend Implementation Guide

---

## 1. TECH STACK RECOMMENDATIONS

### Backend Framework
- **Option A (Recommended for Speed)**: Node.js + Express.js
  - Fast development
  - JavaScript everywhere (frontend & backend)
  - Large ecosystem
  - Easy deployment on Vercel/Railway

- **Option B (For Scale)**: Python + FastAPI
  - Clean, modern async framework
  - Great for data processing
  - Strong ML/analytics support
  - Better for complex business logic

### Database
- **Primary**: PostgreSQL (relational data)
  - User accounts, mentor profiles, payments, tasks
  - ACID compliance for transactions
  - Full-text search capability
  
- **Cache**: Redis
  - Session management
  - Mentor availability (real-time)
  - Rate limiting
  - Task submission cache

- **File Storage**: AWS S3 or Google Cloud Storage
  - Resume/portfolio uploads
  - Task submission attachments
  - Profile pictures

### Other Services
- **Authentication**: JWT tokens + OAuth2 (Google)
- **Payment Gateway**: Razorpay (India-friendly)
- **Video Calling**: Whereby.com or Daily.co
- **Email/SMS**: SendGrid or Twilio
- **Job Queue**: Bull (Node.js) or Celery (Python)
- **Analytics**: Mixpanel or Amplitude

### Deployment
- **Backend**: Railway, Render, or AWS EC2
- **Database**: AWS RDS or Managed PostgreSQL
- **Cache**: Redis Cloud or AWS ElastiCache
- **CDN**: Cloudflare

---

## 2. DATABASE SCHEMA

### Table: users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone VARCHAR(20),
  role ENUM('student', 'mentor', 'admin') NOT NULL,
  profile_picture_url TEXT,
  bio TEXT,
  location VARCHAR(100),
  is_verified BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Table: student_profiles
```sql
CREATE TABLE student_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  class INT CHECK (class >= 8 AND class <= 12),
  school_name VARCHAR(255),
  interests TEXT[], -- ['coding', 'design', 'business']
  career_clarity_score INT DEFAULT 0 CHECK (career_clarity_score >= 0 AND career_clarity_score <= 100),
  current_level ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'beginner',
  mentor_id UUID REFERENCES users(id),
  discovery_week_completed BOOLEAN DEFAULT false,
  discovery_week_completion_date TIMESTAMP,
  subscription_plan ENUM('free', 'growth', 'accelerate') DEFAULT 'free',
  subscription_start_date TIMESTAMP,
  subscription_end_date TIMESTAMP,
  parent_email VARCHAR(255),
  parent_phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Table: mentor_profiles
```sql
CREATE TABLE mentor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  expertise_areas TEXT[] NOT NULL, -- ['Tech', 'Design', 'Entrepreneurship']
  bio TEXT,
  years_experience INT,
  company VARCHAR(255),
  designation VARCHAR(100),
  availability_hours INT, -- hours per week
  hourly_rate INT DEFAULT 0,
  max_students INT DEFAULT 10,
  current_students_count INT DEFAULT 0,
  rating DECIMAL(3, 2) DEFAULT 0.0,
  total_sessions INT DEFAULT 0,
  is_verified BOOLEAN DEFAULT false,
  verification_documents_url TEXT,
  training_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Table: tasks
```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  difficulty ENUM('beginner', 'intermediate', 'advanced') NOT NULL,
  category VARCHAR(100), -- 'career-exploration', 'skill-building', 'portfolio'
  assigned_to UUID REFERENCES users(id) ON DELETE CASCADE,
  mentor_id UUID REFERENCES users(id),
  due_date TIMESTAMP,
  status ENUM('assigned', 'submitted', 'under_review', 'completed', 'failed') DEFAULT 'assigned',
  submission_url TEXT,
  submission_date TIMESTAMP,
  mentor_feedback TEXT,
  feedback_date TIMESTAMP,
  score INT CHECK (score >= 0 AND score <= 100),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Table: sessions
```sql
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  mentor_id UUID REFERENCES users(id) ON DELETE CASCADE,
  session_type ENUM('1:1', 'group') NOT NULL,
  scheduled_at TIMESTAMP NOT NULL,
  duration_minutes INT DEFAULT 30,
  meeting_url TEXT, -- Whereby/Daily video link
  status ENUM('scheduled', 'completed', 'cancelled', 'no_show') DEFAULT 'scheduled',
  notes TEXT,
  recording_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Table: payments
```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount INT NOT NULL, -- in paise (₹100 = 10000 paise)
  currency VARCHAR(3) DEFAULT 'INR',
  payment_method VARCHAR(50), -- 'razorpay', 'upi', 'card'
  payment_gateway_id VARCHAR(255) UNIQUE,
  status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  plan_type VARCHAR(50), -- 'growth', 'accelerate'
  subscription_months INT DEFAULT 1,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Table: feedback
```sql
CREATE TABLE feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  to_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  session_id UUID REFERENCES sessions(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Table: notifications
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type ENUM('task_assigned', 'session_reminder', 'feedback_received', 'payment_reminder') NOT NULL,
  title VARCHAR(255),
  message TEXT,
  is_read BOOLEAN DEFAULT false,
  action_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Indexes (for Performance)
```sql
CREATE INDEX idx_student_profiles_mentor_id ON student_profiles(mentor_id);
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX idx_tasks_mentor_id ON tasks(mentor_id);
CREATE INDEX idx_sessions_student_id ON sessions(student_id);
CREATE INDEX idx_sessions_mentor_id ON sessions(mentor_id);
CREATE INDEX idx_sessions_scheduled_at ON sessions(scheduled_at);
CREATE INDEX idx_payments_student_id ON payments(student_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
```

---

## 3. API ENDPOINTS

### Authentication Endpoints

**POST /auth/register**
```
Request Body:
{
  "email": "student@example.com",
  "password": "secure_password",
  "first_name": "Rahul",
  "last_name": "Kumar",
  "phone": "+91-XXXXXXXXXX",
  "role": "student"
}

Response:
{
  "success": true,
  "user_id": "uuid",
  "email": "student@example.com",
  "message": "Registration successful. Verify your email."
}
```

**POST /auth/login**
```
Request Body:
{
  "email": "student@example.com",
  "password": "secure_password"
}

Response:
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "uuid",
    "email": "student@example.com",
    "role": "student",
    "name": "Rahul Kumar"
  },
  "expires_in": 86400
}
```

**POST /auth/google**
```
Request Body:
{
  "id_token": "google_oauth_token"
}

Response: Same as login
```

**POST /auth/logout**
```
Response:
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### Student Endpoints

**POST /students/discovery-week**
Start the free discovery week
```
Response:
{
  "success": true,
  "student_id": "uuid",
  "discovery_week_id": "uuid",
  "message": "Welcome to discovery week! Join your first group session tomorrow.",
  "first_group_session": "2024-01-15T10:00:00Z"
}
```

**GET /students/profile**
Get student profile
```
Response:
{
  "user": { ... },
  "profile": {
    "class": 11,
    "school_name": "Delhi Public School",
    "interests": ["coding", "design"],
    "career_clarity_score": 65,
    "mentor": {
      "id": "uuid",
      "name": "John Doe",
      "designation": "Software Engineer",
      "expertise_areas": ["Tech", "Coding"]
    },
    "subscription_plan": "growth"
  }
}
```

**PUT /students/profile**
Update student profile
```
Request Body:
{
  "class": 12,
  "interests": ["coding", "entrepreneurship"],
  "parent_email": "parent@example.com"
}

Response: Updated profile object
```

**GET /students/tasks**
List all assigned tasks
```
Query Parameters: ?status=assigned&page=1&limit=10

Response:
{
  "data": [
    {
      "id": "uuid",
      "title": "Interview 2 people in tech",
      "description": "...",
      "difficulty": "beginner",
      "due_date": "2024-01-20T23:59:59Z",
      "status": "assigned"
    }
  ],
  "pagination": {
    "current_page": 1,
    "total_pages": 3,
    "total_items": 25
  }
}
```

**POST /students/tasks/{taskId}/submit**
Submit task
```
Request Body:
{
  "submission_url": "https://docs.google.com/document/...",
  "notes": "I interviewed a software engineer and a product manager"
}

Response:
{
  "success": true,
  "task_id": "uuid",
  "status": "submitted",
  "message": "Task submitted! Your mentor will review within 48 hours."
}
```

**GET /students/progress**
Get progress dashboard
```
Response:
{
  "career_clarity_score": 65,
  "tasks_completed": 8,
  "tasks_total": 12,
  "sessions_attended": 4,
  "skills_learned": ["Communication", "Problem Solving", "Time Management"],
  "mentor_feedback_avg": 4.2,
  "growth_trajectory": "improving"
}
```

---

### Mentor Endpoints

**POST /mentors/profile**
Create/update mentor profile
```
Request Body:
{
  "expertise_areas": ["Tech", "Coding"],
  "company": "Google",
  "designation": "Senior Engineer",
  "years_experience": 5,
  "bio": "Passionate about guiding students...",
  "availability_hours": 5
}

Response: Created mentor profile object
```

**GET /mentors/students**
Get list of assigned students
```
Response:
{
  "data": [
    {
      "id": "uuid",
      "name": "Rahul Kumar",
      "class": 11,
      "current_level": "intermediate",
      "progress": {
        "career_clarity": 65,
        "completion_rate": 0.67
      },
      "last_session": "2024-01-12T14:30:00Z"
    }
  ]
}
```

**GET /mentors/students/{studentId}/overview**
Get detailed view of a student
```
Response:
{
  "student": { ... },
  "tasks": [ ... ],
  "sessions": [ ... ],
  "feedback_given": 3,
  "average_rating": 4.5
}
```

**POST /mentors/tasks/{studentId}/assign**
Assign task to student
```
Request Body:
{
  "title": "Build a simple portfolio website",
  "description": "Create a single-page portfolio...",
  "difficulty": "intermediate",
  "due_date": "2024-01-25T23:59:59Z"
}

Response: Created task object
```

**POST /mentors/tasks/{taskId}/feedback**
Give feedback on task submission
```
Request Body:
{
  "feedback": "Great work on the interviews! Next time, try to dive deeper into the challenges they faced.",
  "score": 85
}

Response:
{
  "success": true,
  "message": "Feedback provided. Student notified."
}
```

---

### Session/Booking Endpoints

**GET /sessions/mentor-availability**
Get mentor's available slots
```
Query Parameters: ?mentor_id=uuid&week=2024-01-15

Response:
{
  "mentor": { ... },
  "available_slots": [
    {
      "date": "2024-01-15",
      "time": "10:00",
      "duration": 30
    },
    {
      "date": "2024-01-15",
      "time": "14:00",
      "duration": 30
    }
  ]
}
```

**POST /sessions/book**
Book a session
```
Request Body:
{
  "mentor_id": "uuid",
  "scheduled_at": "2024-01-15T10:00:00Z",
  "session_type": "1:1",
  "notes": "Want to discuss college applications"
}

Response:
{
  "success": true,
  "session_id": "uuid",
  "meeting_url": "https://whereby.com/...",
  "message": "Session booked! Check your email for confirmation."
}
```

**PUT /sessions/{sessionId}/reschedule**
Reschedule session
```
Request Body:
{
  "scheduled_at": "2024-01-16T14:00:00Z"
}

Response: Updated session object
```

**POST /sessions/{sessionId}/cancel**
Cancel session
```
Request Body:
{
  "reason": "Can't make it due to other commitment"
}

Response:
{
  "success": true,
  "message": "Session cancelled. Mentor notified."
}
```

**GET /sessions/{sessionId}/details**
Get session details with video link
```
Response:
{
  "id": "uuid",
  "student": { ... },
  "mentor": { ... },
  "scheduled_at": "2024-01-15T10:00:00Z",
  "meeting_url": "https://whereby.com/...",
  "duration": 30,
  "status": "scheduled"
}
```

---

### Payment Endpoints

**GET /payments/plans**
Get pricing plans
```
Response:
{
  "plans": [
    {
      "id": "discovery",
      "name": "Discovery",
      "price": 0,
      "duration_days": 7,
      "features": [...]
    },
    {
      "id": "growth",
      "name": "Growth",
      "price": 2999,
      "duration_days": 30,
      "features": [...]
    },
    {
      "id": "accelerate",
      "name": "Accelerate",
      "price": 4999,
      "duration_days": 30,
      "features": [...]
    }
  ]
}
```

**POST /payments/create-order**
Create a payment order
```
Request Body:
{
  "plan_id": "growth",
  "months": 1
}

Response:
{
  "order_id": "razorpay_order_id",
  "amount": 2999,
  "currency": "INR",
  "key": "razorpay_public_key"
}
```

**POST /payments/verify**
Verify payment after Razorpay redirect
```
Request Body:
{
  "razorpay_order_id": "order_123",
  "razorpay_payment_id": "pay_456",
  "razorpay_signature": "sig_789"
}

Response:
{
  "success": true,
  "payment_id": "uuid",
  "subscription_end_date": "2024-02-15T23:59:59Z",
  "message": "Payment successful! Subscription activated."
}
```

**GET /payments/history**
Get payment history
```
Response:
{
  "data": [
    {
      "id": "uuid",
      "amount": 2999,
      "plan": "growth",
      "status": "completed",
      "date": "2024-01-01T10:00:00Z",
      "subscription_end": "2024-02-01T23:59:59Z"
    }
  ]
}
```

---

### Admin Endpoints

**GET /admin/dashboard**
Get admin dashboard metrics
```
Response:
{
  "total_students": 150,
  "active_students": 120,
  "total_mentors": 25,
  "total_revenue": 450000,
  "revenue_this_month": 65000,
  "avg_student_rating": 4.3,
  "pending_mentor_approvals": 3
}
```

**GET /admin/students**
List all students (paginated)
```
Query Parameters: ?status=active&page=1&limit=50&sort=created_at

Response:
{
  "data": [ ... ],
  "pagination": { ... }
}
```

**GET /admin/mentors**
List all mentors with verification status
```
Response:
{
  "data": [
    {
      "id": "uuid",
      "name": "John Doe",
      "expertise": ["Tech"],
      "is_verified": false,
      "pending_since": "2024-01-10T10:00:00Z",
      "rating": 4.5,
      "actions": ["approve", "reject", "request_docs"]
    }
  ]
}
```

**POST /admin/mentors/{mentorId}/verify**
Approve mentor
```
Response:
{
  "success": true,
  "message": "Mentor verified. Notification sent."
}
```

**GET /admin/payments**
Get payment analytics
```
Query Parameters: ?date_from=2024-01-01&date_to=2024-01-31

Response:
{
  "total_revenue": 150000,
  "transactions": 50,
  "success_rate": 0.98,
  "top_plans": [
    { "plan": "growth", "count": 30, "revenue": 90000 }
  ]
}
```

---

## 4. AUTHENTICATION FLOW

### JWT Implementation
```javascript
// Node.js example with jsonwebtoken

const jwt = require('jsonwebtoken');

// Generate token on login
function generateToken(user) {
  return jwt.sign(
    { user_id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
}

// Verify token middleware
function verifyToken(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Role-based access control
function authorize(roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    next();
  };
}
```

### OAuth2 (Google)
```javascript
// Use passport.js for simplified OAuth

const GoogleStrategy = require('passport-google-oauth20').Strategy;

passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ email: profile.emails[0].value });
      
      if (!user) {
        user = await User.create({
          email: profile.emails[0].value,
          first_name: profile.name.givenName,
          last_name: profile.name.familyName,
          profile_picture_url: profile.photos[0].value,
          is_verified: true
        });
      }
      
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }
));
```

---

## 5. KEY FEATURES IMPLEMENTATION

### Mentor Matching Algorithm
```javascript
async function matchMentorToStudent(studentId) {
  const student = await StudentProfile.findById(studentId);
  
  // Find mentors with matching expertise and available slots
  const availableMentors = await Mentor.find({
    expertise_areas: { $in: student.interests },
    current_students_count: { $lt: Mentor.max_students },
    is_verified: true,
    is_active: true
  });
  
  // Score mentors based on:
  // 1. Expertise match (higher = better)
  // 2. Student load (lower load = higher priority)
  // 3. Rating (higher = better)
  // 4. Availability (more hours = better)
  
  const scoredMentors = availableMentors.map(mentor => ({
    mentor,
    score: calculateScore(mentor, student)
  })).sort((a, b) => b.score - a.score);
  
  // Assign top mentor
  const bestMentor = scoredMentors[0].mentor;
  await StudentProfile.updateOne(
    { id: studentId },
    { mentor_id: bestMentor.user_id }
  );
  
  // Notify both parties
  await sendNotification(studentId, `Matched with ${bestMentor.name}!`);
  await sendNotification(bestMentor.user_id, `New student: ${student.name}`);
}
```

### Task Recommendation Engine
```javascript
async function getRecommendedTasks(studentId) {
  const student = await StudentProfile.findById(studentId);
  
  // Based on student level and interests
  const tasks = await Task.find({
    difficulty: student.current_level,
    category: { $in: student.interests }
  }).limit(5);
  
  // Prioritize tasks the mentor thinks are relevant
  const mentorRecommendations = await Task.find({
    mentor_id: student.mentor_id,
    difficulty: student.current_level
  }).sort({ created_at: -1 }).limit(3);
  
  return [...mentorRecommendations, ...tasks];
}
```

### Notification System
```javascript
async function sendNotification(userId, type, data) {
  // Save to database
  await Notification.create({
    user_id: userId,
    type,
    title: data.title,
    message: data.message,
    action_url: data.action_url
  });
  
  // Send email
  if (type === 'payment_reminder' || type === 'session_reminder') {
    await sendEmail(user.email, data.subject, data.html);
  }
  
  // Send SMS for critical notifications
  if (type === 'session_reminder') {
    await sendSMS(user.phone, `Reminder: You have a session at ${data.time}`);
  }
  
  // Push notification (if app installed)
  await sendPushNotification(userId, data.title, data.message);
}
```

### Video Session Integration
```javascript
async function createVideoSession(sessionId) {
  const session = await Session.findById(sessionId);
  
  // Create room using Whereby API
  const room = await whereby.createRoom({
    roomId: `omegax-${sessionId}`,
    maxParticipants: 2,
    duration: session.duration_minutes,
    endDate: session.scheduled_at.addMinutes(session.duration_minutes)
  });
  
  // Update session with meeting URL
  await Session.updateOne(
    { id: sessionId },
    { meeting_url: room.url }
  );
  
  // Send meeting link to both participants
  await sendEmail(student.email, `Your session link`, room.url);
  await sendEmail(mentor.email, `Your session link`, room.url);
}
```

---

## 6. ENVIRONMENT VARIABLES (.env)

```
# Server Config
NODE_ENV=production
PORT=3000
BASE_URL=https://api.omegax.com

# Database
DATABASE_URL=postgresql://user:password@host:5432/omegax_db
REDIS_URL=redis://localhost:6379

# JWT & Auth
JWT_SECRET=your_super_secret_key_here
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Razorpay
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret

# External Services
WHEREBY_API_KEY=your_whereby_key
SENDGRID_API_KEY=your_sendgrid_key
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
AWS_S3_BUCKET=omegax-storage
AWS_S3_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret

# Email Config
FROM_EMAIL=noreply@omegax.com
ADMIN_EMAIL=admin@omegax.com

# Analytics
MIXPANEL_TOKEN=your_mixpanel_token
```

---

## 7. ERROR HANDLING & STATUS CODES

### Standard Response Format
```javascript
// Success
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}

// Error
{
  "success": false,
  "error": {
    "code": "INVALID_EMAIL",
    "message": "Email format is invalid",
    "details": "..."
  }
}
```

### Common Status Codes
- `200` - OK (successful GET)
- `201` - Created (successful POST creating resource)
- `204` - No Content (successful DELETE)
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate email, etc)
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

---

## 8. RATE LIMITING & SECURITY

```javascript
// Rate limiting middleware
const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later'
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Strict limit for auth endpoints
  skipSuccessfulRequests: true
});

app.use('/api/', apiLimiter);
app.use('/auth/', authLimiter);
```

### Security Headers
```javascript
const helmet = require('helmet');

app.use(helmet());
app.use(cors({
  origin: ['https://omegax.com', 'https://app.omegax.com'],
  credentials: true
}));
```

---

## 9. DEPLOYMENT CHECKLIST

- [ ] All environment variables configured
- [ ] Database migrations applied
- [ ] Redis configured and running
- [ ] S3/GCS bucket created
- [ ] Razorpay API keys set up
- [ ] Email service configured
- [ ] Video calling provider set up
- [ ] SSL/TLS certificate installed
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] Error logging configured (Sentry/LogRocket)
- [ ] Backup strategy implemented
- [ ] Database indexes created
- [ ] CI/CD pipeline configured
- [ ] Load balancer configured (if needed)

---

## 10. MONITORING & ANALYTICS

### Key Metrics to Track
- **User Growth**: New students, new mentors per week
- **Engagement**: Login frequency, tasks completed, session attendance
- **Revenue**: MRR, subscription churn, payment success rate
- **Satisfaction**: Average rating, feedback sentiment
- **Performance**: API response time, error rate, uptime

### Logging
```javascript
// Use winston or pino for structured logging
const logger = require('./logger');

logger.info('Student registered', { user_id: userId, email });
logger.error('Payment failed', { student_id, error: err.message });
logger.warn('High API latency', { endpoint: '/sessions/book', duration: 2500 });
```

---

## QUICK START (Node.js + Express)

```bash
# 1. Create project
mkdir omegax-backend
cd omegax-backend
npm init -y

# 2. Install dependencies
npm install express pg redis jsonwebtoken dotenv cors helmet express-rate-limit

# 3. Create basic structure
mkdir -p routes models middleware controllers

# 4. Create .env file with config above

# 5. Create index.js
cat > index.js << 'EOF'
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Routes
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Start server
app.listen(process.env.PORT || 3000, () => {
  console.log(`Server running on port ${process.env.PORT || 3000}`);
});
EOF

# 6. Run
npm start
```

---

**Last Updated:** January 2025
**Status:** Ready for Development
**Next Steps:** 
1. Set up database
2. Create authentication system
3. Build student onboarding flow
4. Implement mentor matching
5. Create payment integration
