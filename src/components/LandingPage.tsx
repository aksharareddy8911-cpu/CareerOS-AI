import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  FileText,
  FolderGit2,
  Map as MapIcon,
  Send,
} from 'lucide-react';
import { CAMPUS_WORKSPACE_URL } from '../data/careerTracks';
import { CareerEcosystem3D, type ModuleNodeMeta } from './CareerEcosystem3D';

interface LandingPageProps {
  onOpenAuth: (mode: 'register' | 'login') => void;
  onQuickDemo: () => void;
  demoLoading: boolean;
}

const LANDING_3D_NODES: ModuleNodeMeta[] = [
  {
    id: 'discover',
    number: '01',
    label: 'Discover',
    summary: 'AI personality & skill assessment mapping your degree to high-fit career tracks.',
    colorHex: 0x3b82f6,
    progress: 85,
  },
  {
    id: 'roadmap',
    number: '02',
    label: 'Roadmap',
    summary: 'Beginner, intermediate, and advanced milestones across weekly and monthly cadences.',
    colorHex: 0x60a5fa,
    progress: 67,
  },
  {
    id: 'learning',
    number: '03',
    label: 'Learn & Upskill',
    summary: 'Targeted courses organized by category that auto-verify skills on completion.',
    colorHex: 0x2563eb,
    progress: 60,
  },
  {
    id: 'projects',
    number: '04',
    label: 'Build & Showcase',
    summary: 'Portfolio project tracker paired with GitHub links and tailored build ideas.',
    colorHex: 0x818cf8,
    progress: 75,
  },
  {
    id: 'opportunities',
    number: '05',
    label: 'Opportunities',
    summary: 'Hackathons, fellowships, and competitions with clear deadlines and verified links.',
    colorHex: 0x38bdf8,
    progress: 50,
  },
  {
    id: 'identity',
    number: '06',
    label: 'Professional Identity',
    summary: 'AI-assisted LinkedIn headlines, summaries, and printable one-page resumes.',
    colorHex: 0x7c3aed,
    progress: 80,
  },
  {
    id: 'jobs',
    number: '07',
    label: 'Internships & Jobs',
    summary: 'Filtered role discovery, application funnel tracking, and interview coaching.',
    colorHex: 0x6366f1,
    progress: 55,
  },
  {
    id: 'agent',
    number: '08',
    label: 'CareerOS AI',
    summary: 'Central intelligence connecting all modules to your live student profile.',
    colorHex: 0xa855f7,
    progress: 95,
  },
];

const MODULES_OVERVIEW = [
  {
    number: '01.',
    name: 'Discover',
    tag: 'Career Clarity',
    description:
      'Complete a structured personality and interest assessment mapped to your degree and skills to uncover realistic career paths and skill requirements.',
    icon: Compass,
    accent: 'text-blue-600',
    span: 'lg:col-span-2',
  },
  {
    number: '02.',
    name: 'Roadmap',
    tag: 'Structured Milestones',
    description:
      'Turn your target role into beginner, intermediate, and advanced weekly and monthly milestones with live completion tracking.',
    icon: MapIcon,
    accent: 'text-slate-900',
    span: 'lg:col-span-1',
  },
  {
    number: '03.',
    name: 'Learn & Upskill',
    tag: 'Skill Progression',
    description:
      'Follow curated courses organized by category. Marking a resource complete updates your verified skill profile automatically.',
    icon: BookOpen,
    accent: 'text-blue-600',
    span: 'lg:col-span-1',
  },
  {
    number: '04.',
    name: 'Build & Showcase',
    tag: 'Applied Portfolio',
    description:
      'Organize GitHub repositories, live builds, and tailored project ideas so every skill is backed by tangible proof of work.',
    icon: FolderGit2,
    accent: 'text-slate-900',
    span: 'lg:col-span-1',
  },
  {
    number: '05.',
    name: 'Opportunities',
    tag: 'Events & Hackathons',
    description:
      'Filter hackathons, coding competitions, workshops, and fellowships with clear deadlines and transparent source labels.',
    icon: Calendar,
    accent: 'text-blue-600',
    span: 'lg:col-span-1',
  },
  {
    number: '06.',
    name: 'Professional Identity',
    tag: 'Resume & LinkedIn',
    description:
      'Generate LinkedIn headlines, executive summaries, and a printable one-page resume directly from your live projects and skills.',
    icon: FileText,
    accent: 'text-violet-700',
    span: 'lg:col-span-1',
  },
  {
    number: '07.',
    name: 'Internships & Jobs',
    tag: 'Pipeline & Prep',
    description:
      'Filter openings by role and experience, track application stages, review resume gap tips, and practice role-specific interviews.',
    icon: Briefcase,
    accent: 'text-slate-900',
    span: 'lg:col-span-1',
  },
  {
    number: '08.',
    name: 'CareerOS AI Agent',
    tag: 'Connected Intelligence',
    description:
      'Consult an AI advisor that understands your profile, completed milestones, projects, and active applications across all modules.',
    icon: Bot,
    accent: 'text-violet-700',
    span: 'lg:col-span-2',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenAuth,
  onQuickDemo,
  demoLoading,
}) => {
  const [previewTab, setPreviewTab] = useState<'3d' | 'overview' | 'roadmap' | 'ai'>('3d');
  const [campusImgError, setCampusImgError] = useState(false);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.includes('@') || !contactMessage.trim()) return;
    setContactSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0B132B] whitespace-nowrap shrink-0"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="24" height="24" rx="6" fill="#0B132B" />
              <path
                d="M7 15.5L11.5 8.5L14.5 13L17.5 9.5"
                stroke="#3B82F6"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="17.5" cy="9.5" r="1.5" fill="#A855F7" />
            </svg>
            <span>CareerOS</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#overview"
              className="hover:text-[#0B132B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#modules"
              className="hover:text-[#0B132B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Eight Modules
            </a>
            <a
              href="#ai-agent"
              className="hover:text-[#0B132B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              CareerOS AI
            </a>
            <a
              href="#about"
              className="hover:text-[#0B132B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section with Interactive 3D Constellation & AI Dashboard Preview */}
        <section
          id="overview"
          className="bg-[#0B132B] text-white border-b border-slate-800 py-14 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-6"
            >
              <h1
                className="font-display font-bold tracking-tight text-white text-balance leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)' }}
              >
                Your Career. Your Roadmap. Your Future.
              </h1>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#modules"
                  className="px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Features
                </a>
                <button
                  type="button"
                  onClick={onQuickDemo}
                  disabled={demoLoading}
                  className="px-3 py-3 text-sm font-medium text-violet-300 hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  {demoLoading ? 'Opening Demo...' : 'Launch Live Demo'}
                </button>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
                <span>Interactive 3D career core</span>
                <span aria-hidden="true">·</span>
                <span>Profile-linked AI advisor</span>
                <span aria-hidden="true">·</span>
                <span>Resume &amp; internship pipeline</span>
              </div>
            </motion.div>

            {/* Interactive 3D + Dashboard Preview Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-medium text-slate-300">
                  Drag to orbit 3D modules or switch to live dashboard preview
                </div>
                <div className="inline-flex p-0.5 bg-white/10 border border-white/10 rounded-lg">
                  {(
                    [
                      { id: '3d', label: '3D Ecosystem' },
                      { id: 'overview', label: 'Dashboard' },
                      { id: 'roadmap', label: 'Roadmap' },
                      { id: 'ai', label: 'CareerOS AI' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPreviewTab(tab.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        previewTab === tab.id
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {previewTab === '3d' ? (
                <CareerEcosystem3D
                  modules={LANDING_3D_NODES}
                  readinessPct={68}
                  heightClass="h-[430px] sm:h-[470px]"
                  onSelectModule={() => onQuickDemo()}
                />
              ) : (
                <div className="bg-white text-slate-900 rounded-xl border border-slate-200 shadow-2xl overflow-hidden min-h-[430px] sm:min-h-[470px] flex flex-col">
                  <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
                    <div className="text-xs font-semibold text-slate-700">
                      CareerOS Workspace Preview · B.Tech CS Student
                    </div>
                    <button
                      type="button"
                      onClick={onQuickDemo}
                      disabled={demoLoading}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                    >
                      Open Interactive Workspace
                    </button>
                  </div>

                  <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                    {previewTab === 'overview' && (
                      <>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="text-xs text-slate-500">Target Career Track</div>
                            <div className="text-lg font-bold text-[#0B132B]">
                              Full-Stack &amp; AI Systems Engineer
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-slate-500">Readiness</div>
                            <div className="text-2xl font-bold font-mono tabular-nums text-blue-600">
                              68%
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3 border-y border-slate-200 py-4">
                          <div>
                            <div className="text-xs text-slate-500">Roadmap</div>
                            <div className="text-base font-bold font-mono tabular-nums text-slate-900">
                              4 / 6 tasks
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-slate-500">Skills Verified</div>
                            <div className="text-base font-bold font-mono tabular-nums text-slate-900">
                              5 core
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-slate-500">Shipped Builds</div>
                            <div className="text-base font-bold font-mono tabular-nums text-slate-900">
                              2 projects
                            </div>
                          </div>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                          <div className="text-xs font-semibold text-violet-700 mb-1">
                            Recommended Next Action
                          </div>
                          <p className="text-sm text-slate-700">
                            Complete your API Latency Monitor project and add quantified
                            response-time results to your Module 6 resume before applying to Summer
                            Internships.
                          </p>
                        </div>
                      </>
                    )}

                    {previewTab === 'roadmap' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>Active Track · Beginner to Advanced</span>
                          <span className="font-mono tabular-nums text-slate-900 font-semibold">
                            67% Complete
                          </span>
                        </div>
                        {[
                          {
                            title: 'TypeScript & Modern React Architecture',
                            meta: 'Beginner · Weekly · Completed',
                            done: true,
                          },
                          {
                            title: 'RESTful API Design & PostgreSQL Modeling',
                            meta: 'Beginner · Weekly · Completed',
                            done: true,
                          },
                          {
                            title: 'Applied AI Integration & Structured Outputs',
                            meta: 'Intermediate · Monthly · In Progress',
                            done: false,
                          },
                          {
                            title: 'Distributed System Design & Mock Rounds',
                            meta: 'Advanced · Monthly · Pending',
                            done: false,
                          },
                        ].map((step) => (
                          <div
                            key={step.title}
                            className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg"
                          >
                            <CheckCircle2
                              className={`w-4 h-4 mt-0.5 shrink-0 ${
                                step.done ? 'text-blue-600' : 'text-slate-300'
                              }`}
                            />
                            <div>
                              <div className="text-sm font-semibold text-slate-900">
                                {step.title}
                              </div>
                              <div className="text-xs text-slate-500">{step.meta}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {previewTab === 'ai' && (
                      <div className="space-y-3 my-auto">
                        <div className="p-3 bg-slate-100 rounded-lg text-xs text-slate-700">
                          <span className="font-semibold text-slate-900">Student:</span> Which
                          skills should I close before spring internship applications?
                        </div>
                        <div className="p-4 bg-violet-50 border border-violet-200 rounded-lg text-sm text-slate-800 space-y-2">
                          <div className="text-xs font-semibold text-violet-800">
                            CareerOS AI · Connected to Your Profile
                          </div>
                          <p className="text-xs leading-relaxed text-slate-700">
                            You already have TypeScript, React, and Node.js verified. Your
                            highest-leverage next step is completing the{' '}
                            <strong>System Design</strong> milestone in Module 2 and adding metrics
                            to your CampusPulse project in Module 4.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </section>

        {/* Eight Building Blocks Section */}
        <section id="modules" className="py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold text-blue-600 mb-2">Connected Architecture</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B132B] text-balance">
                Eight building blocks working as one career operating system
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Every milestone you complete, skill you learn, and project you ship updates your
                readiness, resume, and AI guidance automatically.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {MODULES_OVERVIEW.map((mod, idx) => {
                const Icon = mod.icon;
                return (
                  <motion.div
                    key={mod.name}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.25,
                      delay: idx * 0.03,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{ y: -2 }}
                    className={`bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-blue-300 transition-colors ${mod.span}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-4">
                        <span className="text-xs font-medium text-slate-500">
                          {mod.number} {mod.tag}
                        </span>
                        <Icon className={`w-5 h-5 ${mod.accent} shrink-0`} />
                      </div>
                      <h3 className="text-lg font-bold text-[#0B132B] mb-2">{mod.name}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{mod.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Central AI & Campus Mission Section */}
        <section id="ai-agent" className="py-20 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-xs font-semibold text-violet-700">
                Module 08 · Central Intelligence
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[#0B132B] text-balance">
                Meet CareerOS AI — guidance grounded in your real student progress
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Instead of generic chat answers, CareerOS AI reads your degree, current skill
                inventory, pending roadmap tasks, shipped portfolio builds, and internship pipeline
                to recommend concrete next actions across every module.
              </p>
              <ul className="space-y-3 text-sm text-slate-700 pt-2">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <span>Identifies exact skill gaps between your profile and target roles</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <span>Turns completed courses and repositories into sharp resume bullets</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-violet-700 mt-0.5 shrink-0" />
                  <span>Coaches technical and behavioral interview answers on demand</span>
                </li>
              </ul>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('register')}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B132B] hover:bg-slate-800 rounded-lg transition-colors inline-flex items-center gap-2"
                >
                  <span>Build Your Student Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                {!campusImgError ? (
                  <img
                    src={CAMPUS_WORKSPACE_URL}
                    alt="College students collaborating inside a modern university career studio"
                    referrerPolicy="no-referrer"
                    onError={() => setCampusImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#0B132B] flex items-center justify-center p-8 text-white">
                    <div className="text-center space-y-2">
                      <Bot className="w-10 h-10 text-blue-400 mx-auto" />
                      <div className="text-lg font-bold">CareerOS Student Studio</div>
                      <p className="text-sm text-slate-300">
                        Built for college builders preparing for modern careers.
                      </p>
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent flex items-end p-6">
                  <div className="text-white">
                    <div className="text-xs font-medium text-blue-300">
                      From First Year to First Offer
                    </div>
                    <div className="text-base font-semibold">
                      Clarity across discovery, skill building, projects, and applications.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About & Contact Section */}
        <section id="about" className="py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-semibold text-blue-600">About CareerOS</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B132B]">
                Designed to replace fragmented spreadsheets and career guesswork
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Students routinely juggle scattered notes for courses, resumes, hackathon
                deadlines, and internship applications. CareerOS unifies those workflows so
                universities, student clubs, and individual learners can move systematically from
                exploration to career readiness.
              </p>
              <div className="pt-2 space-y-1 text-sm text-slate-700">
                <div>
                  <span className="font-semibold text-slate-900">Contact Email:</span>{' '}
                  hello@careeros.edu
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Campus Partnerships:</span>{' '}
                  partners@careeros.edu
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-lg font-bold text-[#0B132B] mb-1">Get in Touch</h3>
                <p className="text-xs text-slate-500 mb-4">
                  Questions from students, mentors, or university career centers? Send a note.
                </p>

                {contactSubmitted ? (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900">
                    Thanks for reaching out. Your message has been recorded for the CareerOS team.
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@university.edu"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                    <textarea
                      required
                      rows={3}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder="How can CareerOS help your campus or career goals?"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors inline-flex items-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#0B132B] text-slate-300 py-10 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="text-base font-bold text-white">CareerOS</div>
            <p className="text-xs text-slate-400 mt-1">
              Your AI-Powered Career Operating System for College Students.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a href="#overview" className="hover:text-white transition-colors">
              Overview
            </a>
            <a href="#modules" className="hover:text-white transition-colors">
              Eight Modules
            </a>
            <a href="#ai-agent" className="hover:text-white transition-colors">
              CareerOS AI
            </a>
            <a href="#about" className="hover:text-white transition-colors">
              Contact
            </a>
            <span className="text-slate-500">© {new Date().getFullYear()} CareerOS</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
