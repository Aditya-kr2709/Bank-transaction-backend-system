# 💳 Bank Transaction Backend System

A secure REST API built with Node.js, Express.js, and MongoDB for managing bank accounts and transactions.

## Features

- User Authentication (JWT)
- Register/Login
- Deposit Money
- Withdraw Money
- Transfer Money
- Transaction History
- Email Verification
- Password Reset

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Nodemailer
- bcrypt

## Installation

```bash
git clone https://github.com/Aditya-kr2709/Bank-transaction-backend-system.git

cd Bank-transaction-backend-system

npm install

npm start
```

## Environment Variables

Create a `.env` file.

```
PORT=
MONGO_URI=
JWT_SECRET=
EMAIL=
PASSWORD=
```

## API Endpoints

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | /register | Register User |
| POST | /login | Login |
| GET | /profile | User Profile |
| POST | /deposit | Deposit |
| POST | /withdraw | Withdraw |

## Folder Structure

```
src/
    config/
    controllers/
    middleware/
    model/
    routes/
```

## Future Improvements

- Docker Support
- Unit Testing
- Swagger Documentation
- CI/CD Pipeline

## Author

Aditya Kumar
