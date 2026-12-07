import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Download,
  RefreshCw,
  AlertTriangle,
  Info,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import { securityApi, type SecurityAuditLog } from '@/services/securityApi';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export const AuditLogsTab: React.FC = () => {
  const [logs, setLogs] = useState<SecurityAuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedLog, setSelectedLog] = useState<SecurityAuditLog | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await securityApi.getAuditLogs({ search, limit: 50 });
      setLogs(res.data || []);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [search]);

  const handleExportCsv = async () => {
    try {
      const blob = await securityApi.exportAuditLogsCsv();
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `yenechinet-audit-logs-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
    }
  };

  const getSeverityBadge = (severity?: string) => {
    const s = (severity || 'LOW').toUpperCase();
    if (s === 'HIGH' || s === 'CRITICAL') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-400 border border-red-200 dark:border-red-900">
          <ShieldAlert className="w-3 h-3" />
          {s}
        </span>
      );
    }
    if (s === 'MEDIUM') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400 border border-amber-200 dark:border-amber-900">
          <AlertTriangle className="w-3 h-3" />
          {s}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
        <CheckCircle2 className="w-3 h-3" />
        {s}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-card border rounded-xl p-4 shadow-sm">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action, target ID, actor..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchLogs}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={handleExportCsv}
            className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Download className="w-4 h-4" />
            Export CSV Audit Trail
          </Button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 border-b text-xs font-semibold uppercase text-muted-foreground tracking-wider">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-muted-foreground">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                    Loading encrypted audit trail...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-muted-foreground">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    No audit logs recorded for this criteria.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const severity = log.metadata?.severity || 'LOW';
                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-muted/40 transition-colors cursor-pointer"
                      onClick={() => setSelectedLog(log)}
                    >
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap font-mono">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        <div>
                          <span>{log.adminUser?.fullName || 'System Automated'}</span>
                          <span className="block text-xs text-muted-foreground">
                            {log.adminUser?.email || 'system.internal'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-block px-2 py-0.5 rounded font-mono text-xs font-medium bg-muted border">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        <span className="font-semibold text-foreground">{log.targetType || 'N/A'}</span>
                        {log.targetId && ` · ${log.targetId.slice(0, 8)}...`}
                      </td>
                      <td className="px-4 py-3">{getSeverityBadge(severity)}</td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm" className="h-7 text-xs">
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Detail Modal */}
      {selectedLog && (
        <Dialog open={Boolean(selectedLog)} onOpenChange={() => setSelectedLog(null)}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Info className="w-5 h-5 text-primary" />
                Audit Trail Event Details
              </DialogTitle>
              <DialogDescription>
                Immutable record identifier: {selectedLog.id}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-muted/40 p-3 rounded-lg border">
                  <span className="block text-xs text-muted-foreground">Action</span>
                  <span className="font-mono font-semibold">{selectedLog.action}</span>
                </div>
                <div className="bg-muted/40 p-3 rounded-lg border">
                  <span className="block text-xs text-muted-foreground">Timestamp</span>
                  <span className="font-mono font-semibold">
                    {new Date(selectedLog.createdAt).toISOString()}
                  </span>
                </div>
                <div className="bg-muted/40 p-3 rounded-lg border">
                  <span className="block text-xs text-muted-foreground">Actor</span>
                  <span className="font-semibold">
                    {selectedLog.adminUser?.fullName || 'System Automated'}
                  </span>
                </div>
                <div className="bg-muted/40 p-3 rounded-lg border">
                  <span className="block text-xs text-muted-foreground">Target</span>
                  <span className="font-semibold">
                    {selectedLog.targetType} {selectedLog.targetId ? `(${selectedLog.targetId})` : ''}
                  </span>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                  Metadata & Event Context
                </span>
                <pre className="p-3 bg-muted rounded-lg text-xs font-mono overflow-x-auto border max-h-60">
                  {JSON.stringify(selectedLog.metadata || {}, null, 2)}
                </pre>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
