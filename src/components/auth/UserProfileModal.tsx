import React, { useState } from 'react';
import {
  X,
  User,
  Mail,
  Building,
  Calendar,
  CheckCircle2,
  Lock,
  Unlock,
  LogOut,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { FirebaseConfigModal } from './FirebaseConfigModal';
import { AdminLicenseModal } from './AdminLicenseModal';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuthModal?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  onOpenAuthModal
}) => {
  const {
    user,
    hasEditAccess,
    logout
  } = useAuth();

  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [isFirebaseModalOpen, setIsFirebaseModalOpen] = useState(false);
  const [isAdminLicenseModalOpen, setIsAdminLicenseModalOpen] = useState(false);

  // Listen for admin shortcut: Ctrl+Shift+L or ?admin URL parameter to open license generator
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'L' || e.key === 'l')) {
        e.preventDefault();
        setIsAdminLicenseModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    if (new URLSearchParams(window.location.search).has('admin')) {
      setIsAdminLicenseModalOpen(true);
    }

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Reset banners when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSuccessBanner(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const planInfo = user
    ? hasEditAccess
      ? { text: 'Keyence Edit Access', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' }
      : { text: 'View-Only Access', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' }
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden font-sans">
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-industrial-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  Account Portal
                </h2>
                {planInfo && (
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full border ${planInfo.color}`}>
                    {planInfo.text}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Domain-based edit access & simulation permissions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Global Notification Banner */}
        {successBanner && (
          <div className="bg-emerald-950/90 border-b border-emerald-600/60 px-6 py-2.5 flex items-center justify-between text-xs text-emerald-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="font-medium">{successBanner}</span>
            </div>
            <button
              onClick={() => setSuccessBanner(null)}
              className="text-emerald-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-950/40">
          {/* USER DETAILS & LICENSE STATUS */}
          <div className="space-y-6 max-w-2xl mx-auto">
              
              {/* Profile Card */}
              {user ? (
                <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800 shadow-md space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center text-white font-extrabold text-xl shadow-lg border border-cyan-400/30">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-white">{user.name}</h3>
                          <span className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            <ShieldCheck className="w-3 h-3" />
                            Email Verified
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <Mail className="w-3.5 h-3.5 text-slate-500" />
                          {user.email}
                        </p>
                        {user.company && (
                          <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                            <Building className="w-3.5 h-3.5 text-slate-500" />
                            {user.company}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        logout();
                        onClose();
                        onOpenAuthModal?.();
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 hover:border-rose-500/50 hover:bg-rose-500/10 text-slate-400 hover:text-rose-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
                      title="Sign Out or Switch Account"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>

                  {/* Registered Timestamp */}
                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>Registered on {new Date(user.registeredAt).toLocaleDateString()}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">
                      Account ID: {user.id}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-3">
                  <p className="text-sm text-slate-300">You are not currently signed in.</p>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenAuthModal?.();
                    }}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold"
                  >
                    Open Login / Register Portal
                  </button>
                </div>
              )}

              {/* Access Permissions Status Card */}
              <div className={`p-5 rounded-xl border ${
                !hasEditAccess
                  ? 'bg-amber-950/20 border-amber-500/40'
                  : 'bg-emerald-950/20 border-emerald-500/40'
              } space-y-4`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      !hasEditAccess ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {!hasEditAccess ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        {hasEditAccess ? 'Full Edit Access (@keyence.*)' : 'View-Only Access'}
                      </h4>
                      <p className="text-xs text-slate-400">
                        {hasEditAccess
                          ? 'Your verified @keyence.* email grants full editing across Sim Setup and Environment & Units.'
                          : 'You can open the simulator, import configuration files, and inspect all settings in read-only mode.'}
                      </p>
                    </div>
                  </div>

                  <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-md border ${
                    !hasEditAccess
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                  }`}>
                    {hasEditAccess ? 'EDIT ENABLED' : 'READ ONLY'}
                  </span>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800 text-xs leading-relaxed text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`w-4 h-4 flex-shrink-0 ${hasEditAccess ? 'text-emerald-400' : 'text-amber-400'}`} />
                    <span>
                      {hasEditAccess
                        ? 'All Sim Setup and Environment & Units controls are unlocked.'
                        : 'To make changes to Sim Setup or Environment & Units, sign in with a verified @keyence.* email address.'}
                    </span>
                  </div>
                </div>
              </div>

            </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-industrial-900/80 flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono text-[11px]">
            ScannerSIM Industrial Architecture v1.4
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
          >
            Close
          </button>
        </div>

      </div>

      {/* Admin License Key Generator Modal */}
      <AdminLicenseModal
        isOpen={isAdminLicenseModalOpen}
        onClose={() => setIsAdminLicenseModalOpen(false)}
        onSelectKeyToActivate={() => {}}
      />

      {/* Firebase Setup & Configuration Modal */}
      <FirebaseConfigModal
        isOpen={isFirebaseModalOpen}
        onClose={() => setIsFirebaseModalOpen(false)}
      />
    </div>
  );
};
