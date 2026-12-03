import type {
  CareerAssessmentAnswers,
  CareerEcosystemState,
  CareerRecommendation,
  InterviewQuestion,
  LearningResource,
  ProjectIdea,
  RoadmapTask,
  StudentProfile,
} from '../types/career';

export interface AuthResponse {
  token: string;
  userId: string;
  isDemo: boolean;
  state: CareerEcosystemState;
  aiConfigured: boolean;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new ApiError(
      typeof data.error === 'string' ? data.error : `Request failed (${res.status})`,
      res.status
    );
  }
  return data as T;
}

export async function checkHealth(): Promise<{ ok: boolean; aiConfigured: boolean }> {
  return requestJson('/api/health');
}

export async function registerStudent(payload: {
  name: string;
  email: string;
  password: string;
  college: string;
  degree: string;
  branch: string;
  yearOfStudy: string;
  experienceLevel: string;
  interests: string[];
  skills: string[];
  preferredFields: string[];
}): Promise<AuthResponse> {
  return requestJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginStudent(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginDemoStudent(): Promise<AuthResponse> {
  return requestJson('/api/auth/demo', { method: 'POST' });
}

export async function logoutStudent(token: string): Promise<void> {
  await requestJson('/api/auth/logout', { method: 'POST' }, token);
}

export async function saveEcosystemState(
  token: string,
  state: CareerEcosystemState
): Promise<{ ok: boolean; updatedAt: string }> {
  return requestJson(
    '/api/ecosystem',
    {
      method: 'PUT',
      body: JSON.stringify(state),
    },
    token
  );
}

export async function syncCareerDefaults(
  token: string,
  targetCareer: string
): Promise<{
  roadmap: RoadmapTask[];
  learning: LearningResource[];
  projectIdeas: ProjectIdea[];
  interviewQuestions: InterviewQuestion[];
}> {
  return requestJson(
    '/api/ecosystem/sync-career',
    {
      method: 'POST',
      body: JSON.stringify({ targetCareer }),
    },
    token
  );
}

export async function runDiscoverAi(
  token: string,
  profile: StudentProfile,
  assessment: CareerAssessmentAnswers
): Promise<{
  recommendations: CareerRecommendation[];
  source: 'gemini' | 'demo';
  notice?: string;
}> {
  return requestJson(
    '/api/ai/discover',
    {
      method: 'POST',
      body: JSON.stringify({ profile, assessment }),
    },
    token
  );
}

export async function generateRoadmapAi(
  token: string,
  profile: StudentProfile,
  targetCareer: string
): Promise<{
  roadmap: RoadmapTask[];
  source: 'gemini' | 'demo';
  notice?: string;
}> {
  return requestJson(
    '/api/ai/roadmap',
    {
      method: 'POST',
      body: JSON.stringify({ profile, targetCareer }),
    },
    token
  );
}

export async function generateProjectIdeasAi(
  token: string,
  profile: StudentProfile
): Promise<{
  ideas: ProjectIdea[];
  source: 'gemini' | 'demo';
  notice?: string;
}> {
  return requestJson(
    '/api/ai/projects',
    {
      method: 'POST',
      body: JSON.stringify({ profile }),
    },
    token
  );
}

export async function generateIdentityAi(
  token: string,
  profile: StudentProfile,
  projects: Array<{ title: string; technologies: string[] }>,
  achievements: string[]
): Promise<{
  headlines: string[];
  summary: string;
  source: 'gemini' | 'demo';
  notice?: string;
}> {
  return requestJson(
    '/api/ai/identity',
    {
      method: 'POST',
      body: JSON.stringify({ profile, projects, achievements }),
    },
    token
  );
}

export async function runInterviewAi(
  token: string,
  payload: {
    profile: StudentProfile;
    targetRole?: string;
    answerAttempt?: string;
    questionText?: string;
  }
): Promise<{
  questions?: InterviewQuestion[];
  feedback?: string;
  source: 'gemini' | 'demo';
  notice?: string;
}> {
  return requestJson(
    '/api/ai/interview',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function sendChatMessageAi(
  token: string,
  message: string,
  ecosystem: CareerEcosystemState,
  history: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<{
  reply: string;
  source: 'gemini' | 'demo';
}> {
  return requestJson(
    '/api/ai/chat',
    {
      method: 'POST',
      body: JSON.stringify({ message, ecosystem, history }),
    },
    token
  );
}
