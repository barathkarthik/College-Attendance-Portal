import { query } from '../config/database';

export interface SemesterTimetableRow {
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

export interface ExamTimetableRow {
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

export const timetableRepository = {
  async getSemesterTimetable(studentId: string, semesterId?: number): Promise<SemesterTimetableRow[]> {
    const params: unknown[] = [studentId];
    let semFilter = '';
    if (semesterId) {
      params.push(semesterId);
      semFilter = `AND sub.semester_id = $${params.length}`;
    }
    return query<SemesterTimetableRow>(`
      SELECT
        st.timetable_id    AS "timetableId",
        st.subject_id      AS "subjectId",
        sub.subject_name   AS "subjectName",
        sub.subject_code   AS "subjectCode",
        f.name             AS "facultyName",
        sb.batch_name      AS "batchName",
        r.room_number      AS "roomNumber",
        st.day_of_week     AS "dayOfWeek",
        TO_CHAR(st.start_time, 'HH24:MI') AS "startTime",
        TO_CHAR(st.end_time,   'HH24:MI') AS "endTime"
      FROM semester_timetable st
      JOIN subjects sub ON sub.subject_id = st.subject_id
      JOIN subject_enrollments se ON se.subject_id = st.subject_id AND se.student_id = $1
      JOIN faculty f ON f.faculty_id = st.faculty_id
      LEFT JOIN subject_batches sb ON sb.batch_id = st.batch_id
      LEFT JOIN rooms r ON r.room_id = st.room_id
      WHERE 1=1 ${semFilter}
      ORDER BY
        CASE st.day_of_week
          WHEN 'monday'    THEN 1
          WHEN 'tuesday'   THEN 2
          WHEN 'wednesday' THEN 3
          WHEN 'thursday'  THEN 4
          WHEN 'friday'    THEN 5
          WHEN 'saturday'  THEN 6
        END,
        st.start_time
    `, params);
  },

  async getExamTimetable(studentId: string, semesterId?: number): Promise<ExamTimetableRow[]> {
    const params: unknown[] = [studentId];
    let semFilter = '';
    if (semesterId) {
      params.push(semesterId);
      semFilter = `AND sub.semester_id = $${params.length}`;
    }
    return query<ExamTimetableRow>(`
      SELECT
        et.exam_id           AS "examId",
        et.subject_id        AS "subjectId",
        sub.subject_name     AS "subjectName",
        sub.subject_code     AS "subjectCode",
        et.exam_type         AS "examType",
        TO_CHAR(et.exam_date, 'YYYY-MM-DD') AS "examDate",
        TO_CHAR(et.start_time, 'HH24:MI')   AS "startTime",
        et.duration_minutes  AS "durationMinutes",
        et.venue             AS "venue",
        et.instructions      AS "instructions"
      FROM exam_timetable et
      JOIN subjects sub ON sub.subject_id = et.subject_id
      JOIN subject_enrollments se ON se.subject_id = et.subject_id AND se.student_id = $1
      WHERE 1=1 ${semFilter}
      ORDER BY et.exam_date, et.start_time
    `, params);
  },
};
