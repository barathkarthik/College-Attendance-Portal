const API_BASE =
  typeof window !== 'undefined'
    ? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'
    : '';

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

function handle401() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('accessToken');
    window.location.href = '/login';
  }
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const token = getAccessToken();
  if (!token) {
    handle401();
    throw new Error('Not authenticated');
  }
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...init?.headers,
    },
  });
  if (res.status === 401) {
    handle401();
    throw new Error('Session expired');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export async function fetchMe(): Promise<{ user: { role: string }; userRole?: string } | null> {
  const token = getAccessToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) { handle401(); return null; }
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function fetchAdminDashboardStats(): Promise<{
  data: {
    totalStudents: number;
    attendanceDefaulters: number;
    pendingFees: number;
    reExamRegistrations: number;
    currentAcademicYear: string;
    currentSemester: string;
  };
} | null> {
  try {
    return await apiFetch(`${API_BASE}/api/v1/admin/dashboard-stats`);
  } catch {
    return null;
  }
}

export async function fetchUnreadCount(): Promise<number> {
  const token = getAccessToken();
  if (!token) return 0;
  try {
    const res = await fetch(`${API_BASE}/api/v1/notifications/unread-count`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return 0;
    const data = await res.json();
    return typeof data.unreadCount === 'number' ? data.unreadCount : 0;
  } catch {
    return 0;
  }
}

// --- Attendance API ---

export interface AttendanceItem {
  subjectId: number;
  subjectName: string;
  totalConducted: number;
  totalAttended: number;
  totalMissed: number;
  attendancePercentage: number;
  statusColor: 'red' | 'yellow' | 'green' | 'unknown';
  canMissCount: number | null;
  attendanceThreshold?: number;
}

export async function fetchAttendance(semesterId?: number): Promise<{ data: AttendanceItem[]; overallPercentage: number }> {
  const q = semesterId ? `?semesterId=${semesterId}` : '';
  return apiFetch(`${API_BASE}/api/v1/attendance${q}`);
}

// --- Results API ---

export interface ResultSubject {
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  semesterId: number;
  credits: number;
  tee: number;
  teeMax: number;
  ica: number;
  icaMax: number;
  finalMarks: number;
  finalMaxMarks: number;
  finalGrade: string;
  overallStatus: 'PASS' | 'FAIL' | 'DETENTION';
}

export async function fetchResults(semesterId?: number): Promise<{ data: ResultSubject[]; gpa: number; totalCredits: number }> {
  const q = semesterId ? `?semesterId=${semesterId}` : '';
  return apiFetch(`${API_BASE}/api/v1/results${q}`);
}

// --- Re-Exam API ---

export interface EligibleSubject {
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  semesterId: number;
  tee: number;
  teeMax: number;
  ica: number;
  icaMax: number;
  overallStatus: string;
}

export interface ReExamStatusItem {
  registrationId: number;
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  semesterId: number;
  status: string;
  paymentId: number | null;
  registeredAt: string | null;
  createdAt: string;
}

export async function fetchReExamEligibility(semesterId: number): Promise<{
  data: EligibleSubject[];
  windowOpen: boolean;
  windowOpensAt: string;
  windowClosesAt: string;
}> {
  return apiFetch(`${API_BASE}/api/v1/reexam/eligibility?semesterId=${semesterId}`);
}

export async function fetchReExamStatus(semesterId?: number): Promise<{ data: ReExamStatusItem[] }> {
  const q = semesterId ? `?semesterId=${semesterId}` : '';
  return apiFetch(`${API_BASE}/api/v1/reexam/status${q}`);
}

export async function registerReExam(body: { subjectId: number; semesterId: number }): Promise<{ success: boolean }> {
  return apiFetch(`${API_BASE}/api/v1/reexam/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

// --- News API ---

export interface NewsItem {
  newsId: number;
  title: string;
  description: string;
  category: string;
  priority: string;
  publishedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export async function fetchNews(): Promise<{ data: NewsItem[]; total: number }> {
  return apiFetch(`${API_BASE}/api/v1/news`);
}

// --- Fees API ---

export interface StudentFee {
  id: number;
  feeTypeId: number;
  feeName: string;
  semesterId: number;
  semesterName: string;
  yearLabel: string;
  dueDate: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  createdAt: string;
  paymentId?: number;
  paidAt?: string;
}

export interface FeeType {
  id: number;
  name: string;
  amount: number;
  description: string | null;
}

export interface UnpaidFee {
  id: number;
  studentId: string;
  studentName: string;
  feeName: string;
  semesterName: string;
  dueDate: string;
  amount: number;
  status: string;
}

async function feesFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return apiFetch<T>(`${API_BASE}/api/v1/fees${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });
}

export async function fetchFees(params?: { semesterId?: number; studentId?: string }): Promise<{ data: StudentFee[] }> {
  const q = new URLSearchParams();
  if (params?.semesterId) q.set('semesterId', String(params.semesterId));
  if (params?.studentId) q.set('studentId', params.studentId);
  const suffix = q.toString() ? `?${q.toString()}` : '';
  return feesFetch<{ data: StudentFee[] }>(suffix);
}

export async function fetchFeeHistory(params?: { studentId?: string }): Promise<{ data: StudentFee[] }> {
  const q = params?.studentId ? `?studentId=${encodeURIComponent(params.studentId)}` : '';
  return feesFetch<{ data: StudentFee[] }>(`/history${q}`);
}

export async function fetchFeeTypes(): Promise<{ data: FeeType[] }> {
  return feesFetch<{ data: FeeType[] }>('/fee-types');
}

export async function fetchUnpaidFees(semesterId?: number): Promise<{ data: UnpaidFee[] }> {
  const q = semesterId ? `?semesterId=${semesterId}` : '';
  return feesFetch<{ data: UnpaidFee[] }>(`/unpaid${q}`);
}

export async function assignFee(body: {
  studentId: string;
  feeTypeId: number;
  semesterId: number;
  dueDate: string;
  amount: number;
}): Promise<{ data: StudentFee }> {
  return feesFetch<{ data: StudentFee }>('/assign', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function payFee(body: {
  studentFeeId: number;
  amount: number;
  paymentMethod?: string;
  transactionId?: string | null;
}): Promise<{ success: boolean; paymentId: number; studentFeeId: number }> {
  return feesFetch<{ success: boolean; paymentId: number; studentFeeId: number }>('/pay', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function fetchReceipt(paymentId: number): Promise<{ data: Record<string, unknown> }> {
  return feesFetch<{ data: Record<string, unknown> }>(`/${paymentId}/receipt`);
}

// --- Semesters API (for admin assign fee) ---

export interface Semester {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
}

export async function fetchSemesters(): Promise<{ data: Semester[] }> {
  return apiFetch(`${API_BASE}/api/v1/semesters`);
}

// --- Profile API ---

export interface Profile {
  studentId: string;
  name: string;
  email: string;
  contactNumber: string | null;
  branch: string;
  semester: string;
  academicYear: string;
  cgpa: number;
  profilePhotoUrl: string | null;
}

async function profileFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return apiFetch<T>(`${API_BASE}/api/v1/profile${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });
}

export async function fetchProfile(): Promise<{ data: Profile }> {
  return profileFetch<{ data: Profile }>('');
}

export async function updateProfile(updates: {
  email?: string;
  contactNumber?: string | null;
}): Promise<{ data: Profile }> {
  return profileFetch<{ data: Profile }>('', {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function changePassword(body: {
  oldPassword: string;
  newPassword: string;
}): Promise<{ success: boolean }> {
  return profileFetch<{ success: boolean }>('/change-password', {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

// --- File Upload API ---

export function getFileUrl(pathOrFilename: string): string {
  if (typeof window === 'undefined') return pathOrFilename;
  const token = getAccessToken();
  const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
  const path = pathOrFilename.startsWith('/') ? pathOrFilename : `/api/v1/files/${pathOrFilename}`;
  const url = path.startsWith('http') ? path : `${base}${path}`;
  return token ? `${url}${url.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}` : url;
}

async function uploadFetch(url: string, formData: FormData): Promise<{ url: string }> {
  const token = getAccessToken();
  if (!token) { handle401(); throw new Error('Not authenticated'); }
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (res.status === 401) { handle401(); throw new Error('Session expired'); }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? `Upload failed: ${res.status}`);
  }
  return res.json();
}

export async function uploadProfilePhoto(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  return uploadFetch(`${API_BASE}/api/v1/upload/profile-photo`, formData);
}

export async function uploadReceipt(paymentId: number, file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('paymentId', String(paymentId));
  return uploadFetch(`${API_BASE}/api/v1/upload/receipt`, formData);
}

export async function uploadMarksheet(studentId: string, semesterId: number, file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('studentId', studentId);
  formData.append('semesterId', String(semesterId));
  return uploadFetch(`${API_BASE}/api/v1/upload/marksheet`, formData);
}

// --- Teacher API ---

export interface TeacherSubject {
  subject_id: number;
  subject_code: string;
  subject_name: string;
  credits: number;
  semester_id: number;
  semester_number: number;
  year_label: string;
  batch_ids: number[];
  batch_names: string[];
}

export interface TeacherStudent {
  student_id: string;
  name: string;
  batch_id: number | null;
  batch_name: string | null;
}

export interface TeacherAttendance {
  attendance_id: number;
  student_id: string;
  student_name: string;
  batch_id: number | null;
  total_conducted: number;
  total_attended: number;
  total_missed: number;
  attendance_percentage: number | string;
  status_color: string;
}

export interface TeacherResult {
  result_id: number;
  student_id: string;
  student_name: string;
  component_id: number;
  component_name: string;
  marks_obtained: number;
  maximum_marks: number;
  grade: string | null;
  is_pass: boolean | null;
}

export async function fetchTeacherSubjects(semesterId?: number): Promise<{ data: TeacherSubject[] }> {
  const q = semesterId ? `?semesterId=${semesterId}` : '';
  return apiFetch(`${API_BASE}/api/v1/teacher/subjects${q}`);
}

export async function fetchTeacherStudents(subjectId: number, batchId?: number | null): Promise<{ data: TeacherStudent[] }> {
  const q = new URLSearchParams();
  q.set('subjectId', String(subjectId));
  if (batchId != null) q.set('batchId', String(batchId));
  return apiFetch(`${API_BASE}/api/v1/teacher/students?${q.toString()}`);
}

export async function fetchTeacherAttendance(subjectId: number, batchId?: number | null): Promise<{ data: TeacherAttendance[] }> {
  const q = new URLSearchParams();
  q.set('subjectId', String(subjectId));
  if (batchId != null) q.set('batchId', String(batchId));
  return apiFetch(`${API_BASE}/api/v1/teacher/attendance?${q.toString()}`);
}

export async function fetchTeacherResults(subjectId: number): Promise<{ data: TeacherResult[] }> {
  return apiFetch(`${API_BASE}/api/v1/teacher/results?subjectId=${subjectId}`);
}

export async function updateAttendance(body: {
  studentId: string;
  subjectId: number;
  batchId?: number | null;
  totalConducted: number;
  totalAttended: number;
}): Promise<{ success: boolean; data: AttendanceItem }> {
  return apiFetch(`${API_BASE}/api/v1/attendance`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function updateResult(body: {
  studentId: string;
  subjectId: number;
  componentId: number;
  marksObtained: number;
  maximumMarks: number;
  grade?: string | null;
  isPass?: boolean | null;
}): Promise<{ success: boolean; data: ResultSubject }> {
  return apiFetch(`${API_BASE}/api/v1/results`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

// --- Audit Logs API (admin) ---

export interface AuditLog {
  id: number;
  actorId: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export async function fetchAuditLogs(params?: {
  page?: number;
  limit?: number;
  entityType?: string;
}): Promise<{
  data: AuditLog[];
  pagination: { page: number; limit: number; total: number };
}> {
  const q = new URLSearchParams();
  if (params?.page) q.set('page', String(params.page));
  if (params?.limit) q.set('limit', String(params.limit));
  if (params?.entityType) q.set('entityType', params.entityType);
  const suffix = q.toString() ? `?${q.toString()}` : '';
  return apiFetch(`${API_BASE}/api/v1/admin/audit-logs${suffix}`);
}

// --- Analytics API (admin) ---

export interface AnalyticsData {
  attendance: { below75: number; between75and85: number; above85: number };
  fees: { paid: number; pending: number };
  reExam: { registrations: number };
  results: {
    pass: number;
    fail: number;
    gradeDistribution: Record<string, number>;
  };
}

export async function fetchAnalytics(semesterId: number): Promise<{ data: AnalyticsData }> {
  return apiFetch(`${API_BASE}/api/v1/admin/analytics?semesterId=${semesterId}`);
}

// --- Faculty API ---

export interface FacultySubject {
  subjectId: number;
  subjectName: string;
  semesterId: number;
  semesterName: string;
}

export interface FacultyAttendanceSummary {
  subjectId: number;
  subjectName: string;
  semesterId: number;
  semesterName: string;
  totalStudents: number;
  averageAttendance: number;
  below75Count: number;
}

export interface FacultyAttendanceDetail {
  studentId: string;
  studentName: string;
  totalConducted: number;
  totalAttended: number;
  attendancePercentage: number;
  statusColor: string;
}

export async function fetchFacultySubjects(): Promise<{ data: FacultySubject[] }> {
  return apiFetch(`${API_BASE}/api/v1/faculty/subjects`);
}

export async function fetchFacultyAttendanceSummary(): Promise<{ data: FacultyAttendanceSummary[] }> {
  return apiFetch(`${API_BASE}/api/v1/faculty/attendance/subjects`);
}

export async function fetchFacultyAttendanceDetails(subjectId: number): Promise<{ data: FacultyAttendanceDetail[] }> {
  return apiFetch(`${API_BASE}/api/v1/faculty/attendance/${subjectId}`);
}

export async function markFacultyAttendance(body: {
  subjectId: number;
  date: string;
  records: Array<{ studentId: string; present: boolean }>;
}): Promise<{ success: boolean; message: string }> {
  return apiFetch(`${API_BASE}/api/v1/faculty/attendance/mark`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function submitFacultyIcaMarks(body: {
  subjectId: number;
  semesterId: number;
  marks: Array<{ studentId: string; ica: number }>;
}): Promise<{ success: boolean; message: string }> {
  return apiFetch(`${API_BASE}/api/v1/faculty/results/ica`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function downloadExport(
  type: 'attendance' | 'fees' | 'results' | 'reexam',
  semesterId?: number
): Promise<void> {
  const token = getAccessToken();
  if (!token) { handle401(); throw new Error('Not authenticated'); }
  const q = new URLSearchParams();
  if (semesterId) q.set('semesterId', String(semesterId));
  const suffix = q.toString() ? `?${q.toString()}` : '';
  const res = await fetch(`${API_BASE}/api/v1/admin/export/${type}${suffix}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) { handle401(); throw new Error('Session expired'); }
  if (!res.ok) throw new Error(`Export failed: ${res.status}`);
  const blob = await res.blob();
  const filename = res.headers.get('Content-Disposition')?.match(/filename="([^"]+)"/)?.[1] ?? `${type}-export.csv`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// --- Timetable API ---

export interface SemesterTimetableItem {
  timetableId: number;
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  facultyName: string;
  batchName: string | null;
  roomNumber: string | null;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
}

export interface ExamTimetableItem {
  examId: number;
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  examType: string;
  examDate: string;
  startTime: string;
  durationMinutes: number;
  venue: string;
  instructions: string | null;
}

export async function fetchSemesterTimetable(semesterId?: number): Promise<{ data: SemesterTimetableItem[] }> {
  const q = semesterId ? `?semesterId=${semesterId}` : '';
  return apiFetch(`${API_BASE}/api/v1/timetable/semester${q}`);
}

export async function fetchExamTimetable(semesterId?: number): Promise<{ data: ExamTimetableItem[] }> {
  const q = semesterId ? `?semesterId=${semesterId}` : '';
  return apiFetch(`${API_BASE}/api/v1/timetable/exam${q}`);
}

// --- News Create (faculty/admin) ---

export async function createNews(body: {
  title: string;
  description: string;
  category?: string;
  priority?: string;
  expiresAt?: string | null;
}): Promise<{ data: NewsItem }> {
  return apiFetch(`${API_BASE}/api/v1/news`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

// --- Admin Students API ---

export interface AdminStudent {
  student_id: string;
  name: string;
  email: string;
  contact_number: string | null;
  branch_name: string | null;
  semester_number: number | null;
  year_label: string | null;
}

export async function fetchAdminStudents(params?: { search?: string; page?: number; limit?: number }): Promise<{
  data: AdminStudent[];
  pagination: { page: number; limit: number; total: number };
}> {
  const q = new URLSearchParams();
  if (params?.search) q.set('search', params.search);
  if (params?.page) q.set('page', String(params.page));
  if (params?.limit) q.set('limit', String(params.limit));
  const suffix = q.toString() ? `?${q.toString()}` : '';
  return apiFetch(`${API_BASE}/api/v1/admin/students${suffix}`);
}

export async function deleteAdminStudent(studentId: string): Promise<{ success: boolean }> {
  return apiFetch(`${API_BASE}/api/v1/admin/students/${encodeURIComponent(studentId)}`, { method: 'DELETE' });
}

// --- Admin Faculty API ---

export interface AdminFaculty {
  faculty_id: number;
  employee_id: string;
  name: string;
  email: string;
  contact_number: string | null;
  designation: string | null;
  department: string | null;
}

export async function fetchAdminFaculty(params?: { search?: string; page?: number; limit?: number }): Promise<{
  data: AdminFaculty[];
  pagination: { page: number; limit: number; total: number };
}> {
  const q = new URLSearchParams();
  if (params?.search) q.set('search', params.search);
  if (params?.page) q.set('page', String(params.page));
  if (params?.limit) q.set('limit', String(params.limit));
  const suffix = q.toString() ? `?${q.toString()}` : '';
  return apiFetch(`${API_BASE}/api/v1/admin/faculty${suffix}`);
}

export async function deleteAdminFaculty(facultyId: number): Promise<{ success: boolean }> {
  return apiFetch(`${API_BASE}/api/v1/admin/faculty/${facultyId}`, { method: 'DELETE' });
}
