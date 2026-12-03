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

The frontend handles user interaction and sends HTTP requests to the backend. The
