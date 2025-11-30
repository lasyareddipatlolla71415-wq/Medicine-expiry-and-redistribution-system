# MedGuardians API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected routes require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Endpoints

### Authentication Routes (`/api/auth`)

#### POST `/auth/register`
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
    "coordinates": {
      "lat": 40.7128,
      "lng": -74.0060
    }
  },
  "role": "donor"
}
```

#### POST `/auth/login`
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### GET `/auth/me` 🔒
Get current user profile

### Medicine Routes (`/api/medicines`)

#### GET `/medicines`
Get all medicines with optional filters
- Query params: `status`, `category`, `search`

#### GET `/medicines/:id`
Get medicine by ID

#### POST `/medicines` 🔒
Create new medicine donation
```json
{
  "name": "Paracetamol",
  "genericName": "Acetaminophen",
  "manufacturer": "ABC Pharma",
  "batchNumber": "B123456",
  "quantity": 100,
  "unit": "tablets",
  "expiryDate": "2024-12-31",
  "category": "Pain Relief",
  "description": "For fever and pain relief",
  "location": {
    "address": "123 Main St, NY",
    "coordinates": {
      "lat": 40.7128,
      "lng": -74.0060
    }
  }
}
```

#### PUT `/medicines/:id` 🔒
Update medicine (only by donor)

#### DELETE `/medicines/:id` 🔒
Delete medicine (only by donor)

#### GET `/medicines/nearby/:lat/:lng`
Find medicines near location
- Query params: `radius` (in km, default: 10)

#### GET `/medicines/expiring/:days`
Get medicines expiring within specified days

### Request Routes (`/api/requests`)

#### GET `/requests` 🔒
Get all requests

#### GET `/requests/my-requests` 🔒
Get current user's requests

#### POST `/requests` 🔒
Create new medicine request
```json
{
  "medicine": "medicine_id",
  "quantity": 10,
  "urgency": "high",
  "reason": "Emergency need for patient"
}
```

#### PUT `/requests/:id/status` 🔒
Update request status (only by medicine owner)
```json
{
  "status": "approved",
  "notes": "Approved for pickup"
}
```

### User Routes (`/api/users`)

#### GET `/users/profile` 🔒
Get user profile

#### PUT `/users/profile` 🔒
Update user profile

#### GET `/users/donations` 🔒
Get user's donations

#### GET `/users/dashboard` 🔒
Get user dashboard statistics

### Notification Routes (`/api/notifications`)

#### GET `/notifications` 🔒
Get user notifications

#### PUT `/notifications/:id/read` 🔒
Mark notification as read

#### PUT `/notifications/read-all` 🔒
Mark all notifications as read

### Health Check

#### GET `/api/health`
Server health check

## Response Format

### Success Response
```json
{
  "data": {},
  "message": "Success message"
}
```

### Error Response
```json
{
  "message": "Error message",
  "error": "Detailed error information"
}
```

## Status Codes
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

🔒 = Protected route (requires authentication)