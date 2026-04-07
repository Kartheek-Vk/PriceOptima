import { useMemo, useState } from 'react';
import { relativeTime } from '../../utils/formatters.js';
import LoadingState from '../ui/LoadingState.jsx';
import { ChatIcon, PlusIcon, SearchIcon } from '../ui/icons.jsx';

export default function ChatSidebar({
  conversations,
  activeConversationId,
  loading,
  onNewChat,
  onSelectConversation,
  mobile = false
}) {
  const [query, setQuery] = useState('');

  const filteredConversations = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return conversations;
    }

    return conversations.filter((conversation) => conversation.title.toLowerCase().includes(normalized));
  }, [conversations, query]);

  return (
    <aside className={`flex h-full flex-col border-r border-white/6 bg-slate-950/55 backdrop-blur-xl ${mobile ? 'w-full' : 'w-[320px]'}`}>
      <div className="border-b border-white/6 px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Chat History</p>
            <h2 className="mt-2 text-lg font-semibold text-white">AI Copilot Threads</h2>
          </div>
          <button className="btn-primary inline-flex items-center gap-2 px-3 py-2" type="button" onClick={onNewChat}>
            <PlusIcon className="h-4 w-4" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </div>

        <label className="mt-4 flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-300 transition focus-within:border-sky-400/30 focus-within:bg-slate-900/80">
          <SearchIcon className="h-4 w-4 text-slate-500" />
          <input
            className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search conversations"
            value={query}
          />
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {loading ? (
          <LoadingState label="Loading chat history..." />
        ) : filteredConversations.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.03] p-5 text-sm text-slate-400">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.06] text-slate-300">
              <ChatIcon className="h-5 w-5" />
            </div>
            <p className="font-medium text-white">No conversations yet</p>
            <p className="mt-1">Start a new thread to ask about demand, pricing, inventory, or alerts.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredConversations.map((conversation) => {
              const isActive = activeConversationId === conversation._id;

              return (
                <button
                  key={conversation._id}
                  type="button"
                  onClick={() => onSelectConversation(conversation._id)}
                  className={`w-full rounded-3xl border px-4 py-3 text-left transition ${
                    isActive
                      ? 'border-sky-400/30 bg-sky-400/10 shadow-[0_18px_48px_rgba(14,165,233,0.12)]'
                      : 'border-white/6 bg-white/[0.03] hover:border-white/10 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`truncate text-sm font-medium ${isActive ? 'text-white' : 'text-slate-200'}`}>{conversation.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{relativeTime(conversation.lastMessageAt || conversation.createdAt)}</p>
                    </div>
                    <span
                      className={`mt-1 inline-flex h-2.5 w-2.5 shrink-0 rounded-full ${
                        isActive ? 'bg-sky-300 shadow-[0_0_16px_rgba(125,211,252,0.75)]' : 'bg-white/10'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
