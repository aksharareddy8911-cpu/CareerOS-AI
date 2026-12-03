import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Box,
  Briefcase,
  Calendar,
  CheckCircle2,
  Circle,
  Compass,
  FolderGit2,
  Map as MapIcon,
} from 'lucide-react';
import { computeReadinessMetrics } from '../data/careerTracks';
import type { CareerEcosystemState, ModuleId } from '../types/career';
import { CareerEcosystem3D, type ModuleNodeMeta } from './CareerEcosystem3D';

interface DashboardHomeProps {
  state: CareerEcosystemState;
  onNavigate: (module: ModuleId) => void;
  onToggleRoadmapTask: (taskId: string) => void;
  onQuickAskAi: (prompt: string) => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  state,
  onNavigate,
  onToggleRoadmapTask,
  onQuickAskAi,
}) => {
  const [quickPrompt, setQuickPrompt] = useState('');
  const [show3DConstellation, setShow3DConstellation] = useState(true);
  const metrics = computeReadinessMetrics(state);
  const firstName = state.profile.name.split(' ')[0] || state.profile.name;

  const nextRoadmapTasks = state.roadmap.filter((t) => !t.completed).slice(0, 3);
  const upcomingOpps = state.opportunities
    .slice()
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 3);
  const trackedJobsCount = state.jobs.filter((j) => j.status !== 'Not Applied').length;

  let nextActionTitle = 'Polish your resume and target 2 new internships';
  let nextActionDesc =
    'Your core roadmap and portfolio are progressing well. Review resume fit in Internships & Jobs.';
  let nextActionTarget: ModuleId = 'jobs';

  if (!state.profile.targetCareer) {
    nextActionTitle = 'Complete Career Discovery Assessment';
    nextActionDesc = 'Identify your primary career track to unlock tailored roadmaps and courses.';
    nextActionTarget = 'discover';
  } else if (nextRoadmapTasks.length > 0) {
    nextActionTitle = `Complete milestone: ${nextRoadmapTasks[0].title}`;
    nextActionDesc = `${nextRoadmapTasks[0].level} · ${nextRoadmapTasks[0].timeframe} · Linked skill: ${nextRoadmapTasks[0].linkedSkill}`;
    nextActionTarget = 'roadmap';
  } else if (metrics.completedProjects < 2) {
    nextActionTitle = 'Ship your next portfolio project';
    nextActionDesc =
      'Turn an in-progress build or tailored project idea into a documented repository.';
    nextActionTarget = 'projects';
  }

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (metrics.overallReadiness / 100) * circumference;

  const moduleNodes3D: ModuleNodeMeta[] = [
    {
      id: 'discover',
      number: '01',
      label: 'Discover',
      summary: `Active goal: ${state.profile.targetCareer} (${state.recommendations.length} matched tracks)`,
      colorHex: 0x3b82f6,
      progress: state.profile.targetCareer ? 90 : 30,
    },
    {
      id: 'roadmap',
      number: '02',
      label: 'Roadmap',
      summary: `${metrics.roadmapDone} of ${metrics.roadmapTotal} milestones completed (${metrics.roadmapPct}%)`,
      colorHex: 0x60a5fa,
      progress: metrics.roadmapPct,
    },
    {
      id: 'learning',
      number: '03',
      label: 'Learn & Upskill',
      summary: `${metrics.learningDone} of ${metrics.learningTotal} courses finished · ${state.profile.skills.length} skills`,
      colorHex: 0x2563eb,
      progress: metrics.learningPct,
    },
    {
      id: 'projects',
      number: '04',
      label: 'Build & Showcase',
      summary: `${metrics.completedProjects} completed builds across ${state.projects.length} projects`,
      colorHex: 0x818cf8,
      progress: Math.min(100, metrics.completedProjects * 45 + 15),
    },
    {
      id: 'opportunities',
      number: '05',
      label: 'Opportunities',
      summary: `${state.opportunities.filter((o) => o.saved).length} saved hackathons & student events`,
      colorHex: 0x38bdf8,
      progress: Math.min(100, state.opportunities.filter((o) => o.saved).length * 30 + 20),
    },
    {
      id: 'identity',
      number: '06',
      label: 'Professional Identity',
      summary: `Resume & LinkedIn studio synced with ${state.identity.achievements.length} achievements`,
      colorHex: 0x7c3aed,
      progress: metrics.profileScore,
    },
    {
      id: 'jobs',
      number: '07',
      label: 'Internships & Jobs',
      summary: `${trackedJobsCount} active applications tracked in your pipeline`,
      colorHex: 0x6366f1,
      progress: Math.min(100, trackedJobsCount * 30 + 20),
    },
    {
      id: 'agent',
      number: '08',
      label: 'CareerOS AI',
      summary: `${state.chatHistory.length} advisor messages grounded in your workspace`,
      colorHex: 0xa855f7,
      progress: 95,
    },
  ];

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    onQuickAskAi(quickPrompt.trim());
    setQuickPrompt('');
  };

  return (
    <div className="space-y-6">
      {/* Welcome & Readiness Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="bg-[#0B132B] text-white rounded-xl p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
      >
        <div className="lg:col-span-8 space-y-2">
          <div className="text-xs font-medium text-blue-300">
            {state.profile.degree} · {state.profile.branch} · {state.profile.yearOfStudy}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-slate-300">
            Active Career Goal:{' '}
            <span className="font-semibold text-white">{state.profile.targetCareer}</span>
          </p>
          <div className="pt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="px-3.5 py-2 text-xs font-semibold bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-blue-300" />
              <span>Refine Career Track</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('agent')}
              className="px-3.5 py-2 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Open CareerOS AI</span>
            </button>
            <button
              type="button"
              onClick={() => setShow3DConstellation(!show3DConstellation)}
              className="px-3.5 py-2 text-xs font-semibold bg-blue-600/20 hover:bg-blue-600/30 border border-blue-400/30 text-blue-200 rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <Box className="w-3.5 h-3.5" />
              <span>{show3DConstellation ? 'Hide 3D Map' : 'Show 3D Map'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 flex items-center gap-5 bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
              <circle
                cx="48"
                cy="48"
                r={radius}
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                stroke="#3B82F6"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold font-mono tabular-nums text-white">
                {metrics.overallReadiness}%
              </span>
            </div>
          </div>
          <div className="space-y-1 text-xs">
            <div className="font-semibold text-white">Career Readiness</div>
            <div className="text-slate-300 font-mono tabular-nums">
              Roadmap: {metrics.roadmapDone}/{metrics.roadmapTotal}
            </div>
            <div className="text-slate-300 font-mono tabular-nums">
              Courses: {metrics.learningDone}/{metrics.learningTotal}
            </div>
            <div className="text-slate-300 font-mono tabular-nums">
              Projects: {metrics.completedProjects} shipped
            </div>
          </div>
        </div>
      </motion.div>

      {/* Interactive 3D Ecosystem Constellation */}
      {show3DConstellation && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <CareerEcosystem3D
            modules={moduleNodes3D}
            readinessPct={metrics.overallReadiness}
            heightClass="h-[370px] sm:h-[420px]"
            onSelectModule={onNavigate}
            compact
          />
        </motion.div>
      )}

      {/* Key Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.button
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          type="button"
          onClick={() => onNavigate('learning')}
          className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Skills &amp; Learning</span>
            <BookOpen className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {state.profile.skills.length} skills
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {metrics.learningPct}% courses completed
          </div>
        </motion.button>

        <motion.button
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          type="button"
          onClick={() => onNavigate('roadmap')}
          className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Current Roadmap</span>
            <MapIcon className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.roadmapPct}%
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {metrics.roadmapDone} of {metrics.roadmapTotal} milestones done
          </div>
        </motion.button>

        <motion.button
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          type="button"
          onClick={() => onNavigate('projects')}
          className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Portfolio Builds</span>
            <FolderGit2 className="w-4 h-4 text-slate-700" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {state.projects.length} projects
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {metrics.completedProjects} completed
          </div>
        </motion.button>

        <motion.button
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          type="button"
          onClick={() => onNavigate('jobs')}
          className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Application Pipeline</span>
            <Briefcase className="w-4 h-4 text-slate-700" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {trackedJobsCount} active
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {state.opportunities.filter((o) => o.saved).length} saved events
          </div>
        </motion.button>
      </div>

      {/* Main Two-Column Ecosystem Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-blue-600 mb-1">
                  Recommended Next Action
                </div>
                <h2 className="text-lg font-bold text-slate-900">{nextActionTitle}</h2>
                <p className="text-sm text-slate-600 mt-1">{nextActionDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(nextActionTarget)}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                <span>Take Action</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Active Roadmap Queue</h2>
                <p className="text-xs text-slate-500">
                  Check off tasks here or customize your full roadmap in Module 2.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
              >
                View Full Roadmap
              </button>
            </div>

            {state.roadmap.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                No roadmap tasks yet. Visit Module 2 to generate one.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {state.roadmap.slice(0, 4).map((task) => (
                  <div key={task.id} className="py-3 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleRoadmapTask(task.id)}
                      aria-label={`Toggle ${task.title}`}
                      className="mt-0.5 text-slate-400 hover:text-blue-600 transition-colors shrink-0"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-blue-600" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-sm font-medium ${
                          task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {task.level} · {task.cadence} · {task.timeframe} · {task.linkedSkill}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-base font-bold text-slate-900">Recent Projects</h2>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap"
              >
                Manage Portfolio
              </button>
            </div>

            {state.projects.length === 0 ? (
              <div className="text-sm text-slate-500 py-3">
                No projects logged yet. Add your first project in Build &amp; Showcase.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {state.projects.slice(0, 2).map((proj) => (
                  <div
                    key={proj.id}
                    className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="text-xs text-slate-500 mb-1">
                        {proj.category} · {proj.status}
                      </div>
                      <div className="text-sm font-bold text-slate-900 mb-1">{proj.title}</div>
                      <p className="text-xs text-slate-600 line-clamp-2">{proj.description}</p>
                    </div>
                    <div className="text-xs text-slate-500 mt-3 pt-2 border-t border-slate-100">
                      {proj.technologies.join(' · ')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-violet-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">CareerOS AI Quick Ask</h2>
                  <p className="text-xs text-slate-500">
                    Personalized to your {state.profile.skills.length} skills &amp; roadmap
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('agent')}
                className="text-xs font-semibold text-violet-700 hover:text-violet-800 whitespace-nowrap"
              >
                Full Chat
              </button>
            </div>

            <form onSubmit={handleQuickSubmit} className="space-y-2.5">
              <input
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="Ask about next skills, resume, or internships..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
              <div className="flex flex-wrap gap-2">
                {[
                  'What should I focus on this week?',
                  'Suggest a portfolio project for my stack',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onQuickAskAi(preset)}
                    className="px-2.5 py-1 text-xs text-violet-800 bg-violet-50 hover:bg-violet-100 rounded-md transition-colors text-left"
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="w-full py-2 px-4 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg transition-colors"
              >
                Ask CareerOS AI
              </button>
            </form>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">Your Active Skills</h2>
              <button
                type="button"
                onClick={() => onNavigate('learning')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Upskill
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {state.profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-800 rounded-md"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <h2 className="text-base font-bold text-slate-900">Upcoming Opportunities</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Explore All
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {upcomingOpps.map((opp) => (
                <div key={opp.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {opp.category} · {opp.verificationStatus}
                    </span>
                    <span className="font-mono tabular-nums">Due {opp.deadline}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">{opp.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
