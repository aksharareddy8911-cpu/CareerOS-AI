import React, { useState } from 'react';
import { Download, Loader2, Plus, Printer, Sparkles, Trash2 } from 'lucide-react';
import { sanitizeExternalUrl } from '../../data/careerTracks';
import { generateIdentityAi } from '../../lib/api';
import type { ProfessionalIdentity, StudentProfile, StudentProject } from '../../types/career';

interface IdentityModuleProps {
  token: string;
  aiConfigured: boolean;
  profile: StudentProfile;
  projects: StudentProject[];
  identity: ProfessionalIdentity;
  onUpdateIdentity: (next: ProfessionalIdentity) => void;
}

export const IdentityModule: React.FC<IdentityModuleProps> = ({
  token,
  aiConfigured,
  profile,
  projects,
  identity,
  onUpdateIdentity,
}) => {
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [newAchievement, setNewAchievement] = useState('');

  const handleGenerate = async () => {
    setError('');
    setNotice('');
    setLoading(true);
    try {
      const res = await generateIdentityAi(
        token,
        profile,
        projects.map((p) => ({ title: p.title, technologies: p.technologies })),
        identity.achievements
      );
      onUpdateIdentity({
        ...identity,
        headlineSuggestions: res.headlines,
        headline: res.headlines[0] || identity.headline,
        summary: res.summary || identity.summary,
        lastGeneratedSource: res.source,
      });
      if (res.notice) setNotice(res.notice);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate identity copy.');
    } finally {
      setLoading(false);
    }
  };

  const addAchievement = () => {
    const val = newAchievement.trim();
    if (!val) return;
    onUpdateIdentity({
      ...identity,
      achievements: [...identity.achievements, val],
    });
    setNewAchievement('');
  };

  const removeAchievement = (idx: number) => {
    onUpdateIdentity({
      ...identity,
      achievements: identity.achievements.filter((_, i) => i !== idx),
    });
  };

  const downloadMarkdownResume = () => {
    const lines = [
      `# ${profile.name}`,
      `${profile.email} | ${profile.college} | ${profile.degree} (${profile.branch}, ${profile.yearOfStudy})`,
      profile.githubUrl ? `GitHub: ${profile.githubUrl}` : '',
      profile.linkedinUrl ? `LinkedIn: ${profile.linkedinUrl}` : '',
      '',
      `## Headline`,
      identity.headline,
      '',
      `## Professional Summary`,
      identity.summary,
      '',
      `## Technical & Core Skills`,
      profile.skills.join(' · '),
      '',
      `## Projects`,
      ...projects.map(
        (p) =>
          `- **${p.title}** (${p.technologies.join(', ')}): ${p.description}${p.repoUrl ? ` [${p.repoUrl}]` : ''}`
      ),
      '',
      `## Achievements & Leadership`,
      ...identity.achievements.map((a) => `- ${a}`),
    ]
      .filter((line) => line !== undefined)
      .join('\n');

    const blob = new Blob([lines], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.name.toLowerCase().replace(/\s+/g, '_')}_resume.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-violet-700 mb-1">
            Module 06 · Professional Identity
          </div>
          <h1 className="text-2xl font-bold text-[#0B132B]">
            Resume Builder &amp; LinkedIn Studio
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Generate your LinkedIn headline and resume summary directly from your skills,
            education, and shipped projects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{aiConfigured ? 'Generate with AI' : 'Generate Draft'}</span>
          </button>
          <button
            type="button"
            onClick={downloadMarkdownResume}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Download .md</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="no-print px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}
      {notice && (
        <div className="no-print px-4 py-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editor Column */}
        <div className="no-print lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <label className="block text-sm font-bold text-slate-900">
              LinkedIn Headline
            </label>
            <input
              type="text"
              value={identity.headline}
              onChange={(e) => onUpdateIdentity({ ...identity, headline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
            {identity.headlineSuggestions.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="text-xs font-medium text-slate-500">
                  Generated Options (click to apply)
                </div>
                {identity.headlineSuggestions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onUpdateIdentity({ ...identity, headline: opt })}
                    className="w-full text-left px-3 py-2 text-xs bg-violet-50 hover:bg-violet-100 text-violet-900 rounded-lg transition-colors"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <label className="block text-sm font-bold text-slate-900">
              Professional Summary
            </label>
            <textarea
              rows={4}
              value={identity.summary}
              onChange={(e) => onUpdateIdentity({ ...identity, summary: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="text-sm font-bold text-slate-900">Achievements &amp; Activities</div>
            <div className="space-y-2">
              {identity.achievements.map((item, idx) => (
                <div
                  key={`${item}-${idx}`}
                  className="flex items-start justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5"
                >
                  <span className="text-slate-700">{item}</span>
                  <button
                    type="button"
                    onClick={() => removeAchievement(idx)}
                    aria-label="Remove achievement"
                    className="text-slate-400 hover:text-red-600 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newAchievement}
                onChange={(e) => setNewAchievement(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addAchievement();
                  }
                }}
                placeholder="Add award, club role, or certification"
                className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
              <button
                type="button"
                onClick={addAchievement}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Live Resume Preview */}
        <div className="lg:col-span-7">
          <div className="print-only-resume bg-white border border-slate-200 rounded-xl p-8 sm:p-10 shadow-xs space-y-6">
            <header className="border-b border-slate-200 pb-4">
              <h2 className="text-2xl font-bold text-[#0B132B]">{profile.name}</h2>
              <p className="text-sm font-medium text-blue-700 mt-0.5">{identity.headline}</p>
              <div className="text-xs text-slate-600 mt-2 flex flex-wrap gap-x-3 gap-y-1">
                <span>{profile.email}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.college}</span>
                {sanitizeExternalUrl(profile.githubUrl) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{profile.githubUrl}</span>
                  </>
                )}
                {sanitizeExternalUrl(profile.linkedinUrl) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{profile.linkedinUrl}</span>
                  </>
                )}
              </div>
            </header>

            <section className="space-y-1.5">
              <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                Summary
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">{identity.summary}</p>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                Education
              </h3>
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <div className="font-semibold text-slate-900">
                  {profile.degree} in {profile.branch} — {profile.college}
                </div>
                <div className="text-xs text-slate-600 font-mono tabular-nums">
                  {profile.yearOfStudy}
                </div>
              </div>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                Skills
              </h3>
              <p className="text-sm text-slate-700">{profile.skills.join(' · ')}</p>
            </section>

            <section className="space-y-3">
              <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                Selected Projects
              </h3>
              {projects.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Add projects in Module 4 to populate your resume.
                </p>
              ) : (
                <div className="space-y-3">
                  {projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="text-sm font-bold text-slate-900">{proj.title}</div>
                        <div className="text-xs text-slate-500">
                          {proj.technologies.join(', ')}
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">
                        {proj.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {identity.achievements.length > 0 && (
              <section className="space-y-1.5">
                <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Achievements &amp; Leadership
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                  {identity.achievements.map((ach, i) => (
                    <li key={`${ach}-${i}`}>{ach}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
