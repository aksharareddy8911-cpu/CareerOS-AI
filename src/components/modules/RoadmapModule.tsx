import React, { useState } from 'react';
import { CheckCircle2, Circle, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import { generateRoadmapAi } from '../../lib/api';
import type { ExperienceLevel, RoadmapTask, StudentProfile } from '../../types/career';

interface RoadmapModuleProps {
  token: string;
  aiConfigured: boolean;
  profile: StudentProfile;
  roadmap: RoadmapTask[];
  onUpdateRoadmap: (next: RoadmapTask[]) => void;
}

export const RoadmapModule: React.FC<RoadmapModuleProps> = ({
  token,
  aiConfigured,
  profile,
  roadmap,
  onUpdateRoadmap,
}) => {
  const [levelFilter, setLevelFilter] = useState<'All' | ExperienceLevel>('All');
  const [cadenceFilter, setCadenceFilter] = useState<'All' | 'Weekly' | 'Monthly'>('All');
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Custom milestone form
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newLevel, setNewLevel] = useState<ExperienceLevel>('Intermediate');
  const [newCadence, setNewCadence] = useState<'Weekly' | 'Monthly'>('Weekly');
  const [newTimeframe, setNewTimeframe] = useState('Week 4');
  const [newSkill, setNewSkill] = useState('System Design');

  const completedCount = roadmap.filter((t) => t.completed).length;
  const totalCount = roadmap.length;
  const pct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  const filtered = roadmap.filter((task) => {
    const matchesLevel = levelFilter === 'All' || task.level === levelFilter;
    const matchesCadence = cadenceFilter === 'All' || task.cadence === cadenceFilter;
    return matchesLevel && matchesCadence;
  });

  const toggleTask = (id: string) => {
    onUpdateRoadmap(
      roadmap.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id: string) => {
    onUpdateRoadmap(roadmap.filter((t) => t.id !== id));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const task: RoadmapTask = {
      id: `rm-custom-${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || 'Custom student milestone.',
      level: newLevel,
      cadence: newCadence,
      timeframe: newTimeframe.trim() || 'This Week',
      linkedSkill: newSkill.trim() || 'Core Skill',
      completed: false,
    };
    onUpdateRoadmap([...roadmap, task]);
    setNewTitle('');
    setNewDesc('');
    setShowAdd(false);
  };

  const handleRegenerate = async () => {
    setError('');
    setNotice('');
    setGenerating(true);
    try {
      const res = await generateRoadmapAi(token, profile, profile.targetCareer);
      onUpdateRoadmap(res.roadmap);
      if (res.notice) setNotice(res.notice);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to regenerate roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-600 mb-1">
            Module 02 · Career Roadmap
          </div>
          <h1 className="text-2xl font-bold text-[#0B132B]">
            Roadmap for {profile.targetCareer}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Step-by-step beginner, intermediate, and advanced milestones organized by weekly and
            monthly cadence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Milestone</span>
          </button>
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={generating}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{aiConfigured ? 'Regenerate with AI' : 'Refresh Track Plan'}</span>
          </button>
        </div>
      </div>

      {/* Overall Roadmap Progress */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div>
            <div className="text-sm font-bold text-slate-900">Milestone Completion</div>
            <div className="text-xs text-slate-500 font-mono tabular-nums">
              {completedCount} completed · {totalCount - completedCount} pending
            </div>
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-blue-600">{pct}%</div>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 mt-4 border-t border-slate-100 text-xs">
          {(['Beginner', 'Intermediate', 'Advanced'] as ExperienceLevel[]).map((lvl) => {
            const items = roadmap.filter((r) => r.level === lvl);
            const done = items.filter((r) => r.completed).length;
            return (
              <div key={lvl}>
                <div className="font-semibold text-slate-700">{lvl}</div>
                <div className="font-mono tabular-nums text-slate-500 mt-0.5">
                  {done} / {items.length} done
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div role="alert" className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}
      {notice && (
        <div className="px-4 py-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
          {notice}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleAddTask}
          className="bg-white border border-blue-200 rounded-xl p-5 space-y-4"
        >
          <div className="text-sm font-bold text-slate-900">Add Custom Milestone</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Milestone title (e.g., Implement OAuth Login Flow)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Linked skill (e.g., Security)"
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
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newCadence}
                onChange={(e) => setNewCadence(e.target.value as 'Weekly' | 'Monthly')}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
              <input
                type="text"
                value={newTimeframe}
                onChange={(e) => setNewTimeframe(e.target.value)}
                placeholder="Week 5"
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Brief description of what completion looks like"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              Save Milestone
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-slate-100 rounded-lg">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                levelFilter === lvl
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="inline-flex p-1 bg-slate-100 rounded-lg">
          {(['All', 'Weekly', 'Monthly'] as const).map((cad) => (
            <button
              key={cad}
              type="button"
              onClick={() => setCadenceFilter(cad)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                cadenceFilter === cad
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cad === 'All' ? 'All Cadences' : cad}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
            No roadmap tasks match the selected filters.
          </div>
        ) : (
          filtered.map((task) => (
            <div
              key={task.id}
              className={`bg-white border rounded-xl p-5 flex items-start justify-between gap-4 transition-colors ${
                task.completed ? 'border-slate-200 bg-slate-50/60' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  aria-label={`Mark ${task.title} as ${task.completed ? 'pending' : 'completed'}`}
                  className="mt-0.5 text-slate-400 hover:text-blue-600 transition-colors shrink-0"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>
                <div className="space-y-1 min-w-0">
                  <div className="text-xs text-slate-500">
                    {task.level} · {task.cadence} · {task.timeframe} · Skill: {task.linkedSkill}
                  </div>
                  <h3
                    className={`text-base font-semibold ${
                      task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                    }`}
                  >
                    {task.title}
                  </h3>
                  <p className="text-sm text-slate-600">{task.description}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => deleteTask(task.id)}
                aria-label={`Delete ${task.title}`}
                className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
