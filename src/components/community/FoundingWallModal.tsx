import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Trophy,
  Crown,
  Share2,
  Download,
  Copy,
  Check,
  Sparkles,
  Flame,
  ArrowLeft,
  ShieldCheck,
  ExternalLink,
  Users
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useModalBackNavigation } from '../../hooks/useModalBackNavigation';
import {
  streakHabitService,
  FoundingMember
} from '../../services/streakHabitService';

interface FoundingWallModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: any;
}

export const FoundingWallModal: React.FC<FoundingWallModalProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  useModalBackNavigation(isOpen, onClose);

  const [copiedLink, setCopiedLink] = useState(false);
  const [showStoryPreview, setShowStoryPreview] = useState(false);
  const [downloadingImg, setDownloadingImg] = useState(false);

  const [wallData, setWallData] = useState(() =>
    streakHabitService.getFoundingMembers(currentUser)
  );

  useEffect(() => {
    if (!isOpen) return;
    streakHabitService.fetchLiveFoundingMembers(currentUser).then((res) => {
      setWallData(res);
    });
  }, [isOpen, currentUser]);

  const { members, claimedCount, userBadgeNumber, isUserClaimed } = wallData;

  if (!isOpen) return null;

  const handleClaimSpot = () => {
    streakHabitService.claimFoundingBadge(currentUser);
    setWallData(streakHabitService.getFoundingMembers(currentUser));
    confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
    setShowStoryPreview(true);
  };

  const handleCopyInvite = async () => {
    const text = `🏆 I just claimed my official Founding Member spot on Offlo! Join the first 100 pioneers organizing work smarter: https://offlo.techorbitpvt.com`;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `🏆 I claimed my Founding Member badge on Offlo (#First100)! Only a few spots left to be immortalized on the Offlo Hall of Fame: https://offlo.techorbitpvt.com`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleDownloadStoryCard = () => {
    setDownloadingImg(true);
    // Draw high-resolution 1080x1920 9:16 vertical story graphic
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      setDownloadingImg(false);
      return;
    }

    // 1. Dark luxury background gradient
    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#060913');
    grad.addColorStop(0.5, '#0c1322');
    grad.addColorStop(1, '#05070f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // 2. Ambient gold circular glow
    const glow = ctx.createRadialGradient(540, 720, 50, 540, 720, 500);
    glow.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1080, 1920);

    // 3. Gold Card Container
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(90, 200, 900, 1480);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(94, 204, 892, 1472);

    // 4. Header Badge
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 OFFLO FIRST 100 FOUNDING PASS', 540, 320);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '28px sans-serif';
    ctx.fillText('OFFICIAL HALL OF FAME INDUCTION', 540, 375);

    // 5. Member Number
    const myBadge = userBadgeNumber || '#042';
    ctx.fillStyle = '#f59e0b';
    ctx.font = '900 130px sans-serif';
    ctx.fillText(myBadge, 540, 580);

    // 6. Avatar Circle
    ctx.beginPath();
    ctx.arc(540, 820, 130, 0, Math.PI * 2);
    ctx.fillStyle = currentUser?.color || '#7c3aed';
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 8;
    ctx.stroke();

    // 7. Avatar Initials
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 96px sans-serif';
    ctx.fillText(currentUser?.initials || 'OP', 540, 855);

    // 8. User Name
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(currentUser?.name || 'Founding Pioneer', 540, 1050);

    // 9. Verified Genesis Subtitle
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('✔ VERIFIED GENESIS MEMBER', 540, 1120);

    // 10. Perks list
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '32px sans-serif';
    ctx.fillText('• Permanent Gold Badge on Profile', 540, 1240);
    ctx.fillText('• Direct Feature Voting Influence', 540, 1300);
    ctx.fillText('• Lifetime Free Cloud Sync & AI Supercharge', 540, 1360);

    // 11. Footer call to action
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('offlo.techorbitpvt.com', 540, 1550);

    ctx.fillStyle = '#64748b';
    ctx.font = '28px sans-serif';
    ctx.fillText('The Workspace for Relentless Builders', 540, 1600);

    // Export as PNG
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `Offlo-Founding-Member-${myBadge.replace('#', '')}.png`;
    a.click();
    setDownloadingImg(false);
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#0b0f19] border border-amber-500/30 rounded-t-3xl sm:rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden text-slate-100 shadow-2xl relative">
        {/* Top Gold Ambient Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-28 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-[#0e1424] shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              title="Close"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-amber-950 font-bold shadow-lg shadow-amber-500/20">
              <Trophy className="w-5 h-5 fill-amber-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Offlo First 100</h3>
                <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Genesis Cohort
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Pehle 100 users ka official Hall of Fame • Permanent prestige
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto custom-card-scroll space-y-5 flex-1">
          {/* Banner: Spots Claimed Counter */}
          <div className="bg-gradient-to-r from-amber-950/40 via-amber-900/20 to-slate-900/80 border border-amber-500/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl relative overflow-hidden">
            <div className="space-y-1 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Flame className="w-4 h-4 fill-amber-400 text-amber-400 animate-pulse" />
                <span>Founding Spots Live Counter</span>
              </div>
              <h4 className="text-xl sm:text-2xl font-black text-white">
                {claimedCount} / 100 <span className="text-amber-400 font-bold text-base">Spots Claimed</span>
              </h4>
              <p className="text-xs text-slate-300 max-w-md">
                Once spot #100 is filled, the Genesis Hall of Fame is permanently locked. Each founding member gets an exclusive story pass and gold avatar badge!
              </p>
            </div>

            <div className="shrink-0 flex flex-col items-center gap-2 w-full sm:w-auto">
              {isUserClaimed ? (
                <div className="bg-amber-500/20 border border-amber-400/40 text-amber-300 px-4 py-2 rounded-xl text-center">
                  <p className="text-[11px] font-bold uppercase tracking-wider">Your Badge</p>
                  <p className="text-xl font-black text-white">{userBadgeNumber}</p>
                </div>
              ) : (
                <button
                  onClick={handleClaimSpot}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-amber-950 font-black text-xs transition-all shadow-lg shadow-amber-500/25 active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Crown className="w-4 h-4 fill-amber-950" />
                  <span>Claim My Founding Spot Free</span>
                </button>
              )}
            </div>
          </div>

          {/* Social Story Share Action Box */}
          <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Share Your Story Pass (WhatsApp & Instagram)</span>
                </h5>
                <p className="text-[11px] text-slate-400">
                  Brag your founding number to friends and invite them to claim before spots close.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadStoryCard}
                  disabled={downloadingImg}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border border-white/15"
                  title="Download 9:16 vertical image for story"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{downloadingImg ? 'Generating...' : 'Save Story Card'}</span>
                </button>

                <button
                  onClick={handleShareWhatsApp}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>WhatsApp Status</span>
                </button>

                <button
                  onClick={handleCopyInvite}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* First 100 Roster List */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>Founding Members Roster ({members.length})</span>
              </h5>
              <span className="text-[11px] text-amber-400 font-semibold">
                Permanent Legacy Record
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {members.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                    m.isCurrentUser
                      ? 'bg-amber-950/30 border-amber-500/50 shadow-md shadow-amber-500/10'
                      : 'bg-slate-900/60 border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-xs shrink-0 ring-2 ring-amber-400/50 shadow-xs relative"
                      style={{ backgroundColor: m.avatarColor }}
                    >
                      {m.initials}
                      <Crown className="w-3 h-3 text-amber-400 absolute -top-1 -right-1 fill-amber-400" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-white truncate">{m.name}</p>
                        {m.isCurrentUser && (
                          <span className="text-[9px] bg-amber-400 text-amber-950 font-black px-1.5 py-0.2 rounded-full">
                            YOU
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">{m.title}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-black text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-md border border-amber-400/20">
                      {m.badgeNumber}
                    </span>
                    <p className="text-[10px] text-slate-500 mt-0.5">{m.joinedDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
