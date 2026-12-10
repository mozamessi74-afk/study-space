import {
  BiotechSubject,
  Quiz,
  Flashcard,
  CommunityPost,
  StudyTask,
  AcademicEvent
} from './types';

export const TRANSLATIONS = {
  en: {
    appName: 'STUDY SPACE',
    tagline: 'Your Space. Your Pace. Your Progress.',
    faculty: 'Faculty of Biotechnology',
    navHome: 'Home',
    navPlanner: 'Planner',
    navStudy: 'Study',
    navCommunity: 'Community',
    navProfile: 'Profile',
    welcomeBack: 'Welcome back,',
    dailyGoal: 'Daily Study Goal',
    studyStreak: 'Study Streak',
    days: 'Days',
    todaysTasks: "Today's Tasks",
    upcomingExams: 'Upcoming Exams & Deadlines',
    continueStudying: 'Continue Studying',
    quickActions: 'Quick Actions',
    weeklyStats: 'Weekly Study Hours',
    takeQuiz: 'Take Quiz',
    reviewCards: 'Flashcards',
    newNote: 'New Note',
    openCalendar: 'Calendar',
    quizzes: 'Quizzes',
    flashcards: 'Flashcards',
    myNotes: 'My Notes',
    analytics: 'Analytics',
    pomodoroTimer: 'Pomodoro Focus Timer',
    focus: 'Focus',
    shortBreak: 'Short Break',
    longBreak: 'Long Break',
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
    addTask: 'Add Task',
    taskTitle: 'Task Title',
    subject: 'Subject',
    priority: 'Priority',
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    deadline: 'Deadline',
    estMinutes: 'Est. Minutes',
    save: 'Save',
    cancel: 'Cancel',
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
    aiQuizGen: 'AI Quiz Generator',
    createQuiz: 'Create Quiz',
    startQuiz: 'Start Quiz',
    quizHistory: 'Quiz History',
    nextQuestion: 'Next Question',
    submitQuiz: 'Submit Quiz',
    reviewIncorrect: 'Review Incorrect',
    newDeck: 'New Card',
    dailyReview: 'Daily Review',
    flipCard: 'Tap card to flip',
    hard: 'Hard',
    mediumDiff: 'Medium',
    easy: 'Easy',
    publicNote: 'Public (Community)',
    privateNote: 'Private',
    shareResource: 'Share Note / Resource',
    searchPlaceholder: 'Search notes, subjects, topics...',
    allYears: 'All Years',
    year: 'Year',
    loginTitle: 'Welcome to Study Space',
    loginSubtitle: 'Built exclusively for Faculty of Biotechnology students',
    demoLogin: '1-Click Demo Student (Biotech Year 3)',
    signIn: 'Sign In',
    signUp: 'Create Account',
    fullName: 'Full Name',
    email: 'University Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    academicYear: 'Academic Year',
    forgotPassword: 'Forgot Password?',
    logout: 'Sign Out',
    editProfile: 'Edit Profile',
    curriculumConfig: 'Curriculum & Subjects Configurator',
    addSubject: 'Add Subject',
    totalHours: 'Total Study Hours',
    avgScore: 'Average Quiz Score',
    cardsMastered: 'Cards Mastered',
    completionRate: 'Task Completion',
    noTasks: 'No tasks scheduled for this view. Add one to stay on track!',
    calendarEvents: 'Academic Calendar & Reminders',
    addEvent: 'Add Event',
    exam: 'Exam',
    lecture: 'Lecture',
    assignment: 'Assignment',
    personal: 'Personal'
  },
  ar: {
    appName: 'ستادي سبيس',
    tagline: 'مساحتك. وتيرتك. تقدمك.',
    faculty: 'كلية التكنولوجيا الحيوية',
    navHome: 'الرئيسية',
    navPlanner: 'المخطط',
    navStudy: 'المذاكرة',
    navCommunity: 'المجتمع',
    navProfile: 'حسابي',
    welcomeBack: 'مرحباً بعودتك،',
    dailyGoal: 'هدف المذاكرة اليومي',
    studyStreak: 'سلسلة الالتزام',
    days: 'أيام',
    todaysTasks: 'مهام اليوم',
    upcomingExams: 'الامتحانات والمواعيد القادمة',
    continueStudying: 'تابع المذاكرة',
    quickActions: 'وصول سريع',
    weeklyStats: 'ساعات المذاكرة الأسبوعية',
    takeQuiz: 'اختبار سريع',
    reviewCards: 'البطاقات التعليمية',
    newNote: 'ملخص جديد',
    openCalendar: 'التقويم',
    quizzes: 'الاختبارات',
    flashcards: 'البطاقات',
    myNotes: 'ملاحظاتي',
    analytics: 'الإحصائيات',
    pomodoroTimer: 'مؤقت بومودورو للتركيز',
    focus: 'تركيز',
    shortBreak: 'استراحة قصيرة',
    longBreak: 'استراحة طويلة',
    start: 'ابدأ',
    pause: 'إيقاف مؤقت',
    reset: 'إعادة ضبط',
    addTask: 'إضافة مهمة',
    taskTitle: 'عنوان المهمة',
    subject: 'المادة الدراسية',
    priority: 'الأولوية',
    low: 'منخفضة',
    medium: 'متوسطة',
    high: 'عالية',
    deadline: 'الموعد النهائي',
    estMinutes: 'المدة (دقيقة)',
    save: 'حفظ',
    cancel: 'إلغاء',
    daily: 'يومي',
    weekly: 'أسبوعي',
    monthly: 'شهري',
    aiQuizGen: 'مولّد الاختبارات بالذكاء الاصطناعي',
    createQuiz: 'إنشاء اختبار',
    startQuiz: 'بدء الاختبار',
    quizHistory: 'سجل الاختبارات',
    nextQuestion: 'السؤال التالي',
    submitQuiz: 'تسليم الاختبار',
    reviewIncorrect: 'مراجعة الأخطاء',
    newDeck: 'بطاقة جديدة',
    dailyReview: 'المراجعة اليومية',
    flipCard: 'اضغط لقلب البطاقة',
    hard: 'صعب',
    mediumDiff: 'متوسط',
    easy: 'سهل',
    publicNote: 'عام (مشاركة مع الطلاب)',
    privateNote: 'خاص بي',
    shareResource: 'مشاركة ملخص / ملف',
    searchPlaceholder: 'ابحث في الملخصات والمواد...',
    allYears: 'كل الفرق',
    year: 'الفرقة',
    loginTitle: 'مرحباً بك في ستادي سبيس',
    loginSubtitle: 'منصة مصممة خصيصاً لطلاب كلية التكنولوجيا الحيوية',
    demoLogin: 'دخول تجريبي سريع (الفرقة الثالثة بيوتكنولوجي)',
    signIn: 'تسجيل الدخول',
    signUp: 'إنشاء حساب جديد',
    fullName: 'الاسم الكامل',
    email: 'البريد الجامعي',
    password: 'كلمة المرور',
    confirmPassword: 'تأكيد كلمة المرور',
    academicYear: 'الفرقة الدراسية',
    forgotPassword: 'نسيت كلمة المرور؟',
    logout: 'تسجيل الخروج',
    editProfile: 'تعديل الملف الشخصي',
    curriculumConfig: 'تخصيص المواد والفرق الدراسية',
    addSubject: 'إضافة مادة',
    totalHours: 'إجمالي ساعات المذاكرة',
    avgScore: 'متوسط درجات الاختبارات',
    cardsMastered: 'البطاقات المتقنة',
    completionRate: 'إنجاز المهام',
    noTasks: 'لا توجد مهام مجدولة حالياً. أضف مهمة جديدة للبدء!',
    calendarEvents: 'التقويم الأكاديمي والتذكيرات',
    addEvent: 'إضافة حدث',
    exam: 'امتحان',
    lecture: 'محاضرة',
    assignment: 'تكليف / بحث',
    personal: 'شخصي'
  }
} as const;

export const DEFAULT_BIOTECH_SUBJECTS: BiotechSubject[] = [
  { id: 'sub-1', name: 'General Biology', nameAr: 'بيولوجيا عامة', year: 1, semester: 1, color: '#10B981' },
  { id: 'sub-2', name: 'Organic Chemistry', nameAr: 'كيمياء عضوية', year: 1, semester: 1, color: '#0EA5E9' },
  { id: 'sub-3', name: 'Analytical Chemistry', nameAr: 'كيمياء تحليلية', year: 1, semester: 2, color: '#6366F1' },
  { id: 'sub-4', name: 'Human Physiology', nameAr: 'فسيولوجيا الإنسان', year: 1, semester: 2, color: '#EC4899' },
  { id: 'sub-5', name: 'Ecology', nameAr: 'علم البيئة', year: 1, semester: 2, color: '#14B8A6' },
  { id: 'sub-6', name: 'Cell Biology', nameAr: 'بيولوجيا الخلية', year: 2, semester: 1, color: '#10B981' },
  { id: 'sub-7', name: 'Biochemistry', nameAr: 'الكيمياء الحيوية', year: 2, semester: 1, color: '#F59E0B' },
  { id: 'sub-8', name: 'Microbiology', nameAr: 'الميكروبيولوجيا', year: 2, semester: 1, color: '#8B5CF6' },
  { id: 'sub-9', name: 'Genetics', nameAr: 'علم الوراثة', year: 2, semester: 2, color: '#EF4444' },
  { id: 'sub-10', name: 'General Biotechnology', nameAr: 'تكنولوجيا حيوية عامة', year: 2, semester: 2, color: '#06B6D4' },
  { id: 'sub-11', name: 'Molecular Biology', nameAr: 'البيولوجيا الجزيئية', year: 3, semester: 1, color: '#10B981' },
  { id: 'sub-12', name: 'Molecular Genetics', nameAr: 'الوراثة الجزيئية', year: 3, semester: 1, color: '#3B82F6' },
  { id: 'sub-13', name: 'Immunology', nameAr: 'علم المناعة', year: 3, semester: 1, color: '#F43F5E' },
  { id: 'sub-14', name: 'Virology', nameAr: 'علم الفيروسات', year: 3, semester: 2, color: '#A855F7' },
  { id: 'sub-15', name: 'Bioinformatics', nameAr: 'المعلوماتية الحيوية', year: 3, semester: 2, color: '#0D9488' },
  { id: 'sub-16', name: 'Cell Culture', nameAr: 'زراعة الأنسجة والخلايا', year: 3, semester: 2, color: '#84CC16' },
  { id: 'sub-17', name: 'Genetic Engineering', nameAr: 'الهندسة الوراثية', year: 4, semester: 1, color: '#10B981' },
  { id: 'sub-18', name: 'Genomics', nameAr: 'علم الجينوم', year: 4, semester: 1, color: '#2563EB' },
  { id: 'sub-19', name: 'Proteomics', nameAr: 'علم البروتيوميات', year: 4, semester: 1, color: '#7C3AED' },
  { id: 'sub-20', name: 'Plant Biotechnology', nameAr: 'التكنولوجيا الحيوية النباتية', year: 4, semester: 2, color: '#16A34A' },
  { id: 'sub-21', name: 'Medical Biotechnology', nameAr: 'التكنولوجيا الحيوية الطبية', year: 4, semester: 2, color: '#DC2626' },
  { id: 'sub-22', name: 'Industrial Biotechnology', nameAr: 'التكنولوجيا الحيوية الصناعية', year: 4, semester: 2, color: '#D97706' }
];

export const BIOTECH_QUOTES = [
  { text: 'In biotechnology, every nucleotide tells a story of potential. Keep decoding your future.', author: 'Study Space Academic Desk' },
  { text: 'Precision in the lab begins with discipline in your study routine.', author: 'Faculty of Biotechnology' },
  { text: "From recombinant DNA to life-saving therapeutics—small daily steps lead to breakthroughs.", author: 'Biotech Mentors' },
  { text: "Master the fundamentals of molecular pathways today; innovate tomorrow's bio-solutions.", author: 'Study Space' }
];

export const SAMPLE_QUIZZES: Quiz[] = [
  {
    id: 'quiz-mol-1',
    title: 'DNA Replication & PCR Amplification',
    subject: 'Molecular Biology',
    lecture: 'Lecture 4: Enzymatic Synthesis & Thermal Cycling',
    difficulty: 'Medium',
    timeLimitMinutes: 10,
    questions: [
      {
        id: 'q1',
        type: 'mcq',
        question: 'Which enzyme is responsible for relieving torsional strain ahead of the replication fork in prokaryotes?',
        options: ['DNA Gyrase (Topoisomerase II)', 'DNA Helicase', 'DNA Primase', 'DNA Ligase'],
        correctAnswer: 'DNA Gyrase (Topoisomerase II)',
        explanation: 'DNA Gyrase introduces negative supercoils ahead of the replication fork to prevent positive supercoiling induced by Helicase unwinding.'
      },
      {
        id: 'q2',
        type: 'mcq',
        question: 'Why is Taq polymerase isolated from Thermus aquaticus essential for standard PCR?',
        options: [
          'It remains thermostable during the 95°C denaturation step',
          'It possesses high 3′→5′ exonuclease proofreading activity',
          'It synthesizes RNA primers de novo without a template',
          'It operates optimally at 37°C human body temperature'
        ],
        correctAnswer: 'It remains thermostable during the 95°C denaturation step',
        explanation: 'Taq polymerase survives repeated heating cycles up to 95°C without denaturing, eliminating the need to add fresh enzyme after every cycle.'
      },
      {
        id: 'q3',
        type: 'tf',
        question: 'True or False: The lagging strand is synthesized continuously in the 3′ to 5′ direction.',
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation: 'All known DNA polymerases synthesize DNA exclusively in the 5′ to 3′ direction. The lagging strand is synthesized discontinuously as Okazaki fragments.'
      },
      {
        id: 'q4',
        type: 'short',
        question: 'Name the short RNA sequences synthesized by primase that provide a free 3′-OH group for DNA Polymerase III.',
        correctAnswer: 'Primer',
        explanation: 'RNA primers (typically 5–10 nucleotides long) supply the essential free 3′-hydroxyl group required by DNA polymerase to initiate elongation.'
      }
    ]
  },
  {
    id: 'quiz-gen-2',
    title: 'CRISPR-Cas9 & Recombinant Vectors',
    subject: 'Genetic Engineering',
    lecture: 'Lecture 2: Targeted Genome Editing',
    difficulty: 'Hard',
    timeLimitMinutes: 12,
    questions: [
      {
        id: 'gq1',
        type: 'mcq',
        question: 'What is the essential function of the PAM (Protospacer Adjacent Motif) sequence in CRISPR-Cas9 genome editing?',
        options: [
          'Allows Cas9 to distinguish self bacterial CRISPR locus from foreign target DNA',
          'Triggers transcription of the antibiotic resistance marker',
          'Ligate blunt-ended restriction fragments together',
          'Acts as an origin of replication in yeast vectors'
        ],
        correctAnswer: 'Allows Cas9 to distinguish self bacterial CRISPR locus from foreign target DNA',
        explanation: 'For Streptococcus pyogenes Cas9, the 5′-NGG-3′ PAM sequence immediately downstream of the target DNA is mandatory for target binding and cleavage.'
      },
      {
        id: 'gq2',
        type: 'mcq',
        question: 'Which DNA repair pathway is preferentially exploited to insert a precise exogenous donor template after a Cas9 double-strand break?',
        options: [
          'Homology-Directed Repair (HDR)',
          'Non-Homologous End Joining (NHEJ)',
          'Base Excision Repair (BER)',
          'Mismatch Repair (MMR)'
        ],
        correctAnswer: 'Homology-Directed Repair (HDR)',
        explanation: 'HDR uses a homologous DNA donor template during S/G2 phase to perform precise knock-ins, whereas NHEJ often introduces random indels.'
      },
      {
        id: 'gq3',
        type: 'tf',
        question: 'True or False: Type II restriction endonucleases typically recognize palindromic DNA sequences of 4 to 8 base pairs.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Type II restriction enzymes (like EcoRI and BamHI) recognize specific palindromic sequences and cleave at defined positions within or near the site.'
      }
    ]
  },
  {
    id: 'quiz-imm-3',
    title: 'Monoclonal Antibodies & ELISA Diagnostics',
    subject: 'Immunology',
    lecture: 'Lecture 5: Hybridoma Technology & Immunoassays',
    difficulty: 'Easy',
    timeLimitMinutes: 8,
    questions: [
      {
        id: 'iq1',
        type: 'mcq',
        question: 'In hybridoma technology, B-lymphocytes from an immunized mouse are fused with which cell type to confer immortality?',
        options: ['HGPRT-deficient Myeloma cells', 'HeLa epithelial cells', 'E. coli DH5α cells', 'T-helper lymphocytes'],
        correctAnswer: 'HGPRT-deficient Myeloma cells',
        explanation: 'HGPRT-negative myeloma cells provide unlimited division capacity while allowing selection in HAT medium where unfused myeloma cells die.'
      },
      {
        id: 'iq2',
        type: 'tf',
        question: 'True or False: Sandwich ELISA requires two antibodies that bind to distinct, non-overlapping epitopes on the target antigen.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'One capture antibody immobilizes the antigen, and a second enzyme-linked detection antibody binds a separate epitope to generate the colorimetric signal.'
      }
    ]
  }
];

export const SAMPLE_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc-1',
    subject: 'Molecular Genetics',
    lecture: 'Lecture 3: Prokaryotic Gene Regulation',
    front: 'What happens to the Lac Operon when both Glucose and Lactose are present in high concentrations?',
    back: 'Low transcription (basal level). Lactose inactivates the Lac repressor, but high glucose keeps cAMP low, so CAP cannot bind the promoter to boost RNA polymerase affinity.',
    mastery: 'medium',
    nextReview: 'Today'
  },
  {
    id: 'fc-2',
    subject: 'Biochemistry',
    lecture: 'Lecture 6: Enzyme Kinetics',
    front: 'Define Km (Michaelis constant) and state what a low Km indicates about an enzyme.',
    back: 'Km is the substrate concentration at which reaction velocity reaches ½ Vmax. A low Km indicates high binding affinity between the enzyme and its substrate.',
    mastery: 'easy',
    nextReview: 'In 3 days'
  },
  {
    id: 'fc-3',
    subject: 'Bioinformatics',
    lecture: 'Lecture 2: Sequence Alignment',
    front: 'What is the difference between BLASTn and BLASTp?',
    back: 'BLASTn compares a nucleotide query sequence against a nucleotide database, whereas BLASTp compares an amino acid (protein) query sequence against a protein database.',
    mastery: 'hard',
    nextReview: 'Today'
  },
  {
    id: 'fc-4',
    subject: 'Cell Culture',
    lecture: 'Lecture 1: Aseptic Technique & Media',
    front: 'Why is Sodium Bicarbonate (NaHCO₃) added to mammalian cell culture media like DMEM in a 5% CO₂ incubator?',
    back: 'It acts as a physiological buffering system in equilibrium with 5% CO₂ gas to maintain media pH strictly between 7.2 and 7.4.',
    mastery: 'medium',
    nextReview: 'Tomorrow'
  },
  {
    id: 'fc-5',
    subject: 'Industrial Biotechnology',
    lecture: 'Lecture 4: Bioreactor Design',
    front: 'Compare Batch, Fed-Batch, and Continuous fermentation modes.',
    back: 'Batch: closed system, all nutrients added at start. Fed-Batch: controlled nutrient feeding without effluent removal (prevents substrate inhibition). Continuous: steady-state nutrient inflow and product outflow.',
    mastery: 'hard',
    nextReview: 'Today'
  }
];

export const SAMPLE_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'comm-1',
    authorName: 'Salma El-Mansoury',
    authorYear: 'Year 3 • Medical Biotechnology',
    authorAvatar: '🧬',
    subject: 'Molecular Biology',
    yearNum: 3,
    title: 'Complete Summary: Western Blotting Protocol & Troubleshooting Guide',
    summary: 'Step-by-step protocol covering RIPA buffer cell lysis, Bradford protein quantification, SDS-PAGE gel percentage selection (8% vs 12%), PVDF membrane transfer, and ECL chemiluminescence detection.',
    content: `1. Sample Preparation & Lysis:\nUse ice-cold RIPA buffer supplemented with protease/phosphatase inhibitors. Quantify total protein via BCA or Bradford assay at 595 nm.\n\n2. SDS-PAGE Electrophoresis:\nDenature samples at 95°C for 5 min in Laemmli buffer containing β-mercaptoethanol. Load 20–30 µg protein per lane.\n\n3. Electroblotting Transfer:\nActivate PVDF membrane in 100% methanol for 30 seconds before equilibrating in cold transfer buffer (25 mM Tris, 192 mM glycine, 20% methanol).`,
    fileType: 'PDF Study Guide',
    fileName: 'Western_Blot_Master_Protocol.txt',
    likes: 48,
    likedByMe: false,
    bookmarkedByMe: true,
    createdAt: '2 hours ago',
    comments: [
      { id: 'c1', user: 'Omar Tarek', text: 'Lifesaver before tomorrow’s lab practical! Thank you Salma.' },
      { id: 'c2', user: 'Nourhan Adel', text: 'The tip about pre-wetting PVDF in methanol saved my transfer last week.' }
    ]
  },
  {
    id: 'comm-2',
    authorName: 'Youssef Abdelrahman',
    authorYear: 'Year 4 • Genetic Engineering',
    authorAvatar: '🔬',
    subject: 'Genetic Engineering',
    yearNum: 4,
    title: 'Plasmid Map Reading & Restriction Cloning Strategy Notes',
    summary: 'High-yield visual summary of pUC19 and pET-28a expression vectors: Ori, AmpR/KanR selectable markers, LacZα blue-white screening, MCS (Multiple Cloning Site), and T7 promoter induction using IPTG.',
    content: `Key Elements of an Expression Vector:\n• Origin of Replication (ori): Controls copy number inside E. coli host.\n• Selectable Marker: Ampicillin (bla gene) or Kanamycin resistance ensures only transformed colonies survive.\n• Blue-White Screening: Insertion into MCS disrupts lacZα, preventing β-galactosidase cleavage of X-gal -> white recombinant colonies!`,
    fileType: 'Lecture Summary',
    fileName: 'Plasmid_Vectors_Notes.txt',
    likes: 72,
    likedByMe: true,
    bookmarkedByMe: false,
    createdAt: 'Yesterday',
    comments: [
      { id: 'c3', user: 'Mariam Hassan', text: 'Super clear explanation of IPTG induction with pET vectors!' }
    ]
  },
  {
    id: 'comm-3',
    authorName: 'Hana Mahmoud',
    authorYear: 'Year 2 • General Biotechnology',
    authorAvatar: '🧪',
    subject: 'Biochemistry',
    yearNum: 2,
    title: 'Metabolic Pathways Cheat Sheet: Glycolysis, TCA Cycle & ETC',
    summary: 'All rate-limiting enzymes, ATP/NADH/FADH2 yields, allosteric activators/inhibitors, and compartment localization organized into one clean exam revision sheet.',
    content: `Rate-Limiting Enzymes to Memorize:\n1. Glycolysis (Cytosol): Phosphofructokinase-1 (PFK-1) — inhibited by ATP & Citrate; activated by AMP & Fructose-2,6-bisphosphate.\n2. TCA Cycle (Mitochondrial Matrix): Isocitrate Dehydrogenase — inhibited by ATP & NADH; activated by ADP & Ca²⁺.\n3. Net Aerobic Yield: ~30–32 ATP per glucose molecule.`,
    fileType: 'Revision Sheet',
    fileName: 'Metabolism_CheatSheet.txt',
    likes: 95,
    likedByMe: false,
    bookmarkedByMe: true,
    createdAt: '3 days ago',
    comments: []
  }
];

export const INITIAL_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    title: 'Complete PCR Primer Design Lab Worksheet',
    subject: 'Molecular Biology',
    priority: 'High',
    deadline: new Date().toISOString().split('T')[0],
    estMinutes: 45,
    completed: false
  },
  {
    id: 'task-2',
    title: 'Review 20 Flashcards on Lac & Trp Operons',
    subject: 'Molecular Genetics',
    priority: 'Medium',
    deadline: new Date().toISOString().split('T')[0],
    estMinutes: 25,
    completed: true
  },
  {
    id: 'task-3',
    title: 'Summarize ELISA & Hybridoma Lecture Slides',
    subject: 'Immunology',
    priority: 'High',
    deadline: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    estMinutes: 60,
    completed: false
  }
];

export const INITIAL_EVENTS: AcademicEvent[] = [
  {
    id: 'ev-1',
    title: 'Molecular Biology Midterm Exam',
    category: 'exam',
    subject: 'Molecular Biology',
    date: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    time: '10:00 AM',
    description: 'Covers DNA Replication, Transcription, RNA Processing, and PCR.'
  },
  {
    id: 'ev-2',
    title: 'Cell Culture Sterile Technique Lab',
    category: 'lecture',
    subject: 'Cell Culture',
    date: new Date(Date.now() + 1 * 86400000).toISOString().split('T')[0],
    time: '01:00 PM',
    description: 'Biosafety Cabinet Level II practical assessment — bring lab coat.'
  },
  {
    id: 'ev-3',
    title: 'Bioinformatics BLAST Alignment Report Due',
    category: 'assignment',
    subject: 'Bioinformatics',
    date: new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
    time: '11:59 PM',
    description: 'Submit FASTA sequence phylogenetic tree analysis.'
  }
];
