import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth-store.js';
import { featureModules, getNavigationItem } from '../../utils/constants.js';
import useChatWorkspace from '../../hooks/useChatWorkspace.js';
import ChatPanel from '../ChatPanel.jsx';
import ChatSidebar from './ChatSidebar.jsx';
import FeatureSelector from './FeatureSelector.jsx';
import InsightsPanel from './InsightsPanel.jsx';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

export default function AppShell() {
  const { user, organization, clearSession } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const currentSection = getNavigationItem(location.pathname);
  const currentFeature = featureModules.find((feature) => feature.path === currentSection.path) || null;
  const chatWorkspace = useChatWorkspace();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);

  const handleToggleSidebar = () => {
    if (window.matchMedia('(min-width: 1024px)').matches) {
      setSidebarCollapsed((current) => !current);
      return;
    }

    setMobileSidebarOpen((current) => !current);
  };

  const handleNavigate = (path) => {
    navigate(path);
    setMobileSidebarOpen(false);
  };

  const handleSidebarNavigate = () => {
    setMobileSidebarOpen(false);
  };

  const handleToggleChats = () => {
    setMobileChatOpen((current) => !current);
  };

  const handleNewChat = () => {
    chatWorkspace.startNewChat();
    setMobileChatOpen(false);
  };

  const handleSelectConversation = (conversationId) => {
    chatWorkspace.selectConversation(conversationId);
    setMobileChatOpen(false);
  };

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-app-shell">
      <div className="flex min-h-screen">
        <div className="hidden lg:block">
          <Sidebar
            collapsed={sidebarCollapsed}
            onCollapseToggle={() => setSidebarCollapsed((current) => !current)}
            onNavigate={handleSidebarNavigate}
            organization={organization}
          />
        </div>

        {mobileSidebarOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <button
              aria-label="Close navigation"
              className="flex-1 bg-slate-950/70 backdrop-blur-sm"
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative z-10 h-full shadow-[0_24px_80px_rgba(15,23,42,0.55)]">
              <Sidebar mobile onNavigate={handleSidebarNavigate} organization={organization} />
            </div>
          </div>
        ) : null}

        <div className="hidden lg:block">
          <ChatSidebar
            activeConversationId={chatWorkspace.activeConversationId}
            conversations={chatWorkspace.conversations}
            loading={chatWorkspace.loadingConversations}
            onNewChat={handleNewChat}
            onSelectConversation={handleSelectConversation}
          />
        </div>

        {mobileChatOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <button
              aria-label="Close chat history"
              className="flex-1 bg-slate-950/70 backdrop-blur-sm"
              type="button"
              onClick={() => setMobileChatOpen(false)}
            />
            <div className="relative z-10 h-full w-[88vw] max-w-sm shadow-[0_24px_80px_rgba(15,23,42,0.55)]">
              <ChatSidebar
                activeConversationId={chatWorkspace.activeConversationId}
                conversations={chatWorkspace.conversations}
                loading={chatWorkspace.loadingConversations}
                mobile
                onNewChat={handleNewChat}
                onSelectConversation={handleSelectConversation}
              />
            </div>
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <Topbar
            currentSection={currentSection}
            onLogout={handleLogout}
            onToggleChats={handleToggleChats}
            onToggleSidebar={handleToggleSidebar}
            organization={organization}
            user={user}
          />

          <div className="px-4 py-4 lg:px-6">
            <FeatureSelector currentFeatureKey={currentFeature?.key} onSelect={handleNavigate} />
          </div>

          <div className="grid gap-4 px-4 pb-6 lg:px-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-4">
              <ChatPanel
                activeConversationId={chatWorkspace.activeConversationId}
                conversations={chatWorkspace.conversations}
                error={chatWorkspace.error}
                input={chatWorkspace.input}
                loadingMessages={chatWorkspace.loadingMessages}
                messages={chatWorkspace.messages}
                onNewChat={handleNewChat}
                onSendMessage={chatWorkspace.sendMessage}
                sending={chatWorkspace.sending}
                setInput={chatWorkspace.setInput}
              />

              <main className="space-y-6">
                <Outlet />
              </main>
            </div>

            <InsightsPanel
              activeConversationId={chatWorkspace.activeConversationId}
              conversations={chatWorkspace.conversations}
              currentSection={currentSection}
              organization={organization}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
