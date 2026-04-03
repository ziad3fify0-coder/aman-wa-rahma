import { useState, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/translations';
import { storage } from '@/lib/storage';
import Layout from '@/components/Layout';
import {
  BookOpen,
  MessageSquare,
  Lightbulb,
  Search,
  Calendar,
  User,
  Filter,
  GraduationCap,
  Users,
} from 'lucide-react';
import { Input } from '@/components/ui/input';

type FilterType = 'all' | 'complaint' | 'suggestion';

export default function PostsPage() {
  const { lang, settings } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const isLtr = settings.language === 'en';

  const allPosts = storage.getPosts();

  const filteredPosts = useMemo(() => {
    return allPosts.filter((post) => {
      const matchesFilter = filter === 'all' || post.type === filter;
      const searchTerm = search.toLowerCase();
      const matchesSearch = !searchTerm
        || post.title.toLowerCase().includes(searchTerm)
        || post.description.toLowerCase().includes(searchTerm)
        || post.authorName.toLowerCase().includes(searchTerm);
      return matchesFilter && matchesSearch;
    });
  }, [allPosts, filter, search]);

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const counts = {
    all: allPosts.length,
    complaint: allPosts.filter((p) => p.type === 'complaint').length,
    suggestion: allPosts.filter((p) => p.type === 'suggestion').length,
  };

  const filters: { key: FilterType; label: string; count: number; icon: React.ElementType }[] = [
    { key: 'all', label: t(lang, 'allTypes'), count: counts.all, icon: BookOpen },
    { key: 'complaint', label: t(lang, 'complaint'), count: counts.complaint, icon: MessageSquare },
    { key: 'suggestion', label: t(lang, 'suggestion'), count: counts.suggestion, icon: Lightbulb },
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold">{t(lang, 'allPosts')}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {lang === 'ar'
              ? `${allPosts.length} منشور في المجموع`
              : `${allPosts.length} posts total`}
          </p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          {filters.map(({ key, label, count, icon: Icon }) => (
            <div
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded-xl p-4 cursor-pointer transition-all border-2 ${filter === key ? (key === 'complaint' ? 'border-destructive/50 bg-destructive/5' : key === 'suggestion' ? 'border-primary/50 bg-primary/5' : 'border-primary/50 bg-primary/5') : 'border-border bg-card hover:border-muted-foreground/30'}`}
            >
              <div className={`flex items-center gap-2 mb-1 ${isLtr ? '' : 'flex-row-reverse'}`}>
                <Icon className={`w-4 h-4 ${key === 'complaint' ? 'text-destructive' : key === 'suggestion' ? 'text-primary' : 'text-muted-foreground'}`} />
              </div>
              <p className="text-xl font-extrabold">{count}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        {/* Search & filter */}
        <div className={`flex flex-col sm:flex-row gap-3 ${isLtr ? '' : 'sm:flex-row-reverse'}`}>
          <div className="relative flex-1">
            <Search className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground ${isLtr ? 'left-3' : 'right-3'}`} />
            <Input
              placeholder={t(lang, 'searchPosts')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${isLtr ? 'pl-9' : 'pr-9'}`}
              data-testid="input-search-posts"
            />
          </div>
          <div className={`flex gap-2 ${isLtr ? '' : 'flex-row-reverse'}`}>
            <Filter className="w-4 h-4 text-muted-foreground self-center" />
            {filters.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${filter === key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
                data-testid={`filter-${key}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Posts list */}
        {filteredPosts.length === 0 ? (
          <div className="text-center py-16 animate-fade-in">
            <BookOpen className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            {allPosts.length === 0 ? (
              <>
                <h2 className="text-xl font-bold mb-2">{t(lang, 'noPosts')}</h2>
                <p className="text-muted-foreground text-sm">{t(lang, 'noPostsDesc')}</p>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold mb-2">{t(lang, 'noResults')}</h2>
                <p className="text-muted-foreground text-sm">{t(lang, 'noResultsDesc')}</p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPosts.map((post, i) => (
              <div
                key={post.id}
                className="post-card p-5 animate-slide-up"
                style={{ animationDelay: `${i * 40}ms` }}
                data-testid={`post-card-${post.id}`}
              >
                {/* Type badge + date */}
                <div className={`flex items-center justify-between gap-2 mb-3 ${isLtr ? '' : 'flex-row-reverse'}`}>
                  <span className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full font-semibold ${post.type === 'complaint' ? 'badge-complaint' : 'badge-suggestion'}`}>
                    {post.type === 'complaint'
                      ? <MessageSquare className="w-3 h-3" />
                      : <Lightbulb className="w-3 h-3" />
                    }
                    {post.type === 'complaint' ? t(lang, 'complaint') : t(lang, 'suggestion')}
                  </span>
                  <span className={`flex items-center gap-1.5 text-xs text-muted-foreground ${isLtr ? '' : 'flex-row-reverse'}`}>
                    <Calendar className="w-3 h-3" />
                    {formatDate(post.createdAt)}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-base font-bold mb-2">{post.title}</h3>

                {/* Description */}
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">{post.description}</p>

                {/* Author */}
                <div className="section-divider mb-3" />
                <div className={`flex items-center gap-2 text-xs text-muted-foreground ${isLtr ? '' : 'flex-row-reverse'}`}>
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    {post.authorRole === 'student'
                      ? <GraduationCap className="w-3.5 h-3.5 text-primary" />
                      : <Users className="w-3.5 h-3.5 text-primary" />
                    }
                  </div>
                  <span className={`flex items-center gap-1 ${isLtr ? '' : 'flex-row-reverse'}`}>
                    <User className="w-3 h-3" />
                    {post.authorName}
                  </span>
                  <span>·</span>
                  <span>
                    {post.authorRole === 'student' ? t(lang, 'student') : t(lang, 'parent')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
