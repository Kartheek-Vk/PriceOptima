import { useEffect, useMemo, useRef } from 'react';
import LoadingState from './ui/LoadingState.jsx';
import { ArrowTopRightIcon, ChatIcon, PlusIcon, SparklesIcon } from './ui/icons.jsx';

const defaultPrompts = [
  'Which products need restocking right now?',
  'Where do I have the strongest pricing opportunity?',
  'Summarize the most important demand risks for this week.'
];

export default function ChatPanel({
  conversations,
  activeConversationId,
  error,
  input,
  loadingMessages,
  messages,
  onNewChat,
  onSendMessage,
  sending,
  setInput
}) {
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation._id === activeConversationId) || null,
    [activeConversationId, conversations]
  );

  return (
    <section className="panel overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-white/6 px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-400/12 text-sky-200 ring-1 ring-white/10">
            <SparklesIcon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">AI Copilot</p>
            <h2 className="truncate text-lg font-semibold text-white">
              {activeConversation ? activeConversation.title : 'Start a fresh conversation'}
            </h2>
          </div>
        </div>

        <button className="btn-secondary inline-flex items-center gap-2 px-3 py-2" type="button" onClick={onNewChat}>
          <PlusIcon className="h-4 w-4" />
          <span>New Chat</span>
        </button>
      </div>

      <div className="grid gap-4 p-5 xl:grid-cols-[minmax(0,1fr)_240px]">
        <div className="flex min-h-[360px] flex-col">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            {loadingMessages ? (
              <LoadingState label="Loading conversation..." />
            ) : messages.length === 0 ? (
              <div className="flex h-full min-h-[260px] flex-col items-start justify-center rounded-3xl border border-dashed border-white/10 bg-white/[0.03] p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.06] text-slate-200">
                  <ChatIcon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-white">Ask the workspace anything</h3>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
                  Use the copilot like a modern SaaS assistant. Ask about demand spikes, pricing strategy, stock risk, or alert triage.
                </p>
              </div>
            ) : (
              messages.map((message) => {
                const assistant = message.senderRole === 'ASSISTANT';

                return (
                  <div key={message._id || message.id} className={`flex ${assistant ? 'justify-start' : 'justify-end'}`}>
                    <div
                      className={`max-w-3xl rounded-[1.75rem] px-4 py-3 text-sm leading-6 shadow-[0_14px_40px_rgba(15,23,42,0.25)] ${
                        assistant
                          ? 'border border-white/8 bg-white/[0.05] text-slate-100'
                          : 'border border-sky-400/20 bg-sky-400/10 text-sky-50'
                      }`}
                    >
                      <p>{message.content}</p>
                      {message.suggestions?.length ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {message.suggestions.map((suggestion) => (
                            <button
                              key={suggestion}
                              type="button"
                              className="rounded-full border border-white/10 bg-slate-950/60 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-400/30 hover:bg-sky-400/10"
                              onClick={() => onSendMessage(suggestion)}
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
            {sending ? (
              <div className="flex justify-start">
                <div className="max-w-3xl rounded-[1.75rem] border border-white/8 bg-white/[0.05] px-4 py-3 text-sm text-slate-300 shadow-[0_14px_40px_rgba(15,23,42,0.25)]">
                  Thinking...
                </div>
              </div>
            ) : null}
            <div ref={scrollRef} />
          </div>

          <form
            className="mt-4 flex items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              onSendMessage();
            }}
          >
            <label className="flex-1 rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-3 transition focus-within:border-sky-400/30 focus-within:bg-slate-950/80">
              <textarea
                className="min-h-[72px] w-full resize-none bg-transparent text-sm leading-6 text-slate-100 outline-none placeholder:text-slate-500"
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about demand, pricing, inventory, or operational risk..."
                value={input}
              />
            </label>
            <button className="btn-primary inline-flex items-center gap-2 px-4 py-3" disabled={sending} type="submit">
              <ArrowTopRightIcon className="h-4 w-4" />
              <span>{sending ? 'Sending...' : 'Send'}</span>
            </button>
          </form>

          {error ? <p className="mt-3 text-sm text-rose-300">{error}</p> : null}
        </div>

        <div className="space-y-3 rounded-[1.75rem] border border-white/8 bg-white/[0.03] p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Prompt Starters</p>
          <p className="text-sm text-slate-400">Use one of these to move quickly when starting a new analysis thread.</p>
          <div className="space-y-2">
            {defaultPrompts.map((prompt) => (
              <button
                key={prompt}
                className="w-full rounded-2xl border border-white/8 bg-slate-950/60 px-3 py-3 text-left text-sm text-slate-200 transition hover:border-sky-400/30 hover:bg-sky-400/10"
                type="button"
                onClick={() => onSendMessage(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
