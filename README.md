# User Management Service

Microservice for managing user accounts and authentication.

## Overview

The User Management Service is a secure, scalable microservice built to handle user-related operations including:
- User registration and authentication
- Profile management
- Role-based access control
- Account verification

## Features

- Secure authentication system
- User profile management
- Password reset functionality
- Email verification
- Role-based permissions
- User activity logging

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/user-mgmt-service.git

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Start the service
npm start
```

## API Documentation

The service exposes RESTful endpoints for user management. For detailed API documentation, visit `/api-docs` after starting the service.

## Configuration

Key configurations can be adjusted through environment variables:
- `PORT`: Server port (default: 3000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `SMTP_CONFIG`: Email service configuration