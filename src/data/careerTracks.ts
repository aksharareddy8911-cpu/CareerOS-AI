import type {
  CareerAssessmentAnswers,
  CareerEcosystemState,
  CareerRecommendation,
  ExperienceLevel,
  InterviewQuestion,
  JobListing,
  LearningResource,
  OpportunityItem,
  ProjectIdea,
  RoadmapTask,
  StudentProfile,
  StudentProject,
} from '../types/career.ts';

export const DEFAULT_AVATAR_URL =
  '/src/assets/images/student_profile_avatar_1796281808273.jpg';
export const CAMPUS_WORKSPACE_URL =
  '/src/assets/images/about_campus_workspace_1796281807569.jpg';
export const PROJECT_SYSTEMS_IMAGE_URL =
  '/src/assets/images/project_showcase_systems_1796281807430.jpg';

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function buildRoadmapForCareer(targetCareer: string): RoadmapTask[] {
  const lower = targetCareer.toLowerCase();
  if (lower.includes('data') || lower.includes('ml') || lower.includes('ai')) {
    return [
      {
        id: 'rm-1',
        title: 'Master Python Data Foundations & NumPy/Pandas',
        description: 'Complete vectorized data cleaning notebooks and exploratory analysis workflows.',
        level: 'Beginner',
        cadence: 'Weekly',
        timeframe: 'Week 1-2',
        linkedSkill: 'Python',
        completed: true,
      },
      {
        id: 'rm-2',
        title: 'SQL Window Functions & Relational Modeling',
        description: 'Write analytical queries with CTEs, joins, and window aggregations on real datasets.',
        level: 'Beginner',
        cadence: 'Weekly',
        timeframe: 'Week 3-4',
        linkedSkill: 'SQL',
        completed: true,
      },
      {
        id: 'rm-3',
        title: 'Classical ML Pipelines & Cross-Validation',
        description: 'Train regression, tree ensembles, and classification models using scikit-learn.',
        level: 'Intermediate',
        cadence: 'Monthly',
        timeframe: 'Month 2',
        linkedSkill: 'Machine Learning',
        completed: false,
      },
      {
        id: 'rm-4',
        title: 'Build an End-to-End Model Evaluation API',
        description: 'Package inference logic behind a FastAPI or Express endpoint with latency tracking.',
        level: 'Intermediate',
        cadence: 'Weekly',
        timeframe: 'Week 7-8',
        linkedSkill: 'REST APIs',
        completed: false,
      },
      {
        id: 'rm-5',
        title: 'LLM Retrieval & Evaluation Systems',
        description: 'Design vector indexing, prompt guardrails, and grounded evaluation benchmarks.',
        level: 'Advanced',
        cadence: 'Monthly',
        timeframe: 'Month 3',
        linkedSkill: 'Applied AI',
        completed: false,
      },
      {
        id: 'rm-6',
        title: 'ML System Design & Mock Case Rounds',
        description: 'Practice feature stores, drift monitoring, and structured technical storytelling.',
        level: 'Advanced',
        cadence: 'Monthly',
        timeframe: 'Month 4',
        linkedSkill: 'System Design',
        completed: false,
      },
    ];
  }

  if (lower.includes('product') || lower.includes('design')) {
    return [
      {
        id: 'rm-1',
        title: 'User Research & Problem Framing Sprints',
        description: 'Conduct 5 structured student interviews and synthesize core workflow friction.',
        level: 'Beginner',
        cadence: 'Weekly',
        timeframe: 'Week 1-2',
        linkedSkill: 'User Research',
        completed: true,
      },
      {
        id: 'rm-2',
        title: 'Information Architecture & Wireframing',
        description: 'Map end-to-end user journeys, edge cases, and interactive low-fi prototypes.',
        level: 'Beginner',
        cadence: 'Weekly',
        timeframe: 'Week 3-4',
        linkedSkill: 'Figma',
        completed: true,
      },
      {
        id: 'rm-3',
        title: 'Design Systems & Accessible Components',
        description: 'Build reusable typography scales, color tokens, and WCAG AA component states.',
        level: 'Intermediate',
        cadence: 'Monthly',
        timeframe: 'Month 2',
        linkedSkill: 'Design Systems',
        completed: false,
      },
      {
        id: 'rm-4',
        title: 'Product Metrics & Funnel Instrumentation',
        description: 'Define activation, retention, and task-completion KPIs for a shipped feature.',
        level: 'Intermediate',
        cadence: 'Weekly',
        timeframe: 'Week 7-8',
        linkedSkill: 'Product Analytics',
        completed: false,
      },
      {
        id: 'rm-5',
        title: 'Ship a Cross-Functional Capstone PRD',
        description: 'Write a crisp product spec with engineering trade-offs and launch milestones.',
        level: 'Advanced',
        cadence: 'Monthly',
        timeframe: 'Month 3',
        linkedSkill: 'Product Strategy',
        completed: false,
      },
      {
        id: 'rm-6',
        title: 'Portfolio Case Study Defense & Critique',
        description: 'Present two end-to-end case studies in 15-minute structured interview walkthroughs.',
        level: 'Advanced',
        cadence: 'Monthly',
        timeframe: 'Month 4',
        linkedSkill: 'Storytelling',
        completed: false,
      },
    ];
  }

  // Default: Full-Stack & AI Systems Engineer
  return [
    {
      id: 'rm-1',
      title: 'TypeScript & Modern React Architecture',
      description: 'Master strict TypeScript generics, custom hooks, and predictable state modeling.',
      level: 'Beginner',
      cadence: 'Weekly',
      timeframe: 'Week 1-2',
      linkedSkill: 'TypeScript',
      completed: true,
    },
    {
      id: 'rm-2',
      title: 'RESTful API Design & PostgreSQL Modeling',
      description: 'Design normalized schemas, parameterized queries, and input validation middleware.',
      level: 'Beginner',
      cadence: 'Weekly',
      timeframe: 'Week 3-4',
      linkedSkill: 'Node.js',
      completed: true,
    },
    {
      id: 'rm-3',
      title: 'Data Structures & Core Algorithm Patterns',
      description: 'Solve 45 curated problems across trees, graphs, sliding window, and dynamic programming.',
      level: 'Intermediate',
      cadence: 'Monthly',
      timeframe: 'Month 2',
      linkedSkill: 'Algorithms',
      completed: false,
    },
    {
      id: 'rm-4',
      title: 'Authentication, Caching & Background Jobs',
      description: 'Implement secure sessions, rate limiting, and Redis-backed async queues.',
      level: 'Intermediate',
      cadence: 'Weekly',
      timeframe: 'Week 7-8',
      linkedSkill: 'Backend Security',
      completed: false,
    },
    {
      id: 'rm-5',
      title: 'Applied AI Integration & Structured Outputs',
      description: 'Build reliable server-side AI endpoints with schema validation and streaming UX.',
      level: 'Advanced',
      cadence: 'Monthly',
      timeframe: 'Month 3',
      linkedSkill: 'Applied AI',
      completed: false,
    },
    {
      id: 'rm-6',
      title: 'Distributed System Design & Mock Interviews',
      description: 'Practice load balancing, database sharding, and live architecture whiteboarding.',
      level: 'Advanced',
      cadence: 'Monthly',
      timeframe: 'Month 4',
      linkedSkill: 'System Design',
      completed: false,
    },
  ];
}

export function buildLearningForCareer(targetCareer: string): LearningResource[] {
  const lower = targetCareer.toLowerCase();
  if (lower.includes('data') || lower.includes('ml') || lower.includes('ai')) {
    return [
      {
        id: 'lr-1',
        title: 'Python for Scientific Computing & Data Wrangling',
        provider: 'MIT OpenCourseWare',
        category: 'Core Foundations',
        skillTag: 'Python',
        duration: '12 hrs',
        level: 'Beginner',
        url: 'https://ocw.mit.edu/',
        completed: true,
      },
      {
        id: 'lr-2',
        title: 'Practical SQL & Analytical Query Patterns',
        provider: 'Mode Analytics Guide',
        category: 'Core Foundations',
        skillTag: 'SQL',
        duration: '8 hrs',
        level: 'Beginner',
        url: 'https://mode.com/sql-tutorial/',
        completed: true,
      },
      {
        id: 'lr-3',
        title: 'Supervised Learning & Model Validation',
        provider: 'Stanford CS229 Notes',
        category: 'Frameworks & Tooling',
        skillTag: 'Machine Learning',
        duration: '18 hrs',
        level: 'Intermediate',
        url: 'https://cs229.stanford.edu/',
        completed: false,
      },
      {
        id: 'lr-4',
        title: 'Serving ML & LLM APIs in Production',
        provider: 'Full Stack Deep Learning',
        category: 'Architecture & Systems',
        skillTag: 'Applied AI',
        duration: '14 hrs',
        level: 'Advanced',
        url: 'https://fullstackdeeplearning.com/',
        completed: false,
      },
      {
        id: 'lr-5',
        title: 'ML Case Studies & Quantitative Interview Prep',
        provider: 'CareerOS Curated Guide',
        category: 'Interview & Craft',
        skillTag: 'System Design',
        duration: '10 hrs',
        level: 'Advanced',
        url: 'https://ml-cheatsheet.readthedocs.io/',
        completed: false,
      },
    ];
  }

  return [
    {
      id: 'lr-1',
      title: 'TypeScript Handbook & Strict Type Modeling',
      provider: 'TypeScript Official Docs',
      category: 'Core Foundations',
      skillTag: 'TypeScript',
      duration: '10 hrs',
      level: 'Beginner',
      url: 'https://www.typescriptlang.org/docs/',
      completed: true,
    },
    {
      id: 'lr-2',
      title: 'Full-Stack Web Engineering & REST APIs',
      provider: 'Full Stack Open',
      category: 'Core Foundations',
      skillTag: 'Node.js',
      duration: '20 hrs',
      level: 'Beginner',
      url: 'https://fullstackopen.com/en/',
      completed: true,
    },
    {
      id: 'lr-3',
      title: 'React Rendering Patterns & State Architecture',
      provider: 'React Official Learn',
      category: 'Frameworks & Tooling',
      skillTag: 'React',
      duration: '12 hrs',
      level: 'Intermediate',
      url: 'https://react.dev/learn',
      completed: false,
    },
    {
      id: 'lr-4',
      title: 'Designing Data-Intensive Backend Systems',
      provider: 'MIT 6.824 Distributed Systems',
      category: 'Architecture & Systems',
      skillTag: 'System Design',
      duration: '24 hrs',
      level: 'Advanced',
      url: 'https://pdos.csail.mit.edu/6.824/',
      completed: false,
    },
    {
      id: 'lr-5',
      title: 'Structured Coding & Behavioral Storytelling',
      provider: 'Tech Interview Handbook',
      category: 'Interview & Craft',
      skillTag: 'Algorithms',
      duration: '16 hrs',
      level: 'Intermediate',
      url: 'https://www.techinterviewhandbook.org/',
      completed: false,
    },
  ];
}

export function buildProjectIdeasForCareer(targetCareer: string): ProjectIdea[] {
  const lower = targetCareer.toLowerCase();
  if (lower.includes('data') || lower.includes('ml') || lower.includes('ai')) {
    return [
      {
        id: 'pi-1',
        title: 'Academic Paper & Lecture Semantic Search Engine',
        description:
          'Index open-access PDFs with chunked embeddings and build a clean citation-backed Q&A interface.',
        technologies: ['Python', 'TypeScript', 'Vector Search', 'React'],
        difficulty: 'Intermediate',
        impactNote: 'Demonstrates applied retrieval engineering and clean evaluation metrics.',
      },
      {
        id: 'pi-2',
        title: 'Real-Time Campus Transit Demand Forecaster',
        description:
          'Train a time-series forecasting pipeline on historical transit logs and visualize peak-hour predictions.',
        technologies: ['Python', 'scikit-learn', 'SQL', 'FastAPI'],
        difficulty: 'Intermediate',
        impactNote: 'Shows end-to-end feature engineering and model deployment.',
      },
      {
        id: 'pi-3',
        title: 'Automated Dataset Drift & Quality Auditor',
        description:
          'CLI and web dashboard that detects schema shifts, missingness spikes, and distribution drift.',
        technologies: ['Python', 'Pandas', 'Docker', 'PostgreSQL'],
        difficulty: 'Advanced',
        impactNote: 'Stands out for ML engineering and data reliability internships.',
      },
    ];
  }

  return [
    {
      id: 'pi-1',
      title: 'Collaborative Study Room & Flashcard Scheduler',
      description:
        'Full-stack web app with spaced-repetition scheduling, shared study decks, and crisp analytics.',
      technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
      difficulty: 'Intermediate',
      impactNote: 'Proves relational data modeling and polished product execution.',
    },
    {
      id: 'pi-2',
      title: 'API Latency Monitor & Webhook Inspector',
      description:
        'Developer tool that captures incoming webhook payloads, replays requests, and charts p95 latency.',
      technologies: ['TypeScript', 'Express', 'WebSockets', 'Tailwind CSS'],
      difficulty: 'Intermediate',
      impactNote: 'Signals strong backend fundamentals and developer tooling craft.',
    },
    {
      id: 'pi-3',
      title: 'AI-Assisted Code Review & Accessibility Checker',
      description:
        'Analyze frontend snippets for WCAG contrast, keyboard navigation, and structural performance issues.',
      technologies: ['TypeScript', 'Node.js', 'Gemini API', 'React'],
      difficulty: 'Advanced',
      impactNote: 'Combines practical full-stack architecture with structured AI outputs.',
    },
  ];
}

export function buildRecommendationsForProfile(
  profile: StudentProfile,
  assessment: CareerAssessmentAnswers
): CareerRecommendation[] {
  const skillsSet = new Set(profile.skills.map((s) => s.toLowerCase()));
  const fieldsText = [...profile.preferredFields, ...profile.interests, profile.branch]
    .join(' ')
    .toLowerCase();

  const pool: CareerRecommendation[] = [
    {
      id: 'rec-fullstack-ai',
      title: 'Full-Stack & AI Systems Engineer',
      field: 'Software Engineering',
      matchRationale: `Strong alignment with ${profile.branch} and your preference for ${assessment.problemStyle.toLowerCase()}, turning ideas into end-to-end shipped products.`,
      requiredSkills: ['TypeScript', 'React', 'Node.js', 'SQL', 'System Design', 'Applied AI'],
      futureOutlook: 'High demand across product startups and cloud teams building AI-native web platforms.',
      salaryRange: '$95k - $135k (Entry US) / ₹12L - ₹24L (India)',
      nextRoles: ['Software Engineer Intern', 'Full-Stack Engineer', 'Product Engineer'],
      source: 'demo',
    },
    {
      id: 'rec-ml-data',
      title: 'Applied ML & Data Engineer',
      field: 'Artificial Intelligence & Data',
      matchRationale: `Fits your interest in ${assessment.impactGoal.toLowerCase()} using analytical modeling, experimentation, and scalable data pipelines.`,
      requiredSkills: ['Python', 'SQL', 'Machine Learning', 'Data Pipelines', 'Applied AI', 'Statistics'],
      futureOutlook: 'Rapid growth as organizations operationalize predictive analytics and LLM workflows.',
      salaryRange: '$100k - $140k (Entry US) / ₹14L - ₹26L (India)',
      nextRoles: ['Data Science Intern', 'ML Engineer I', 'Analytics Engineer'],
      source: 'demo',
    },
    {
      id: 'rec-product-eng',
      title: 'Technical Product Manager',
      field: 'Product & Strategy',
      matchRationale: `Matches your ${assessment.collaborationStyle.toLowerCase()} strength and curiosity about user outcomes alongside technical architecture.`,
      requiredSkills: ['User Research', 'Product Analytics', 'System Design', 'Roadmapping', 'SQL', 'Storytelling'],
      futureOutlook: 'Consistent demand for technical builders who bridge engineering execution and customer clarity.',
      salaryRange: '$90k - $130k (Entry US) / ₹12L - ₹22L (India)',
      nextRoles: ['APM Intern', 'Associate Product Manager', 'Product Analyst'],
      source: 'demo',
    },
    {
      id: 'rec-cloud-backend',
      title: 'Backend & Cloud Infrastructure Engineer',
      field: 'Cloud & Distributed Systems',
      matchRationale: `Ideal if you enjoy reliability, clean API contracts, and performance optimization under real-world scale.`,
      requiredSkills: ['Go / Node.js', 'PostgreSQL', 'Docker', 'System Design', 'Security', 'CI/CD'],
      futureOutlook: 'Foundational role across fintech, SaaS infrastructure, and enterprise platforms.',
      salaryRange: '$95k - $135k (Entry US) / ₹12L - ₹24L (India)',
      nextRoles: ['Backend Intern', 'Platform Engineer', 'Site Reliability Engineer'],
      source: 'demo',
    },
  ];

  // Score lightly so the top match feels tailored to profile
  return pool
    .sort((a, b) => {
      const scoreItem = (item: CareerRecommendation) => {
        let score = 0;
        for (const req of item.requiredSkills) {
          if (skillsSet.has(req.toLowerCase())) score += 2;
        }
        if (fieldsText.includes('ai') || fieldsText.includes('data')) {
          if (item.id === 'rec-ml-data' || item.id === 'rec-fullstack-ai') score += 3;
        }
        if (fieldsText.includes('product') || fieldsText.includes('design')) {
          if (item.id === 'rec-product-eng') score += 4;
        }
        if (fieldsText.includes('cloud') || fieldsText.includes('backend')) {
          if (item.id === 'rec-cloud-backend') score += 3;
        }
        return score;
      };
      return scoreItem(b) - scoreItem(a);
    })
    .slice(0, 3);
}

export function buildInterviewQuestions(targetCareer: string): InterviewQuestion[] {
  const lower = targetCareer.toLowerCase();
  if (lower.includes('data') || lower.includes('ml') || lower.includes('ai')) {
    return [
      {
        id: 'iq-1',
        question: 'How do you handle severe class imbalance when training a fraud or anomaly classifier?',
        category: 'Technical',
        guidance:
          'Discuss stratified splits, precision-recall AUC over accuracy, class weights, threshold tuning, and avoiding leakage when resampling.',
      },
      {
        id: 'iq-2',
        question: 'Design an evaluation pipeline for an LLM assistant before shipping prompt changes to students.',
        category: 'System Design',
        guidance:
          'Cover golden test datasets, rubric-based scoring, latency/cost budgets, hallucination checks, and regression gates in CI.',
      },
      {
        id: 'iq-3',
        question: 'Tell me about a time an experiment or model underperformed in testing. How did you diagnose it?',
        category: 'Behavioral',
        guidance:
          'Use STAR: baseline metric, error slicing by cohort, root cause (data leakage or feature drift), and measurable improvement.',
      },
    ];
  }

  return [
    {
      id: 'iq-1',
      question: 'Walk through how you would debug a slow API endpoint under concurrent student traffic.',
      category: 'Technical',
      guidance:
        'Cover p95 latency profiling, N+1 query inspection, database indexing, caching headers, and load-testing verification.',
    },
    {
      id: 'iq-2',
      question: 'Design a real-time notification and activity feed system for 100,000 active college users.',
      category: 'System Design',
      guidance:
        'Address fan-out patterns, database indexing, WebSocket/SSE delivery, idempotency keys, and graceful degradation.',
    },
    {
      id: 'iq-3',
      question: 'Describe a technical trade-off you made on a project under a tight hackathon or semester deadline.',
      category: 'Behavioral',
      guidance:
        'Highlight scope prioritization, why you chose simplicity over premature abstraction, and what you refactored afterward.',
    },
  ];
}

export const SAMPLE_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: 'opp-1',
    title: 'Global University AI Builders Hackathon',
    organizer: 'Open Student Collective',
    category: 'Hackathon',
    deadline: '2026-12-20',
    eligibility: 'Undergraduate & Graduate Students (Teams of 2-4)',
    description:
      '48-hour product engineering sprint focused on accessible education, climate tooling, and campus productivity.',
    url: 'https://devpost.com/hackathons',
    saved: true,
    verificationStatus: 'Sample Curated',
  },
  {
    id: 'opp-2',
    title: 'Winter Systems & Algorithms Invitational',
    organizer: 'Collegiate Programming Network',
    category: 'Competition',
    deadline: '2026-12-28',
    eligibility: '1st to 4th Year Engineering & CS Students',
    description:
      'Three-hour individual algorithmic contest covering graphs, dynamic programming, and concurrency puzzles.',
    url: 'https://codeforces.com/',
    saved: false,
    verificationStatus: 'Sample Curated',
  },
  {
    id: 'opp-3',
    title: 'Production TypeScript & API Security Workshop',
    organizer: 'Campus Engineering Guild',
    category: 'Workshop',
    deadline: '2026-12-15',
    eligibility: 'Open to All Majors (Basic JS/TS helpful)',
    description:
      'Hands-on session covering schema validation, session architecture, and avoiding common web vulnerabilities.',
    url: 'https://owasp.org/',
    saved: true,
    verificationStatus: 'Sample Curated',
  },
  {
    id: 'opp-4',
    title: 'Spring Open-Source Student Fellowship',
    organizer: 'Civic Tech Foundation',
    category: 'Fellowship',
    deadline: '2027-01-12',
    eligibility: 'Enrolled College Students (Remote, 10 hrs/week)',
    description:
      'Mentored 12-week open-source fellowship pairing students with maintainers on real infrastructure repositories.',
    url: 'https://summerofcode.withgoogle.com/',
    saved: false,
    verificationStatus: 'Sample Curated',
  },
  {
    id: 'opp-5',
    title: 'Breaking Into Applied AI Engineering Webinar',
    organizer: 'University Alumni Panel',
    category: 'Webinar',
    deadline: '2026-12-18',
    eligibility: 'All Students & Recent Graduates',
    description:
      'Live Q&A with early-career engineers covering portfolio projects, technical screens, and internship timelines.',
    url: 'https://www.meetup.com/',
    saved: false,
    verificationStatus: 'Sample Curated',
  },
];

export const SAMPLE_JOBS: JobListing[] = [
  {
    id: 'job-1',
    role: 'Software Engineering Intern (Full-Stack)',
    company: 'Northstar Cloud Systems',
    location: 'Remote / Hybrid',
    type: 'Internship',
    experienceLevel: 'Beginner',
    requiredSkills: ['TypeScript', 'React', 'Node.js', 'SQL'],
    stipendOrSalary: '$38/hr (Sample Range)',
    applyUrl: 'https://www.linkedin.com/jobs/',
    description:
      'Build customer-facing analytics dashboards and REST API integrations alongside a mentored platform squad.',
    status: 'Applied',
    verificationStatus: 'Sample Listing',
  },
  {
    id: 'job-2',
    role: 'Applied AI & Product Engineering Intern',
    company: 'Meridian Learning Labs',
    location: 'San Francisco / Remote',
    type: 'Internship',
    experienceLevel: 'Intermediate',
    requiredSkills: ['Python', 'TypeScript', 'Applied AI', 'React'],
    stipendOrSalary: '$42/hr (Sample Range)',
    applyUrl: 'https://www.linkedin.com/jobs/',
    description:
      'Prototype structured AI study workflows, run evaluation harnesses, and ship responsive student interfaces.',
    status: 'Saved',
    verificationStatus: 'Sample Listing',
  },
  {
    id: 'job-3',
    role: 'Backend & Data Platform Intern',
    company: 'Veridian FinTech',
    location: 'New York / Hybrid',
    type: 'Internship',
    experienceLevel: 'Intermediate',
    requiredSkills: ['Node.js', 'SQL', 'System Design', 'Algorithms'],
    stipendOrSalary: '$40/hr (Sample Range)',
    applyUrl: 'https://www.linkedin.com/jobs/',
    description:
      'Optimize ledger reconciliation pipelines, write integration tests, and monitor query performance.',
    status: 'Not Applied',
    verificationStatus: 'Sample Listing',
  },
  {
    id: 'job-4',
    role: 'Junior Solutions & Frontend Engineer',
    company: 'Latticework Commerce',
    location: 'Austin / Remote',
    type: 'Full-Time',
    experienceLevel: 'Advanced',
    requiredSkills: ['React', 'TypeScript', 'System Design', 'CSS'],
    stipendOrSalary: '$105k/yr (Sample Range)',
    applyUrl: 'https://www.linkedin.com/jobs/',
    description:
      'Own merchant onboarding workflows, design system accessibility, and checkout telemetry instrumentation.',
    status: 'Not Applied',
    verificationStatus: 'Sample Listing',
  },
];

export function createInitialEcosystemState(
  partialProfile?: Partial<StudentProfile>
): CareerEcosystemState {
  const targetCareer = partialProfile?.targetCareer || 'Full-Stack & AI Systems Engineer';
  const profile: StudentProfile = {
    name: partialProfile?.name || 'Ananya Sharma',
    email: partialProfile?.email || 'ananya.sharma@university.edu',
    college: partialProfile?.college || 'National Institute of Technology',
    degree: partialProfile?.degree || 'B.Tech',
    branch: partialProfile?.branch || 'Computer Science & Engineering',
    yearOfStudy: partialProfile?.yearOfStudy || '3rd Year',
    experienceLevel: partialProfile?.experienceLevel || 'Intermediate',
    interests: partialProfile?.interests || [
      'Full-Stack Web Apps',
      'Applied AI Systems',
      'Developer Tools',
    ],
    skills: partialProfile?.skills || ['TypeScript', 'React', 'Node.js', 'SQL', 'Python'],
    preferredFields: partialProfile?.preferredFields || [
      'Software Engineering',
      'Artificial Intelligence & Data',
    ],
    targetCareer,
    githubUrl: partialProfile?.githubUrl || 'https://github.com/ananya-builds',
    linkedinUrl: partialProfile?.linkedinUrl || 'https://linkedin.com/in/ananya-sharma',
    avatarUrl: partialProfile?.avatarUrl || DEFAULT_AVATAR_URL,
  };

  const assessment: CareerAssessmentAnswers = {
    problemStyle: 'Building end-to-end interactive software products',
    workFocus: 'Blending user experience with backend architecture',
    collaborationStyle: 'Small agile engineering teams with fast shipping cycles',
    impactGoal: 'Creating tools that give students and builders superpowers',
    learningPreference: 'Project-first learning backed by structured fundamentals',
    timelineGoal: 'Internship ready within 90 days',
  };

  const projects: StudentProject[] = [
    {
      id: 'proj-1',
      title: 'CampusPulse Microservices Planner',
      description:
        'Built an academic workload and team sprint scheduler with REST APIs, role-based views, and query optimization.',
      technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
      repoUrl: 'https://github.com/ananya-builds/campuspulse',
      liveUrl: '',
      status: 'Completed',
      category: 'Full-Stack Systems',
      imageUrl: PROJECT_SYSTEMS_IMAGE_URL,
    },
    {
      id: 'proj-2',
      title: 'SyllabusQA Semantic Study Index',
      description:
        'Indexed semester lecture notes for fast keyword + semantic lookup with source citation snippets.',
      technologies: ['Python', 'FastAPI', 'TypeScript'],
      repoUrl: 'https://github.com/ananya-builds/syllabus-qa',
      liveUrl: '',
      status: 'In Progress',
      category: 'Applied AI',
    },
  ];

  const recommendations = buildRecommendationsForProfile(profile, assessment);
  const roadmap = buildRoadmapForCareer(targetCareer);
  const learning = buildLearningForCareer(targetCareer);
  const projectIdeas = buildProjectIdeasForCareer(targetCareer);
  const interviewQuestions = buildInterviewQuestions(targetCareer);

  return {
    profile,
    assessment,
    recommendations,
    roadmap,
    learning,
    projects,
    projectIdeas,
    opportunities: SAMPLE_OPPORTUNITIES,
    identity: {
      headline: `${profile.degree} ${profile.branch} Student | Building ${targetCareer} Projects (${profile.skills.slice(0, 3).join(' · ')})`,
      summary: `${profile.yearOfStudy} ${profile.degree} student in ${profile.branch} at ${profile.college} focused on ${targetCareer}. Experienced in shipping full-stack applications with ${profile.skills.slice(0, 4).join(', ')} and eager to contribute to high-velocity engineering teams.`,
      achievements: [
        'Finalist at University Campus Systems Hackathon (Top 5 of 60 teams)',
        'Maintained 8.9/10 CGPA across Data Structures, OS, and Database Systems',
        'Mentored 25+ first-year students in weekly Git and TypeScript workshops',
      ],
      headlineSuggestions: [],
      lastGeneratedSource: 'demo',
    },
    jobs: SAMPLE_JOBS,
    interviewQuestions,
    chatHistory: [
      {
        id: 'msg-welcome',
        role: 'assistant',
        content: `Hi ${profile.name.split(' ')[0]}! I'm CareerOS AI, connected to your profile, roadmap, skills, projects, and internship tracker. Right now you're targeting **${targetCareer}**. Ask me what to prioritize this week, how to tailor your resume, or which project to ship next.`,
        timestamp: new Date().toISOString(),
        source: 'demo',
      },
    ],
  };
}

export function computeReadinessMetrics(state: CareerEcosystemState) {
  const roadmapTotal = state.roadmap.length || 1;
  const roadmapDone = state.roadmap.filter((t) => t.completed).length;
  const roadmapPct = Math.round((roadmapDone / roadmapTotal) * 100);

  const learningTotal = state.learning.length || 1;
  const learningDone = state.learning.filter((l) => l.completed).length;
  const learningPct = Math.round((learningDone / learningTotal) * 100);

  const completedProjects = state.projects.filter((p) => p.status === 'Completed').length;
  const projectScore = Math.min(100, completedProjects * 40 + state.projects.length * 10);

  const profileFields = [
    state.profile.name,
    state.profile.college,
    state.profile.targetCareer,
    state.profile.skills.length >= 3 ? 'ok' : '',
    state.profile.githubUrl,
    state.identity.summary,
  ];
  const profileScore = Math.round(
    (profileFields.filter(Boolean).length / profileFields.length) * 100
  );

  const overallReadiness = Math.round(
    roadmapPct * 0.35 + learningPct * 0.25 + projectScore * 0.25 + profileScore * 0.15
  );

  return {
    overallReadiness: Math.min(100, Math.max(0, overallReadiness)),
    roadmapPct,
    roadmapDone,
    roadmapTotal: state.roadmap.length,
    learningPct,
    learningDone,
    learningTotal: state.learning.length,
    completedProjects,
    totalProjects: state.projects.length,
    profileScore,
  };
}
