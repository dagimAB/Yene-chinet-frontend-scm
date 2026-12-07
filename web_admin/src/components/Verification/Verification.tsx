import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  ExternalLink,
  User,
  Truck,
  Eye,
  Loader2,
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import type { UserDocumentItem, VehicleDocumentItem } from '../../types/admin';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../ui/dialog';

export function Verification() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'userDocs' | 'vehicleDocs'>('userDocs');

  // Filter states
  const [userDocStatus, setUserDocStatus] = useState<string>('pending');
  const [vehicleDocStatus, setVehicleDocStatus] = useState<string>('pending');

  // Review Modals
  const [reviewUserDoc, setReviewUserDoc] = useState<UserDocumentItem | null>(null);
  const [reviewVehicleDoc, setReviewVehicleDoc] = useState<VehicleDocumentItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [expiryDate, setExpiryDate] = useState<string>('');

  // Fetch User Documents
  const {
    data: userDocsResponse,
    isLoading: isUserDocsLoading,
  } = useQuery({
    queryKey: ['admin-user-docs', userDocStatus],
    queryFn: () => adminApi.getUserDocuments({ status: userDocStatus === 'all' ? undefined : userDocStatus }),
  });

  // Fetch Vehicle Documents
  const {
    data: vehicleDocsResponse,
    isLoading: isVehicleDocsLoading,
  } = useQuery({
    queryKey: ['admin-vehicle-docs', vehicleDocStatus],
    queryFn: () => adminApi.getVehicleDocuments({ status: vehicleDocStatus === 'all' ? undefined : vehicleDocStatus }),
  });

  // User Document Mutation
  const userDocMutation = useMutation({
    mutationFn: ({
      id,
      status,
      rejectionReason,
    }: {
      id: string;
      status: 'approved' | 'rejected' | 'pending' | 'expired';
      rejectionReason?: string;
    }) => adminApi.reviewUserDocument(id, { status, rejectionReason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-user-docs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setReviewUserDoc(null);
      setRejectionReason('');
    },
  });

  // Vehicle Document Mutation
  const vehicleDocMutation = useMutation({
    mutationFn: ({
      id,
      status,
      expiresAt,
      rejectionReason,
    }: {
      id: string;
      status: 'approved' | 'rejected' | 'pending' | 'expired';
      expiresAt?: string;
      rejectionReason?: string;
    }) => adminApi.reviewVehicleDocument(id, { status, expiresAt, rejectionReason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-vehicle-docs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setReviewVehicleDoc(null);
      setRejectionReason('');
    },
  });

  const userDocs = userDocsResponse?.data || [];
  const vehicleDocs = vehicleDocsResponse?.data || [];

  const formatDocType = (doc?: { type?: string; documentType?: string } | null) => {
    const t = doc?.type || doc?.documentType || 'Document';
    return String(t).replace(/_/g, ' ');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            KYC & Document Verification Hub
          </h1>
          <p className="text-sm text-muted-foreground">
            Review driver national IDs, driving licenses, and commercial vehicle registrations.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setActiveTab('userDocs')}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-all ${
            activeTab === 'userDocs'
              ? 'border-amber-500 text-amber-600 dark:text-amber-400'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <User className="h-4 w-4" />
          <span>Driver & User Documents</span>
          {userDocs.length > 0 && userDocStatus === 'pending' && (
            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-600 dark:text-amber-400">
              {userDocs.length} pending
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('vehicleDocs')}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-all ${
            activeTab === 'vehicleDocs'
              ? 'border-amber-500 text-amber-600 dark:text-amber-400'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Truck className="h-4 w-4" />
          <span>Vehicle Inspection & Insurance</span>
          {vehicleDocs.length > 0 && vehicleDocStatus === 'pending' && (
            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-600 dark:text-amber-400">
              {vehicleDocs.length} pending
            </span>
          )}
        </button>
      </div>

      {/* Tab 1: Driver Documents */}
      {activeTab === 'userDocs' && (
        <Card className="rounded-2xl border bg-card/60 shadow-sm backdrop-blur-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base font-bold">User KYC Queue</CardTitle>
              <select
                value={userDocStatus}
                onChange={(e) => setUserDocStatus(e.target.value)}
                className="h-10 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
              >
                <option value="pending">Pending Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="expired">Expired</option>
                <option value="all">All Documents</option>
              </select>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-y border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3">Applicant / Driver</th>
                    <th className="px-6 py-3">Document Type</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Rejection Reason</th>
                    <th className="px-6 py-3">Submitted</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y border-border">
                  {isUserDocsLoading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8">
                        <Skeleton className="h-6 w-full" />
                      </td>
                    </tr>
                  ) : userDocs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500 opacity-80 mb-2" />
                        <p className="text-sm font-medium">All user documents verified! No pending items.</p>
                      </td>
                    </tr>
                  ) : (
                    userDocs.map((doc) => (
                      <tr key={doc.id} className="hover:bg-muted/30">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-foreground">{doc.user?.fullName || 'User'}</div>
                          <div className="text-xs text-muted-foreground">{doc.user?.email || doc.userId}</div>
                        </td>
                        <td className="px-6 py-4 font-medium capitalize">
                          <span>{formatDocType(doc)}</span>
                          {doc.side && (
                            <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                              {doc.side}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                              doc.status === 'approved'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : doc.status === 'rejected'
                                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {doc.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-muted-foreground max-w-[220px]">
                          {doc.rejectionReason || '—'}
                        </td>
                        <td className="px-6 py-4 text-xs text-muted-foreground">
                          {new Date(doc.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {doc.status === 'rejected' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => userDocMutation.mutate({ id: doc.id, status: 'pending' })}
                                disabled={userDocMutation.isPending}
                                className="h-8 px-2.5 text-xs"
                              >
                                Re-open
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setReviewUserDoc(doc);
                                setRejectionReason(doc.rejectionReason || '');
                              }}
                              className="h-8 px-2.5 text-xs"
                            >
                              <Eye className="mr-1.5 h-3.5 w-3.5" />
                              Review
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Vehicle Documents */}
      {activeTab === 'vehicleDocs' && (
        <Card className="rounded-2xl border bg-card/60 shadow-sm backdrop-blur-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base font-bold">Vehicle Documentation Queue</CardTitle>
              <select
                value={vehicleDocStatus}
                onChange={(e) => setVehicleDocStatus(e.target.value)}
                className="h-10 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground focus:border-amber-500 focus:outline-none"
              >
                <option value="pending">Pending Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="expired">Expired</option>
                <option value="all">All Documents</option>
              </select>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-y border-border bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-6 py-3">Vehicle Plate</th>
                    <th className="px-6 py-3">Document Type</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Rejection Reason</th>
                    <th className="px-6 py-3">Expiry Date</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y border-border">
                  {isVehicleDocsLoading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8">
                        <Skeleton className="h-6 w-full" />
                      </td>
                    </tr>
                  ) : vehicleDocs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500 opacity-80 mb-2" />
                        <p className="text-sm font-medium">No vehicle documents pending verification.</p>
                      </td>
                    </tr>
                  ) : (
                    vehicleDocs.map((doc) => (
                      <tr key={doc.id} className="hover:bg-muted/30">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-foreground font-mono">
                            {doc.vehicle?.plateNumber || doc.vehicleId}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {doc.vehicle?.brand} {doc.vehicle?.model}
                          </div>
                        </td>
                        <td className="px-6 py-4 font-medium capitalize">
                          {formatDocType(doc)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                              doc.status === 'approved'
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : doc.status === 'rejected'
                                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {doc.status || 'pending'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-muted-foreground max-w-[220px]">
                          {doc.rejectionReason || '—'}
                        </td>
                        <td className="px-6 py-4 text-xs text-muted-foreground">
                          {doc.expiresAt ? new Date(doc.expiresAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {doc.status === 'rejected' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => vehicleDocMutation.mutate({ id: doc.id, status: 'pending' })}
                                disabled={vehicleDocMutation.isPending}
                                className="h-8 px-2.5 text-xs"
                              >
                                Re-open
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setReviewVehicleDoc(doc);
                                setRejectionReason(doc.rejectionReason || '');
                              }}
                              className="h-8 px-2.5 text-xs"
                            >
                              <Eye className="mr-1.5 h-3.5 w-3.5" />
                              Review
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* User Document Review Modal */}
      {reviewUserDoc && (
        <Dialog open={!!reviewUserDoc} onOpenChange={() => setReviewUserDoc(null)}>
          <DialogContent className="max-w-xl rounded-2xl">
            <DialogHeader>
              <DialogTitle>Review Driver / User Document</DialogTitle>
              <DialogDescription>
                Document Type: <span className="font-semibold text-foreground capitalize">{formatDocType(reviewUserDoc)}</span>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-sm">
              <div className="rounded-xl border border-border bg-muted/40 p-3 text-xs space-y-1">
                <p><span className="text-muted-foreground">Applicant:</span> <strong className="text-foreground">{reviewUserDoc.user?.fullName || 'User'}</strong></p>
                <p><span className="text-muted-foreground">Email:</span> {reviewUserDoc.user?.email || '—'}</p>
                <p><span className="text-muted-foreground">Phone:</span> {reviewUserDoc.user?.phone || '—'}</p>
              </div>

              {/* Document Image Preview or Link */}
              <div className="rounded-xl border border-border bg-slate-950 p-4 text-center">
                {(reviewUserDoc.fileUrl || reviewUserDoc.documentUrl) ? (
                  <div className="space-y-2">
                    <img
                      src={reviewUserDoc.fileUrl || reviewUserDoc.documentUrl}
                      alt="Document Preview"
                      className="mx-auto max-h-60 rounded-lg object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <a
                      href={reviewUserDoc.fileUrl || reviewUserDoc.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-amber-500 hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Open full document in new tab
                    </a>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Document file URL pending upload</p>
                )}
              </div>

              {/* Rejection input */}
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">
                  Rejection Reason (Required only if rejecting)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Blurry photo, expired license, wrong document type"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs"
                />
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button
                variant="destructive"
                onClick={() =>
                  userDocMutation.mutate({
                    id: reviewUserDoc.id,
                    status: 'rejected',
                    rejectionReason: rejectionReason || 'Document did not meet verification criteria',
                  })
                }
                disabled={userDocMutation.isPending}
              >
                Reject Document
              </Button>
              <Button
                onClick={() =>
                  userDocMutation.mutate({
                    id: reviewUserDoc.id,
                    status: 'approved',
                  })
                }
                disabled={userDocMutation.isPending}
                className="bg-emerald-600 font-semibold text-white hover:bg-emerald-500"
              >
                {userDocMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Approve & Verify'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Vehicle Document Review Modal */}
      {reviewVehicleDoc && (
        <Dialog open={!!reviewVehicleDoc} onOpenChange={() => setReviewVehicleDoc(null)}>
          <DialogContent className="max-w-xl rounded-2xl">
            <DialogHeader>
              <DialogTitle>Review Vehicle Document</DialogTitle>
              <DialogDescription>
                Plate: <span className="font-semibold text-foreground">{reviewVehicleDoc.vehicle?.plateNumber || reviewVehicleDoc.vehicleId}</span> ({formatDocType(reviewVehicleDoc)})
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">
                    Document Expiration Date
                  </label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase text-muted-foreground">
                    Rejection Reason
                  </label>
                  <input
                    type="text"
                    placeholder="If rejecting..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-xs"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-border bg-slate-950 p-4 text-center">
                {(reviewVehicleDoc.fileUrl || reviewVehicleDoc.documentUrl) ? (
                  <div className="space-y-2">
                    <img
                      src={reviewVehicleDoc.fileUrl || reviewVehicleDoc.documentUrl}
                      alt="Vehicle Doc Preview"
                      className="mx-auto max-h-60 rounded-lg object-contain"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <a
                      href={reviewVehicleDoc.fileUrl || reviewVehicleDoc.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-amber-500 hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> View document file
                    </a>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Document file URL pending preview</p>
                )}
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button
                variant="destructive"
                onClick={() =>
                  vehicleDocMutation.mutate({
                    id: reviewVehicleDoc.id,
                    status: 'rejected',
                    rejectionReason: rejectionReason || 'Document expired or illegible',
                  })
                }
                disabled={vehicleDocMutation.isPending}
              >
                Reject
              </Button>
              <Button
                onClick={() =>
                  vehicleDocMutation.mutate({
                    id: reviewVehicleDoc.id,
                    status: 'approved',
                    expiresAt: expiryDate ? new Date(expiryDate).toISOString() : undefined,
                  })
                }
                disabled={vehicleDocMutation.isPending}
                className="bg-emerald-600 font-semibold text-white hover:bg-emerald-500"
              >
                {vehicleDocMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Approve Document'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
