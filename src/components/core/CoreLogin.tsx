import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Cloud, HardDrive, Lock, ShieldCheck } from 'lucide-react';
import { useCms } from '@/context/CmsContext';
import { BrandLogoBadge } from '@/components/BrandLogoBadge';

export function CoreLogin() {
  const { state, isCloudConnected, login } = useCms();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  };

  return (
    <div className="min-h-screen cinema-velvet-bg flex flex-col items-center justify-center p-4 sm:p-6 text-white">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-4">
            <img
              src={state.settings.logos.angatSeal}
              alt="Bayan ng Angat Seal"
              className="w-18 h-18 object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.6)]"
            />
            {state.settings.logos.tourismOffice && (
              <BrandLogoBadge
                src={state.settings.logos.tourismOffice}
                alt="Angat Tourism Office"
                backdrop={state.settings.navbarLogo?.backdrop}
                contourScale={0.8}
                imgClassName="h-18 w-auto"
              />
            )}
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-gold-300">
              {state.settings.brandName} · Core
            </p>
            <h1 className="font-editorial text-2xl sm:text-3xl font-semibold mt-1">
              Staff Management Portal
            </h1>
            <p className="text-xs sm:text-sm text-white/70 mt-1">
              Authorized Angat Municipal Tourism Office personnel only.
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-white text-ink-900 p-6 sm:p-8 shadow-2xl border border-gold-400/35 space-y-5">
          <div className="flex items-center justify-between text-xs pb-3 border-b border-[#EFEAE0]">
            <span className="inline-flex items-center gap-1.5 font-bold text-navy-900">
              <Lock className="w-3.5 h-3.5 text-[#B88424]" />
              <span>Private Endpoint</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                isCloudConnected
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-blue-100 text-blue-900'
              }`}
            >
              {isCloudConnected ? <Cloud className="w-3 h-3" /> : <HardDrive className="w-3 h-3" />}
              <span>{isCloudConnected ? 'Supabase Cloud' : 'Local Studio'}</span>
            </span>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="core-email"
                className="block text-xs font-bold uppercase tracking-wider text-ink-500"
              >
                Staff Email
              </label>
              <input
                id="core-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@angat.gov.ph"
                className="w-full px-4 py-2.5 rounded-xl border border-[#DDD6C7] text-sm text-ink-900 focus:outline-none focus:ring-2 focus:ring-gold-400"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="core-password"
                className="block text-xs font-bold uppercase tracking-wider text-ink-500"
              >
                Password
              </label>
              <input
                id="core-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-[#DDD6C7] text-sm text-ink-900 focus:outline-none focus:ring-2 focus:ring-gold-400"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-navy-900 hover:opacity-92 text-gold-300 font-bold text-sm transition-opacity cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In to Core Studio'}
            </button>
          </form>

          {/* Show demo logins ONLY when Supabase cloud env keys are not yet configured */}
          {!isCloudConnected && (
            <div className="rounded-2xl bg-ivory-50 border border-[#E5DFD3] p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-navy-900">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B88424]" />
                <span>Local Studio Demo Accounts</span>
              </div>
              <p className="text-[11px] text-ink-500 leading-relaxed">
                Supabase keys aren&apos;t set in <code>.env</code> yet. Sign in locally to preview
                all CMS workflows right in this browser:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => fillDemo('admin@angat.gov.ph', 'angat-admin-2026')}
                  className="text-left px-3 py-2 rounded-xl bg-white hover:bg-navy-900 hover:text-white border border-[#DDD6C7] transition-colors cursor-pointer group"
                >
                  <p className="text-[11px] font-bold text-navy-900 group-hover:text-gold-300">
                    Administrator
                  </p>
                  <p className="text-[10px] text-ink-500 group-hover:text-white/80 truncate">
                    admin@angat.gov.ph
                  </p>
                  <p className="text-[10px] font-mono text-ink-500 group-hover:text-white/70">
                    angat-admin-2026
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => fillDemo('editor@angat.gov.ph', 'angat-editor-2026')}
                  className="text-left px-3 py-2 rounded-xl bg-white hover:bg-navy-900 hover:text-white border border-[#DDD6C7] transition-colors cursor-pointer group"
                >
                  <p className="text-[11px] font-bold text-navy-900 group-hover:text-gold-300">
                    Content Editor
                  </p>
                  <p className="text-[10px] text-ink-500 group-hover:text-white/80 truncate">
                    editor@angat.gov.ph
                  </p>
                  <p className="text-[10px] font-mono text-ink-500 group-hover:text-white/70">
                    angat-editor-2026
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/75 hover:text-gold-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Public Site</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
