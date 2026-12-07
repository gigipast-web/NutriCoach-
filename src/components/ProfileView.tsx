import React, { useEffect, useState } from 'react';
import {
  User,
  Calculator,
  Crown,
  Activity,
  Flame,
  Target,
  Trash2,
  ExternalLink,
  Globe,
  CreditCard,
  XCircle,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Loader2,
  RefreshCw,
  RotateCcw,
  Watch,
  Mic,
  Settings,
  HelpCircle,
  BarChart2,
  ChevronRight,
  Award,
  Snowflake,
  Flower2,
  Sun,
  Leaf,
  MapPin,
  Compass,
} from 'lucide-react';
import { UserProfile, UserMetrics, ActivityEntry } from '../types.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import { getUiWellness } from '../i18n/uiWellnessI18n.ts';
import { getPlayBillingDict } from '../i18n/playBillingI18n.ts';
import {
  detectPlayBillingEnvironment,
  getPlaySubscriptionManageUrl,
  restorePlayBillingPurchases,
} from '../services/playBillingService.ts';
import { LanguageSelector } from './LanguageSelector.tsx';
import { SmartwatchSyncModal } from './SmartwatchSyncModal.tsx';
import { useDecor } from '../theme/DecorContext.tsx';
import {
  BlossomFlower,
  CornerFloralFlourish,
  FlowerGardenCluster,
} from './FloralDecorations.tsx';

interface ProfileViewProps {
  user: UserProfile;
  metrics: UserMetrics;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onAddActivity?: (activity: Omit<ActivityEntry, 'id'>) => void;
  onCancelSubscription?: () => void;
  onOpenPremium: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onOpenShare?: () => void;
  onOpenBadges?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  metrics,
  onUpdateUser,
  onAddActivity,
  onCancelSubscription,
  onOpenPremium,
  onOpenAuth,
  onLogout,
  isDarkMode,
  onOpenShare,
  onOpenBadges,
}) => {
  const { t, language, locale } = useLanguage();
  const w = getUiWellness(language);
  const pb = getPlayBillingDict(language);
  const {
    decorMode,
    setDecorMode,
    activeSeason,
    hemisphere,
    setHemisphereManual,
    detectHemisphereFromGps,
    isDetectingGps,
  } = useDecor();
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showFaq, setShowFaq] = useState(false);
  const [isWatchModalOpen, setIsWatchModalOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelSuccessMessage, setCancelSuccessMessage] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [portalNotice, setPortalNotice] = useState<string | null>(null);
  const [portalExternalUrl, setPortalExternalUrl] = useState<string | null>(null);
  const [playBillingAvailable, setPlayBillingAvailable] = useState(false);
  const [playRestoring, setPlayRestoring] = useState(false);

  useEffect(() => {
    let active = true;
    detectPlayBillingEnvironment(locale).then((env) => {
      if (active) setPlayBillingAvailable(env.available);
    });
    return () => {
      active = false;
    };
  }, [locale]);

  const isGooglePlayManaged =
    user.subscriptionProvider === 'google_play' ||
    (Boolean(user.isPremium) && playBillingAvailable && !user.subscriptionProvider);

  const bmiCategoryLabel =
    metrics.bmi < 18.5
      ? w.profileBmiCategories.underweight
      : metrics.bmi < 25
      ? w.profileBmiCategories.normal
      : metrics.bmi < 30
      ? w.profileBmiCategories.overweight
      : w.profileBmiCategories.obese;

  const handleConfirmUnsubscribe = async () => {
    setIsCancelling(true);
    try {
      await fetch('/api/stripe/cancel-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email }),
      });
    } catch (e) {
      console.warn('Erreur notification Stripe cancel:', e);
    } finally {
      if (onCancelSubscription) {
        onCancelSubscription();
      } else {
        onUpdateUser({ isPremium: false });
      }
      setIsCancelling(false);
      setShowCancelModal(false);
      setCancelSuccessMessage(w.profileCancelSuccess);
      setTimeout(() => {
        setCancelSuccessMessage(null);
      }, 5000);
    }
  };

  const handleOpenStripePortal = async () => {
    if (isGooglePlayManaged) {
      setPortalExternalUrl(getPlaySubscriptionManageUrl(user.playSubscriptionSku));
      return;
    }
    if (!user.email) {
      setPortalNotice(w.profilePortalMissingEmail);
      setTimeout(() => setPortalNotice(null), 3500);
      return;
    }
    setPortalLoading(true);
    setPortalNotice(null);
    setPortalExternalUrl(null);
    try {
      const res = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email }),
      });
      const data = await res.json();
      if (data.url) {
        let isInIframe = false;
        try {
          isInIframe = window.self !== window.top;
        } catch {
          isInIframe = true;
        }
        const isStandalone =
          window.matchMedia?.('(display-mode: standalone)').matches ||
          document.referrer.startsWith('android-app://');

        if (isInIframe || isStandalone) {
          setPortalExternalUrl(data.url);
        } else {
          window.location.assign(data.url);
        }
      } else {
        setPortalNotice(w.profilePortalUnavailable);
        setTimeout(() => setPortalNotice(null), 4000);
      }
    } catch (e) {
      setPortalNotice(w.profilePortalConnError);
      setTimeout(() => setPortalNotice(null), 4000);
    } finally {
      setPortalLoading(false);
    }
  };

  const handleRestorePlayPurchases = async () => {
    setPlayRestoring(true);
    setPortalNotice(null);
    try {
      const result = await restorePlayBillingPurchases(user.email);
      if (result.isPremium) {
        onUpdateUser({
          isPremium: true,
          subscriptionProvider: 'google_play',
          playSubscriptionSku: result.sku,
        });
        setPortalNotice(pb.googlePlayRestoreSuccess);
      } else if (result.found && result.verifyResult && !result.verifyResult.configured) {
        setPortalNotice(result.verifyResult.message || pb.googlePlayVerifyPending);
      } else {
        if (user.isPremium && user.subscriptionProvider === 'google_play' && result.verifyResult?.configured) {
          onUpdateUser({ isPremium: false });
        }
        setPortalNotice(pb.googlePlayRestoreNone);
      }
    } finally {
      setPlayRestoring(false);
      setTimeout(() => setPortalNotice(null), 4500);
    }
  };

  return (
    <div id="profile-view" className="space-y-6 pb-12">
      {/* Toast Notification of Cancellation */}
      {cancelSuccessMessage && (
        <div
          id="toast-unsubscribe-success"
          className="p-4 rounded-2xl bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{cancelSuccessMessage}</span>
          </div>
          <button
            onClick={() => setCancelSuccessMessage(null)}
            className="text-white/80 hover:text-white text-xs underline cursor-pointer ml-3"
          >
            {w.progressClose}
          </button>
        </div>
      )}

      {/* 1. Profile Header (Screen 6: Clara Martin) with Blossom */}
      <div className="flex items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white dark:border-slate-700 shadow-md bg-gradient-to-tr from-emerald-500 via-teal-400 to-amber-300 flex items-center justify-center text-white text-xl font-black relative">
            <span>{user.name ? user.name.charAt(0) : 'C'}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-black dark:text-white tracking-tight">
                {user.name ? (user.name.toLowerCase().includes('clara') ? 'Clara Martin' : user.name) : 'Clara Martin'}
              </h1>
              <BlossomFlower size={20} palette="pink" />
            </div>
            <span className="text-xs font-bold text-black dark:text-slate-300 block mt-0.5">
              {w.profileMemberSince}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('account-edit-form');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-[#DCE8DC] dark:border-slate-700 flex items-center justify-center text-black hover:text-[#1F6F43] transition-all cursor-pointer shadow-xs"
          title={w.profileSettingsTitle}
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* 2. Target Card */}
      <div
        id="target-goal-progress-card"
        className={`p-6 rounded-[28px] border relative overflow-hidden ${
          isDarkMode
            ? 'bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/30 border-rose-900/40'
            : 'bg-gradient-to-br from-white via-[#FFF8F8] to-[#FFF0F4] border-rose-200/80'
        } shadow-[0_4px_24px_rgba(244,63,94,0.06)] space-y-4`}
      >
        <CornerFloralFlourish className="opacity-70 dark:opacity-30" flip={true} />

        <div className="flex items-start justify-between relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-orange-400 text-white flex items-center justify-center text-2xl shrink-0 shadow-sm">
              🎯
            </div>
            <div>
              <span className="text-xs font-black text-black dark:text-slate-300 block">
                {w.profileMyGoal}
              </span>
              <h2 className="text-lg font-black text-black dark:text-white leading-tight flex items-center gap-1.5">
                <span>{w.profileGoalLose5}</span>
                <BlossomFlower size={16} palette="orchid" />
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('account-edit-form');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
            title={w.profileEditGoalTitle}
          >
            ✏️
          </button>
        </div>

        {/* Multi-color Vibrant Progress Bar */}
        <div className="w-full h-3 bg-rose-100/70 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500 rounded-full transition-all duration-700 shadow-2xs"
            style={{ width: '60%' }}
          />
        </div>

        <div className="text-right">
          <span className="text-xs font-extrabold text-[#78350F] dark:text-slate-300">
            {w.profileRemainingPrefix} <strong className="text-rose-600 dark:text-rose-400 font-black">{(2.5).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg</strong> ! 🌸🎉
          </span>
        </div>
      </div>

      {/* 3. Daily tips */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5">
          <span className="text-amber-500 text-sm">💡</span>
          <h3 className="text-sm font-black text-[#163321] dark:text-white">
            {w.profileDailyTipsTitle}
          </h3>
        </div>

        <div
          onClick={onOpenPremium}
          className={`p-4 rounded-[26px] border ${
            isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2ECE2]'
          } shadow-xs flex items-center justify-between gap-4 cursor-pointer hover:border-emerald-300 transition-all group`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 shadow-xs border border-[#E5EFE5]">
              <img
                src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=260&q=80"
                alt={w.profileDailyTipAlt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                loading="lazy"
              />
            </div>
            <p className="text-xs font-bold text-black dark:text-slate-200 leading-snug">
              {w.profileDailyTipText}
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#1F6F43] transition-colors shrink-0" />
        </div>
      </div>

      {/* 4. Menu Options List */}
      <div
        className={`divide-y divide-[#EDF3ED] dark:divide-slate-800 rounded-[26px] border ${
          isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#E2ECE2]'
        } shadow-xs overflow-hidden`}
      >
        {/* Subscription & Unsubscribe */}
        <div
          id="btn-profile-menu-subscription"
          onClick={() => {
            if (user.isPremium && !isGooglePlayManaged) {
              setShowCancelModal(true);
            } else {
              const el = document.getElementById('section-subscription-management');
              el?.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className="p-4 flex items-center justify-between gap-3 hover:bg-[#F9FCF9] dark:hover:bg-slate-800 transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <CreditCard className="w-5 h-5 text-[#1F6F43] dark:text-emerald-400 shrink-0" />
            <span className="text-sm font-black text-black dark:text-white truncate">
              {user.isPremium
                ? isGooglePlayManaged
                  ? pb.googlePlayManageBtn
                  : w.profileMenuUnsubscribe
                : w.profileMenuTrial}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {user.isPremium ? (
              <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                {isGooglePlayManaged ? pb.googlePlayTrustLeft : w.profileUnsubscribeBtn}
              </span>
            ) : (
              <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                {user.trialDaysRemaining <= 0 ? w.profilePaymentRequiredBadge : `${user.trialDaysRemaining}${w.profileDaysShort}`}
              </span>
            )}
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#1F6F43] transition-colors" />
          </div>
        </div>

        {/* My stats */}
        <div
          onClick={() => {
            const el = document.getElementById('metabolism-calculation-card');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="p-4 flex items-center justify-between hover:bg-[#F9FCF9] dark:hover:bg-slate-800 transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <BarChart2 className="w-5 h-5 text-[#1F6F43] dark:text-emerald-400" />
            <span className="text-sm font-black text-black dark:text-white">
              {w.profileMyStats}
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#1F6F43] transition-colors" />
        </div>

        {/* My settings */}
        <div
          onClick={() => {
            const el = document.getElementById('account-edit-form');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="p-4 flex items-center justify-between hover:bg-[#F9FCF9] dark:hover:bg-slate-800 transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5 text-[#1F6F43] dark:text-emerald-400" />
            <span className="text-sm font-black text-black dark:text-white">
              {w.profileMySettings}
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#1F6F43] transition-colors" />
        </div>

        {/* Badges & Reminders */}
        {onOpenBadges && (
          <div
            onClick={onOpenBadges}
            className="p-4 flex items-center justify-between hover:bg-[#F9FCF9] dark:hover:bg-slate-800 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-[#1F6F43] dark:text-emerald-400" />
              <span className="text-sm font-black text-black dark:text-white">
                {w.profileBadgesAndReminders}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#1F6F43] transition-colors" />
          </div>
        )}

        {/* FAQ & Help */}
        <div>
          <button
            type="button"
            onClick={() => setShowFaq((prev) => !prev)}
            className="w-full p-4 flex items-center justify-between hover:bg-[#F9FCF9] dark:hover:bg-slate-800 transition-colors cursor-pointer group text-left"
          >
            <div className="flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-[#1F6F43] dark:text-emerald-400" />
              <span className="text-sm font-black text-black dark:text-white">
                {w.profileFaqHelp}
              </span>
            </div>
            <ChevronRight
              className={`w-4 h-4 text-slate-400 group-hover:text-[#1F6F43] transition-transform ${
                showFaq ? 'rotate-90 text-[#1F6F43]' : ''
              }`}
            />
          </button>
          {showFaq && (
            <div className="px-4 pb-4 pt-1 text-xs text-slate-600 dark:text-slate-300 space-y-2.5 bg-[#F9FCF9] dark:bg-slate-800/40">
              <p>
                <strong>{w.profileFaq1Title}</strong> {w.profileFaq1Body}
              </p>
              <p>
                <strong>{w.profileFaq2Title}</strong> {w.profileFaq2Body}
              </p>
              <p>
                <strong>{w.profileFaq3Title}</strong> {w.profileFaq3Body}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Subscription & Billing Management Card */}
      <div
        id="section-subscription-management"
        className={`p-5 sm:p-6 rounded-3xl border ${
          isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        } shadow-sm space-y-4`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-emerald-500/20 to-teal-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
                {w.profileSubTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {w.profileSubSubtitle}
              </p>
            </div>
          </div>

          <span
            className={`text-xs font-black px-3 py-1 rounded-full self-start sm:self-auto uppercase tracking-wider ${
              user.isPremium
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                : user.trialDaysRemaining <= 0
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
            }`}
          >
            {user.isPremium
              ? w.profileStatusPremium
              : user.trialDaysRemaining <= 0
              ? w.profileStatusPaymentRequired
              : `${w.profileStatusTrial} (${user.trialDaysRemaining}${w.profileDaysShort})`}
          </span>
        </div>

        {portalNotice && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs">
            {portalNotice}
          </div>
        )}

        {portalExternalUrl && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-bold text-emerald-900 dark:text-emerald-200">
              {isGooglePlayManaged ? pb.googlePlaySubPortalReady : w.profilePortalReady}
            </span>
            <a
              id="link-open-stripe-portal"
              href={portalExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black transition-colors"
            >
              <span>
                {isGooglePlayManaged ? pb.googlePlayOpenPlayStoreBtn : w.profileOpenPortalBtn}
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {user.isPremium ? (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {isGooglePlayManaged ? (
                <>
                  <a
                    id="btn-profile-manage-google-play"
                    href={getPlaySubscriptionManageUrl(user.playSubscriptionSku)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 border-2 border-emerald-300 dark:border-emerald-800 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs"
                  >
                    <ExternalLink className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    {pb.googlePlayManageBtn}
                  </a>

                  {playBillingAvailable && (
                    <button
                      type="button"
                      id="btn-profile-sync-google-play"
                      onClick={handleRestorePlayPurchases}
                      disabled={playRestoring}
                      className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      {playRestoring ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RotateCcw className="w-4 h-4 text-slate-400" />
                      )}
                      {pb.googlePlayRestoreBtn}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    id="btn-profile-unsubscribe"
                    onClick={() => setShowCancelModal(true)}
                    className="px-5 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-2 border-rose-300 dark:border-rose-800 font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xs"
                  >
                    <XCircle className="w-4 h-4 text-rose-500" />
                    {w.profileUnsubscribeFullBtn}
                  </button>

                  <button
                    id="btn-profile-stripe-portal"
                    onClick={handleOpenStripePortal}
                    disabled={portalLoading}
                    className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    {portalLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ExternalLink className="w-4 h-4 text-slate-400" />
                    )}
                    {w.profileManageInvoicesBtn}
                  </button>
                </>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  {w.profilePlanLabel}
                </span>
                <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-amber-500 fill-amber-500" />
                  {w.profilePlanName}
                </div>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold block">
                  {w.profilePlanPrice}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  {w.profileBillingStatusLabel}
                </span>
                <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  {isGooglePlayManaged ? pb.googlePlayTrustLeft : w.profileStripeSecure}
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block">
                  {isGooglePlayManaged ? pb.googlePlayActiveNote : w.profileCancelOneClick}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 text-xs text-slate-700 dark:text-slate-300">
              <p>
                <strong>{w.profileYourRightsTitle}</strong>{' '}
                {isGooglePlayManaged ? pb.googlePlayCancelNote : w.profileYourRightsBody}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                {user.trialDaysRemaining <= 0
                  ? w.profileTrialEndedTitle
                  : `${w.profileTrialOngoingPrefix} (${user.trialDaysRemaining} ${user.trialDaysRemaining > 1 ? w.profileDayPlural : w.profileDaySingular})`}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user.trialDaysRemaining <= 0
                  ? w.profileTrialEndedDesc
                  : w.profileTrialOngoingDesc}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 w-full sm:w-auto">
              <button
                id="btn-subscribe-cta-profile"
                onClick={onOpenPremium}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md hover:opacity-95 cursor-pointer transition-transform active:scale-95"
              >
                <Crown className="w-4 h-4 text-amber-300 fill-amber-300" />
                {user.trialDaysRemaining <= 0
                  ? w.profilePayToContinueBtn
                  : w.profileActivatePremiumBtn}
              </button>

              {playBillingAvailable && (
                <button
                  type="button"
                  id="btn-profile-restore-google-play"
                  onClick={handleRestorePlayPurchases}
                  disabled={playRestoring}
                  className="px-4 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
                >
                  {playRestoring ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RotateCcw className="w-3.5 h-3.5" />
                  )}
                  <span>{pb.googlePlayRestoreBtn}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Metabolism & Targets Hero Card */}
      <div
        id="metabolism-calculation-card"
        className={`p-6 rounded-3xl border ${
          isDarkMode
            ? 'bg-slate-900 border-slate-800 text-white'
            : 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white'
        } shadow-md space-y-4`}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-black text-lg flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            {w.profileMetabolismTitle}
          </h3>
          <span className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full uppercase tracking-wider">
            {w.profileMifflinBadge}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider block text-emerald-100">
              {w.profileBmrLabel}
            </span>
            <span className="text-2xl font-black">{metrics.bmr} kcal</span>
            <span className="text-[9px] block text-emerald-100">{w.profileBmrSub}</span>
          </div>

          <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider block text-emerald-100">
              {w.profileTdeeLabel}
            </span>
            <span className="text-2xl font-black">{metrics.tdee} kcal</span>
            <span className="text-[9px] block text-emerald-100">{w.profileTdeeSub}</span>
          </div>

          <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider block text-emerald-100">
              {w.profileTargetDeficitLabel}
            </span>
            <span className="text-2xl font-black text-amber-300">{metrics.targetCalories} kcal</span>
            <span className="text-[9px] block text-emerald-100">{w.profileTargetDeficitSub}</span>
          </div>

          <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider block text-emerald-100">
              {w.profileBmiLabel}
            </span>
            <span className="text-2xl font-black">{metrics.bmi}</span>
            <span className="text-[9px] block text-emerald-100">{bmiCategoryLabel}</span>
          </div>
        </div>
      </div>

      {/* Editable Personal Form Card */}
      <div
        id="account-edit-form"
        className={`p-6 rounded-3xl border ${
          isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        } shadow-sm space-y-6`}
      >
        <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <User className="w-5 h-5 text-emerald-600" />
          {w.profilePersonalInfoTitle}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">{w.profileFieldName}</label>
            <input
              id="profile-input-name"
              type="text"
              value={user.name}
              onChange={(e) => onUpdateUser({ name: e.target.value })}
              className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">{w.profileFieldAge}</label>
            <input
              id="profile-input-age"
              type="number"
              value={user.age}
              onChange={(e) => onUpdateUser({ age: parseInt(e.target.value, 10) || 30 })}
              className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">{w.profileFieldSex}</label>
            <select
              id="profile-select-sex"
              value={user.sex}
              onChange={(e) => onUpdateUser({ sex: e.target.value as 'femme' | 'homme' })}
              className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <option value="femme">{w.profileSexFemale}</option>
              <option value="homme">{w.profileSexMale}</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">{w.profileFieldHeight}</label>
            <input
              id="profile-input-height"
              type="number"
              value={user.heightCm}
              onChange={(e) => onUpdateUser({ heightCm: parseInt(e.target.value, 10) || 165 })}
              className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">{w.profileFieldCurrentWeight}</label>
            <input
              id="profile-input-current-weight"
              type="number"
              step="0.1"
              value={user.currentWeightKg}
              onChange={(e) => onUpdateUser({ currentWeightKg: parseFloat(e.target.value) || 70 })}
              className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">{w.profileFieldTargetWeight}</label>
            <input
              id="profile-input-target-weight"
              type="number"
              step="0.1"
              value={user.targetWeightKg}
              onChange={(e) => onUpdateUser({ targetWeightKg: parseFloat(e.target.value) || 65 })}
              className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">{w.profileFieldActivity}</label>
            <select
              id="profile-select-activity"
              value={user.activityLevel}
              onChange={(e) => onUpdateUser({ activityLevel: e.target.value as any })}
              className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <option value="sedentaire">{w.profileActSedentary}</option>
              <option value="legerement_actif">{w.profileActLight}</option>
              <option value="moderement_actif">{w.profileActModerate}</option>
              <option value="tres_actif">{w.profileActVery}</option>
              <option value="extremement_actif">{w.profileActExtreme}</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">{w.profileFieldGoal}</label>
            <select
              id="profile-select-goal"
              value={user.goal}
              onChange={(e) => onUpdateUser({ goal: e.target.value as any })}
              className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <option value="perdre">{w.profileGoalLose}</option>
              <option value="maintenir">{w.profileGoalMaintain}</option>
              <option value="prendre">{w.profileGoalGain}</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">
              {w.profileFieldDiet}
            </label>
            <select
              id="profile-select-dietary-preference"
              value={user.dietaryPreference || 'standard'}
              onChange={(e) => onUpdateUser({ dietaryPreference: e.target.value })}
              className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <option value="standard">{w.profileDietStandard}</option>
              <option value="sans_gluten">{w.profileDietGlutenFree}</option>
              <option value="vegetarien">{w.profileDietVegetarian}</option>
              <option value="vegan">{w.profileDietVegan}</option>
              <option value="pescetarien">{w.profileDietPescatarian}</option>
              <option value="keto">{w.profileDietKeto}</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">{w.profileFieldWaterTarget}</label>
            <input
              id="profile-input-water-target"
              type="number"
              step="250"
              value={user.waterTargetMl}
              onChange={(e) => onUpdateUser({ waterTargetMl: parseInt(e.target.value, 10) || 2000 })}
              className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">{w.profileFieldStepTarget}</label>
            <input
              id="profile-input-step-target"
              type="number"
              step="500"
              min="1000"
              max="50000"
              value={user.stepTarget || 10000}
              onChange={(e) => onUpdateUser({ stepTarget: parseInt(e.target.value, 10) || 10000 })}
              className={`w-full p-3 rounded-xl border text-sm font-bold outline-none ${
                isDarkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
              }`}
            />
            <span className="text-[11px] text-slate-400 mt-1 block">
              {w.profileStepRecommended}
            </span>
          </div>
        </div>
      </div>

      {/* Account Status Card */}
      <div
        className={`p-6 rounded-3xl border ${
          isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        } shadow-sm space-y-4`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
              {w.profileAccountStatusTitle}
            </h3>
          </div>
          <span
            className={`text-xs font-black px-3 py-1 rounded-full flex items-center gap-1.5 self-start sm:self-auto border ${
              !user.isPremium && user.trialDaysRemaining <= 0
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800'
            }`}
          >
            <span>
              {user.isPremium
                ? w.profileBadgePremiumActive
                : user.trialDaysRemaining <= 0
                ? w.profileBadgeTrialExpired
                : `⏱️ ${user.trialDaysRemaining} ${w.profileBadgeTrialDaysLeft}`}
            </span>
          </span>
        </div>

        {/* Live Visual Countdown Progress Box */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-emerald-50 to-teal-50 dark:from-slate-800 dark:via-slate-850 dark:to-slate-800 border border-amber-200/80 dark:border-slate-700 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <span>{w.profileCountdownLabel}</span>
            </span>
            <strong
              className={`font-black ${
                !user.isPremium && user.trialDaysRemaining <= 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-amber-700 dark:text-amber-300'
              }`}
            >
              {user.trialDaysRemaining <= 0
                ? w.profileCountdownExpired
                : `${w.profileCountdownDayWord} ${Math.max(1, 31 - user.trialDaysRemaining)} / 30 (${user.trialDaysRemaining} ${user.trialDaysRemaining > 1 ? w.profileDayPlural : w.profileDaySingular})`}
            </strong>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden shadow-inner">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                !user.isPremium && user.trialDaysRemaining <= 0
                  ? 'bg-gradient-to-r from-rose-500 to-amber-500'
                  : 'bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-500'
              }`}
              style={{
                width: `${Math.min(100, Math.max(5, Math.round(((30 - user.trialDaysRemaining) / 30) * 100)))}%`,
              }}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            {!user.isPremium && user.trialDaysRemaining <= 0 ? (
              <>
                <span className="font-bold text-rose-600 dark:text-rose-400">
                  {w.profileTrialExpiredWarning}
                </span>
                <button
                  type="button"
                  onClick={onOpenPremium}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs cursor-pointer transition-colors"
                >
                  {w.profilePayToContinueBtn}
                </button>
              </>
            ) : (
              <>
                <span>{w.profileTrialVerified}</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {w.profileZeroBilled}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Connected Watch Row */}
        <div
          id="row-connected-watch-settings"
          className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Watch className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <span>{w.profileWatchTitle}</span>
                {user.connectedWatch?.connected ? (
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full">
                    {user.connectedWatch.brand}
                  </span>
                ) : (
                  <span className="text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold px-2 py-0.5 rounded-full">
                    {w.profileWatchUnconfigured}
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {user.connectedWatch?.lastSync
                  ? `${w.profileWatchLastSync} ${user.connectedWatch.lastSync}`
                  : 'Apple Watch, Garmin, Galaxy Watch, Fitbit, Withings, Bluetooth BLE'}
              </div>
            </div>
          </div>

          <button
            type="button"
            id="btn-profile-manage-watch"
            onClick={() => setIsWatchModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer shrink-0 self-stretch sm:self-auto justify-center"
          >
            <Watch className="w-3.5 h-3.5" />
            <span>{user.connectedWatch?.connected ? w.profileWatchManageBtn : w.profileWatchConnectBtn}</span>
          </button>
        </div>

        {/* Automatic Voice Greeting Row */}
        <div
          id="row-voice-auto-greeting-settings"
          className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <span>{w.profileVoiceAutoTitle}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    user.autoVoiceGreeting !== false
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {user.autoVoiceGreeting !== false ? w.profileEnabled : w.profileDisabled}
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {w.profileVoiceAutoDesc}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="toggle-auto-voice-greeting"
                type="checkbox"
                checked={user.autoVoiceGreeting !== false}
                onChange={(e) => onUpdateUser({ autoVoiceGreeting: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-emerald-600"></div>
            </label>
          </div>
        </div>

        {/* Seasonal Decor & Hemisphere Selection Row */}
        <div
          id="row-seasonal-decor-settings"
          className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                {activeSeason === 'winter' ? (
                  <Snowflake className="w-5 h-5" />
                ) : activeSeason === 'summer' ? (
                  <Sun className="w-5 h-5" />
                ) : activeSeason === 'autumn' ? (
                  <Leaf className="w-5 h-5" />
                ) : (
                  <Flower2 className="w-5 h-5" />
                )}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {w.profileDecorTitle}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                  <span>{hemisphere === 'north' ? w.profileHemisphereNorth : w.profileHemisphereSouth}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeSeason === 'winter'
                      ? w.profileDecorWinter
                      : activeSeason === 'summer'
                      ? w.profileDecorSummer
                      : activeSeason === 'autumn'
                      ? w.profileDecorAutumn
                      : w.profileDecorSpring}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap self-stretch sm:self-auto">
              <button
                id="btn-detect-gps-hemisphere"
                type="button"
                disabled={isDetectingGps}
                onClick={async () => {
                  setGpsError(null);
                  const res = await detectHemisphereFromGps();
                  if (!res.ok) {
                    setGpsError(w.profileGpsDenied);
                  }
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shadow-xs transition-all cursor-pointer"
              >
                {isDetectingGps ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                ) : (
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{isDetectingGps ? w.profileGpsDetecting : w.profileDetectGpsBtn}</span>
              </button>

              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <button
                  id="btn-hemisphere-north"
                  type="button"
                  onClick={() => {
                    setGpsError(null);
                    setHemisphereManual('north');
                  }}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    hemisphere === 'north'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {w.profileHemisphereNorth}
                </button>
                <button
                  id="btn-hemisphere-south"
                  type="button"
                  onClick={() => {
                    setGpsError(null);
                    setHemisphereManual('south');
                  }}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    hemisphere === 'south'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {w.profileHemisphereSouth}
                </button>
              </div>
            </div>
          </div>

          {gpsError && (
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              {gpsError}
            </p>
          )}

          {/* Auto + 4-Season Decor Selector */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
            <button
              id="btn-decor-auto"
              type="button"
              onClick={() => setDecorMode('auto')}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                decorMode === 'auto'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-teal-400'
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>{w.profileDecorAuto}</span>
            </button>
            <button
              id="btn-decor-spring"
              type="button"
              onClick={() => setDecorMode('spring')}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                decorMode === 'spring'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-emerald-400'
              }`}
            >
              <Flower2 className="w-3.5 h-3.5 shrink-0" />
              <span>{w.profileDecorSpring}</span>
            </button>
            <button
              id="btn-decor-summer"
              type="button"
              onClick={() => setDecorMode('summer')}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                decorMode === 'summer'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-amber-400'
              }`}
            >
              <Sun className="w-3.5 h-3.5 shrink-0" />
              <span>{w.profileDecorSummer}</span>
            </button>
            <button
              id="btn-decor-autumn"
              type="button"
              onClick={() => setDecorMode('autumn')}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                decorMode === 'autumn'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-orange-400'
              }`}
            >
              <Leaf className="w-3.5 h-3.5 shrink-0" />
              <span>{w.profileDecorAutumn}</span>
            </button>
            <button
              id="btn-decor-winter"
              type="button"
              onClick={() => setDecorMode('winter')}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                decorMode === 'winter'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-sky-400'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5 shrink-0" />
              <span>{w.profileDecorWinter}</span>
            </button>
          </div>
        </div>

        {/* Language Selection Row */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {t('profileLanguage')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {w.profileLangSubtitle}
              </div>
            </div>
          </div>
          <LanguageSelector variant="full" />
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {user.name} {user.email ? `(${user.email})` : ''}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {user.isLoggedIn ? w.profileAccountSynced : w.profileGuestMode}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {user.isLoggedIn ? (
              <button
                id="btn-account-logout"
                onClick={onLogout}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {t('profileLogout')}
              </button>
            ) : (
              <button
                id="btn-account-open-signup"
                onClick={onOpenAuth}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {w.profileCreateAccount}
              </button>
            )}
            <a
              id="link-privacy-policy"
              href="/privacy.html"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700"
            >
              {t('profilePrivacy')}
            </a>
            <a
              id="link-delete-account"
              href="/delete-account.html"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              {t('profileDeleteAccount')}
            </a>
          </div>

          {/* Mention L'ESCAPADE DE JOS */}
          <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              {w.profileCreatorCredit} <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold uppercase">L'ESCAPADE DE JOS</strong>
            </span>
            <span className="text-[11px] opacity-75 font-semibold">NutriCoach</span>
          </div>
        </div>
      </div>

      {/* Unsubscribe Confirmation Modal */}
      {showCancelModal && (
        <div
          id="modal-unsubscribe-confirm"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in"
        >
          <div
            className={`w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain p-5 sm:p-6 rounded-3xl border shadow-2xl relative space-y-5 my-auto ${
              isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="text-center space-y-1.5">
              <h3 className="text-lg font-black">{w.profileCancelModalTitle}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {w.profileCancelModalQuestion}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs space-y-2 text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>{w.profileCancelPerk1Title}</strong> {w.profileCancelPerk1Body}</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>{w.profileCancelPerk2Title}</strong> {w.profileCancelPerk2Body}</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span><strong>{w.profileCancelPerk3Title}</strong> {w.profileCancelPerk3Body}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                id="btn-cancel-unsubscribe-modal"
                onClick={() => setShowCancelModal(false)}
                className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs cursor-pointer transition-colors"
              >
                {w.profileKeepSubBtn}
              </button>

              <button
                id="btn-confirm-unsubscribe-profile"
                onClick={handleConfirmUnsubscribe}
                disabled={isCancelling}
                className="flex-1 py-3 px-4 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50 shadow-md"
              >
                {isCancelling ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {w.profileCancellingBtn}
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    {w.profileConfirmUnsubBtn}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Smartwatch Sync Modal */}
      <SmartwatchSyncModal
        isOpen={isWatchModalOpen}
        onClose={() => setIsWatchModalOpen(false)}
        user={user}
        onUpdateUser={onUpdateUser}
        onAddActivity={onAddActivity || (() => {})}
        isDarkMode={isDarkMode}
      />
    </div>
  );
};
