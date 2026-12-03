export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ModuleId =
  | 'dashboard'
  | 'discover'
  | 'roadmap'
  | 'learning'
  | 'projects'
  | 'opportunities'
  | 'identity'
  | 'jobs'
  | 'agent'
  | 'profile';

export interface StudentProfile {
  name: string;
  email: string;
  college: string;
  degree: string;
  branch: string;
  yearOfStudy: string;
  experienceLevel: ExperienceLevel;
  interests: string[];
  skills: string[];
  preferredFields: string[];
  targetCareer: string;
  githubUrl: string;
  linkedinUrl: string;
  avatarUrl: string;
}

export interface CareerAssessmentAnswers {
  problemStyle: string;
  workFocus: string;
  collaborationStyle: string;
  impactGoal: string;
  learningPreference: string;
  timelineGoal: string;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  field: string;
  matchRationale: string;
  requiredSkills: string[];
  futureOutlook: string;
  salaryRange: string;
  nextRoles: string[];
  source: 'gemini' | 'demo';
}

export interface RoadmapTask {
  id: string;
  title: string;
  description: string;
  level: ExperienceLevel;
  cadence: 'Weekly' | 'Monthly';
  timeframe: string;
  linkedSkill: string;
  completed: boolean;
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  category: 'Core Foundations' | 'Frameworks & Tooling' | 'Architecture & Systems' | 'Interview & Craft';
  skillTag: string;
  duration: string;
  level: ExperienceLevel;
  url: string;
  completed: boolean;
}

export interface StudentProject {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  repoUrl: string;
  liveUrl: string;
  status: 'Completed' | 'In Progress';
  category: string;
  imageUrl?: string;
}

export interface ProjectIdea {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  difficulty: ExperienceLevel;
  impactNote: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  category: 'Hackathon' | 'Competition' | 'Workshop' | 'Webinar' | 'Fellowship';
  deadline: string;
  eligibility: string;
  description: string;
  url: string;
  saved: boolean;
  verificationStatus: 'Sample Curated' | 'User Verified';
}

export interface ProfessionalIdentity {
  headline: string;
  summary: string;
  achievements: string[];
  headlineSuggestions: string[];
  lastGeneratedSource?: 'gemini' | 'demo';
}

export type ApplicationStatus = 'Not Applied' | 'Saved' | 'Applied' | 'Interviewing' | 'Offer';

export interface JobListing {
  id: string;
  role: string;
  company: string;
  location: string;
  type: 'Internship' | 'Full-Time' | 'Part-Time';
  experienceLevel: ExperienceLevel;
  requiredSkills: string[];
  stipendOrSalary: string;
  applyUrl: string;
  description: string;
  status: ApplicationStatus;
  verificationStatus: 'Sample Listing' | 'User Tracked';
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: 'Technical' | 'Behavioral' | 'System Design';
  guidance: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  source?: 'gemini' | 'demo';
}

export interface CareerEcosystemState {
  profile: StudentProfile;
  assessment: CareerAssessmentAnswers;
  recommendations: CareerRecommendation[];
  roadmap: RoadmapTask[];
  learning: LearningResource[];
  projects: StudentProject[];
  projectIdeas: ProjectIdea[];
  opportunities: OpportunityItem[];
  identity: ProfessionalIdentity;
  jobs: JobListing[];
  interviewQuestions: InterviewQuestion[];
  chatHistory: ChatMessage[];
}

export interface AuthSession {
  token: string;
  userId: string;
  isDemo: boolean;
}
