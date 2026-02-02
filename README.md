# Restaurant POS System

A modern, full-stack Restaurant POS system built with React, Node.js, Express, and PostgreSQL.

## Features
- **Authentication**: JWT-based login for Admin and Staff.
- **Menu Management**: Admin dashboard to manage Categories and Products.
- **POS Interface**: Order taking interface for staff with category filtering and cart management.
- **Order System**: Backend tracking of orders and status.
- **Reports**: Sales reports and transaction history.
- **Responsive Design**: Built with Tailwind CSS.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Axios, React Router, Lucide Icons.
- **Backend**: Node.js, Express, Sequelize (ORM), PostgreSQL.

## Prerequisites
- Node.js (v16+)
- PostgreSQL Database

## Setup Instructions

### 1. Database Setup
Ensure PostgreSQL is running and create a database named `restaurant_pos`.
Update `server/.env` with your credentials if different from default:
```env
DB_NAME=restaurant_pos
DB_USER=postgres
DB_PASSWORD=password
DB_HOST=localhost
```

### 2. Backend Setup
```bash
cd server
npm install
npm run dev
```
The server will start on `http://localhost:5000` and sync the database models automatically.

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The frontend will start on key `http://localhost:5173`.

## Default Credentials
Register an admin user via the API (using Postman/Curl) or insert manually into DB to start accessing the Admin Dashboard.
*Note: The first registration should probably be unprotected or seeded.*

## Project Structure
- `client/`: React Frontend
- `server/`: Node.js Backend

## License
MIT
