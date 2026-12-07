import { useEffect, useRef, useState } from 'react';
import { SendHorizonal, Sparkles, X } from 'lucide-react';
import Spinner from './Spinner';
import { askAssistant } from '../services/aiService';

const GREETING = {
  role: 'model',
  text: "Hi! I'm Nexus Assistant. Ask me to help plan tasks, prioritise work, or summarise your workspace.",
};

const QUICK_PROMPTS = [
  'What should I focus on today?',
  'Summarise my workload',
  'How can I reduce overdue tasks?',
];

/**
 * Floating AI assistant panel.
 * Renders a launcher button and an accessible, keyboard-friendly chat panel
 * backed by the server-side Gemini integration. Fully degrades when the AI
 * service is unconfigured (the server returns 503 and we surface the message).
 */
export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Keep the latest message in view.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, sending, open]);

  // Focus the input and wire Escape-to-close while the panel is open.
  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const send = async (text) => {
    const message = String(text ?? input).trim();
    if (!message || sending) return;

    setError('');
    setInput('');
    const nextMessages = [...messages, { role: 'user', text: message }];
    setMessages(nextMessages);
    setSending(true);
    try {
      const history = nextMessages
        .filter((m) => m.role !== 'error')
        .slice(-10)
        .map((m) => ({ role: m.role, text: m.text }));
      const res = await askAssistant(message, history);
      setMessages((prev) => [...prev, { role: 'model', text: res.data.reply }]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    send();
  };

  return (
    <>
      {/* Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-glass-lg transition hover:scale-105 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
      >
        {open ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
      </button>

      {/* Panel */}
      <div
        role="dialog"
        aria-label="AI assistant"
        aria-hidden={!open}
        className={`fixed bottom-20 right-5 z-40 flex w-[min(92vw,22rem)] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-white/60 bg-white/85 shadow-glass-lg backdrop-blur-2xl transition-all duration-300 dark:border-white/10 dark:bg-slate-900/80 ${
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-3 scale-95 opacity-0'
        }`}
      >
        <div className="flex items-center gap-2 border-b border-white/50 bg-gradient-to-r from-brand-600 to-violet-600 px-4 py-3 text-white dark:border-white/10">
          <Sparkles className="h-4 w-4" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-tight">Nexus Assistant</p>
            <p className="text-[11px] text-white/80">Powered by Google Gemini</p>
          </div>
        </div>

        <div ref={scrollRef} className="max-h-80 min-h-[12rem] space-y-3 overflow-y-auto px-4 py-3">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-brand-600 text-white'
                    : 'bg-white/80 text-slate-700 ring-1 ring-inset ring-slate-200/70 dark:bg-white/[0.06] dark:text-slate-200 dark:ring-white/10'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Spinner className="h-3.5 w-3.5" /> Thinking…
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          {messages.length <= 1 && !sending && (
            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => send(prompt)}
                  className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 transition hover:bg-brand-100 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300 dark:hover:bg-brand-500/20"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-white/50 p-3 dark:border-white/10">
          <input
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about your tasks…"
            aria-label="Message the AI assistant"
            disabled={sending}
            className="input flex-1 !py-2 text-sm"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message"
            className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 disabled:opacity-50"
          >
            {sending ? <Spinner className="h-4 w-4" /> : <SendHorizonal className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </>
  );
}
