import React, { useState } from 'react';
import {
  KeyRound,
  Lock,
  Smartphone,
  Unlock,
  Copy,
  Check,
  QrCode,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { securityApi } from '@/services/securityApi';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export const AuthSecurityTab: React.FC = () => {
  // Password testing state
  const [testPassword, setTestPassword] = useState('');

  // 2FA modal state
  const [mfaModalOpen, setMfaModalOpen] = useState(false);
  const [mfaData, setMfaData] = useState<{
    secret: string;
    otpauthUrl: string;
    backupCodes: string[];
  } | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  // Locked accounts state
  const [lockedAccounts, setLockedAccounts] = useState<any[]>([
    {
      userId: 'mock-user-4892',
      email: 'investor.demo@yenechinet.et',
      fullName: 'Abebe Bikila',
      failedAttempts: 5,
      lockoutUntil: new Date(Date.now() + 12 * 60 * 1000).toISOString(),
      reason: 'Exceeded maximum consecutive invalid password threshold',
    },
  ]);
  const [unlockSuccess, setUnlockSuccess] = useState('');

  // Password rules validation
  const rules = [
    { label: 'Minimum 12 characters', valid: testPassword.length >= 12 },
    { label: 'At least one uppercase letter (A-Z)', valid: /[A-Z]/.test(testPassword) },
    { label: 'At least one lowercase letter (a-z)', valid: /[a-z]/.test(testPassword) },
    { label: 'At least one numerical digit (0-9)', valid: /[0-9]/.test(testPassword) },
    { label: 'At least one special symbol (!@#$%^&*)', valid: /[^A-Za-z0-9]/.test(testPassword) },
  ];
  const passedRules = rules.filter((r) => r.valid).length;

  const handleGenerateMfa = async () => {
    try {
      const data = await securityApi.generateMfa();
      setMfaData(data);
      setMfaModalOpen(true);
    } catch (err) {
      console.error('Failed to generate MFA:', err);
    }
  };

  const handleUnlock = async (userId: string) => {
    try {
      await securityApi.unlockAccount(userId);
      setLockedAccounts((prev) => prev.filter((a) => a.userId !== userId));
      setUnlockSuccess(`Account ${userId} successfully unlocked and lockout counter cleared.`);
      setTimeout(() => setUnlockSuccess(''), 4000);
    } catch (err) {
      console.error('Unlock failed:', err);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  return (
    <div className="space-y-8">
      {unlockSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-900 dark:text-emerald-300 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-medium">{unlockSuccess}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Password Policy & Testing Card */}
        <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base">Enterprise Password Policy</h3>
              <p className="text-xs text-muted-foreground">
                NIST SP 800-63B compliant password complexity standards.
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <label className="block text-xs font-semibold uppercase text-muted-foreground">
              Test Password Complexity Evaluator
            </label>
            <input
              type="text"
              value={testPassword}
              onChange={(e) => setTestPassword(e.target.value)}
              placeholder="Type a password to test policy compliance..."
              className="w-full px-3 py-2 text-sm bg-background border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono"
            />
          </div>

          {/* Strength Bar */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Complexity Score:</span>
              <span className="font-bold">
                {passedRules === 5
                  ? 'Strong (Pass)'
                  : passedRules >= 3
                  ? 'Moderate'
                  : 'Weak (Rejected)'}
              </span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden flex gap-1">
              {[1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className={`h-full flex-1 transition-colors ${
                    idx <= passedRules
                      ? passedRules === 5
                        ? 'bg-emerald-500'
                        : passedRules >= 3
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                      : 'bg-transparent'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Checklist */}
          <div className="space-y-2 pt-1 text-xs">
            {rules.map((rule, idx) => (
              <div key={idx} className="flex items-center gap-2">
                {rule.valid ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-muted-foreground/30 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />
                  </div>
                )}
                <span className={rule.valid ? 'text-foreground font-medium' : 'text-muted-foreground'}>
                  {rule.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Multi-Factor Authentication (MFA / 2FA) */}
        <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base">Multi-Factor Authentication (MFA)</h3>
                <p className="text-xs text-muted-foreground">
                  Time-based One-Time Password (RFC 6238 TOTP)
                </p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              Enforce secondary hardware or software authenticator verification for all privileged
              administrator sessions. Compatible with Google Authenticator, Microsoft Authenticator, and 1Password.
            </p>

            <div className="p-4 rounded-xl bg-muted/40 border space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Algorithm:</span>
                <span className="font-mono font-semibold">HMAC-SHA1 (RFC 6238)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Time Window Step:</span>
                <span className="font-mono font-semibold">30 seconds</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Digit Length:</span>
                <span className="font-mono font-semibold">6 Digits</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Offline Recovery:</span>
                <span className="font-semibold text-emerald-600">8 One-Time Backup Codes</span>
              </div>
            </div>
          </div>

          <Button
            onClick={handleGenerateMfa}
            className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <QrCode className="w-4 h-4" />
            Configure / Re-enroll TOTP Authenticator
          </Button>
        </div>
      </div>

      {/* Account Lockout & Brute-Force Defense */}
      <div className="bg-card border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base">Brute-Force Defense & Account Lockout</h3>
              <p className="text-xs text-muted-foreground">
                Automated rate limiting and lockout mitigation against credential stuffing attacks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full font-mono bg-muted border">
              Threshold: <strong>5 attempts</strong>
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full font-mono bg-muted border">
              Duration: <strong>15 minutes</strong>
            </span>
          </div>
        </div>

        {/* Locked Accounts Table */}
        <div className="border rounded-xl overflow-hidden mt-4">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60 border-b text-xs font-semibold uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Locked User</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Failed Attempts</th>
                <th className="px-4 py-3">Lockout Remaining</th>
                <th className="px-4 py-3 text-right">Admin Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {lockedAccounts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-muted-foreground text-xs">
                    No accounts currently locked. System is clean.
                  </td>
                </tr>
              ) : (
                lockedAccounts.map((acc) => (
                  <tr key={acc.userId} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">
                      <span>{acc.fullName}</span>
                      <span className="block text-xs text-muted-foreground">{acc.email}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-red-600 dark:text-red-400">
                      {acc.reason}
                    </td>
                    <td className="px-4 py-3 font-mono text-center">
                      <span className="inline-block px-2 py-0.5 rounded bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400 font-bold text-xs">
                        {acc.failedAttempts} / 5
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                      {new Date(acc.lockoutUntil).toLocaleTimeString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-emerald-600 border-emerald-300 hover:bg-emerald-50 dark:border-emerald-900"
                        onClick={() => handleUnlock(acc.userId)}
                      >
                        <Unlock className="w-3.5 h-3.5 mr-1" />
                        Unlock Account
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MFA Enrollment Modal */}
      {mfaModalOpen && mfaData && (
        <Dialog open={mfaModalOpen} onOpenChange={setMfaModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                Setup Two-Factor Authentication
              </DialogTitle>
              <DialogDescription>
                Scan the QR code or manually enter the secret into your authenticator app.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 pt-2 text-center">
              {/* Secret Key Display */}
              <div className="bg-muted p-3 rounded-lg border font-mono text-xs break-all flex items-center justify-between gap-2">
                <span>{mfaData.secret}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2"
                  onClick={() => copyToClipboard(mfaData.secret)}
                >
                  {copiedSecret ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>

              {/* Emergency Backup Codes */}
              <div className="text-left">
                <span className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                  Emergency Recovery Backup Codes (One-Time Use)
                </span>
                <div className="grid grid-cols-2 gap-1.5 p-3 bg-muted/40 border rounded-lg font-mono text-xs">
                  {mfaData.backupCodes.map((code, idx) => (
                    <div key={idx} className="p-1 bg-background rounded border text-center font-bold">
                      {code}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <Button
                  className="w-full bg-primary text-primary-foreground"
                  onClick={() => setMfaModalOpen(false)}
                >
                  Complete Enrollment
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
