import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Briefcase,
  Plus,
  Users,
  Check,
  Shield,
  Trash2,
  Copy,
  LayoutGrid,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  Settings,
  Sparkles,
  UserPlus,
  Lock,
  Share2,
  Link,
  RefreshCw,
  Mail,
  Globe,
  ArrowLeft
} from 'lucide-react';
import { Workspace, Member, Board, Card, Role } from '../types';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';
import { buildPublicShareUrl, triggerShare } from '../utils/shareUtils';
import { adGateService } from '../services/adGateService';
import { AdUnlockModal } from './AdUnlockModal';

interface WorkspaceModalProps {
  workspace: Workspace;
  workspaces: Workspace[];
  boards?: Board[];
  cards?: Record<string, Card>;
  allMembers?: Member[];
  currentUser?: Member;
  onSelectWorkspace: (ws: Workspace) => void;
  onCreateWorkspace: (name: string, description: string, visibility?: 'private' | 'team') => void;
  onUpdateWorkspace: (updated: Workspace) => void;
  onDeleteWorkspace?: (workspaceId: string) => void;
  onSelectBoard?: (board: Board) => void;
  onCreateBoardInWorkspace?: (title: string, bg: string) => void;
  onDeleteBoard?: (boardId: string) => void;
  onDuplicateBoard?: (boardId: string) => void;
  onInviteMemberToWorkspace?: (workspaceId: string, email: string, name: string, role: Role) => Promise<void> | void;
  onResetWorkspaceShareToken?: (workspaceId: string) => Promise<string | null> | void;
  onClose: () => void;
}

type ModalTab = 'workspaces' | 'boards' | 'members' | 'share' | 'analytics';

export const WorkspaceModal: React.FC<WorkspaceModalProps> = ({
  workspace,
  workspaces,
  boards = [],
  cards = {},
  allMembers = [],
  currentUser,
  onSelectWorkspace,
  onCreateWorkspace,
  onUpdateWorkspace,
  onDeleteWorkspace,
  onSelectBoard,
  onCreateBoardInWorkspace,
  onDeleteBoard,
  onDuplicateBoard,
  onInviteMemberToWorkspace,
  onResetWorkspaceShareToken,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('workspaces');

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

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newVisibility, setNewVisibility] = useState<'private' | 'team'>('private');

  const [editName, setEditName] = useState(workspace.name);
  const [editDesc, setEditDesc] = useState(workspace.description);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Invite/add member state
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<Role>('Member');
  const [isInvitingMember, setIsInvitingMember] = useState(false);

  // Share & Link state
  const [isLinkCopied, setIsLinkCopied] = useState(false);
  const [shareEmail, setShareEmail] = useState('');
  const [shareName, setShareName] = useState('');
  const [shareRole, setShareRole] = useState<Role>(workspace.shareRole || 'Member');
  const [isSendingShareEmail, setIsSendingShareEmail] = useState(false);
  const [shareEmailSent, setShareEmailSent] = useState(false);
  const [isResettingToken, setIsResettingToken] = useState(false);

  const isPersonal = workspace.type === 'personal' || workspace.id.startsWith('ws-personal');
  const shareParams: Record<string, string> = {
    join: 'workspace',
    ws: workspace.id,
    role: workspace.shareRole || 'Member',
  };
  if (workspace.shareToken) {
    shareParams.token = workspace.shareToken;
  }
  const shareUrl = buildPublicShareUrl(shareParams);

  // New board in workspace inline state
  const [isCreatingBoard, setIsCreatingBoard] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');

  // Ad Gate & Unlocks
  const [adUnlockModal, setAdUnlockModal] = useState<{
    isOpen: boolean;
    featureType: 'board' | 'member';
  }>({ isOpen: false, featureType: 'board' });

  const boardLimitInfo = adGateService.getBoardLimitInfo(boards.length);
  const memberLimitInfo = adGateService.getMemberLimitInfo(workspace.id, workspace.members.length);

  // Boards belonging to this workspace
  const workspaceBoards = useMemo(() => {
    return boards.filter(
      (b) => workspace.boardIds.includes(b.id) || b.workspaceId === workspace.id
    );
  }, [boards, workspace]);

  // Analytics calculation
  const analytics = useMemo(() => {
    let totalCards = 0;
    let completedCards = 0;
    let overdueCards = 0;
    let totalLists = 0;
    const now = new Date();

    workspaceBoards.forEach((b) => {
      totalLists += b.lists.length;
      b.lists.forEach((l) => {
        l.cardIds.forEach((cId) => {
          totalCards++;
          const card = cards[cId];
          if (card) {
            if (card.dueComplete) {
              completedCards++;
            } else if (card.dueDate) {
              const due = new Date(card.dueDate);
              if (!isNaN(due.getTime()) && due < now) {
                overdueCards++;
              }
            }
          }
        });
      });
    });

    const completionRate = totalCards > 0 ? Math.round((completedCards / totalCards) * 100) : 0;

    return {
      totalBoards: workspaceBoards.length,
      totalLists,
      totalCards,
      completedCards,
      overdueCards,
      completionRate,
    };
  }, [workspaceBoards, cards]);

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateWorkspace(newName.trim(), newDesc.trim(), newVisibility);
    setIsCreating(false);
    setNewName('');
    setNewDesc('');
    setNewVisibility('private');
  };

  const handleSendShareInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareEmail.trim()) return;
    if (memberLimitInfo.isLocked) {
      setAdUnlockModal({ isOpen: true, featureType: 'member' });
      return;
    }
    setIsSendingShareEmail(true);
    try {
      if (onInviteMemberToWorkspace) {
        await onInviteMemberToWorkspace(
          workspace.id,
          shareEmail.trim(),
          shareName.trim() || shareEmail.trim().split('@')[0],
          shareRole
        );
      }
      setShareEmailSent(true);
      setShareEmail('');
      setShareName('');
      setTimeout(() => setShareEmailSent(false), 3500);
    } catch {
      alert('Failed to send invite email. Please try again.');
    } finally {
      setIsSendingShareEmail(false);
    }
  };

  const handleShareClick = async () => {
    if (!shareUrl) return;
    await triggerShare({
      title: `Join "${workspace.name}" Workspace on Offlo`,
      text: `Join the "${workspace.name}" Workspace on Offlo: ${shareUrl}`,
      url: shareUrl,
      dialogTitle: `Share "${workspace.name}" Workspace`,
    });
    setIsLinkCopied(true);
    setTimeout(() => setIsLinkCopied(false), 2000);
  };

  const handleCopyShareLink = async () => {
    if (!shareUrl) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl);
    }
    setIsLinkCopied(true);
    setTimeout(() => setIsLinkCopied(false), 2000);
  };

  const handleResetToken = async () => {
    if (!confirm('Are you sure you want to reset this workspace invite link? The existing link will stop working immediately.')) return;
    setIsResettingToken(true);
    try {
      if (onResetWorkspaceShareToken) {
        await onResetWorkspaceShareToken(workspace.id);
      }
    } finally {
      setIsResettingToken(false);
    }
  };

  const handleSaveCurrent = () => {
    if (editName.trim()) {
      onUpdateWorkspace({
        ...workspace,
        name: editName.trim(),
        description: editDesc.trim(),
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberEmail.trim()) return;
    if (memberLimitInfo.isLocked) {
      setAdUnlockModal({ isOpen: true, featureType: 'member' });
      return;
    }
    const email = newMemberEmail.trim().toLowerCase();
    const name = newMemberName.trim() || email.split('@')[0];
    const initials = name.slice(0, 2).toUpperCase();

    const existingMember = allMembers.find((m) => m.email.toLowerCase() === email);
    const newMember: Member = existingMember || {
      id: `user-${Date.now()}`,
      name,
      email,
      initials,
      role: newMemberRole,
      color: '#2563eb',
    };

    if (!workspace.members.some((m) => m.email.toLowerCase() === email)) {
      const updatedMembers = [...workspace.members, newMember];
      onUpdateWorkspace({
        ...workspace,
        members: updatedMembers,
      });
    }

    setNewMemberEmail('');
    setNewMemberName('');
    setIsInvitingMember(false);
  };

  const handleRemoveMember = (memberId: string) => {
    if (workspace.members.length <= 1) {
      alert('Workspace must have at least one member.');
      return;
    }
    const updatedMembers = workspace.members.filter((m) => m.id !== memberId);
    onUpdateWorkspace({
      ...workspace,
      members: updatedMembers,
    });
  };

  const handleRoleChange = (memberId: string, newRole: Role) => {
    const updatedMembers = workspace.members.map((m) =>
      m.id === memberId ? { ...m, role: newRole } : m
    );
    onUpdateWorkspace({
      ...workspace,
      members: updatedMembers,
    });
  };

  const handleCreateBoardInline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardTitle.trim() || !onCreateBoardInWorkspace) return;
    if (boardLimitInfo.isLocked) {
      setAdUnlockModal({ isOpen: true, featureType: 'board' });
      return;
    }
    onCreateBoardInWorkspace(
      newBoardTitle.trim(),
      'linear-gradient(135deg, #0b5c82 0%, #0d5475 45%, #083c54 100%)'
    );
    setNewBoardTitle('');
    setIsCreatingBoard(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain animate-in fade-in duration-150"
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAF8F5] border border-stone-200/90 rounded-t-3xl sm:rounded-2xl w-full max-w-2xl shadow-2xl text-stone-800 flex flex-col max-h-[94vh] sm:max-h-[90vh] overflow-hidden overscroll-contain animate-in slide-in-from-bottom-8 sm:zoom-in-95"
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

            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <Briefcase className="w-4 h-4" />
            </div>
            <div className="truncate">
              <div className="flex items-center gap-2 truncate">
                <h3 className="text-sm font-bold text-stone-900 tracking-wide truncate">{workspace.name}</h3>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200 shrink-0">
                  Workspace
                </span>
              </div>
              <p className="text-xs text-stone-500 truncate">Team environments, boards & analytics</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 p-1.5 rounded-lg hover:bg-stone-200/50 transition cursor-pointer shrink-0"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center px-4 border-b border-stone-200/80 bg-[#F5F1EB] gap-1 overflow-x-auto select-none scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('workspaces')}
            className={`py-2.5 px-3 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'workspaces'
                ? 'border-blue-600 text-stone-900 font-bold'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Workspaces ({workspaces.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('boards')}
            className={`py-2.5 px-3 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'boards'
                ? 'border-blue-600 text-stone-900 font-bold'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Boards ({workspaceBoards.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('members')}
            className={`py-2.5 px-3 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'members'
                ? 'border-blue-600 text-stone-900 font-bold'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Members ({workspace.members.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('share')}
            className={`py-2.5 px-3 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'share'
                ? 'border-blue-600 text-stone-900 font-bold'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share & Access</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`py-2.5 px-3 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'analytics'
                ? 'border-emerald-600 text-stone-900 font-bold'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />
            <span className={activeTab === 'analytics' ? 'text-emerald-700' : ''}>Workspace Analytics</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-4 sm:p-5 overflow-y-auto custom-card-scroll space-y-4 flex-1">
          {/* TAB 1: WORKSPACES */}
          {activeTab === 'workspaces' && (
            <div className="space-y-4">
              {isCreating ? (
                <form
                  onSubmit={handleCreateWorkspace}
                  className="space-y-3 bg-white p-4 rounded-xl border border-stone-200 shadow-xs"
                >
                  <div className="flex items-center justify-between pb-1 border-b border-stone-200">
                    <h4 className="text-xs font-bold text-stone-900 flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>Create New Team Workspace</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-stone-700 block mb-1">
                      Workspace Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Orbit Studio, Core Infrastructure"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      autoFocus
                      required
                      className="w-full bg-white text-xs text-stone-900 px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-blue-500 transition shadow-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-stone-700 block mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      placeholder="What projects and teams use this workspace?"
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      className="w-full bg-white text-xs text-stone-900 px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-blue-500 resize-none transition shadow-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-stone-700 block mb-1.5">
                      Workspace Privacy & Sharing
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setNewVisibility('private')}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1 ${
                          newVisibility === 'private'
                            ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs'
                            : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                          <Lock className="w-3.5 h-3.5 text-amber-500" />
                          <span>Private</span>
                        </div>
                        <p className="text-[10px] text-stone-500 leading-tight">
                          Restricted strictly to you and specifically invited members.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setNewVisibility('team')}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1 ${
                          newVisibility === 'team'
                            ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs'
                            : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                          <Users className="w-3.5 h-3.5 text-blue-600" />
                          <span>Team</span>
                        </div>
                        <p className="text-[10px] text-stone-500 leading-tight">
                          Shared with members enrolled in your team workspace.
                        </p>
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="px-3 py-1.5 text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer shadow-xs transition"
                    >
                      Create Workspace
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {/* Current workspace details */}
                  <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                        <Settings className="w-3.5 h-3.5 text-blue-600" />
                        <span>Current Workspace Details</span>
                      </label>
                      {saveSuccess && (
                        <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
                        </span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div>
                        <label className="text-[11px] text-stone-500 block mb-0.5">Name</label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          onBlur={handleSaveCurrent}
                          className="w-full bg-white text-xs text-stone-900 px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-blue-500 transition shadow-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-stone-500 block mb-0.5">Description</label>
                        <textarea
                          rows={2}
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          onBlur={handleSaveCurrent}
                          placeholder="Workspace description..."
                          className="w-full bg-white text-xs text-stone-900 px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-blue-500 resize-none transition shadow-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* All Workspaces Switcher */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        All Workspaces ({workspaces.length})
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsCreating(true)}
                        className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>New Workspace</span>
                      </button>
                    </div>

                    <div className="space-y-1.5 max-h-52 overflow-y-auto custom-card-scroll pr-1">
                      {workspaces.map((ws) => {
                        const isPersonal = ws.type === 'personal' || ws.id.startsWith('ws-personal');
                        return (
                          <div
                            key={ws.id}
                            className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                              ws.id === workspace.id
                                ? 'bg-white border-2 border-blue-600 text-stone-900 shadow-xs'
                                : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50 shadow-2xs'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onSelectWorkspace(ws)}
                              className="flex-1 text-left cursor-pointer flex items-center gap-2.5 min-w-0"
                            >
                              <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-xs ${
                                isPersonal 
                                  ? 'bg-gradient-to-tr from-purple-600 to-indigo-600' 
                                  : 'bg-gradient-to-tr from-blue-600 to-indigo-600'
                              }`}>
                                {isPersonal ? <Lock className="w-3.5 h-3.5" /> : ws.name.charAt(0)}
                              </div>
                              <div className="truncate flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 truncate">
                                  <p className="text-xs font-semibold text-stone-900 truncate">{ws.name}</p>
                                  {isPersonal && (
                                    <span className="text-[10px] text-purple-800 bg-purple-100 px-1.5 py-0.5 rounded border border-purple-200 shrink-0 font-medium">
                                      Private
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-stone-500 font-normal">
                                  {isPersonal ? 'Visible only to you' : `${ws.members.length} members • ${ws.boardIds.length} boards`}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-2 shrink-0 ml-2">
                              {ws.id === workspace.id && (
                                <span className="text-xs text-blue-600 font-semibold flex items-center gap-1">
                                  <Check className="w-3.5 h-3.5" /> Active
                                </span>
                              )}
                              {onDeleteWorkspace && workspaces.length > 1 && !isPersonal && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteWorkspace(ws.id)}
                                  title="Delete Workspace"
                                  className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsCreating(true)}
                    className="w-full py-2.5 bg-white hover:bg-stone-50 border border-stone-200 text-blue-700 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Another Workspace</span>
                  </button>
                </>
              )}
            </div>
          )}

          {/* TAB 2: WORKSPACE BOARDS */}
          {activeTab === 'boards' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Boards in this workspace ({workspaceBoards.length})
                  </p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    boardLimitInfo.isLocked
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                    {boardLimitInfo.currentCount}/{boardLimitInfo.totalLimit} {boardLimitInfo.isLocked ? '• Video Ad 🔓' : 'Boards'}
                  </span>
                </div>
                {onCreateBoardInWorkspace && (
                  <button
                    type="button"
                    onClick={() => setIsCreatingBoard(true)}
                    className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Board</span>
                  </button>
                )}
              </div>

              {isCreatingBoard && (
                <form
                  onSubmit={handleCreateBoardInline}
                  className="p-3 bg-white border border-stone-200 rounded-xl space-y-2.5 shadow-xs"
                >
                  <label className="text-xs font-bold text-stone-900 block">New Board Title</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Q4 Sprint, Studio Creatives..."
                      value={newBoardTitle}
                      onChange={(e) => setNewBoardTitle(e.target.value)}
                      autoFocus
                      required
                      className="flex-1 bg-white text-xs text-stone-900 px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-blue-500 shadow-xs"
                    />
                    <button
                      type="submit"
                      className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs"
                    >
                      Create
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsCreatingBoard(false)}
                      className="px-2 py-2 text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {workspaceBoards.length === 0 ? (
                <div className="p-8 text-center bg-white border border-stone-200 rounded-2xl space-y-2 shadow-xs">
                  <LayoutGrid className="w-8 h-8 text-stone-400 mx-auto" />
                  <p className="text-sm font-semibold text-stone-800">No boards in this workspace yet</p>
                  <p className="text-xs text-stone-500">
                    Create your first board to start managing tasks and engineering pipelines.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {workspaceBoards.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl bg-white border border-stone-200 hover:border-stone-300 transition flex items-center justify-between gap-3 shadow-xs"
                    >
                      <div
                        onClick={() => {
                          if (onSelectBoard) onSelectBoard(b);
                          onClose();
                        }}
                        className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                      >
                        <div
                          className="w-9 h-7 rounded-lg shrink-0 shadow-xs border border-stone-200"
                          style={{ background: b.background }}
                        />
                        <div className="truncate">
                          <p className="text-xs font-bold text-stone-900 truncate">{b.title}</p>
                          <p className="text-[11px] text-stone-500">
                            {b.lists.length} lists •{' '}
                            {b.lists.reduce((acc, l) => acc + l.cardIds.length, 0)} cards
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {onDuplicateBoard && (
                          <button
                            type="button"
                            onClick={() => onDuplicateBoard(b.id)}
                            title="Duplicate Board"
                            className="p-1.5 text-stone-400 hover:text-stone-800 hover:bg-stone-100 rounded-lg transition cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {onDeleteBoard && (
                          <button
                            type="button"
                            onClick={() => onDeleteBoard(b.id)}
                            title="Delete Board"
                            className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MEMBERS & ROLES */}
          {activeTab === 'members' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Workspace Members ({workspace.members.length})
                  </p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    memberLimitInfo.isLocked
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                    {memberLimitInfo.currentCount}/{memberLimitInfo.totalLimit} {memberLimitInfo.isLocked ? '• Video Ad 🔓' : 'Members'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsInvitingMember(!isInvitingMember)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Invite Member</span>
                </button>
              </div>

              {isInvitingMember && (
                <form
                  onSubmit={handleAddMember}
                  className="p-3 bg-white border border-stone-200 rounded-xl space-y-2.5 shadow-xs"
                >
                  <p className="text-xs font-bold text-stone-900">Add Member to Workspace</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="email"
                      required
                      placeholder="Email address..."
                      value={newMemberEmail}
                      onChange={(e) => setNewMemberEmail(e.target.value)}
                      className="bg-white text-xs text-stone-900 px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-blue-500 shadow-xs"
                    />
                    <input
                      type="text"
                      placeholder="Full name (optional)..."
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      className="bg-white text-xs text-stone-900 px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-blue-500 shadow-xs"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-stone-500">Role:</span>
                      <select
                        value={newMemberRole}
                        onChange={(e) => setNewMemberRole(e.target.value as Role)}
                        className="bg-stone-50 text-xs text-stone-800 px-2 py-1 rounded-lg border border-stone-300 outline-none"
                      >
                        <option value="Member">Member</option>
                        <option value="Admin">Admin</option>
                        <option value="Viewer">Viewer</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsInvitingMember(false)}
                        className="px-3 py-1.5 text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg cursor-pointer shadow-xs"
                      >
                        Add to Workspace
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="space-y-1.5">
                {workspace.members.map((m) => (
                  <div
                    key={m.id}
                    className="p-2.5 rounded-xl bg-white border border-stone-200 shadow-xs flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-xs"
                        style={{ backgroundColor: m.color || '#7c3aed' }}
                      >
                        {m.initials}
                      </span>
                      <div className="truncate">
                        <p className="text-xs font-semibold text-stone-900 truncate">{m.name}</p>
                        <p className="text-[11px] text-stone-500 truncate">{m.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={m.role}
                        onChange={(e) => handleRoleChange(m.id, e.target.value as Role)}
                        className="bg-stone-50 text-xs text-stone-800 px-2 py-1 rounded-lg border border-stone-300 outline-none"
                      >
                        <option value="Admin">Admin</option>
                        <option value="Member">Member</option>
                        <option value="Viewer">Viewer</option>
                      </select>

                      {workspace.members.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(m.id)}
                          title="Remove from Workspace"
                          className="p-1 text-stone-400 hover:text-rose-600 transition cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SHARE & ACCESS */}
          {activeTab === 'share' && (
            <div className="space-y-4">
              {/* If personal workspace, show security explanation */}
              {isPersonal ? (
                <div className="p-5 rounded-2xl bg-white border border-amber-300 shadow-xs space-y-3 text-center">
                  <div className="w-10 h-10 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center mx-auto text-amber-700 shadow-xs">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-stone-900">Personal Workspace is Strictly Confidential</h4>
                  <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed">
                    This personal workspace is isolated to your user account and cannot be shared or made public. To collaborate with other team members or external partners, create a new Team Workspace.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('workspaces');
                      setIsCreating(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create a Team Workspace</span>
                  </button>
                </div>
              ) : (
                <>
                  {/* Privacy Selector */}
                  <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                          <Shield className="w-3.5 h-3.5 text-blue-600" />
                          <span>Workspace Visibility</span>
                        </h4>
                        <p className="text-[11px] text-stone-500">
                          Controls who can discover and see this workspace
                        </p>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase ${
                        workspace.visibility === 'team'
                          ? 'bg-blue-100 text-blue-800 border-blue-200'
                          : 'bg-amber-100 text-amber-800 border-amber-200'
                      }`}>
                        {workspace.visibility === 'team' ? 'Team Workspace' : 'Private Workspace'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onUpdateWorkspace({ ...workspace, visibility: 'private' })}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1 ${
                          workspace.visibility !== 'team'
                            ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs'
                            : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                          <Lock className="w-3.5 h-3.5 text-amber-500" />
                          <span>Private (Recommended)</span>
                        </div>
                        <p className="text-[11px] text-stone-500 leading-tight">
                          Restricted strictly to you and specifically invited members.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onUpdateWorkspace({ ...workspace, visibility: 'team' })}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col gap-1 ${
                          workspace.visibility === 'team'
                            ? 'bg-blue-50 border-blue-500 text-blue-900 shadow-xs'
                            : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                          <Users className="w-3.5 h-3.5 text-blue-600" />
                          <span>Team Workspace</span>
                        </div>
                        <p className="text-[11px] text-stone-500 leading-tight">
                          Accessible to authorized members enrolled in your organization.
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Direct Email Invite */}
                  <form
                    onSubmit={handleSendShareInvite}
                    className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Invite via Email</span>
                        </h4>
                        <p className="text-[11px] text-stone-500">
                          Sends an official invitation link directly to their email inbox
                        </p>
                      </div>
                    </div>

                    {shareEmailSent && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                        <span>Invitation email dispatched! The recipient will receive a direct join link.</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] text-stone-600 block mb-1">Email Address *</label>
                        <input
                          type="email"
                          required
                          placeholder="collaborator@company.com"
                          value={shareEmail}
                          onChange={(e) => setShareEmail(e.target.value)}
                          className="w-full bg-white text-xs text-stone-900 px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-blue-500 transition shadow-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-stone-600 block mb-1">Full Name (Optional)</label>
                        <input
                          type="text"
                          placeholder="e.g. Alex Morgan"
                          value={shareName}
                          onChange={(e) => setShareName(e.target.value)}
                          className="w-full bg-white text-xs text-stone-900 px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-blue-500 transition shadow-xs"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-stone-500">Role:</span>
                        <select
                          value={shareRole}
                          onChange={(e) => setShareRole(e.target.value as Role)}
                          className="bg-stone-50 text-xs text-stone-800 px-2.5 py-1.5 rounded-lg border border-stone-300 outline-none"
                        >
                          <option value="Member">Member (Edit boards & cards)</option>
                          <option value="Viewer">Viewer (Read-only)</option>
                          <option value="Admin">Admin (Full management)</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        disabled={isSendingShareEmail || !shareEmail.trim()}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl cursor-pointer transition flex items-center gap-1.5 shadow-xs"
                      >
                        {isSendingShareEmail ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <Mail className="w-3.5 h-3.5" />
                            <span>Send Invite Email</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  {/* Shareable Invite Link */}
                  <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                          <Link className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Secret Join Link</span>
                        </h4>
                        <p className="text-[11px] text-stone-500">
                          Share this link with team members to let them join with one click
                        </p>
                      </div>

                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <span className="text-[11px] text-stone-500">Enable Link:</span>
                        <input
                          type="checkbox"
                          checked={workspace.shareEnabled !== false}
                          onChange={(e) =>
                            onUpdateWorkspace({
                              ...workspace,
                              shareEnabled: e.target.checked,
                            })
                          }
                          className="rounded text-blue-600 focus:ring-0 cursor-pointer"
                        />
                      </label>
                    </div>

                    {workspace.shareEnabled === false ? (
                      <div className="p-3 rounded-xl bg-stone-100 border border-stone-200 text-stone-500 text-xs text-center">
                        Link joining is currently disabled for this workspace. Enable the toggle above to reactivate.
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 relative">
                            <input
                              type="text"
                              readOnly
                              value={shareUrl}
                              className="w-full bg-stone-50 text-xs text-stone-800 font-mono pl-3 pr-8 py-2.5 rounded-xl border border-stone-300 outline-none select-all shadow-xs"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleShareClick}
                            className="px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                            title="Share via Apps or Contacts"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Share</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleCopyShareLink}
                            className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow-xs ${
                              isLinkCopied
                                ? 'bg-emerald-600 text-white'
                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                            }`}
                          >
                            {isLinkCopied ? (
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

                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-stone-500">Link Role:</span>
                            <select
                              value={workspace.shareRole || 'Member'}
                              onChange={(e) =>
                                onUpdateWorkspace({
                                  ...workspace,
                                  shareRole: e.target.value as Role,
                                })
                              }
                              className="bg-stone-50 text-xs text-stone-800 px-2 py-1 rounded-lg border border-stone-300 outline-none"
                            >
                              <option value="Member">Member</option>
                              <option value="Viewer">Viewer</option>
                              <option value="Admin">Admin</option>
                            </select>
                          </div>

                          <button
                            type="button"
                            onClick={handleResetToken}
                            disabled={isResettingToken}
                            className="text-[11px] text-stone-500 hover:text-rose-600 flex items-center gap-1 transition cursor-pointer"
                          >
                            <RefreshCw className={`w-3 h-3 ${isResettingToken ? 'animate-spin' : ''}`} />
                            <span>Revoke & Reset Link</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 5: WORKSPACE ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-1 border-b border-stone-200">
                <div>
                  <h4 className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-emerald-600" />
                    <span>Executive Workspace Health & Metrics</span>
                  </h4>
                  <p className="text-[11px] text-stone-500">
                    Live telemetry across all boards in {workspace.name}
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Live
                </span>
              </div>

              {/* 4 Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 bg-white border border-stone-200 shadow-xs rounded-xl space-y-1">
                  <span className="text-[11px] text-stone-500 font-medium">Total Boards</span>
                  <p className="text-xl font-bold text-stone-900">{analytics.totalBoards}</p>
                  <span className="text-[10px] text-blue-600 font-mono font-semibold">
                    {analytics.totalLists} active lists
                  </span>
                </div>

                <div className="p-3.5 bg-white border border-stone-200 shadow-xs rounded-xl space-y-1">
                  <span className="text-[11px] text-stone-500 font-medium">Total Cards</span>
                  <p className="text-xl font-bold text-stone-900">{analytics.totalCards}</p>
                  <span className="text-[10px] text-indigo-600 font-mono font-semibold">
                    across all streams
                  </span>
                </div>

                <div className="p-3.5 bg-white border border-stone-200 shadow-xs rounded-xl space-y-1">
                  <span className="text-[11px] text-stone-500 font-medium">Completion Rate</span>
                  <p className="text-xl font-bold text-emerald-600">
                    {analytics.completionRate}%
                  </p>
                  <span className="text-[10px] text-emerald-700 font-mono font-semibold">
                    {analytics.completedCards} tasks done
                  </span>
                </div>

                <div className="p-3.5 bg-white border border-stone-200 shadow-xs rounded-xl space-y-1">
                  <span className="text-[11px] text-stone-500 font-medium">Overdue Tasks</span>
                  <p
                    className={`text-xl font-bold ${
                      analytics.overdueCards > 0 ? 'text-rose-600' : 'text-stone-700'
                    }`}
                  >
                    {analytics.overdueCards}
                  </p>
                  <span className="text-[10px] text-rose-600 font-mono font-semibold">
                    needs attention
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="p-4 bg-white border border-stone-200 shadow-xs rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-700 font-medium">Overall Project Completion</span>
                  <span className="text-emerald-700 font-bold">{analytics.completionRate}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${analytics.completionRate}%` }}
                  />
                </div>
              </div>

              {/* Board Breakdown Table */}
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Per-Board Activity Breakdown
                </p>
                <div className="space-y-1.5">
                  {workspaceBoards.map((b) => {
                    const boardCardsCount = b.lists.reduce((acc, l) => acc + l.cardIds.length, 0);
                    return (
                      <div
                        key={b.id}
                        className="p-2.5 bg-white border border-stone-200 shadow-xs rounded-xl flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <div
                            className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                            style={{ background: b.background }}
                          />
                          <span className="text-stone-900 font-medium truncate">{b.title}</span>
                        </div>
                        <div className="flex items-center gap-3 text-stone-500 text-[11px]">
                          <span>{b.lists.length} lists</span>
                          <span className="text-blue-600 font-mono font-semibold">{boardCardsCount} cards</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Ad Unlock Modal for Board / Member Limits */}
        <AdUnlockModal
          isOpen={adUnlockModal.isOpen}
          onClose={() => setAdUnlockModal((prev) => ({ ...prev, isOpen: false }))}
          featureType={adUnlockModal.featureType}
          workspaceId={workspace.id}
          onUnlocked={() => setAdUnlockModal((prev) => ({ ...prev, isOpen: false }))}
        />
      </div>
    </div>
  );
};
