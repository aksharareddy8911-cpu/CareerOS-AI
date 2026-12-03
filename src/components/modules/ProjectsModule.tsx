import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Github,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { sanitizeExternalUrl } from '../../data/careerTracks';
import { generateProjectIdeasAi } from '../../lib/api';
import type { ProjectIdea, StudentProfile, StudentProject } from '../../types/career';

interface ProjectsModuleProps {
  token: string;
  aiConfigured: boolean;
  profile: StudentProfile;
  projects: StudentProject[];
  projectIdeas: ProjectIdea[];
  onUpdateGithubUrl: (url: string) => void;
  onUpdateProjects: (next: StudentProject[]) => void;
  onUpdateProjectIdeas: (next: ProjectIdea[]) => void;
}

export const ProjectsModule: React.FC<ProjectsModuleProps> = ({
  token,
  aiConfigured,
  profile,
  projects,
  projectIdeas,
  onUpdateGithubUrl,
  onUpdateProjects,
  onUpdateProjectIdeas,
}) => {
  const [editingGithub, setEditingGithub] = useState(false);
  const [githubInput, setGithubInput] = useState(profile.githubUrl);

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techText, setTechText] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [category, setCategory] = useState('Full-Stack Systems');
  const [status, setStatus] = useState<'Completed' | 'In Progress'>('Completed');

  const [ideasLoading, setIdeasLoading] = useState(false);
  const [ideasNotice, setIdeasNotice] = useState('');
  const [ideasError, setIdeasError] = useState('');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const safeGithubProfile = sanitizeExternalUrl(profile.githubUrl);

  const handleSaveGithub = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGithubUrl(sanitizeExternalUrl(githubInput) || githubInput.trim());
    setEditingGithub(false);
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    const newProject: StudentProject = {
      id: `proj-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      technologies: techText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      repoUrl: sanitizeExternalUrl(repoUrl),
      liveUrl: sanitizeExternalUrl(liveUrl),
      status,
      category: category.trim() || 'Software Engineering',
    };
    onUpdateProjects([newProject, ...projects]);
    setTitle('');
    setDescription('');
    setTechText('');
    setRepoUrl('');
    setLiveUrl('');
    setShowAdd(false);
  };

  const toggleStatus = (id: string) => {
    onUpdateProjects(
      projects.map((p) =>
        p.id === id
          ? { ...p, status: p.status === 'Completed' ? 'In Progress' : 'Completed' }
          : p
      )
    );
  };

  const deleteProject = (id: string) => {
    onUpdateProjects(projects.filter((p) => p.id !== id));
  };

  const handleGenerateIdeas = async () => {
    setIdeasError('');
    setIdeasNotice('');
    setIdeasLoading(true);
    try {
      const res = await generateProjectIdeasAi(token, profile);
      onUpdateProjectIdeas(res.ideas);
      if (res.notice) setIdeasNotice(res.notice);
    } catch (err) {
      setIdeasError(err instanceof Error ? err.message : 'Unable to generate project ideas.');
    } finally {
      setIdeasLoading(false);
    }
  };

  const adoptIdea = (idea: ProjectIdea) => {
    const newProject: StudentProject = {
      id: `proj-${Date.now()}`,
      title: idea.title,
      description: idea.description,
      technologies: idea.technologies,
      repoUrl: safeGithubProfile || '',
      liveUrl: '',
      status: 'In Progress',
      category: profile.targetCareer,
    };
    onUpdateProjects([newProject, ...projects]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-600 mb-1">
            Module 04 · Build &amp; Showcase
          </div>
          <h1 className="text-2xl font-bold text-[#0B132B]">Project Portfolio &amp; Ideas</h1>
          <p className="text-sm text-slate-600 mt-1">
            Ship tangible proof of work. Completed projects sync automatically into your Module 6
            resume preview.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 shrink-0 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* GitHub Profile Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#0B132B] text-white flex items-center justify-center shrink-0">
            <Github className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">GitHub Profile Link</div>
            {editingGithub ? (
              <form onSubmit={handleSaveGithub} className="flex items-center gap-2 mt-1">
                <input
                  type="url"
                  value={githubInput}
                  onChange={(e) => setGithubInput(e.target.value)}
                  placeholder="https://github.com/username"
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg w-64"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg"
                >
                  Save
                </button>
              </form>
            ) : (
              <div className="text-sm font-semibold text-slate-900">
                {safeGithubProfile ? (
                  <a
                    href={safeGithubProfile}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-600 inline-flex items-center gap-1"
                  >
                    <span>{safeGithubProfile}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-slate-400">No GitHub profile linked yet</span>
                )}
              </div>
            )}
          </div>
        </div>

        {!editingGithub && (
          <button
            type="button"
            onClick={() => {
              setGithubInput(profile.githubUrl);
              setEditingGithub(true);
            }}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg shrink-0 self-start sm:self-center"
          >
            Edit GitHub URL
          </button>
        )}
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddProject}
          className="bg-white border border-blue-200 rounded-xl p-6 space-y-4"
        >
          <div className="text-sm font-bold text-slate-900">Add Portfolio Project</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Project Title"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={techText}
              onChange={(e) => setTechText(e.target.value)}
              placeholder="Technologies (comma-separated, e.g., React, Node.js, SQL)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="GitHub Repository URL (https://...)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="Live Demo URL (optional, https://...)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category (e.g., Full-Stack Systems)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'Completed' | 'In Progress')}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="Completed">Completed</option>
              <option value="In Progress">In Progress</option>
            </select>
          </div>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you built, technical architecture, and measurable outcomes..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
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
              Save Project
            </button>
          </div>
        </form>
      )}

      {/* Portfolio Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {projects.map((proj) => {
          const safeRepo = sanitizeExternalUrl(proj.repoUrl);
          const safeLive = sanitizeExternalUrl(proj.liveUrl);
          const showImg = proj.imageUrl && !imgErrors[proj.id];

          return (
            <div
              key={proj.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                {proj.imageUrl && (
                  <div className="h-44 bg-slate-100 border-b border-slate-200 overflow-hidden">
                    {showImg ? (
                      <img
                        src={proj.imageUrl}
                        alt={proj.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [proj.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#0B132B] flex items-center justify-center text-slate-300">
                        <FolderGit2 className="w-8 h-8 text-blue-400" />
                      </div>
                    )}
                  </div>
                )}

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {proj.category} · {proj.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteProject(proj.id)}
                      aria-label={`Delete ${proj.title}`}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <h3 className="text-lg font-bold text-[#0B132B]">{proj.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{proj.description}</p>
                  <div className="text-xs font-medium text-slate-700 pt-1">
                    Stack: {proj.technologies.join(' · ') || 'General'}
                  </div>
                </div>
              </div>

              <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleStatus(proj.id)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 ${
                    proj.status === 'Completed'
                      ? 'bg-blue-50 text-blue-800 border border-blue-200'
                      : 'bg-white text-slate-700 border border-slate-300'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{proj.status === 'Completed' ? 'Completed' : 'Mark Completed'}</span>
                </button>

                <div className="flex items-center gap-3 text-xs font-semibold">
                  {safeRepo && (
                    <a
                      href={safeRepo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-700 hover:text-blue-600 inline-flex items-center gap-1"
                    >
                      <span>Repository</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {safeLive && (
                    <a
                      href={safeLive}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                    >
                      <span>Live Demo</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tailored Project Ideas */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-[#0B132B]">
              Project Ideas Tailored for {profile.targetCareer}
            </h2>
            <p className="text-xs text-slate-500">
              {aiConfigured
                ? 'Generate fresh project prompts calibrated to your skill inventory'
                : 'Curated ideas matched to your track (Demo Mode)'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateIdeas}
            disabled={ideasLoading}
            className="px-4 py-2 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 rounded-lg inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50"
          >
            {ideasLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{ideasLoading ? 'Generating...' : 'Suggest New Ideas'}</span>
          </button>
        </div>

        {ideasError && (
          <div role="alert" className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {ideasError}
          </div>
        )}
        {ideasNotice && (
          <div className="px-4 py-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
            {ideasNotice}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {projectIdeas.map((idea) => (
            <div
              key={idea.id}
              className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="text-xs text-slate-500">{idea.difficulty} Difficulty</div>
                <h3 className="text-sm font-bold text-slate-900">{idea.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{idea.description}</p>
                <div className="text-xs text-slate-700 font-medium">
                  {idea.technologies.join(' · ')}
                </div>
                <div className="text-xs text-slate-500">{idea.impactNote}</div>
              </div>
              <button
                type="button"
                onClick={() => adoptIdea(idea)}
                className="w-full py-2 px-3 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                Start Building in Portfolio
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
