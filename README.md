# 🏨 Grand Vista Hotel Reservation System

A full-featured Hotel Reservation System built with **pure Java** (no frameworks) as the backend and a modern HTML/CSS/JS frontend. Runs anywhere Java 11+ is installed.

![Java](https://img.shields.io/badge/Java-11%2B-orange?logo=java)
![No Frameworks](https://img.shields.io/badge/Dependencies-Zero-green)
![Frontend](https://img.shields.io/badge/Frontend-HTML%2FCSS%2FJS-blue)

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔍 **Room Search** | Filter by type, dates, guest count |
| 🛎 **Room Categories** | Standard, Deluxe, Suite with pricing |
| 📅 **Booking System** | Create reservations with OOP model |
| 💳 **Payment Simulation** | Credit/Debit/UPI/Net Banking/Cash |
| ❌ **Cancellation** | Cancel with automatic refund |
| 📋 **Booking Lookup** | Find bookings by email |
| 🗄 **File Persistence** | Bookings saved to binary `.dat` files |
| 📊 **Admin Dashboard** | Stats, all bookings, room status |
| 🌐 **REST API** | Clean JSON endpoints |

---

## 🏗 Project Structure

```
hotel-reservation/
├── src/main/java/com/hotel/
│   ├── HotelServer.java          # Main server entry point
│   ├── model/
│   │   ├── Room.java             # Room entity (OOP)
│   │   ├── Booking.java          # Booking entity (OOP)
│   │   └── Payment.java          # Payment entity (OOP)
│   ├── service/
│   │   ├── RoomService.java      # Room business logic
│   │   ├── BookingService.java   # Booking business logic
│   │   └── PaymentService.java   # Payment simulation
│   ├── controller/
│   │   ├── ApiHandler.java       # REST API handler
│   │   └── StaticFileHandler.java# Serves frontend files
│   └── util/
│       ├── DataStore.java        # File I/O persistence
│       └── JsonUtil.java         # JSON serialization
├── frontend/
│   ├── index.html                # Main SPA
│   └── js/app.js                 # Frontend logic
├── data/                         # Auto-created: .dat files
├── run.sh                        # Linux/Mac build & run
├── run.bat                       # Windows build & run
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Java 11 or higher (`java -version`)

### Linux / macOS
```bash
git clone https://github.com/YOUR_USERNAME/hotel-reservation.git
cd hotel-reservation
chmod +x run.sh
./run.sh
```

### Windows
```cmd
git clone https://github.com/YOUR_USERNAME/hotel-reservation.git
cd hotel-reservation
run.bat
```

Then open **http://localhost:8080** in your browser.

### Custom Port
```bash
./run.sh 9090        # Linux/Mac
run.bat 9090         # Windows
```

---

## 🌐 REST API Reference

### Rooms
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/rooms` | Get all rooms |
| GET | `/api/rooms?type=DELUXE` | Filter by type |
| GET | `/api/rooms/search?checkIn=&checkOut=&guests=&type=` | Search available |
| GET | `/api/rooms/{number}` | Get single room |

### Bookings
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings` | All bookings |
| GET | `/api/bookings?email=x` | Bookings by email |
| GET | `/api/bookings/{id}` | Get booking |
| POST | `/api/bookings/{id}/pay` | Process payment |
| POST | `/api/bookings/{id}/cancel` | Cancel booking |

### Other
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/payments/{bookingId}` | Payment details |

---

## 🎯 OOP Design

```
Room          → Entity with type/status/pricing
Booking       → Entity with lifecycle (PENDING → CONFIRMED → CANCELLED)
Payment       → Entity with method/transaction reference
RoomService   → Business logic for room management
BookingService→ Orchestrates booking + payment
PaymentService→ Simulates payment processing
DataStore     → Singleton for File I/O persistence (Serializable)
```

---

## 💾 Data Persistence

Bookings, rooms, and payments are stored as serialized Java objects in `data/*.dat` files:
- `data/rooms.dat` — Room inventory
- `data/bookings.dat` — All reservations  
- `data/payments.dat` — Payment records

---

## 📸 Room Categories

| Type | Price Range | Capacity |
|---|---|---|
| Standard | ₹2,999 – ₹3,499 / night | 2–3 guests |
| Deluxe | ₹5,499 – ₹5,999 / night | 2–3 guests |
| Suite | ₹9,999 – ₹12,999 / night | 2–4 guests |

---

## 🧑‍💻 Tech Stack

- **Backend**: Pure Java 11 (`com.sun.net.httpserver`)
- **Persistence**: Java Serialization (File I/O)
- **Frontend**: Vanilla HTML5 + CSS3 + ES6 JavaScript
- **Fonts**: Google Fonts (Cormorant Garamond + Inter)
- **No build tools**: Just `javac` + `jar`

---

## 📝 License
MIT — use freely, modify as needed.
