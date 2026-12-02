# CS3302: Development of Web Services — CIE-3 Project Report
## JOYRIDE MK1: Private Group Road Trip Application
**Tagline:** Ride Together. Stay Together.  
**Student:** Varshini VK  

---

### 1. Problem Statement & Motivation
Existing navigation and mobility platforms either serve ride-hailing marketplaces (Uber, Ola) or individual turn-by-turn routing (Google Maps). When groups of friends embark on road trips by motorcycle or car, they face acute coordination challenges:
1. Being separated in traffic without real-time group awareness.
2. Relying on disconnected communication apps while driving.
3. Lack of group emergency response during breakdowns or hazards.
4. Privacy concerns where rides are exposed in public listings.

**Joyride MK1** solves this by offering a zero-marketplace, **private-by-default** road trip platform with synchronized live Leaflet maps, OSRM routing, real-time Socket.IO rider tracking, direct WebRTC voice calling, group chat, and instant SOS alerts.

---

### 2. Architectural Design

```
+------------------------------------------------------------------------+
|                      CLIENT TIER (React 18 + Vite)                     |
|  - React Router SPA     - Leaflet & OSRM Maps     - WebRTC Voice Audio |
|  - Socket.IO Client     - Responsive Motorsport UI - JWT Session Store |
+-----------------------------------+------------------------------------+
                                    | REST / WebSockets
+-----------------------------------v------------------------------------+
|                   APPLICATION SERVICE TIER (Node.js/Express)           |
|  - RESTful Controllers  - JWT Authentication Middleware                |
|  - Socket.IO Server     - WebRTC Signaling Engine (ICE / STUN)         |
|  - Helmet / CORS        - Swagger / OpenAPI Integration                |
+-----------------------------------+------------------------------------+
                                    | Mongoose ODM
+-----------------------------------v------------------------------------+
|                         DATABASE TIER (MongoDB)                        |
|  Users | Rides | RideMembers | Locations | ChatMessages | Alerts       |
+------------------------------------------------------------------------+
```

---

### 3. RESTful CRUD Verification Table

| Resource | HTTP Verb | Endpoint | Purpose | Status Code |
|---|---|---|---|---|
| User | POST | `/api/auth/register` | Register rider | 201 Created |
| User | POST | `/api/auth/login` | JWT Authentication | 200 OK |
| User | GET | `/api/auth/me` | Fetch logged-in user | 200 OK |
| User | PUT | `/api/auth/profile` | Update vehicle & preferences | 200 OK |
| Ride | POST | `/api/rides` | Create private ride | 201 Created |
| Ride | GET | `/api/rides/:id` | Read ride & authorized members | 200 OK |
| Ride | GET | `/api/rides/code/:code` | Preview ride before joining | 200 OK |
| Ride | POST | `/api/rides/:id/start`| Transition ride to Active mode | 200 OK |
| Ride | POST | `/api/rides/:id/end` | Transition ride to Completed | 200 OK |
| Member | POST | `/api/members/join` | Join room with ride code | 200 OK |
| Member | PUT | `/api/members/:rideId/ready` | Toggle member ready state | 200 OK |
| Location | POST | `/api/locations/:rideId` | Record GPS coordinates | 200 OK |
| Chat | GET/POST | `/api/chat/:rideId` | Read / Send group messages | 200 / 201 |
| Emergency | POST | `/api/emergency/:rideId` | Trigger Emergency SOS alert | 201 Created |

---

### 4. Technical Innovation & Quality Highlights
1. **True Peer-to-Peer Audio (WebRTC):** Direct audio streaming between riders with Google STUN servers and Socket.IO signaling.
2. **Interactive OSRM Maps:** Real road distance, ETA, and geoJSON polylines rendered over OpenStreetMap tiles using Leaflet.
3. **Dual GPS Modes:** Supports live browser geolocation with fallback to a clearly labeled **Demo Simulation Mode** for safe classroom demonstrations.
4. **Defense in Depth:** Helmet security headers, rate limiting, bcrypt password hashing, and strict ride membership authorization.

---

### 5. Viva Voce Preparation Guide

**Q1: How does Joyride MK1 ensure ride privacy?**  
*Answer:* Every ride generates an alphanumeric code (`JR-XXXXXX`). Endpoints verify that `req.user._id` belongs to an approved `RideMember` record. Rides never appear on a public discovery feed.

**Q2: How is real-time location sharing optimized to prevent database overload?**  
*Answer:* High-frequency GPS updates are broadcast directly through ephemeral Socket.IO rooms to connected peer browsers, while only sampled coordinates are persisted to MongoDB.

**Q3: Explain the WebRTC signaling mechanism.**  
*Answer:* Socket.IO exchanges SDP Offers, SDP Answers, and ICE candidates between riders. Once connected, media packets flow peer-to-peer without consuming backend server bandwidth.
