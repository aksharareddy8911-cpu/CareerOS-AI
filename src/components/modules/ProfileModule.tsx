import React, { useState } from 'react';
import { Check, Plus, Save, X } from 'lucide-react';
import { DEFAULT_AVATAR_URL, sanitizeExternalUrl } from '../../data/careerTracks';
import type { ExperienceLevel, StudentProfile } from '../../types/career';

interface ProfileModuleProps {
  profile: StudentProfile;
  onSaveProfile: (next: StudentProfile, careerChanged: boolean) => void;
}

export const ProfileModule: React.FC<ProfileModuleProps> = ({ profile, onSaveProfile }) => {
  const [form, setForm] = useState<StudentProfile>(profile);
  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const addSkill = () => {
    const val = newSkill.trim();
    if (val && !form.skills.includes(val)) {
      setForm({ ...form, skills: [...form.skills, val] });
    }
    setNewSkill('');
  };

  const addInterest = () => {
    const val = newInterest.trim();
    if (val && !form.interests.includes(val)) {
      setForm({ ...form, interests: [...form.interests, val] });
    }
    setNewInterest('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: StudentProfile = {
      ...form,
      githubUrl: sanitizeExternalUrl(form.githubUrl) || form.githubUrl.trim(),
      linkedinUrl: sanitizeExternalUrl(form.linkedinUrl) || form.linkedinUrl.trim(),
      avatarUrl: form.avatarUrl || DEFAULT_AVATAR_URL,
    };
    const careerChanged = cleaned.targetCareer !== profile.targetCareer;
    onSaveProfile(cleaned, careerChanged);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="text-xs font-semibold text-blue-600 mb-1">Student Account</div>
        <h1 className="text-2xl font-bold text-[#0B132B]">Profile &amp; Academic Preferences</h1>
        <p className="text-sm text-slate-600 mt-1">
          Changes here automatically inform CareerOS AI, Discover matches, and your Module 6 resume.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              College / University
            </label>
            <input
              type="text"
              required
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target Career Goal
            </label>
            <input
              type="text"
              required
              value={form.targetCareer}
              onChange={(e) => setForm({ ...form, targetCareer: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Degree</label>
            <input
              type="text"
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Branch</label>
            <input
              type="text"
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Year</label>
            <input
              type="text"
              value={form.yearOfStudy}
              onChange={(e) => setForm({ ...form, yearOfStudy: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Experience Level
            </label>
            <select
              value={form.experienceLevel}
              onChange={(e) =>
                setForm({ ...form, experienceLevel: e.target.value as ExperienceLevel })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">GitHub URL</label>
            <input
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              placeholder="https://github.com/..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/in/..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        {/* Skills */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">Skills</label>
          <div className="flex flex-wrap gap-2">
            {form.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-slate-900 text-white rounded-md"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, skills: form.skills.filter((s) => s !== skill) })
                  }
                  aria-label={`Remove ${skill}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Add skill..."
              className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
            />
            <button
              type="button"
              onClick={addSkill}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </div>

        {/* Interests */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">Interests</label>
          <div className="flex flex-wrap gap-2">
            {form.interests.map((interest) => (
              <span
                key={interest}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-violet-700 text-white rounded-md"
              >
                <span>{interest}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      interests: form.interests.filter((i) => i !== interest),
                    })
                  }
                  aria-label={`Remove ${interest}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addInterest();
                }
              }}
              placeholder="Add interest..."
              className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
            />
            <button
              type="button"
              onClick={addInterest}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-4">
          <div>
            {savedNotice && (
              <span className="text-xs font-semibold text-blue-700 inline-flex items-center gap-1">
                <Check className="w-4 h-4" />
                Profile saved and synced across CareerOS
              </span>
            )}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </button>
        </div>
      </form>
    </div>
  );
};
