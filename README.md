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

## Caching, Event-Driven Background Work & Scaling Analysis (Task 5)

### `GET /api/v1/hubs` Response-Time Evidence (`node-cache`, 60s TTL)

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | 4.34 ms | 1.78 ms |
| 2 | 2.87 ms | 2.11 ms |
| 3 | 2.47 ms | 1.36 ms |
| **Average** | **3.23 ms** | **1.75 ms** |

Cache `HIT` responses are nearly twice as fast (`1.75 ms` vs. `3.23 ms` even on localhost with 5 hub documents) because `node-cache` returns data directly from process memory without querying MongoDB, avoiding database round-trips and scaling cleanly under peak traffic.

### Event-Driven Notification Log (`EventEmitter`)

```text
[NOTIFY] start 2026-12-08T09:41:27.081Z trackingId=SP1796722887068186 destination=Surat email=customer@swiftparcel.in
[POST] [/api/v1/parcels] [201] [16 ms]
[NOTIFY] done 2026-12-08T09:41:29.092Z trackingId=SP1796722887068186 email=customer@swiftparcel.in
```

### Multi-Instance Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 instances behind a load balancer, in-process `node-cache` breaks cache consistency because each instance holds its own private RAM—when an agent updates a hub on Instance A, Instances B and C continue serving stale hubs until their 60s TTL expires. Likewise, an in-process `EventEmitter` keeps events trapped inside a single Node process, so notifications are lost if that instance restarts and cannot be distributed or retried across workers. In a stateless service design, application instances must store zero shared state or background queues in local memory: replace `node-cache` with a centralized **Redis** cache (so all 3 instances read and invalidate one shared key), and replace `EventEmitter` with an external message broker/queue such as **BullMQ (Redis)** or **RabbitMQ** so background notification workers scale independently and survive instance restarts.


