import { query } from '../config/database';

export type AuditActorRole = 'student' | 'admin' | 'accounts' | 'teacher' | 'faculty';

export interface LogActionInput {
  actorId: string;
  actorRole: AuditActorRole;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}

export interface AuditLogRow {
  id: number;
  actor_id: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: Record<string, unknown> | null;
  created_at: Date;
}

export const auditRepository = {
  async logAction(input: LogActionInput): Promise<void> {
    await query(
      `INSERT INTO audit_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [
        input.actorId,
        input.actorRole,
        input.action,
        input.entityType,
        input.entityId,
        input.metadata ? JSON.stringify(input.metadata) : null,
      ]
    );
  },

  async getAuditLogs(params: {
    page: number;
    limit: number;
    entityType?: string;
  }): Promise<{ rows: AuditLogRow[]; total: number }> {
    const { page, limit, entityType } = params;
    const offset = (page - 1) * limit;

    if (entityType) {
      const countRows = await query<{ total: string }>(
        'SELECT COUNT(*)::text AS total FROM audit_logs WHERE entity_type = $1',
        [entityType]
      );
      const total = parseInt(countRows[0]?.total ?? '0', 10);
      const rows = await query<AuditLogRow>(
        `SELECT id, actor_id, actor_role, action, entity_type, entity_id, metadata, created_at
         FROM audit_logs WHERE entity_type = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
        [entityType, limit, offset]
      );
      return { rows, total };
    }

    const countRows = await query<{ total: string }>(
      'SELECT COUNT(*)::text AS total FROM audit_logs'
    );
    const total = parseInt(countRows[0]?.total ?? '0', 10);
    const rows = await query<AuditLogRow>(
      `SELECT id, actor_id, actor_role, action, entity_type, entity_id, metadata, created_at
       FROM audit_logs ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return { rows, total };
  },
};
