import { useState } from 'react';
import { useLocation } from 'wouter';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/translations';
import { storage, type User, type UserRole } from '@/lib/storage';
import { Shield, Heart, Globe, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type AuthMode = 'choose' | 'google' | 'phone' | 'phone-otp' | 'manual' | 'login';

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole | '';
  googleName: string;
  googleEmail: string;
  otp: string;
}

const INITIAL_FORM: FormState = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  role: '',
  googleName: '',
  googleEmail: '',
  otp: '',
};

function validateFullName(name: string): boolean {
  const parts = name.trim().split(/\s+/);
  return parts.length >= 3 && parts.every((p) => p.length > 1);
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone: string): boolean {
  return /^\+?[0-9]{9,15}$/.test(phone.replace(/\s/g, ''));
}

export default function AuthPage() {
  const { login, lang, settings, updateSettings } = useApp();
  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<AuthMode>('choose');
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<FormState & { general: string }>>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [generatedOtp] = useState(() => Math.floor(100000 + Math.random() * 900000).toString());
  const [phoneForOtp, setPhoneForOtp] = useState('');
  const [isLoginMode, setIsLoginMode] = useState(false);

  const isLtr = settings.language === 'en';

  const setField = (field: keyof FormState, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: '', general: '' }));
  };

  const validate = (fields: (keyof FormState)[], requireRole = false): boolean => {
    const newErrors: Partial<FormState & { general: string }> = {};
    let valid = true;

    if (fields.includes('fullName') && !validateFullName(form.fullName)) {
      newErrors.fullName = t(lang, 'errorFullName');
      valid = false;
    }
    if (fields.includes('email') && form.email && !validateEmail(form.email)) {
      newErrors.email = t(lang, 'errorEmail');
      valid = false;
    }
    if (fields.includes('email') && !form.email) {
      newErrors.email = t(lang, 'errorRequired');
      valid = false;
    }
    if (fields.includes('phone') && !validatePhone(form.phone)) {
      newErrors.phone = t(lang, 'errorPhone');
      valid = false;
    }
    if (fields.includes('password') && !form.password) {
      newErrors.password = t(lang, 'errorRequired');
      valid = false;
    }
    if (requireRole && !form.role) {
      newErrors.role = t(lang, 'errorRequired');
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleGoogleLogin = async () => {
    setErrors({});
    if (!validateFullName(form.googleName)) {
      setErrors({ googleName: t(lang, 'errorFullName') });
      return;
    }
    if (!validateEmail(form.googleEmail)) {
      setErrors({ googleEmail: t(lang, 'errorEmail') });
      return;
    }
    if (!form.role) {
      setErrors({ role: t(lang, 'errorRequired') });
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));

    const existing = storage.findUserByEmail(form.googleEmail);
    if (existing) {
      login(existing);
      setLocation('/dashboard');
      setLoading(false);
      return;
    }

    const user: User = {
      id: storage.generateId(),
      fullName: form.googleName,
      email: form.googleEmail,
      role: form.role as UserRole,
      loginMethod: 'google',
      createdAt: new Date().toISOString(),
    };
    storage.saveUser(user);
    login(user);
    setLocation('/dashboard');
    setLoading(false);
  };

  const handleSendOtp = async () => {
    if (!validatePhone(form.phone)) {
      setErrors({ phone: t(lang, 'errorPhone') });
      return;
    }
    if (!form.role) {
      setErrors({ role: t(lang, 'errorRequired') });
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setPhoneForOtp(form.phone);
    setLoading(false);
    setMode('phone-otp');
  };

  const handleVerifyOtp = async () => {
    if (form.otp !== generatedOtp) {
      setErrors({ otp: t(lang, 'errorOtp') });
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    const existing = storage.findUserByPhone(phoneForOtp);
    if (existing) {
      login(existing);
      setLocation('/dashboard');
      setLoading(false);
      return;
    }

    const user: User = {
      id: storage.generateId(),
      fullName: form.fullName || t(lang, lang === 'ar' ? 'student' : 'student'),
      phone: phoneForOtp,
      role: form.role as UserRole,
      loginMethod: 'phone',
      createdAt: new Date().toISOString(),
    };
    storage.saveUser(user);
    login(user);
    setLocation('/dashboard');
    setLoading(false);
  };

  const handleManualRegister = async () => {
    if (!validate(['fullName', 'email', 'password'], true)) return;

    const existing = storage.findUserByEmail(form.email);
    if (existing) {
      setErrors({ general: t(lang, 'errorDuplicate') });
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    const user: User = {
      id: storage.generateId(),
      fullName: form.fullName,
      email: form.email,
      role: form.role as UserRole,
      loginMethod: 'manual',
      createdAt: new Date().toISOString(),
    };
    storage.saveUser(user);
    login(user);
    setLocation('/dashboard');
    setLoading(false);
  };

  const handleLogin = async () => {
    if (!form.email || !form.password) {
      setErrors({
        email: !form.email ? t(lang, 'errorRequired') : '',
        password: !form.password ? t(lang, 'errorRequired') : '',
      });
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    const existing = storage.findUserByEmail(form.email);
    if (!existing || existing.loginMethod !== 'manual') {
      setErrors({ general: t(lang, 'errorLogin') });
      setLoading(false);
      return;
    }

    login(existing);
    setLocation('/dashboard');
    setLoading(false);
  };

  const RoleSelector = () => (
    <div>
      <Label className="text-sm font-medium mb-2 block">{t(lang, 'role')}</Label>
      <div className={`grid grid-cols-2 gap-3 ${isLtr ? '' : ''}`}>
        {(['student', 'parent'] as UserRole[]).map((r) => (
          <div
            key={r}
            className={`role-card p-4 rounded-xl flex flex-col items-center gap-2 border-2 transition-all ${form.role === r ? 'selected' : 'border-border'}`}
            onClick={() => setField('role', r)}
            data-testid={`role-${r}`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${form.role === r ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              {r === 'student' ? '🎓' : '👨‍👩‍👦'}
            </div>
            <span className="text-sm font-semibold">{r === 'student' ? t(lang, 'student') : t(lang, 'parent')}</span>
          </div>
        ))}
      </div>
      {errors.role && <p className="text-destructive text-xs mt-1">{errors.role}</p>}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background via-accent/20 to-background p-4">
      {/* Language toggle */}
      <div className={`absolute top-4 ${isLtr ? 'right-4' : 'left-4'}`}>
        <Button
          variant="outline"
          size="sm"
          onClick={() => updateSettings({ language: lang === 'ar' ? 'en' : 'ar' })}
          className="gap-2"
          data-testid="btn-toggle-lang"
        >
          <Globe className="w-4 h-4" />
          {lang === 'ar' ? 'English' : 'العربية'}
        </Button>
      </div>

      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8 animate-slide-up">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-full hero-gradient flex items-center justify-center shadow-xl">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <Heart className="w-6 h-6 text-primary animate-pulse" />
          </div>
          <h1 className="text-3xl font-extrabold campaign-logo">{t(lang, 'appName')}</h1>
          <p className="text-muted-foreground text-sm mt-2">{t(lang, 'appSubtitle')}</p>
        </div>

        {/* Card */}
        <div className="glass-card rounded-2xl shadow-2xl p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>

          {/* Choose mode */}
          {mode === 'choose' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-center mb-6">
                {isLoginMode ? t(lang, 'login') : t(lang, 'register')}
              </h2>

              {errors.general && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {errors.general}
                </div>
              )}

              <Button
                className="w-full h-12 gap-3 bg-white text-gray-800 hover:bg-gray-50 border border-gray-200 font-semibold"
                onClick={() => { setMode('google'); setErrors({}); }}
                data-testid="btn-google-login"
              >
                <FcGoogle className="w-5 h-5" />
                {t(lang, 'loginWithGoogle')}
              </Button>

              <Button
                className="w-full h-12 gap-3 btn-primary-gradient text-primary-foreground font-semibold"
                onClick={() => { setMode('phone'); setErrors({}); }}
                data-testid="btn-phone-login"
              >
                <span className="text-lg">📱</span>
                {t(lang, 'loginWithPhone')}
              </Button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    {lang === 'ar' ? 'أو' : 'or'}
                  </span>
                </div>
              </div>

              {isLoginMode ? (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="login-email">{t(lang, 'email')}</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder={t(lang, 'emailPlaceholder')}
                      value={form.email}
                      onChange={(e) => setField('email', e.target.value)}
                      className={`mt-1 ${isLtr ? '' : 'text-right'}`}
                      dir="ltr"
                      data-testid="input-login-email"
                    />
                    {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <Label htmlFor="login-pass">{t(lang, 'password')}</Label>
                    <div className="relative mt-1">
                      <Input
                        id="login-pass"
                        type={showPassword ? 'text' : 'password'}
                        placeholder={t(lang, 'passwordPlaceholder')}
                        value={form.password}
                        onChange={(e) => setField('password', e.target.value)}
                        data-testid="input-login-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        className={`absolute top-1/2 -translate-y-1/2 text-muted-foreground ${isLtr ? 'right-3' : 'left-3'}`}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {errors.password && <p className="text-destructive text-xs mt-1">{errors.password}</p>}
                  </div>
                  {errors.general && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      {errors.general}
                    </div>
                  )}
                  <Button
                    className="w-full btn-primary-gradient text-primary-foreground"
                    onClick={handleLogin}
                    disabled={loading}
                    data-testid="btn-submit-login"
                  >
                    {loading ? t(lang, 'processing') : t(lang, 'login')}
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  className="w-full h-12"
                  onClick={() => { setMode('manual'); setErrors({}); }}
                  data-testid="btn-manual-register"
                >
                  {t(lang, 'manualRegister')}
                </Button>
              )}

              <p className="text-center text-sm text-muted-foreground mt-4">
                {isLoginMode ? t(lang, 'noAccount') : t(lang, 'haveAccount')}{' '}
                <button
                  className="text-primary font-semibold hover:underline"
                  onClick={() => { setIsLoginMode((p) => !p); setErrors({}); }}
                  data-testid="btn-toggle-mode"
                >
                  {isLoginMode ? t(lang, 'register') : t(lang, 'login')}
                </button>
              </p>
            </div>
          )}

          {/* Google login */}
          {mode === 'google' && (
            <div className="space-y-4 animate-slide-in-right">
              <div className="flex items-center gap-2 mb-4">
                <button onClick={() => setMode('choose')} className="text-muted-foreground hover:text-foreground">
                  {isLtr ? '←' : '→'}
                </button>
                <h2 className="text-lg font-bold">{t(lang, 'googleSimulated')}</h2>
                <FcGoogle className="w-5 h-5" />
              </div>
              <p className="text-sm text-muted-foreground">{t(lang, 'googleSimulatedDesc')}</p>

              <div>
                <Label htmlFor="google-name">{t(lang, 'googleName')}</Label>
                <Input
                  id="google-name"
                  placeholder={t(lang, 'fullNamePlaceholder')}
                  value={form.googleName}
                  onChange={(e) => setField('googleName', e.target.value)}
                  className="mt-1"
                  data-testid="input-google-name"
                />
                {errors.googleName && <p className="text-destructive text-xs mt-1">{errors.googleName}</p>}
              </div>

              <div>
                <Label htmlFor="google-email">{t(lang, 'googleEmail')}</Label>
                <Input
                  id="google-email"
                  type="email"
                  placeholder="example@gmail.com"
                  value={form.googleEmail}
                  onChange={(e) => setField('googleEmail', e.target.value)}
                  className="mt-1"
                  dir="ltr"
                  data-testid="input-google-email"
                />
                {errors.googleEmail && <p className="text-destructive text-xs mt-1">{errors.googleEmail}</p>}
              </div>

              <RoleSelector />

              <Button
                className="w-full btn-primary-gradient text-primary-foreground"
                onClick={handleGoogleLogin}
                disabled={loading}
                data-testid="btn-google-submit"
              >
                {loading ? t(lang, 'processing') : t(lang, 'continue')}
              </Button>
            </div>
          )}

          {/* Phone OTP request */}
          {mode === 'phone' && (
            <div className="space-y-4 animate-slide-in-right">
              <div className="flex items-center gap-2 mb-4">
                <button onClick={() => setMode('choose')} className="text-muted-foreground hover:text-foreground">
                  {isLtr ? '←' : '→'}
                </button>
                <h2 className="text-lg font-bold">{t(lang, 'loginWithPhone')}</h2>
              </div>

              <div>
                <Label htmlFor="phone-input">{t(lang, 'phone')}</Label>
                <Input
                  id="phone-input"
                  type="tel"
                  placeholder={t(lang, 'phonePlaceholder')}
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  className="mt-1 phone-input-dir"
                  dir="ltr"
                  data-testid="input-phone"
                />
                {errors.phone && <p className="text-destructive text-xs mt-1">{errors.phone}</p>}
              </div>

              {!storage.findUserByPhone(form.phone) && (
                <>
                  <div>
                    <Label htmlFor="phone-name">{t(lang, 'fullName')}</Label>
                    <Input
                      id="phone-name"
                      placeholder={t(lang, 'fullNamePlaceholder')}
                      value={form.fullName}
                      onChange={(e) => setField('fullName', e.target.value)}
                      className="mt-1"
                      data-testid="input-phone-name"
                    />
                    {errors.fullName && <p className="text-destructive text-xs mt-1">{errors.fullName}</p>}
                  </div>
                  <RoleSelector />
                </>
              )}

              <div className="p-3 bg-muted rounded-lg text-xs text-muted-foreground">
                {lang === 'ar' ? (
                  <span>رمز OTP للتجربة: <strong className="text-primary font-mono text-base">{generatedOtp}</strong></span>
                ) : (
                  <span>Test OTP code: <strong className="text-primary font-mono text-base">{generatedOtp}</strong></span>
                )}
              </div>

              <Button
                className="w-full btn-primary-gradient text-primary-foreground"
                onClick={handleSendOtp}
                disabled={loading}
                data-testid="btn-send-otp"
              >
                {loading ? t(lang, 'sendingOtp') : t(lang, 'sendOtp')}
              </Button>
            </div>
          )}

          {/* OTP verification */}
          {mode === 'phone-otp' && (
            <div className="space-y-4 animate-slide-in-right">
              <div className="flex items-center gap-2 mb-2">
                <button onClick={() => setMode('phone')} className="text-muted-foreground hover:text-foreground">
                  {isLtr ? '←' : '→'}
                </button>
                <h2 className="text-lg font-bold">{t(lang, 'enterOtp')}</h2>
              </div>

              <div className="text-center">
                <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  {t(lang, 'otpSent')} <strong>{phoneForOtp}</strong>
                </p>
              </div>

              <div>
                <Label htmlFor="otp-input">{t(lang, 'otpPlaceholder')}</Label>
                <Input
                  id="otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="------"
                  value={form.otp}
                  onChange={(e) => setField('otp', e.target.value)}
                  className="mt-1 text-center text-2xl font-mono tracking-widest h-14"
                  dir="ltr"
                  data-testid="input-otp"
                />
                {errors.otp && <p className="text-destructive text-xs mt-1 text-center">{errors.otp}</p>}
              </div>

              <Button
                className="w-full btn-primary-gradient text-primary-foreground"
                onClick={handleVerifyOtp}
                disabled={loading}
                data-testid="btn-verify-otp"
              >
                {loading ? t(lang, 'verifying') : t(lang, 'verify')}
              </Button>
            </div>
          )}

          {/* Manual register */}
          {mode === 'manual' && (
            <div className="space-y-4 animate-slide-in-right">
              <div className="flex items-center gap-2 mb-4">
                <button onClick={() => setMode('choose')} className="text-muted-foreground hover:text-foreground">
                  {isLtr ? '←' : '→'}
                </button>
                <h2 className="text-lg font-bold">{t(lang, 'manualRegister')}</h2>
              </div>

              <div>
                <Label htmlFor="manual-name">{t(lang, 'fullName')}</Label>
                <Input
                  id="manual-name"
                  placeholder={t(lang, 'fullNamePlaceholder')}
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                  className="mt-1"
                  data-testid="input-manual-name"
                />
                {errors.fullName && <p className="text-destructive text-xs mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <Label htmlFor="manual-email">{t(lang, 'email')}</Label>
                <Input
                  id="manual-email"
                  type="email"
                  placeholder={t(lang, 'emailPlaceholder')}
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  className="mt-1"
                  dir="ltr"
                  data-testid="input-manual-email"
                />
                {errors.email && <p className="text-destructive text-xs mt-1">{errors.email}</p>}
              </div>

              <div>
                <Label htmlFor="manual-pass">{t(lang, 'password')}</Label>
                <div className="relative mt-1">
                  <Input
                    id="manual-pass"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t(lang, 'passwordPlaceholder')}
                    value={form.password}
                    onChange={(e) => setField('password', e.target.value)}
                    data-testid="input-manual-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className={`absolute top-1/2 -translate-y-1/2 text-muted-foreground ${isLtr ? 'right-3' : 'left-3'}`}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-destructive text-xs mt-1">{errors.password}</p>}
              </div>

              <RoleSelector />

              {errors.general && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {errors.general}
                </div>
              )}

              <Button
                className="w-full btn-primary-gradient text-primary-foreground"
                onClick={handleManualRegister}
                disabled={loading}
                data-testid="btn-manual-submit"
              >
                {loading ? t(lang, 'processing') : t(lang, 'register')}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
