import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/translations';
import Layout from '@/components/Layout';
import {
  Settings,
  Moon,
  Sun,
  Globe,
  Save,
  CheckCircle2,
  User,
  Shield,
  LogOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  const { user, settings, updateSettings, logout, lang } = useApp();
  const [saved, setSaved] = useState(false);
  const isLtr = settings.language === 'en';

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const toggleDarkMode = () => {
    updateSettings({ darkMode: !settings.darkMode });
  };

  const toggleLanguage = () => {
    updateSettings({ language: settings.language === 'ar' ? 'en' : 'ar' });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className={`flex items-center gap-3 ${isLtr ? '' : 'flex-row-reverse'}`}>
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Settings className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">{t(lang, 'settings')}</h1>
            <p className="text-muted-foreground text-sm">
              {lang === 'ar' ? 'تخصيص تجربتك' : 'Customize your experience'}
            </p>
          </div>
        </div>

        {/* Profile section */}
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/30">
            <h2 className={`font-semibold flex items-center gap-2 text-sm ${isLtr ? '' : 'flex-row-reverse'}`}>
              <User className="w-4 h-4 text-primary" />
              {t(lang, 'profileInfo')}
            </h2>
          </div>
          <div className="p-6">
            <div className={`flex items-center gap-4 ${isLtr ? '' : 'flex-row-reverse'}`}>
              <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xl font-bold flex-shrink-0">
                {user?.fullName.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-lg">{user?.fullName}</p>
                <p className="text-sm text-muted-foreground">
                  {user?.role === 'student' ? t(lang, 'student') : t(lang, 'parent')}
                </p>
                {user?.email && (
                  <p className="text-xs text-muted-foreground mt-1" dir="ltr">{user.email}</p>
                )}
                {user?.phone && (
                  <p className="text-xs text-muted-foreground mt-1" dir="ltr">{user.phone}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Appearance section */}
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/30">
            <h2 className={`font-semibold flex items-center gap-2 text-sm ${isLtr ? '' : 'flex-row-reverse'}`}>
              <Moon className="w-4 h-4 text-primary" />
              {lang === 'ar' ? 'المظهر' : 'Appearance'}
            </h2>
          </div>

          {/* Dark mode */}
          <div className="p-6 space-y-4">
            <div
              className={`flex items-center justify-between p-4 rounded-xl bg-muted/40 cursor-pointer hover:bg-muted/60 transition-colors ${isLtr ? '' : 'flex-row-reverse'}`}
              onClick={toggleDarkMode}
              data-testid="toggle-dark-mode"
            >
              <div className={`flex items-center gap-3 ${isLtr ? '' : 'flex-row-reverse'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${settings.darkMode ? 'bg-indigo-500/20' : 'bg-yellow-400/20'}`}>
                  {settings.darkMode
                    ? <Moon className="w-5 h-5 text-indigo-400" />
                    : <Sun className="w-5 h-5 text-yellow-500" />
                  }
                </div>
                <div>
                  <p className="font-semibold text-sm">
                    {settings.darkMode ? t(lang, 'darkMode') : t(lang, 'lightMode')}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {settings.darkMode
                      ? (lang === 'ar' ? 'الوضع الداكن مفعّل' : 'Dark mode is enabled')
                      : (lang === 'ar' ? 'الوضع الفاتح مفعّل' : 'Light mode is enabled')
                    }
                  </p>
                </div>
              </div>
              {/* Toggle switch */}
              <div className={`relative w-12 h-6 rounded-full transition-colors ${settings.darkMode ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${settings.darkMode ? (isLtr ? 'left-7' : 'left-1') : (isLtr ? 'left-1' : 'left-7')}`} />
              </div>
            </div>
          </div>
        </div>

        {/* Language section */}
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/30">
            <h2 className={`font-semibold flex items-center gap-2 text-sm ${isLtr ? '' : 'flex-row-reverse'}`}>
              <Globe className="w-4 h-4 text-primary" />
              {t(lang, 'language')}
            </h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-3">
              {/* Arabic */}
              <div
                className={`role-card p-4 rounded-xl border-2 flex flex-col items-center gap-2 ${settings.language === 'ar' ? 'selected' : 'border-border'}`}
                onClick={() => settings.language !== 'ar' && toggleLanguage()}
                data-testid="btn-lang-ar"
              >
                <span className="text-2xl">🇸🇦</span>
                <span className="text-sm font-semibold">{t(lang, 'arabic')}</span>
                {settings.language === 'ar' && (
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                )}
              </div>
              {/* English */}
              <div
                className={`role-card p-4 rounded-xl border-2 flex flex-col items-center gap-2 ${settings.language === 'en' ? 'selected' : 'border-border'}`}
                onClick={() => settings.language !== 'en' && toggleLanguage()}
                data-testid="btn-lang-en"
              >
                <span className="text-2xl">🇺🇸</span>
                <span className="text-sm font-semibold">{t(lang, 'english')}</span>
                {settings.language === 'en' && (
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Campaign info */}
        <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/30">
            <h2 className={`font-semibold flex items-center gap-2 text-sm ${isLtr ? '' : 'flex-row-reverse'}`}>
              <Shield className="w-4 h-4 text-primary" />
              {lang === 'ar' ? 'عن الحملة' : 'About Campaign'}
            </h2>
          </div>
          <div className="p-6 space-y-3 text-sm text-muted-foreground">
            <p className="leading-relaxed">{t(lang, 'campaignGoalText')}</p>
            <div className="flex items-center gap-2 pt-2">
              <div className="pulse-dot" />
              <span className="text-xs">{lang === 'ar' ? 'الإصدار 1.0.0 - أمان ورحمة' : 'Version 1.0.0 - Aman Wa Rahma'}</span>
            </div>
          </div>
        </div>

        {/* Save button */}
        <Button
          className={`w-full h-12 gap-2 btn-primary-gradient text-primary-foreground font-semibold ${isLtr ? '' : 'flex-row-reverse'}`}
          onClick={handleSave}
          data-testid="btn-save-settings"
        >
          {saved ? (
            <>
              <CheckCircle2 className="w-5 h-5" />
              {t(lang, 'settingsSaved')}
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              {t(lang, 'saveSettings')}
            </>
          )}
        </Button>

        {/* Logout */}
        <Button
          variant="outline"
          className={`w-full h-12 gap-2 text-destructive border-destructive/30 hover:bg-destructive/10 hover:border-destructive ${isLtr ? '' : 'flex-row-reverse'}`}
          onClick={logout}
          data-testid="btn-logout-settings"
        >
          <LogOut className="w-5 h-5" />
          {t(lang, 'logout')}
        </Button>
      </div>
    </Layout>
  );
}
