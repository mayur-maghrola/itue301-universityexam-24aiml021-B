# SwiftParcel — Regional Courier Platform

Full-stack MERN platform for parcel booking, live status tracking, and regional hub management.

## Project Structure

- `SwiftParcel/` — React + Vite frontend
- `backend/` — Express + MongoDB (Mongoose) REST API (`/api/v1`)

## MongoDB Database

- Database: `AWDF-PracticalExam`
- Collections: `Customer`, `Hub`, `Parcel`

## Running Locally

1. **Backend (`backend/`)**
   ```bash
   cd backend
   npm install
   npm run seed
   npm run dev
   ```
2. **Frontend (`SwiftParcel/`)**
   ```bash
   cd SwiftParcel
   npm install
   npm run dev
   ```
