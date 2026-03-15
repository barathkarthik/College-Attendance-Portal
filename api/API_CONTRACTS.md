# REST API Contracts — College ERP Dashboard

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
| GET | `/news` | Yes | student, admin, teacher, faculty | 200, 401 |
| GET | `/news/:newsId` | Yes | student, admin, teacher, faculty | 200, 401, 404 |
| POST | `/news` | Yes | admin, teacher, faculty | 201, 400, 401, 403 |
| PATCH | `/news/:newsId` | Yes | admin, teacher, faculty | 200, 401, 403, 404 |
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

---

## 8. Admin — Student & Faculty Management

| Method | Route | Auth | Roles | Status Codes |
|--------|-------|------|-------|--------------|
| GET | `/admin/students` | Yes | admin, accounts | 200, 401, 403 |
| POST | `/admin/students` | Yes | admin | 201, 400, 401, 403 |
| PATCH | `/admin/students/:studentId` | Yes | admin | 200, 400, 401, 403 |
| DELETE | `/admin/students/:studentId` | Yes | admin | 200, 401, 403 |
| GET | `/admin/faculty` | Yes | admin, accounts | 200, 401, 403 |
| POST | `/admin/faculty` | Yes | admin | 201, 400, 401, 403 |
| PATCH | `/admin/faculty/:facultyId` | Yes | admin | 200, 400, 401, 403 |
| DELETE | `/admin/faculty/:facultyId` | Yes | admin | 200, 401, 403 |

### Request/Response

**GET `/admin/students`**
```json
// Query: ?search=Barath&page=1&limit=20

// Response 200
{
  "data": [
    {
      "student_id": "AIML23001",
      "name": "Barath Kumar",
      "email": "barath@college.edu",
      "contact_number": null,
      "branch_name": "BTech AI/ML",
      "semester_number": 4,
      "year_label": "2024-25"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 115 }
}
```

**POST `/admin/students`**
```json
// Request
{
  "studentId": "AIML25001",
  "name": "New Student",
  "email": "new@college.edu",
  "branchId": 1,
  "semesterId": 42,
  "academicYearId": 2,
  "contactNumber": "9876543210"
}

// Response 201
{ "success": true }
```

**PATCH `/admin/students/:studentId`**
```json
// Request (partial — only provided fields updated)
{ "contactNumber": "9876543210", "semesterId": 43 }

// Response 200
{ "success": true }
```

**DELETE `/admin/students/:studentId`**
```json
// Response 200
{ "success": true }
```

**GET `/admin/faculty`**
```json
// Query: ?search=Prof&page=1&limit=20

// Response 200
{
  "data": [
    {
      "faculty_id": 1,
      "employee_id": "EMP001",
      "name": "Prof. Sharma",
      "email": "sharma@college.edu",
      "contact_number": "9876543210",
      "designation": "Associate Professor",
      "department": "Computer Engineering"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 19 }
}
```

**POST `/admin/faculty`**
```json
// Request
{
  "employeeId": "EMP020",
  "name": "Dr. New Faculty",
  "email": "new@college.edu",
  "contactNumber": "9876543210",
  "designation": "Assistant Professor",
  "department": "AI/ML"
}

// Response 201
{ "success": true }
```

---

## 9. Admin — Dashboard & Analytics

| Method | Route | Auth | Roles | Status Codes |
|--------|-------|------|-------|--------------|
| GET | `/admin/dashboard-stats` | Yes | admin, accounts | 200, 401, 403 |
| GET | `/admin/analytics` | Yes | admin, accounts | 200, 400, 401, 403 |
| GET | `/admin/audit-logs` | Yes | admin, accounts | 200, 401, 403 |
| GET | `/admin/export/attendance` | Yes | admin, accounts | 200, 401, 403 |
| GET | `/admin/export/fees` | Yes | admin, accounts | 200, 401, 403 |
| GET | `/admin/export/results` | Yes | admin, accounts | 200, 401, 403 |
| GET | `/admin/export/reexam` | Yes | admin, accounts | 200, 401, 403 |

**GET `/admin/dashboard-stats`**
```json
// Response 200
{
  "data": {
    "totalStudents": 115,
    "attendanceDefaulters": 12,
    "pendingFees": 34,
    "reExamRegistrations": 8,
    "currentAcademicYear": "2024-25",
    "currentSemester": "Sem 4"
  }
}
```

**GET `/admin/analytics`**
```json
// Query: ?semesterId=42

// Response 200
{
  "data": {
    "attendance": { "below75": 12, "between75and85": 45, "above85": 58 },
    "fees": { "paid": 89, "pending": 26 },
    "reExam": { "registrations": 8 },
    "results": {
      "pass": 98,
      "fail": 17,
      "gradeDistribution": { "O": 22, "A+": 31, "A": 28, "B+": 17, "F": 17 }
    }
  }
}
```

**GET `/admin/audit-logs`**
```json
// Query: ?page=1&limit=20&entityType=results

// Response 200
{
  "data": [
    {
      "id": 1,
      "actorId": "admin",
      "actorRole": "admin",
      "action": "UPDATE",
      "entityType": "results",
      "entityId": "AIML23001",
      "metadata": { "old_marks": 40, "new_marks": 45 },
      "createdAt": "2026-03-15T10:30:00Z"
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 42 }
}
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

---

## Role Summary

| Role | Access |
|------|--------|
| **student** | Own data only — attendance, results, timetable, fees, news (read); re-exam (full); profile |
| **faculty / teacher** | Read all academic data; write attendance + results; post/edit news; view subjects |
| **admin** | Full access — all of the above plus student/faculty management, analytics, audit logs, fee assignment |
| **accounts** | Fee operations — verify payments, view receipts, export fee reports |

---

## Timetable Notes

The timetable endpoints (`/timetable/semester`, `/timetable/exam`) return only entries for subjects the authenticated student is enrolled in (`subject_enrollments` table). If no timetable data has been entered for a semester, the response returns `{ "data": [] }`.

To populate timetable data, insert directly into `semester_timetable` and `exam_timetable` tables via pgAdmin or psql.
