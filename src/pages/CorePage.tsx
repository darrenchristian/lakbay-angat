import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Download,
  ExternalLink,
  Film,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Palette,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { BrandLogoBadge } from '@/components/BrandLogoBadge';
import { invokeManageStaff } from '@/services/cmsStorage';
import type { StaffPermission } from '@/types/tourism';
import { CoreLogin } from '@/components/core/CoreLogin';
import { CoreDashboard } from '@/components/core/CoreDashboard';
import { CoreDestinationsManager } from '@/components/core/CoreDestinationsManager';
import { CoreAnnouncementsManager } from '@/components/core/CoreAnnouncementsManager';
import { CoreProductsManager } from '@/components/core/CoreProductsManager';
import { CoreFeaturedMediaManager } from '@/components/core/CoreFeaturedMediaManager';
import { CoreGuidesHistoryManager } from '@/components/core/CoreGuidesHistoryManager';
import { CoreHeroVideoStudio } from '@/components/core/CoreHeroVideoStudio';
import { CoreCutoutsManager } from '@/components/core/CoreCutoutsManager';
import { CoreThemeBrandingManager } from '@/components/core/CoreThemeBrandingManager';
import { CoreUsersRolesManager } from '@/components/core/CoreUsersRolesManager';

type CoreTab =
  | 'overview'
  | 'destinations'
  | 'announcements'
  | 'products'
  | 'media'
  | 'guides'
  | 'hero'
  | 'cutouts'
  | 'theme'
  | 'users';

interface NavGroup {
  heading: string;
  items: {
    id: CoreTab;
    label: string;
    icon: typeof LayoutDashboard;
    permission?: StaffPermission;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Dashboard',
    items: [{ id: 'overview', label: 'Overview & Visitors', icon: LayoutDashboard }],
  },
  {
    heading: 'Content',
    items: [
      { id: 'destinations', label: 'Destinations', icon: Compass, permission: 'manage_destinations' },
      { id: 'announcements', label: 'Announcements', icon: Megaphone, permission: 'manage_announcements' },
      { id: 'products', label: 'Local Products', icon: ShoppingBag, permission: 'manage_products' },
      { id: 'media', label: 'Featured Media', icon: Layers, permission: 'manage_media' },
      { id: 'guides', label: 'History, Trails & Guide', icon: BookOpen, permission: 'manage_destinations' },
    ],
  },
  {
    heading: 'Website Design',
    items: [
      { id: 'hero', label: 'Hero Media & Video', icon: Film, permission: 'manage_hero_video' },
      { id: 'cutouts', label: 'Cutouts & Team', icon: Users, permission: 'manage_cutouts' },
      { id: 'theme', label: 'Theme, Logos & Footer', icon: Palette, permission: 'manage_theme_footer' },
    ],
  },
  {
    heading: 'Team & Access',
    items: [
      { id: 'users', label: 'Users & Roles', icon: ShieldCheck, permission: 'manage_users_roles' },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function CorePage() {
  const {
    state,
    staffUser,
    staffRoles,
    authLoading,
    isCloudConnected,
    hasPermission,
    logout,
    exportBackupJson,
    importBackupJson,
    resetToOfficialDefaults,
  } = useCms();

  const [tab, setTab] = useState<CoreTab>('overview');
  const [notice, setNotice] = useState<{ kind: 'info' | 'error'; text: string } | null>(null);
  const [showPwModal, setShowPwModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const prevTitle = document.title;
    document.title = `${state.settings.brandName} · Core Studio`;
    return () => {
      document.head.removeChild(meta);
      document.title = prevTitle;
    };
  }, [state.settings.brandName]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-950 text-white text-sm">
        Checking session...
      </div>
    );
  }

  if (!staffUser) {
    return <CoreLogin />;
  }

  const roleName = staffRoles.find((r) => r.id === staffUser.role)?.name ?? staffUser.role;
  const canManageTheme = hasPermission('manage_theme_footer');

  const showMsg = (text: string, kind: 'info' | 'error' = 'info') => {
    setNotice({ kind, text });
    setTimeout(() => setNotice(null), 3500);
  };

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lakbay-angat-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showMsg('Exported full JSON backup.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importBackupJson(text);
      showMsg('Restored site content from JSON backup!');
    } catch (err) {
      showMsg(err instanceof Error ? err.message : 'Invalid backup file.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = async () => {
    if (
      !window.confirm(
        'Reset all colors, hero video trim, logos, cutouts, and content back to Official Angat Defaults?'
      )
    ) {
      return;
    }
    try {
      await resetToOfficialDefaults();
      showMsg('Reset to Official Angat Defaults.');
    } catch (err) {
      showMsg(err instanceof Error ? err.message : 'Reset failed.', 'error');
    }
  };

  const handleSelfPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await invokeManageStaff({ action: 'change_own_password', newPassword });
      setShowPwModal(false);
      setNewPassword('');
      showMsg('Your password has been updated cleanly!');
    } catch (err) {
      showMsg(err instanceof Error ? err.message : 'Password change failed.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-ink-900 flex flex-col lg:flex-row">
      {/* Desktop Grouped Sidebar */}
      <aside className="hidden lg:flex lg:w-72 shrink-0 flex-col bg-navy-950 text-white border-r border-white/10 min-h-screen sticky top-0 h-screen">
        <div className="p-5 flex items-center gap-3 border-b border-white/10">
          <img
            src={state.settings.logos.angatSeal}
            alt="Bayan ng Angat Seal"
            className="w-10 h-10 object-contain drop-shadow-md shrink-0"
          />
          {state.settings.logos.tourismOffice && (
            <BrandLogoBadge
              src={state.settings.logos.tourismOffice}
              alt="Angat Tourism Office"
              backdrop={state.settings.navbarLogo?.backdrop}
              contourScale={0.55}
              imgClassName="h-10 w-auto"
            />
          )}
          <div className="min-w-0">
            <p className="font-editorial text-sm font-semibold text-white truncate">
              {state.settings.brandName}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gold-300">
              Core Studio
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading} className="space-y-1">
              <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
                {group.heading}
              </p>
              {group.items.map(({ id, label, icon: Icon, permission }) => {
                const locked = permission ? !hasPermission(permission) : false;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                      tab === id
                        ? 'bg-gold-400 text-navy-950 shadow-sm'
                        : locked
                        ? 'text-white/40 hover:bg-white/5'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{label}</span>
                    </span>
                    {locked && <Lock className="w-3.5 h-3.5 shrink-0 opacity-70" />}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <div className="px-3 py-2.5 rounded-xl bg-white/6">
            <p className="font-bold text-white truncate">{staffUser.fullName}</p>
            <p className="text-gold-300 uppercase tracking-wider text-[10px] font-bold mt-0.5 truncate">
              {roleName}
            </p>
            <p className="text-white/50 text-[10px] truncate">{staffUser.email}</p>
          </div>

          {isCloudConnected && (
            <button
              type="button"
              onClick={() => setShowPwModal(true)}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/6 hover:bg-white/15 text-white/85 font-semibold transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Change My Password</span>
            </button>
          )}

          <Link
            to="/"
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Site</span>
          </Link>

          <button
            type="button"
            onClick={() => logout()}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-white/70 hover:bg-red-500/20 hover:text-red-200 font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E5DFD3] px-4 sm:px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-2 lg:hidden shrink-0">
              <img
                src={state.settings.logos.angatSeal}
                alt="Bayan ng Angat Seal"
                className="w-8 h-8 object-contain"
              />
              {state.settings.logos.tourismOffice && (
                <img
                  src={state.settings.logos.tourismOffice}
                  alt="Angat Tourism Office"
                  className="h-8 w-auto object-contain"
                />
              )}
              <span className="font-editorial text-base font-semibold text-navy-900">
                Core Studio
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 ml-auto shrink-0">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-ivory-50 hover:bg-ivory-100 border border-[#DDD6C7] text-xs font-bold text-navy-900 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Backup</span>
              </button>

              {canManageTheme && (
                <>
                  <label className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-ivory-50 hover:bg-ivory-100 border border-[#DDD6C7] text-xs font-bold text-navy-900 cursor-pointer whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Import</span>
                    <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
                  </label>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Reset Defaults</span>
                  </button>
                </>
              )}

              {isCloudConnected && (
                <button
                  type="button"
                  onClick={() => setShowPwModal(true)}
                  className="lg:hidden p-1.5 rounded-lg border border-[#DDD6C7] text-ink-500 cursor-pointer"
                  aria-label="Change My Password"
                >
                  <KeyRound className="w-4 h-4" />
                </button>
              )}

              <Link
                to="/"
                className="lg:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy-900 text-gold-300 text-xs font-bold"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Site</span>
              </Link>

              <button
                type="button"
                onClick={() => logout()}
                className="lg:hidden p-1.5 rounded-lg border border-[#DDD6C7] text-ink-500 cursor-pointer"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile Horizontal Tab Rail */}
          <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-3">
            {ALL_NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                  tab === id
                    ? 'bg-navy-900 text-gold-300'
                    : 'bg-ivory-50 text-ink-500 border border-[#E5DFD3]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-5">
          {notice && (
            <div
              className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold shadow-md ${
                notice.kind === 'error'
                  ? 'bg-red-700 text-white'
                  : 'bg-navy-900 text-gold-300'
              }`}
            >
              {notice.text}
            </div>
          )}

          {showPwModal && (
            <form
              onSubmit={handleSelfPasswordChange}
              className="bg-white rounded-2xl border-2 border-gold-400 p-5 shadow-lg space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-editorial text-lg font-semibold text-navy-900">
                  Change My Password
                </h3>
                <button type="button" onClick={() => setShowPwModal(false)} className="cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (minimum 8 characters)"
                className="w-full px-3.5 py-2 rounded-xl border border-[#DDD6C7] text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPwModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#DDD6C7] text-xs font-bold text-ink-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-navy-900 text-gold-300 text-xs font-bold cursor-pointer"
                >
                  Save New Password
                </button>
              </div>
            </form>
          )}

          {tab === 'overview' && <CoreDashboard onNavigateTab={(t) => setTab(t as CoreTab)} />}
          {tab === 'destinations' && <CoreDestinationsManager />}
          {tab === 'announcements' && <CoreAnnouncementsManager />}
          {tab === 'products' && <CoreProductsManager />}
          {tab === 'media' && <CoreFeaturedMediaManager />}
          {tab === 'guides' && <CoreGuidesHistoryManager />}
          {tab === 'hero' && <CoreHeroVideoStudio />}
          {tab === 'cutouts' && <CoreCutoutsManager />}
          {tab === 'theme' && <CoreThemeBrandingManager />}
          {tab === 'users' && <CoreUsersRolesManager />}
        </main>
      </div>
    </div>
  );
}
