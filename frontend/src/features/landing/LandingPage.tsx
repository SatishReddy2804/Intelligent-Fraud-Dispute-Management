import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { ThemeControls } from '@/components/ui/ThemeControls';
import { useAuth } from '@/services/auth/AuthProvider';

export function LandingPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo subtitle="Intelligent Fraud & Dispute" />
          <div className="flex items-center gap-3">
            <ThemeControls />
            {isAuthenticated ? (
              <Link
                to={user?.hasStaffAccess ? '/ops' : '/portal'}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-95"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
              >
                Open Workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-95"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
              >
                Sign In
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-7"
            >
              <div
                className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Powered by ServiceNow Financial Operations
              </div>
              <h1
                className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.08]"
                style={{ color: 'var(--text-primary)' }}
              >
                Your Money Deserves Better Protection.
              </h1>
              <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Report suspicious transactions, resolve payment disputes, and track every investigation in real time
                through one secure banking experience.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/portal/report-fraud"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition-opacity hover:opacity-95"
                  style={{ backgroundColor: 'var(--status-danger)', color: '#ffffff' }}
                >
                  <ShieldAlert className="h-4 w-4" />
                  Report Fraud
                </Link>
                <Link
                  to="/portal/submit-dispute"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold shadow-sm transition-opacity hover:opacity-95"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
                >
                  <FileText className="h-4 w-4" />
                  Raise a Dispute
                </Link>
                <Link
                  to="/portal/cases"
                  className="surface-card inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors"
                  style={{ color: 'var(--text-primary)' }}
                >
                  <Search className="h-4 w-4" />
                  Track My Case
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" style={{ color: 'var(--status-success)' }} />
                  Masked account & card protection
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                  Explainable AI triage
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" style={{ color: 'var(--status-info)' }} />
                  Live SLA-backed resolution
                </span>
              </div>
            </motion.div>

            {/* Right Visual Summary Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="surface-elevated rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                      SafeTrace Lifecycle
                    </p>
                    <h2 className="text-base font-bold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                      Detect Faster. Investigate Smarter.
                    </h2>
                  </div>
                  <span
                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
                    style={{ backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success)' }}
                  >
                    Active Protection
                  </span>
                </div>

                {[
                  {
                    step: '01',
                    title: 'Select Transaction & Report',
                    desc: 'Choose an account and transaction directly from verified banking records.',
                  },
                  {
                    step: '02',
                    title: 'Automated Validation & AI Triage',
                    desc: 'Duplicate checks, risk scoring, and priority routing happen in seconds.',
                  },
                  {
                    step: '03',
                    title: 'Transparent Case Tracking',
                    desc: 'Follow every investigation milestone, upload evidence, and message specialists.',
                  },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3.5">
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      {item.step}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Protection Pillars */}
      <section className="border-t py-14" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: ShieldAlert,
                title: 'Rapid Fraud Escalation',
                body: 'Unauthorized transactions and missing cards are automatically prioritized and routed to Fraud Operations.',
              },
              {
                icon: CheckCircle2,
                title: 'Guided Dispute Intake',
                body: 'Support for duplicate charges, ATM cash failures, UPI/card payment errors, and incorrect amounts.',
              },
              {
                icon: Lock,
                title: 'Zero-Leakage Security',
                body: 'Only masked account numbers and last-four card digits are ever displayed, enforced by ServiceNow ACLs.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="surface-card rounded-2xl p-6">
                  <div
                    className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {card.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t py-6 text-center text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
        SafeTrace — Intelligent Fraud & Dispute Management Platform • ServiceNow Scope{' '}
        <span className="font-mono">x_1755386_safetr_0</span>
      </footer>
    </div>
  );
}
