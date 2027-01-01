import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
} from "firebase/firestore";
import { auth, db, googleProvider, isRecruiterEmail } from "../lib/firebase";
import { getDaysLeftInfo } from "../lib/url";
import { INITIAL_CANDIDATES, INITIAL_JOBS } from "../data/mockData";
import type {
  AppNotification,
  Candidate,
  Job,
  MatchEvent,
  Notice,
  SeekerPreferences,
  SwipeHistoryItem,
  UserFeedback,
  ContactMessage,
  DailyTestConfig,
  DailyTestScore,
  UserSession,
} from "../types";

const STORAGE_KEY = "neotech_jobs_app_state_v3";

function isJobExpired(job: Job): boolean {
  return getDaysLeftInfo(job.deadlineDate).expired;
}

function getJobSignature(job: Pick<Job, "company" | "title" | "location">): string {
  const norm = (s?: string) => (s || "").trim().toLowerCase().replace(/\s+/g, " ");
  return `${norm(job.company)}::${norm(job.title)}::${norm(job.location)}`;
}

function dedupeJobs(jobs: Job[]): Job[] {
  const seen = new Set<string>();
  const unique: Job[] = [];
  for (const job of jobs) {
    const sig = getJobSignature(job);
    if (seen.has(sig)) continue;
    seen.add(sig);
    unique.push(job);
  }
  return unique;
}

interface PersistedState {
  user: UserSession | null;
  jobs: Job[];
  notices: Notice[];
  candidates: Candidate[];
  appliedJobIds: string[];
  passedJobIds: string[];
  savedJobIds: string[];
  shortlistedCandidateIds: string[];
  rejectedCandidateIds: string[];
  jobHistory: SwipeHistoryItem[];
  candidateHistory: SwipeHistoryItem[];
  seekerPreferencesMap: Record<string, SeekerPreferences>;
  feedbacks: UserFeedback[];
  contactMessages: ContactMessage[];
  feedbackPromptDismissed: boolean;
  dailyTests: DailyTestConfig[];
  dailyTestScores: DailyTestScore[];
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const rawJobs = parsed.jobs?.length ? parsed.jobs : INITIAL_JOBS;
      const activeJobs = rawJobs.filter((j) => !isJobExpired(j));
      const activeSet = new Set(activeJobs.map((j) => j.id));
      return {
        user: null,
        jobs: activeJobs,
        notices: parsed.notices ?? [],
        candidates: parsed.candidates?.length ? parsed.candidates : INITIAL_CANDIDATES,
        appliedJobIds: (parsed.appliedJobIds ?? []).filter((id) => activeSet.has(id)),
        passedJobIds: (parsed.passedJobIds ?? []).filter((id) => activeSet.has(id)),
        savedJobIds: (parsed.savedJobIds ?? []).filter((id) => activeSet.has(id)),
        shortlistedCandidateIds: parsed.shortlistedCandidateIds ?? [],
        rejectedCandidateIds: parsed.rejectedCandidateIds ?? [],
        jobHistory: parsed.jobHistory ?? [],
        candidateHistory: parsed.candidateHistory ?? [],
        seekerPreferencesMap: parsed.seekerPreferencesMap ?? {},
        feedbacks: parsed.feedbacks ?? [],
        contactMessages: parsed.contactMessages ?? [],
        feedbackPromptDismissed: Boolean(parsed.feedbackPromptDismissed),
        dailyTests: parsed.dailyTests ?? [],
        dailyTestScores: parsed.dailyTestScores ?? [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    user: null,
    jobs: INITIAL_JOBS,
    notices: [],
    candidates: INITIAL_CANDIDATES,
    appliedJobIds: [],
    passedJobIds: [],
    savedJobIds: [],
    shortlistedCandidateIds: [],
    rejectedCandidateIds: [],
    jobHistory: [],
    candidateHistory: [],
    seekerPreferencesMap: {},
    feedbacks: [],
    contactMessages: [],
    feedbackPromptDismissed: false,
    dailyTests: [],
    dailyTestScores: [],
  };
}

interface AppContextValue extends PersistedState {
  activeMatch: MatchEvent | null;
  notification: AppNotification | null;
  authReady: boolean;
  isRecruiter: boolean;
  dismissMatch: () => void;
  notify: (message: string, tone?: AppNotification["tone"]) => void;
  swipeJob: (jobId: string, direction: "left" | "right") => void;
  undoJobSwipe: () => void;
  resetJobDeck: () => void;
  toggleSaveJob: (jobId: string) => void;
  swipeCandidate: (candidateId: string, direction: "left" | "right") => void;
  undoCandidateSwipe: () => void;
  resetCandidateDeck: () => void;
  createJob: (job: Omit<Job, "id" | "postedAt" | "applicants" | "matchPercentage">) => Job;
  updateJob: (jobId: string, patch: Partial<Job>) => void;
  deleteJob: (jobId: string) => void;
  createNotice: (notice: Omit<Notice, "id" | "createdAt">) => Notice;
  createNotices: (notices: Omit<Notice, "id" | "createdAt">[]) => Notice[];
  updateNotice: (noticeId: string, patch: Partial<Notice>) => void;
  deleteNotice: (noticeId: string) => void;
  loginWithGoogle: (role: "seeker" | "recruiter") => Promise<UserSession>;
  loginWithEmail: (email: string, password: string, role: "seeker" | "recruiter") => Promise<UserSession>;
  signupWithEmail: (
    name: string,
    email: string,
    password: string,
    role: "seeker" | "recruiter"
  ) => Promise<UserSession>;
  login: (user: UserSession) => void;
  logout: () => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  saveSeekerPreferences: (preferences: SeekerPreferences) => Promise<void>;
  withdrawApplication: (jobId: string) => void;
  deleteAccount: () => Promise<void>;
  submitFeedback: (rating: number, comment: string, swipeCount: number) => void;
  dismissFeedbackPrompt: () => void;
  deleteFeedback: (feedbackId: string) => void;
  submitContactMessage: (name: string, email: string, message: string) => void;
  deleteContactMessage: (messageId: string) => void;
  saveDailyTest: (config: DailyTestConfig) => void;
  deleteDailyTest: (testId: string) => void;
  submitDailyTestScore: (entry: Omit<DailyTestScore, "id" | "submittedAt">) => DailyTestScore;
  clearDailyTestScores: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadState);
  const [activeMatch, setActiveMatch] = useState<MatchEvent | null>(null);
  const [notification, setNotification] = useState<AppNotification | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Persist local mirror for instant load & offline resilience
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const notify = useCallback((message: string, tone: AppNotification["tone"] = "info") => {
    const id = `${Date.now()}-${Math.random()}`;
    setNotification({ id, message, tone });
    window.setTimeout(() => {
      setNotification((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  }, []);

  // Helper: sync user selections to Firestore (non-blocking if rules aren't open yet)
  const syncUserDoc = useCallback((uid: string, patch: Record<string, unknown>) => {
    setDoc(doc(db, "users", uid), patch, { merge: true }).catch(() => {
      // Firestore may not be enabled yet — local state remains intact
    });
  }, []);

  // Real-time Firestore listener for jobs (auto-removes expired jobs when time completes)
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "jobs"),
      (snap) => {
        if (snap.empty && snap.metadata.fromCache) return;
        const remoteJobs = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Job, "id">) }))
          .sort((a, b) => {
            const aTime = (a as Job & { createdAt?: string }).createdAt || "";
            const bTime = (b as Job & { createdAt?: string }).createdAt || "";
            return bTime.localeCompare(aTime);
          });
        const expiredJobs = remoteJobs.filter(isJobExpired);
        const activeJobs = dedupeJobs(remoteJobs.filter((j) => !isJobExpired(j)));
        const activeSet = new Set(activeJobs.map((j) => j.id));

        if (expiredJobs.length > 0 && auth.currentUser && isRecruiterEmail(auth.currentUser.email)) {
          expiredJobs.forEach((ej) => {
            deleteDoc(doc(db, "jobs", ej.id)).catch(() => {});
          });
        }

        setState((prev) => ({
          ...prev,
          jobs: activeJobs,
          appliedJobIds: prev.appliedJobIds.filter((id) => activeSet.has(id)),
          passedJobIds: prev.passedJobIds.filter((id) => activeSet.has(id)),
          savedJobIds: prev.savedJobIds.filter((id) => activeSet.has(id)),
        }));
      },
      () => {
        // Fallback smoothly when Firestore isn't initialized yet
      }
    );
    return () => unsub();
  }, []);

  // Periodic check every 60s to auto-delete any job whose deadline has passed
  useEffect(() => {
    const purgeExpired = () => {
      setState((prev) => {
        const expired = prev.jobs.filter(isJobExpired);
        if (expired.length === 0) return prev;

        if (auth.currentUser && isRecruiterEmail(auth.currentUser.email)) {
          expired.forEach((ej) => {
            deleteDoc(doc(db, "jobs", ej.id)).catch(() => {});
          });
        }

        const activeJobs = prev.jobs.filter((j) => !isJobExpired(j));
        const activeSet = new Set(activeJobs.map((j) => j.id));
        return {
          ...prev,
          jobs: activeJobs,
          appliedJobIds: prev.appliedJobIds.filter((id) => activeSet.has(id)),
          passedJobIds: prev.passedJobIds.filter((id) => activeSet.has(id)),
          savedJobIds: prev.savedJobIds.filter((id) => activeSet.has(id)),
        };
      });
    };

    purgeExpired();
    const id = window.setInterval(purgeExpired, 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  // Real-time Firestore listener for Notice Board
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "notices"),
      (snap) => {
        if (snap.empty && snap.metadata.fromCache) return;
        const remoteNotices = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Notice, "id">) }))
          .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
        setState((prev) => ({ ...prev, notices: remoteNotices }));
      },
      () => {
        // Fallback smoothly to local notices if Firestore isn't initialized
      }
    );
    return () => unsub();
  }, []);

  // Real-time Firestore listener for User Feedback (visible to Admin)
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "feedback"),
      (snap) => {
        if (snap.empty && snap.metadata.fromCache) return;
        const remoteFeedbacks = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<UserFeedback, "id">) }))
          .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
        setState((prev) => ({ ...prev, feedbacks: remoteFeedbacks }));
      },
      () => {
        // Ignore if non-admin or Firestore rules restrict reading feedback
      }
    );
    return () => unsub();
  }, []);

  // Real-time Firestore listener for Contact Us messages (visible to Admin)
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "contactMessages"),
      (snap) => {
        if (snap.empty && snap.metadata.fromCache) return;
        const remoteMessages = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, "id">) }))
          .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
        setState((prev) => ({ ...prev, contactMessages: remoteMessages }));
      },
      () => {
        // Ignore if non-admin or Firestore rules restrict reading contactMessages
      }
    );
    return () => unsub();
  }, []);

  // Real-time Firestore listener for Daily Tests & leaderboard scores
  useEffect(() => {
    const unsubTests = onSnapshot(
      collection(db, "dailyTests"),
      (snap) => {
        if (snap.empty && snap.metadata.fromCache) return;
        const tests = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<DailyTestConfig, "id">) }))
          .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
        setState((prev) => ({ ...prev, dailyTests: tests }));
      },
      (err) => {
        console.error("[Firestore dailyTests listener error]", err);
      }
    );

    // Backwards-compatible fallback listener for legacy dailyTest/current doc
    const unsubLegacy = onSnapshot(
      doc(db, "dailyTest", "current"),
      (snap) => {
        if (!snap.exists()) return;
        const legacy = { id: snap.id, ...(snap.data() as Omit<DailyTestConfig, "id">) };
        setState((prev) => {
          if (prev.dailyTests.some((t) => t.id === legacy.id || t.testCode === legacy.testCode)) {
            return prev;
          }
          return { ...prev, dailyTests: [legacy, ...prev.dailyTests] };
        });
      },
      () => {}
    );

    const unsubScores = onSnapshot(
      collection(db, "dailyTestScores"),
      (snap) => {
        if (snap.empty && snap.metadata.fromCache) return;
        const scores = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<DailyTestScore, "id">) }))
          .sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            const bCorr = b.correctCount ?? b.score;
            const aCorr = a.correctCount ?? a.score;
            if (bCorr !== aCorr) return bCorr - aCorr;
            if (a.timeTakenSec !== b.timeTakenSec) return a.timeTakenSec - b.timeTakenSec;
            return (a.submittedAt || "").localeCompare(b.submittedAt || "");
          });
        setState((prev) => ({ ...prev, dailyTestScores: scores }));
      },
      (err) => {
        console.error("[Firestore dailyTestScores listener error]", err);
      }
    );

    return () => {
      unsubTests();
      unsubLegacy();
      unsubScores();
    };
  }, []);

  // Real-time Firestore listener for current user's applied/saved/preferences
  useEffect(() => {
    const uid = state.user?.id;
    if (!uid || !auth.currentUser || auth.currentUser.uid !== uid) return undefined;

    const unsub = onSnapshot(
      doc(db, "users", uid),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        const remotePrefs = (data.preferences as SeekerPreferences | undefined) || undefined;
        setState((prev) => {
          if (!prev.user || prev.user.id !== uid) return prev;
          const finalPrefs = remotePrefs || prev.seekerPreferencesMap[uid];
          return {
            ...prev,
            user: {
              ...prev.user,
              name: finalPrefs?.fullName || data.name || prev.user.name,
              headline: finalPrefs?.headline || prev.user.headline,
              onboardingCompleted: Boolean(data.onboardingCompleted || finalPrefs),
              preferences: finalPrefs,
            },
            seekerPreferencesMap: finalPrefs
              ? { ...prev.seekerPreferencesMap, [uid]: finalPrefs }
              : prev.seekerPreferencesMap,
            appliedJobIds: Array.isArray(data.appliedJobIds) ? data.appliedJobIds : prev.appliedJobIds,
            passedJobIds: Array.isArray(data.passedJobIds) ? data.passedJobIds : prev.passedJobIds,
            savedJobIds: Array.isArray(data.savedJobIds) ? data.savedJobIds : prev.savedJobIds,
          };
        });
      },
      () => {
        // ignore listener errors if Firestore rules aren't enabled yet
      }
    );
    return () => unsub();
  }, [state.user?.id]);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setState((prev) => (prev.user ? { ...prev, user: null } : prev));
        setAuthReady(true);
        return;
      }

      let role: "seeker" | "recruiter" = isRecruiterEmail(fbUser.email) ? "recruiter" : "seeker";
      try {
        const snap = await getDoc(doc(db, "users", fbUser.uid));
        if (snap.exists()) {
          const data = snap.data();
          const prefs = (data.preferences as SeekerPreferences | undefined) || undefined;
          setState((prev) => {
            const localPrefs = prev.seekerPreferencesMap[fbUser.uid];
            const finalPrefs = prefs || localPrefs;
            const completed = Boolean(data.onboardingCompleted || finalPrefs);
            return {
              ...prev,
              user: {
                id: fbUser.uid,
                name: fbUser.displayName || data.name || finalPrefs?.fullName || fbUser.email?.split("@")[0] || "User",
                email: fbUser.email || data.email || "",
                role,
                headline: finalPrefs?.headline,
                onboardingCompleted: completed,
                preferences: finalPrefs,
              },
              seekerPreferencesMap: finalPrefs
                ? { ...prev.seekerPreferencesMap, [fbUser.uid]: finalPrefs }
                : prev.seekerPreferencesMap,
              appliedJobIds: Array.isArray(data.appliedJobIds) ? data.appliedJobIds : prev.appliedJobIds,
              passedJobIds: Array.isArray(data.passedJobIds) ? data.passedJobIds : prev.passedJobIds,
              savedJobIds: Array.isArray(data.savedJobIds) ? data.savedJobIds : prev.savedJobIds,
              shortlistedCandidateIds: Array.isArray(data.shortlistedCandidateIds)
                ? data.shortlistedCandidateIds
                : prev.shortlistedCandidateIds,
              rejectedCandidateIds: Array.isArray(data.rejectedCandidateIds)
                ? data.rejectedCandidateIds
                : prev.rejectedCandidateIds,
            };
          });
        } else {
          setState((prev) => {
            const localPrefs = prev.seekerPreferencesMap[fbUser.uid];
            return {
              ...prev,
              user: {
                id: fbUser.uid,
                name: fbUser.displayName || localPrefs?.fullName || fbUser.email?.split("@")[0] || "User",
                email: fbUser.email || "",
                role,
                headline: localPrefs?.headline,
                onboardingCompleted: Boolean(localPrefs),
                preferences: localPrefs,
              },
            };
          });
        }
      } catch {
        setState((prev) => ({
          ...prev,
          user: {
            id: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split("@")[0] || "User",
            email: fbUser.email || "",
            role,
          },
        }));
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  const dismissMatch = useCallback(() => setActiveMatch(null), []);

  const swipeJob = useCallback(
    (jobId: string, direction: "left" | "right") => {
      const job = state.jobs.find((j) => j.id === jobId);
      if (!job) return;

      setState((prev) => {
        const appliedJobIds =
          direction === "right"
            ? Array.from(new Set([jobId, ...prev.appliedJobIds]))
            : prev.appliedJobIds.filter((id) => id !== jobId);
        const passedJobIds =
          direction === "left"
            ? Array.from(new Set([jobId, ...prev.passedJobIds]))
            : prev.passedJobIds.filter((id) => id !== jobId);
        const savedJobIds =
          direction === "right"
            ? prev.savedJobIds.filter((id) => id !== jobId)
            : prev.savedJobIds;

        if (prev.user?.id && auth.currentUser?.uid === prev.user.id) {
          syncUserDoc(prev.user.id, { appliedJobIds, passedJobIds, savedJobIds });
        }

        return {
          ...prev,
          appliedJobIds,
          passedJobIds,
          savedJobIds,
          jobHistory: [{ id: jobId, direction, targetType: "job" as const }, ...prev.jobHistory].slice(0, 25),
        };
      });

      if (direction === "right") {
        notify(`Applied to ${job.title} at ${job.company}!`, "success");
        if (job.matchPercentage >= 88) {
          setActiveMatch({
            id: job.id,
            type: "job",
            title: job.title,
            subtitle: `${job.company} · ${job.location}`,
            matchPercentage: job.matchPercentage,
            initials: job.logoInitials,
            accent: job.accent,
            applyUrl: job.applyUrl,
          });
        }
      } else {
        notify(`Passed on ${job.title}`);
      }
    },
    [state.jobs, notify, syncUserDoc]
  );

  const undoJobSwipe = useCallback(() => {
    setState((prev) => {
      if (prev.jobHistory.length === 0) return prev;
      const [last, ...rest] = prev.jobHistory;
      const appliedJobIds = prev.appliedJobIds.filter((id) => id !== last.id);
      const passedJobIds = prev.passedJobIds.filter((id) => id !== last.id);
      if (prev.user?.id && auth.currentUser?.uid === prev.user.id) {
        syncUserDoc(prev.user.id, { appliedJobIds, passedJobIds });
      }
      return {
        ...prev,
        jobHistory: rest,
        appliedJobIds,
        passedJobIds,
      };
    });
    notify("Last swipe undone");
  }, [notify, syncUserDoc]);

  const resetJobDeck = useCallback(() => {
    setState((prev) => {
      if (prev.user?.id && auth.currentUser?.uid === prev.user.id) {
        syncUserDoc(prev.user.id, { passedJobIds: [] });
      }
      return { ...prev, passedJobIds: [], jobHistory: [] };
    });
    notify("Job deck refreshed!", "success");
  }, [notify, syncUserDoc]);

  const toggleSaveJob = useCallback(
    (jobId: string) => {
      const exists = state.savedJobIds.includes(jobId);
      setState((prev) => {
        const savedJobIds = exists
          ? prev.savedJobIds.filter((id) => id !== jobId)
          : [jobId, ...prev.savedJobIds];
        if (prev.user?.id && auth.currentUser?.uid === prev.user.id) {
          syncUserDoc(prev.user.id, { savedJobIds });
        }
        return { ...prev, savedJobIds };
      });
      notify(exists ? "Removed from Saved Jobs" : "Saved to your shortlist!", exists ? "info" : "success");
    },
    [state.savedJobIds, notify, syncUserDoc]
  );

  const swipeCandidate = useCallback(
    (candidateId: string, direction: "left" | "right") => {
      const cand = state.candidates.find((c) => c.id === candidateId);
      if (!cand) return;

      setState((prev) => {
        const shortlistedCandidateIds =
          direction === "right"
            ? Array.from(new Set([candidateId, ...prev.shortlistedCandidateIds]))
            : prev.shortlistedCandidateIds.filter((id) => id !== candidateId);
        const rejectedCandidateIds =
          direction === "left"
            ? Array.from(new Set([candidateId, ...prev.rejectedCandidateIds]))
            : prev.rejectedCandidateIds.filter((id) => id !== candidateId);

        if (prev.user?.id && auth.currentUser?.uid === prev.user.id) {
          syncUserDoc(prev.user.id, { shortlistedCandidateIds, rejectedCandidateIds });
        }

        return {
          ...prev,
          shortlistedCandidateIds,
          rejectedCandidateIds,
          candidateHistory: [
            { id: candidateId, direction, targetType: "candidate" as const },
            ...prev.candidateHistory,
          ].slice(0, 25),
        };
      });

      if (direction === "right") {
        notify(`Shortlisted ${cand.name}!`, "success");
        if (cand.mutualInterest || cand.matchPercentage >= 90) {
          setActiveMatch({
            id: cand.id,
            type: "candidate",
            title: cand.name,
            subtitle: cand.headline,
            matchPercentage: cand.matchPercentage,
            initials: cand.avatarInitials,
            accent: cand.accent,
          });
        }
      } else {
        notify(`Skipped ${cand.name}`);
      }
    },
    [state.candidates, notify, syncUserDoc]
  );

  const undoCandidateSwipe = useCallback(() => {
    setState((prev) => {
      if (prev.candidateHistory.length === 0) return prev;
      const [last, ...rest] = prev.candidateHistory;
      const shortlistedCandidateIds = prev.shortlistedCandidateIds.filter((id) => id !== last.id);
      const rejectedCandidateIds = prev.rejectedCandidateIds.filter((id) => id !== last.id);
      if (prev.user?.id && auth.currentUser?.uid === prev.user.id) {
        syncUserDoc(prev.user.id, { shortlistedCandidateIds, rejectedCandidateIds });
      }
      return {
        ...prev,
        candidateHistory: rest,
        shortlistedCandidateIds,
        rejectedCandidateIds,
      };
    });
    notify("Last candidate swipe undone");
  }, [notify, syncUserDoc]);

  const resetCandidateDeck = useCallback(() => {
    setState((prev) => {
      if (prev.user?.id && auth.currentUser?.uid === prev.user.id) {
        syncUserDoc(prev.user.id, { rejectedCandidateIds: [] });
      }
      return { ...prev, rejectedCandidateIds: [], candidateHistory: [] };
    });
    notify("Candidate deck refreshed!", "success");
  }, [notify, syncUserDoc]);

  const createJob = useCallback(
    (payload: Omit<Job, "id" | "postedAt" | "applicants" | "matchPercentage">): Job => {
      const sig = getJobSignature(payload);
      const existing = state.jobs.find((j) => getJobSignature(j) === sig);

      if (existing) {
        const updatedJob: Job = {
          ...existing,
          ...payload,
          id: existing.id,
          postedAt: "Updated just now",
        };
        setState((prev) => ({
          ...prev,
          jobs: prev.jobs.map((j) => (j.id === existing.id ? updatedJob : j)),
        }));

        if (auth.currentUser) {
          const { id: _ignore, ...data } = updatedJob;
          setDoc(
            doc(db, "jobs", existing.id),
            { ...data, updatedAt: new Date().toISOString() },
            { merge: true }
          ).catch((err) => {
            console.error("[Firestore createJob dedupe update error]", err);
          });
        }

        notify(`"${updatedJob.title}" already exists — updated existing posting.`, "info");
        return updatedJob;
      }

      const id = `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const nowIso = new Date().toISOString();
      const newJob: Job = {
        ...payload,
        id,
        postedAt: "Just now",
        createdAt: nowIso,
        applicants: 0,
        matchPercentage: Math.floor(86 + Math.random() * 12),
      };
      setState((prev) => ({ ...prev, jobs: dedupeJobs([newJob, ...prev.jobs]) }));

      // Persist to Firestore if authenticated so every registered user receives it in real time
      if (auth.currentUser) {
        const { id: _ignore, ...data } = newJob;
        setDoc(doc(db, "jobs", id), {
          ...data,
          createdBy: auth.currentUser.uid,
          createdAt: nowIso,
        }).catch((err) => {
          console.error("[Firestore createJob error]", err);
          notify("Saved locally, but Firestore sync failed. Check Firebase Firestore Rules.", "error");
        });
      }

      notify(`Published "${newJob.title}" to Explore Jobs!`, "success");
      return newJob;
    },
    [notify, state.jobs]
  );

  const updateJob = useCallback(
    (jobId: string, patch: Partial<Job>) => {
      setState((prev) => ({
        ...prev,
        jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, ...patch } : j)),
      }));
      if (auth.currentUser) {
        setDoc(
          doc(db, "jobs", jobId),
          { ...patch, updatedAt: new Date().toISOString() },
          { merge: true }
        ).catch(() => {});
      }
      notify("Job updated!", "success");
    },
    [notify]
  );

  const deleteJob = useCallback(
    (jobId: string) => {
      setState((prev) => ({
        ...prev,
        jobs: prev.jobs.filter((j) => j.id !== jobId),
        savedJobIds: prev.savedJobIds.filter((id) => id !== jobId),
        appliedJobIds: prev.appliedJobIds.filter((id) => id !== jobId),
      }));
      if (auth.currentUser) {
        deleteDoc(doc(db, "jobs", jobId)).catch(() => {});
      }
      notify("Job posting removed");
    },
    [notify]
  );

  const loadSavedSeekerData = useCallback(
    async (uid: string): Promise<{ onboardingCompleted: boolean; preferences?: SeekerPreferences }> => {
      const localPrefs = state.seekerPreferencesMap[uid];
      try {
        const snap = await getDoc(doc(db, "users", uid));
        if (snap.exists()) {
          const data = snap.data();
          const remotePrefs = (data.preferences as SeekerPreferences | undefined) || undefined;
          const finalPrefs = remotePrefs || localPrefs;
          return {
            onboardingCompleted: Boolean(data.onboardingCompleted || finalPrefs),
            preferences: finalPrefs,
          };
        }
      } catch {
        // fallback to local cache if Firestore is unavailable
      }
      return {
        onboardingCompleted: Boolean(localPrefs),
        preferences: localPrefs,
      };
    },
    [state.seekerPreferencesMap]
  );

  const loginWithGoogle = useCallback(
    async (requestedRole: "seeker" | "recruiter"): Promise<UserSession> => {
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;
      const allowedRecruiter = isRecruiterEmail(fbUser.email);

      if (requestedRole === "recruiter" && !allowedRecruiter) {
        await firebaseSignOut(auth);
        throw new Error("Recruiter access is restricted to the authorized recruiter account.");
      }

      const role: "seeker" | "recruiter" = allowedRecruiter ? "recruiter" : "seeker";
      const localPrefs = state.seekerPreferencesMap[fbUser.uid];

      const session: UserSession = {
        id: fbUser.uid,
        name:
          localPrefs?.fullName ||
          fbUser.displayName ||
          fbUser.email?.split("@")[0] ||
          "User",
        email: fbUser.email || "",
        role,
        headline: localPrefs?.headline,
        onboardingCompleted: role === "recruiter" ? true : Boolean(localPrefs),
        preferences: localPrefs,
      };

      // Update state and navigate immediately — sync Firestore in the background
      setState((prev) => ({ ...prev, user: session }));
      syncUserDoc(fbUser.uid, {
        name: session.name,
        email: session.email,
        role: session.role,
        updatedAt: new Date().toISOString(),
      });
      if (role === "seeker") {
        loadSavedSeekerData(fbUser.uid).then((remote) => {
          if (remote.preferences) {
            setState((prev) => ({
              ...prev,
              seekerPreferencesMap: {
                ...prev.seekerPreferencesMap,
                [fbUser.uid]: remote.preferences!,
              },
              user:
                prev.user?.id === fbUser.uid
                  ? {
                      ...prev.user,
                      name: remote.preferences!.fullName || prev.user.name,
                      headline: remote.preferences!.headline,
                      onboardingCompleted: remote.onboardingCompleted,
                      preferences: remote.preferences,
                    }
                  : prev.user,
            }));
          }
        });
      }

      notify(`Welcome, ${session.name}!`, "success");
      return session;
    },
    [notify, syncUserDoc, loadSavedSeekerData, state.seekerPreferencesMap]
  );

  const loginWithEmail = useCallback(
    async (email: string, password: string, requestedRole: "seeker" | "recruiter"): Promise<UserSession> => {
      const cleanEmail = email.trim().toLowerCase();
      const allowedRecruiter = isRecruiterEmail(cleanEmail);

      if (requestedRole === "recruiter" && !allowedRecruiter) {
        throw new Error("Recruiter access is restricted to the authorized recruiter account.");
      }

      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const fbUser = cred.user;
      const role: "seeker" | "recruiter" = isRecruiterEmail(fbUser.email) ? "recruiter" : "seeker";
      const localPrefs = state.seekerPreferencesMap[fbUser.uid];

      const session: UserSession = {
        id: fbUser.uid,
        name:
          localPrefs?.fullName ||
          fbUser.displayName ||
          fbUser.email?.split("@")[0] ||
          "User",
        email: fbUser.email || cleanEmail,
        role,
        headline: localPrefs?.headline,
        onboardingCompleted: role === "recruiter" ? true : Boolean(localPrefs),
        preferences: localPrefs,
      };

      setState((prev) => ({ ...prev, user: session }));
      syncUserDoc(fbUser.uid, { role, email: session.email });
      if (role === "seeker") {
        loadSavedSeekerData(fbUser.uid).then((remote) => {
          if (remote.preferences) {
            setState((prev) => ({
              ...prev,
              seekerPreferencesMap: {
                ...prev.seekerPreferencesMap,
                [fbUser.uid]: remote.preferences!,
              },
              user:
                prev.user?.id === fbUser.uid
                  ? {
                      ...prev.user,
                      name: remote.preferences!.fullName || prev.user.name,
                      headline: remote.preferences!.headline,
                      onboardingCompleted: remote.onboardingCompleted,
                      preferences: remote.preferences,
                    }
                  : prev.user,
            }));
          }
        });
      }

      notify(`Welcome back, ${session.name}!`, "success");
      return session;
    },
    [notify, syncUserDoc, loadSavedSeekerData]
  );

  const signupWithEmail = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      requestedRole: "seeker" | "recruiter"
    ): Promise<UserSession> => {
      const cleanEmail = email.trim().toLowerCase();
      const allowedRecruiter = isRecruiterEmail(cleanEmail);

      if (requestedRole === "recruiter" && !allowedRecruiter) {
        throw new Error("Recruiter signup is restricted to the authorized recruiter account.");
      }

      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await updateProfile(cred.user, { displayName: name.trim() });
      const role: "seeker" | "recruiter" = allowedRecruiter ? "recruiter" : "seeker";
      const session: UserSession = {
        id: cred.user.uid,
        name: name.trim(),
        email: cred.user.email || cleanEmail,
        role,
      };
      setState((prev) => ({ ...prev, user: session }));
      syncUserDoc(cred.user.uid, {
        name: session.name,
        email: session.email,
        role: session.role,
        createdAt: new Date().toISOString(),
      });
      notify(`Account created! Welcome, ${session.name}!`, "success");
      return session;
    },
    [notify, syncUserDoc]
  );

  const login = useCallback(
    (user: UserSession) => {
      setState((prev) => ({ ...prev, user }));
      notify(`Welcome, ${user.name}!`, "success");
    },
    [notify]
  );

  const logout = useCallback(async () => {
    try {
      await firebaseSignOut(auth);
    } catch {
      // ignore sign-out error
    }
    setState((prev) => ({ ...prev, user: null }));
    notify("Signed out successfully");
  }, [notify]);

  const sendResetEmail = useCallback(
    async (email: string) => {
      await sendPasswordResetEmail(auth, email.trim().toLowerCase());
      notify(`Password reset email sent to ${email.trim()}`, "success");
    },
    [notify]
  );

  const saveSeekerPreferences = useCallback(
    async (preferences: SeekerPreferences) => {
      const uid = state.user?.id || auth.currentUser?.uid;
      if (!uid) return;

      setState((prev) => ({
        ...prev,
        seekerPreferencesMap: {
          ...prev.seekerPreferencesMap,
          [uid]: preferences,
        },
        user: prev.user
          ? {
              ...prev.user,
              name: preferences.fullName || prev.user.name,
              headline: preferences.headline,
              onboardingCompleted: true,
              preferences,
            }
          : prev.user,
      }));

      syncUserDoc(uid, {
        name: preferences.fullName,
        headline: preferences.headline,
        preferences,
        onboardingCompleted: true,
        updatedAt: new Date().toISOString(),
      });

      notify(
        preferences.language === "hi"
          ? "प्रोफ़ाइल और प्राथमिकताएं सेव हो गईं!"
          : "Preferences & profile saved!",
        "success"
      );
    },
    [state.user?.id, syncUserDoc, notify]
  );

  const withdrawApplication = useCallback(
    (jobId: string) => {
      setState((prev) => {
        const appliedJobIds = prev.appliedJobIds.filter((id) => id !== jobId);
        if (prev.user?.id && auth.currentUser?.uid === prev.user.id) {
          syncUserDoc(prev.user.id, { appliedJobIds });
        }
        return { ...prev, appliedJobIds };
      });
      notify("Application withdrawn");
    },
    [notify, syncUserDoc]
  );

  const createNotice = useCallback(
    (payload: Omit<Notice, "id" | "createdAt">): Notice => {
      const id = `notice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newNotice: Notice = {
        ...payload,
        id,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, notices: [newNotice, ...prev.notices] }));

      if (auth.currentUser) {
        const { id: _ignore, ...data } = newNotice;
        setDoc(doc(db, "notices", id), data).catch((err) => {
          console.error("[Firestore createNotice error]", err);
          notify("Notice saved locally, but Firestore sync failed. Check Firestore Rules.", "error");
        });
      }

      notify(`Notice "${newNotice.title}" published!`, "success");
      return newNotice;
    },
    [notify]
  );

  const createNotices = useCallback(
    (items: Omit<Notice, "id" | "createdAt">[]): Notice[] => {
      if (items.length === 0) return [];
      const now = Date.now();
      const created: Notice[] = items.map((payload, idx) => ({
        ...payload,
        id: `notice-${now + idx}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date(now + idx).toISOString(),
      }));

      setState((prev) => ({ ...prev, notices: [...created, ...prev.notices] }));

      if (auth.currentUser) {
        created.forEach((n) => {
          const { id: _ignore, ...data } = n;
          setDoc(doc(db, "notices", n.id), data).catch(() => {});
        });
      }

      notify(`Published ${created.length} notices to Notice Board!`, "success");
      return created;
    },
    [notify]
  );

  const updateNotice = useCallback(
    (noticeId: string, patch: Partial<Notice>) => {
      setState((prev) => ({
        ...prev,
        notices: prev.notices.map((n) => (n.id === noticeId ? { ...n, ...patch } : n)),
      }));
      if (auth.currentUser) {
        setDoc(doc(db, "notices", noticeId), patch, { merge: true }).catch(() => {});
      }
      notify("Notice updated!", "success");
    },
    [notify]
  );

  const deleteNotice = useCallback(
    (noticeId: string) => {
      setState((prev) => ({
        ...prev,
        notices: prev.notices.filter((n) => n.id !== noticeId),
      }));
      if (auth.currentUser) {
        deleteDoc(doc(db, "notices", noticeId)).catch(() => {});
      }
      notify("Notice removed");
    },
    [notify]
  );

  const submitFeedback = useCallback(
    (rating: number, comment: string, swipeCount: number) => {
      const id = `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item: UserFeedback = {
        id,
        userId: state.user?.id || auth.currentUser?.uid,
        userName: state.user?.name || "Job Seeker",
        userEmail: state.user?.email || "",
        rating,
        comment,
        swipeCount,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        feedbacks: [item, ...prev.feedbacks],
        feedbackPromptDismissed: true,
      }));
      if (auth.currentUser) {
        const { id: _ignore, ...data } = item;
        setDoc(doc(db, "feedback", id), data).catch(() => {});
      }
      notify("Thank you for your feedback!", "success");
    },
    [state.user, notify]
  );

  const dismissFeedbackPrompt = useCallback(() => {
    setState((prev) => ({ ...prev, feedbackPromptDismissed: true }));
  }, []);

  const deleteFeedback = useCallback(
    (feedbackId: string) => {
      setState((prev) => ({
        ...prev,
        feedbacks: prev.feedbacks.filter((f) => f.id !== feedbackId),
      }));
      if (auth.currentUser) {
        deleteDoc(doc(db, "feedback", feedbackId)).catch(() => {});
      }
      notify("Feedback removed");
    },
    [notify]
  );

  const submitContactMessage = useCallback(
    (name: string, email: string, message: string) => {
      const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item: ContactMessage = {
        id,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        message: message.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        contactMessages: [item, ...prev.contactMessages],
      }));
      const { id: _ignore, ...data } = item;
      setDoc(doc(db, "contactMessages", id), data).catch(() => {});
      notify("Message sent! We'll get back to you shortly.", "success");
    },
    [notify]
  );

  const deleteContactMessage = useCallback(
    (messageId: string) => {
      setState((prev) => ({
        ...prev,
        contactMessages: prev.contactMessages.filter((m) => m.id !== messageId),
      }));
      if (auth.currentUser) {
        deleteDoc(doc(db, "contactMessages", messageId)).catch(() => {});
      }
      notify("Message removed");
    },
    [notify]
  );

  const saveDailyTest = useCallback(
    (config: DailyTestConfig) => {
      setState((prev) => {
        const exists = prev.dailyTests.some((t) => t.id === config.id);
        const dailyTests = exists
          ? prev.dailyTests.map((t) => (t.id === config.id ? config : t))
          : [config, ...prev.dailyTests];
        return { ...prev, dailyTests };
      });
      if (auth.currentUser) {
        const { id: _ignore, ...data } = config;
        setDoc(doc(db, "dailyTests", config.id), data).catch((err) => {
          console.error("[Firestore saveDailyTest error]", err);
          notify("Saved locally, but Firestore sync failed. Check Firestore Rules.", "error");
        });
        if (config.published) {
          setDoc(doc(db, "dailyTest", "current"), config).catch(() => {});
        }
      }
      notify(
        config.published
          ? `Test "${config.title}" published! 6-Digit PIN: ${config.testCode}`
          : `Test "${config.title}" saved as draft.`,
        "success"
      );
    },
    [notify]
  );

  const deleteDailyTest = useCallback(
    (testId: string) => {
      setState((prev) => ({
        ...prev,
        dailyTests: prev.dailyTests.filter((t) => t.id !== testId),
      }));
      if (auth.currentUser) {
        deleteDoc(doc(db, "dailyTests", testId)).catch(() => {});
      }
      notify("Daily test deleted");
    },
    [notify]
  );

  const submitDailyTestScore = useCallback(
    (entry: Omit<DailyTestScore, "id" | "submittedAt">): DailyTestScore => {
      const id = `score-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const item: DailyTestScore = {
        ...entry,
        id,
        submittedAt: new Date().toISOString(),
      };
      setState((prev) => {
        const nextScores = [...prev.dailyTestScores, item].sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          const bCorr = b.correctCount ?? b.score;
          const aCorr = a.correctCount ?? a.score;
          if (bCorr !== aCorr) return bCorr - aCorr;
          if (a.timeTakenSec !== b.timeTakenSec) return a.timeTakenSec - b.timeTakenSec;
          return (a.submittedAt || "").localeCompare(b.submittedAt || "");
        });
        return { ...prev, dailyTestScores: nextScores };
      });
      const { id: _ignore, ...data } = item;
      setDoc(doc(db, "dailyTestScores", id), data).catch(() => {});
      notify(`Test submitted! Score: ${item.score}/${item.total}`, "success");
      return item;
    },
    [notify]
  );

  const clearDailyTestScores = useCallback(() => {
    const ids = state.dailyTestScores.map((s) => s.id);
    setState((prev) => ({ ...prev, dailyTestScores: [] }));
    if (auth.currentUser) {
      ids.forEach((id) => {
        deleteDoc(doc(db, "dailyTestScores", id)).catch(() => {});
      });
    }
    notify("Leaderboard cleared");
  }, [state.dailyTestScores, notify]);

  const deleteAccount = useCallback(async () => {
    const fbUser = auth.currentUser;
    const uid = state.user?.id || fbUser?.uid;

    if (fbUser) {
      await deleteDoc(doc(db, "users", fbUser.uid)).catch(() => {});
      await deleteUser(fbUser);
    }

    setState((prev) => {
      const nextMap = { ...prev.seekerPreferencesMap };
      if (uid) delete nextMap[uid];
      return {
        ...prev,
        user: null,
        appliedJobIds: [],
        passedJobIds: [],
        savedJobIds: [],
        jobHistory: [],
        seekerPreferencesMap: nextMap,
      };
    });
    notify("Your account has been permanently deleted.");
  }, [state.user?.id, notify]);

  const isRecruiter = Boolean(state.user && isRecruiterEmail(state.user.email));

  return (
    <AppContext.Provider
      value={{
        ...state,
        activeMatch,
        notification,
        authReady,
        isRecruiter,
        dismissMatch,
        notify,
        swipeJob,
        undoJobSwipe,
        resetJobDeck,
        toggleSaveJob,
        swipeCandidate,
        undoCandidateSwipe,
        resetCandidateDeck,
        createJob,
        updateJob,
        deleteJob,
        createNotice,
        createNotices,
        updateNotice,
        deleteNotice,
        loginWithGoogle,
        loginWithEmail,
        signupWithEmail,
        login,
        logout,
        sendResetEmail,
        saveSeekerPreferences,
        withdrawApplication,
        deleteAccount,
        submitFeedback,
        dismissFeedbackPrompt,
        deleteFeedback,
        submitContactMessage,
        deleteContactMessage,
        saveDailyTest,
        deleteDailyTest,
        submitDailyTestScore,
        clearDailyTestScores,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
