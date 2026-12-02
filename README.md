# 🏎️ JOYRIDE MK1
### Complete Full-Stack Private Group Road Trip Application
**Tagline:** *Ride Together. Stay Together.*  
**Course Project:** CS3302: Development of Web Services (CIE-3)

---

## 📌 Features
- **Private Group Rides:** Every road trip is private by default. Access controlled via unique ride codes (`JR-XXXXXX`) or invitation links.
- **Interactive Leaflet & OSRM Maps:** Genuine OpenStreetMap tiles, driving routes, distance & ETA calculation, and custom rider pins.
- **Real-Time GPS Tracking & Follow-Along:** Watch rider positions move along the route in real-time with an optional Demo Simulation Mode.
- **WebRTC Direct Voice Calling:** 1-to-1 peer-to-peer voice lines with Google STUN signaling.
- **Private Group Chat:** Dedicated Socket.IO group messaging persisted in MongoDB.
- **Roadside Statuses & SOS Emergency:** Broadcast rider statuses (On Route, Fuel Stop, Hazard Ahead) and one-tap SOS emergency alerts.
- **Personal Ride Passport & History:** Completed rides automatically saved to personal history logs with milestone badges.
- **CIE-3 Ready:** Built-in Swagger/OpenAPI documentation and Postman test collections.

---

## 🛠️ Technology Stack
- **Frontend:** React 18, Vite, React Router 6, Leaflet, Socket.IO Client, Axios
- **Backend:** Node.js, Express, MongoDB (Mongoose), Socket.IO, WebRTC Signaling
- **Security:** JWT, bcryptjs, Helmet, CORS, Rate Limiting
- **DevOps:** Docker, Docker Compose, Nginx

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18+)
- MongoDB running locally on `localhost:27017` (or MongoDB Atlas URI)

### 2. Backend Setup
```bash
cd server
npm install
npm run dev
```
Backend runs on: `http://localhost:5000`  
Interactive Swagger Docs: `http://localhost:5000/api/docs`

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Frontend runs on: `http://localhost:5173`

---

## 🐳 Docker Deployment
```bash
docker-compose up --build
```
