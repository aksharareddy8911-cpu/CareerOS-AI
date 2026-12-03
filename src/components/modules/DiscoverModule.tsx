import React, { useState } from 'react';
import { CheckCircle2, Compass, Loader2, Sparkles, Target } from 'lucide-react';
import { runDiscoverAi } from '../../lib/api';
import type {
  CareerAssessmentAnswers,
  CareerRecommendation,
  StudentProfile,
} from '../../types/career';

interface DiscoverModuleProps {
  token: string;
  aiConfigured: boolean;
  profile: StudentProfile;
  assessment: CareerAssessmentAnswers;
  recommendations: CareerRecommendation[];
  onUpdateAssessment: (next: CareerAssessmentAnswers) => void;
  onUpdateRecommendations: (recs: CareerRecommendation[]) => void;
  onSelectTargetCareer: (careerTitle: string) => void;
}

const ASSESSMENT_QUESTIONS: Array<{
  key: keyof CareerAssessmentAnswers;
  label: string;
  options: string[];
}> = [
  {
    key: 'problemStyle',
    label: 'What type of problems excite you most?',
    options: [
      'Building end-to-end interactive software products',
      'Uncovering patterns in data and training predictive models',
      'Designing user experiences and shaping product strategy',
      'Architecting scalable backend infrastructure and APIs',
    ],
  },
  {
    key: 'workFocus',
    label: 'Where do you prefer spending your build hours?',
    options: [
      'Blending user experience with backend architecture',
      'Deep analytical modeling, Python scripts, and experiments',
      'Researching users, writing specs, and aligning teams',
      'Performance tuning, databases, and security hardening',
    ],
  },
  {
    key: 'collaborationStyle',
    label: 'What team environment fits you best?',
    options: [
      'Small agile engineering teams with fast shipping cycles',
      'Research-oriented squads iterating on data quality',
      'Cross-functional pods uniting design, tech, and business',
      'Platform teams focused on reliability and tooling',
    ],
  },
  {
    key: 'impactGoal',
    label: 'What outcome feels most rewarding to you?',
    options: [
      'Creating tools that give students and builders superpowers',
      'Turning messy real-world datasets into accurate decisions',
      'Solving customer pain points with intuitive product flows',
      'Keeping mission-critical systems fast and resilient',
    ],
  },
];

export const DiscoverModule: React.FC<DiscoverModuleProps> = ({
  token,
  aiConfigured,
  profile,
  assessment,
  recommendations,
  onUpdateAssessment,
  onUpdateRecommendations,
  onSelectTargetCareer,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const studentSkillsLower = new Set(profile.skills.map((s) => s.toLowerCase()));

  const handleRunDiscovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await runDiscoverAi(token, profile, assessment);
      onUpdateRecommendations(res.recommendations);
      if (res.notice) setNotice(res.notice);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Discovery analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-600 mb-1">
            Module 01 · Career Discovery
          </div>
          <h1 className="text-2xl font-bold text-[#0B132B]">
            Discover Your Ideal Career Path
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Answer the career personality assessment below to generate role matches aligned with
            your {profile.degree} ({profile.branch}) background.
          </p>
        </div>
        <div className="text-xs text-slate-500 bg-slate-100 px-3 py-2 rounded-lg shrink-0">
          Current Target: <span className="font-semibold text-slate-900">{profile.targetCareer}</span>
        </div>
      </div>

      {/* Assessment Form */}
      <form
        onSubmit={handleRunDiscovery}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Career Personality &amp; Interest Assessment
            </h2>
            <p className="text-xs text-slate-500">
              {aiConfigured
                ? 'Powered by CareerOS AI using your live skills and interests'
                : 'Demo recommendation mode active (AI service key not configured)'}
            </p>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors inline-flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{loading ? 'Analyzing Profile...' : 'Generate Career Matches'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ASSESSMENT_QUESTIONS.map((q) => (
            <div key={q.key} className="space-y-2">
              <label className="block text-sm font-semibold text-slate-800">{q.label}</label>
              <div className="space-y-1.5">
                {q.options.map((opt) => {
                  const selected = assessment[q.key] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onUpdateAssessment({ ...assessment, [q.key]: opt })}
                      className={`w-full text-left px-3.5 py-2.5 text-xs rounded-lg border transition-colors ${
                        selected
                          ? 'bg-[#0B132B] text-white border-[#0B132B]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Preferred Learning Style
            </label>
            <select
              value={assessment.learningPreference}
              onChange={(e) =>
                onUpdateAssessment({ ...assessment, learningPreference: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="Project-first learning backed by structured fundamentals">
                Project-first learning backed by structured fundamentals
              </option>
              <option value="Deep theory & documentation before building">
                Deep theory &amp; documentation before building
              </option>
              <option value="Hackathons, peer study groups, and mentorship">
                Hackathons, peer study groups, and mentorship
              </option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target Readiness Timeline
            </label>
            <select
              value={assessment.timelineGoal}
              onChange={(e) =>
                onUpdateAssessment({ ...assessment, timelineGoal: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="Internship ready within 90 days">Internship ready within 90 days</option>
              <option value="Full-time graduate placement within 6 months">
                Full-time graduate placement within 6 months
              </option>
              <option value="Long-term exploration across this academic year">
                Long-term exploration across this academic year
              </option>
            </select>
          </div>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
        >
          {error}
        </div>
      )}

      {notice && (
        <div className="px-4 py-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
          {notice}
        </div>
      )}

      {/* Career Recommendations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0B132B]">Recommended Career Tracks</h2>
          <span className="text-xs text-slate-500">
            Select a track to synchronize your Roadmap, Courses, and Project Ideas
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {recommendations.map((rec) => {
            const isTarget = profile.targetCareer === rec.title;
            return (
              <div
                key={rec.id}
                className={`bg-white rounded-xl p-6 border flex flex-col justify-between transition-colors ${
                  isTarget ? 'border-blue-600 ring-1 ring-blue-600' : 'border-slate-200'
                }`}
              >
                <div className="space-y-4">
                  <div>
                    <div className="text-xs text-slate-500 mb-1">
                      {rec.field} · {rec.source === 'gemini' ? 'CareerOS AI Match' : 'Demo Profile Match'}
                    </div>
                    <h3 className="text-lg font-bold text-[#0B132B]">{rec.title}</h3>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{rec.matchRationale}</p>

                  <div>
                    <div className="text-xs font-semibold text-slate-800 mb-2">
                      Required Skills (matched against your profile)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {rec.requiredSkills.map((skill) => {
                        const hasSkill = studentSkillsLower.has(skill.toLowerCase());
                        return (
                          <span
                            key={skill}
                            className={`px-2 py-0.5 text-xs rounded-md ${
                              hasSkill
                                ? 'bg-blue-50 text-blue-800 font-medium'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {hasSkill ? `${skill} (Ready)` : skill}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <div>
                      <span className="font-semibold text-slate-800">Future Possibilities:</span>{' '}
                      {rec.nextRoles.join(' -> ')}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800">Market Outlook:</span>{' '}
                      {rec.futureOutlook}
                    </div>
                    <div className="font-mono tabular-nums text-slate-700">
                      Typical Entry Range: {rec.salaryRange}
                    </div>
                  </div>
                </div>

                <div className="pt-5 mt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onSelectTargetCareer(rec.title)}
                    className={`w-full py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 ${
                      isTarget
                        ? 'bg-blue-50 text-blue-800 border border-blue-200'
                        : 'bg-[#0B132B] hover:bg-slate-800 text-white'
                    }`}
                  >
                    {isTarget ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                        <span>Active Career Goal</span>
                      </>
                    ) : (
                      <>
                        <Target className="w-4 h-4" />
                        <span>Set as Target Career</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
