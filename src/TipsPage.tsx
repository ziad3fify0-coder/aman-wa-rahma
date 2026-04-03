import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { t } from '@/lib/translations';
import Layout from '@/components/Layout';
import { GraduationCap, Users, BookOpen, ChevronDown, ChevronUp, Shield, Heart } from 'lucide-react';

interface TipItem {
  icon: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

const studentTips: TipItem[] = [
  {
    icon: '🤝',
    titleAr: 'الاحترام المتبادل',
    titleEn: 'Mutual Respect',
    descAr: 'احترم زملاءك ومعلميك وجميع أفراد المجتمع المدرسي. الاحترام يبني جسور التواصل ويخلق بيئة آمنة للجميع. تذكر أن لكل شخص قيمته وكرامته.',
    descEn: 'Respect your classmates, teachers, and all members of the school community. Respect builds bridges of communication and creates a safe environment for everyone. Remember that every person has value and dignity.',
  },
  {
    icon: '🚫',
    titleAr: 'مكافحة التنمر',
    titleEn: 'Anti-Bullying',
    descAr: 'لا تتسامح مع أي شكل من أشكال التنمر. إذا رأيت أحداً يتعرض للتنمر، أبلغ المعلم أو الإدارة فوراً. كن سنداً لزملائك ولا تكن جزءاً من المشكلة.',
    descEn: 'Do not tolerate any form of bullying. If you see someone being bullied, report it to the teacher or administration immediately. Be a support for your classmates and don\'t be part of the problem.',
  },
  {
    icon: '🛡️',
    titleAr: 'السلامة المدرسية',
    titleEn: 'School Safety',
    descAr: 'حافظ على سلامتك وسلامة زملائك. اتبع قواعد السلامة في المدرسة ولا تشارك في أي أنشطة خطرة. أبلغ عن أي خطر أو تهديد يتعلق بسلامة المدرسة.',
    descEn: 'Maintain your safety and the safety of your classmates. Follow school safety rules and don\'t engage in any dangerous activities. Report any danger or threat to school safety.',
  },
  {
    icon: '📚',
    titleAr: 'المسؤولية الأكاديمية',
    titleEn: 'Academic Responsibility',
    descAr: 'كن مسؤولاً عن واجباتك الدراسية وحضورك وسلوكك. الالتزام بالواجبات يعكس احترامك لنفسك ولمعلميك ويفتح أمامك آفاق النجاح.',
    descEn: 'Be responsible for your academic duties, attendance, and behavior. Commitment to responsibilities reflects your self-respect and respect for your teachers, and opens horizons for success.',
  },
  {
    icon: '💬',
    titleAr: 'التواصل الإيجابي',
    titleEn: 'Positive Communication',
    descAr: 'تعلّم كيف تعبّر عن مشاعرك ومخاوفك بطريقة بناءة. الحوار الهادئ والمحترم أفضل بكثير من الصراع. استخدم الكلمات الطيبة وتجنّب الإساءة اللفظية.',
    descEn: 'Learn how to express your feelings and concerns constructively. Calm and respectful dialogue is much better than conflict. Use kind words and avoid verbal abuse.',
  },
  {
    icon: '🌟',
    titleAr: 'تقدير الاختلاف',
    titleEn: 'Appreciating Differences',
    descAr: 'نحن مختلفون وهذا الاختلاف يجعلنا متكاملين. احترم اختلافات زملائك الثقافية والفكرية ولا تُقصِ أحداً بسبب اختلافه. التنوع قوة وليس ضعفاً.',
    descEn: 'We are different and this difference makes us complementary. Respect your classmates\' cultural and intellectual differences and don\'t exclude anyone because of their differences. Diversity is strength, not weakness.',
  },
  {
    icon: '🤲',
    titleAr: 'التعاون والمساعدة',
    titleEn: 'Cooperation & Helping',
    descAr: 'كن دائماً مستعداً لمساعدة زملائك المحتاجين للمساعدة. العمل الجماعي والتعاون يحقق نتائج أفضل من العمل الفردي. "يد واحدة لا تصفق".',
    descEn: 'Always be ready to help your classmates who need assistance. Teamwork and cooperation achieve better results than individual work. Together we accomplish more.',
  },
  {
    icon: '📱',
    titleAr: 'الاستخدام المسؤول للتقنية',
    titleEn: 'Responsible Technology Use',
    descAr: 'استخدم وسائل التواصل الاجتماعي بمسؤولية. لا تنشر معلومات شخصية لأي شخص دون إذنه، وكن حذراً مما تنشره عبر الإنترنت لأن الإنترنت لا ينسى.',
    descEn: 'Use social media responsibly. Don\'t share anyone\'s personal information without their permission, and be careful about what you post online because the internet doesn\'t forget.',
  },
];

const parentTips: TipItem[] = [
  {
    icon: '👂',
    titleAr: 'الاستماع الفعّال لأبنائكم',
    titleEn: 'Active Listening to Your Children',
    descAr: 'خصّص وقتاً يومياً للاستماع لأبنائك بانتباه وصبر. اسألهم عن يومهم في المدرسة وعن أصدقائهم ومشاعرهم. الطفل الذي يشعر أن والديه يسمعانه لا يبحث عن الاهتمام في الأماكن الخاطئة.',
    descEn: 'Set aside daily time to listen to your children with attention and patience. Ask them about their school day, friends, and feelings. A child who feels their parents listen doesn\'t seek attention in wrong places.',
  },
  {
    icon: '🏠',
    titleAr: 'البيئة المنزلية الآمنة',
    titleEn: 'Safe Home Environment',
    descAr: 'اجعل من منزلك ملاذاً آمناً يشعر فيه طفلك بالأمان والراحة. تجنّب الخلافات الحادة أمام الأبناء وحافظ على جوّ من الهدوء والمحبة في البيت.',
    descEn: 'Make your home a safe haven where your child feels secure and comfortable. Avoid sharp arguments in front of children and maintain an atmosphere of calm and love at home.',
  },
  {
    icon: '🤝',
    titleAr: 'التواصل مع المدرسة',
    titleEn: 'Communication with School',
    descAr: 'كونوا شركاء فاعلين في العملية التعليمية. حضروا الاجتماعات المدرسية وتواصلوا مع المعلمين بانتظام. المعلم الذي يعرفكم يهتم بأبنائكم بشكل أكبر.',
    descEn: 'Be active partners in the educational process. Attend school meetings and communicate with teachers regularly. A teacher who knows you cares more about your children.',
  },
  {
    icon: '🎯',
    titleAr: 'وضع حدود واضحة',
    titleEn: 'Setting Clear Boundaries',
    descAr: 'ضع قواعد واضحة ومنطقية للسلوك في المنزل وخارجه. الحدود لا تقيّد الطفل بل تحميه وتعطيه إحساساً بالأمان. كن حازماً بعطف وحنان.',
    descEn: 'Set clear and logical rules for behavior at home and outside. Boundaries don\'t restrict the child but protect them and give a sense of security. Be firm with kindness and compassion.',
  },
  {
    icon: '💪',
    titleAr: 'بناء الثقة بالنفس',
    titleEn: 'Building Self-Confidence',
    descAr: 'شجّع أبناءك على المحاولة حتى عند الفشل. احتفل بإنجازاتهم الصغيرة قبل الكبيرة. الطفل الواثق من نفسه أقل عرضة للتأثر بالضغوط والتنمر.',
    descEn: 'Encourage your children to keep trying even when they fail. Celebrate their small achievements before the big ones. A self-confident child is less vulnerable to pressure and bullying.',
  },
  {
    icon: '📱',
    titleAr: 'مراقبة الإنترنت والتكنولوجيا',
    titleEn: 'Monitoring Internet & Technology',
    descAr: 'راقبوا استخدام أبنائكم للإنترنت ووسائل التواصل الاجتماعي. حدّدوا وقتاً معقولاً للشاشات وعلّموا أبناءكم المخاطر الرقمية. الوقاية خير من العلاج.',
    descEn: 'Monitor your children\'s use of the internet and social media. Set reasonable screen time and teach your children about digital risks. Prevention is better than cure.',
  },
  {
    icon: '❤️',
    titleAr: 'التعبير عن المحبة',
    titleEn: 'Expressing Love',
    descAr: 'لا تبخل في التعبير عن حبك لأبنائك بالكلمات والأفعال. الطفل الذي يشعر بحب والديه يكون أكثر أماناً نفسياً وأكثر قدرة على مواجهة التحديات.',
    descEn: 'Don\'t be stingy in expressing your love for your children through words and actions. A child who feels their parents\' love is more psychologically secure and more capable of facing challenges.',
  },
  {
    icon: '🌱',
    titleAr: 'التربية على القيم',
    titleEn: 'Values-Based Upbringing',
    descAr: 'اغرس في أبنائك قيم الصدق والأمانة والرحمة والاحترام من صغرهم. القيم الحسنة هي الحصن الذي يحمي أبناءكم من الانزلاق نحو السلوكيات الخاطئة.',
    descEn: 'Instill in your children the values of honesty, integrity, compassion, and respect from an early age. Good values are the fortress that protects your children from slipping into wrong behaviors.',
  },
];

const teacherTips: TipItem[] = [
  {
    icon: '🌟',
    titleAr: 'كن قدوة حسنة',
    titleEn: 'Be a Role Model',
    descAr: 'أنت القدوة الأولى لطلابك. سلوكك وأخلاقك تؤثر في شخصيتهم أكثر مما تتخيل. كن نموذجاً للاحترام والمسؤولية والأمانة في كل تعاملاتك.',
    descEn: 'You are the primary role model for your students. Your behavior and ethics influence their character more than you imagine. Be a model of respect, responsibility, and integrity in all your dealings.',
  },
  {
    icon: '👁️',
    titleAr: 'الانتباه لعلامات التنمر',
    titleEn: 'Watching for Bullying Signs',
    descAr: 'كن يقظاً لأي علامات تدل على التنمر كالانعزال أو تغيّر المزاج أو تجنّب المدرسة. التدخل المبكر يمنع تحوّل حوادث صغيرة إلى أزمات كبيرة.',
    descEn: 'Be alert to any signs of bullying such as isolation, mood changes, or school avoidance. Early intervention prevents small incidents from becoming major crises.',
  },
  {
    icon: '💬',
    titleAr: 'التواصل المفتوح',
    titleEn: 'Open Communication',
    descAr: 'اجعل الطلاب يشعرون أنهم يستطيعون التحدث إليك بكل أريحية. الطالب الذي يثق بمعلمه سيلجأ إليه عند وجود مشكلة بدلاً من الصمت أو التصرف بشكل خاطئ.',
    descEn: 'Make students feel they can speak to you comfortably. A student who trusts their teacher will turn to them when there\'s a problem instead of staying silent or acting out.',
  },
  {
    icon: '⚖️',
    titleAr: 'العدل والمساواة',
    titleEn: 'Justice & Equality',
    descAr: 'عامل جميع طلابك بعدل ومساواة بغض النظر عن خلفياتهم أو مستوياتهم الأكاديمية. الطالب الذي يشعر بالعدل يتعلم العدل ويمارسه مع غيره.',
    descEn: 'Treat all your students with fairness and equality regardless of their backgrounds or academic levels. A student who feels justice learns justice and practices it with others.',
  },
  {
    icon: '🧠',
    titleAr: 'التعليم الاجتماعي والعاطفي',
    titleEn: 'Social & Emotional Learning',
    descAr: 'اندمج مهارات التعلم الاجتماعي والعاطفي مع المناهج الدراسية. ساعد طلابك على فهم مشاعرهم وإدارتها وبناء علاقات إيجابية مع الآخرين.',
    descEn: 'Integrate social and emotional learning skills with academic curricula. Help your students understand and manage their emotions and build positive relationships with others.',
  },
  {
    icon: '🤝',
    titleAr: 'الشراكة مع أولياء الأمور',
    titleEn: 'Partnership with Parents',
    descAr: 'تواصل مع أولياء الأمور بشكل منتظم وإيجابي. لا تتصل بهم فقط عند وجود مشكلة. شاركهم تقدم أبنائهم ونجاحاتهم أيضاً.',
    descEn: 'Communicate with parents regularly and positively. Don\'t contact them only when there\'s a problem. Share their children\'s progress and successes too.',
  },
];

interface TipCardProps {
  tip: TipItem;
  lang: 'ar' | 'en';
  delay?: number;
}

function TipCard({ tip, lang, delay = 0 }: TipCardProps) {
  const [expanded, setExpanded] = useState(false);
  const title = lang === 'ar' ? tip.titleAr : tip.titleEn;
  const desc = lang === 'ar' ? tip.descAr : tip.descEn;

  return (
    <div
      className="tip-card bg-card rounded-xl p-5 cursor-pointer animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
      onClick={() => setExpanded((e) => !e)}
    >
      <div className="flex items-start gap-4">
        <span className="text-2xl flex-shrink-0">{tip.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-sm">{title}</h3>
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            )}
          </div>
          {expanded && (
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed animate-fade-in">
              {desc}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TipsPage() {
  const { lang, settings, user } = useApp();
  const [activeSection, setActiveSection] = useState<'student' | 'parent' | 'teacher'>(
    user?.role === 'parent' ? 'parent' : 'student'
  );
  const isLtr = settings.language === 'en';

  const sections = [
    { key: 'student', label: t(lang, 'studentTips'), icon: GraduationCap, tips: studentTips },
    { key: 'parent', label: t(lang, 'parentTips'), icon: Users, tips: parentTips },
    { key: 'teacher', label: t(lang, 'teacherTips'), icon: BookOpen, tips: teacherTips },
  ] as const;

  const currentSection = sections.find((s) => s.key === activeSection)!;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="w-8 h-8 text-primary" />
            <Heart className="w-6 h-6 text-destructive" />
          </div>
          <h1 className="text-2xl font-extrabold mb-2">
            {lang === 'ar' ? 'نصائح حملة أمان ورحمة' : 'Aman Wa Rahma Tips & Guidance'}
          </h1>
          <p className="text-muted-foreground text-sm">
            {lang === 'ar'
              ? 'إرشادات للطلاب وأولياء الأمور والمعلمين لبيئة مدرسية أفضل'
              : 'Guidance for students, parents, and teachers for a better school environment'}
          </p>
        </div>

        {/* Section tabs */}
        <div className={`flex gap-2 bg-muted p-1 rounded-xl ${isLtr ? '' : 'flex-row-reverse'}`}>
          {sections.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveSection(key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition-all ${activeSection === key ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
              data-testid={`tab-${key}`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Section header */}
        <div className={`flex items-center gap-3 ${isLtr ? '' : 'flex-row-reverse'}`}>
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <currentSection.icon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold">{currentSection.label}</h2>
            <p className="text-xs text-muted-foreground">
              {currentSection.tips.length} {lang === 'ar' ? 'نصيحة' : 'tips'}
            </p>
          </div>
        </div>

        <div className="section-divider" />

        {/* Tips grid */}
        <div className="space-y-3">
          {currentSection.tips.map((tip, i) => (
            <TipCard key={i} tip={tip} lang={lang} delay={i * 50} />
          ))}
        </div>

        {/* Footer note */}
        <div className="bg-accent/40 rounded-xl p-4 text-center">
          <Heart className="w-5 h-5 text-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            {lang === 'ar'
              ? 'معاً نبني مجتمعاً مدرسياً آمناً ومحباً - حملة أمان ورحمة'
              : 'Together we build a safe and loving school community - Aman Wa Rahma Campaign'}
          </p>
        </div>
      </div>
    </Layout>
  );
}
