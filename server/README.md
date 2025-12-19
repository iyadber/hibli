# توصيل وهران - API Server
# Tawsil Oran - Backend API

## 🚀 Quick Start

```bash
# Start the API server
npm run server

# Or run both frontend and backend
npm run dev:all
```

The server will run on `http://localhost:3000`

## 📡 API Endpoints

### Health Check
```bash
GET /api/health
```

### Authentication

#### Register a new user
```bash
POST /api/auth/register
Content-Type: application/json

{
  "fullName": "أحمد محمد",
  "phone": "+213551234567",
  "password": "your_password",
  "role": "customer"  // or "driver"
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "phone": "+213551234567",
  "password": "your_password"
}
```

#### Get current user profile
```bash
GET /api/auth/me
Authorization: Bearer <token>
```

### Orders

#### Create an order
```bash
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "serviceType": "groceries",  // groceries | package | custom
  "description": "خضر وفواكه من السوق",
  "pickup": {
    "lat": 35.6971,
    "lng": -0.6308,
    "address": "سوق المدينة الجديدة، وهران"
  },
  "dropoff": {
    "lat": 35.7000,
    "lng": -0.6200,
    "address": "حي عمر بن عمر، وهران"
  }
}
```

#### Get my orders
```bash
GET /api/orders
Authorization: Bearer <token>
```

#### Get pending orders (drivers only)
```bash
GET /api/orders/pending
Authorization: Bearer <token>
```

#### Accept an order (drivers only)
```bash
POST /api/orders/:id/accept
Authorization: Bearer <token>
```

#### Update order status
```bash
PATCH /api/orders/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "picked_up"  // picked_up | delivered | cancelled
}
```

### Drivers

#### Update location
```bash
POST /api/drivers/location
Authorization: Bearer <token>
Content-Type: application/json

{
  "lat": 35.6971,
  "lng": -0.6308
}
```

#### Set online status
```bash
POST /api/drivers/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "isOnline": true
}
```

## 🔐 Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 💰 Pricing

Prices are calculated based on:
- **Base price** by service type:
  - المصروف (Groceries): 150 DZD
  - توصيل طرد (Package): 100 DZD
  - طلب خاص (Custom): 200 DZD
- **Distance**: 30 DZD per kilometer
- **Minimum price**: 150 DZD

## 📍 Location Boundaries

The service is limited to Oran city:
- North: 35.78°
- South: 35.60°
- West: -0.75°
- East: -0.50°

## 🧪 Testing with cURL

```bash
# 1. Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"أحمد","phone":"+213551234567","password":"test123"}'

# 2. Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"+213551234567","password":"test123"}'

# 3. Create order (replace TOKEN with actual token)
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"serviceType":"groceries","pickup":{"lat":35.69,"lng":-0.63},"dropoff":{"lat":35.70,"lng":-0.62}}'
```

## 📁 File Structure

```
server/
├── index.js              # Main server entry point
├── routes/
│   ├── auth.js           # Authentication routes
│   ├── orders.js         # Order CRUD routes
│   └── drivers.js        # Driver-specific routes
├── middleware/
│   └── auth.js           # JWT authentication middleware
└── README.md             # This file
```
