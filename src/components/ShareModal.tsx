import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Users,
  Mail,
  Copy,
  Check,
  Shield,
  Trash2,
  Lock,
  RefreshCw,
  Link2,
  KeyRound,
  Eye,
  CheckCircle2,
  UserPlus,
  ArrowLeft,
  Share2,
  MoreVertical,
  Crown,
  Filter,
  UserCheck,
  AlertTriangle,
  ChevronDown,
  Edit3
} from 'lucide-react';
import { Member, Role, Board, Workspace } from '../types';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';
import { buildPublicShareUrl, triggerShare } from '../utils/shareUtils';
import { adGateService } from '../services/adGateService';
import { AdUnlockModal } from './AdUnlockModal';

interface ShareModalProps {
  board: Board;
  workspace: Workspace;
  members: Member[];
  currentUser?: Member;
  onInviteMember: (name: string, email: string, role: Role) => void;
  onRemoveMember: (memberId: string) => void;
  onUpdateRole: (memberId: string, role: Role) => void;
  onTransferOwnership?: (newOwnerId: string) => void;
  onFilterByMember?: (memberId: string) => void;
  onResendInvite?: (member: Member) => void;
  onUpdateBoard?: (board: Board) => void;
  onClose: () => void;
}

const generateSecureToken = (): string => {
  try {
    const array = new Uint8Array(12);
    window.crypto.getRandomValues(array);
    return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return (
      Math.random().toString(36).substring(2, 12) +
      Math.random().toString(36).substring(2, 12)
    );
  }
};

export const ShareModal: React.FC<ShareModalProps> = ({
  board,
  workspace,
  members,
  currentUser,
  onInviteMember,
  onRemoveMember,
  onUpdateRole,
  onTransferOwnership,
  onFilterByMember,
  onResendInvite,
  onUpdateBoard,
  onClose,
}) => {
  useModalBackNavigation(true, onClose);

  // Swipe-down to dismiss on mobile devices
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY !== null) {
      const diffY = e.changedTouches[0].clientY - touchStartY;
      if (diffY > 75) {
        onClose();
      }
    }
    setTouchStartY(null);
  };

  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role>('Member');
  const [copiedLink, setCopiedLink] = useState(false);

  // Collaborator search, action toasts & "..." menus
  const [collaboratorSearch, setCollaboratorSearch] = useState('');
  const [activeMenuMemberId, setActiveMenuMemberId] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    type: 'remove' | 'transfer_owner';
    member: Member;
  } | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const [isAdUnlockModalOpen, setIsAdUnlockModalOpen] = useState(false);
  const [pendingInvite, setPendingInvite] = useState<{ name: string; email: string; role: Role } | null>(null);

  const memberLimitInfo = adGateService.getMemberLimitInfo(workspace.id, members.length);

  const handleMemberUnlocked = () => {
    setIsAdUnlockModalOpen(false);
    if (pendingInvite) {
      onInviteMember(pendingInvite.name, pendingInvite.email, pendingInvite.role);
      setPendingInvite(null);
      setEmailInput('');
      setNameInput('');
    }
  };

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenuMemberId(null);
      }
    };
    if (activeMenuMemberId) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeMenuMemberId]);

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3200);
  };

  // Secure Token & Link Sharing State
  const [shareToken, setShareToken] = useState<string>(() => {
    return board.shareToken || generateSecureToken();
  });
  const [shareRole, setShareRole] = useState<Role>(() => {
    return board.shareRole || 'Member';
  });
  const [shareEnabled, setShareEnabled] = useState<boolean>(() => {
    return board.shareEnabled !== false;
  });
  const [tokenResetNotice, setTokenResetNotice] = useState<string | null>(null);

  // Synchronize generated token to board state if not already set, and promote private board to workspace visibility for collaboration
  useEffect(() => {
    if (onUpdateBoard && (!board.shareToken || board.visibility === 'private')) {
      onUpdateBoard({
        ...board,
        visibility: board.visibility === 'private' ? 'workspace' : board.visibility,
        shareToken,
        shareRole,
        shareEnabled,
      });
    }
  }, []);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    const name = nameInput.trim() || emailInput.split('@')[0];

    if (memberLimitInfo.isLocked) {
      setPendingInvite({ name, email: emailInput.trim(), role: selectedRole });
      setIsAdUnlockModalOpen(true);
      return;
    }

    onInviteMember(name, emailInput.trim(), selectedRole);
    setEmailInput('');
    setNameInput('');
  };

  // Build canonical public share URL that works on mobile devices and across networks
  const secureShareUrl = buildPublicShareUrl({
    join: 'board',
    bid: board.id,
    ws: workspace.id,
    role: shareRole,
    token: shareToken,
  });

  const handleShareClick = async () => {
    const result = await triggerShare({
      title: `Join "${board.title}" on Offlo`,
      text: `Join the "${board.title}" Kanban board on Offlo: ${secureShareUrl}\n(Tap to open directly in the Offlo Android App!)`,
      url: secureShareUrl,
      dialogTitle: `Share "${board.title}" Board`,
    });
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleCopyLink = async () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(secureShareUrl);
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleRegenerateToken = () => {
    const newToken = generateSecureToken();
    setShareToken(newToken);
    setTokenResetNotice('New secure token generated! All previous shared links have been revoked.');
    setTimeout(() => setTokenResetNotice(null), 3500);

    if (onUpdateBoard) {
      onUpdateBoard({
        ...board,
        visibility: board.visibility === 'private' ? 'workspace' : board.visibility,
        shareToken: newToken,
        shareRole,
        shareEnabled,
      });
    }
  };

  const handleRoleChange = (newRole: Role) => {
    setShareRole(newRole);
    if (onUpdateBoard) {
      onUpdateBoard({
        ...board,
        visibility: board.visibility === 'private' ? 'workspace' : board.visibility,
        shareToken,
        shareRole: newRole,
        shareEnabled,
      });
    }
  };

  const handleToggleShare = (enabled: boolean) => {
    setShareEnabled(enabled);
    if (onUpdateBoard) {
      onUpdateBoard({
        ...board,
        visibility: enabled && board.visibility === 'private' ? 'workspace' : board.visibility,
        shareToken,
        shareRole,
        shareEnabled: enabled,
      });
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        className="bg-[#FAF8F5] border border-stone-200/90 rounded-t-3xl sm:rounded-2xl w-full max-w-xl shadow-2xl text-stone-800 flex flex-col max-h-[94vh] sm:max-h-[90vh] overflow-hidden overscroll-contain animate-in slide-in-from-bottom-8 sm:zoom-in-95 pb-safe"
      >
        {/* Mobile Swipe Grab Handle */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="sm:hidden w-full pt-3 pb-1 flex justify-center cursor-grab active:cursor-grabbing bg-[#F5F1EB]"
        >
          <div className="w-12 h-1.5 bg-stone-300 rounded-full" />
        </div>

        {/* Header */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="p-3 sm:p-5 pb-2 sm:pb-3 border-b border-stone-200/80 flex items-center justify-between bg-[#F5F1EB]"
        >
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            {/* Dedicated In-App Back Button */}
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-stone-700 bg-white hover:bg-stone-100 active:scale-95 rounded-lg transition-all cursor-pointer border border-stone-200 shadow-xs shrink-0"
              title="Back (Esc / Swipe down)"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>

            <div className="w-8 h-8 rounded-lg bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 shrink-0 shadow-xs">
              <Users className="w-4 h-4" />
            </div>
            <div className="truncate">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-1.5 truncate">
                <span>Share Board & Collaborate</span>
              </h3>
              <p className="text-xs text-stone-500 truncate">
                <span className="text-stone-800 font-semibold">{board.title}</span> • {workspace.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 p-1.5 rounded-lg hover:bg-stone-200/50 cursor-pointer transition shrink-0"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto custom-card-scroll flex-1">
          {/* 1. Direct Teammate Invite via Email */}
          <form onSubmit={handleInvite} className="space-y-3 bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-600" />
                  <span>Invite Teammate via Email</span>
                </p>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  memberLimitInfo.isLocked
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}>
                  {memberLimitInfo.currentCount}/{memberLimitInfo.totalLimit} {memberLimitInfo.isLocked ? '• Video Ad 🔓' : 'Members'}
                </span>
              </div>
              <span className="text-[11px] text-stone-400 font-medium">Direct Invitation</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="email"
                placeholder="Teammate email..."
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                required
                className="bg-white text-xs text-stone-900 px-3 py-2 rounded-lg border border-stone-300 outline-none focus:border-blue-500 transition placeholder:text-stone-400 shadow-xs"
              />
              <input
                type="text"
                placeholder="Full name (optional)..."
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="bg-white text-xs text-stone-900 px-3 py-2 rounded-lg border border-stone-300 outline-none focus:border-blue-500 transition placeholder:text-stone-400 shadow-xs"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-stone-500 font-medium">Role:</span>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as Role)}
                  className="bg-stone-50 text-xs text-stone-800 px-2.5 py-1.5 rounded-lg border border-stone-300 outline-none cursor-pointer"
                >
                  <option value="Admin">Admin (Can edit board & manage members)</option>
                  <option value="Member">Member (Can edit cards & lists)</option>
                  <option value="Viewer">Viewer (Can comment and view)</option>
                </select>
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors shadow-xs cursor-pointer flex items-center gap-1.5 ml-auto"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Send Invite</span>
              </button>
            </div>
          </form>

          {/* 2. Robust & Secure Board Link Sharing */}
          <div className="space-y-3 bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <Link2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-900">Anyone with the secure link</p>
                  <p className="text-[11px] text-stone-500">
                    {shareEnabled
                      ? 'Anyone with this unique token link can access this board'
                      : 'Link sharing paused • Only email collaborators have access'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {shareEnabled && (
                  <div className="flex items-center gap-1 bg-stone-50 px-2 py-1 rounded-lg border border-stone-200 text-xs">
                    <span className="text-[11px] text-stone-500">Access:</span>
                    <select
                      value={shareRole}
                      onChange={(e) => handleRoleChange(e.target.value as Role)}
                      className="bg-transparent text-xs text-blue-700 font-semibold outline-none cursor-pointer"
                    >
                      <option value="Member">Member (Can Edit)</option>
                      <option value="Viewer">Viewer (Read Only)</option>
                      <option value="Admin">Admin (Full Control)</option>
                    </select>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleToggleShare(!shareEnabled)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition cursor-pointer border ${
                    shareEnabled
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200/70'
                      : 'bg-stone-100 text-stone-600 border-stone-300 hover:text-stone-900'
                  }`}
                >
                  {shareEnabled ? 'Active' : 'Disabled'}
                </button>
              </div>
            </div>

            {shareEnabled ? (
              <>
                {/* Full Secure URL Display & Copy Button */}
                <div className="flex items-center gap-2 bg-stone-50 p-1.5 pl-3 rounded-xl border border-stone-200 group focus-within:border-blue-500 shadow-2xs">
                  <input
                    type="text"
                    readOnly
                    value={secureShareUrl}
                    className="w-full bg-transparent text-xs text-stone-800 font-mono outline-none truncate select-all"
                    title="Click to copy full secure board invite URL"
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                  />
                  <button
                    type="button"
                    onClick={handleShareClick}
                    className="shrink-0 text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 transition cursor-pointer shadow-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                    title="Share via Apps or Contacts"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={`shrink-0 text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition cursor-pointer shadow-xs ${
                      copiedLink
                        ? 'bg-emerald-600 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Security & Token Management bar */}
                <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1 flex-wrap gap-2">
                  <div className="flex items-center gap-1.5 text-stone-500">
                    <Lock className="w-3 h-3 text-amber-500" />
                    <span className="flex items-center gap-1">
                      <span>Tokenized URL • Direct App Launch enabled</span>
                      <span className="bg-blue-100 text-blue-700 font-bold px-1.5 py-0.2 rounded text-[9px]">Android App Direct</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleRegenerateToken}
                    className="flex items-center gap-1 text-stone-500 hover:text-rose-600 transition cursor-pointer"
                    title="Generate a new token to invalidate all previously shared links"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Revoke & Reset Link</span>
                  </button>
                </div>

                {tokenResetNotice && (
                  <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-2 rounded-lg flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                    <span>{tokenResetNotice}</span>
                  </div>
                )}
              </>
            ) : (
              <div className="p-3 bg-stone-50 rounded-lg border border-dashed border-stone-300 text-center">
                <p className="text-xs text-stone-500">
                  Link sharing is currently disabled. Anyone clicking previously copied links will not be able to join.
                </p>
              </div>
            )}
          </div>

          {/* 3. Existing Workspace & Board Collaborators */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Workspace & Board Collaborators ({members.length})
              </p>
              {actionToast && (
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md animate-in fade-in">
                  ✓ {actionToast}
                </span>
              )}
            </div>

            {/* Search if more than 3 members */}
            {members.length > 3 && (
              <div className="mb-2">
                <input
                  type="text"
                  placeholder="Filter collaborators by name or email..."
                  value={collaboratorSearch}
                  onChange={(e) => setCollaboratorSearch(e.target.value)}
                  className="w-full bg-white text-xs text-stone-800 px-3 py-1.5 rounded-lg border border-stone-200 outline-none focus:border-blue-500 transition placeholder:text-stone-400"
                />
              </div>
            )}

            <div className="space-y-2 max-h-60 overflow-y-auto custom-card-scroll pr-1">
              {members
                .filter((m) => {
                  if (!collaboratorSearch.trim()) return true;
                  const q = collaboratorSearch.toLowerCase();
                  return m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
                })
                .map((m) => {
                  const isOwner =
                    (workspace.ownerId && workspace.ownerId === m.id) ||
                    (!workspace.ownerId && (m.id === 'user-sa' || (m.role === 'Admin' && m.email === 'thesyedabubakkar@gmail.com')));
                  const isMe = currentUser
                    ? currentUser.id === m.id ||
                      (currentUser.email && currentUser.email.toLowerCase() === m.email.toLowerCase())
                    : false;

                  return (
                    <div
                      key={m.id}
                      className="relative flex items-center justify-between p-2.5 bg-white rounded-xl border border-stone-200/90 shadow-xs hover:border-stone-300 transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-xs relative"
                          style={{ backgroundColor: m.color }}
                        >
                          {m.initials}
                          {isOwner && (
                            <span
                              className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 text-amber-950 rounded-full flex items-center justify-center shadow-xs"
                              title="Workspace Owner"
                            >
                              <Crown className="w-2.5 h-2.5 stroke-[2.5]" />
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-xs font-semibold text-stone-900 truncate">{m.name}</p>
                            {isOwner && (
                              <span className="inline-flex items-center gap-0.5 bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                                <Crown className="w-2.5 h-2.5 text-amber-600" />
                                <span>Owner</span>
                              </span>
                            )}
                            {isMe && (
                              <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                                You
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-stone-500 truncate">{m.email}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Direct Role Selector */}
                        <select
                          value={m.role}
                          onChange={(e) => {
                            onUpdateRole(m.id, e.target.value as Role);
                            showToast(`Role updated to ${e.target.value}`);
                          }}
                          className={`text-xs font-semibold px-2 py-1 rounded-lg border outline-none cursor-pointer transition ${
                            m.role === 'Admin'
                              ? 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100'
                              : m.role === 'Member'
                              ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          }`}
                        >
                          <option value="Admin">Admin</option>
                          <option value="Member">Member</option>
                          <option value="Viewer">Viewer</option>
                        </select>

                        {/* "..." More Operations Menu Button */}
                        <button
                          type="button"
                          onClick={() => setActiveMenuMemberId(activeMenuMemberId === m.id ? null : m.id)}
                          className={`p-1.5 rounded-lg transition-all cursor-pointer border ${
                            activeMenuMemberId === m.id
                              ? 'bg-stone-200 text-stone-900 border-stone-300'
                              : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100 border-transparent hover:border-stone-200'
                          }`}
                          title="More collaborator operations..."
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Dropdown Menu Anchored to Row */}
                      {activeMenuMemberId === m.id && (
                        <div
                          ref={menuRef}
                          className="absolute right-2 top-11 z-50 w-60 bg-white rounded-xl shadow-xl border border-stone-200 py-1.5 text-xs text-stone-700 animate-in fade-in zoom-in-95"
                        >
                          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400 border-b border-stone-100 flex items-center justify-between">
                            <span>Permissions & Role</span>
                            <span className="font-semibold text-stone-600">{m.role}</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              onUpdateRole(m.id, 'Admin');
                              setActiveMenuMemberId(null);
                              showToast(`${m.name} is now an Admin`);
                            }}
                            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-purple-50 hover:text-purple-700 transition cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <Shield className="w-3.5 h-3.5 text-purple-600" />
                              <span>Set as Admin (Full Control)</span>
                            </span>
                            {m.role === 'Admin' && <Check className="w-3.5 h-3.5 text-purple-600" />}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onUpdateRole(m.id, 'Member');
                              setActiveMenuMemberId(null);
                              showToast(`${m.name} is now a Member`);
                            }}
                            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-blue-50 hover:text-blue-700 transition cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                              <span>Set as Member (Can Edit)</span>
                            </span>
                            {m.role === 'Member' && <Check className="w-3.5 h-3.5 text-blue-600" />}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onUpdateRole(m.id, 'Viewer');
                              setActiveMenuMemberId(null);
                              showToast(`${m.name} is now a Viewer`);
                            }}
                            className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <Eye className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Set as Viewer (Read Only)</span>
                            </span>
                            {m.role === 'Viewer' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                          </button>

                          <div className="h-px bg-stone-100 my-1" />

                          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                            More Operations
                          </div>

                          {onFilterByMember && (
                            <button
                              type="button"
                              onClick={() => {
                                onFilterByMember(m.id);
                                setActiveMenuMemberId(null);
                              }}
                              className="w-full text-left px-3 py-1.5 flex items-center gap-2 hover:bg-stone-50 transition cursor-pointer text-stone-700"
                            >
                              <Filter className="w-3.5 h-3.5 text-stone-500" />
                              <span>Filter cards by {m.name.split(' ')[0]}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={async () => {
                              if (navigator.clipboard) {
                                await navigator.clipboard.writeText(m.email);
                                showToast(`Copied ${m.email}`);
                              }
                              setActiveMenuMemberId(null);
                            }}
                            className="w-full text-left px-3 py-1.5 flex items-center gap-2 hover:bg-stone-50 transition cursor-pointer text-stone-700"
                          >
                            <Copy className="w-3.5 h-3.5 text-stone-500" />
                            <span>Copy email address</span>
                          </button>

                          {onResendInvite && (
                            <button
                              type="button"
                              onClick={() => {
                                onResendInvite(m);
                                showToast(`Invitation sent to ${m.email}`);
                                setActiveMenuMemberId(null);
                              }}
                              className="w-full text-left px-3 py-1.5 flex items-center gap-2 hover:bg-stone-50 transition cursor-pointer text-stone-700"
                            >
                              <Mail className="w-3.5 h-3.5 text-blue-500" />
                              <span>Resend invitation email</span>
                            </button>
                          )}

                          {onTransferOwnership && !isOwner && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveMenuMemberId(null);
                                setConfirmModal({ type: 'transfer_owner', member: m });
                              }}
                              className="w-full text-left px-3 py-1.5 flex items-center gap-2 hover:bg-amber-50 text-amber-800 transition cursor-pointer"
                            >
                              <Crown className="w-3.5 h-3.5 text-amber-500" />
                              <span>Make Workspace Owner</span>
                            </button>
                          )}

                          <div className="h-px bg-stone-100 my-1" />

                          <button
                            type="button"
                            disabled={members.length <= 1 || isOwner}
                            onClick={() => {
                              setActiveMenuMemberId(null);
                              setConfirmModal({ type: 'remove', member: m });
                            }}
                            className={`w-full text-left px-3 py-1.5 flex items-center gap-2 transition cursor-pointer ${
                              members.length <= 1 || isOwner
                                ? 'text-stone-300 cursor-not-allowed'
                                : 'text-rose-600 hover:bg-rose-50'
                            }`}
                            title={
                              isOwner
                                ? 'Cannot remove the workspace owner'
                                : members.length <= 1
                                ? 'Workspace must have at least one member'
                                : 'Remove member from workspace'
                            }
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove from Workspace</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Inline Action Confirmation Modal (for Removal or Ownership Transfer) */}
          {confirmModal && (
            <div className="fixed inset-0 z-[10000] bg-black/60 backdrop-blur-2xs flex items-center justify-center p-4 animate-in fade-in">
              <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-stone-200 space-y-4 animate-in zoom-in-95">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      confirmModal.type === 'remove'
                        ? 'bg-rose-100 text-rose-600'
                        : 'bg-amber-100 text-amber-600'
                    }`}
                  >
                    {confirmModal.type === 'remove' ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <Crown className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-stone-900">
                      {confirmModal.type === 'remove'
                        ? 'Remove Collaborator'
                        : 'Transfer Workspace Ownership'}
                    </h4>
                    <p className="text-xs text-stone-500">
                      {confirmModal.type === 'remove'
                        ? `${confirmModal.member.name} will lose access`
                        : `Assign primary owner to ${confirmModal.member.name}`}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-stone-600 leading-relaxed">
                  {confirmModal.type === 'remove' ? (
                    <>
                      Are you sure you want to remove <strong>{confirmModal.member.name}</strong> (
                      {confirmModal.member.email}) from <strong>{workspace.name}</strong>? They will
                      no longer be able to view or edit boards in this workspace.
                    </>
                  ) : (
                    <>
                      Transfer full ownership of <strong>{workspace.name}</strong> to{' '}
                      <strong>{confirmModal.member.name}</strong> ({confirmModal.member.email})? As
                      owner, they will have administrative rights over this workspace.
                    </>
                  )}
                </p>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setConfirmModal(null)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmModal.type === 'remove') {
                        onRemoveMember(confirmModal.member.id);
                        showToast(`${confirmModal.member.name} removed`);
                      } else if (confirmModal.type === 'transfer_owner' && onTransferOwnership) {
                        onTransferOwnership(confirmModal.member.id);
                        showToast(`Ownership transferred to ${confirmModal.member.name}`);
                      }
                      setConfirmModal(null);
                    }}
                    className={`px-3.5 py-1.5 text-xs font-semibold text-white rounded-lg transition cursor-pointer shadow-xs ${
                      confirmModal.type === 'remove'
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : 'bg-amber-600 hover:bg-amber-700'
                    }`}
                  >
                    {confirmModal.type === 'remove' ? 'Confirm Remove' : 'Confirm Transfer'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Ad Unlock Modal for Member Limit (10+ members) */}
          <AdUnlockModal
            isOpen={isAdUnlockModalOpen}
            onClose={() => setIsAdUnlockModalOpen(false)}
            featureType="member"
            workspaceId={workspace.id}
            onUnlocked={handleMemberUnlocked}
          />
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
