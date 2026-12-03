import React, { useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Info,
  Loader2,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { sanitizeExternalUrl } from '../../data/careerTracks';
import { runInterviewAi } from '../../lib/api';
import type {
  ApplicationStatus,
  ExperienceLevel,
  InterviewQuestion,
  JobListing,
  StudentProfile,
  StudentProject,
} from '../../types/career';

interface JobsModuleProps {
  token: string;
  aiConfigured: boolean;
  profile: StudentProfile;
  projects: StudentProject[];
  jobs: JobListing[];
  interviewQuestions: InterviewQuestion[];
  onUpdateJobStatus: (jobId: string, status: ApplicationStatus) => void;
  onAddJob: (job: JobListing) => void;
  onUpdateInterviewQuestions: (questions: InterviewQuestion[]) => void;
}

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Not Applied',
  'Saved',
  'Applied',
  'Interviewing',
  'Offer',
];

export const JobsModule: React.FC<JobsModuleProps> = ({
  token,
  aiConfigured,
  profile,
  projects,
  jobs,
  interviewQuestions,
  onUpdateJobStatus,
  onAddJob,
  onUpdateInterviewQuestions,
}) => {
  const [activeTab, setActiveTab] = useState<'listings' | 'interview' | 'resume-fit'>('listings');

  // Filters
  const [roleSearch, setRoleSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('All');
  const [expFilter, setExpFilter] = useState<'All' | ExperienceLevel>('All');

  // Add tracked application form
  const [showAdd, setShowAdd] = useState(false);
  const [newRole, setNewRole] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newLocation, setNewLocation] = useState('Remote');
  const [newSkills, setNewSkills] = useState('TypeScript, React');
  const [newUrl, setNewUrl] = useState('');
  const [newLevel, setNewLevel] = useState<ExperienceLevel>('Intermediate');

  // Interview Prep state
  const [expandedQ, setExpandedQ] = useState<string | null>(interviewQuestions[0]?.id ?? null);
  const [practiceQ, setPracticeQ] = useState(interviewQuestions[0]?.question ?? '');
  const [practiceAnswer, setPracticeAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [interviewError, setInterviewError] = useState('');

  const allSkills = Array.from(
    new Set(jobs.flatMap((j) => j.requiredSkills))
  ).sort();

  const filteredJobs = jobs.filter((job) => {
    const q = roleSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      job.role.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      job.description.toLowerCase().includes(q);
    const matchesSkill =
      skillFilter === 'All' || job.requiredSkills.includes(skillFilter);
    const matchesExp = expFilter === 'All' || job.experienceLevel === expFilter;
    return matchesSearch && matchesSkill && matchesExp;
  });

  const pipelineCounts = STATUS_OPTIONS.reduce<Record<string, number>>((acc, st) => {
    acc[st] = jobs.filter((j) => j.status === st).length;
    return acc;
  }, {});

  const handleAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRole.trim() || !newCompany.trim()) return;
    onAddJob({
      id: `job-user-${Date.now()}`,
      role: newRole.trim(),
      company: newCompany.trim(),
      location: newLocation.trim() || 'Remote',
      type: 'Internship',
      experienceLevel: newLevel,
      requiredSkills: newSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      stipendOrSalary: 'User Tracked',
      applyUrl: sanitizeExternalUrl(newUrl) || 'https://www.linkedin.com/jobs/',
      description: 'Tracked external application added by student.',
      status: 'Applied',
      verificationStatus: 'User Tracked',
    });
    setNewRole('');
    setNewCompany('');
    setNewUrl('');
    setShowAdd(false);
  };

  const handleRefreshQuestions = async () => {
    setInterviewError('');
    setInterviewLoading(true);
    try {
      const res = await runInterviewAi(token, {
        profile,
        targetRole: profile.targetCareer,
      });
      if (res.questions && res.questions.length > 0) {
        onUpdateInterviewQuestions(res.questions);
        setExpandedQ(res.questions[0].id);
        setPracticeQ(res.questions[0].question);
      }
    } catch (err) {
      setInterviewError(err instanceof Error ? err.message : 'Unable to generate questions.');
    } finally {
      setInterviewLoading(false);
    }
  };

  const handleEvaluatePractice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!practiceAnswer.trim()) return;
    setInterviewError('');
    setInterviewLoading(true);
    try {
      const res = await runInterviewAi(token, {
        profile,
        targetRole: profile.targetCareer,
        questionText: practiceQ,
        answerAttempt: practiceAnswer,
      });
      if (res.feedback) setFeedback(res.feedback);
    } catch (err) {
      setInterviewError(err instanceof Error ? err.message : 'Unable to evaluate answer.');
    } finally {
      setInterviewLoading(false);
    }
  };

  const studentSkillsLower = new Set(profile.skills.map((s) => s.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-600 mb-1">
            Module 07 · Internships &amp; Jobs
          </div>
          <h1 className="text-2xl font-bold text-[#0B132B]">
            Application Tracker &amp; Interview Prep
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Filter roles by skills and experience, track your application pipeline, and prepare
            with role-specific feedback.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 shrink-0 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Track External Application</span>
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="inline-flex p-1 bg-slate-100 rounded-lg">
        {(
          [
            { id: 'listings', label: 'Opportunities & Tracker' },
            { id: 'interview', label: 'Interview Preparation' },
            { id: 'resume-fit', label: 'Resume Improvement Suggestions' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'listings' && (
        <div className="space-y-5">
          {/* Provenance Transparency */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-700">
            <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
            <div>
              <span className="font-semibold text-slate-900">Job Database Notice:</span> Default
              roles are <span className="font-semibold">Sample Listings</span> demonstrating how
              CareerOS matches your skills and tracks pipeline stages. Use{' '}
              <span className="font-semibold">Track External Application</span> to log real jobs you
              apply to.
            </div>
          </div>

          {/* Pipeline Funnel Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {STATUS_OPTIONS.map((st) => (
              <div key={st} className="bg-white border border-slate-200 rounded-lg p-3.5">
                <div className="text-xs text-slate-500">{st}</div>
                <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                  {pipelineCounts[st] || 0}
                </div>
              </div>
            ))}
          </div>

          {showAdd && (
            <form
              onSubmit={handleAddJob}
              className="bg-white border border-blue-200 rounded-xl p-5 space-y-4"
            >
              <div className="text-sm font-bold text-slate-900">Track New Application</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="Role Title"
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  required
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="Company"
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="Location"
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={newSkills}
                  onChange={(e) => setNewSkills(e.target.value)}
                  placeholder="Skills (comma-separated)"
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value as ExperienceLevel)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="Application URL (https://...)"
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-3.5 py-1.5 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                >
                  Save Application
                </button>
              </div>
            </form>
          )}

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={roleSearch}
                onChange={(e) => setRoleSearch(e.target.value)}
                placeholder="Filter by role or company..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              />
            </div>
            <select
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="All">All Required Skills</option>
              {allSkills.map((sk) => (
                <option key={sk} value={sk}>
                  Skill: {sk}
                </option>
              ))}
            </select>
            <select
              value={expFilter}
              onChange={(e) => setExpFilter(e.target.value as 'All' | ExperienceLevel)}
              className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="All">All Experience Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          {/* Job Cards */}
          <div className="space-y-4">
            {filteredJobs.map((job) => {
              const safeApplyUrl = sanitizeExternalUrl(job.applyUrl);
              const matchedCount = job.requiredSkills.filter((sk) =>
                studentSkillsLower.has(sk.toLowerCase())
              ).length;
              return (
                <div
                  key={job.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="text-xs text-slate-500">
                      {job.type} · {job.experienceLevel} · {job.location} ·{' '}
                      <span
                        className={
                          job.verificationStatus === 'User Tracked'
                            ? 'font-semibold text-blue-700'
                            : 'text-slate-600'
                        }
                      >
                        {job.verificationStatus}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0B132B]">
                      {job.role} — <span className="text-slate-700">{job.company}</span>
                    </h3>
                    <p className="text-sm text-slate-600">{job.description}</p>
                    <div className="text-xs text-slate-600 pt-1">
                      Required: {job.requiredSkills.join(' · ')} ·{' '}
                      <span className="font-mono tabular-nums font-semibold text-blue-700">
                        {matchedCount}/{job.requiredSkills.length} skill match
                      </span>{' '}
                      · <span className="font-mono tabular-nums">{job.stipendOrSalary}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap lg:flex-col items-center lg:items-end gap-3 shrink-0">
                    <select
                      aria-label={`Application status for ${job.role}`}
                      value={job.status}
                      onChange={(e) =>
                        onUpdateJobStatus(job.id, e.target.value as ApplicationStatus)
                      }
                      className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-slate-50"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          Status: {st}
                        </option>
                      ))}
                    </select>

                    {safeApplyUrl && (
                      <a
                        href={safeApplyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0B132B] hover:bg-slate-800 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <span>Application Link</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'interview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0B132B]">
                Role Questions for {profile.targetCareer}
              </h2>
              <button
                type="button"
                onClick={handleRefreshQuestions}
                disabled={interviewLoading}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                {interviewLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{aiConfigured ? 'New AI Questions' : 'Load Role Questions'}</span>
              </button>
            </div>

            {interviewError && (
              <div role="alert" className="px-4 py-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
                {interviewError}
              </div>
            )}

            <div className="space-y-3">
              {interviewQuestions.map((q) => {
                const isOpen = expandedQ === q.id;
                return (
                  <div
                    key={q.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 space-y-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedQ(isOpen ? null : q.id);
                        setPracticeQ(q.question);
                      }}
                      className="w-full text-left flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs text-blue-600 font-semibold">{q.category}</div>
                        <div className="text-sm font-bold text-slate-900 mt-0.5">{q.question}</div>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                        <span className="font-semibold text-slate-800">Answer Structure: </span>
                        {q.guidance}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0B132B]">Practice Answer Coaching</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Draft an answer below and get structured feedback tailored to your profile.
              </p>
            </div>

            <form onSubmit={handleEvaluatePractice} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Prompt Question
                </label>
                <input
                  type="text"
                  value={practiceQ}
                  onChange={(e) => setPracticeQ(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Answer Draft
                </label>
                <textarea
                  rows={5}
                  required
                  value={practiceAnswer}
                  onChange={(e) => setPracticeAnswer(e.target.value)}
                  placeholder="Write out your STAR story or technical explanation..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                disabled={interviewLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg disabled:opacity-50"
              >
                {interviewLoading ? 'Reviewing...' : 'Review My Answer'}
              </button>
            </form>

            {feedback && (
              <div className="p-4 bg-violet-50 border border-violet-200 rounded-lg text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                {feedback}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'resume-fit' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 text-base font-bold text-[#0B132B] mb-2">
              <Briefcase className="w-4 h-4 text-blue-600" />
              <span>Resume Improvement Suggestions Based on Your Pipeline</span>
            </div>
            <p className="text-xs text-slate-600">
              Comparing your {profile.skills.length} active skills and {projects.length} portfolio
              projects against each listing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job) => {
              const missing = job.requiredSkills.filter(
                (sk) => !studentSkillsLower.has(sk.toLowerCase())
              );
              return (
                <div key={job.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div>
                    <div className="text-xs text-slate-500">{job.company}</div>
                    <h3 className="text-base font-bold text-slate-900">{job.role}</h3>
                  </div>

                  {missing.length === 0 ? (
                    <div className="flex items-start gap-2 text-xs text-blue-800 bg-blue-50 p-3 rounded-lg">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Strong match: You list every core required skill. Emphasize measurable
                        latency, user adoption, or test coverage on your top project bullet.
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2 text-xs text-slate-700">
                      <div>
                        <span className="font-semibold text-slate-900">Skills to add or learn:</span>{' '}
                        {missing.join(', ')}
                      </div>
                      <p className="text-slate-600">
                        Actionable suggestion: Complete a Module 3 resource covering{' '}
                        <strong>{missing[0]}</strong> and mention how your project architecture
                        relates to {job.requiredSkills.slice(0, 2).join(' and ')}.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
