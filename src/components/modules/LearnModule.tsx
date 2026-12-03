import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Circle, ExternalLink, Plus } from 'lucide-react';
import { sanitizeExternalUrl } from '../../data/careerTracks';
import type { LearningResource, StudentProfile } from '../../types/career';

interface LearnModuleProps {
  profile: StudentProfile;
  learning: LearningResource[];
  onToggleCourse: (courseId: string) => void;
  onAddCourse: (course: LearningResource) => void;
}

const CATEGORIES = [
  'All',
  'Core Foundations',
  'Frameworks & Tooling',
  'Architecture & Systems',
  'Interview & Craft',
] as const;

export const LearnModule: React.FC<LearnModuleProps> = ({
  profile,
  learning,
  onToggleCourse,
  onAddCourse,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [provider, setProvider] = useState('');
  const [category, setCategory] = useState<LearningResource['category']>('Frameworks & Tooling');
  const [skillTag, setSkillTag] = useState('');
  const [duration, setDuration] = useState('8 hrs');
  const [url, setUrl] = useState('');

  const completedCount = learning.filter((c) => c.completed).length;
  const pct = learning.length ? Math.round((completedCount / learning.length) * 100) : 0;

  const profileSkillsLower = new Set(profile.skills.map((s) => s.toLowerCase()));
  const recommendedSkills = Array.from(
    new Set(learning.map((l) => l.skillTag).filter((tag) => !profileSkillsLower.has(tag.toLowerCase())))
  );

  const filtered =
    categoryFilter === 'All'
      ? learning
      : learning.filter((item) => item.category === categoryFilter);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !skillTag.trim()) return;
    onAddCourse({
      id: `lr-custom-${Date.now()}`,
      title: title.trim(),
      provider: provider.trim() || 'Self-Paced Resource',
      category,
      skillTag: skillTag.trim(),
      duration: duration.trim() || '6 hrs',
      level: profile.experienceLevel,
      url: sanitizeExternalUrl(url) || 'https://developer.mozilla.org/',
      completed: false,
    });
    setTitle('');
    setProvider('');
    setSkillTag('');
    setUrl('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-600 mb-1">
            Module 03 · Learn &amp; Upskill
          </div>
          <h1 className="text-2xl font-bold text-[#0B132B]">
            Skill Path &amp; Learning Resources
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Completing a course automatically adds its verified skill to your CareerOS profile and
            resume builder.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 shrink-0 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Learning Resource</span>
        </button>
      </div>

      {/* Progress & Recommended Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900">Curriculum Progress</span>
            <span className="text-xl font-bold font-mono tabular-nums text-blue-600">{pct}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums">
            {completedCount} of {learning.length} resources completed
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-2.5">
          <div className="text-sm font-bold text-slate-900">
            Recommended Next Skills for {profile.targetCareer}
          </div>
          {recommendedSkills.length === 0 ? (
            <p className="text-xs text-slate-600">
              You already possess every core skill from your current learning queue. Add advanced
              resources or check Module 2 for new system design milestones.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {recommendedSkills.map((sk) => (
                <span
                  key={sk}
                  className="px-3 py-1 text-xs font-medium bg-blue-50 text-blue-800 rounded-md"
                >
                  Target Skill: {sk}
                </span>
              ))}
            </div>
          )}
          <div className="text-xs text-slate-500 pt-1">
            Your active skills: {profile.skills.join(' · ')}
          </div>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-blue-200 rounded-xl p-5 space-y-4"
        >
          <div className="text-sm font-bold text-slate-900">Add Custom Course or Resource</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Course title"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              placeholder="Provider (e.g., Coursera, Official Docs)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              required
              value={skillTag}
              onChange={(e) => setSkillTag(e.target.value)}
              placeholder="Skill unlocked (e.g., Docker)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as LearningResource['category'])
              }
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="Core Foundations">Core Foundations</option>
              <option value="Frameworks & Tooling">Frameworks &amp; Tooling</option>
              <option value="Architecture & Systems">Architecture &amp; Systems</option>
              <option value="Interview & Craft">Interview &amp; Craft</option>
            </select>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Duration (e.g., 10 hrs)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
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
              className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              Add Resource
            </button>
          </div>
        </form>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              categoryFilter === cat
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Course Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((course) => {
          const safeHref = sanitizeExternalUrl(course.url);
          return (
            <div
              key={course.id}
              className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                course.completed ? 'border-blue-200 bg-blue-50/20' : 'border-slate-200'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {course.category} · {course.level}
                  </span>
                  <span className="font-mono tabular-nums">{course.duration}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <BookOpen className="w-4 h-4 text-blue-600 mt-1 shrink-0" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{course.title}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {course.provider} · Unlocks skill:{' '}
                      <span className="font-semibold text-slate-700">{course.skillTag}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onToggleCourse(course.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors ${
                    course.completed
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  {course.completed ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Completed</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-3.5 h-3.5" />
                      <span>Mark as Completed</span>
                    </>
                  )}
                </button>

                {safeHref && (
                  <a
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>Open Resource</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
