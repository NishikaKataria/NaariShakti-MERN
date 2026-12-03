# NaariShakti – Women Empowerment and Inclusion System

A full-stack web application developed using the MERN stack to support women's empowerment through skill development, career guidance, mentorship and safety support.

Developed as a Semester 3 Web Development Capstone Project at K.R. Mangalam University.

## Project Overview

NaariShakti provides a centralized platform where women can manage their skills, identify skill gaps, receive personalized course recommendations, connect with mentors and report safety-related concerns.

The platform supports three user roles: Mentee, Mentor and Admin.

## Key Features

- User Registration and Login
- Role-Based Access Control
- Personal Skill Inventory with CRUD Operations
- Skill Gap Assessment
- Personalized Course Recommendations
- Mentor Discovery and Mentorship Requests
- Confidential Safety Reporting
- Anonymous Safety Reporting
- Emergency Helpline Information
- User Profile Management
- Administrative Dashboard

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, TypeScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| API Communication | REST API, Axios |
| Authentication | JWT |
| Password Hashing | bcryptjs |
| Build Tool | Vite |
| Version Control | Git and GitHub |
| Development Environment | Visual Studio Code |

## System Architecture

```text
User
  |
  v
React Frontend
  |
  v
Axios / REST API
  |
  v
Node.js + Express.js
  |
  v
Mongoose
  |
  v
MongoDB Atlas
```

The frontend handles user interaction and sends HTTP requests to the backend. The backend processes requests, validates user access and performs database operations using Mongoose. Responses are returned in JSON format, allowing the frontend to update dynamically.

## User Roles

### Mentee

- Manage personal skills
- Perform skill gap assessments
- Receive course recommendations
- Request mentorship
- Submit safety reports
- Manage personal profile

### Mentor

- View incoming mentorship requests
- Accept or decline mentorship requests
- Manage mentorship activities

### Admin

- Monitor platform statistics
- Manage mentor verification
- Review confidential safety reports
- Update incident status
- Monitor user engagement and assessments

## Database Models

The application uses 11 Mongoose models:

| Model | Purpose |
|---|---|
| User | User information and authentication |
| Skill | Available skill catalogue |
| UserSkill | Individual user skills |
| Assessment | Skill gap assessment records |
| Course | Available learning courses |
| Recommendation | Personalized course recommendations |
| Mentor | Mentor profiles |
| MentorshipRequest | Mentorship request management |
| SafetyReport | Confidential safety reports |
| AnonymousReport | Anonymous safety reports |
| Counter | Sequential numeric ID generation |

## CRUD Operations

The Skill Inventory module demonstrates all four CRUD operations.

| Operation | HTTP Method | Functionality |
|---|---|---|
| Create | POST | Add a new skill |
| Read | GET | View existing skills |
| Update | PUT | Update skill proficiency |
| Delete | DELETE | Remove a skill |

## Project Structure

```text
NaariShakti-MERN/
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   ├── seed.js
│   ├── seedCourses.js
│   ├── seedAdmin.js
│   ├── seedMentors.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   └── types/
│   ├── vite.config.ts
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/NishikaKataria/NaariShakti-MERN.git
cd NaariShakti-MERN
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
ADMIN_PASSWORD=your_admin_password
MENTOR_PASSWORD=your_mentor_password
```

For a new database, initialize the sample data:

```bash
node seed.js
node seedCourses.js
node seedAdmin.js
node seedMentors.js
```

Start the backend server:

```bash
node server.js
```

Backend URL:

```text
http://127.0.0.1:5000
```

### 3. Frontend Setup

Open a new terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_BASE_URL=http://127.0.0.1:5000
```

Start the frontend:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

## Authentication and Security

- JWT-based authentication
- Password hashing using bcrypt
- Protected frontend routes
- Backend role-based authorization
- Environment variables for sensitive configuration
- Request validation and error handling

This project is intended for academic demonstration. Demo credentials must be replaced and security configurations reviewed before production deployment.

## Sustainable Development Goals

The project aligns with the following United Nations Sustainable Development Goals:

- **SDG 4:** Quality Education
- **SDG 5:** Gender Equality
- **SDG 8:** Decent Work and Economic Growth

## Future Enhancements

- Backend integration for the Government Scheme Finder
- AI-powered skill extraction
- Multilingual support
- Real-time communication between mentors and mentees
- Mobile application development
- Enhanced production security and deployment

## Academic Information

- **University:** K.R. Mangalam University
- **Programme:** B.Tech CSE – Data Science
- **Semester:** 3
- **Subject:** Web Development
- **Project Type:** Full-Stack Capstone Project
- **Team Size:** 5 Members

## Acknowledgements

This MERN implementation builds upon the earlier Women Empowerment and Inclusion System project, adapting its frontend and functionality to a Node.js, Express.js and MongoDB backend.

Original project reference: [Women Empowerment](https://github.com/ravindernainawat/Women-Empowerment)

---

**NaariShakti – Empowering Women Through Technology, Education and Opportunity.**
