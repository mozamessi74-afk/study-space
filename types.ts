export type Language = 'en' | 'ar';
export type Priority = 'Low' | 'Medium' | 'High';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type MasteryLevel = 'hard' | 'medium' | 'easy';
export type EventCategory = 'exam' | 'lecture' | 'assignment' | 'personal';

export interface BiotechSubject {
  id: string;
  name: string;
  nameAr: string;
  year: number;
  semester: number;
  color: string;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'tf' | 'short';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Quiz {
  id: string;
  title: string;
  subject: string;
  lecture: string;
  difficulty: string;
  timeLimitMinutes: number;
  questions: QuizQuestion[];
}

export interface QuizHistoryItem {
  id: string;
  quizTitle: string;
  subject: string;
  score: number;
  total: number;
  date: string;
}

export interface Flashcard {
  id: string;
  subject: string;
  lecture: string;
  front: string;
  back: string;
  mastery: MasteryLevel;
  nextReview: string;
}

export interface StudyNote {
  id: string;
  title: string;
  subject: string;
  lecture: string;
  content: string;
  isPublic: boolean;
  attachmentName: string;
  attachmentData: string;
  updatedAt: string;
}

export interface CommunityComment {
  id: string;
  user: string;
  text: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorYear: string;
  authorAvatar: string;
  subject: string;
  yearNum: number;
  title: string;
  summary: string;
  content: string;
  fileType: string;
  fileName: string;
  attachmentData?: string;
  likes: number;
  likedByMe: boolean;
  bookmarkedByMe: boolean;
  createdAt: string;
  comments: CommunityComment[];
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  priority: Priority;
  deadline: string;
  estMinutes: number;
  completed: boolean;
}

export interface AcademicEvent {
  id: string;
  title: string;
  category: EventCategory;
  subject: string;
  date: string;
  time: string;
  description: string;
}

export interface StudentProfile {
  name: string;
  email: string;
  year: number;
  track: string;
  bio: string;
  avatar: string;
  dailyGoalMinutes: number;
  streakDays: number;
  weeklyMinutes: number[];
}
