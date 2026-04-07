import { NavLink } from 'react-router-dom';
import { navigation } from '../../utils/constants.js';
import { ChevronLeftIcon, ChevronRightIcon, LogoIcon, navIconMap } from '../ui/icons.jsx';

export default function Sidebar({ collapsed = false, mobile = false, organization, onCollapseToggle, onNavigate }) {
  return (
    <aside
      className={`flex h-full flex-col border-r border-white/6 bg-slate-950/75 backdrop-blur-xl ${
        mobile ? 'w-72' : collapsed ? 'w-20' : 'w-72'
      }`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/6 px-4 py-4">
        <div className={`flex min-w-0 items-center gap-3 ${collapsed && !mobile ? 'justify-center' : ''}`}>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-400/10 text-sky-300 ring-1 ring-white/10">
            <LogoIcon className="h-5 w-5" />
          </div>
          {collapsed && !mobile ? null : (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">PriceOptima</p>
              <p className="truncate text-xs text-slate-400">{organization?.name || 'Retail Intelligence'}</p>
            </div>
          )}
        </div>

        {!mobile ? (
          <button className="icon-button hidden lg:inline-flex" type="button" onClick={onCollapseToggle}>
            {collapsed ? <ChevronRightIcon className="h-4 w-4" /> : <ChevronLeftIcon className="h-4 w-4" />}
          </button>
        ) : null}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const Icon = navIconMap[item.key];

          return (
            <NavLink
              key={item.key}
              end={item.path === '/'}
              title={collapsed && !mobile ? item.label : undefined}
              to={item.path}
              onClick={() => onNavigate?.()}
              className={({ isActive }) =>
                `nav-link group flex items-center gap-3 ${collapsed && !mobile ? 'justify-center px-0' : ''} ${isActive ? 'nav-link-active' : ''}`
              }
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/6 bg-white/[0.04] text-slate-300 transition group-hover:border-white/10 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              {collapsed && !mobile ? null : (
                <span className="min-w-0">
                  <span className="block truncate font-medium">{item.label}</span>
                  <span className="block truncate text-xs text-slate-500">{item.description}</span>
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {collapsed && !mobile ? null : (
        <div className="border-t border-white/6 p-4">
          <div className="rounded-3xl border border-white/8 bg-white/[0.04] p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Workspace</p>
            <p className="mt-2 text-sm font-semibold text-white">AI-assisted retail operations</p>
            <p className="mt-1 text-sm text-slate-400">Move between forecasting, pricing, and execution with one shared operating shell.</p>
          </div>
        </div>
      )}
    </aside>
  );
}
