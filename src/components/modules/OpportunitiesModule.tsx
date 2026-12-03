import React, { useState } from 'react';
import { Bookmark, ExternalLink, Info, Plus, Search } from 'lucide-react';
import { sanitizeExternalUrl } from '../../data/careerTracks';
import type { OpportunityItem } from '../../types/career';

interface OpportunitiesModuleProps {
  opportunities: OpportunityItem[];
  onToggleSave: (id: string) => void;
  onAddOpportunity: (item: OpportunityItem) => void;
}

const OPP_CATEGORIES = [
  'All',
  'Hackathon',
  'Competition',
  'Workshop',
  'Webinar',
  'Fellowship',
] as const;

export const OpportunitiesModule: React.FC<OpportunitiesModuleProps> = ({
  opportunities,
  onToggleSave,
  onAddOpportunity,
}) => {
  const [category, setCategory] = useState<(typeof OPP_CATEGORIES)[number]>('All');
  const [search, setSearch] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  // Add verified opportunity form
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [newCat, setNewCat] = useState<OpportunityItem['category']>('Hackathon');
  const [deadline, setDeadline] = useState('2027-01-15');
  const [eligibility, setEligibility] = useState('Undergraduate & Graduate Students');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');

  const filtered = opportunities.filter((item) => {
    const matchesCat = category === 'All' || item.category === category;
    const matchesSaved = !savedOnly || item.saved;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.organizer.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesCat && matchesSaved && matchesQuery;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const validUrl = sanitizeExternalUrl(url);
    if (!title.trim() || !validUrl) return;
    onAddOpportunity({
      id: `opp-user-${Date.now()}`,
      title: title.trim(),
      organizer: organizer.trim() || 'External Organizer',
      category: newCat,
      deadline,
      eligibility: eligibility.trim() || 'Open to Students',
      description: description.trim() || 'Student-verified opportunity.',
      url: validUrl,
      saved: true,
      verificationStatus: 'User Verified',
    });
    setTitle('');
    setOrganizer('');
    setDescription('');
    setUrl('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-blue-600 mb-1">
            Module 05 · Opportunities
          </div>
          <h1 className="text-2xl font-bold text-[#0B132B]">
            Hackathons, Competitions &amp; Events
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Discover student competitions, fellowships, and workshops, or log verified campus
            opportunities with direct registration links.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg inline-flex items-center gap-1.5 shrink-0 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Verified Opportunity</span>
        </button>
      </div>

      {/* Explicit Transparency Notice */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3 text-xs text-slate-700">
        <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
        <div>
          <span className="font-semibold text-slate-900">Source Transparency:</span> Preloaded
          listings are clearly marked <span className="font-semibold">Sample Curated</span> for
          demonstration rather than a live external feed. Events you add with official URLs are
          marked <span className="font-semibold">User Verified</span>.
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-white border border-blue-200 rounded-xl p-5 space-y-4"
        >
          <div className="text-sm font-bold text-slate-900">Log a Verified Opportunity</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event Title"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              placeholder="Organizer"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as OpportunityItem['category'])}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="Hackathon">Hackathon</option>
              <option value="Competition">Competition</option>
              <option value="Workshop">Workshop</option>
              <option value="Webinar">Webinar</option>
              <option value="Fellowship">Fellowship</option>
            </select>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="text"
              value={eligibility}
              onChange={(e) => setEligibility(e.target.value)}
              placeholder="Eligibility"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Official Website / Registration URL (https://...)"
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short event summary..."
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
              Save Event
            </button>
          </div>
        </form>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
          {OPP_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <button
            type="button"
            onClick={() => setSavedOnly(!savedOnly)}
            className={`px-3 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 ${
              savedOnly
                ? 'bg-[#0B132B] text-white border-[#0B132B]'
                : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            Saved Only
          </button>
        </div>
      </div>

      {/* Opportunity Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          No opportunities match your current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((opp) => {
            const safeUrl = sanitizeExternalUrl(opp.url);
            return (
              <div
                key={opp.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {opp.category} ·{' '}
                      <span
                        className={
                          opp.verificationStatus === 'User Verified'
                            ? 'font-semibold text-blue-700'
                            : 'text-slate-600'
                        }
                      >
                        {opp.verificationStatus}
                      </span>
                    </span>
                    <span className="font-mono tabular-nums">Deadline: {opp.deadline}</span>
                  </div>

                  <h3 className="text-base font-bold text-[#0B132B]">{opp.title}</h3>
                  <div className="text-xs font-medium text-slate-600">
                    {opp.organizer} · Eligibility: {opp.eligibility}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{opp.description}</p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onToggleSave(opp.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 ${
                      opp.saved
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{opp.saved ? 'Saved' : 'Save Event'}</span>
                  </button>

                  {safeUrl && (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                    >
                      <span>Official Website</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
