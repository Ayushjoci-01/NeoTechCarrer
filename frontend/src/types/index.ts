export type AccentTone = "purple" | "cyan" | "pink" | "blue";

export type WorkMode = "Remote" | "Hybrid" | "On-site";

export type EmploymentType = "Full-time" | "Part-time" | "Contract" | "Internship";

export type JobCategory = "Job Portal" | "Government Job";

export interface Job {
  id: string;
  title: string;
  company: string;
  logoInitials: string;
  companyImageUrl?: string;
  location: string;
  locations?: string[];
  officeLocation?: string;
  workMode: WorkMode;
  salaryRange: string;
  experience: string;
  employmentType: EmploymentType;
  jobType?: string;
  jobCategory?: JobCategory;
  governmentState?: string;
  isTrending?: boolean;
  qualification?: string;
  qualifications?: string[];
  requisitionId?: string;
  requiredSkill?: string;
  masterSkill?: string;
  language?: string;
  workShift?: string;
  deadlineDate?: string; // ISO YYYY-MM-DD
  skills: string[];
  shortDescription: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  matchPercentage: number;
  accent: AccentTone;
  postedAt: string;
  createdAt?: string;
  applyUrl?: string;
  status?: "active" | "paused" | "closed";
  applicants?: number;
}

export interface Candidate {
  id: string;
  name: string;
  avatarInitials: string;
  avatarGradient: string;
  headline: string;
  location: string;
  skills: string[];
  education: string;
  experience: string;
  experienceYears: number;
  expectedSalary: string;
  bio: string;
  portfolioUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  projects: { title: string; tech: string; impact: string }[];
  matchPercentage: number;
  availability: string;
  accent: AccentTone;
  mutualInterest?: boolean;
}

export type AppLanguage = "en" | "hi";

export type PayPeriod = "per_hour" | "per_month" | "per_year";

export interface SeekerPreferences {
  language: AppLanguage;
  state?: string;
  city: string;
  postcode: string;
  minSalary: string;
  payPeriod: PayPeriod;
  jobTypes: string[];
  jobTitles: string[];
  skills: string[];
  fullName: string;
  phone: string;
  headline: string;
  experienceYears: string;
  qualification?: string;
  education: string;
  bio: string;
  portfolioUrl: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: "seeker" | "recruiter";
  headline?: string;
  onboardingCompleted?: boolean;
  preferences?: SeekerPreferences;
  proUnlocked?: boolean;
}

export interface PaymentReceipt {
  utrNumber: string;
  payerName: string;
  upiId: string;
  amount: number;
  receiptName: string;
  submittedAt: string;
}

export interface SwipeHistoryItem {
  id: string;
  direction: "left" | "right";
  targetType: "job" | "candidate";
}

export interface MatchEvent {
  id: string;
  type: "job" | "candidate";
  title: string;
  subtitle: string;
  matchPercentage: number;
  initials: string;
  accent: AccentTone;
  applyUrl?: string;
}

export interface Notice {
  id: string;
  title: string;
  message: string;
  tag: "Important" | "Update" | "Deadline" | "Event";
  link?: string;
  createdAt: string;
}

export interface UserFeedback {
  id: string;
  userId?: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  swipeCount: number;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface DailyTestQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation?: string;
}

export interface DailyTestConfig {
  id: string;
  title: string;
  description?: string;
  testCode: string; // 6-digit PIN
  questions: DailyTestQuestion[];
  published: boolean;
  createdAt?: string;
  updatedAt: string;
}

export interface DailyTestScore {
  id: string;
  userId?: string;
  userName: string;
  userEmail: string;
  testId?: string;
  testTitle?: string;
  score: number;
  correctCount?: number;
  wrongCount?: number;
  unansweredCount?: number;
  total: number;
  percentage: number;
  timeTakenSec: number;
  tabSwitches: number;
  testCode: string;
  submittedAt: string;
}

export interface AppNotification {
  id: string;
  message: string;
  tone: "info" | "success" | "error";
}
