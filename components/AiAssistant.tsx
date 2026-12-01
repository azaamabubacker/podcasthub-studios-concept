'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Send, Sparkles, X } from 'lucide-react';
import { getReply, SUGGESTIONS, type Reply } from '@/lib/assistant';
import { LOCATIONS, STUDIOS } from '@/lib/studios';
import { track } from '@/lib/analytics';
import type { AssistantResponse } from '@/app/api/assistant/route';

type Message = { id: number; role: 'user' | 'assistant' } & Reply;

const WELCOME: Message = {
  id: 0,
  role: 'assistant',
  text: "Hi, I'm the PodcastHub assistant ✨ I can help you pick a set, check prices or find a studio. What are you recording?",
};

export default function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const nextId = useRef(1);                       // REF: a counter that shouldn't re-render
  const endRef = useRef<HTMLDivElement>(null);    // REF: to scroll to the newest message
  const [source, setSource] = useState<'llm' | 'rules'>('rules'); // shown in the header

  // Auto-scroll to the newest message
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Close with Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const ask = async (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || isTyping) return;

    // Last few turns give the AI context ("and for 4 people?")
    const history = messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, { id: nextId.current++, role: 'user', text: trimmed }]);
    setInput('');
    setIsTyping(true);
    track('assistant_question');

    let reply: Reply;
    try {
      // Wait for the server AND at least 500ms, so the typing dots don't just flash
      const [response] = await Promise.all([
        fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: trimmed, history }),
        }),
        new Promise((resolve) => setTimeout(resolve, 500)),
      ]);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = (await response.json()) as AssistantResponse;
      setSource(data.source);
      reply = {
        text: data.text,
        studios: data.studioIds?.map((id) => STUDIOS.find((s) => s.id === id)).filter((s) => s !== undefined),
        link: data.link,
      };
    } catch {
      reply = getReply(trimmed); // offline or server error: answer locally
    }

    setMessages((prev) => [...prev, { id: nextId.current++, role: 'assistant', ...reply }]);
    setIsTyping(false);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void ask(input);
  };

  return (
    <>
      {/* ---------- Chat panel ---------- */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="ai-assistant"
            role="dialog"
            aria-label="PodcastHub assistant"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            style={{ transformOrigin: 'bottom right' }}
            className="fixed bottom-24 right-4 z-40 flex h-[min(560px,70vh)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl bg-surface shadow-2xl ring-1 ring-ink/10 sm:right-6 sm:w-96"
          >
            {/* Header */}
            <div className="flex items-center gap-3 bg-gradient-to-br from-brand to-brand-dark px-4 py-3.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex-1">
                <p className="font-semibold leading-tight">PodcastHub Assistant</p>
                <p className="text-xs text-white/75">{source === 'llm' ? 'AI · answers from studio data' : 'Demo · answers from studio data'}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                className="rounded-full p-1.5 transition hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}

              {/* Quick questions, only before the user asks anything */}
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => void ask(s)}
                      className="rounded-full border border-brand/30 px-3 py-1.5 text-xs font-medium text-brand transition hover:bg-brand hover:text-white"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {isTyping && (
                <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-cream-dark/70 px-4 py-3" aria-label="Assistant is typing">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-ink/50"
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-ink/10 p-3">
              <label htmlFor="assistant-input" className="sr-only">
                Ask a question
              </label>
              <input
                id="assistant-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about sets, prices, hours…"
                autoComplete="off"
                className="flex-1 rounded-full bg-cream-dark/60 px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand/40"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                aria-label="Send"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-dark disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- Floating button ---------- */}
      <motion.button
        type="button"
        onClick={() => {
          if (!isOpen) track('assistant_opened');
          setIsOpen((open) => !open);
        }}
        aria-label={isOpen ? 'Close assistant' : 'Open AI assistant'}
        aria-expanded={isOpen}
        aria-controls="ai-assistant"
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-5 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-dark text-white shadow-xl shadow-brand/40 sm:right-6"
      >
        {/* Soft pulsing ring to draw attention, only while closed */}
        {!isOpen && <span className="absolute inset-0 animate-ping rounded-full bg-brand/40 [animation-duration:2.5s]" aria-hidden="true" />}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isOpen ? 'close' : 'open'}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="relative"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex flex-col gap-2 ${isUser ? 'items-end' : 'items-start'}`}>
      <p
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser ? 'rounded-br-md bg-brand text-white' : 'rounded-bl-md bg-cream-dark/70 text-ink'
        }`}
      >
        {message.text}
      </p>

      {/* Recommended sets */}
      {message.studios && (
        <div className="flex w-full flex-col gap-2">
          {message.studios.map((studio) => (
            <a
              key={studio.id}
              href={studio.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-2xl p-2 ring-1 ring-ink/10 transition hover:ring-brand/50"
            >
              <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-xl">
                <Image src={studio.poster} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-ink">{studio.name}</span>
                <span className="block text-xs text-muted">
                  {LOCATIONS[studio.location].name} · {studio.maxGuests === 1 ? 'Solo' : `Up to ${studio.maxGuests}`}
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 text-brand transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          ))}
        </div>
      )}

      {/* Action link */}
      {message.link && (
        <a
          href={message.link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white"
        >
          {message.link.label}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      )}
    </div>
  );
}
