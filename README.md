# Roomie Board

A shared household dashboard for managing chores, grocery shopping, and fridge inventory.

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB

## Setup

1. Copy `backend/.env.example` to `backend/.env`.
2. Copy `frontend/.env.example` to `frontend/.env`.
3. Install dependencies in each project:

   ```sh
   cd backend
   npm install
   cd ../frontend
   npm install
   ```

4. Start the backend and frontend in separate terminals:

   ```sh
   cd backend
   npm start
   ```

   ```sh
   cd frontend
   npm run dev
   ```

The frontend runs at `http://localhost:5173`, and the API runs at `http://localhost:5000`.

## Fridge inventory

Fridge stock increases when a shopping-list item is marked as purchased. Household members can subtract items as they are taken; zero-stock items remain listed until removed.
