import React, { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, Sparkles } from 'lucide-react';
import { computeReadinessMetrics } from '../../data/careerTracks';
import { sendChatMessageAi } from '../../lib/api';
import type { CareerEcosystemState, ChatMessage } from '../../types/career';

interface AgentModuleProps {
  token: string;
  aiConfigured: boolean;
  state: CareerEcosystemState;
  pendingPrompt?: string | null;
  onClearPendingPrompt?: () => void;
  onUpdateChatHistory: (messages: ChatMessage[]) => void;
}

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? 'mt-1.5' : ''}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={partIdx} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={partIdx}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

export const AgentModule: React.FC<AgentModuleProps> = ({
  token,
  aiConfigured,
  state,
  pendingPrompt,
  onClearPendingPrompt,
  onUpdateChatHistory,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const metrics = computeReadinessMetrics(state);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setError('');
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    const nextWithUser = [...state.chatHistory, userMsg];
    onUpdateChatHistory(nextWithUser);
    setInput('');
    setLoading(true);

    try {
      const res = await sendChatMessageAi(
        token,
        trimmed,
        state,
        state.chatHistory.slice(-6).map((m) => ({ role: m.role, content: m.content }))
      );
      const aiMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: new Date().toISOString(),
        source: res.source,
      };
      onUpdateChatHistory([...nextWithUser, aiMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach CareerOS AI.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.trim()) {
      const prompt = pendingPrompt;
      onClearPendingPrompt?.();
      void sendMessage(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chatHistory.length, loading]);

  const starterPrompts = [
    `What should I focus on this week for ${state.profile.targetCareer}?`,
    'Which skill gaps are holding back my internship applications?',
    'Suggest a weekend project based on my current stack',
    'How can I sharpen my Module 6 resume summary and project bullets?',
    'Give me 2 practice interview questions for my target career',
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-violet-700 mb-1">
            Module 08 · Central Intelligence
          </div>
          <h1 className="text-2xl font-bold text-[#0B132B]">CareerOS AI Agent</h1>
          <p className="text-sm text-slate-600 mt-1">
            Personalized guidance grounded in your profile, skills, roadmap, projects, events, and
            applications.
          </p>
        </div>

        <div className="text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 shrink-0">
          Engine:{' '}
          <span className="font-semibold text-violet-700">
            {aiConfigured ? 'CareerOS AI Connected' : 'Demo Mode'}
          </span>
        </div>
      </div>

      {/* Live Connected Context Strip */}
      <div className="bg-[#0B132B] text-white rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <div className="text-slate-400">Target Career</div>
          <div className="font-semibold text-white truncate mt-0.5">
            {state.profile.targetCareer}
          </div>
        </div>
        <div>
          <div className="text-slate-400">Readiness</div>
          <div className="font-mono tabular-nums font-semibold text-blue-300 mt-0.5">
            {metrics.overallReadiness}% ({metrics.roadmapDone}/{metrics.roadmapTotal} milestones)
          </div>
        </div>
        <div>
          <div className="text-slate-400">Skills &amp; Projects</div>
          <div className="font-mono tabular-nums font-semibold text-white mt-0.5">
            {state.profile.skills.length} skills · {state.projects.length} projects
          </div>
        </div>
        <div>
          <div className="text-slate-400">Active Pipeline</div>
          <div className="font-mono tabular-nums font-semibold text-white mt-0.5">
            {state.jobs.filter((j) => j.status !== 'Not Applied').length} roles ·{' '}
            {state.opportunities.filter((o) => o.saved).length} events
          </div>
        </div>
      </div>

      {/* Chat Container */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col h-[540px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {state.chatHistory.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  {!isUser && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-700 mb-1.5">
                      <Bot className="w-3.5 h-3.5" />
                      <span>
                        CareerOS AI ·{' '}
                        {msg.source === 'gemini' ? 'Live AI' : 'Demo Mode'}
                      </span>
                    </div>
                  )}
                  <div>{renderFormattedText(msg.content)}</div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-600 inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-violet-700" />
                <span>CareerOS AI is reviewing your ecosystem...</span>
              </div>
            </div>
          )}

          {error && (
            <div role="alert" className="px-4 py-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Suggested Prompts */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center gap-2 overflow-x-auto">
          <Sparkles className="w-3.5 h-3.5 text-violet-700 shrink-0" />
          {starterPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void sendMessage(prompt)}
              disabled={loading}
              className="px-3 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-violet-300 hover:text-violet-800 rounded-md whitespace-nowrap shrink-0 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-4 border-t border-slate-200 bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask CareerOS AI about skills, roadmap next steps, resume feedback, or interview prep..."
            className="flex-1 px-4 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-600"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
