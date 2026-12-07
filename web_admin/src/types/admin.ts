export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message?: string;
  data: T[];
  meta: PaginationMeta;
}

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: 'admin';
  status?: string;
}

export interface AuthTokens {
  access: {
    token: string;
    expires: string;
  };
  refresh: {
    token: string;
    expires: string;
  };
}

export interface LoginResponseData {
  user: AdminUser;
  tokens: AuthTokens;
}

export interface OverviewFleet {
  activeDrivers: number;
  totalDrivers: number;
  activeVehicles: number;
  totalVehicles: number;
}

export interface OverviewOperations {
  activeTrips: number;
  completedTrips: number;
  totalTrips: number;
}

export interface OverviewFinancials {
  totalRevenue: number;
  totalServiceFee: number;
  currency: string;
}

export interface OverviewPendingActions {
  pendingUserDocuments: number;
  pendingVehicleDocuments: number;
  pendingWithdrawals: number;
  openDisputes: number;
}

export interface OverviewAnalytics {
  fleet: OverviewFleet;
  operations: OverviewOperations;
  financials: OverviewFinancials;
  pendingActions: OverviewPendingActions;
}

export interface RevenueDataPoint {
  date: string;
  grossRevenue: number;
  netPlatformFee: number;
  tripCount?: number;
}

export interface RevenueAnalytics {
  range: string;
  totalRevenue: number;
  dataPoints: RevenueDataPoint[];
}

export interface WalletAccount {
  id?: string;
  userId?: string;
  balance: number;
  currency: string;
}

export interface UserItem {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: 'customer' | 'driver' | 'fleet_owner' | 'admin' | 'company';
  status: 'pending' | 'verified' | 'suspended' | 'rejected';
  profileImageUrl?: string | null;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt: string;
  walletAccount?: WalletAccount | null;
  customerProfile?: any;
  driverProfile?: any;
  companyProfile?: any;
}

export interface DriverItem {
  userId: string;
  organizationId?: string | null;
  nationalIdNumber?: string | null;
  licenseNumber?: string | null;
  approvalStatus: 'pending' | 'verified' | 'rejected' | 'suspended';
  onlineStatus: boolean;
  isEligibleForMatching: boolean;
  ratingAvg: number;
  ratingCount?: number;
  acceptedJobs?: number;
  totalOfferedJobs?: number;
  completedTrips: number;
  cancelledTrips: number;
  penaltyBalance: number;
  activeDispute?: boolean;
  insuranceExpiry?: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    fullName: string;
    phone: string;
    email: string;
    status: string;
    profileImageUrl?: string | null;
    createdAt?: string;
    walletAccount?: WalletAccount | null;
  };
  activeVehicle?: VehicleItem | null;
  organization?: OrganizationItem | null;
}

export interface DriverAnalytics {
  ratingAvg: number;
  completedTrips: number;
  cancelledTrips: number;
  acceptanceRate: number;
  totalEarnings: number;
  penaltyBalance: number;
}

export interface VehicleItem {
  id: string;
  organizationId?: string | null;
  ownerUserId?: string | null;
  plateNumber: string;
  vin?: string | null;
  vehicleType: string;
  brand?: string | null;
  model?: string | null;
  year?: number | null;
  capacityKg?: number | null;
  capacityM3?: number | null;
  status: 'active' | 'inactive' | 'maintenance' | 'retired';
  createdAt?: string;
  updatedAt?: string;
  ownerUser?: {
    id: string;
    fullName: string;
    phone: string;
    email: string;
  } | null;
  documents?: VehicleDocumentItem[];
}

export interface OrganizationItem {
  id: string;
  name: string;
  commercialRegistrationNumber?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  isVerified?: boolean;
  createdAt: string;
  updatedAt?: string;
  drivers?: any[];
  vehicles?: any[];
  _count?: {
    drivers?: number;
    vehicles?: number;
  };
}

export interface CompanyItem {
  userId: string;
  companyName: string;
  taxId?: string | null;
  businessSector?: string | null;
  contactPersonName?: string | null;
  contactPersonPhone?: string | null;
  createdAt: string;
  updatedAt?: string;
  user?: UserItem;
}

export interface UserDocumentItem {
  id: string;
  userId: string;
  type?: string;
  documentType?: string;
  side?: string;
  fileUrl?: string;
  documentUrl?: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  rejectionReason?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    role: string;
    status: string;
  };
}

export interface VehicleDocumentItem {
  id: string;
  vehicleId: string;
  type?: string;
  documentType?: string;
  fileUrl?: string;
  documentUrl?: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  expiresAt?: string | null;
  rejectionReason?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  vehicle?: {
    id: string;
    plateNumber: string;
    brand?: string | null;
    model?: string | null;
    vehicleType?: string | null;
  };
}

export interface LocationItem {
  id: string;
  addressLine1: string;
  addressLine2?: string | null;
  city?: string | null;
  region?: string | null;
  country?: string;
  latitude: number;
  longitude: number;
}

export interface FreightRequestItem {
  id: string;
  requestNo: string;
  customerUserId: string;
  pickupLocationId?: string;
  dropoffLocationId?: string;
  cargoType: string;
  cargoDescription?: string | null;
  weightKg?: number | null;
  volumeM3?: number | null;
  fragile?: boolean;
  requiresLiftgate?: boolean;
  estimatedPrice?: number | null;
  totalPrice?: number | null;
  serviceFee?: number | null;
  currency: string;
  status: 'draft' | 'pending' | 'scheduled' | 'matching' | 'in_transit' | 'delivered' | 'cancelled';
  createdAt: string;
  updatedAt: string;
  customer?: {
    id: string;
    fullName: string;
    phone: string;
    email: string;
  };
  pickupLocation?: LocationItem | null;
  dropoffLocation?: LocationItem | null;
  trip?: any | null;
  candidateOffers?: any[];
  matchRuns?: any[];
}

export interface TripItem {
  id: string;
  freightRequestId: string;
  assignedDriverUserId?: string | null;
  assignedVehicleId?: string | null;
  status: TripStatus;
  scheduledPickupAt?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  pickupConfirmedAt?: string | null;
  deliveryConfirmedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  freightRequest?: FreightRequestItem;
  assignedDriver?: {
    id: string;
    fullName: string;
    phone: string;
    email: string;
  } | null;
  assignedVehicle?: VehicleItem | null;
}

export type TripStatus =
  | 'scheduled'
  | 'assigned'
  | 'driver_arriving'
  | 'cargo_picked'
  | 'in_transit'
  | 'arrived_at_dropoff'
  | 'delivered'
  | 'cancelled';

export interface TripRouteData {
  polyline: [number, number][];
  distanceKm: number;
  durationMin: number;
  source: 'osrm_driving' | 'haversine_fallback';
  /** Road geometry for the pickup -> driver leg already driven, when it exists. */
  traversedPolyline?: [number, number][];
  traversedSource?: 'osrm_driving' | 'haversine_fallback';
}

export interface WalletItem {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    fullName: string;
    phone: string;
    email: string;
    role: string;
  };
}

export interface TransactionItem {
  id: string;
  walletId: string;
  amount: number;
  type: 'credit' | 'debit';
  category: 'trip_earning' | 'withdrawal' | 'bonus' | 'refund';
  description?: string | null;
  reference?: string | null;
  currency?: string;
  tripId?: string | null;
  createdAt: string;
  wallet?: {
    id: string;
    userId: string;
    balance: number;
    currency: string;
    user: {
      id: string;
      fullName: string;
      phone: string;
      email: string;
    };
  };
}

export interface WithdrawalItem {
  id: string;
  driverId: string;
  amount: number;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  method?: string | null;
  bankName?: string | null;
  accountNumber?: string | null;
  accountHolder?: string | null;
  phone?: string | null;
  bankDetails?: string | null;
  bankReference?: string | null;
  transactionId?: string | null;
  rejectionReason?: string | null;
  processedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  driver: {
    id: string;
    fullName: string;
    phone: string;
    email: string;
    walletAccount?: WalletAccount | null;
  };
}

export interface DisputeItem {
  id: string;
  tripId?: string | null;
  driverId?: string | null;
  customerId?: string | null;
  openedById?: string | null;
  openedByRole?: 'customer' | 'driver' | null;
  reason: string;
  description?: string | null;
  status: 'open' | 'investigating' | 'resolved' | 'rejected';
  resolutionNotes?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  trip?: TripItem | null;
  driver?: {
    id: string;
    fullName: string;
    phone: string;
    email: string;
  } | null;
  customer?: {
    id: string;
    fullName: string;
    phone: string;
    email: string;
  } | null;
  openedBy?: {
    id: string;
    fullName: string;
    phone: string;
    email: string;
    role?: string;
  } | null;
}

export interface SystemSettings {
  platformServiceFeePercentage: number;
  maxMatchingRadiusKm: number;
  baseFare: number;
  perKmRate: number;
  driverCancellationPenalty: number;
  otpExpiryMinutes: number;
}

export interface AuditLogItem {
  id: string;
  adminUserId: string;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  metadata?: any;
  createdAt: string;
  adminUser?: {
    id: string;
    fullName: string;
    email: string;
    phone?: string | null;
  };
}

export interface VehicleCategory {
  id: string;
  code: string;
  name: string;
  baseFare: number;
  minimumFare: number;
  perKmRate: number;
  defaultWeightKg?: number | null;
  defaultVolumeM3?: number | null;
  minimumVolumeM3?: number | null;
  minimumVolumeEnforcement?: 'BLOCK' | 'WARN' | 'OFF';
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Unit {
  id: string;
  code: string;
  name: string;
  symbol: string;
  allowDecimals: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface MaterialCategoryUnit {
  id?: string;
  materialCategoryId?: string;
  unitId: string;
  isDefault: boolean;
  kgPerUnit: number;
  m3PerUnit: number;
  unit?: Unit;
}

export interface MaterialCategory {
  id: string;
  parentId?: string | null;
  name: string;
  code: string;
  sortOrder: number;
  isActive: boolean;
  defaultUnitId?: string | null;
  units?: MaterialCategoryUnit[];
  children?: MaterialCategory[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ItemRateTier {
  id?: string;
  itemRateId?: string;
  minQty: number;
  maxQty?: number | null;
  rate: number;
}

export interface ItemRate {
  id: string;
  materialCategoryId: string;
  unitId: string;
  vehicleCategoryId?: string | null;
  rate: number;
  effectiveFrom?: string;
  effectiveTo?: string | null;
  isActive: boolean;
  tiers?: ItemRateTier[];
  materialCategory?: MaterialCategory;
  unit?: Unit;
  vehicleCategory?: VehicleCategory | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface TripRule {
  id: string;
  key: string;
  value: any;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PricingVersion {
  id: string;
  version: number;
  status: 'draft' | 'published' | 'archived';
  notes?: string | null;
  publishedAt?: string | null;
  publishedByUserId?: string | null;
  createdAt?: string;
}

export interface CatalogAuditItem {
  id: string;
  versionId?: string | null;
  entity: string;
  entityId?: string | null;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'PUBLISH' | 'RETIRE';
  oldValue?: any;
  newValue?: any;
  reason?: string | null;
  actorUserId?: string | null;
  createdAt: string;
}

export interface PricingCatalogData {
  vehicles: VehicleCategory[];
  units: Unit[];
  materials: MaterialCategory[];
  rates: ItemRate[];
  rules: TripRule[];
  versions: PricingVersion[];
}

export interface QuotePreviewItem {
  materialCategoryId: string;
  unitId: string;
  quantity: number;
}

export interface QuotePreviewPayload {
  vehicleCategory?: string;
  truckType?: string;
  distanceKm?: number;
  items: QuotePreviewItem[];
  services?: Record<string, boolean>;
  fragile?: boolean;
  requiresLiftgate?: boolean;
  roadCondition?: string | null;
  seasonal?: boolean;
  discount?: number;
}

export interface QuotePreviewResult {
  status: 'OK' | 'CAPACITY_EXCEEDED' | 'MANUAL_REVIEW';
  currency: string;
  pricingVersion: number;
  distanceKm: number;
  vehicleCategory?: {
    id: string;
    code: string;
    name: string;
  };
  breakdown: {
    base: number;
    distance: number;
    items: Array<{
      materialCategoryId: string;
      materialName: string;
      unitId: string;
      unitCode: string;
      quantity: number;
      appliedRate: number | null;
      lineTotal: number | null;
      rateSource: string;
    }>;
    services: number;
    adjustments: number;
    seasonal: number;
    discounts: number;
    subtotal: number;
    minimumApplied: boolean;
    vat: number;
    platformFee: number;
    total: number;
  };
  capacity?: {
    weightKg: number;
    volumeM3: number;
    maxWeightKg: number | null;
    maxVolumeM3: number | null;
    fits: boolean;
    reasons: string[];
  };
  warnings: string[];
  confidence: 'HIGH' | 'LOW';
}

export interface MarketPerformanceData {
  kpis: {
    totalQuotesRequested: number;
    totalTripsCompleted: number;
    conversionRate: number;
    overallAccuracyRatio: number;
  };
  categoryStats: Array<{
    vehicleCategoryId: string;
    code: string;
    name: string;
    completedTripsCount: number;
    avgEstimatedPrice: number | null;
    avgFinalPrice: number | null;
    accuracyRatio: number;
    meanPercentageError: number;
    status: 'optimal' | 'fair' | 'needs_calibration';
  }>;
}
