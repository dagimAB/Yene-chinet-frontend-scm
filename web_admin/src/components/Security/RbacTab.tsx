import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Check,
  X,
  UserCheck,
  Clock,
  Send,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import {
  securityApi,
  type RoleMatrixItem,
  type RoleChangeRequest,
} from '@/services/securityApi';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export const RbacTab: React.FC = () => {
  const [matrix, setMatrix] = useState<RoleMatrixItem[]>([]);
  const [requests, setRequests] = useState<RoleChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form state
  const [targetUserId, setTargetUserId] = useState('');
  const [requestedRole, setRequestedRole] = useState('admin');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [m, r] = await Promise.all([
        securityApi.getRoleMatrix(),
        securityApi.getRoleRequests(),
      ]);
      setMatrix(m || []);
      setRequests(r || []);
    } catch (err) {
      console.error('Failed to load RBAC data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserId || !reason) return;
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      await securityApi.requestRoleChange({
        targetUserId,
        requestedRole,
        reason,
      });
      setSuccessMsg('Role change request submitted. Requires secondary administrator approval.');
      setIsModalOpen(false);
      setTargetUserId('');
      setReason('');
      fetchData();
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (requestId: string, approved: boolean) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await securityApi.approveRoleChange({ requestId, approved });
      setSuccessMsg(res.message);
      fetchData();
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message ||
          'Failed to process role change. Note: Separation of Duties prevents approving your own request.'
      );
    }
  };

  return (
    <div className="space-y-8">
      {/* Notifications */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{errorMsg}</p>
        </div>
      )}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{successMsg}</p>
        </div>
      )}

      {/* Separation of Duties Banner */}
      <div className="bg-gradient-to-r from-blue-900/10 via-indigo-900/10 to-purple-900/10 border border-blue-200 dark:border-blue-900/50 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <h3 className="font-bold text-lg">Separation of Duties (SoD) Protocol</h3>
            </div>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Per ISO 27001 and NIST SP 800-53 standards, privileged role assignments cannot be
              requested and approved by the same administrator. Any role change requires a two-person
              verification rule before taking effect.
            </p>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            Request Role Elevation
          </Button>
        </div>
      </div>

      {/* Pending Approval Requests */}
      <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              Role Change Approval Queue
            </h3>
            <p className="text-xs text-muted-foreground">
              Dual-control validation for privilege changes across YeneChinet users.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={fetchData} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>

        {requests.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground border rounded-xl bg-muted/20">
            No pending role elevation requests in the queue.
          </div>
        ) : (
          <div className="divide-y border rounded-xl overflow-hidden">
            {requests.map((req) => (
              <div
                key={req.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-background hover:bg-muted/30 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{req.targetUserName || 'User'}</span>
                    <span className="text-xs text-muted-foreground">({req.targetUserEmail || req.targetUserId})</span>
                    <span className="text-xs px-2 py-0.5 rounded font-mono bg-muted border">
                      {req.currentRole} &rarr;{' '}
                      <span className="font-bold text-primary">{req.requestedRole}</span>
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        req.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400'
                          : req.status === 'REJECTED'
                          ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">Justification:</span> {req.reason}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Requested by: <span className="font-medium">{req.requesterName}</span> on{' '}
                    {new Date(req.createdAt).toLocaleString()}
                  </p>
                </div>

                {req.status === 'PENDING_APPROVAL' && (
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-900"
                      onClick={() => handleApprove(req.id, false)}
                    >
                      <X className="w-4 h-4 mr-1" />
                      Reject
                    </Button>
                    <Button
                      size="sm"
                      className="bg-emerald-600 text-white hover:bg-emerald-700"
                      onClick={() => handleApprove(req.id, true)}
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Approve (Sign Off)
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Role Matrix */}
      <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-4">
        <div>
          <h3 className="font-bold text-base flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-primary" />
            Least-Privilege Role Permission Matrix
          </h3>
          <p className="text-xs text-muted-foreground">
            Granular permissions granted per organizational responsibility.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border rounded-xl overflow-hidden">
            <thead className="bg-muted/60 border-b text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Permission Key</th>
                {matrix.map((m) => (
                  <th key={m.role} className="px-4 py-3 text-center whitespace-nowrap">
                    {m.displayName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {[
                { key: 'manage_users', label: 'User & Organization Admin' },
                { key: 'view_audit_logs', label: 'View Security Audit Logs' },
                { key: 'approve_role_changes', label: 'Approve Role Elevations' },
                { key: 'trigger_backups', label: 'Trigger System Backups' },
                { key: 'configure_security', label: 'Modify Security Policies' },
                { key: 'override_pricing', label: 'Pricing Engine Control' },
                { key: 'resolve_disputes', label: 'Arbitrate Disputes' },
              ].map((perm) => (
                <tr key={perm.key} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 font-medium">
                    <span>{perm.label}</span>
                    <span className="block text-xs font-mono text-muted-foreground">{perm.key}</span>
                  </td>
                  {matrix.map((m) => {
                    const granted = m.permissions.find((p) => p.name === perm.key)?.granted;
                    return (
                      <td key={m.role} className="px-4 py-3 text-center">
                        {granted ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400">
                            <Check className="w-4 h-4" />
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-muted text-muted-foreground">
                            <X className="w-4 h-4 opacity-40" />
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Request Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Request Role Elevation</DialogTitle>
            <DialogDescription>
              Submit a formal privilege modification request under dual-custody governance.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateRequest} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                Target User UUID
              </label>
              <input
                type="text"
                required
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
                placeholder="e.g. 8a34...-482a..."
                className="w-full px-3 py-2 text-sm bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                Requested Target Role
              </label>
              <select
                value={requestedRole}
                onChange={(e) => setRequestedRole(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="admin">Super Administrator</option>
                <option value="company">Corporate Logistics Manager</option>
                <option value="fleet_owner">Fleet Owner</option>
                <option value="driver">Commercial Driver</option>
                <option value="customer">Customer / Shipper</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                Business Justification
              </label>
              <textarea
                required
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain the least-privilege necessity for this elevation..."
                className="w-full px-3 py-2 text-sm bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Request'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
