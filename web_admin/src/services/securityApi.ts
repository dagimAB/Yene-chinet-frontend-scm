import { axiosClient } from './api/axiosClient';

export interface SecurityOverviewData {
  healthScore: number;
  metrics: {
    totalAuditLogs: number;
    recentFailedLogins24h: number;
    activeAdmins: number;
    mfaAdoptionRate: string;
    lockoutThreshold: number;
    lockoutDurationMinutes: number;
  };
  headers: {
    hsts: boolean;
    csp: boolean;
    xFrameOptions: string;
    xContentTypeOptions: string;
    referrerPolicy: string;
  };
  backup: {
    lastBackupAt: string;
    status: string;
    sizeBytes: number;
    rpoMinutes: number;
    rtoMinutes: number;
    checksumSha256: string;
    strategy: string;
  };
}

export interface SecurityAuditLog {
  id: string;
  createdAt: string;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, any>;
  adminUser?: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
}

export interface RoleMatrixItem {
  role: string;
  displayName: string;
  description: string;
  permissions: { name: string; granted: boolean }[];
}

export interface RoleChangeRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  targetUserId: string;
  targetUserName: string;
  targetUserEmail: string;
  currentRole: string;
  requestedRole: string;
  reason: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
}

export const securityApi = {
  getOverview: async () => {
    const res = await axiosClient.get<{ success: boolean; data: SecurityOverviewData }>(
      '/admin/security/overview'
    );
    return res.data.data;
  },

  getAuditLogs: async (params?: { page?: number; limit?: number; action?: string; search?: string }) => {
    const res = await axiosClient.get<{
      success: boolean;
      data: SecurityAuditLog[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>('/admin/security/audit-logs', { params });
    return res.data;
  },

  exportAuditLogsCsv: async () => {
    const res = await axiosClient.get('/admin/security/audit-logs/export', {
      responseType: 'blob',
    });
    return res.data;
  },

  exportAuditLogsUrl: () => {
    return `${axiosClient.defaults.baseURL || ''}/admin/security/audit-logs/export`;
  },

  getRoleMatrix: async () => {
    const res = await axiosClient.get<{ success: boolean; data: RoleMatrixItem[] }>(
      '/admin/security/roles/matrix'
    );
    return res.data.data;
  },

  getRoleRequests: async () => {
    const res = await axiosClient.get<{ success: boolean; data: RoleChangeRequest[] }>(
      '/admin/security/roles/requests'
    );
    return res.data.data;
  },

  requestRoleChange: async (payload: { targetUserId: string; requestedRole: string; reason: string }) => {
    const res = await axiosClient.post<{ success: boolean; message: string; data: RoleChangeRequest }>(
      '/admin/security/roles/request-change',
      payload
    );
    return res.data;
  },

  approveRoleChange: async (payload: { requestId: string; approved: boolean }) => {
    const res = await axiosClient.post<{ success: boolean; message: string; data: RoleChangeRequest }>(
      '/admin/security/roles/approve-change',
      payload
    );
    return res.data;
  },

  getLockedAccounts: async () => {
    const res = await axiosClient.get<{ success: boolean; data: any[] }>(
      '/admin/security/lockout/locked-accounts'
    );
    return res.data.data;
  },

  unlockAccount: async (targetUserId: string) => {
    const res = await axiosClient.post<{ success: boolean; message: string }>(
      '/admin/security/lockout/unlock',
      { targetUserId }
    );
    return res.data;
  },

  generateMfa: async () => {
    const res = await axiosClient.post<{
      success: boolean;
      data: {
        secret: string;
        otpauthUrl: string;
        backupCodes: string[];
        digits: number;
        period: number;
      };
    }>('/admin/security/mfa/generate');
    return res.data.data;
  },

  triggerBackup: async () => {
    const res = await axiosClient.post<{ success: boolean; message: string; data: any }>(
      '/admin/security/backup/trigger'
    );
    return res.data;
  },

  testRestore: async () => {
    const res = await axiosClient.post<{ success: boolean; message: string; integrityCheck: string }>(
      '/admin/security/backup/test-restore'
    );
    return res.data;
  },
};
