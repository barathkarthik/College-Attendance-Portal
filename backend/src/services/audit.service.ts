import { auditRepository } from '../repositories/audit.repository';
import type { AuditActorRole } from '../repositories/audit.repository';

export interface LogInput {
  actorId: string;
  actorRole: AuditActorRole;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}

export interface AuditLogDto {
  id: number;
  actorId: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export const auditService = {
  async log(input: LogInput): Promise<void> {
    await auditRepository.logAction({
      actorId: input.actorId,
      actorRole: input.actorRole,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: input.metadata,
    });
  },

  async getAuditLogs(params: {
    page: number;
    limit: number;
    entityType?: string;
  }): Promise<{
    data: AuditLogDto[];
    pagination: { page: number; limit: number; total: number };
  }> {
    const { page, limit, entityType } = params;
    const { rows, total } = await auditRepository.getAuditLogs({
      page,
      limit,
      entityType,
    });

    const data: AuditLogDto[] = rows.map((r) => ({
      id: r.id,
      actorId: r.actor_id,
      actorRole: r.actor_role,
      action: r.action,
      entityType: r.entity_type,
      entityId: r.entity_id,
      metadata: r.metadata,
      createdAt: new Date(r.created_at).toISOString(),
    }));

    return {
      data,
      pagination: { page, limit, total },
    };
  },
};
