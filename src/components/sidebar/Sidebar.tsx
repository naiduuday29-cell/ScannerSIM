import React, { useState } from 'react';
import {
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
  Settings2,
  Wrench,
  Lock,
  Eye,
  User
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ConveyorSettingsCard } from './ConveyorSettingsCard';
import { PartSettingsCard } from './PartSettingsCard';
import { ScannerDeploymentCard } from './ScannerDeploymentCard';
import { EnvironmentSettingsCard } from './EnvironmentSettingsCard';
import { AuthModal } from '../auth/AuthModal';

type SidebarTab = 'hardware' | 'environment';

export const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<SidebarTab>('hardware');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const { hasEditAccess, isAuthenticated } = useAuth();

  return (
    <>
      {/* Floating Toggle button when collapsed */}
      {isCollapsed && (
        <button
          onClick={() => setIsCollapsed(false)}
          className="absolute top-16 left-4 z-30 p-2 bg-industrial-900/90 text-cyan-400 hover:text-cyan-300 rounded-lg border border-slate-700 shadow-xl backdrop-blur-md transition-all hover:scale-105"
          title="Open Configuration Sidebar"
        >
          <PanelLeftOpen className="w-5 h-5" />
        </button>
      )}

      {/* Main Left Sidebar */}
      <aside
        className={`relative z-20 h-full flex flex-col bg-industrial-950/95 border-r border-slate-800/80 backdrop-blur-xl transition-all duration-300 ${
          isCollapsed ? 'w-0 -translate-x-full overflow-hidden' : 'w-80 md:w-96 translate-x-0'
        }`}
      >
        {/* Sidebar Header & Tab Switcher */}
        <div className="border-b border-slate-800/80 flex-shrink-0 bg-industrial-900/70">
          <div className="h-11 px-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-300 tracking-wider">
              <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
              <span>CONFIGURATION ENGINE</span>
            </div>
            <button
              onClick={() => setIsCollapsed(true)}
              className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              title="Collapse Sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>

          {/* Subtabs: Hardware Array vs Environment & Units */}
          <div className="grid grid-cols-2 px-3 pb-2 gap-1.5 text-xs font-mono">
            <button
              onClick={() => setActiveTab('hardware')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg border font-semibold transition-all ${
                activeTab === 'hardware'
                  ? !hasEditAccess
                    ? 'bg-amber-500/15 border-amber-500/60 text-amber-300 shadow-sm'
                    : 'bg-cyan-500/20 border-cyan-500/70 text-cyan-300 shadow-sm'
                  : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {!hasEditAccess ? (
                <Lock className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Wrench className="w-3.5 h-3.5" />
              )}
              <span>Sim Setup {!hasEditAccess && '(View)'}</span>
            </button>

            <button
              onClick={() => setActiveTab('environment')}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg border font-semibold transition-all ${
                activeTab === 'environment'
                  ? 'bg-purple-500/20 border-purple-500/70 text-purple-300 shadow-sm'
                  : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {!hasEditAccess ? (
                <Lock className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Settings2 className="w-3.5 h-3.5" />
              )}
              <span>Environment {!hasEditAccess ? '(View)' : '& Units'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {!hasEditAccess && (
            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/35 text-[11px] text-amber-100 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono font-bold text-amber-300 uppercase tracking-wider text-[10px]">
                  <Eye className="w-3.5 h-3.5" />
                  View-Only Mode
                </span>
                {!isAuthenticated && (
                  <button
                    onClick={() => setIsAuthModalOpen(true)}
                    className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-[10px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <User className="w-3 h-3" />
                    <span>Sign In</span>
                  </button>
                )}
              </div>
              <p className="text-slate-300 leading-relaxed">
                {isAuthenticated
                  ? 'Your account is in view-only mode. Editing requires a @keyence.* email. You can import a file and inspect all settings.'
                  : 'Anyone can import a file and inspect all setups. Sign in with a @keyence.* email to make changes.'}
              </p>
            </div>
          )}

          <div className={!hasEditAccess ? 'sidebar-readonly space-y-3' : 'space-y-3'}>
            {activeTab === 'hardware' ? (
              <>
                <ConveyorSettingsCard />
                <PartSettingsCard />
                <ScannerDeploymentCard />
              </>
            ) : (
              <EnvironmentSettingsCard />
            )}
          </div>
        </div>
      </aside>

      {/* Auth Modal opened from View-Only banner */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode="login"
      />
    </>
  );
};