import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileSearch,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { ThemeControls } from '@/components/ui/ThemeControls';
import { useAuth } from '@/services/auth/AuthProvider';

const OPS_NAV = [
  { to: '/ops', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/ops/queue', label: 'Case Queue', icon: Layers },
  { to: '/ops/my-work', label: 'My Work', icon: Briefcase },
  { to: '/ops/fraud', label: 'Fraud Cases', icon: ShieldAlert },
  { to: '/ops/disputes', label: 'Dispute Cases', icon: Activity },
  { to: '/ops/case360', label: 'Case 360', icon: FileSearch },
  { to: '/ops/ai-triage', label: 'AI Triage', icon: Sparkles },
  { to: '/ops/tasks', label: 'Investigation Tasks', icon: CheckSquare },
  { to: '/ops/policies', label: 'Policy Knowledge', icon: BookOpen },
  { to: '/ops/sla', label: 'SLA Monitoring', icon: Clock },
  { to: '/ops/approvals', label: 'Approvals', icon: CheckSquare },
  { to: '/ops/communications', label: 'Communications', icon: MessageSquare },
  { to: '/ops/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/ops/settings', label: 'Settings', icon: Settings },
];

export function OperationsLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [caseSearch, setCaseSearch] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleQuickCaseJump = (e: React.FormEvent) => {
    e.preventDefault();
    const id = caseSearch.trim();
    if (id) {
      navigate(`/ops/case360/${encodeURIComponent(id)}`);
      setCaseSearch('');
    }
  };

  const currentTitle =
    OPS_NAV.find((n) => (n.end ? location.pathname === n.to : location.pathname.startsWith(n.to)))?.label ||
    'Operations Console';

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
        style={{ backgroundColor: 'var(--bg-sidebar)', borderColor: 'rgb(255 255 255 / 0.08)' }}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-white/10">
          {!collapsed ? (
            <Link to="/ops">
              <BrandLogo size="sm" subtitle="Operations" inverted />
            </Link>
          ) : (
            <Link to="/ops" className="mx-auto">
              <div
                className="h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
              >
                ST
              </div>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-md p-1 text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5" aria-label="Operations navigation">
          {OPS_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    isActive ? 'bg-white/12 text-white font-semibold' : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          {!collapsed && user?.hasCustomerAccess && (
            <Link
              to="/portal"
              className="mb-2 flex w-full items-center justify-center rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              Switch to Customer Portal
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside
            className="relative z-10 flex w-64 flex-col"
            style={{ backgroundColor: 'var(--bg-sidebar)' }}
          >
            <div className="flex h-16 items-center justify-between px-4 border-b border-white/10">
              <BrandLogo size="sm" subtitle="Operations" inverted />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
              {OPS_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium ${
                        isActive ? 'bg-white/12 text-white' : 'text-slate-300 hover:bg-white/8'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header
          className="sticky top-0 z-30 flex h-16 items-center justify-between border-b px-4 sm:px-6"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-surface) 90%, transparent)',
            borderColor: 'var(--border-subtle)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg border p-2 cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              aria-label="Open operations menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <div className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                SafeTrace Operations / {currentTitle}
              </div>
              <h1 className="text-sm font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <form onSubmit={handleQuickCaseJump} className="hidden md:block">
              <input
                type="search"
                value={caseSearch}
                onChange={(e) => setCaseSearch(e.target.value)}
                placeholder="Open Case 360 by sys_id..."
                aria-label="Open Case 360 by sys_id"
                className="w-56 rounded-lg border px-3 py-1.5 text-xs focus:outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </form>
            <ThemeControls compact />
            <div
              className="hidden sm:flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--status-success)' }} />
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                {user?.displayName}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
