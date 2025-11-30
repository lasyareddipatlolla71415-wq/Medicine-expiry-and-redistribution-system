# MedGuardians API Endpoints

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Auth Routes (`/api/auth`)

### POST `/register`
Register a new user
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "coordinates": { "lat": 40.7128, "lng": -74.0060 }
  },
  "role": "donor"
}
```

### POST `/login`
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### GET `/me` 🔒
Get current user profile

## Medicine Routes (`/api/medicines`)

### GET `/`
Get all medicines with optional filters
- Query params: `status`, `category`, `search`

### GET `/:id`
Get medicine by ID

### POST `/` 🔒
Create new medicine donation
```json
{
  "name": "Paracetamol",
  "genericName": "Acetaminophen",
  "manufacturer": "ABC Pharma",
  "batchNumber": "B123456",
  "quantity": 100,
  "unit": "tablets",
  "expiryDate": "2025-12-31",
  "category": "Pain Relief",
  "description": "For fever and pain relief",
  "location": {
    "address": "123 Main St, NY",
    "coordinates": { "lat": 40.7128, "lng": -74.0060 }
  }
}
```

### PUT `/:id` 🔒
Update medicine (only by donor)

### DELETE `/:id` 🔒
Delete medicine (only by donor)

### GET `/nearby/:lat/:lng`
Find medicines near location
- Query params: `radius` (km, default: 10)

### GET `/expiring/:days`
Get medicines expiring within specified days

### GET `/categories`
Get all medicine categories

### GET `/stats`
Get medicine statistics

## Request Routes (`/api/requests`)

### GET `/` 🔒
Get all requests

### GET `/my-requests` 🔒
Get current user's requests

### POST `/` 🔒
Create new medicine request
```json
{
  "medicine": "medicine_id",
  "quantity": 10,
  "urgency": "high",
  "reason": "Emergency need for patient"
}
```

### PUT `/:id/status` 🔒
Update request status (only by medicine owner)
```json
{
  "status": "approved",
  "notes": "Approved for pickup"
}
```

## User Routes (`/api/users`)

### GET `/profile` 🔒
Get user profile

### PUT `/profile` 🔒
Update user profile

### GET `/donations` 🔒
Get user's donations

### GET `/dashboard` 🔒
Get user dashboard statistics

## Notification Routes (`/api/notifications`)

### GET `/` 🔒
Get user notifications

### PUT `/:id/read` 🔒
Mark notification as read

### PUT `/read-all` 🔒
Mark all notifications as read

## Admin Routes (`/api/admin`) 🔒👑

### GET `/users`
Get all users (admin only)

### GET `/stats`
Get system statistics (admin only)

### PUT `/users/:id/status`
Update user verification status (admin only)

## Health Check

### GET `/api/health`
Server health check

---

🔒 = Requires authentication
👑 = Requires admin role