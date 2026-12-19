import { useState } from 'react';
import { Bot, Maximize2, Minimize2, Send, Sparkles, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { services } from '@/services';
import type { AIChatMessage } from '@/services/contracts';
import type { UserRole } from '@/types/domain';
import { cn } from '@/utils/cn';

const ROLE_PROMPTS: Record<UserRole, string[]> = {
  ADMIN: [
    'Summarize platform activity',
    'Highlight pending verifications & duplicate reviews',
    'Identify operational bottlenecks',
  ],
  PARTNER: [
    'Explain our contribution utilization',
    'Check expiring resource offers',
    'Which aid categories need urgent support?',
  ],
  COORDINATOR: [
    'Summarize critical aid needs',
    'Explain top supply-demand gaps',
    'Highlight pending delivery verifications',
  ],
  VOLUNTEER: [
    'Summarize my assigned tasks',
    'Explain delivery proof requirements',
    'What should I check at pickup?',
  ],
};

function renderMarkdownLines(text: string) {
  return text.split('\n').map((line, i) => {
    if (line.startsWith('### ')) {
      return (
        <h4 key={i} className="mt-1 mb-1 font-display text-sm font-semibold text-foreground">
          {line.replace('### ', '')}
        </h4>
      );
    }
    const formatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    return (
      <p
        key={i}
        className="text-xs leading-relaxed text-foreground/90"
        dangerouslySetInnerHTML={{ __html: formatted }}
      />
    );
  });
}

export function AIChatPanel() {
  const session = useAuthStore((s) => s.session);
  const {
    aiAssistantOpen,
    aiAssistantExpanded,
    setAiAssistantOpen,
    toggleAiAssistantExpanded,
  } = useUIStore();

  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!session) return null;
  const role = session.role;
  const prompts = ROLE_PROMPTS[role];

  const handleSend = async (textToSend?: string) => {
    const prompt = (textToSend ?? input).trim();
    if (!prompt || loading) return;

    const userMsg: AIChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const reply = await services.aiAssistant.sendMessage(prompt, role, messages);
      setMessages((prev) => [...prev, reply]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'AI Assistant service is currently unavailable.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!aiAssistantOpen) {
    return (
      <div className="fixed bottom-5 right-5 z-40">
        <Button
          onClick={() => setAiAssistantOpen(true)}
          variant="default"
          className="h-12 rounded-full px-4 shadow-elevated"
          aria-label="Open LYRA AI Assistant"
        >
          <Sparkles className="h-4 w-4 text-teal-300" />
          <span className="hidden sm:inline">LYRA Assistant</span>
        </Button>
      </div>
    );
  }

  return (
    <aside
      aria-label="LYRA AI Assistant"
      className={cn(
        'fixed bottom-4 right-4 z-40 flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-elevated transition-all',
        aiAssistantExpanded
          ? 'h-[580px] w-[calc(100vw-2rem)] sm:w-[480px]'
          : 'h-[470px] w-[calc(100vw-2rem)] sm:w-[370px]'
      )}
    >
      <div className="flex items-center justify-between border-b border-border bg-lyra-navy px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-teal-300" aria-hidden="true" />
          <div>
            <p className="font-display text-sm font-semibold">LYRA AI Assistant</p>
            <p className="text-[11px] text-slate-300">
              {services.isMockMode ? 'Mock Advisory Mode' : 'Live Assistant'} • {role}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-200 hover:bg-white/10 hover:text-white"
            onClick={() => setMessages([])}
            aria-label="Clear conversation"
            title="Clear conversation"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-200 hover:bg-white/10 hover:text-white"
            onClick={toggleAiAssistantExpanded}
            aria-label={aiAssistantExpanded ? 'Collapse panel' : 'Expand panel'}
          >
            {aiAssistantExpanded ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-slate-200 hover:bg-white/10 hover:text-white"
            onClick={() => setAiAssistantOpen(false)}
            aria-label="Close assistant"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="border-b border-border bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
        Advisory support only. Allocations, verifications, and role privileges require human
        authorization.
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Ask role-specific operational questions or pick a suggested prompt:
            </p>
            <div className="flex flex-col gap-2">
              {prompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleSend(p)}
                  className="rounded-xl border border-border bg-muted/40 px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:border-lyra-teal hover:bg-muted"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={cn(
                'flex flex-col gap-1 rounded-2xl px-3.5 py-2.5',
                m.role === 'user'
                  ? 'ml-8 bg-lyra-navy text-white'
                  : 'mr-4 border border-border bg-muted/50 text-foreground'
              )}
            >
              {m.role === 'assistant' && m.isMockResponse && (
                <Badge variant="teal" className="w-fit text-[10px]">
                  Demo Advisory
                </Badge>
              )}
              {m.role === 'user' ? (
                <p className="text-xs">{m.content}</p>
              ) : (
                <div className="space-y-1">{renderMarkdownLines(m.content)}</div>
              )}
            </div>
          ))
        )}
        {loading && (
          <div className="mr-8 rounded-2xl border border-border bg-muted/50 px-3.5 py-2.5 text-xs text-muted-foreground">
            Analyzing current coordination state...
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 border-t border-border p-3"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask LYRA Assistant..."
          aria-label="Message LYRA AI Assistant"
          className="h-9 text-xs"
        />
        <Button type="submit" size="icon" variant="teal" className="h-9 w-9 shrink-0" disabled={loading}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </aside>
  );
}
