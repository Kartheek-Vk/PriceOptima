import { featureInsights } from '../../utils/constants.js';
import { ArrowTopRightIcon, BuildingIcon, ChatIcon, SparklesIcon } from '../ui/icons.jsx';

export default function InsightsPanel({ currentSection, organization, conversations, activeConversationId }) {
  const insight = featureInsights[currentSection.key] || featureInsights.dashboard;
  const activeConversation = conversations.find((conversation) => conversation._id === activeConversationId) || null;

  return (
    <aside className="panel hidden h-fit xl:block xl:sticky xl:top-24">
      <div className="space-y-5 p-5">
        <div className="rounded-3xl border border-sky-400/15 bg-gradient-to-br from-sky-400/12 via-slate-950/50 to-violet-500/12 p-5">
          <div className="flex items-center gap-3 text-sky-200">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-400/12 ring-1 ring-white/10">
              <SparklesIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{insight.eyebrow}</p>
              <h2 className="mt-1 text-lg font-semibold text-white">{insight.title}</h2>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-300">{insight.description}</p>
        </div>

        <div className="rounded-3xl border border-white/8 bg-white/[0.03] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/[0.06] text-slate-200">
              <BuildingIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">{organization?.name || 'Workspace'}</p>
              <p className="text-xs text-slate-500">{organization?.plan || 'enterprise'} plan</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl border border-white/8 bg-slate-950/70 p-3">
              <p className="text-slate-500">Module</p>
              <p className="mt-1 font-medium text-white">{currentSection.label}</p>
            </div>
            <div className="rounded-2xl border border-white/8 bg-slate-950/70 p-3">
              <p className="text-slate-500">Threads</p>
              <p className="mt-1 font-medium text-white">{conversations.length}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/8 bg-white/[0.03] p-5">
          <p className="text-sm font-medium text-white">Focus checklist</p>
          <div className="mt-4 space-y-3">
            {insight.bullets.map((bullet) => (
              <div key={bullet} className="flex gap-3 text-sm text-slate-300">
                <span className="mt-1 inline-flex h-2 w-2 shrink-0 rounded-full bg-sky-300" />
                <span>{bullet}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-white/8 bg-white/[0.03] p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-white">Active thread</p>
            <ArrowTopRightIcon className="h-4 w-4 text-slate-500" />
          </div>
          {activeConversation ? (
            <div className="mt-4 rounded-2xl border border-sky-400/20 bg-sky-400/[0.08] p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/8 text-sky-100">
                  <ChatIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium text-white">{activeConversation.title}</p>
                  <p className="mt-1 text-sm text-slate-300">Continue the conversation below to turn analysis into action.</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-400">Start a new chat to build an AI-supported operating trail inside the workspace.</p>
          )}
        </div>
      </div>
    </aside>
  );
}
