import { BuildingIcon, ChatIcon, LogoutIcon, MenuIcon, UserIcon } from '../ui/icons.jsx';

const initialsFor = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'PO';

export default function Topbar({ currentSection, organization, user, onLogout, onToggleChats, onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/6 bg-slate-950/70 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4 px-4 py-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button className="icon-button" type="button" onClick={onToggleSidebar}>
            <MenuIcon className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">PriceOptima</p>
            <div className="mt-1 flex items-center gap-2 text-sm text-slate-400">
              <span className="truncate text-lg font-semibold text-white">{currentSection.label}</span>
              <span className="hidden h-1 w-1 rounded-full bg-white/20 sm:inline-block" />
              <span className="hidden truncate sm:inline">{currentSection.description}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button className="icon-button lg:hidden" type="button" onClick={onToggleChats}>
            <ChatIcon className="h-5 w-5" />
          </button>

          <div className="hidden items-center gap-2 rounded-2xl border border-white/8 bg-white/[0.04] px-3 py-2 text-sm text-slate-300 lg:flex">
            <BuildingIcon className="h-4 w-4 text-sky-300" />
            <span className="truncate max-w-[180px]">{organization?.name || 'Workspace'}</span>
          </div>

          <div className="hidden items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.04] px-3 py-2 sm:flex">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400/30 to-violet-500/30 text-sm font-semibold text-white ring-1 ring-white/10">
              {user?.name ? initialsFor(user.name) : <UserIcon className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{user?.name || 'Workspace User'}</p>
              <p className="truncate text-xs text-slate-500">{user?.email || 'Signed in'}</p>
            </div>
          </div>

          <button className="btn-secondary inline-flex items-center gap-2 px-3 py-2" type="button" onClick={onLogout}>
            <LogoutIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
