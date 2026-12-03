import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import {
  buildInterviewQuestions,
  buildLearningForCareer,
  buildProjectIdeasForCareer,
  buildRecommendationsForProfile,
  buildRoadmapForCareer,
  computeReadinessMetrics,
  createInitialEcosystemState,
} from './src/data/careerTracks.ts';
import type {
  CareerAssessmentAnswers,
  CareerEcosystemState,
  CareerRecommendation,
  ExperienceLevel,
  ProjectIdea,
  RoadmapTask,
  StudentProfile,
} from './src/types/career.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'careeros.json');

interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  salt: string;
  isDemo: boolean;
  ecosystem: CareerEcosystemState;
  updatedAt: string;
}

interface StoreShape {
  users: Record<string, StoredUser>;
}

interface AuthedRequest extends Request {
  userId?: string;
}

const sessions = new Map<string, string>();

function ensureStore(): StoreShape {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreShape = { users: {} };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StoreShape;
    if (!parsed || typeof parsed.users !== 'object') {
      return { users: {} };
    }
    return parsed;
  } catch {
    return { users: {} };
  }
}

function saveStore(store: StoreShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = getConfiguredApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function issueToken(userId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, userId);
  return token;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const userId = sessions.get(token);
  if (!userId) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.userId = userId;
  next();
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'AI service request failed.';
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'AI service permission denied. Please check your API key in Settings > Secrets.',
    };
  }
  if (msg.includes('400') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 400,
      message: 'Invalid API key or request. Please check your API key in Settings > Secrets.',
    };
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'AI service quota reached. Please retry shortly or check your API key in Settings > Secrets.',
    };
  }
  return { status: 502, message: msg };
}

function normalizeStringArray(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((item): item is string => typeof item === 'string')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 30);
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(getConfiguredApiKey()),
    });
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const college = typeof body.college === 'string' ? body.college.trim() : 'State University';
    const degree = typeof body.degree === 'string' ? body.degree.trim() : 'B.Tech';
    const branch = typeof body.branch === 'string' ? body.branch.trim() : 'Computer Science';
    const yearOfStudy = typeof body.yearOfStudy === 'string' ? body.yearOfStudy.trim() : '3rd Year';
    const expRaw = typeof body.experienceLevel === 'string' ? body.experienceLevel : 'Intermediate';
    const experienceLevel: ExperienceLevel =
      expRaw === 'Beginner' || expRaw === 'Intermediate' || expRaw === 'Advanced'
        ? expRaw
        : 'Intermediate';

    const interests = normalizeStringArray(body.interests);
    const skills = normalizeStringArray(body.skills);
    const preferredFields = normalizeStringArray(body.preferredFields);
    const targetCareer =
      typeof body.targetCareer === 'string' && body.targetCareer.trim()
        ? body.targetCareer.trim()
        : preferredFields[0]?.includes('Data') || preferredFields[0]?.includes('AI')
          ? 'Applied ML & Data Engineer'
          : preferredFields[0]?.includes('Product')
            ? 'Technical Product Manager'
            : 'Full-Stack & AI Systems Engineer';

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!password || password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const store = ensureStore();
    const existing = Object.values(store.users).find((u) => u.email === email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const userId = `usr_${crypto.randomUUID()}`;
    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);

    const ecosystem = createInitialEcosystemState({
      name,
      email,
      college,
      degree,
      branch,
      yearOfStudy,
      experienceLevel,
      interests: interests.length ? interests : ['Web Development', 'Problem Solving'],
      skills: skills.length ? skills : ['Python', 'TypeScript'],
      preferredFields: preferredFields.length ? preferredFields : ['Software Engineering'],
      targetCareer,
      githubUrl: typeof body.githubUrl === 'string' ? body.githubUrl.trim() : '',
      linkedinUrl: typeof body.linkedinUrl === 'string' ? body.linkedinUrl.trim() : '',
    });

    store.users[userId] = {
      id: userId,
      email,
      passwordHash,
      salt,
      isDemo: false,
      ecosystem,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);

    const token = issueToken(userId);
    res.status(201).json({
      token,
      userId,
      isDemo: false,
      state: ecosystem,
      aiConfigured: Boolean(getConfiguredApiKey()),
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const store = ensureStore();
    const user = Object.values(store.users).find((u) => u.email === email && !u.isDemo);
    if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = issueToken(user.id);
    res.json({
      token,
      userId: user.id,
      isDemo: false,
      state: user.ecosystem,
      aiConfigured: Boolean(getConfiguredApiKey()),
    });
  });

  app.post('/api/auth/demo', (_req: Request, res: Response) => {
    const store = ensureStore();
    const demoId = 'usr_demo_student';
    if (!store.users[demoId]) {
      const salt = crypto.randomBytes(16).toString('hex');
      store.users[demoId] = {
        id: demoId,
        email: 'ananya.sharma@university.edu',
        passwordHash: hashPassword('demo-session-only', salt),
        salt,
        isDemo: true,
        ecosystem: createInitialEcosystemState(),
        updatedAt: new Date().toISOString(),
      };
      saveStore(store);
    }

    const token = issueToken(demoId);
    res.json({
      token,
      userId: demoId,
      isDemo: true,
      state: store.users[demoId].ecosystem,
      aiConfigured: Boolean(getConfiguredApiKey()),
    });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      sessions.delete(authHeader.slice('Bearer '.length).trim());
    }
    res.json({ ok: true });
  });

  app.get('/api/ecosystem', requireAuth, (req: AuthedRequest, res: Response) => {
    const store = ensureStore();
    const user = req.userId ? store.users[req.userId] : undefined;
    if (!user) {
      res.status(404).json({ error: 'Student workspace not found.' });
      return;
    }
    res.json({
      state: user.ecosystem,
      aiConfigured: Boolean(getConfiguredApiKey()),
    });
  });

  app.put('/api/ecosystem', requireAuth, (req: AuthedRequest, res: Response) => {
    const store = ensureStore();
    const user = req.userId ? store.users[req.userId] : undefined;
    if (!user) {
      res.status(404).json({ error: 'Student workspace not found.' });
      return;
    }
    const nextState = req.body as CareerEcosystemState | undefined;
    if (!nextState || typeof nextState !== 'object' || !nextState.profile) {
      res.status(400).json({ error: 'Invalid ecosystem state payload.' });
      return;
    }
    user.ecosystem = nextState;
    user.updatedAt = new Date().toISOString();
    saveStore(store);
    res.json({ ok: true, updatedAt: user.updatedAt });
  });

  // Module 1: AI Career Discovery
  app.post('/api/ai/discover', requireAuth, async (req: AuthedRequest, res: Response) => {
    const { profile, assessment } = req.body as {
      profile: StudentProfile;
      assessment: CareerAssessmentAnswers;
    };
    if (!profile || !assessment) {
      res.status(400).json({ error: 'Profile and assessment answers are required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      const recommendations = buildRecommendationsForProfile(profile, assessment);
      res.json({
        recommendations,
        source: 'demo',
        notice: 'Demo recommendations generated from your profile (live AI key not configured).',
      });
      return;
    }

    try {
      const prompt = `Analyze this college student's profile and assessment to recommend 3 ideal career tracks.
Student Profile:
- Degree & Branch: ${profile.degree} in ${profile.branch} (${profile.yearOfStudy})
- Experience Level: ${profile.experienceLevel}
- Current Skills: ${profile.skills.join(', ')}
- Interests: ${profile.interests.join(', ')}
- Preferred Fields: ${profile.preferredFields.join(', ')}

Career Assessment:
- Problem solving preference: ${assessment.problemStyle}
- Work focus: ${assessment.workFocus}
- Collaboration style: ${assessment.collaborationStyle}
- Impact goal: ${assessment.impactGoal}
- Learning preference: ${assessment.learningPreference}
- Timeline: ${assessment.timelineGoal}

Provide 3 distinct, realistic career tracks tailored to this student, with required skills, personalized match rationale, 5-year career outlook, realistic entry salary range, and immediate next role titles.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are CareerOS Discovery Engine. Return concise, practical, encouraging, and accurate career recommendations for college students.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                field: { type: Type.STRING },
                matchRationale: { type: Type.STRING },
                requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                futureOutlook: { type: Type.STRING },
                salaryRange: { type: Type.STRING },
                nextRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'id',
                'title',
                'field',
                'matchRationale',
                'requiredSkills',
                'futureOutlook',
                'salaryRange',
                'nextRoles',
              ],
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '[]').trim()) as Array<
        Omit<CareerRecommendation, 'source'>
      >;
      const recommendations: CareerRecommendation[] = parsed.slice(0, 3).map((item, idx) => ({
        ...item,
        id: item.id || `gem-rec-${idx + 1}`,
        source: 'gemini',
      }));

      res.json({ recommendations, source: 'gemini' });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 2: AI Personalized Roadmap Generator
  app.post('/api/ai/roadmap', requireAuth, async (req: AuthedRequest, res: Response) => {
    const { profile, targetCareer } = req.body as {
      profile: StudentProfile;
      targetCareer: string;
    };
    if (!profile || !targetCareer) {
      res.status(400).json({ error: 'Profile and targetCareer are required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        roadmap: buildRoadmapForCareer(targetCareer),
        source: 'demo',
        notice: 'Demo roadmap template loaded (live AI key not configured).',
      });
      return;
    }

    try {
      const prompt = `Create a 6-step personalized career roadmap for a ${profile.yearOfStudy} ${profile.degree} (${profile.branch}) student targeting "${targetCareer}".
Current skills: ${profile.skills.join(', ')}. Experience level: ${profile.experienceLevel}.
Include exactly 2 Beginner tasks, 2 Intermediate tasks, and 2 Advanced tasks, mixing Weekly and Monthly cadences.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are CareerOS Roadmap Architect. Return actionable milestones suited for a college student schedule.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                level: { type: Type.STRING },
                cadence: { type: Type.STRING },
                timeframe: { type: Type.STRING },
                linkedSkill: { type: Type.STRING },
              },
              required: [
                'id',
                'title',
                'description',
                'level',
                'cadence',
                'timeframe',
                'linkedSkill',
              ],
            },
          },
        },
      });

      const raw = JSON.parse((response.text ?? '[]').trim()) as Array<Record<string, string>>;
      const roadmap: RoadmapTask[] = raw.slice(0, 8).map((item, idx) => ({
        id: item.id || `rm-ai-${idx + 1}`,
        title: item.title || 'Career Milestone',
        description: item.description || '',
        level:
          item.level === 'Beginner' || item.level === 'Intermediate' || item.level === 'Advanced'
            ? item.level
            : idx < 2
              ? 'Beginner'
              : idx < 4
                ? 'Intermediate'
                : 'Advanced',
        cadence: item.cadence === 'Weekly' || item.cadence === 'Monthly' ? item.cadence : 'Weekly',
        timeframe: item.timeframe || `Week ${idx + 1}`,
        linkedSkill: item.linkedSkill || targetCareer,
        completed: false,
      }));

      res.json({ roadmap, source: 'gemini' });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 4: AI Project Idea Generator
  app.post('/api/ai/projects', requireAuth, async (req: AuthedRequest, res: Response) => {
    const { profile } = req.body as { profile: StudentProfile };
    if (!profile) {
      res.status(400).json({ error: 'Profile is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        ideas: buildProjectIdeasForCareer(profile.targetCareer),
        source: 'demo',
        notice: 'Demo project ideas generated (live AI key not configured).',
      });
      return;
    }

    try {
      const prompt = `Suggest 3 distinctive portfolio project ideas for a college student targeting "${profile.targetCareer}".
Skills: ${profile.skills.join(', ')}. Interests: ${profile.interests.join(', ')}. Experience: ${profile.experienceLevel}.
Make them practical to build in 1-3 weeks and impressive to hiring managers.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                difficulty: { type: Type.STRING },
                impactNote: { type: Type.STRING },
              },
              required: ['id', 'title', 'description', 'technologies', 'difficulty', 'impactNote'],
            },
          },
        },
      });

      const raw = JSON.parse((response.text ?? '[]').trim()) as Array<
        Omit<ProjectIdea, 'difficulty'> & { difficulty: string }
      >;
      const ideas: ProjectIdea[] = raw.slice(0, 3).map((item, idx) => ({
        ...item,
        id: item.id || `pi-ai-${idx + 1}`,
        difficulty:
          item.difficulty === 'Beginner' ||
          item.difficulty === 'Intermediate' ||
          item.difficulty === 'Advanced'
            ? item.difficulty
            : 'Intermediate',
      }));
      res.json({ ideas, source: 'gemini' });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 6: AI Professional Identity (Headlines + Summary)
  app.post('/api/ai/identity', requireAuth, async (req: AuthedRequest, res: Response) => {
    const { profile, projects, achievements } = req.body as {
      profile: StudentProfile;
      projects: Array<{ title: string; technologies: string[] }>;
      achievements: string[];
    };
    if (!profile) {
      res.status(400).json({ error: 'Profile is required.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        headlines: [
          `${profile.degree} ${profile.branch} Student | Aspiring ${profile.targetCareer} | ${profile.skills.slice(0, 3).join(' · ')}`,
          `Building ${profile.targetCareer} Products | ${profile.yearOfStudy} @ ${profile.college}`,
          `${profile.targetCareer} Track | ${projects.length} Shipped Projects · ${profile.skills.slice(0, 3).join(', ')}`,
        ],
        summary: `${profile.yearOfStudy} ${profile.degree} (${profile.branch}) student at ${profile.college} pursuing ${profile.targetCareer} opportunities. Hands-on experience building ${projects.map((p) => p.title).join(' and ') || 'applied software projects'} using ${profile.skills.slice(0, 5).join(', ')}.`,
        source: 'demo',
        notice: 'Demo LinkedIn headlines & summary generated (live AI key not configured).',
      });
      return;
    }

    try {
      const prompt = `Generate 3 crisp LinkedIn headlines (under 140 chars each) and 1 concise 3-sentence professional resume summary for:
Name: ${profile.name}
Education: ${profile.yearOfStudy} ${profile.degree} in ${profile.branch} at ${profile.college}
Target Career: ${profile.targetCareer}
Skills: ${profile.skills.join(', ')}
Projects: ${projects.map((p) => `${p.title} (${p.technologies.join(', ')})`).join('; ')}
Achievements: ${achievements.join('; ')}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an executive technical career coach. Avoid generic fluff and buzzwords; emphasize concrete skills, shipped projects, and role clarity.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headlines: { type: Type.ARRAY, items: { type: Type.STRING } },
              summary: { type: Type.STRING },
            },
            required: ['headlines', 'summary'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        headlines?: string[];
        summary?: string;
      };
      res.json({
        headlines: parsed.headlines?.slice(0, 3) ?? [],
        summary: parsed.summary ?? '',
        source: 'gemini',
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 7: AI Interview Prep & Resume Suggestions
  app.post('/api/ai/interview', requireAuth, async (req: AuthedRequest, res: Response) => {
    const { profile, targetRole, answerAttempt, questionText } = req.body as {
      profile: StudentProfile;
      targetRole?: string;
      answerAttempt?: string;
      questionText?: string;
    };
    if (!profile) {
      res.status(400).json({ error: 'Profile is required.' });
      return;
    }

    const ai = getGeminiClient();
    const roleName = targetRole || profile.targetCareer;

    if (!ai) {
      if (answerAttempt && questionText) {
        res.json({
          feedback: `Demo Feedback (live AI key not configured): Good start addressing "${questionText}". To elevate your answer for ${roleName}, anchor your opening with a concrete metric or constraint, name the exact tools you used (${profile.skills.slice(0, 3).join(', ')}), and conclude with what you measured afterward.`,
          source: 'demo',
        });
        return;
      }
      res.json({
        questions: buildInterviewQuestions(roleName),
        source: 'demo',
        notice: 'Demo interview question set loaded (live AI key not configured).',
      });
      return;
    }

    try {
      if (answerAttempt && questionText) {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Evaluate this college student's mock interview answer for the role "${roleName}".
Question: ${questionText}
Student Answer: ${answerAttempt}
Student Background: ${profile.yearOfStudy} ${profile.degree} (${profile.branch}), skills: ${profile.skills.join(', ')}.
Give 3 concise points: Strengths, Missing Technical Depth, and a Sharper Sample Phrasing.`,
        });
        res.json({ feedback: response.text ?? '', source: 'gemini' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate 3 tailored interview questions (1 Technical, 1 System Design, 1 Behavioral) for a ${profile.experienceLevel} student applying for "${roleName}". Skills: ${profile.skills.join(', ')}.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                question: { type: Type.STRING },
                category: { type: Type.STRING },
                guidance: { type: Type.STRING },
              },
              required: ['id', 'question', 'category', 'guidance'],
            },
          },
        },
      });
      const questions = JSON.parse((response.text ?? '[]').trim());
      res.json({ questions, source: 'gemini' });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 8: CareerOS AI Central Agent
  app.post('/api/ai/chat', requireAuth, async (req: AuthedRequest, res: Response) => {
    const { message, ecosystem, history } = req.body as {
      message: string;
      ecosystem: CareerEcosystemState;
      history?: Array<{ role: 'user' | 'assistant'; content: string }>;
    };

    if (!message || !message.trim() || !ecosystem) {
      res.status(400).json({ error: 'Message and ecosystem context are required.' });
      return;
    }

    const metrics = computeReadinessMetrics(ecosystem);
    const pendingRoadmap = ecosystem.roadmap
      .filter((t) => !t.completed)
      .slice(0, 3)
      .map((t) => `${t.title} (${t.level}, ${t.timeframe})`);
    const pendingCourses = ecosystem.learning
      .filter((l) => !l.completed)
      .slice(0, 3)
      .map((l) => `${l.title} [${l.skillTag}]`);
    const trackedJobs = ecosystem.jobs
      .filter((j) => j.status !== 'Not Applied')
      .map((j) => `${j.role} at ${j.company} (${j.status})`);
    const savedOpps = ecosystem.opportunities
      .filter((o) => o.saved)
      .map((o) => `${o.title} (deadline ${o.deadline})`);

    const ai = getGeminiClient();
    if (!ai) {
      const firstName = ecosystem.profile.name.split(' ')[0];
      const nextTask = pendingRoadmap[0] || 'Review your advanced roadmap milestones';
      const nextCourse = pendingCourses[0] || 'Keep practicing system design & DSA';
      const reply = `[Demo Mode — live AI key not configured]

Hi ${firstName}, looking across your CareerOS ecosystem for **${ecosystem.profile.targetCareer}** (current readiness: **${metrics.overallReadiness}%**):

1. **Roadmap Next Step**: Prioritize **${nextTask}** (${metrics.roadmapDone}/${metrics.roadmapTotal} milestones completed).
2. **Skill & Learning Focus**: Complete **${nextCourse}** to strengthen your resume alignment alongside your existing skills (${ecosystem.profile.skills.slice(0, 5).join(', ')}).
3. **Portfolio & Opportunities**: You currently have **${ecosystem.projects.length} projects** (${metrics.completedProjects} completed) and **${savedOpps.length} saved opportunities**. Consider showcasing metrics on "${ecosystem.projects[0]?.title || 'your latest build'}" inside Module 6 (Professional Identity) before applying to your tracked roles (${trackedJobs.join(', ') || 'none tracked yet'}).

Ask me about interview prep, resume bullets, or which project to build next!`;

      res.json({ reply, source: 'demo' });
      return;
    }

    try {
      const systemInstruction = `You are CareerOS AI, the central career advisor inside CareerOS — an 8-module Career Operating System for college students.
You MUST personalize every response to this student's live workspace data across all modules and connect recommendations back to specific modules (Discover, Roadmap, Learn & Upskill, Build & Showcase, Opportunities, Professional Identity, Internships & Jobs):

STUDENT PROFILE:
- Name: ${ecosystem.profile.name}
- Education: ${ecosystem.profile.yearOfStudy} ${ecosystem.profile.degree} in ${ecosystem.profile.branch} at ${ecosystem.profile.college}
- Experience Level: ${ecosystem.profile.experienceLevel}
- Target Career: ${ecosystem.profile.targetCareer}
- Current Skills: ${ecosystem.profile.skills.join(', ')}
- Interests: ${ecosystem.profile.interests.join(', ')}
- Overall Readiness: ${metrics.overallReadiness}% (Roadmap ${metrics.roadmapDone}/${metrics.roadmapTotal}, Learning ${metrics.learningDone}/${metrics.learningTotal}, Completed Projects ${metrics.completedProjects})

NEXT ROADMAP TASKS: ${pendingRoadmap.join(' | ') || 'All current tasks completed!'}
PENDING LEARNING RESOURCES: ${pendingCourses.join(' | ') || 'All current courses completed!'}
PORTFOLIO PROJECTS: ${ecosystem.projects.map((p) => `${p.title} [${p.status}: ${p.technologies.join(', ')}]`).join(' | ') || 'None yet'}
SAVED OPPORTUNITIES: ${savedOpps.join(' | ') || 'None saved yet'}
TRACKED INTERNSHIPS/JOBS: ${trackedJobs.join(' | ') || 'None tracked yet'}

Keep answers concise, structured with clear bullet points, encouraging, and directly actionable.`;

      const recentHistoryText = (history || [])
        .slice(-6)
        .map((m) => `${m.role === 'user' ? 'Student' : 'CareerOS AI'}: ${m.content}`)
        .join('\n');

      const fullPrompt = recentHistoryText
        ? `Recent conversation:\n${recentHistoryText}\n\nStudent's new message: ${message}`
        : message;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: fullPrompt,
        config: { systemInstruction },
      });

      res.json({
        reply: response.text ?? 'I could not generate a response right now. Please try again.',
        source: 'gemini',
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Sync helper endpoints for regenerating module defaults cleanly
  app.post('/api/ecosystem/sync-career', requireAuth, (req: AuthedRequest, res: Response) => {
    const { targetCareer } = req.body as { targetCareer: string };
    if (!targetCareer || !targetCareer.trim()) {
      res.status(400).json({ error: 'targetCareer is required.' });
      return;
    }
    res.json({
      roadmap: buildRoadmapForCareer(targetCareer),
      learning: buildLearningForCareer(targetCareer),
      projectIdeas: buildProjectIdeasForCareer(targetCareer),
      interviewQuestions: buildInterviewQuestions(targetCareer),
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://localhost:${port}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
