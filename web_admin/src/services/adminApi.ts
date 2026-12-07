import { axiosClient } from './api/axiosClient';
import type {
  ApiResponse,
  PaginatedResponse,
  LoginResponseData,
  OverviewAnalytics,
  RevenueAnalytics,
  UserItem,
  DriverItem,
  DriverAnalytics,
  VehicleItem,
  OrganizationItem,
  CompanyItem,
  UserDocumentItem,
  VehicleDocumentItem,
  FreightRequestItem,
  TripItem,
  TripRouteData,
  WalletItem,
  TransactionItem,
  WithdrawalItem,
  DisputeItem,
  SystemSettings,
  AuditLogItem,
  PricingCatalogData,
  VehicleCategory,
  Unit,
  MaterialCategory,
  ItemRate,
  TripRule,
  PricingVersion,
  CatalogAuditItem,
  QuotePreviewPayload,
  QuotePreviewResult,
  MarketPerformanceData,
} from '../types/admin';
import type { FleetSnapshotEntry } from '../lib/liveFleet';

export const adminApi = {
  // Authentication
  login: async (email: string, password: string) => {
    const res = await axiosClient.post<ApiResponse<LoginResponseData>>('/admin/auth/login', {
      email,
      password,
    });
    return res.data;
  },

  logout: async (refreshToken?: string) => {
    const res = await axiosClient.post<ApiResponse<null>>('/admin/auth/logout', {
      refreshToken,
    });
    return res.data;
  },

  // Analytics
  getOverview: async () => {
    const res = await axiosClient.get<ApiResponse<OverviewAnalytics>>('/admin/analytics/overview');
    return res.data;
  },

  getRevenue: async (range: string = '30d') => {
    const res = await axiosClient.get<ApiResponse<RevenueAnalytics>>(`/admin/analytics/revenue?range=${range}`);
    return res.data;
  },

  // Users & Organizations
  getUsers: async (params?: { page?: number; limit?: number; role?: string; status?: string; search?: string }) => {
    const res = await axiosClient.get<PaginatedResponse<UserItem>>('/admin/users', { params });
    return res.data;
  },

  getUserById: async (id: string) => {
    const res = await axiosClient.get<ApiResponse<UserItem>>(`/admin/users/${id}`);
    return res.data;
  },

  updateUserStatus: async (id: string, status: string) => {
    const res = await axiosClient.patch<ApiResponse<UserItem>>(`/admin/users/${id}/status`, { status });
    return res.data;
  },

  getCustomerRequests: async (customerId: string, params?: { page?: number; limit?: number }) => {
    const res = await axiosClient.get<PaginatedResponse<FreightRequestItem>>(`/admin/customers/${customerId}/requests`, { params });
    return res.data;
  },

  getOrganizations: async (params?: { page?: number; limit?: number }) => {
    const res = await axiosClient.get<PaginatedResponse<OrganizationItem>>('/admin/organizations', { params });
    return res.data;
  },

  getCompanies: async (params?: { page?: number; limit?: number }) => {
    const res = await axiosClient.get<PaginatedResponse<CompanyItem>>('/admin/companies', { params });
    return res.data;
  },

  // Drivers & Vehicles
  getDrivers: async (params?: {
    page?: number;
    limit?: number;
    approvalStatus?: string;
    onlineStatus?: boolean;
    isEligibleForMatching?: boolean;
  }) => {
    const res = await axiosClient.get<PaginatedResponse<DriverItem>>('/admin/drivers', { params });
    return res.data;
  },

  getDriverById: async (id: string) => {
    const res = await axiosClient.get<ApiResponse<DriverItem>>(`/admin/drivers/${id}`);
    return res.data;
  },

  updateDriver: async (
    id: string,
    payload: { isEligibleForMatching?: boolean; penaltyBalance?: number; organizationId?: string | null }
  ) => {
    const res = await axiosClient.patch<ApiResponse<DriverItem>>(`/admin/drivers/${id}`, payload);
    return res.data;
  },

  getDriverAnalytics: async (id: string) => {
    const res = await axiosClient.get<ApiResponse<DriverAnalytics>>(`/admin/drivers/${id}/analytics`);
    return res.data;
  },

  getLiveFleet: async () => {
    const res = await axiosClient.get<ApiResponse<FleetSnapshotEntry[]>>('/admin/fleet/live');
    return res.data;
  },

  getVehicles: async (params?: {
    page?: number;
    limit?: number;
    vehicleType?: string;
    status?: string;
    organizationId?: string;
  }) => {
    const res = await axiosClient.get<PaginatedResponse<VehicleItem>>('/admin/vehicles', { params });
    return res.data;
  },

  getVehicleById: async (id: string) => {
    const res = await axiosClient.get<ApiResponse<VehicleItem>>(`/admin/vehicles/${id}`);
    return res.data;
  },

  updateVehicleStatus: async (id: string, status: string) => {
    const res = await axiosClient.patch<ApiResponse<VehicleItem>>(`/admin/vehicles/${id}/status`, { status });
    return res.data;
  },

  // KYC & Document Verification
  getUserDocuments: async (params?: { status?: string; type?: string; page?: number; limit?: number }) => {
    const res = await axiosClient.get<PaginatedResponse<UserDocumentItem>>('/admin/documents/users', { params });
    return res.data;
  },

  reviewUserDocument: async (id: string, payload: { status: 'approved' | 'rejected' | 'pending' | 'expired'; rejectionReason?: string }) => {
    const res = await axiosClient.patch<ApiResponse<UserDocumentItem>>(`/admin/documents/users/${id}`, payload);
    return res.data;
  },

  getVehicleDocuments: async (params?: { status?: string; page?: number; limit?: number }) => {
    const res = await axiosClient.get<PaginatedResponse<VehicleDocumentItem>>('/admin/documents/vehicles', { params });
    return res.data;
  },

  reviewVehicleDocument: async (
    id: string,
    payload: { status: 'approved' | 'rejected' | 'pending' | 'expired'; expiresAt?: string; rejectionReason?: string }
  ) => {
    const res = await axiosClient.patch<ApiResponse<VehicleDocumentItem>>(`/admin/documents/vehicles/${id}`, payload);
    return res.data;
  },

  // Operations & Dispatch
  getRequests: async (params?: { page?: number; limit?: number; status?: string; cargoType?: string; search?: string }) => {
    const res = await axiosClient.get<PaginatedResponse<FreightRequestItem>>('/admin/requests', { params });
    return res.data;
  },

  getRequestById: async (id: string) => {
    const res = await axiosClient.get<ApiResponse<FreightRequestItem>>(`/admin/requests/${id}`);
    return res.data;
  },

  cancelRequest: async (id: string, reason: string) => {
    const res = await axiosClient.post<ApiResponse<FreightRequestItem>>(`/admin/requests/${id}/cancel`, { reason });
    return res.data;
  },

  // `status` accepts a single status or a comma-separated list.
  getTrips: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    driverId?: string;
  }) => {
    const res = await axiosClient.get<PaginatedResponse<TripItem>>('/admin/trips', { params });
    return res.data;
  },

  getTripById: async (id: string) => {
    const res = await axiosClient.get<ApiResponse<TripItem>>(`/admin/trips/${id}`);
    return res.data;
  },

  getTripRoute: async (
    id: string,
    params?: { originLat?: number; originLng?: number },
  ) => {
    const res = await axiosClient.get<ApiResponse<TripRouteData>>(`/trips/${id}/route`, { params });
    return res.data;
  },

  // Finance & Disputes
  getWallets: async (params?: { page?: number; limit?: number; search?: string }) => {
    const res = await axiosClient.get<PaginatedResponse<WalletItem>>('/admin/wallets', { params });
    return res.data;
  },

  adjustWallet: async (
    userId: string,
    payload: { amount: number; type: 'credit' | 'debit'; category: string; description?: string }
  ) => {
    const res = await axiosClient.post<ApiResponse<TransactionItem>>(`/admin/wallets/${userId}/adjust`, payload);
    return res.data;
  },

  getTransactions: async (params?: { page?: number; limit?: number; type?: string; category?: string; walletId?: string; search?: string }) => {
    const res = await axiosClient.get<PaginatedResponse<TransactionItem>>('/admin/transactions', { params });
    return res.data;
  },

  getWithdrawals: async (params?: { status?: string; page?: number; limit?: number }) => {
    const res = await axiosClient.get<PaginatedResponse<WithdrawalItem>>('/admin/withdrawals', { params });
    return res.data;
  },

  processWithdrawal: async (id: string, payload: { status: 'approved' | 'rejected' | 'paid'; bankReference?: string; transactionId?: string; rejectionReason?: string }) => {
    const res = await axiosClient.patch<ApiResponse<WithdrawalItem>>(`/admin/withdrawals/${id}`, payload);
    return res.data;
  },

  getDisputes: async (params?: {
    status?: string;
    complainant?: string;
    page?: number;
    limit?: number;
  }) => {
    const res = await axiosClient.get<PaginatedResponse<DisputeItem>>('/admin/disputes', { params });
    return res.data;
  },

  updateDispute: async (id: string, payload: { status: string; resolutionNotes?: string }) => {
    const res = await axiosClient.patch<ApiResponse<DisputeItem>>(`/admin/disputes/${id}`, payload);
    return res.data;
  },

  // System Settings, Notifications, Audit Logs, Exports
  getSettings: async () => {
    const res = await axiosClient.get<ApiResponse<SystemSettings>>('/admin/settings');
    return res.data;
  },

  updateSettings: async (payload: Partial<SystemSettings>) => {
    const res = await axiosClient.patch<ApiResponse<SystemSettings>>('/admin/settings', payload);
    return res.data;
  },

  // ── Pricing Engine Console ───────────────────────────────────────────
  getPricingCatalog: async () => {
    const res = await axiosClient.get<ApiResponse<PricingCatalogData>>('/admin/pricing/catalog');
    return res.data;
  },

  getVehicleCategories: async () => {
    const res = await axiosClient.get<ApiResponse<VehicleCategory[]>>('/admin/pricing/vehicles');
    return res.data;
  },
  upsertVehicleCategory: async (payload: Partial<VehicleCategory>) => {
    const res = await axiosClient.post<ApiResponse<VehicleCategory>>('/admin/pricing/vehicles', payload);
    return res.data;
  },
  deleteVehicleCategory: async (id: string) => {
    const res = await axiosClient.delete<ApiResponse<any>>(`/admin/pricing/vehicles/${id}`);
    return res.data;
  },

  getUnits: async () => {
    const res = await axiosClient.get<ApiResponse<Unit[]>>('/admin/pricing/units');
    return res.data;
  },
  upsertUnit: async (payload: Partial<Unit>) => {
    const res = await axiosClient.post<ApiResponse<Unit>>('/admin/pricing/units', payload);
    return res.data;
  },
  deleteUnit: async (id: string) => {
    const res = await axiosClient.delete<ApiResponse<any>>(`/admin/pricing/units/${id}`);
    return res.data;
  },

  getMaterials: async () => {
    const res = await axiosClient.get<ApiResponse<MaterialCategory[]>>('/admin/pricing/materials');
    return res.data;
  },
  upsertMaterialCategory: async (payload: Partial<MaterialCategory>) => {
    const res = await axiosClient.post<ApiResponse<MaterialCategory>>('/admin/pricing/materials', payload);
    return res.data;
  },
  deleteMaterialCategory: async (id: string) => {
    const res = await axiosClient.delete<ApiResponse<any>>(`/admin/pricing/materials/${id}`);
    return res.data;
  },

  getItemRates: async () => {
    const res = await axiosClient.get<ApiResponse<ItemRate[]>>('/admin/pricing/rates');
    return res.data;
  },
  upsertItemRate: async (payload: Partial<ItemRate>) => {
    const res = await axiosClient.post<ApiResponse<ItemRate>>('/admin/pricing/rates', payload);
    return res.data;
  },
  deleteItemRate: async (id: string) => {
    const res = await axiosClient.delete<ApiResponse<any>>(`/admin/pricing/rates/${id}`);
    return res.data;
  },

  getTripRules: async () => {
    const res = await axiosClient.get<ApiResponse<TripRule[]>>('/admin/pricing/trip-rules');
    return res.data;
  },
  upsertTripRule: async (payload: { key: string; value: any }) => {
    const res = await axiosClient.post<ApiResponse<TripRule>>('/admin/pricing/trip-rules', payload);
    return res.data;
  },
  updateTripRulesBatch: async (rules: Record<string, any>) => {
    const res = await axiosClient.patch<ApiResponse<TripRule[]>>('/admin/pricing/trip-rules', { rules });
    return res.data;
  },

  previewQuote: async (payload: QuotePreviewPayload) => {
    const res = await axiosClient.post<ApiResponse<QuotePreviewResult>>('/admin/pricing/preview', payload);
    return res.data;
  },

  getPricingVersions: async () => {
    const res = await axiosClient.get<ApiResponse<PricingVersion[]>>('/admin/pricing/versions');
    return res.data;
  },
  createPricingVersion: async (notes?: string) => {
    const res = await axiosClient.post<ApiResponse<PricingVersion>>('/admin/pricing/versions', { notes });
    return res.data;
  },
  publishPricingVersion: async (id: string) => {
    const res = await axiosClient.post<ApiResponse<PricingVersion>>(`/admin/pricing/versions/${id}/publish`);
    return res.data;
  },

  getPricingAudit: async () => {
    const res = await axiosClient.get<ApiResponse<CatalogAuditItem[]>>('/admin/pricing/audit');
    return res.data;
  },

  getMarketPerformance: async () => {
    const res = await axiosClient.get<ApiResponse<MarketPerformanceData>>('/admin/pricing/market-performance');
    return res.data;
  },

  sendNotification: async (payload: { title: string; body: string; role?: string; targetUserId?: string }) => {
    const res = await axiosClient.post<ApiResponse<any>>('/admin/notifications/send', payload);
    return res.data;
  },

  getAuditLogs: async (params?: { page?: number; limit?: number; action?: string; targetType?: string }) => {
    const res = await axiosClient.get<PaginatedResponse<AuditLogItem>>('/admin/audit-logs', { params });
    return res.data;
  },

  getExportUrl: (entity: string, format: string = 'csv') => {
    return `${axiosClient.defaults.baseURL}/admin/exports/${entity}?format=${format}`;
  },
};
