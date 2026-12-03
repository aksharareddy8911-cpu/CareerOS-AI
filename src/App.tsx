import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Bot,
  Briefcase,
  Calendar,
  Compass,
  FileText,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  UserCircle2,
  X,
} from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { DashboardHome } from './components/DashboardHome';
import { LandingPage } from './components/LandingPage';
import { AgentModule } from './components/modules/AgentModule';
import { DiscoverModule } from './components/modules/DiscoverModule';
import { IdentityModule } from './components/modules/IdentityModule';
import { JobsModule } from './components/modules/JobsModule';
import { LearnModule } from './components/modules/LearnModule';
import { OpportunitiesModule } from './components/modules/OpportunitiesModule';
import { ProfileModule } from './components/modules/ProfileModule';
import { ProjectsModule } from './components/modules/ProjectsModule';
import { RoadmapModule } from './components/modules/RoadmapModule';
import { DEFAULT_AVATAR_URL } from './data/careerTracks';
import {
  loginDemoStudent,
  logoutStudent,
  saveEcosystemState,
  syncCareerDefaults,
  type AuthResponse,
} from './lib/api';
import type {
  ApplicationStatus,
  AuthSession,
  CareerEcosystemState,
  ModuleId,
  StudentProfile,
} from './types/career';

interface NavItem {
  id: ModuleId;
  label: string;
  shortNum?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discover', label: 'Discover', shortNum: '01', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', shortNum: '02', icon: MapIcon },
  { id: 'learning', label: 'Learn & Upskill', shortNum: '03', icon: BookOpen },
  { id: 'projects', label: 'Build & Showcase', shortNum: '04', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunities', shortNum: '05', icon: Calendar },
  { id: 'identity', label: 'Professional Identity', shortNum: '06', icon: FileText },
  { id: 'jobs', label: 'Internships & Jobs', shortNum: '07', icon: Briefcase },
  { id: 'agent', label: 'CareerOS AI', shortNum: '08', icon: Bot },
];

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [ecosystem, setEcosystem] = useState<CareerEcosystemState | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean>(false);
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'register' | 'login'>('register');
  const [demoLoading, setDemoLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState(false);

  const saveTimerRef = useRef<number | null>(null);

  const persistState = useCallback(
    (nextState: CareerEcosystemState, activeToken?: string) => {
      const tok = activeToken || session?.token;
      if (!tok) return;
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = window.setTimeout(() => {
        void saveEcosystemState(tok, nextState).catch((err) => {
          console.error('Failed to persist CareerOS state:', err);
        });
      }, 250);
    },
    [session?.token]
  );

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const updateEcosystem = useCallback(
    (updater: (prev: CareerEcosystemState) => CareerEcosystemState) => {
      setEcosystem((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        persistState(next);
        return next;
      });
    },
    [persistState]
  );

  const handleAuthenticated = (auth: AuthResponse) => {
    setSession({ token: auth.token, userId: auth.userId, isDemo: auth.isDemo });
    setEcosystem(auth.state);
    setAiConfigured(auth.aiConfigured);
    setAuthModalOpen(false);
    setActiveModule('dashboard');
  };

  const handleQuickDemo = async () => {
    setDemoLoading(true);
    try {
      const auth = await loginDemoStudent();
      handleAuthenticated(auth);
    } catch (err) {
      console.error('Demo sign-in failed:', err);
      setAuthModalMode('register');
      setAuthModalOpen(true);
    } finally {
      setDemoLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (session?.token) {
      void logoutStudent(session.token).catch(() => {});
    }
    setSession(null);
    setEcosystem(null);
    setActiveModule('dashboard');
    setMobileMenuOpen(false);
  };

  const handleSelectTargetCareer = async (careerTitle: string) => {
    if (!session?.token || !ecosystem) return;
    try {
      const synced = await syncCareerDefaults(session.token, careerTitle);
      updateEcosystem((prev) => ({
        ...prev,
        profile: { ...prev.profile, targetCareer: careerTitle },
        roadmap: synced.roadmap,
        learning: synced.learning,
        projectIdeas: synced.projectIdeas,
        interviewQuestions: synced.interviewQuestions,
      }));
    } catch {
      updateEcosystem((prev) => ({
        ...prev,
        profile: { ...prev.profile, targetCareer: careerTitle },
      }));
    }
  };

  const handleSaveProfile = async (nextProfile: StudentProfile, careerChanged: boolean) => {
    if (careerChanged && session?.token) {
      try {
        const synced = await syncCareerDefaults(session.token, nextProfile.targetCareer);
        updateEcosystem((prev) => ({
          ...prev,
          profile: nextProfile,
          roadmap: synced.roadmap,
          learning: synced.learning,
          projectIdeas: synced.projectIdeas,
          interviewQuestions: synced.interviewQuestions,
        }));
        return;
      } catch {
        // Fallback to profile-only update
      }
    }
    updateEcosystem((prev) => ({
      ...prev,
      profile: nextProfile,
    }));
  };

  const handleToggleRoadmapTask = (taskId: string) => {
    updateEcosystem((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleToggleCourse = (courseId: string) => {
    updateEcosystem((prev) => {
      const target = prev.learning.find((c) => c.id === courseId);
      const nextCompleted = target ? !target.completed : false;
      const nextLearning = prev.learning.map((c) =>
        c.id === courseId ? { ...c, completed: !c.completed } : c
      );
      let nextSkills = prev.profile.skills;
      if (target && nextCompleted) {
        const exists = prev.profile.skills.some(
          (s) => s.toLowerCase() === target.skillTag.toLowerCase()
        );
        if (!exists) {
          nextSkills = [...prev.profile.skills, target.skillTag];
        }
      }
      return {
        ...prev,
        learning: nextLearning,
        profile: { ...prev.profile, skills: nextSkills },
      };
    });
  };

  const handleQuickAskAi = (prompt: string) => {
    setPendingAiPrompt(prompt);
    setActiveModule('agent');
  };

  if (!session || !ecosystem) {
    return (
      <>
        <LandingPage
          onOpenAuth={(mode) => {
            setAuthModalMode(mode);
            setAuthModalOpen(true);
          }}
          onQuickDemo={handleQuickDemo}
          demoLoading={demoLoading}
        />
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={handleAuthenticated}
        />
      </>
    );
  }

  const currentNav = NAV_ITEMS.find((n) => n.id === activeModule);
  const currentLabel =
    activeModule === 'profile' ? 'Student Profile' : currentNav?.label || 'Dashboard';

  const navigateTo = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#0B132B] text-white border-r border-slate-800">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-white/10">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect width="24" height="24" rx="6" fill="#1E293B" />
            <path
              d="M7 15.5L11.5 8.5L14.5 13L17.5 9.5"
              stroke="#3B82F6"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="17.5" cy="9.5" r="1.5" fill="#A855F7" />
          </svg>
          <span className="text-base font-bold tracking-tight whitespace-nowrap">CareerOS</span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary modules">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            const isAi = item.id === 'agent';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? isAi
                      ? 'bg-violet-600 text-white'
                      : 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.shortNum && (
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      active ? 'text-white/90' : 'text-slate-500'
                    }`}
                  >
                    {item.shortNum}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <button
            type="button"
            onClick={() => navigateTo('profile')}
            className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors ${
              activeModule === 'profile'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <UserCircle2 className="w-4 h-4 shrink-0" />
            <span className="truncate">{ecosystem.profile.name}</span>
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/10 flex items-center gap-2.5 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0B132B] text-white flex flex-col h-full z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <span className="text-base font-bold">CareerOS</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-1.5 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full px-3 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2.5 ${
                      active ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-white/10 space-y-1">
              <button
                type="button"
                onClick={() => navigateTo('profile')}
                className="w-full px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-white/10 flex items-center gap-2.5"
              >
                <UserCircle2 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full px-3 py-2 rounded-lg text-xs text-slate-400 hover:bg-white/10 flex items-center gap-2.5"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="no-print sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span className="hidden sm:inline">CareerOS / </span>
              <span className="font-semibold text-slate-900">{currentLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('agent')}
              className="px-3 py-1.5 text-xs font-semibold text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Bot className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ask CareerOS AI</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('profile')}
              className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {!avatarError ? (
                <img
                  src={ecosystem.profile.avatarUrl || DEFAULT_AVATAR_URL}
                  alt={ecosystem.profile.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-7 h-7 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <UserCircle2 className="w-7 h-7 text-slate-600" />
              )}
              <span className="hidden md:inline text-xs font-semibold text-slate-800 whitespace-nowrap">
                {ecosystem.profile.name}
              </span>
            </button>
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeModule === 'dashboard' && (
                <DashboardHome
                  state={ecosystem}
                  onNavigate={navigateTo}
                  onToggleRoadmapTask={handleToggleRoadmapTask}
                  onQuickAskAi={handleQuickAskAi}
                />
              )}

              {activeModule === 'discover' && (
                <DiscoverModule
                  token={session.token}
                  aiConfigured={aiConfigured}
                  profile={ecosystem.profile}
                  assessment={ecosystem.assessment}
                  recommendations={ecosystem.recommendations}
                  onUpdateAssessment={(next) =>
                    updateEcosystem((prev) => ({ ...prev, assessment: next }))
                  }
                  onUpdateRecommendations={(recs) =>
                    updateEcosystem((prev) => ({ ...prev, recommendations: recs }))
                  }
                  onSelectTargetCareer={handleSelectTargetCareer}
                />
              )}

              {activeModule === 'roadmap' && (
                <RoadmapModule
                  token={session.token}
                  aiConfigured={aiConfigured}
                  profile={ecosystem.profile}
                  roadmap={ecosystem.roadmap}
                  onUpdateRoadmap={(next) =>
                    updateEcosystem((prev) => ({ ...prev, roadmap: next }))
                  }
                />
              )}

              {activeModule === 'learning' && (
                <LearnModule
                  profile={ecosystem.profile}
                  learning={ecosystem.learning}
                  onToggleCourse={handleToggleCourse}
                  onAddCourse={(course) =>
                    updateEcosystem((prev) => ({
                      ...prev,
                      learning: [course, ...prev.learning],
                    }))
                  }
                />
              )}

              {activeModule === 'projects' && (
                <ProjectsModule
                  token={session.token}
                  aiConfigured={aiConfigured}
                  profile={ecosystem.profile}
                  projects={ecosystem.projects}
                  projectIdeas={ecosystem.projectIdeas}
                  onUpdateGithubUrl={(url) =>
                    updateEcosystem((prev) => ({
                      ...prev,
                      profile: { ...prev.profile, githubUrl: url },
                    }))
                  }
                  onUpdateProjects={(next) =>
                    updateEcosystem((prev) => ({ ...prev, projects: next }))
                  }
                  onUpdateProjectIdeas={(next) =>
                    updateEcosystem((prev) => ({ ...prev, projectIdeas: next }))
                  }
                />
              )}

              {activeModule === 'opportunities' && (
                <OpportunitiesModule
                  opportunities={ecosystem.opportunities}
                  onToggleSave={(id) =>
                    updateEcosystem((prev) => ({
                      ...prev,
                      opportunities: prev.opportunities.map((o) =>
                        o.id === id ? { ...o, saved: !o.saved } : o
                      ),
                    }))
                  }
                  onAddOpportunity={(item) =>
                    updateEcosystem((prev) => ({
                      ...prev,
                      opportunities: [item, ...prev.opportunities],
                    }))
                  }
                />
              )}

              {activeModule === 'identity' && (
                <IdentityModule
                  token={session.token}
                  aiConfigured={aiConfigured}
                  profile={ecosystem.profile}
                  projects={ecosystem.projects}
                  identity={ecosystem.identity}
                  onUpdateIdentity={(next) =>
                    updateEcosystem((prev) => ({ ...prev, identity: next }))
                  }
                />
              )}

              {activeModule === 'jobs' && (
                <JobsModule
                  token={session.token}
                  aiConfigured={aiConfigured}
                  profile={ecosystem.profile}
                  projects={ecosystem.projects}
                  jobs={ecosystem.jobs}
                  interviewQuestions={ecosystem.interviewQuestions}
                  onUpdateJobStatus={(jobId: string, status: ApplicationStatus) =>
                    updateEcosystem((prev) => ({
                      ...prev,
                      jobs: prev.jobs.map((j) =>
                        j.id === jobId ? { ...j, status } : j
                      ),
                    }))
                  }
                  onAddJob={(job) =>
                    updateEcosystem((prev) => ({
                      ...prev,
                      jobs: [job, ...prev.jobs],
                    }))
                  }
                  onUpdateInterviewQuestions={(questions) =>
                    updateEcosystem((prev) => ({
                      ...prev,
                      interviewQuestions: questions,
                    }))
                  }
                />
              )}

              {activeModule === 'agent' && (
                <AgentModule
                  token={session.token}
                  aiConfigured={aiConfigured}
                  state={ecosystem}
                  pendingPrompt={pendingAiPrompt}
                  onClearPendingPrompt={() => setPendingAiPrompt(null)}
                  onUpdateChatHistory={(messages) =>
                    updateEcosystem((prev) => ({ ...prev, chatHistory: messages }))
                  }
                />
              )}

              {activeModule === 'profile' && (
                <ProfileModule
                  profile={ecosystem.profile}
                  onSaveProfile={handleSaveProfile}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
