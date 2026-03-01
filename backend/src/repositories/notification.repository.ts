import { query } from '../config/database';
import { NotFoundError } from '../utils/errors';

export type NotificationType = 'attendance' | 'fees' | 'results' | 'reexam' | 'system';

export interface NotificationRow {
  id: number;
  student_id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: Date;
}

export interface NotificationDto {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
}

export interface CreateNotificationInput {
  studentId: string;
  title: string;
  message: string;
  type: NotificationType;
}

function rowToDto(row: NotificationRow): NotificationDto {
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    type: row.type as NotificationType,
    isRead: row.is_read,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export const notificationRepository = {
  async getNotificationsByStudent(studentId: string): Promise<NotificationDto[]> {
    const rows = await query<NotificationRow>(
      `SELECT id, student_id, title, message, type, is_read, created_at
       FROM notifications
       WHERE student_id = $1
       ORDER BY created_at DESC
       LIMIT 100`,
      [studentId]
    );
    return rows.map(rowToDto);
  },

  async markNotificationAsRead(id: number, studentId: string): Promise<boolean> {
    const result = await query<{ id: number }>(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = $1 AND student_id = $2
       RETURNING id`,
      [id, studentId]
    );
    return result.length > 0;
  },

  async createNotification(input: CreateNotificationInput): Promise<NotificationDto> {
    const rows = await query<NotificationRow>(
      `INSERT INTO notifications (student_id, title, message, type)
       VALUES ($1, $2, $3, $4)
       RETURNING id, student_id, title, message, type, is_read, created_at`,
      [input.studentId, input.title, input.message, input.type]
    );
    if (rows.length === 0) throw new NotFoundError('Failed to create notification');
    return rowToDto(rows[0]);
  },

  async getUnreadCount(studentId: string): Promise<number> {
    const rows = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM notifications
       WHERE student_id = $1 AND is_read = FALSE`,
      [studentId]
    );
    return parseInt(rows[0]?.count ?? '0', 10);
  },

  async hasRecentNotification(
    studentId: string,
    type: NotificationType,
    titleKey: string,
    withinHours = 24
  ): Promise<boolean> {
    const rows = await query<{ id: number }>(
      `SELECT id FROM notifications
       WHERE student_id = $1 AND type = $2 AND title = $3
         AND created_at > NOW() - ($4 || ' hours')::INTERVAL
       LIMIT 1`,
      [studentId, type, titleKey, String(withinHours)]
    );
    return rows.length > 0;
  },
};
