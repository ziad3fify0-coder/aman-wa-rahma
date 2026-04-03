import { Link } from 'wouter';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/translations';
import { storage } from '@/lib/storage';
import Layout from '@/components/Layout';
import {
  Shield,
  Heart,
  Users,
  MessageSquare,
  Lightbulb,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  Calendar,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const { user, lang, settings } = useApp();
  const posts = storage.getPosts();
  const complaints = posts.filter((p) => p.type === 'complaint');
  const suggestions = posts.filter((p) => p.type === 'suggestion');
  const recentPosts = posts.slice(0, 3);

  const isLtr = settings.language === 'en';
  const ArrowIcon = isLtr ? ArrowRight : ArrowLeft;

  const greeting = () => {
    const hour = new Date().getHours();
    if (lang === 'ar') {
      if (hour < 12) return 'صباح الخير';
      if (hour < 17) return 'مساء الخير';
      return 'مساء النور';
    } else {
      if (hour < 12) return 'Good morning';
      if (hour < 17) return 'Good afternoon';
      return 'Good evening';
    }
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  const stats = [
    {
      label: t(lang, 'totalPosts'),
      value: posts.length,
      icon: BookOpen,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      label: t(lang, 'totalComplaints'),
      value: complaints.length,
      icon: MessageSquare,
      color: 'text-destructive',
      bg: 'bg-destructive/10',
    },
    {
      label: t(lang, 'totalSuggestions'),
      value: suggestions.length,
      icon: Lightbulb,
      color: 'text-chart-2',
      bg: 'bg-chart-2/10',
    },
  ];

  const quickActions = [
    {
      href: '/tips',
      label: t(lang, 'tips'),
      icon: '💡',
      desc: lang === 'ar' ? 'نصائح وإرشادات مفيدة' : 'Useful tips and guidance',
      color: 'from-primary to-chart-1',
    },
    {
      href: '/complaints',
      label: t(lang, 'complaints'),
      icon: '📝',
      desc: lang === 'ar' ? 'قدّم شكواك أو مقترحك' : 'Submit your complaint or suggestion',
      color: 'from-chart-2 to-blue-600',
    },
    {
      href: '/posts',
      label: t(lang, 'posts'),
      icon: '📰',
      desc: lang === 'ar' ? 'اقرأ جميع المنشورات' : 'Read all posts',
      color: 'from-chart-3 to-purple-600',
    },
  ];

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Hero welcome */}
        <div className="hero-gradient rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-4 right-4 text-8xl">🕌</div>
            <div className="absolute bottom-4 left-4 text-8xl">📚</div>
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <Shield className="w-8 h-8" />
              <Heart className="w-6 h-6 animate-pulse" />
            </div>
            <p className="text-white/80 text-sm font-medium mb-1">{greeting()},</p>
            <h1 className="text-2xl md:text-3xl font-extrabold mb-2">{user?.fullName}</h1>
            <p className="text-white/80 text-sm">
              {user?.role === 'student' ? t(lang, 'student') : t(lang, 'parent')} &bull; {t(lang, 'appName')}
            </p>
          </div>
        </div>

        {/* Campaign goal */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className={`flex items-start gap-4 ${isLtr ? '' : 'flex-row-reverse'}`}>
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold mb-2">{t(lang, 'campaignGoal')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t(lang, 'campaignGoalText')}</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div>
          <h2 className={`text-lg font-bold mb-4 flex items-center gap-2 ${isLtr ? '' : 'flex-row-reverse'}`}>
            <TrendingUp className="w-5 h-5 text-primary" />
            {t(lang, 'quickStats')}
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {stats.map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className="bg-card border border-border rounded-xl p-4 shadow-sm card-hover">
                <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <p className="text-2xl font-extrabold">{value}</p>
                <p className="text-xs text-muted-foreground mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div>
          <h2 className={`text-lg font-bold mb-4 flex items-center gap-2 ${isLtr ? '' : 'flex-row-reverse'}`}>
            <Users className="w-5 h-5 text-primary" />
            {lang === 'ar' ? 'الوصول السريع' : 'Quick Access'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map(({ href, label, icon, desc, color }) => (
              <Link key={href} href={href}>
                <div className={`bg-gradient-to-br ${color} rounded-xl p-6 text-white cursor-pointer card-hover shadow-md`}>
                  <div className="text-3xl mb-3">{icon}</div>
                  <h3 className="text-lg font-bold mb-1">{label}</h3>
                  <p className="text-white/80 text-xs">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent posts */}
        {recentPosts.length > 0 && (
          <div>
            <div className={`flex items-center justify-between mb-4 ${isLtr ? '' : 'flex-row-reverse'}`}>
              <h2 className={`text-lg font-bold flex items-center gap-2 ${isLtr ? '' : 'flex-row-reverse'}`}>
                <BookOpen className="w-5 h-5 text-primary" />
                {t(lang, 'recentPosts')}
              </h2>
              <Link href="/posts">
                <Button variant="ghost" size="sm" className={`gap-1 text-primary ${isLtr ? '' : 'flex-row-reverse'}`}>
                  {t(lang, 'viewAll')}
                  <ArrowIcon className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="space-y-3">
              {recentPosts.map((post) => (
                <div key={post.id} className="post-card p-4">
                  <div className={`flex items-start justify-between gap-3 ${isLtr ? '' : 'flex-row-reverse'}`}>
                    <div className="flex-1 min-w-0">
                      <div className={`flex items-center gap-2 mb-1 ${isLtr ? '' : 'flex-row-reverse'}`}>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${post.type === 'complaint' ? 'badge-complaint' : 'badge-suggestion'}`}>
                          {post.type === 'complaint' ? t(lang, 'complaint') : t(lang, 'suggestion')}
                        </span>
                      </div>
                      <h3 className="font-semibold text-sm">{post.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{post.description}</p>
                    </div>
                  </div>
                  <div className={`flex items-center gap-2 mt-2 text-xs text-muted-foreground ${isLtr ? '' : 'flex-row-reverse'}`}>
                    <Calendar className="w-3 h-3" />
                    {formatDate(post.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Profile info */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <h2 className={`text-lg font-bold mb-4 flex items-center gap-2 ${isLtr ? '' : 'flex-row-reverse'}`}>
            <Users className="w-5 h-5 text-primary" />
            {t(lang, 'profileInfo')}
          </h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground text-xs mb-1">{t(lang, 'name')}</p>
              <p className="font-semibold">{user?.fullName}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs mb-1">{t(lang, 'roleLabel')}</p>
              <p className="font-semibold">{user?.role === 'student' ? t(lang, 'student') : t(lang, 'parent')}</p>
            </div>
            {user?.email && (
              <div>
                <p className="text-muted-foreground text-xs mb-1">{t(lang, 'email')}</p>
                <p className="font-semibold" dir="ltr">{user.email}</p>
              </div>
            )}
            {user?.phone && (
              <div>
                <p className="text-muted-foreground text-xs mb-1">{t(lang, 'phone')}</p>
                <p className="font-semibold" dir="ltr">{user.phone}</p>
              </div>
            )}
            <div>
              <p className="text-muted-foreground text-xs mb-1">{t(lang, 'joinedAt')}</p>
              <p className="font-semibold">{user ? formatDate(user.createdAt) : ''}</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
