import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  User as FirebaseUser,
  signInAnonymously,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile
} from 'firebase/auth';
import {
  doc,
  setDoc,
  addDoc,
  onSnapshot,
  collection
} from 'firebase/firestore';
import {
  Home,
  Calendar as CalendarIcon,
  BookOpen,
  Users,
  User,
  Play,
  Pause,
  RotateCcw,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Sparkles,
  Brain,
  Layers,
  FileText,
  BarChart3,
  Search,
  Heart,
  Bookmark,
  MessageSquare,
  Download,
  Flag,
  Moon,
  Sun,
  Globe,
  LogOut,
  AlertCircle,
  Trash2,
  Edit3,
  Lock,
  Unlock,
  X,
  Dna,
  Microscope,
  FlaskConical,
  Timer,
  Upload,
  Eye,
  RefreshCw,
  Bell,
  GraduationCap,
  Send
} from 'lucide-react';
import { auth, db, appId, isFirebaseConfigured } from './firebase';
import {
  Language,
  Priority,
  MasteryLevel,
  EventCategory,
  BiotechSubject,
  Quiz,
  QuizHistoryItem,
  Flashcard,
  StudyNote,
  CommunityPost,
  StudyTask,
  AcademicEvent,
  StudentProfile
} from './types';
import {
  TRANSLATIONS,
  DEFAULT_BIOTECH_SUBJECTS,
  BIOTECH_QUOTES,
  SAMPLE_QUIZZES,
  SAMPLE_FLASHCARDS,
  SAMPLE_COMMUNITY_POSTS,
  INITIAL_TASKS,
  INITIAL_EVENTS
} from './data';

// ============================================================================
// SECURE SERVERLESS GEMINI AI QUIZ GENERATOR CLIENT
// ============================================================================
async function generateBiotechQuizWithAI(
  topicOrNotes: string,
  subject: string,
  difficulty: string
): Promise<Quiz> {
  const response = await fetch('/api/generate-quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topicOrNotes, subject, difficulty })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Could not generate AI quiz at this moment.');
  }
  return data as Quiz;
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Theme & Language State
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [lang, setLang] = useState<Language>('en');
  const t = TRANSLATIONS[lang];
  const isRTL = lang === 'ar';

  // Authentication & Profile State
  const [user, setUser] = useState<FirebaseUser | { uid: string; email?: string | null; displayName?: string | null } | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    year: 3,
    track: 'Medical & Molecular Biotechnology'
  });
  const [authError, setAuthError] = useState<string>('');
  const [authSubmitting, setAuthSubmitting] = useState<boolean>(false);

  const [studentProfile, setStudentProfile] = useState<StudentProfile>({
    name: 'Biotech Student',
    email: 'student@biotech.edu',
    year: 3,
    track: 'Molecular & Medical Biotechnology',
    bio: 'Passionate about CRISPR gene editing, molecular diagnostics, and protein engineering.',
    avatar: '🧬',
    dailyGoalMinutes: 120,
    streakDays: 7,
    weeklyMinutes: [95, 130, 80, 150, 110, 140, 65]
  });

  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'planner' | 'study' | 'community' | 'profile'>('home');
  const [studySubTab, setStudySubTab] = useState<'quizzes' | 'flashcards' | 'notes' | 'analytics'>('quizzes');
  const [showCalendarModal, setShowCalendarModal] = useState<boolean>(false);

  // Persistent Workspace Data
  const [subjects, setSubjects] = useState<BiotechSubject[]>(DEFAULT_BIOTECH_SUBJECTS);
  const [tasks, setTasks] = useState<StudyTask[]>(INITIAL_TASKS);
  const [quizzes, setQuizzes] = useState<Quiz[]>(SAMPLE_QUIZZES);
  const [quizHistory, setQuizHistory] = useState<QuizHistoryItem[]>([
    { id: 'qh-1', quizTitle: 'DNA Replication & PCR Amplification', subject: 'Molecular Biology', score: 85, total: 100, date: '2 days ago' },
    { id: 'qh-2', quizTitle: 'Monoclonal Antibodies & ELISA Diagnostics', subject: 'Immunology', score: 100, total: 100, date: '5 days ago' }
  ]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>(SAMPLE_FLASHCARDS);
  const [notes, setNotes] = useState<StudyNote[]>([
    {
      id: 'note-1',
      title: 'Restriction Endonucleases & Sticky vs Blunt Ends',
      subject: 'Genetic Engineering',
      lecture: 'Lecture 1',
      content: 'EcoRI recognizes 5′-GAATTC-3′ and produces 5′ overhanging sticky ends.\nSmaI recognizes 5′-CCCGGG-3′ and produces blunt ends requiring higher T4 DNA ligase concentration.',
      isPublic: false,
      attachmentName: '',
      attachmentData: '',
      updatedAt: 'Today'
    }
  ]);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(SAMPLE_COMMUNITY_POSTS);
  const [events, setEvents] = useState<AcademicEvent[]>(INITIAL_EVENTS);

  // Toast Notification State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3400);
  }, []);

  // ============================================================================
  // FIREBASE AUTHENTICATION & FIRESTORE SYNC
  // ============================================================================
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setAuthLoading(false);
      },
      () => {
        setAuthLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !isFirebaseConfigured || user.uid === 'local-demo-user') return;

    const userWorkspaceRef = doc(db, 'artifacts', appId, 'users', user.uid, 'workspace', 'main');
    const unsubWorkspace = onSnapshot(
      userWorkspaceRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.profile) setStudentProfile((prev) => ({ ...prev, ...data.profile }));
          if (data.subjects) setSubjects(data.subjects);
          if (data.tasks) setTasks(data.tasks);
          if (data.quizzes) setQuizzes(data.quizzes);
          if (data.quizHistory) setQuizHistory(data.quizHistory);
          if (data.flashcards) setFlashcards(data.flashcards);
          if (data.notes) setNotes(data.notes);
          if (data.events) setEvents(data.events);
        } else {
          setDoc(userWorkspaceRef, {
            profile: {
              ...studentProfile,
              name: user.displayName || studentProfile.name,
              email: user.email || studentProfile.email
            },
            subjects: DEFAULT_BIOTECH_SUBJECTS,
            tasks: INITIAL_TASKS,
            quizzes: SAMPLE_QUIZZES,
            quizHistory,
            flashcards: SAMPLE_FLASHCARDS,
            notes,
            events: INITIAL_EVENTS
          }).catch(() => {});
        }
      },
      () => {}
    );

    const communityColRef = collection(db, 'artifacts', appId, 'public', 'data', 'communityPosts');
    const unsubCommunity = onSnapshot(
      communityColRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const loaded = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as CommunityPost));
          setCommunityPosts([
            ...loaded,
            ...SAMPLE_COMMUNITY_POSTS.filter((sp) => !loaded.some((l) => l.title === sp.title))
          ]);
        }
      },
      () => {}
    );

    return () => {
      unsubWorkspace();
      unsubCommunity();
    };
  }, [user]);

  const saveWorkspaceToCloud = useCallback(
    async (updates: Record<string, unknown>) => {
      if (!user || !isFirebaseConfigured || user.uid === 'local-demo-user') return;
      try {
        const userWorkspaceRef = doc(db, 'artifacts', appId, 'users', user.uid, 'workspace', 'main');
        await setDoc(userWorkspaceRef, updates, { merge: true });
      } catch {
        // Continues seamlessly with local state if offline
      }
    },
    [user]
  );

  // ============================================================================
  // AUTH HANDLERS (EMAIL/PASSWORD + 1-CLICK DEMO STUDENT)
  // ============================================================================
  const handleDemoStudentLogin = async () => {
    setAuthSubmitting(true);
    setAuthError('');
    const demoProfile: StudentProfile = {
      name: 'Layla El-Shenawy',
      email: 'layla.biotech26@cu.edu.eg',
      year: 3,
      track: 'Molecular & Medical Biotechnology',
      bio: '3rd Year Biotechnology Student | CRISPR & Immunology Enthusiast | Lab Team Lead',
      avatar: '🧬',
      dailyGoalMinutes: 120,
      streakDays: 12,
      weeklyMinutes: [110, 145, 90, 160, 125, 140, 85]
    };

    try {
      if (isFirebaseConfigured) {
        await signInAnonymously(auth);
      } else {
        setUser({ uid: 'local-demo-user', displayName: demoProfile.name, email: demoProfile.email });
      }
      setStudentProfile(demoProfile);
      showToast(isRTL ? 'مرحباً بك في الحساب التجريبي!' : 'Welcome to Study Space, Layla!');
    } catch {
      // Fallback to local session if anonymous auth is disabled in Firebase console
      setUser({ uid: 'local-demo-user', displayName: demoProfile.name, email: demoProfile.email });
      setStudentProfile(demoProfile);
      showToast(isRTL ? 'مرحباً بك في الحساب التجريبي!' : 'Welcome to Study Space, Layla!');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);

    try {
      if (!isFirebaseConfigured) {
        throw new Error('Firebase is not configured yet. Add your Firebase keys to .env or use 1-Click Demo Student.');
      }

      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, authForm.email, authForm.password);
        showToast(isRTL ? 'تم تسجيل الدخول بنجاح' : 'Signed in successfully!');
      } else if (authMode === 'signup') {
        if (!authForm.name.trim()) throw new Error('Please enter your full name.');
        if (authForm.password !== authForm.confirmPassword) throw new Error('Passwords do not match.');
        if (authForm.password.length < 6) throw new Error('Password must be at least 6 characters.');

        const cred = await createUserWithEmailAndPassword(auth, authForm.email, authForm.password);
        await updateProfile(cred.user, { displayName: authForm.name });
        const newProfile: StudentProfile = {
          ...studentProfile,
          name: authForm.name,
          email: authForm.email,
          year: Number(authForm.year),
          track: authForm.track
        };
        setStudentProfile(newProfile);
        const userWorkspaceRef = doc(db, 'artifacts', appId, 'users', cred.user.uid, 'workspace', 'main');
        await setDoc(userWorkspaceRef, {
          profile: newProfile,
          subjects: DEFAULT_BIOTECH_SUBJECTS,
          tasks: INITIAL_TASKS,
          quizzes: SAMPLE_QUIZZES,
          quizHistory: [],
          flashcards: SAMPLE_FLASHCARDS,
          notes: [],
          events: INITIAL_EVENTS
        });
        showToast(isRTL ? 'تم إنشاء حسابك الأكاديمي بنجاح!' : 'Biotech student workspace created!');
      } else if (authMode === 'forgot') {
        if (!authForm.email) throw new Error('Please enter your email address.');
        await sendPasswordResetEmail(auth, authForm.email);
        showToast(isRTL ? 'تم إرسال رابط استعادة كلمة المرور لبريدك' : 'Password reset email sent!');
        setAuthMode('login');
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Authentication error occurred.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (isFirebaseConfigured && user?.uid !== 'local-demo-user') {
        await signOut(auth);
      }
      setUser(null);
      setActiveTab('home');
      showToast(isRTL ? 'تم تسجيل الخروج' : 'Signed out safely.');
    } catch {
      showToast('Error signing out', 'error');
    }
  };

  // ============================================================================
  // POMODORO FOCUS TIMER STATE & LOGIC
  // ============================================================================
  const [pomoMode, setPomoMode] = useState<'focus' | 'short' | 'long'>('focus');
  const [pomoDurations] = useState({ focus: 25, short: 5, long: 15 });
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [pomoRunning, setPomoRunning] = useState<boolean>(false);
  const [pomoSubject, setPomoSubject] = useState<string>('Molecular Biology');

  useEffect(() => {
    if (!pomoRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPomoRunning(false);
          if (pomoMode === 'focus') {
            const addedMins = pomoDurations.focus;
            setStudentProfile((prevProfile) => {
              const updatedWeekly = [...prevProfile.weeklyMinutes];
              updatedWeekly[6] = (updatedWeekly[6] || 0) + addedMins;
              const updatedProfile = { ...prevProfile, weeklyMinutes: updatedWeekly };
              saveWorkspaceToCloud({ profile: updatedProfile });
              return updatedProfile;
            });
            showToast(
              isRTL
                ? `رائع! أتممت جلسة تركيز (${addedMins} دقيقة) في ${pomoSubject}`
                : `Focus session complete! +${addedMins} mins logged for ${pomoSubject}.`
            );
          } else {
            showToast(isRTL ? 'انتهت الاستراحة! مستعد للعودة؟' : 'Break finished! Ready for your next Biotech sprint?');
          }
          return pomoDurations[pomoMode] * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pomoRunning, pomoMode, pomoDurations, pomoSubject, isRTL, saveWorkspaceToCloud, showToast]);

  const switchPomoMode = (mode: 'focus' | 'short' | 'long') => {
    setPomoRunning(false);
    setPomoMode(mode);
    setSecondsLeft(pomoDurations[mode] * 60);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // ============================================================================
  // PLANNER & TASK CRUD HANDLERS
  // ============================================================================
  const [plannerView, setPlannerView] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [showTaskModal, setShowTaskModal] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [taskForm, setTaskForm] = useState<{
    title: string;
    subject: string;
    priority: Priority;
    deadline: string;
    estMinutes: number;
  }>({
    title: '',
    subject: 'Molecular Biology',
    priority: 'Medium',
    deadline: new Date().toISOString().split('T')[0],
    estMinutes: 30
  });

  const openNewTaskModal = () => {
    setEditingTask(null);
    setTaskForm({
      title: '',
      subject: subjects[0]?.name || 'Molecular Biology',
      priority: 'Medium',
      deadline: new Date().toISOString().split('T')[0],
      estMinutes: 30
    });
    setShowTaskModal(true);
  };

  const openEditTaskModal = (task: StudyTask) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      subject: task.subject,
      priority: task.priority,
      deadline: task.deadline,
      estMinutes: task.estMinutes
    });
    setShowTaskModal(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    let updatedTasks: StudyTask[];
    if (editingTask) {
      updatedTasks = tasks.map((tk) => (tk.id === editingTask.id ? { ...tk, ...taskForm } : tk));
      showToast(isRTL ? 'تم تحديث المهمة' : 'Task updated!');
    } else {
      const newTask: StudyTask = {
        id: `task-${Date.now()}`,
        ...taskForm,
        completed: false
      };
      updatedTasks = [newTask, ...tasks];
      showToast(isRTL ? 'تمت إضافة المهمة بنجاح' : 'Task added to planner!');
    }
    setTasks(updatedTasks);
    saveWorkspaceToCloud({ tasks: updatedTasks });
    setShowTaskModal(false);
  };

  const toggleTaskComplete = (id: string) => {
    const updated = tasks.map((tk) => (tk.id === id ? { ...tk, completed: !tk.completed } : tk));
    setTasks(updated);
    saveWorkspaceToCloud({ tasks: updated });
  };

  const deleteTask = (id: string) => {
    const updated = tasks.filter((tk) => tk.id !== id);
    setTasks(updated);
    saveWorkspaceToCloud({ tasks: updated });
    showToast(isRTL ? 'تم حذف المهمة' : 'Task deleted.');
  };

  // ============================================================================
  // QUIZ CENTER STATE & LOGIC (INTERACTIVE + CUSTOM + GEMINI AI)
  // ============================================================================
  const [quizSubjectFilter, setQuizSubjectFilter] = useState<string>('All');
  const [quizDifficultyFilter, setQuizDifficultyFilter] = useState<string>('All');
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [quizTimeLeft, setQuizTimeLeft] = useState<number>(0);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [reviewIncorrectOnly, setReviewIncorrectOnly] = useState<boolean>(false);

  const [showAIQuizModal, setShowAIQuizModal] = useState<boolean>(false);
  const [aiTopicInput, setAiTopicInput] = useState<string>('');
  const [aiSubjectInput, setAiSubjectInput] = useState<string>('Molecular Biology');
  const [aiDiffInput, setAiDiffInput] = useState<string>('Medium');
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);

  const [showCreateQuizModal, setShowCreateQuizModal] = useState<boolean>(false);
  const [customQuizForm, setCustomQuizForm] = useState({
    title: '',
    subject: 'Molecular Biology',
    lecture: 'Lecture 1',
    difficulty: 'Medium',
    q1Text: '',
    q1OptA: '',
    q1OptB: '',
    q1OptC: '',
    q1Correct: 'A',
    q1Exp: ''
  });

  const startQuizSession = (quiz: Quiz) => {
    const shuffledQuestions = [...quiz.questions]
      .sort(() => Math.random() - 0.5)
      .map((q) => ({
        ...q,
        options: q.type === 'mcq' && q.options ? [...q.options].sort(() => Math.random() - 0.5) : q.options
      }));
    setActiveQuiz({ ...quiz, questions: shuffledQuestions });
    setQuizAnswers({});
    setCurrentQIndex(0);
    setQuizTimeLeft((quiz.timeLimitMinutes || 10) * 60);
    setQuizSubmitted(false);
    setReviewIncorrectOnly(false);
  };

  const handleSubmitQuiz = useCallback(() => {
    if (!activeQuiz) return;
    setQuizSubmitted(true);
    let correctCount = 0;
    activeQuiz.questions.forEach((q) => {
      const userAns = (quizAnswers[q.id] || '').trim().toLowerCase();
      const rightAns = (q.correctAnswer || '').trim().toLowerCase();
      if (userAns === rightAns) correctCount++;
    });
    const scorePct = Math.round((correctCount / activeQuiz.questions.length) * 100);
    const newEntry: QuizHistoryItem = {
      id: `qh-${Date.now()}`,
      quizTitle: activeQuiz.title,
      subject: activeQuiz.subject,
      score: scorePct,
      total: 100,
      date: 'Just now'
    };
    setQuizHistory((prev) => {
      const updatedHistory = [newEntry, ...prev];
      saveWorkspaceToCloud({ quizHistory: updatedHistory });
      return updatedHistory;
    });
    showToast(isRTL ? `تم تسليم الاختبار! نتيجتك ${scorePct}%` : `Quiz graded! You scored ${scorePct}%`);
  }, [activeQuiz, quizAnswers, isRTL, saveWorkspaceToCloud, showToast]);

  useEffect(() => {
    if (!activeQuiz || quizSubmitted) return;
    const interval = setInterval(() => {
      setQuizTimeLeft((prev) => {
        if (prev <= 1) {
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeQuiz, quizSubmitted, handleSubmitQuiz]);

  const handleGenerateAIQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopicInput.trim()) return;
    setAiGenerating(true);
    try {
      const generated = await generateBiotechQuizWithAI(aiTopicInput, aiSubjectInput, aiDiffInput);
      const updatedQuizzes = [generated, ...quizzes];
      setQuizzes(updatedQuizzes);
      saveWorkspaceToCloud({ quizzes: updatedQuizzes });
      setShowAIQuizModal(false);
      setAiTopicInput('');
      showToast(isRTL ? 'تم توليد الاختبار بالذكاء الاصطناعي!' : 'AI Biotech Quiz generated & saved!');
      startQuizSession(generated);
    } catch (err: any) {
      showToast(err?.message || (isRTL ? 'تعذر توليد الاختبار حالياً' : 'AI generation failed. Check GEMINI_API_KEY.'), 'error');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleCreateCustomQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuizForm.title.trim() || !customQuizForm.q1Text.trim()) return;
    const opts = [customQuizForm.q1OptA, customQuizForm.q1OptB, customQuizForm.q1OptC].filter(Boolean);
    const correctMap: Record<string, string> = {
      A: customQuizForm.q1OptA,
      B: customQuizForm.q1OptB,
      C: customQuizForm.q1OptC
    };
    const newQuiz: Quiz = {
      id: `custom-q-${Date.now()}`,
      title: customQuizForm.title,
      subject: customQuizForm.subject,
      lecture: customQuizForm.lecture,
      difficulty: customQuizForm.difficulty,
      timeLimitMinutes: 10,
      questions: [
        {
          id: `cq-${Date.now()}`,
          type: 'mcq',
          question: customQuizForm.q1Text,
          options: opts.length >= 2 ? opts : ['True', 'False'],
          correctAnswer: correctMap[customQuizForm.q1Correct] || opts[0] || 'True',
          explanation: customQuizForm.q1Exp || 'Custom student-created question.'
        }
      ]
    };
    const updated = [newQuiz, ...quizzes];
    setQuizzes(updated);
    saveWorkspaceToCloud({ quizzes: updated });
    setShowCreateQuizModal(false);
    showToast(isRTL ? 'تم حفظ اختبارك الخاص' : 'Custom quiz added to Quiz Center!');
  };

  // ============================================================================
  // FLASHCARDS (SPACED REPETITION + 3D FLIP)
  // ============================================================================
  const [fcSubjectFilter, setFcSubjectFilter] = useState<string>('All');
  const [currentCardIdx, setCurrentCardIdx] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [showAddCardModal, setShowAddCardModal] = useState<boolean>(false);
  const [newCardForm, setNewCardForm] = useState({
    subject: 'Molecular Biology',
    lecture: 'Lecture 1',
    front: '',
    back: ''
  });

  const filteredFlashcards = useMemo(() => {
    return fcSubjectFilter === 'All'
      ? flashcards
      : flashcards.filter((c) => c.subject === fcSubjectFilter);
  }, [flashcards, fcSubjectFilter]);

  const activeFlashcard = filteredFlashcards[currentCardIdx] || filteredFlashcards[0];

  const handleRateFlashcard = (rating: MasteryLevel) => {
    if (!activeFlashcard) return;
    const nextSchedule = rating === 'easy' ? 'In 4 days' : rating === 'medium' ? 'Tomorrow' : 'In 10 mins';
    const updated = flashcards.map((c) =>
      c.id === activeFlashcard.id ? { ...c, mastery: rating, nextReview: nextSchedule } : c
    );
    setFlashcards(updated);
    saveWorkspaceToCloud({ flashcards: updated });
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentCardIdx((prev) => (prev + 1) % Math.max(1, filteredFlashcards.length));
    }, 180);
    showToast(isRTL ? `تم التقييم: ${rating}` : `Spaced repetition updated (${nextSchedule})`);
  };

  const handleCreateFlashcard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardForm.front.trim() || !newCardForm.back.trim()) return;
    const card: Flashcard = {
      id: `fc-${Date.now()}`,
      ...newCardForm,
      mastery: 'medium',
      nextReview: 'Today'
    };
    const updated = [card, ...flashcards];
    setFlashcards(updated);
    saveWorkspaceToCloud({ flashcards: updated });
    setShowAddCardModal(false);
    setNewCardForm({ subject: 'Molecular Biology', lecture: 'Lecture 1', front: '', back: '' });
    showToast(isRTL ? 'تمت إضافة البطاقة التعليمية' : 'Flashcard created!');
  };

  // ============================================================================
  // MY NOTES & COMMUNITY SHARING
  // ============================================================================
  const [showNoteModal, setShowNoteModal] = useState<boolean>(false);
  const [noteForm, setNoteForm] = useState({
    title: '',
    subject: 'Molecular Biology',
    lecture: 'Lecture 1',
    content: '',
    isPublic: false,
    attachmentName: '',
    attachmentData: ''
  });

  const handleFileAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 700 * 1024) {
      showToast(isRTL ? 'حجم الملف كبير (الحد الأقصى 700 كيلوبايت)' : 'File too large (max 700KB for cloud sync)', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setNoteForm((prev) => ({
        ...prev,
        attachmentName: file.name,
        attachmentData: typeof reader.result === 'string' ? reader.result : ''
      }));
      showToast(isRTL ? 'تم إرفاق الملف' : `Attached ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteForm.title.trim() || !noteForm.content.trim()) return;

    const newNote: StudyNote = {
      id: `note-${Date.now()}`,
      ...noteForm,
      updatedAt: 'Just now'
    };
    const updatedNotes = [newNote, ...notes];
    setNotes(updatedNotes);
    saveWorkspaceToCloud({ notes: updatedNotes });

    if (noteForm.isPublic) {
      const subObj = subjects.find((s) => s.name === noteForm.subject);
      const publicPostData: Omit<CommunityPost, 'id'> = {
        authorName: studentProfile.name,
        authorYear: `Year ${studentProfile.year} • ${studentProfile.track}`,
        authorAvatar: studentProfile.avatar || '🧬',
        subject: noteForm.subject,
        yearNum: subObj?.year || studentProfile.year,
        title: noteForm.title,
        summary: noteForm.content.slice(0, 160) + (noteForm.content.length > 160 ? '...' : ''),
        content: noteForm.content,
        fileType: noteForm.attachmentName ? 'Uploaded File & Note' : 'Lecture Summary',
        fileName: noteForm.attachmentName || `${noteForm.title.replace(/\s+/g, '_')}.txt`,
        attachmentData: noteForm.attachmentData || '',
        likes: 1,
        likedByMe: true,
        bookmarkedByMe: false,
        createdAt: 'Just now',
        comments: []
      };

      setCommunityPosts((prev) => [{ id: `comm-${Date.now()}`, ...publicPostData }, ...prev]);
      if (user && isFirebaseConfigured && user.uid !== 'local-demo-user') {
        try {
          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'communityPosts'), publicPostData);
        } catch {}
      }
      showToast(isRTL ? 'تم حفظ الملاحظة ونشرها في مجتمع الطلاب!' : 'Note saved & published to Student Community!');
    } else {
      showToast(isRTL ? 'تم حفظ الملاحظة الخاصة' : 'Private note saved!');
    }

    setShowNoteModal(false);
    setNoteForm({
      title: '',
      subject: 'Molecular Biology',
      lecture: 'Lecture 1',
      content: '',
      isPublic: false,
      attachmentName: '',
      attachmentData: ''
    });
  };

  // Community Interactions
  const [commSearch, setCommSearch] = useState<string>('');
  const [commSubjectFilter, setCommSubjectFilter] = useState<string>('All');
  const [commYearFilter, setCommYearFilter] = useState<string>('All');
  const [selectedPostModal, setSelectedPostModal] = useState<CommunityPost | null>(null);
  const [commentInput, setCommentInput] = useState<string>('');

  const filteredCommunityPosts = useMemo(() => {
    return communityPosts.filter((post) => {
      const matchesSearch =
        post.title.toLowerCase().includes(commSearch.toLowerCase()) ||
        post.summary.toLowerCase().includes(commSearch.toLowerCase()) ||
        post.subject.toLowerCase().includes(commSearch.toLowerCase());
      const matchesSub = commSubjectFilter === 'All' || post.subject === commSubjectFilter;
      const matchesYear = commYearFilter === 'All' || String(post.yearNum) === commYearFilter;
      return matchesSearch && matchesSub && matchesYear;
    });
  }, [communityPosts, commSearch, commSubjectFilter, commYearFilter]);

  const toggleLikePost = (postId: string) => {
    setCommunityPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );
  };

  const toggleBookmarkPost = (postId: string) => {
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, bookmarkedByMe: !p.bookmarkedByMe } : p))
    );
    showToast(isRTL ? 'تم تحديث المحفوظات' : 'Bookmark updated');
  };

  const handleAddComment = (postId: string) => {
    if (!commentInput.trim()) return;
    const newComment = { id: `c-${Date.now()}`, user: studentProfile.name, text: commentInput };
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, comments: [...(p.comments || []), newComment] } : p))
    );
    if (selectedPostModal?.id === postId) {
      setSelectedPostModal((prev) => (prev ? { ...prev, comments: [...(prev.comments || []), newComment] } : null));
    }
    setCommentInput('');
    showToast(isRTL ? 'تم إضافة تعليقك' : 'Comment posted!');
  };

  const handleDownloadResource = (post: CommunityPost) => {
    if (post.attachmentData) {
      const link = document.createElement('a');
      link.href = post.attachmentData;
      link.download = post.fileName || 'StudySpace_Resource';
      link.click();
    } else {
      const blob = new Blob([`${post.title}\nSubject: ${post.subject}\nAuthor: ${post.authorName}\n\n${post.content}`], {
        type: 'text/plain;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = post.fileName || `${post.title.replace(/\s+/g, '_')}.txt`;
      link.click();
      URL.revokeObjectURL(url);
    }
    showToast(isRTL ? 'جاري تنزيل الملف...' : 'Resource downloaded!');
  };

  // ============================================================================
  // CALENDAR & EVENTS HANDLERS
  // ============================================================================
  const [calView, setCalView] = useState<'monthly' | 'weekly' | 'daily'>('monthly');
  const [newEventForm, setNewEventForm] = useState<{
    title: string;
    category: EventCategory;
    subject: string;
    date: string;
    time: string;
    description: string;
  }>({
    title: '',
    category: 'exam',
    subject: 'Molecular Biology',
    date: new Date().toISOString().split('T')[0],
    time: '09:00 AM',
    description: ''
  });

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventForm.title.trim()) return;
    const ev: AcademicEvent = { id: `ev-${Date.now()}`, ...newEventForm };
    const updated = [...events, ev];
    setEvents(updated);
    saveWorkspaceToCloud({ events: updated });
    setNewEventForm({
      title: '',
      category: 'exam',
      subject: 'Molecular Biology',
      date: new Date().toISOString().split('T')[0],
      time: '09:00 AM',
      description: ''
    });
    showToast(isRTL ? 'تمت إضافة الحدث للتقويم' : 'Academic event & reminder added!');
  };

  const deleteEvent = (id: string) => {
    const updated = events.filter((e) => e.id !== id);
    setEvents(updated);
    saveWorkspaceToCloud({ events: updated });
  };

  // ============================================================================
  // PROFILE & CURRICULUM CONFIGURATOR
  // ============================================================================
  const [newSubjectForm, setNewSubjectForm] = useState({ name: '', nameAr: '', year: 3, semester: 1 });
  const [editingProfileMode, setEditingProfileMode] = useState<boolean>(false);

  const handleAddCustomSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectForm.name.trim()) return;
    const sub: BiotechSubject = {
      id: `sub-${Date.now()}`,
      name: newSubjectForm.name,
      nameAr: newSubjectForm.nameAr || newSubjectForm.name,
      year: Number(newSubjectForm.year),
      semester: Number(newSubjectForm.semester),
      color: '#10B981'
    };
    const updated = [...subjects, sub];
    setSubjects(updated);
    saveWorkspaceToCloud({ subjects: updated });
    setNewSubjectForm({ name: '', nameAr: '', year: 3, semester: 1 });
    showToast(isRTL ? 'تمت إضافة المادة للمنهج' : 'Subject added to your curriculum!');
  };

  const handleDeleteSubject = (id: string) => {
    const updated = subjects.filter((s) => s.id !== id);
    setSubjects(updated);
    saveWorkspaceToCloud({ subjects: updated });
  };

  // Computed Analytics Metrics
  const todayStudiedMinutes = studentProfile.weeklyMinutes[6] || 65;
  const dailyGoalPct = Math.min(100, Math.round((todayStudiedMinutes / studentProfile.dailyGoalMinutes) * 100));
  const totalStudyHours = (studentProfile.weeklyMinutes.reduce((a, b) => a + b, 0) / 60).toFixed(1);
  const avgQuizScore = quizHistory.length
    ? Math.round(quizHistory.reduce((acc, q) => acc + q.score, 0) / quizHistory.length)
    : 0;
  const masteredCardsCount = flashcards.filter((c) => c.mastery === 'easy').length;
  const taskCompletionPct = tasks.length
    ? Math.round((tasks.filter((tk) => tk.completed).length / tasks.length) * 100)
    : 0;

  const todayFormatted = new Date().toLocaleDateString(isRTL ? 'ar-EG' : 'en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // ============================================================================
  // RENDER: LOADING & AUTHENTICATION GATEWAY
  // ============================================================================
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#102A43] flex flex-col items-center justify-center text-white p-6">
        <div className="w-16 h-16 rounded-2xl bg-[#10B981]/20 border border-[#10B981]/40 flex items-center justify-center mb-4 animate-pulse">
          <Dna className="w-9 h-9 text-[#10B981]" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">STUDY SPACE</h1>
        <p className="text-sm text-slate-300 mt-1">Initializing Biotechnology Workspace...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div
        dir={isRTL ? 'rtl' : 'ltr'}
        className={`min-h-screen flex flex-col lg:flex-row transition-colors ${
          darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#F8FAFC] text-slate-900'
        }`}
      >
        {/* Left Brand Showcase Panel */}
        <div className="lg:w-1/2 bg-[#102A43] text-white p-8 lg:p-14 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[#10B981]/10 blur-3xl pointer-events-none" />
          <div className="absolute -left-24 bottom-0 w-80 h-80 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#10B981] flex items-center justify-center shadow-lg shadow-emerald-950/50">
                <Dna className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="font-bold text-xl tracking-tight block">{t.appName}</span>
                <span className="text-xs text-emerald-300 font-medium">{t.faculty}</span>
              </div>
            </div>
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#10B981]" />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
          </div>

          <div className="my-10 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-emerald-300 text-xs font-medium mb-5">
              <Microscope className="w-3.5 h-3.5" />
              <span>{t.faculty} • كلّية التكنولوجيا الحيوية</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
              {t.tagline}
            </h1>
            <p className="text-slate-300 mt-4 text-base sm:text-lg max-w-xl leading-relaxed">
              {isRTL
                ? 'منصتك الأكاديمية المتكاملة لإدارة الوقت، المذاكرة الذكية، الاختبارات التفاعلية، البطاقات التعليمية، ومشاركة الملخصات لطلاب التكنولوجيا الحيوية.'
                : 'Your all-in-one academic operating system built specifically for Biotechnology students—combining Pomodoro planning, AI-assisted quizzes, spaced-repetition flashcards, and peer lecture sharing.'}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-8">
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <FlaskConical className="w-5 h-5 text-[#10B981] mb-2" />
                <div className="text-sm font-semibold">22+ Biotech Courses</div>
                <div className="text-xs text-slate-400">Years 1–4 Curriculum</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <Brain className="w-5 h-5 text-[#10B981] mb-2" />
                <div className="text-sm font-semibold">AI Quiz & Flashcards</div>
                <div className="text-xs text-slate-400">Spaced Repetition</div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 col-span-2 sm:col-span-1">
                <Users className="w-5 h-5 text-[#10B981] mb-2" />
                <div className="text-sm font-semibold">Student Community</div>
                <div className="text-xs text-slate-400">Peer Lab Notes & PDFs</div>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400 relative z-10">
            © 2026 STUDY SPACE — Academic Productivity Platform for Biotechnology
          </div>
        </div>

        {/* Right Authentication Form Panel */}
        <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-md">
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight">{t.loginTitle}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.loginSubtitle}</p>
            </div>

            <button
              type="button"
              onClick={handleDemoStudentLogin}
              disabled={authSubmitting}
              className="w-full py-3.5 px-4 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white font-semibold text-sm shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition mb-6 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.demoLogin}</span>
            </button>

            <div className="relative flex py-2 items-center mb-6">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              <span className="flex-shrink mx-3 text-xs uppercase tracking-wider text-slate-400">
                {isRTL ? 'أو باستخدام البريد الجامعي' : 'or continue with student account'}
              </span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            </div>

            {authMode !== 'forgot' && (
              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-white dark:bg-slate-900 text-[#102A43] dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthError('');
                  }}
                  className={`py-2 text-xs font-semibold rounded-lg transition cursor-pointer ${
                    authMode === 'signup'
                      ? 'bg-white dark:bg-slate-900 text-[#102A43] dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t.signUp}
                </button>
              </div>
            )}

            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'signup' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">{t.fullName}</label>
                    <input
                      type="text"
                      required
                      value={authForm.name}
                      onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                      placeholder="e.g., Ahmed El-Kholy"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">{t.academicYear}</label>
                      <select
                        value={authForm.year}
                        onChange={(e) => setAuthForm({ ...authForm, year: Number(e.target.value) })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]"
                      >
                        <option value={1}>{t.year} 1</option>
                        <option value={2}>{t.year} 2</option>
                        <option value={3}>{t.year} 3</option>
                        <option value={4}>{t.year} 4</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Specialization</label>
                      <input
                        type="text"
                        value={authForm.track}
                        onChange={(e) => setAuthForm({ ...authForm, track: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.email}</label>
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  placeholder="student@biotech.edu.eg"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]"
                />
              </div>

              {authMode !== 'forgot' && (
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-semibold">{t.password}</label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setAuthMode('forgot')}
                        className="text-xs text-[#10B981] hover:underline cursor-pointer"
                      >
                        {t.forgotPassword}
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    required
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]"
                  />
                </div>
              )}

              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.confirmPassword}</label>
                  <input
                    type="password"
                    required
                    value={authForm.confirmPassword}
                    onChange={(e) => setAuthForm({ ...authForm, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3 rounded-xl bg-[#102A43] hover:bg-slate-800 text-white font-semibold text-sm transition shadow-sm cursor-pointer"
              >
                {authSubmitting
                  ? 'Please wait...'
                  : authMode === 'login'
                  ? t.signIn
                  : authMode === 'signup'
                  ? t.signUp
                  : 'Send Reset Link'}
              </button>

              {authMode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="w-full text-xs text-slate-500 hover:underline mt-2 cursor-pointer"
                >
                  Back to Sign In
                </button>
              )}
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER: MAIN AUTHENTICATED PLATFORM SHELL
  // ============================================================================
  const navItems: Array<{ id: 'home' | 'planner' | 'study' | 'community' | 'profile'; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'planner', label: t.navPlanner, icon: CalendarIcon },
    { id: 'study', label: t.navStudy, icon: BookOpen },
    { id: 'community', label: t.navCommunity, icon: Users },
    { id: 'profile', label: t.navProfile, icon: User }
  ];

  const quote = BIOTECH_QUOTES[new Date().getDate() % BIOTECH_QUOTES.length];

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className={`min-h-screen flex flex-col md:flex-row transition-colors duration-200 ${
        darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#F8FAFC] text-slate-900'
      }`}
    >
      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div
            className={`px-4 py-2.5 rounded-full shadow-lg text-xs font-semibold flex items-center gap-2 text-white ${
              toast.type === 'error' ? 'bg-rose-600' : 'bg-[#102A43] border border-[#10B981]/50'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Desktop Left Sidebar Navigation */}
      <aside
        className={`hidden md:flex md:w-64 lg:w-72 flex-col justify-between border-e shrink-0 sticky top-0 h-screen p-5 ${
          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0]'
        }`}
      >
        <div>
          <div className="flex items-center gap-3 px-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#102A43] flex items-center justify-center shadow-sm">
              <Dna className="w-5 h-5 text-[#10B981]" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-[#102A43] dark:text-white">
                {t.appName}
              </h1>
              <p className="text-[11px] font-medium text-[#10B981]">{t.faculty}</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[#102A43] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#10B981]' : ''}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            onClick={() => setShowCalendarModal(true)}
            className="w-full mt-6 flex items-center justify-between px-3.5 py-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 transition cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#10B981]" />
              {t.openCalendar}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#10B981] text-white text-[10px]">
              {events.length}
            </span>
          </button>
        </div>

        <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="flex-1 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#10B981]" />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>

          <div
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 cursor-pointer hover:opacity-90 transition"
          >
            <div className="w-9 h-9 rounded-full bg-[#102A43] text-white flex items-center justify-center text-base">
              {studentProfile.avatar}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold truncate">{studentProfile.name}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {t.year} {studentProfile.year} • Biotech
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-8">
        {/* Mobile Top Header */}
        <header
          className={`md:hidden sticky top-0 z-30 px-4 py-3 border-b flex items-center justify-between backdrop-blur-md ${
            darkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-[#E2E8F0]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#102A43] flex items-center justify-center">
              <Dna className="w-4 h-4 text-[#10B981]" />
            </div>
            <div>
              <span className="font-bold text-sm block leading-none">{t.appName}</span>
              <span className="text-[10px] text-[#10B981] font-medium">{t.faculty}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowCalendarModal(true)}
              className="p-2 rounded-lg bg-emerald-500/10 text-[#10B981] relative"
            >
              <CalendarIcon className="w-4 h-4" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#10B981]" />
            </button>
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold"
            >
              {lang === 'en' ? 'AR' : 'EN'}
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Main Viewport Container */}
        <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          {/* TAB 1: HOME DASHBOARD */}
          {activeTab === 'home' && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#102A43] text-white p-6 sm:p-8 shadow-sm relative overflow-hidden">
                <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-[#10B981]/15 blur-2xl pointer-events-none" />
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                  <div>
                    <p className="text-xs font-medium text-emerald-300 uppercase tracking-wider mb-1">
                      {todayFormatted}
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                      {t.welcomeBack} {studentProfile.name.split(' ')[0]} 👋
                    </h2>
                    <p className="text-sm text-slate-300 mt-2 max-w-xl italic">
                      "{quote.text}"
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-4 py-3 rounded-2xl border border-white/10">
                      <div className="relative w-12 h-12 flex items-center justify-center">
                        <svg className="w-12 h-12 -rotate-90" viewBox="0 0 36 36">
                          <path
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="rgba(255,255,255,0.15)"
                            strokeWidth="3.5"
                          />
                          <path
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="#10B981"
                            strokeWidth="3.5"
                            strokeDasharray={`${dailyGoalPct}, 100`}
                          />
                        </svg>
                        <span className="absolute text-[11px] font-bold">{dailyGoalPct}%</span>
                      </div>
                      <div>
                        <p className="text-xs text-slate-300">{t.dailyGoal}</p>
                        <p className="text-sm font-bold">
                          {todayStudiedMinutes} / {studentProfile.dailyGoalMinutes}m
                        </p>
                      </div>
                    </div>

                    <div className="bg-white/10 backdrop-blur-sm px-4 py-3 rounded-2xl border border-white/10 flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                        <Flame className="w-5 h-5 text-amber-400" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-300">{t.studyStreak}</p>
                        <p className="text-sm font-bold">
                          {studentProfile.streakDays} {t.days}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  onClick={() => { setActiveTab('study'); setStudySubTab('quizzes'); }}
                  className={`p-4 rounded-2xl border text-start transition hover:border-[#10B981] group cursor-pointer ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-[#10B981] flex items-center justify-center mb-3 group-hover:scale-105 transition">
                    <Brain className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold">{t.takeQuiz}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{quizzes.length} Biotech Sets</p>
                </button>

                <button
                  onClick={() => { setActiveTab('study'); setStudySubTab('flashcards'); }}
                  className={`p-4 rounded-2xl border text-start transition hover:border-[#10B981] group cursor-pointer ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center mb-3 group-hover:scale-105 transition">
                    <Layers className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold">{t.reviewCards}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{flashcards.length} Spaced Cards</p>
                </button>

                <button
                  onClick={() => { setActiveTab('study'); setStudySubTab('notes'); setShowNoteModal(true); }}
                  className={`p-4 rounded-2xl border text-start transition hover:border-[#10B981] group cursor-pointer ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-3 group-hover:scale-105 transition">
                    <FileText className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold">{t.newNote}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Private or Shared</p>
                </button>

                <button
                  onClick={() => setShowCalendarModal(true)}
                  className={`p-4 rounded-2xl border text-start transition hover:border-[#10B981] group cursor-pointer ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-3 group-hover:scale-105 transition">
                    <CalendarIcon className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-bold">{t.openCalendar}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{events.length} Upcoming</p>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div
                  className={`lg:col-span-2 rounded-2xl border p-5 ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                      {t.todaysTasks}
                    </h3>
                    <button
                      onClick={openNewTaskModal}
                      className="text-xs font-semibold text-[#10B981] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> {t.addTask}
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {tasks.slice(0, 4).map((task) => (
                      <div
                        key={task.id}
                        className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition ${
                          darkMode
                            ? 'bg-slate-950/60 border-slate-800'
                            : 'bg-slate-50/70 border-slate-200/70'
                        }`}
                      >
                        <button
                          onClick={() => toggleTaskComplete(task.id)}
                          className="flex items-center gap-3 text-start flex-1 min-w-0 cursor-pointer"
                        >
                          {task.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-semibold truncate ${
                                task.completed ? 'line-through text-slate-400' : ''
                              }`}
                            >
                              {task.title}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-[#10B981] font-medium">
                                {task.subject}
                              </span>
                              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {task.estMinutes}m
                              </span>
                            </div>
                          </div>
                        </button>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                            task.priority === 'High'
                              ? 'bg-rose-500/10 text-rose-500'
                              : task.priority === 'Medium'
                              ? 'bg-amber-500/10 text-amber-500'
                              : 'bg-slate-500/10 text-slate-500'
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-5 ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base flex items-center gap-2">
                      <Clock className="w-4 h-4 text-rose-500" />
                      {t.upcomingExams}
                    </h3>
                    <button
                      onClick={() => setShowCalendarModal(true)}
                      className="text-xs text-[#10B981] font-semibold hover:underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>

                  <div className="space-y-3">
                    {events.slice(0, 3).map((ev) => {
                      const daysDiff = Math.max(
                        0,
                        Math.ceil((new Date(ev.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                      );
                      return (
                        <div
                          key={ev.id}
                          className={`p-3.5 rounded-xl border-s-4 ${
                            ev.category === 'exam'
                              ? 'border-s-rose-500 bg-rose-500/5'
                              : ev.category === 'assignment'
                              ? 'border-s-amber-500 bg-amber-500/5'
                              : 'border-s-[#10B981] bg-emerald-500/5'
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <p className="text-xs font-bold leading-snug">{ev.title}</p>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#102A43] text-white shrink-0">
                              {daysDiff === 0 ? 'Today' : `In ${daysDiff}d`}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">
                            {ev.subject} • {ev.date} ({ev.time})
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div
                  className={`rounded-2xl border p-5 ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sm">{t.weeklyStats}</h3>
                    <span className="text-xs font-bold text-[#10B981]">{totalStudyHours} hrs</span>
                  </div>
                  <div className="flex items-end justify-between h-36 gap-2 pt-4">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                      const mins = studentProfile.weeklyMinutes[i] || 0;
                      const heightPct = Math.min(100, Math.round((mins / 180) * 100));
                      return (
                        <div key={day} className="flex-1 flex flex-col items-center gap-1.5">
                          <span className="text-[10px] text-slate-400 font-medium">{mins}m</span>
                          <div className="w-full h-24 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-end overflow-hidden">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full rounded-t-lg transition-all duration-500 ${
                                i === 6 ? 'bg-[#10B981]' : 'bg-[#102A43] dark:bg-emerald-600/70'
                              }`}
                            />
                          </div>
                          <span className="text-[11px] font-semibold text-slate-500">{day}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div
                  className={`lg:col-span-2 rounded-2xl border p-5 ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                  }`}
                >
                  <h3 className="font-bold text-base mb-4">{t.continueStudying}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {quizzes.slice(0, 2).map((q) => (
                      <div
                        key={q.id}
                        className={`p-4 rounded-xl border flex flex-col justify-between ${
                          darkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50 border-slate-200/80'
                        }`}
                      >
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981]">
                            {q.subject}
                          </span>
                          <h4 className="font-bold text-sm mt-2">{q.title}</h4>
                          <p className="text-xs text-slate-500 mt-1">{q.lecture}</p>
                        </div>
                        <button
                          onClick={() => { setActiveTab('study'); setStudySubTab('quizzes'); startQuizSession(q); }}
                          className="mt-4 w-full py-2 rounded-lg bg-[#102A43] hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 text-[#10B981]" />
                          {t.startQuiz}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SMART STUDY PLANNER & POMODORO FOCUS TIMER */}
          {activeTab === 'planner' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">{t.navPlanner}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Organize Biotech lab reports, lecture revisions, and focused Pomodoro sessions
                  </p>
                </div>
                <button
                  onClick={openNewTaskModal}
                  className="px-4 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-sm self-start cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {t.addTask}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div
                  className={`rounded-2xl border p-6 flex flex-col justify-between ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-sm flex items-center gap-2">
                        <Timer className="w-4 h-4 text-[#10B981]" />
                        {t.pomodoroTimer}
                      </h3>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 mb-6">
                      {([
                        { id: 'focus', label: t.focus },
                        { id: 'short', label: t.shortBreak },
                        { id: 'long', label: t.longBreak }
                      ] as const).map((m) => (
                        <button
                          key={m.id}
                          onClick={() => switchPomoMode(m.id)}
                          className={`py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            pomoMode === m.id
                              ? 'bg-[#102A43] text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    <div className="text-center my-6">
                      <div className="text-5xl font-extrabold tracking-tight font-mono text-[#102A43] dark:text-white">
                        {formatTimer(secondsLeft)}
                      </div>
                      <p className="text-xs text-[#10B981] font-semibold mt-2">
                        Studying: {pomoSubject}
                      </p>
                    </div>

                    <div className="mb-5">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        Active Biotech Subject
                      </label>
                      <select
                        value={pomoSubject}
                        onChange={(e) => setPomoSubject(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs font-medium"
                      >
                        {subjects.map((s) => (
                          <option key={s.id} value={s.name} className="text-slate-900">
                            {isRTL ? s.nameAr : s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setPomoRunning(!pomoRunning)}
                      className="flex-1 py-3 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      {pomoRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {pomoRunning ? t.pause : t.start}
                    </button>
                    <button
                      onClick={() => switchPomoMode(pomoMode)}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                      title={t.reset}
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  className={`lg:col-span-2 rounded-2xl border p-6 ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                      {([
                        { id: 'daily', label: t.daily },
                        { id: 'weekly', label: t.weekly },
                        { id: 'monthly', label: t.monthly }
                      ] as const).map((v) => (
                        <button
                          key={v.id}
                          onClick={() => setPlannerView(v.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            plannerView === v.id
                              ? 'bg-white dark:bg-slate-900 text-[#102A43] dark:text-white shadow-xs'
                              : 'text-slate-500'
                          }`}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>

                    <div className="text-xs font-semibold text-slate-500">
                      {tasks.filter((tk) => tk.completed).length} / {tasks.length} Completed
                    </div>
                  </div>

                  {tasks.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 text-sm">{t.noTasks}</div>
                  ) : (
                    <div className="space-y-3">
                      {tasks.map((task) => (
                        <div
                          key={task.id}
                          className={`p-4 rounded-xl border flex items-center justify-between gap-3 transition ${
                            darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50/80 border-slate-200/80'
                          }`}
                        >
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <button
                              onClick={() => toggleTaskComplete(task.id)}
                              className="mt-0.5 cursor-pointer"
                            >
                              {task.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                              ) : (
                                <Circle className="w-5 h-5 text-slate-400" />
                              )}
                            </button>
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm font-bold ${
                                  task.completed ? 'line-through text-slate-400' : ''
                                }`}
                              >
                                {task.title}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                <span className="text-[11px] px-2 py-0.5 rounded bg-[#102A43] text-white font-medium">
                                  {task.subject}
                                </span>
                                <span
                                  className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                                    task.priority === 'High'
                                      ? 'bg-rose-500/15 text-rose-500'
                                      : task.priority === 'Medium'
                                      ? 'bg-amber-500/15 text-amber-500'
                                      : 'bg-emerald-500/15 text-[#10B981]'
                                  }`}
                                >
                                  {task.priority}
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  Due: {task.deadline} • {task.estMinutes}m
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => openEditTaskModal(task)}
                              className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => deleteTask(task.id)}
                              className="p-2 rounded-lg hover:bg-rose-500/10 text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: STUDY HUB (QUIZZES, FLASHCARDS, MY NOTES, ANALYTICS) */}
          {activeTab === 'study' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
                  {([
                    { id: 'quizzes', label: t.quizzes, icon: Brain },
                    { id: 'flashcards', label: t.flashcards, icon: Layers },
                    { id: 'notes', label: t.myNotes, icon: FileText },
                    { id: 'analytics', label: t.analytics, icon: BarChart3 }
                  ] as const).map((sub) => {
                    const SubIcon = sub.icon;
                    const active = studySubTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        onClick={() => { setStudySubTab(sub.id); setActiveQuiz(null); }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#102A43] text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                        }`}
                      >
                        <SubIcon className={`w-4 h-4 ${active ? 'text-[#10B981]' : ''}`} />
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SUB-TAB 3A: QUIZ CENTER */}
              {studySubTab === 'quizzes' && (
                <div>
                  {!activeQuiz ? (
                    <div className="space-y-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h2 className="text-xl font-bold">Biotechnology Quiz Center</h2>
                          <p className="text-xs text-slate-500">
                            Test your mastery across Molecular Biology, Genetics, Immunology & more
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => setShowAIQuizModal(true)}
                            className="px-4 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer"
                          >
                            <Sparkles className="w-4 h-4" />
                            {t.aiQuizGen}
                          </button>
                          <button
                            onClick={() => setShowCreateQuizModal(true)}
                            className="px-4 py-2.5 rounded-xl bg-[#102A43] hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            {t.createQuiz}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <select
                          value={quizSubjectFilter}
                          onChange={(e) => setQuizSubjectFilter(e.target.value)}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                          }`}
                        >
                          <option value="All">All Biotech Subjects</option>
                          {subjects.map((s) => (
                            <option key={s.id} value={s.name}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={quizDifficultyFilter}
                          onChange={(e) => setQuizDifficultyFilter(e.target.value)}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                            darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                          }`}
                        >
                          <option value="All">All Difficulties</option>
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {quizzes
                          .filter(
                            (q) =>
                              (quizSubjectFilter === 'All' || q.subject === quizSubjectFilter) &&
                              (quizDifficultyFilter === 'All' || q.difficulty === quizDifficultyFilter)
                          )
                          .map((quiz) => (
                            <div
                              key={quiz.id}
                              className={`p-5 rounded-2xl border flex flex-col justify-between transition hover:border-[#10B981] ${
                                darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-[#10B981]">
                                    {quiz.subject}
                                  </span>
                                  <span className="text-[11px] font-semibold text-slate-400">
                                    {quiz.difficulty} • {quiz.questions.length} Qs
                                  </span>
                                </div>
                                <h3 className="font-bold text-base leading-snug">{quiz.title}</h3>
                                <p className="text-xs text-slate-500 mt-1">{quiz.lecture}</p>
                              </div>
                              <button
                                onClick={() => startQuizSession(quiz)}
                                className="mt-5 w-full py-2.5 rounded-xl bg-[#102A43] hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                              >
                                <Play className="w-3.5 h-3.5 text-[#10B981]" />
                                {t.startQuiz}
                              </button>
                            </div>
                          ))}
                      </div>

                      <div
                        className={`p-5 rounded-2xl border ${
                          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0]'
                        }`}
                      >
                        <h3 className="font-bold text-sm mb-3">{t.quizHistory}</h3>
                        <div className="space-y-2">
                          {quizHistory.map((h) => (
                            <div
                              key={h.id}
                              className="flex items-center justify-between py-2 border-b last:border-none border-slate-100 dark:border-slate-800 text-xs"
                            >
                              <div>
                                <span className="font-bold">{h.quizTitle}</span>
                                <span className="text-slate-400 mx-2">• {h.subject}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-slate-400">{h.date}</span>
                                <span className="font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-[#10B981]">
                                  {h.score}%
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`max-w-3xl mx-auto p-6 sm:p-8 rounded-2xl border ${
                        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-6">
                        <div>
                          <span className="text-xs font-bold text-[#10B981]">{activeQuiz.subject}</span>
                          <h3 className="font-bold text-lg">{activeQuiz.title}</h3>
                        </div>
                        <div className="flex items-center gap-3">
                          {!quizSubmitted && (
                            <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-500 font-mono text-xs font-bold">
                              {formatTimer(quizTimeLeft)}
                            </span>
                          )}
                          <button
                            onClick={() => setActiveQuiz(null)}
                            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {!quizSubmitted ? (
                        <div>
                          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 mb-6 overflow-hidden">
                            <div
                              style={{
                                width: `${((currentQIndex + 1) / activeQuiz.questions.length) * 100}%`
                              }}
                              className="h-full bg-[#10B981] transition-all"
                            />
                          </div>

                          {(() => {
                            const q = activeQuiz.questions[currentQIndex];
                            return (
                              <div className="space-y-5">
                                <p className="text-xs font-semibold text-slate-400">
                                  Question {currentQIndex + 1} of {activeQuiz.questions.length}
                                </p>
                                <h4 className="text-base sm:text-lg font-bold leading-relaxed">
                                  {q.question}
                                </h4>

                                {q.type === 'short' ? (
                                  <input
                                    type="text"
                                    value={quizAnswers[q.id] || ''}
                                    onChange={(e) =>
                                      setQuizAnswers({ ...quizAnswers, [q.id]: e.target.value })
                                    }
                                    placeholder="Type your concise scientific answer..."
                                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm"
                                  />
                                ) : (
                                  <div className="space-y-2.5">
                                    {(q.options || []).map((opt) => {
                                      const selected = quizAnswers[q.id] === opt;
                                      return (
                                        <button
                                          key={opt}
                                          type="button"
                                          onClick={() =>
                                            setQuizAnswers({ ...quizAnswers, [q.id]: opt })
                                          }
                                          className={`w-full p-4 rounded-xl border text-start text-sm font-medium transition cursor-pointer ${
                                            selected
                                              ? 'border-[#10B981] bg-[#10B981]/10 text-[#10B981] font-bold'
                                              : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                                          }`}
                                        >
                                          {opt}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}

                                <div className="flex justify-between pt-4">
                                  <button
                                    disabled={currentQIndex === 0}
                                    onClick={() => setCurrentQIndex(currentQIndex - 1)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                                  >
                                    Previous
                                  </button>
                                  {currentQIndex < activeQuiz.questions.length - 1 ? (
                                    <button
                                      onClick={() => setCurrentQIndex(currentQIndex + 1)}
                                      className="px-5 py-2.5 rounded-xl bg-[#102A43] text-white text-xs font-bold cursor-pointer"
                                    >
                                      {t.nextQuestion}
                                    </button>
                                  ) : (
                                    <button
                                      onClick={handleSubmitQuiz}
                                      className="px-6 py-2.5 rounded-xl bg-[#10B981] text-white text-xs font-bold cursor-pointer"
                                    >
                                      {t.submitQuiz}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      ) : (
                        <div className="space-y-6">
                          <div className="p-5 rounded-2xl bg-[#102A43] text-white flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <p className="text-xs text-emerald-300 uppercase font-bold">Final Score</p>
                              <h4 className="text-3xl font-extrabold mt-1">
                                {quizHistory[0]?.score ?? 0}%
                              </h4>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setReviewIncorrectOnly(!reviewIncorrectOnly)}
                                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                              >
                                {reviewIncorrectOnly ? 'Show All Questions' : t.reviewIncorrect}
                              </button>
                              <button
                                onClick={() => setActiveQuiz(null)}
                                className="px-4 py-2 rounded-xl bg-[#10B981] text-white text-xs font-bold cursor-pointer"
                              >
                                Done
                              </button>
                            </div>
                          </div>

                          <div className="space-y-4">
                            {activeQuiz.questions
                              .filter((q) => {
                                if (!reviewIncorrectOnly) return true;
                                const u = (quizAnswers[q.id] || '').trim().toLowerCase();
                                return u !== q.correctAnswer.trim().toLowerCase();
                              })
                              .map((q, idx) => {
                                const userAns = quizAnswers[q.id] || 'No answer';
                                const isRight =
                                  userAns.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
                                return (
                                  <div
                                    key={q.id}
                                    className={`p-4 rounded-xl border ${
                                      isRight
                                        ? 'border-emerald-500/40 bg-emerald-500/5'
                                        : 'border-rose-500/40 bg-rose-500/5'
                                    }`}
                                  >
                                    <p className="text-sm font-bold">
                                      {idx + 1}. {q.question}
                                    </p>
                                    <p className="text-xs mt-2">
                                      Your Answer:{' '}
                                      <span className={isRight ? 'text-[#10B981] font-bold' : 'text-rose-500 font-bold'}>
                                        {userAns}
                                      </span>
                                    </p>
                                    {!isRight && (
                                      <p className="text-xs text-[#10B981] font-bold mt-1">
                                        Correct Answer: {q.correctAnswer}
                                      </p>
                                    )}
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 bg-white/60 dark:bg-slate-950/60 p-2.5 rounded-lg">
                                      <strong>Scientific Explanation:</strong> {q.explanation}
                                    </p>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* SUB-TAB 3B: FLASHCARDS */}
              {studySubTab === 'flashcards' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold">Spaced-Repetition Flashcards</h2>
                      <p className="text-xs text-slate-500">
                        Active recall decks organized by Biotechnology subject and lecture
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={fcSubjectFilter}
                        onChange={(e) => { setFcSubjectFilter(e.target.value); setCurrentCardIdx(0); setIsFlipped(false); }}
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold ${
                          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                        }`}
                      >
                        <option value="All">All Decks ({flashcards.length})</option>
                        {subjects.map((s) => (
                          <option key={s.id} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => setShowAddCardModal(true)}
                        className="px-4 py-2 rounded-xl bg-[#10B981] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        {t.newDeck}
                      </button>
                    </div>
                  </div>

                  {activeFlashcard ? (
                    <div className="max-w-2xl mx-auto space-y-5">
                      <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
                        <span>
                          Card {currentCardIdx + 1} of {filteredFlashcards.length}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-[#10B981]">
                          Next Review: {activeFlashcard.nextReview}
                        </span>
                      </div>

                      <div
                        onClick={() => setIsFlipped(!isFlipped)}
                        className={`min-h-[270px] rounded-3xl border-2 p-8 flex flex-col justify-between cursor-pointer transition-all duration-300 shadow-sm ${
                          isFlipped
                            ? 'bg-[#102A43] text-white border-[#10B981]'
                            : darkMode
                            ? 'bg-slate-900 border-slate-800 hover:border-[#10B981]'
                            : 'bg-white border-[#E2E8F0] hover:border-[#10B981]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#10B981]/15 text-[#10B981]">
                            {activeFlashcard.subject} • {activeFlashcard.lecture}
                          </span>
                          <span className="text-[11px] opacity-60">
                            {isFlipped ? 'ANSWER' : 'QUESTION'}
                          </span>
                        </div>

                        <div className="my-6 text-center">
                          <p className="text-base sm:text-xl font-bold leading-relaxed">
                            {isFlipped ? activeFlashcard.back : activeFlashcard.front}
                          </p>
                        </div>

                        <div className="text-center text-xs opacity-60 flex items-center justify-center gap-1.5">
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>{t.flipCard}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <button
                          onClick={() => handleRateFlashcard('hard')}
                          className="py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 font-bold text-xs transition cursor-pointer"
                        >
                          {t.hard} (10m)
                        </button>
                        <button
                          onClick={() => handleRateFlashcard('medium')}
                          className="py-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 font-bold text-xs transition cursor-pointer"
                        >
                          {t.mediumDiff} (1d)
                        </button>
                        <button
                          onClick={() => handleRateFlashcard('easy')}
                          className="py-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-[#10B981] font-bold text-xs transition cursor-pointer"
                        >
                          {t.easy} (4d)
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-slate-400 text-sm">
                      No flashcards in this subject deck yet. Create your first card!
                    </div>
                  )}
                </div>
              )}

              {/* SUB-TAB 3C: MY NOTES */}
              {studySubTab === 'notes' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold">{t.myNotes}</h2>
                      <p className="text-xs text-slate-500">
                        Organize private lecture notes or publish summaries to the Biotechnology community
                      </p>
                    </div>
                    <button
                      onClick={() => setShowNoteModal(true)}
                      className="px-4 py-2.5 rounded-xl bg-[#10B981] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      {t.newNote}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {notes.map((n) => (
                      <div
                        key={n.id}
                        className={`p-5 rounded-2xl border flex flex-col justify-between ${
                          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-emerald-500/10 text-[#10B981]">
                              {n.subject} • {n.lecture}
                            </span>
                            <span className="text-[11px] flex items-center gap-1 text-slate-400 font-medium">
                              {n.isPublic ? (
                                <>
                                  <Unlock className="w-3 h-3 text-[#10B981]" /> Public
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3 h-3" /> Private
                                </>
                              )}
                            </span>
                          </div>
                          <h3 className="font-bold text-base">{n.title}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 whitespace-pre-line line-clamp-4">
                            {n.content}
                          </p>
                        </div>

                        {n.attachmentName && (
                          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                            <span className="text-[#10B981] font-medium truncate">
                              📎 {n.attachmentName}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUB-TAB 3D: STUDENT ANALYTICS */}
              {studySubTab === 'analytics' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-bold">Student Performance Analytics</h2>
                    <p className="text-xs text-slate-500">
                      Track your study consistency, quiz mastery, and Biotechnology subject readiness
                    </p>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div
                      className={`p-5 rounded-2xl border ${
                        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0]'
                      }`}
                    >
                      <p className="text-xs text-slate-500">{t.totalHours}</p>
                      <p className="text-2xl font-extrabold mt-1 text-[#10B981]">{totalStudyHours}h</p>
                      <p className="text-[11px] text-slate-400 mt-1">This week</p>
                    </div>
                    <div
                      className={`p-5 rounded-2xl border ${
                        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0]'
                      }`}
                    >
                      <p className="text-xs text-slate-500">{t.avgScore}</p>
                      <p className="text-2xl font-extrabold mt-1">{avgQuizScore}%</p>
                      <p className="text-[11px] text-[#10B981] mt-1">{quizHistory.length} quizzes taken</p>
                    </div>
                    <div
                      className={`p-5 rounded-2xl border ${
                        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0]'
                      }`}
                    >
                      <p className="text-xs text-slate-500">{t.cardsMastered}</p>
                      <p className="text-2xl font-extrabold mt-1">
                        {masteredCardsCount} / {flashcards.length}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">Spaced repetition</p>
                    </div>
                    <div
                      className={`p-5 rounded-2xl border ${
                        darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0]'
                      }`}
                    >
                      <p className="text-xs text-slate-500">{t.completionRate}</p>
                      <p className="text-2xl font-extrabold mt-1">{taskCompletionPct}%</p>
                      <p className="text-[11px] text-slate-400 mt-1">Planner tasks</p>
                    </div>
                  </div>

                  <div
                    className={`p-6 rounded-2xl border ${
                      darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0]'
                    }`}
                  >
                    <h3 className="font-bold text-base mb-4">Biotechnology Subject Readiness</h3>
                    <div className="space-y-4">
                      {[
                        { sub: 'Molecular Biology', pct: 88 },
                        { sub: 'Genetic Engineering', pct: 76 },
                        { sub: 'Immunology', pct: 92 },
                        { sub: 'Biochemistry', pct: 81 },
                        { sub: 'Bioinformatics', pct: 68 }
                      ].map((item) => (
                        <div key={item.sub}>
                          <div className="flex justify-between text-xs font-semibold mb-1.5">
                            <span>{item.sub}</span>
                            <span className="text-[#10B981]">{item.pct}%</span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              style={{ width: `${item.pct}%` }}
                              className="h-full bg-[#10B981] rounded-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: STUDENT COMMUNITY & SHARED NOTES */}
          {activeTab === 'community' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">Biotech Student Community</h2>
                  <p className="text-xs text-slate-500">
                    Share lab protocols, lecture summaries, and exam revision sheets across years
                  </p>
                </div>
                <button
                  onClick={() => { setNoteForm((prev) => ({ ...prev, isPublic: true })); setShowNoteModal(true); }}
                  className="px-4 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-sm self-start cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  {t.shareResource}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute top-3 start-3.5" />
                  <input
                    type="text"
                    value={commSearch}
                    onChange={(e) => setCommSearch(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className={`w-full ps-10 pe-4 py-2.5 rounded-xl border text-xs ${
                      darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  />
                </div>
                <select
                  value={commSubjectFilter}
                  onChange={(e) => setCommSubjectFilter(e.target.value)}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="All">All Subjects</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  value={commYearFilter}
                  onChange={(e) => setCommYearFilter(e.target.value)}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <option value="All">{t.allYears}</option>
                  <option value="1">{t.year} 1</option>
                  <option value="2">{t.year} 2</option>
                  <option value="3">{t.year} 3</option>
                  <option value="4">{t.year} 4</option>
                </select>
              </div>

              <div className="space-y-4">
                {filteredCommunityPosts.map((post) => (
                  <div
                    key={post.id}
                    className={`p-5 sm:p-6 rounded-2xl border transition ${
                      darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#102A43] text-white flex items-center justify-center text-lg">
                          {post.authorAvatar}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{post.authorName}</p>
                          <p className="text-[11px] text-slate-500">
                            {post.authorYear} • {post.createdAt}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-[#10B981]">
                        {post.subject}
                      </span>
                    </div>

                    <h3
                      onClick={() => setSelectedPostModal(post)}
                      className="text-base sm:text-lg font-bold hover:text-[#10B981] cursor-pointer transition"
                    >
                      {post.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                      {post.summary}
                    </p>

                    <div
                      className={`mt-4 p-3 rounded-xl border flex items-center justify-between gap-3 ${
                        darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200/80'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-5 h-5 text-[#10B981] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{post.fileName}</p>
                          <p className="text-[10px] text-slate-400">{post.fileType}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => setSelectedPostModal(post)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Read
                        </button>
                        <button
                          onClick={() => handleDownloadResource(post)}
                          className="px-3 py-1.5 rounded-lg bg-[#102A43] text-white text-xs font-semibold hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5 text-[#10B981]" /> Download
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => toggleLikePost(post.id)}
                          className={`flex items-center gap-1.5 font-semibold cursor-pointer ${
                            post.likedByMe ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-rose-500' : ''}`} />
                          <span>{post.likes}</span>
                        </button>
                        <button
                          onClick={() => setSelectedPostModal(post)}
                          className="flex items-center gap-1.5 font-semibold text-slate-500 hover:text-[#10B981] cursor-pointer"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>{post.comments?.length || 0}</span>
                        </button>
                        <button
                          onClick={() => toggleBookmarkPost(post.id)}
                          className={`flex items-center gap-1.5 font-semibold cursor-pointer ${
                            post.bookmarkedByMe ? 'text-[#10B981]' : 'text-slate-500'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${post.bookmarkedByMe ? 'fill-[#10B981]' : ''}`} />
                        </button>
                      </div>

                      <button
                        onClick={() =>
                          showToast(
                            isRTL
                              ? 'تم إرسال البلاغ للمراجعة الأكاديمية'
                              : 'Reported to academic moderators for review.'
                          )
                        }
                        className="text-slate-400 hover:text-rose-500 flex items-center gap-1 cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: STUDENT PROFILE & BIOTECH CURRICULUM CONFIGURATOR */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div
                className={`p-6 rounded-2xl border ${
                  darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-[#102A43] text-white flex items-center justify-center text-3xl shadow-sm">
                      {studentProfile.avatar}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{studentProfile.name}</h2>
                      <p className="text-xs text-[#10B981] font-semibold">
                        {t.faculty} • {t.year} {studentProfile.year}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{studentProfile.email}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingProfileMode(!editingProfileMode)}
                      className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {editingProfileMode ? t.save : t.editProfile}
                    </button>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      {t.logout}
                    </button>
                  </div>
                </div>

                {editingProfileMode ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t.fullName}</label>
                      <input
                        type="text"
                        value={studentProfile.name}
                        onChange={(e) => {
                          const updated = { ...studentProfile, name: e.target.value };
                          setStudentProfile(updated);
                          saveWorkspaceToCloud({ profile: updated });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t.academicYear}</label>
                      <select
                        value={studentProfile.year}
                        onChange={(e) => {
                          const updated = { ...studentProfile, year: Number(e.target.value) };
                          setStudentProfile(updated);
                          saveWorkspaceToCloud({ profile: updated });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                      >
                        <option value={1}>{t.year} 1</option>
                        <option value={2}>{t.year} 2</option>
                        <option value={3}>{t.year} 3</option>
                        <option value={4}>{t.year} 4</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Daily Study Goal (Minutes)</label>
                      <input
                        type="number"
                        min={15}
                        max={600}
                        value={studentProfile.dailyGoalMinutes}
                        onChange={(e) => {
                          const updated = { ...studentProfile, dailyGoalMinutes: Number(e.target.value) };
                          setStudentProfile(updated);
                          saveWorkspaceToCloud({ profile: updated });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Avatar Icon</label>
                      <div className="flex gap-2">
                        {['🧬', '🔬', '🧪', '🦠', '🌿', '🎓'].map((av) => (
                          <button
                            key={av}
                            type="button"
                            onClick={() => {
                              const updated = { ...studentProfile, avatar: av };
                              setStudentProfile(updated);
                              saveWorkspaceToCloud({ profile: updated });
                            }}
                            className={`w-9 h-9 rounded-lg border text-base cursor-pointer ${
                              studentProfile.avatar === av
                                ? 'border-[#10B981] bg-[#10B981]/15'
                                : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {av}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                    {studentProfile.bio}
                  </p>
                )}
              </div>

              <div
                className={`p-6 rounded-2xl border ${
                  darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2E8F0] shadow-xs'
                }`}
              >
                <div className="mb-4">
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-[#10B981]" />
                    {t.curriculumConfig}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Customize subjects across Years 1–4 to match your specific Faculty of Biotechnology bylaws
                  </p>
                </div>

                <form onSubmit={handleAddCustomSubject} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 mb-6">
                  <input
                    type="text"
                    placeholder="Subject Name (English)"
                    value={newSubjectForm.name}
                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, name: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <input
                    type="text"
                    placeholder="اسم المادة (بالعربية)"
                    value={newSubjectForm.nameAr}
                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, nameAr: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                  />
                  <select
                    value={newSubjectForm.year}
                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, year: Number(e.target.value) })}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
                  >
                    <option value={1}>{t.year} 1</option>
                    <option value={2}>{t.year} 2</option>
                    <option value={3}>{t.year} 3</option>
                    <option value={4}>{t.year} 4</option>
                  </select>
                  <button
                    type="submit"
                    className="py-2 px-4 rounded-xl bg-[#102A43] text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    + {t.addSubject}
                  </button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((yr) => (
                    <div
                      key={yr}
                      className={`p-4 rounded-xl border ${
                        darkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50 border-slate-200/80'
                      }`}
                    >
                      <h4 className="font-bold text-xs uppercase tracking-wider text-[#10B981] mb-2.5">
                        {t.year} {yr} ({subjects.filter((s) => s.year === yr).length} Courses)
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {subjects
                          .filter((s) => s.year === yr)
                          .map((sub) => (
                            <span
                              key={sub.id}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium ${
                                darkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
                              }`}
                            >
                              <span>{isRTL ? sub.nameAr : sub.name}</span>
                              <button
                                onClick={() => handleDeleteSubject(sub.id)}
                                className="text-slate-400 hover:text-rose-500 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className={`md:hidden fixed bottom-0 inset-x-0 z-40 border-t px-2 py-1.5 flex items-center justify-around backdrop-blur-lg ${
          darkMode ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-[#E2E8F0]'
        }`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition ${
                active ? 'text-[#10B981]' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* MODALS */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md rounded-2xl p-6 border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-base">{editingTask ? 'Edit Study Task' : t.addTask}</h3>
              <button onClick={() => setShowTaskModal(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveTask} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">{t.taskTitle}</label>
                <input
                  type="text"
                  required
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="e.g., Prepare SDS-PAGE Gel Protocol"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.subject}</label>
                  <select
                    value={taskForm.subject}
                    onChange={(e) => setTaskForm({ ...taskForm, subject: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.name} className="text-slate-900">
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.priority}</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as Priority })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  >
                    <option value="Low" className="text-slate-900">{t.low}</option>
                    <option value="Medium" className="text-slate-900">{t.medium}</option>
                    <option value="High" className="text-slate-900">{t.high}</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.deadline}</label>
                  <input
                    type="date"
                    value={taskForm.deadline}
                    onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.estMinutes}</label>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    value={taskForm.estMinutes}
                    onChange={(e) => setTaskForm({ ...taskForm, estMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#10B981] text-white text-xs font-bold cursor-pointer"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAIQuizModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-lg rounded-2xl p-6 border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#10B981]" />
                {t.aiQuizGen}
              </h3>
              <button onClick={() => setShowAIQuizModal(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleGenerateAIQuiz} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.subject}</label>
                  <select
                    value={aiSubjectInput}
                    onChange={(e) => setAiSubjectInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.name} className="text-slate-900">
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Difficulty</label>
                  <select
                    value={aiDiffInput}
                    onChange={(e) => setAiDiffInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                  >
                    <option value="Easy" className="text-slate-900">Easy</option>
                    <option value="Medium" className="text-slate-900">Medium</option>
                    <option value="Hard" className="text-slate-900">Hard</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Paste Lecture Notes or Enter Biotech Topic
                </label>
                <textarea
                  rows={4}
                  required
                  value={aiTopicInput}
                  onChange={(e) => setAiTopicInput(e.target.value)}
                  placeholder="e.g., Operon regulation in prokaryotes, Trp operon attenuation, or paste your lecture notes here..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={aiGenerating}
                className="w-full py-3 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {aiGenerating ? 'Generating University Biotech Quiz...' : 'Generate & Start Quiz'}
              </button>
            </form>
          </div>
        </div>
      )}

      {showCreateQuizModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-lg rounded-2xl p-6 border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-base">{t.createQuiz}</h3>
              <button onClick={() => setShowCreateQuizModal(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCustomQuiz} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Quiz Title (e.g., Virology Midterm Practice)"
                value={customQuizForm.title}
                onChange={(e) => setCustomQuizForm({ ...customQuizForm, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={customQuizForm.subject}
                  onChange={(e) => setCustomQuizForm({ ...customQuizForm, subject: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.name} className="text-slate-900">
                      {s.name}
                    </option>
                  ))}
                </select>
                <select
                  value={customQuizForm.difficulty}
                  onChange={(e) => setCustomQuizForm({ ...customQuizForm, difficulty: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                >
                  <option value="Easy" className="text-slate-900">Easy</option>
                  <option value="Medium" className="text-slate-900">Medium</option>
                  <option value="Hard" className="text-slate-900">Hard</option>
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Question 1 Prompt"
                value={customQuizForm.q1Text}
                onChange={(e) => setCustomQuizForm({ ...customQuizForm, q1Text: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Option A"
                  value={customQuizForm.q1OptA}
                  onChange={(e) => setCustomQuizForm({ ...customQuizForm, q1OptA: e.target.value })}
                  className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Option B"
                  value={customQuizForm.q1OptB}
                  onChange={(e) => setCustomQuizForm({ ...customQuizForm, q1OptB: e.target.value })}
                  className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
                <input
                  type="text"
                  placeholder="Option C"
                  value={customQuizForm.q1OptC}
                  onChange={(e) => setCustomQuizForm({ ...customQuizForm, q1OptC: e.target.value })}
                  className="px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold">Correct Option:</span>
                {['A', 'B', 'C'].map((opt) => (
                  <label key={opt} className="flex items-center gap-1 text-xs">
                    <input
                      type="radio"
                      checked={customQuizForm.q1Correct === opt}
                      onChange={() => setCustomQuizForm({ ...customQuizForm, q1Correct: opt })}
                    />
                    {opt}
                  </label>
                ))}
              </div>
              <input
                type="text"
                placeholder="Scientific Explanation (Optional)"
                value={customQuizForm.q1Exp}
                onChange={(e) => setCustomQuizForm({ ...customQuizForm, q1Exp: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#102A43] text-white text-xs font-bold cursor-pointer"
              >
                Save Quiz
              </button>
            </form>
          </div>
        </div>
      )}

      {showAddCardModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md rounded-2xl p-6 border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-base">Create Biotech Flashcard</h3>
              <button onClick={() => setShowAddCardModal(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateFlashcard} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={newCardForm.subject}
                  onChange={(e) => setNewCardForm({ ...newCardForm, subject: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.name} className="text-slate-900">
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newCardForm.lecture}
                  onChange={(e) => setNewCardForm({ ...newCardForm, lecture: e.target.value })}
                  placeholder="Lecture # / Topic"
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Front (Question / Term)</label>
                <textarea
                  rows={2}
                  required
                  value={newCardForm.front}
                  onChange={(e) => setNewCardForm({ ...newCardForm, front: e.target.value })}
                  placeholder="e.g., What is the role of Reverse Transcriptase in RT-PCR?"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Back (Answer / Mechanism)</label>
                <textarea
                  rows={3}
                  required
                  value={newCardForm.back}
                  onChange={(e) => setNewCardForm({ ...newCardForm, back: e.target.value })}
                  placeholder="Synthesizes complementary DNA (cDNA) from an mRNA template..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#10B981] text-white text-xs font-bold cursor-pointer"
              >
                Add to Deck
              </button>
            </form>
          </div>
        </div>
      )}

      {showNoteModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-lg rounded-2xl p-6 border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-base">{t.shareResource}</h3>
              <button onClick={() => setShowNoteModal(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveNote} className="space-y-3.5">
              <input
                type="text"
                required
                placeholder="Note or Summary Title"
                value={noteForm.title}
                onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={noteForm.subject}
                  onChange={(e) => setNoteForm({ ...noteForm, subject: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.name} className="text-slate-900">
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={noteForm.lecture}
                  onChange={(e) => setNoteForm({ ...noteForm, lecture: e.target.value })}
                  placeholder="Lecture Number"
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
              </div>
              <textarea
                rows={4}
                required
                value={noteForm.content}
                onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                placeholder="Write your lecture summary, lab steps, or key pathways..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />

              <div className="flex items-center justify-between p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                <label className="text-xs font-semibold text-[#10B981] flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{noteForm.attachmentName || 'Attach PDF or Lab Diagram Image'}</span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.txt"
                    onChange={handleFileAttachment}
                    className="hidden"
                  />
                </label>
                {noteForm.attachmentName && (
                  <button
                    type="button"
                    onClick={() => setNoteForm({ ...noteForm, attachmentName: '', attachmentData: '' })}
                    className="text-rose-500 text-xs cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
                <span className="text-xs font-semibold">
                  {noteForm.isPublic ? t.publicNote : t.privateNote}
                </span>
                <button
                  type="button"
                  onClick={() => setNoteForm({ ...noteForm, isPublic: !noteForm.isPublic })}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    noteForm.isPublic
                      ? 'bg-[#10B981] text-white'
                      : 'bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {noteForm.isPublic ? 'Shared Publicly' : 'Keep Private'}
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#102A43] text-white text-xs font-bold cursor-pointer"
              >
                {t.save}
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedPostModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl p-6 border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex justify-between items-start gap-3 mb-4">
              <div>
                <span className="text-xs font-bold text-[#10B981]">{selectedPostModal.subject}</span>
                <h3 className="font-bold text-lg mt-0.5">{selectedPostModal.title}</h3>
                <p className="text-xs text-slate-500">
                  By {selectedPostModal.authorName} • {selectedPostModal.authorYear}
                </p>
              </div>
              <button onClick={() => setSelectedPostModal(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className={`p-4 rounded-xl text-xs sm:text-sm whitespace-pre-line leading-relaxed mb-5 ${
                darkMode ? 'bg-slate-950' : 'bg-slate-50'
              }`}
            >
              {selectedPostModal.content}
            </div>

            {selectedPostModal.attachmentData && selectedPostModal.attachmentData.startsWith('data:image') && (
              <img
                src={selectedPostModal.attachmentData}
                alt="Uploaded attachment"
                className="w-full max-h-64 object-contain rounded-xl mb-5 border border-slate-200 dark:border-slate-800"
              />
            )}

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-3">
                Student Discussion ({selectedPostModal.comments?.length || 0})
              </h4>
              <div className="space-y-2.5 mb-4">
                {(selectedPostModal.comments || []).map((c) => (
                  <div
                    key={c.id}
                    className={`p-3 rounded-xl text-xs ${
                      darkMode ? 'bg-slate-800/70' : 'bg-slate-100'
                    }`}
                  >
                    <span className="font-bold text-[#10B981]">{c.user}: </span>
                    <span>{c.text}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Ask a question or thank the contributor..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
                <button
                  onClick={() => handleAddComment(selectedPostModal.id)}
                  className="px-4 py-2 rounded-xl bg-[#10B981] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCalendarModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-6 border ${
              darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-[#10B981]" />
                  {t.calendarEvents}
                </h3>
                <p className="text-xs text-slate-500">
                  Manage Biotechnology midterms, lab practicals, and assignment deadlines
                </p>
              </div>
              <button onClick={() => setShowCalendarModal(false)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 w-fit mb-5">
              {(['monthly', 'weekly', 'daily'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setCalView(v)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                    calView === v ? 'bg-[#102A43] text-white' : 'text-slate-500'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleAddEvent}
              className={`p-4 rounded-xl border mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3 ${
                darkMode ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <input
                type="text"
                required
                placeholder="Event Title (e.g., Immunology Lab Quiz)"
                value={newEventForm.title}
                onChange={(e) => setNewEventForm({ ...newEventForm, title: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              />
              <select
                value={newEventForm.category}
                onChange={(e) => setNewEventForm({ ...newEventForm, category: e.target.value as EventCategory })}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              >
                <option value="exam" className="text-slate-900">{t.exam}</option>
                <option value="lecture" className="text-slate-900">{t.lecture}</option>
                <option value="assignment" className="text-slate-900">{t.assignment}</option>
                <option value="personal" className="text-slate-900">{t.personal}</option>
              </select>
              <select
                value={newEventForm.subject}
                onChange={(e) => setNewEventForm({ ...newEventForm, subject: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.name} className="text-slate-900">
                    {s.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={newEventForm.date}
                  onChange={(e) => setNewEventForm({ ...newEventForm, date: e.target.value })}
                  className="flex-1 px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#10B981] text-white text-xs font-bold cursor-pointer"
                >
                  + Add
                </button>
              </div>
            </form>

            <div className="space-y-2.5">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                    darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          ev.category === 'exam'
                            ? 'bg-rose-500'
                            : ev.category === 'assignment'
                            ? 'bg-amber-500'
                            : 'bg-[#10B981]'
                        }`}
                      />
                      <span className="text-sm font-bold">{ev.title}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {ev.subject} • {ev.date} at {ev.time}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteEvent(ev.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
