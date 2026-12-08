import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { ThemeControls } from '@/components/ui/ThemeControls';
import { useAuth } from '@/services/auth/AuthProvider';
import { ApiClientError } from '@/services/api/client';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError('Enter your ServiceNow username and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(username.trim(), password);
      if (from) {
        navigate(from, { replace: true });
      } else if (user.hasStaffAccess) {
        navigate('/ops', { replace: true });
      } else {
        navigate('/portal', { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Unable to sign in. Please verify the integration server is running.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <header className="flex items-center justify-between px-6 py-4 max-w-7xl w-full mx-auto">
        <Link to="/">
          <BrandLogo subtitle="ServiceNow Banking" />
        </Link>
        <ThemeControls />
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="surface-elevated w-full max-w-md rounded-2xl p-7 sm:p-8">
          <div className="mb-6">
            <div
              className="mb-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Lock className="h-3 w-3" />
              ServiceNow Brasil Authenticated Session
            </div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Sign in to SafeTrace
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Use your authorized ServiceNow account. Customers are routed to the Banking Portal; operations staff are
              routed to the Operations Console.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs"
              style={{
                backgroundColor: 'var(--status-danger-bg)',
                borderColor: 'var(--status-danger)',
                color: 'var(--text-primary)',
              }}
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--status-danger)' }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--text-primary)' }}
              >
                ServiceNow Username
              </label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. customer.user or fraud.analyst"
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--text-primary)' }}
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying with ServiceNow...
                </>
              ) : (
                <>
                  Continue securely
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div
            className="mt-6 flex items-start gap-2.5 rounded-xl p-3 text-[11px] leading-relaxed"
            style={{ backgroundColor: 'var(--bg-surface-muted)', color: 'var(--text-secondary)' }}
          >
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--status-success)' }} />
            <span>
              Credentials are verified server-side against ServiceNow Brasil and never stored in browser storage or
              client environment variables.
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
