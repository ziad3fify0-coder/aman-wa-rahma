import { Link } from 'wouter';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/translations';
import { Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  const { lang } = useApp();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="text-8xl font-extrabold text-primary/20">404</div>
        <h1 className="text-2xl font-bold">
          {lang === 'ar' ? 'الصفحة غير موجودة' : 'Page Not Found'}
        </h1>
        <p className="text-muted-foreground">
          {lang === 'ar' ? 'عذراً، الصفحة التي تبحث عنها غير موجودة.' : "Sorry, the page you're looking for doesn't exist."}
        </p>
        <Link href="/dashboard">
          <Button className="btn-primary-gradient text-primary-foreground gap-2">
            <Home className="w-4 h-4" />
            {t(lang, 'backToHome')}
          </Button>
        </Link>
      </div>
    </div>
  );
}
