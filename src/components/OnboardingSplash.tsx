import React, { useState } from 'react';
import { ArrowRight, Keyboard, ShieldCheck, Award } from 'lucide-react';
import { TypeMandalLogo } from './TypeMandalLogo';

interface OnboardingSplashProps {
  onCreateProfile: (name: string) => Promise<void>;
}

export const OnboardingSplash: React.FC<OnboardingSplashProps> = ({
  onCreateProfile,
}) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (cleaned.length < 2) {
      setError('Please enter at least 2 characters for your name.');
      return;
    }
    if (cleaned.length > 48) {
      setError('Please keep your name under 48 characters.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onCreateProfile(cleaned);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col justify-between bg-[#F7F8FA] dark:bg-[#0E1116] text-slate-900 dark:text-[#E6EAF0] px-5 py-8 sm:px-8">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <TypeMandalLogo size={34} />
          <span className="font-display text-lg font-bold tracking-tight">
            Type Mandal
          </span>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Offline Typing Studio
        </span>
      </div>

      <main className="w-full max-w-5xl mx-auto my-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left editorial welcome */}
        <section className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-3">
            <TypeMandalLogo size={54} className="shadow-lg shadow-black/20 rounded-2xl" />
            <div>
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                100% Offline · Zero Login Required
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance text-slate-900 dark:text-white">
                Calm, focused touch typing on any physical keyboard.
              </h1>
            </div>
          </div>

          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            Connect any wired OTG or wireless Bluetooth keyboard and practice completely
            offline. Your profile, WPM records, medals, and downloadable certificates stay
            linked directly to this device.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800/80">
            <div className="pt-3 space-y-1">
              <Keyboard className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Physical Keyboard Ready
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Suppresses the virtual keyboard automatically so your screen stays clear.
              </p>
            </div>
            <div className="pt-3 space-y-1">
              <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Dual Device Backup
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Stored in localStorage and IndexedDB for durable offline persistence.
              </p>
            </div>
            <div className="pt-3 space-y-1">
              <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Offline Certificates
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Earn Bronze through Platinum medals and export PNG or PDF anytime.
              </p>
            </div>
          </div>
        </section>

        {/* Right setup card */}
        <section className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm"
          >
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Set up your local profile
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Your name appears in your top profile bar and on official certificates you
              unlock.
            </p>

            <div className="mt-6 space-y-2">
              <label
                htmlFor="tm-setup-name"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Your Full Name
              </label>
              <input
                id="tm-setup-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g., Aarav Sharma"
                autoComplete="name"
                maxLength={48}
                className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 dark:bg-[#0E1116] border border-slate-300 dark:border-slate-700 text-base text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/70 focus:border-amber-500 transition-all"
              />
              {error && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400 pt-0.5">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full min-h-[48px] px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? 'Creating Device ID...' : 'Create Device Profile'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 text-center">
              No account, email, or internet connection required.
            </p>
          </form>
        </section>
      </main>

      <footer className="max-w-5xl w-full mx-auto pt-4 border-t border-slate-200/80 dark:border-slate-800/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>Type Mandal · Offline Practice & Timed Tests</span>
        <span>Created by Sourav Mandal</span>
      </footer>
    </div>
  );
};
