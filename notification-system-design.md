# Notification System Design
## Stage 1

### Overview

This document explains the REST APIs for a campus notification system. The system sends placement, event, and result notifications to students.

The APIs use REST principles, JSON request/response format, and standard HTTP status codes.

For instant notification delivery, the system uses **Socket.IO (WebSockets)**.

---

# Notification Object

```json
{
  "id": "uuid",
  "type": "Placement",
  "title": "Placement Drive",
  "message": "TCS Corporation is hiring.",
  "isRead": false,
  "createdAt": "2026-04-22T17:51:18Z"
}
```

---

# Common Headers

### Request

```text
Content-Type: application/json
Accept: application/json
```

### Response

```text
Content-Type: application/json
```

---

# API Endpoints

## 1. Get All Notifications

**Endpoint**

```
GET /api/notifications
```

**Purpose**

Returns all notifications of a student.

### Query Parameters

| Parameter | Description                           |
| --------- | ------------------------------------- |
| page      | Page number                           |
| limit     | Number of notifications per page      |
| type      | Filter by Placement, Event, or Result |

Example

```
GET /api/notifications?page=1&limit=10&type=Placement
```

**Success Response (200)**

Returns the notification list along with pagination details.

---

## 2. Get Notification by ID

**Endpoint**

```
GET /api/notifications/{id}
```

**Purpose**

Returns a single notification using its ID.

Example

```
GET /api/notifications/123
```

**Success Response (200)**

Returns the notification details.

---

## 3. Create Notification

**Endpoint**

```
POST /api/notifications
```

**Purpose**

Creates a new notification.

Request Body

```json
{
  "type": "Placement",
  "title": "Placement Drive",
  "message": "Microsoft is hiring."
}
```

**Success Response (201)**

Returns the created notification ID.

---

## 4. Mark Notification as Read

**Endpoint**

```
PATCH /api/notifications/{id}/read
```

**Purpose**

Marks a specific notification as read.

**Success Response (200)**

Returns a success message.

---

## 5. Mark All Notifications as Read

**Endpoint**

```
PATCH /api/notifications/read-all
```

**Purpose**

Marks every notification as read.

**Success Response (200)**

Returns a success message.

---

## 6. Delete Notification

**Endpoint**

```
DELETE /api/notifications/{id}
```

**Purpose**

Deletes a notification.

**Success Response (200)**

Returns a confirmation message.

---

# HTTP Status Codes

| Code | Meaning                |
| ---- | ---------------------- |
| 200  | Request successful     |
| 201  | Resource created       |
| 400  | Invalid request        |
| 404  | Notification not found |
| 500  | Internal server error  |

---

# Error Response

```json
{
  "success": false,
  "message": "Notification not found"
}
```

---

# Real-Time Notification

The application uses **Socket.IO** to send notifications instantly.

### Flow

1. Student logs into the application.
2. Client connects to the server using WebSocket.
3. Server stores the active socket connection.
4. Admin creates a notification.
5. Notification is saved in the database.
6. Server sends the notification to connected students.
7. Students receive the notification immediately without refreshing the page.

### Event Name

```
new-notification
```

### Payload

```json
{
  "id": "123",
  "type": "Placement",
  "title": "Placement Drive",
  "message": "Amazon hiring",
  "createdAt": "2026-04-22T17:51:18Z"
}
```

---

# API Summary

| Method | Endpoint                     | Purpose                        |
| ------ | ---------------------------- | ------------------------------ |
| GET    | /api/notifications           | Get all notifications          |
| GET    | /api/notifications/{id}      | Get notification by ID         |
| POST   | /api/notifications           | Create notification            |
| PATCH  | /api/notifications/{id}/read | Mark one notification as read  |
| PATCH  | /api/notifications/read-all  | Mark all notifications as read |
| DELETE | /api/notifications/{id}      | Delete notification            |

---

# Naming Rules

* Use plural resource names (notifications).
* Use appropriate HTTP methods (GET, POST, PATCH, DELETE).
* Exchange data in JSON format.
* Use UUIDs for notification IDs.
* Store timestamps in ISO-8601 format.

````markdown
# Stage 2

## Database Choice

I recommend **MySQL** as the persistent storage for the notification system.

### Why MySQL?

- Stores data in structured tables.
- Ensures data consistency using relationships and constraints.
- Provides fast query performance with indexes.
- Supports transactions for reliable data management.
- Easily integrates with Node.js applications.

---

## Tables

### students

| Column | Type |
|---------|------|
| id | INT (Primary Key) |
| name | VARCHAR(100) |
| email | VARCHAR(100) |
| created_at | TIMESTAMP |

---

### notifications

| Column | Type |
|---------|------|
| id | INT (Primary Key) |
| student_id | INT (Foreign Key) |
| type | VARCHAR(50) |
| title | VARCHAR(100) |
| message | TEXT |
| is_read | BOOLEAN |
| created_at | TIMESTAMP |

---

## Relationship

**One Student → Many Notifications**

```
Student
   │
   ├──── Notification
   ├──── Notification
   └──── Notification
```

Each notification is linked to a student using the `student_id` foreign key.

---

## Indexes

```sql
CREATE INDEX idx_student_id
ON notifications(student_id);

CREATE INDEX idx_student_read
ON notifications(student_id, is_read);

CREATE INDEX idx_type
ON notifications(type);

CREATE INDEX idx_created_at
ON notifications(created_at);
```

---

## Challenges as Data Grows

As the number of notifications increases:

- Queries become slower without indexes.
- Fetching all notifications consumes more memory.
- Sorting large datasets takes longer.
- Large tables increase query execution time.

---

## Performance Optimizations

To improve performance:

- Create indexes on frequently queried columns.
- Use pagination with `LIMIT` and `OFFSET`.
- Fetch only the required columns.
- Archive old notifications.
- Partition large tables if needed.
- Cache frequently accessed notifications using Redis.

---

## SQL Queries

### Get Notifications

```sql
SELECT *
FROM notifications
WHERE student_id = ?
ORDER BY created_at DESC
LIMIT 10 OFFSET 0;
```

---

### Get Notification by ID

```sql
SELECT *
FROM notifications
WHERE id = ?;
```

---

### Create Notification

```sql
INSERT INTO notifications
(student_id, type, title, message, is_read, created_at)
VALUES
(1, 'Placement', 'Placement Drive', 'Microsoft is hiring', FALSE, NOW());
```

---

### Mark Notification as Read

```sql
UPDATE notifications
SET is_read = TRUE
WHERE id = ?;
```

---

### Mark All Notifications as Read

```sql
UPDATE notifications
SET is_read = TRUE
WHERE student_id = ?;
```

---

### Delete Notification

```sql
DELETE FROM notifications
WHERE id = ?;
```

---

## Summary

MySQL is a suitable choice for this notification system because it provides structured storage, reliable performance, and strong data integrity. Features such as indexing, pagination, table partitioning, and Redis caching help maintain fast performance as the number of students and notifications grows.
````
