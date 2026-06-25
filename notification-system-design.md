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
# Stage 3 - Query Analysis

## Given SQL Query

```sql
SELECT *
FROM notifications
WHERE student_id = 1042
AND is_read = FALSE
ORDER BY created_at ASC;
```

## Query Review

The query is functionally correct. It retrieves all unread notifications for the student with ID **1042** and returns them in ascending order based on their creation time.

Although the query works as expected, its performance may degrade when the `notifications` table contains a large number of records.

---

## Performance Considerations

### 1. Avoid Using `SELECT *`

Using `SELECT *` retrieves every column from the table, even if the application only requires a few fields. This increases data transfer, memory usage, and overall query execution time.

Instead, retrieve only the required columns.

### 2. Lack of Proper Indexes

Without indexes on the filtering columns, the database may perform a full table scan to locate matching records. This becomes increasingly inefficient as the table grows.

### 3. Sorting Overhead

The query sorts results using `created_at`. If this column is not part of an appropriate index, the database must perform an additional sorting operation, increasing execution time.

---

## Optimized Query

```sql
SELECT
    id,
    title,
    message,
    type,
    created_at
FROM notifications
WHERE student_id = 1042
AND is_read = FALSE
ORDER BY created_at ASC;
```

Selecting only the required columns reduces unnecessary data retrieval and improves query efficiency.

---

## Recommended Index

```sql
CREATE INDEX idx_notifications_student_read_created
ON notifications(student_id, is_read, created_at);
```

### Benefits

This composite index enables the database to:

* Quickly locate notifications for a specific student.
* Filter unread notifications efficiently.
* Return results already ordered by `created_at`, minimizing additional sorting.

---

## Time Complexity

### Without an Index

* Table scan: **O(n)**
* Sorting: **O(n log n)**

For very large datasets, this can significantly impact response time.

### With the Recommended Index

* Record lookup: approximately **O(log n)**
* Additional sorting is often unnecessary because the index maintains the required order.

This results in faster query execution and improved scalability.

---

## Should Every Column Be Indexed?

No.

Adding indexes to every column is not recommended because:

* It increases storage requirements.
* INSERT, UPDATE, and DELETE operations become slower since every index must also be updated.
* Database maintenance becomes more expensive.

Indexes should only be created on columns that are frequently used in filtering, searching, joining, or sorting operations.

---

## SQL Query

Retrieve all students who received **Placement** notifications during the last seven days.

```sql
SELECT DISTINCT student_id
FROM notifications
WHERE type = 'Placement'
AND created_at >= NOW() - INTERVAL 7 DAY;
```

---

## Index for the Above Query

```sql
CREATE INDEX idx_notifications_type_created
ON notifications(type, created_at);
```

This index improves performance by allowing the database to efficiently filter records based on notification type and creation date.

---

## Summary

The original query is correct but can be optimized for large-scale applications. Limiting the selected columns and creating appropriate composite indexes significantly improves performance by reducing table scans, minimizing sorting operations, and lowering query execution time. Proper indexing ensures the notification system remains responsive even as the amount of stored data continues to grow.

# Stage 4 - Improving the Notification System

## Enhancing System Performance

As the notification system grows and serves more users, querying the database for every request can increase response time and database load. To improve scalability and performance, I would use **Redis** for caching and **Socket.IO** for real-time notification delivery.

---

## Why Use Caching?

Caching is an effective way to reduce repeated database queries by storing frequently accessed data in memory. Since memory access is significantly faster than database access, users receive responses more quickly while the database handles fewer requests.

**Redis** is well suited for this purpose because it is an in-memory data store designed for high-speed read and write operations.

---

## Caching Workflow

The notification retrieval process would work as follows:

1. A user requests their notifications.
2. The application first checks whether the data exists in Redis.
3. If the data is found (**Cache Hit**), the notifications are returned immediately.
4. If the data is not available (**Cache Miss**), the application retrieves the notifications from MySQL.
5. The fetched data is then stored in Redis before being sent to the user.

This approach minimizes unnecessary database access and improves response time for repeated requests.

---

## Cache Invalidation Strategy

To ensure cached data remains accurate, the cache must be updated whenever notification data changes.

The cache should be invalidated when:

* A new notification is created.
* A notification is marked as read.
* A notification is updated.
* A notification is deleted.

A simple workflow is:

1. Save the changes in MySQL.
2. Remove or refresh the corresponding Redis cache.
3. On the next request, fresh data is retrieved from MySQL and stored back in Redis.

This guarantees that users always receive the latest notifications.

---

## Real-Time Notification Delivery

To provide instant notification updates, I would use **Socket.IO**, which enables real-time communication between the server and connected clients.

### Workflow

1. A user logs into the application.
2. The frontend establishes a Socket.IO connection with the server.
3. When a new notification is generated, it is first stored in MySQL.
4. The Redis cache for that user is invalidated.
5. The backend emits a `new-notification` event through Socket.IO.
6. The connected client instantly receives the notification without refreshing the page.

---

## Benefits of Using Redis and Socket.IO

Both technologies address different aspects of system performance:

* **Redis** reduces database queries by serving frequently accessed data from memory.
* **Socket.IO** enables instant delivery of notifications to connected users.

Using them together provides several advantages:

* Faster response times
* Lower database workload
* Improved scalability
* Better real-time user experience
* Efficient handling of large numbers of concurrent users

---

## Conclusion

A combination of **MySQL**, **Redis**, and **Socket.IO** creates a scalable and efficient notification system. Redis improves performance by minimizing repeated database queries, while Socket.IO ensures notifications are delivered instantly to connected users. Together, these technologies enable the system to support thousands of users while maintaining fast response times and a smooth user experience.

# Stage 5 - Scalable Notification Processing

## Building a Scalable Notification Pipeline

To efficiently handle a large number of notifications, I would use **RabbitMQ** as a message broker instead of sending notifications directly from the API. This approach allows notification processing to occur asynchronously, keeping the API responsive even during periods of high traffic.

---

## Processing Workflow

The notification delivery process would follow these steps:

1. Store the notification in the MySQL database.
2. Publish the notification to a RabbitMQ queue.
3. A background worker continuously listens to the queue.
4. The worker processes the notification and delivers it using Socket.IO.
5. If delivery fails, the worker retries the operation a predefined number of times.
6. Notifications that still fail after all retries are moved to a **Dead Letter Queue (DLQ)** for later inspection or reprocessing.

---

## Advantages

Using RabbitMQ provides several benefits:

* Faster API response by offloading notification delivery.
* Better scalability for handling large volumes of notifications.
* Reliable message processing through asynchronous execution.
* Automatic retry mechanism for temporary failures.
* Dead Letter Queue support for handling permanently failed messages.
* Reduced server load during peak traffic.

---

## System Architecture

```text
Client
   │
   ▼
Notification API
   │
   ▼
MySQL Database
   │
   ▼
RabbitMQ Queue
   │
   ▼
Background Worker
   │
   ▼
Socket.IO Server
   │
   ▼
Connected Users
```

---

## Conclusion

Integrating **RabbitMQ** with **Socket.IO** creates a robust and scalable notification system. The API only stores notifications and places them into the queue, while background workers manage delivery independently. This asynchronous architecture improves system performance, supports reliable message delivery, and ensures the application remains responsive even under heavy workloads.

# Stage 6 - Notification Prioritization

## Overview

This module retrieves notifications from the notification service and displays the most important ones based on their priority. The application fetches the notifications using an authenticated API request, sorts them according to predefined priority levels and timestamp, and then displays the top notifications.

---

## Priority Assignment

Each notification type is assigned a priority value.

| Notification Type | Priority |
| ----------------- | -------: |
| Placement         |        3 |
| Result            |        2 |
| Event             |        1 |

Higher priority values indicate more important notifications.

---

## Processing Workflow

The application performs the following steps:

1. Load environment variables using the `.env` file.
2. Send an authenticated request to the notification API using the access token.
3. Retrieve the list of available notifications.
4. Sort the notifications based on:

   * Notification priority (highest to lowest).
   * Timestamp (most recent first) when priorities are equal.
5. Select the top notifications (default limit: 10).
6. Display the filtered notifications in a tabular format.

---

## Sorting Logic

Notifications are ordered using two conditions:

* **Primary Criteria:** Higher priority notifications appear first.
* **Secondary Criteria:** If two notifications have the same priority, the most recently created notification is displayed first.

This ensures that users always see the most relevant and recent notifications.

---

## Error Handling

The application includes basic error handling to improve reliability.

* Validates whether the API response contains notification data.
* Handles failed API requests gracefully.
* Displays a meaningful error message if the access token is invalid or the API cannot be reached.
* Returns an empty notification list instead of terminating unexpectedly.

---

## Output

The application displays the highest-priority notifications in a structured table containing:

* Notification ID
* Notification Type
* Notification Message
* Timestamp

Example:

```text
Top Priority Notifications

┌────┬────────────┬──────────────────────────────┬─────────────────────┐
│ ID │ Type       │ Message                      │ Timestamp           │
├────┼────────────┼──────────────────────────────┼─────────────────────┤
│ 12 │ Placement  │ New internship opportunity   │ 2026-06-25 10:15 AM │
│  8 │ Result     │ Semester results published   │ 2026-06-25 09:30 AM │
│  5 │ Event      │ Technical workshop tomorrow  │ 2026-06-24 05:00 PM │
└────┴────────────┴──────────────────────────────┴─────────────────────┘
```

---

## Conclusion

The notification prioritization module ensures that users receive the most important notifications first. By combining priority-based sorting with timestamp ordering, the system highlights critical updates while maintaining chronological relevance. This approach improves the overall user experience by presenting notifications in a meaningful and organized manner.

