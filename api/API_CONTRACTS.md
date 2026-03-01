# REST API Contracts - College Student Dashboard

**Base URL:** `/api/v1`  
**Auth:** Bearer JWT (except where noted)

---

## 1. Authentication

| Method | Route | Auth | Roles | Status Codes |
|--------|-------|------|-------|--------------|
| POST | `/auth/first-login` | No | — | 200, 400, 404 |
| POST | `/auth/login` | No | — | 200, 401, 429 |
| POST | `/auth/forgot-password` | No | — | 200, 404 |
| POST | `/auth/reset-password` | No | — | 200, 400 |
| POST | `/auth/refresh` | No | — | 200, 401 |
| GET | `/auth/me` | Yes | student, admin, accounts | 200, 401 |

### Request/Response

**POST `/auth/first-login`**
```json
// Request
{ "studentId": "COE24001", "email": "coe24001@college.edu" }

// Response 200
{ "success": true, "message": "Password sent to your college email" }
```

**POST `/auth/login`**
```json
// Request
{ "studentId": "COE24001", "password": "secret123" }

// Response 200
{
  "success": true,
  "token": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "user": { "studentId": "COE24001", "name": "...", "email": "...", "role": "student" }
}
```

**POST `/auth/forgot-password`**
```json
// Request
{ "studentId": "COE24001" }

// Response 200
{ "success": true, "message": "Reset link sent to your college email" }
```

**POST `/auth/reset-password`**
```json
// Request
{ "token": "...", "newPassword": "newpass123" }

// Response 200
{ "success": true, "message": "Password reset successful" }
```

**POST `/auth/refresh`**
```json
// Request
{ "refreshToken": "eyJhbGc..." }

// Response 200
{ "token": "eyJhbGc...", "refreshToken": "eyJhbGc..." }
```

**GET `/auth/me`**
```json
// Response 200
{ "user": { "studentId": "COE24001", "name": "...", "email": "...", "role": "student", "semester": {...}, "branch": {...} } }
```

---

## 2. Attendance

| Method | Route | Auth | Roles | Status Codes |
|--------|-------|------|-------|--------------|
| GET | `/attendance` | Yes | student, admin | 200, 401, 403 |
| GET | `/attendance/:subjectId` | Yes | student, admin | 200, 401, 403, 404 |
| PATCH | `/attendance` | Yes | admin | 200, 400, 401, 403 |

### Request/Response

**GET `/attendance`**
```json
// Query: ?semesterId=1&studentId=COE24001 (studentId for admin only)

// Response 200
{
  "data": [
    {
      "subjectId": 1,
      "subjectName": "DAA",
      "totalConducted": 30,
      "totalAttended": 24,
      "totalMissed": 6,
      "attendancePercentage": 80,
      "statusColor": "yellow",
      "canMissCount": 2
    }
  ],
  "overallPercentage": 82.5
}
```

**GET `/attendance/:subjectId`**
```json
// Response 200
{
  "data": {
    "subjectId": 1,
    "subjectName": "DAA",
    "totalConducted": 30,
    "totalAttended": 24,
    "totalMissed": 6,
    "attendancePercentage": 80,
    "statusColor": "yellow",
    "canMissCount": 2,
    "attendanceThreshold": 75
  }
}
```

**PATCH `/attendance`**
```json
// Request
{
  "studentId": "COE24001",
  "subjectId": 1,
  "batchId": null,
  "totalConducted": 31,
  "totalAttended": 25
}

// Response 200
{ "success": true, "data": { "subjectId": 1, "totalConducted": 31, "totalAttended": 25, ... } }
```

---

## 3. Timetable

| Method | Route | Auth | Roles | Status Codes |
|--------|-------|------|-------|--------------|
| GET | `/timetable/semester` | Yes | student, admin | 200, 401 |
| GET | `/timetable/exam` | Yes | student, admin | 200, 401 |

### Request/Response

**GET `/timetable/semester`**
```json
// Query: ?semesterId=1&day=monday

// Response 200
{
  "data": [
    {
      "subjectId": 7,
      "subjectName": "Web Programming",
      "subjectCode": "702A10C028",
      "batchName": null,
      "dayOfWeek": "monday",
      "startTime": "09:00",
      "endTime": "10:00",
      "roomCode": "L-210",
      "facultyName": "Prof. Preeti Agrawal"
    }
  ]
}
```

**GET `/timetable/exam`**
```json
// Query: ?semesterId=1&examType=mid_term_1

// Response 200
{
  "data": [
    {
      "subjectId": 1,
      "subjectName": "DAA",
      "subjectCode": "702C00C071",
      "examType": "mid_term_1",
      "examDate": "2026-03-15",
      "startTime": "09:00",
      "durationMinutes": 90,
      "venue": "C-001",
      "instructions": "Bring hall ticket"
    }
  ]
}
```

---

## 4. Results

| Method | Route | Auth | Roles | Status Codes |
|--------|-------|------|-------|--------------|
| GET | `/results` | Yes | student, admin | 200, 401, 403 |
| GET | `/results/:subjectId` | Yes | student, admin | 200, 401, 403, 404 |
| PATCH | `/results` | Yes | admin | 200, 400, 401, 403 |

### Request/Response

**GET `/results`**
```json
// Query: ?semesterId=1&studentId=COE24001 (studentId for admin)

// Response 200
{
  "data": [
    {
      "subjectId": 1,
      "subjectName": "DAA",
      "subjectCode": "702C00C071",
      "components": [
        { "componentName": "mid_term_1", "marksObtained": 18, "maximumMarks": 25, "grade": "B", "isPass": true },
        { "componentName": "mid_term_2", "marksObtained": 20, "maximumMarks": 25, "grade": "A", "isPass": true },
        { "componentName": "term_end", "marksObtained": 45, "maximumMarks": 50, "grade": "A", "isPass": true },
        { "componentName": "ica", "marksObtained": 8, "maximumMarks": 10, "grade": "B", "isPass": true }
      ],
      "overallPass": true
    }
  ]
}
```

**GET `/results/:subjectId`**
```json
// Response 200
{
  "data": {
    "subjectId": 1,
    "subjectName": "DAA",
    "subjectCode": "702C00C071",
    "components": [ /* same as above */ ],
    "overallPass": true
  }
}
```

**PATCH `/results`**
```json
// Request
{
  "studentId": "COE24001",
  "subjectId": 1,
  "componentId": 1,
  "marksObtained": 20,
  "maximumMarks": 25,
  "grade": "A",
  "isPass": true
}

// Response 200
{ "success": true, "data": { "componentId": 1, "marksObtained": 20, ... } }
```

---

## 5. Re-exam Registration

| Method | Route | Auth | Roles | Status Codes |
|--------|-------|------|-------|--------------|
| GET | `/reexam/eligibility` | Yes | student | 200, 401 |
| POST | `/reexam/register` | Yes | student | 200, 400, 401, 409 |
| POST | `/reexam/confirm` | Yes | student | 200, 400, 401 |
| POST | `/reexam/verify-payment` | Yes | student | 200, 400, 401 |
| GET | `/reexam/status` | Yes | student | 200, 401 |
| POST | `/reexam/webhook/payment` | No | — | 200, 400 |

### Request/Response

**GET `/reexam/eligibility`**
```json
// Query: ?semesterId=1

// Response 200
{
  "data": [
    { "subjectId": 3, "subjectName": "MPMC", "subjectCode": "702C00C072", "semesterId": 1, "hasFailed": true }
  ],
  "windowOpen": true,
  "windowOpensAt": "2026-04-01T00:00:00Z",
  "windowClosesAt": "2026-04-15T23:59:59Z"
}
```

**POST `/reexam/register`**
```json
// Request
{ "subjectId": 3, "semesterId": 1 }

// Response 200
{
  "success": true,
  "message": "Confirmation sent to your college email",
  "registrationId": 5
}
```

**POST `/reexam/confirm`**
```json
// Request
{ "registrationId": 5 }

// Response 200
{
  "success": true,
  "orderId": "order_xxx",
  "amount": 500,
  "currency": "INR",
  "keyId": "rzp_test_xxx"
}
```

**POST `/reexam/verify-payment`**
```json
// Request
{
  "registrationId": 5,
  "razorpayPaymentId": "pay_xxx",
  "razorpayOrderId": "order_xxx",
  "razorpaySignature": "xxx"
}

// Response 200
{
  "success": true,
  "paymentId": 10,
  "receiptUrl": "https://...",
  "status": "paid"
}
```

**GET `/reexam/status`**
```json
// Query: ?semesterId=1

// Response 200
{
  "data": [
    {
      "registrationId": 5,
      "subjectId": 3,
      "subjectName": "MPMC",
      "status": "paid",
      "paymentId": 10,
      "registeredAt": "2026-04-05T10:30:00Z"
    }
  ]
}
```

---

## 6. Fees

| Method | Route | Auth | Roles | Status Codes |
|--------|-------|------|-------|--------------|
| GET | `/fees` | Yes | student, admin, accounts | 200, 401, 403 |
| GET | `/fees/:paymentId/receipt` | Yes | student, admin, accounts | 200, 401, 403, 404 |
| POST | `/fees/verify` | Yes | accounts | 200, 401, 403 |

### Request/Response

**GET `/fees`**
```json
// Query: ?semesterId=1&studentId=COE24001 (studentId for admin/accounts)

// Response 200
{
  "data": [
    {
      "paymentId": 1,
      "semesterId": 1,
      "semesterLabel": "Sem 4 (2025-26)",
      "feeType": "tuition",
      "amount": 50000,
      "currency": "INR",
      "paymentStatus": "completed",
      "paymentDate": "2026-01-05T14:30:00Z",
      "receiptUrl": "https://..."
    }
  ]
}
```

**GET `/fees/:paymentId/receipt`**
```json
// Query: ?format=json|pdf

// Response 200 (format=json)
{
  "data": {
    "paymentId": 1,
    "studentName": "Student 1",
    "studentId": "COE24001",
    "amount": 50000,
    "feeType": "tuition",
    "paymentDate": "2026-01-05",
    "transactionId": "pay_xxx",
    "receiptUrl": "https://..."
  },
  "receiptUrl": "https://..."
}
```

**POST `/fees/verify`**
```json
// Request
{
  "paymentId": 1,
  "status": "completed",
  "receiptUrl": "https://..."
}

// Response 200
{ "success": true, "data": { "paymentId": 1, "paymentStatus": "completed", ... } }
```

---

## 7. News

| Method | Route | Auth | Roles | Status Codes |
|--------|-------|------|-------|--------------|
| GET | `/news` | Yes | student, admin | 200, 401 |
| GET | `/news/:newsId` | Yes | student, admin | 200, 401, 404 |
| POST | `/news` | Yes | admin | 201, 400, 401, 403 |
| PATCH | `/news/:newsId` | Yes | admin | 200, 401, 403, 404 |
| DELETE | `/news/:newsId` | Yes | admin | 204, 401, 403, 404 |

### Request/Response

**GET `/news`**
```json
// Query: ?category=fee_reminder&priority=urgent&limit=20&offset=0

// Response 200
{
  "data": [
    {
      "newsId": 1,
      "title": "Fee Payment Reminder",
      "description": "Last date for semester fee: Jan 31, 2026",
      "category": "fee_reminder",
      "priority": "urgent",
      "isPublished": true,
      "publishedAt": "2026-01-15T09:00:00Z",
      "expiresAt": "2026-01-31T23:59:59Z",
      "createdAt": "2026-01-15T09:00:00Z"
    }
  ],
  "total": 25
}
```

**GET `/news/:newsId`**
```json
// Response 200
{
  "data": {
    "newsId": 1,
    "title": "Fee Payment Reminder",
    "description": "Last date for semester fee: Jan 31, 2026",
    "category": "fee_reminder",
    "priority": "urgent",
    "isPublished": true,
    "publishedAt": "2026-01-15T09:00:00Z",
    "expiresAt": "2026-01-31T23:59:59Z",
    "createdAt": "2026-01-15T09:00:00Z"
  }
}
```

**POST `/news`**
```json
// Request
{
  "title": "Exam Date Announcement",
  "description": "Mid-term exams from March 10-15, 2026",
  "category": "exam_date",
  "priority": "high",
  "isPublished": true,
  "expiresAt": "2026-03-15T23:59:59Z"
}

// Response 201
{ "success": true, "data": { "newsId": 2, "title": "...", ... } }
```

**PATCH `/news/:newsId`**
```json
// Request (partial)
{ "priority": "urgent", "isPublished": true }

// Response 200
{ "success": true, "data": { "newsId": 2, ... } }
```

**DELETE `/news/:newsId`**
```json
// Response 204 (No Content)
```

---

## Common Error Response

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "statusCode": 400
}
```

## Role Summary

| Role | Access |
|------|--------|
| **student** | Own data only: attendance, results, timetable, fees, news (read); re-exam (full) |
| **admin** | All student data; attendance/results write; news CRUD |
| **accounts** | Fees verify; view payments/receipts |
