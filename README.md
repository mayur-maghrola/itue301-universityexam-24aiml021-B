# SwiftParcel — Regional Courier Platform

Full-stack MERN platform for parcel booking, live status tracking, and regional hub management.

## Project Structure

```text
itue301-universityexam-24aiml021-B/
└── SwiftParcel/
    ├── frontend/   # React + Vite frontend
    └── backend/    # Express + MongoDB (Mongoose) REST API (/api/v1)
```

## MongoDB Database

- Database: `AWDF-PracticalExam`
- Collections: `Customer`, `Hub`, `Parcel`

## Running Locally

1. **Backend (`SwiftParcel/backend/`)**
   ```bash
   cd SwiftParcel/backend
   npm install
   npm run seed
   npm run dev
   ```
2. **Frontend (`SwiftParcel/frontend/`)**
   ```bash
   cd SwiftParcel/frontend
   npm install
   npm run dev
   ```
