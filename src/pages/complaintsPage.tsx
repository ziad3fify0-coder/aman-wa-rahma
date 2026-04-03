import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/translations';
import { storage, type Post, type PostType } from '@/lib/storage';
import Layout from '@/components/Layout';
import {
  MessageSquare,
  Lightbulb,
  Send,
  CheckCircle2,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type SubmitStep = 'choose' | 'form' | 'success';

export default function ComplaintsPage() {
  const { user, lang, settings } = useApp();
  const [step, setStep] = useState<SubmitStep>('choose');
  const [postType, setPostType] = useState<PostType>('complaint');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});
  const [loading, setLoading] = useState(false);

  const isLtr = settings.language === 'en';

  const MAX_TITLE = 100;
  const MAX_DESC = 800;

  const validate = (): boolean => {
    const newErrors: typeof errors = {};
    if (!title.trim()) newErrors.title = t(lang, 'errorRequired');
    else if (title.trim().length < 5) newErrors.title = lang === 'ar' ? 'العنوان قصير جداً' : 'Title is too short';
    if (!description.trim()) newErrors.description = t(lang, 'errorRequired');
    else if (description.trim().length < 20) newErrors.description = lang === 'ar' ? 'الوصف قصير جداً (20 حرف على الأقل)' : 'Description too short (at least 20 characters)';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));

    const post: Post = {
      id: storage.generateId(),
      title: title.trim(),
      description: description.trim(),
      type: postType,
      authorName: user?.fullName ?? 'مجهول',
      authorRole: user?.role ?? 'student',
      createdAt: new Date().toISOString(),
    };

    storage.addPost(post);
    setLoading(false);
    setStep('success');
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setErrors({});
    setStep('choose');
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-extrabold">{t(lang, 'complaints')}</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {lang === 'ar'
              ? 'شاركنا مخاوفك واقتراحاتك لتحسين البيئة المدرسية'
              : 'Share your concerns and suggestions to improve the school environment'}
          </p>
        </div>

        {/* Step: choose type */}
        {step === 'choose' && (
          <div className="space-y-4 animate-slide-up">
            <p className="text-sm font-medium text-muted-foreground">
              {lang === 'ar' ? 'ماذا تريد أن تقدّم؟' : 'What would you like to submit?'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Complaint */}
              <div
                className="card-hover bg-card border-2 border-destructive/20 rounded-2xl p-6 cursor-pointer group hover:border-destructive/50 hover:bg-destructive/5 transition-all"
                onClick={() => { setPostType('complaint'); setStep('form'); }}
                data-testid="btn-choose-complaint"
              >
                <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4 group-hover:bg-destructive/15 transition-colors">
                  <MessageSquare className="w-6 h-6 text-destructive" />
                </div>
                <h2 className="text-lg font-bold mb-2">{t(lang, 'submitComplaint')}</h2>
                <p className="text-sm text-muted-foreground">
                  {lang === 'ar'
                    ? 'هل تعانيأو مررت بموقف يحتاج إلى تدخل؟ شاركنا شكواك وسنعمل على حلها'
                    : 'Did you experience a situation that needs attention? Share your complaint and we\'ll work to resolve it'}
                </p>
                <div className="mt-4 flex items-center gap-2 text-destructive text-sm font-semibold">
                  <span>{t(lang, 'submitComplaint')}</span>
                  <span>{isLtr ? '→' : '←'}</span>
                </div>
              </div>

              {/* Suggestion */}
              <div
                className="card-hover bg-card border-2 border-primary/20 rounded-2xl p-6 cursor-pointer group hover:border-primary/50 hover:bg-primary/5 transition-all"
                onClick={() => { setPostType('suggestion'); setStep('form'); }}
                data-testid="btn-choose-suggestion"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/15 transition-colors">
                  <Lightbulb className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-lg font-bold mb-2">{t(lang, 'submitSuggestion')}</h2>
                <p className="text-sm text-muted-foreground">
                  {lang === 'ar'
                    ? 'لديك فكرة أو اقتراح يمكن أن يحسّن المدرسة؟ نحن نُرحّب بكل الأفكار البنّاءة'
                    : 'Do you have an idea or suggestion that could improve the school? We welcome all constructive ideas'}
                </p>
                <div className="mt-4 flex items-center gap-2 text-primary text-sm font-semibold">
                  <span>{t(lang, 'submitSuggestion')}</span>
                  <span>{isLtr ? '→' : '←'}</span>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="bg-accent/40 rounded-xl p-4">
              <div className={`flex items-start gap-3 ${isLtr ? '' : 'flex-row-reverse'}`}>
                <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  {lang === 'ar'
                    ? 'جميع الطلبات تُعرض كمنشورات عامة في صفحة المنشورات. يُرجى الحرص على الاحترام والموضوعية في طرح مخاوفك.'
                    : 'All submissions are displayed as public posts in the Posts page. Please ensure you are respectful and objective when presenting your concerns.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step: form */}
        {step === 'form' && (
          <div className="animate-slide-in-right space-y-5">
            {/* Back + type badge */}
            <div className={`flex items-center gap-3 ${isLtr ? '' : 'flex-row-reverse'}`}>
              <button
                onClick={() => setStep('choose')}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {isLtr ? '← ' : '→ '}{t(lang, 'back')}
              </button>
              <span className={`text-sm px-3 py-1 rounded-full font-semibold ${postType === 'complaint' ? 'badge-complaint' : 'badge-suggestion'}`}>
                {postType === 'complaint' ? (
                  <span className={`flex items-center gap-1 ${isLtr ? '' : 'flex-row-reverse'}`}>
                    <MessageSquare className="w-3 h-3" /> {t(lang, 'complaint')}
                  </span>
                ) : (
                  <span className={`flex items-center gap-1 ${isLtr ? '' : 'flex-row-reverse'}`}>
                    <Lightbulb className="w-3 h-3" /> {t(lang, 'suggestion')}
                  </span>
                )}
              </span>
            </div>

            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-5">
              <div className={`flex items-center gap-3 ${isLtr ? '' : 'flex-row-reverse'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${postType === 'complaint' ? 'bg-destructive/10' : 'bg-primary/10'}`}>
                  {postType === 'complaint'
                    ? <MessageSquare className="w-5 h-5 text-destructive" />
                    : <Lightbulb className="w-5 h-5 text-primary" />
                  }
                </div>
                <h2 className="text-lg font-bold">
                  {postType === 'complaint' ? t(lang, 'submitComplaint') : t(lang, 'submitSuggestion')}
                </h2>
              </div>

              {/* Title */}
              <div>
                <div className={`flex items-center justify-between mb-1 ${isLtr ? '' : 'flex-row-reverse'}`}>
                  <Label htmlFor="post-title">{t(lang, 'postTitle')}</Label>
                  <span className="text-xs text-muted-foreground">
                    {title.length}/{MAX_TITLE}
                  </span>
                </div>
                <Input
                  id="post-title"
                  placeholder={lang === 'ar' ? 'أدخل عنواناً مختصراً وواضحاً' : 'Enter a concise and clear title'}
                  value={title}
                  onChange={(e) => { setTitle(e.target.value.slice(0, MAX_TITLE)); setErrors((er) => ({ ...er, title: '' })); }}
                  data-testid="input-post-title"
                />
                {errors.title && <p className="text-destructive text-xs mt-1">{errors.title}</p>}
              </div>

              {/* Description */}
              <div>
                <div className={`flex items-center justify-between mb-1 ${isLtr ? '' : 'flex-row-reverse'}`}>
                  <Label htmlFor="post-desc">{t(lang, 'postDescription')}</Label>
                  <span className="text-xs text-muted-foreground">
                    {description.length}/{MAX_DESC}
                  </span>
                </div>
                <Textarea
                  id="post-desc"
                  placeholder={lang === 'ar'
                    ? 'اشرح موضوعك بالتفصيل. كلما كان الوصف أوضح، كان التعامل معه أسرع وأفضل...'
                    : 'Explain your topic in detail. The clearer the description, the faster and better we can handle it...'}
                  value={description}
                  onChange={(e) => { setDescription(e.target.value.slice(0, MAX_DESC)); setErrors((er) => ({ ...er, description: '' })); }}
                  rows={6}
                  className="resize-none"
                  data-testid="input-post-description"
                />
                {errors.description && <p className="text-destructive text-xs mt-1">{errors.description}</p>}
              </div>

              {/* Submitter info */}
              <div className="bg-muted/50 rounded-xl p-3">
                <div className={`flex items-center gap-2 text-sm text-muted-foreground ${isLtr ? '' : 'flex-row-reverse'}`}>
                  <FileText className="w-4 h-4 flex-shrink-0" />
                  <span>
                    {lang === 'ar' ? 'سيُنشر باسم: ' : 'Will be posted as: '}
                    <strong className="text-foreground">{user?.fullName}</strong>
                    {' · '}
                    {user?.role === 'student' ? t(lang, 'student') : t(lang, 'parent')}
                  </span>
                </div>
              </div>

              <Button
                className={`w-full h-12 gap-2 btn-primary-gradient text-primary-foreground font-semibold text-base ${isLtr ? '' : 'flex-row-reverse'}`}
                onClick={handleSubmit}
                disabled={loading}
                data-testid="btn-submit-post"
              >
                {loading ? (
                  <span className="loading-dots">
                    <span>.</span><span>.</span><span>.</span>
                  </span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    {t(lang, 'submitPost')}
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Step: success */}
        {step === 'success' && (
          <div className="animate-slide-up text-center py-8 space-y-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold mb-2">{t(lang, 'postSubmitted')}</h2>
              <p className="text-muted-foreground">{t(lang, 'postSubmittedDesc')}</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 text-sm text-muted-foreground text-right">
              <p>
                {lang === 'ar' ? 'تم إرسال طلبك وسيتم مراجعته من قبل إدارة الحملة. كما تم نشره في صفحة المنشورات ليراه الجميع.' : 'Your request has been submitted and will be reviewed by the campaign administration. It has also been published in the Posts page for everyone to see.'}
              </p>
            </div>
            <div className="flex gap-3 justify-center">
              <Button
                variant="outline"
                onClick={resetForm}
                data-testid="btn-submit-another"
              >
                {lang === 'ar' ? 'تقديم طلب آخر' : 'Submit Another'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
