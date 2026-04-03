import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/translations';
import {
  LayoutDashboard,
  Lightbulb,
  MessageSquare,
  BookOpen,
  Settings,
  LogOut,
  Menu,
  X,
  Shield,
  Heart,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const navItems = (lang: 'ar' | 'en') => [
  { href: '/dashboard', label: t(lang, 'dashboard'), icon: LayoutDashboard },
  { href: '/tips', label: t(lang, 'tips'), icon: Lightbulb },
  { href: '/complaints', label: t(lang, 'complaints'), icon: MessageSquare },
  { href: '/posts', label: t(lang, 'posts'), icon: BookOpen },
  { href: '/settings', label: t(lang, 'settings'), icon: Settings },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout, lang, settings } = useApp();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLtr = settings.language === 'en';

  return (
    <div className={`min-h-screen bg-background flex ${isLtr ? 'flex-row' : 'flex-row-reverse'}`}>
      {/* Sidebar */}
      <aside
        className={`
          hidden md:flex flex-col w-64 bg-sidebar border-border h-screen sticky top-0
          ${isLtr ? 'border-r' : 'border-l'}
        `}
      >
        {/* Logo */}
        <div className="p-6 flex flex-col items-center border-b border-sidebar-border">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-full hero-gradient flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="flex items-center gap-1">
              <Heart className="w-4 h-4 text-primary" />
            </div>
          </div>
          <h1 className="text-lg font-bold campaign-logo text-center">
            {t(lang, 'appName')}
          </h1>
          <p className="text-xs text-muted-foreground text-center mt-1">
            {t(lang, 'appSubtitle')}
          </p>
        </div>

        {/* User info */}
        {user && (
          <div className="px-4 py-3 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                {user.fullName.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{user.fullName}</p>
                <p className="text-xs text-muted-foreground">
                  {user.role === 'student' ? t(lang, 'student') : t(lang, 'parent')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems(lang).map(({ href, label, icon: Icon }) => {
            const isActive = location === href || (href !== '/dashboard' && location.startsWith(href));
            return (
              <Link key={href} href={href}>
                <div
                  className={`sidebar-item flex items-center gap-3 px-4 py-3 cursor-pointer ${isLtr ? '' : 'flex-row-reverse justify-end'} ${isActive ? 'active' : ''}`}
                  data-testid={`nav-${href.replace('/', '')}`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-sidebar-border">
          <Button
            variant="ghost"
            className={`w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10 ${isLtr ? '' : 'flex-row-reverse'}`}
            onClick={logout}
            data-testid="btn-logout"
          >
            <LogOut className="w-4 h-4" />
            {t(lang, 'logout')}
          </Button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside
        className={`
          md:hidden fixed top-0 z-50 h-full w-64 bg-sidebar flex flex-col transition-transform duration-300
          ${isLtr ? 'left-0' : 'right-0'}
          ${mobileOpen ? 'translate-x-0' : isLtr ? '-translate-x-full' : 'translate-x-full'}
        `}
      >
        <div className="p-4 flex items-center justify-between border-b border-sidebar-border">
          <h1 className="text-lg font-bold campaign-logo">{t(lang, 'appName')}</h1>
          <button onClick={() => setMobileOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems(lang).map(({ href, label, icon: Icon }) => {
            const isActive = location === href;
            return (
              <Link key={href} href={href}>
                <div
                  className={`sidebar-item flex items-center gap-3 px-4 py-3 cursor-pointer ${isLtr ? '' : 'flex-row-reverse justify-end'} ${isActive ? 'active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <Button
            variant="ghost"
            className={`w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10 ${isLtr ? '' : 'flex-row-reverse'}`}
            onClick={() => { logout(); setMobileOpen(false); }}
          >
            <LogOut className="w-4 h-4" />
            {t(lang, 'logout')}
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden sticky top-0 z-30 bg-background border-b border-border px-4 py-3 flex items-center justify-between">
          <button onClick={() => setMobileOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-base font-bold campaign-logo">{t(lang, 'appName')}</h1>
          <div className="w-6" />
        </header>

        <main className="flex-1 p-4 md:p-8 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
