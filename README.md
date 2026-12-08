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

## REST API & Richardson Maturity Model (Task 3)

**Richardson Maturity Model Level:** **Level 2 (HTTP Verbs & Status Codes)**

The SwiftParcel API exposes distinct resource URIs (`/api/v1/auth/*`, `/api/v1/hubs/:id`, `/api/v1/parcels/:id/cancel`) paired with appropriate HTTP verbs (`GET`, `POST`, `PATCH`) and accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include HATEOAS hypermedia control links in responses, which keeps it at Level 2 rather than Level 3.

