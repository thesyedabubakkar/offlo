import { EmailNotification, EmailTriggerType, Member } from '../types';

interface EmailTemplateArgs {
  triggerType: EmailTriggerType;
  recipient: Member;
  actor: Member;
  boardTitle: string;
  boardId?: string;
  workspaceId?: string;
  workspaceName?: string;
  token?: string;
  cardTitle?: string;
  listTitle?: string;
  details?: string;
}

export function generateAutomatedEmail(args: EmailTemplateArgs): EmailNotification {
  const {
    triggerType,
    recipient,
    actor,
    boardTitle,
    boardId,
    workspaceId,
    workspaceName,
    token,
    cardTitle = 'Untitled Card',
    listTitle = '',
    details = ''
  } = args;

  const host = typeof window !== 'undefined' ? window.location.origin : 'https://offlo.techorbitpvt.com';
  
  let ctaUrl = host;
  let ctaText = 'Open in Offlo Workspace &rarr;';

  if (triggerType === 'workspace_invited' && workspaceId) {
    ctaUrl = `${host}/?join=workspace&ws=${encodeURIComponent(workspaceId)}&role=${encodeURIComponent(recipient.role || 'Member')}${token ? `&token=${encodeURIComponent(token)}` : ''}`;
    ctaText = 'Accept Invitation & Join Workspace &rarr;';
  } else if (boardId) {
    ctaUrl = `${host}/?join=board&bid=${encodeURIComponent(boardId)}${workspaceId ? `&ws=${encodeURIComponent(workspaceId)}` : ''}&role=${encodeURIComponent(recipient.role || 'Member')}`;
    ctaText = triggerType === 'member_invited' ? 'Accept Invitation & Join Board &rarr;' : 'Open in Offlo Workspace &rarr;';
  }

  let subject = '';
  let headline = '';
  let bodyText = '';
  let badgeColor = '#0052cc';

  switch (triggerType) {
    case 'card_assigned':
      subject = `[Offlo] ${actor.name} assigned you to "${cardTitle}"`;
      headline = `You have been assigned to a task`;
      bodyText = `<strong>${actor.name}</strong> added you as an assignee to <strong>${cardTitle}</strong> on board <strong>${boardTitle}</strong>.`;
      badgeColor = '#0052cc';
      break;

    case 'card_moved':
      subject = `[Offlo] "${cardTitle}" moved to ${listTitle}`;
      headline = `Card moved to new status`;
      bodyText = `<strong>${actor.name}</strong> moved card <strong>${cardTitle}</strong> to <strong>${listTitle}</strong> in board <strong>${boardTitle}</strong>.`;
      badgeColor = '#059669';
      break;

    case 'due_date_set':
      subject = `[Offlo] Due date updated for "${cardTitle}"`;
      headline = `Upcoming Deadline Notice`;
      bodyText = `A deadline was updated for <strong>${cardTitle}</strong>: <em>${details}</em>. Please review deliverables.`;
      badgeColor = '#d97706';
      break;

    case 'comment_added':
      subject = `[Offlo] New comment on "${cardTitle}"`;
      headline = `New discussion activity`;
      bodyText = `<strong>${actor.name}</strong> commented: <em>"${details}"</em> on card <strong>${cardTitle}</strong>.`;
      badgeColor = '#7c3aed';
      break;

    case 'card_completed':
      subject = `[Offlo] Goal completed: "${cardTitle}"`;
      headline = `Card marked as complete! 🎉`;
      bodyText = `<strong>${actor.name}</strong> completed all checklist milestones and marked <strong>${cardTitle}</strong> as done.`;
      badgeColor = '#16a34a';
      break;

    case 'member_invited':
      subject = `[Offlo] You've been invited to join ${boardTitle}`;
      headline = `Welcome to the team workspace`;
      bodyText = `<strong>${actor.name}</strong> invited you to collaborate on <strong>${boardTitle}</strong>.`;
      badgeColor = '#2563eb';
      break;

    case 'workspace_invited': {
      const targetWsName = workspaceName || boardTitle || 'Team Workspace';
      subject = `[Offlo] You've been invited to join "${targetWsName}"`;
      headline = `Welcome to the team workspace`;
      bodyText = `<strong>${actor.name}</strong> invited you to collaborate in the workspace <strong>${targetWsName}</strong> as a <strong>${recipient.role || 'Member'}</strong>.`;
      badgeColor = '#2563eb';
      break;
    }
  }

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;">
      <!-- Header with Offlo branding -->
      <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <div style="background-color: #0052cc; color: white; width: 28px; height: 28px; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; font-weight: bold; font-size: 16px; text-align: center; line-height: 28px;">
            ▤
          </div>
          <span style="font-size: 19px; font-weight: 700; color: #0f172a; margin-left: 8px; letter-spacing: -0.3px;">Offlo Automated Updates</span>
        </div>
        <span style="background-color: ${badgeColor}15; color: ${badgeColor}; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 9999px; border: 1px solid ${badgeColor}30;">
          ${triggerType.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      <!-- Main Body -->
      <div style="background-color: #ffffff; border-radius: 8px; padding: 24px; border: 1px solid #edf2f7; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
        <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 0; margin-bottom: 12px;">${headline}</h2>
        <p style="color: #334155; font-size: 15px; line-height: 1.6; margin-top: 0; margin-bottom: 18px;">
          Hi ${recipient.name},
        </p>
        <p style="color: #334155; font-size: 15px; line-height: 1.6; margin-top: 0; margin-bottom: 20px;">
          ${bodyText}
        </p>

        <!-- Summary Card Details Box -->
        <div style="background-color: #f1f5f9; border-left: 4px solid ${badgeColor}; border-radius: 0 8px 8px 0; padding: 14px 18px; margin-bottom: 24px;">
          <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; font-weight: 600; margin-bottom: 4px;">${triggerType === 'workspace_invited' ? 'Workspace Invitation' : 'Task Snapshot'}</div>
          <div style="font-size: 16px; font-weight: 600; color: #0f172a;">${triggerType === 'workspace_invited' ? (workspaceName || boardTitle) : cardTitle}</div>
          <div style="font-size: 13px; color: #475569; margin-top: 4px;">
            ${triggerType === 'workspace_invited'
              ? `<strong>Assigned Role:</strong> ${recipient.role || 'Member'} &bull; <strong>Invited by:</strong> ${actor.name}`
              : `<strong>Workspace Board:</strong> ${boardTitle} ${listTitle ? ` &bull; <strong>Status:</strong> ${listTitle}` : ''}`}
          </div>
        </div>

        <!-- Call to action button -->
        <div style="text-align: left; margin-bottom: 8px;">
          <a href="${ctaUrl}" style="background-color: #0052cc; color: #ffffff; text-decoration: none; padding: 12px 22px; border-radius: 6px; font-size: 14px; font-weight: 600; display: inline-block;">
            ${ctaText}
          </a>
        </div>
      </div>

      <!-- Footer Info -->
      <div style="margin-top: 20px; font-size: 12px; color: #94a3b8; text-align: center; line-height: 1.5;">
        Sent to <strong>${recipient.email}</strong> by Offlo Team via team@offlo.techorbitpvt.com.<br/>
        You can customize notification rules anytime in Board Automations.
      </div>
    </div>
  `;

  return {
    id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    toEmail: recipient.email,
    toName: recipient.name,
    subject,
    triggerType,
    boardTitle,
    cardTitle,
    previewSnippet: bodyText.replace(/<[^>]+>/g, ''),
    htmlContent,
    sentAt: new Date().toISOString(),
    read: false,
  };
}

// Enhanced natural language date parser (e.g. typing "tomorrow", "next Friday", "30 Sept", "Sept 30" in title)
export function parseNaturalDate(input: string): { title: string; detectedDate?: string; dateLabel?: string } {
  const lower = input.toLowerCase();
  const today = new Date();
  
  if (lower.includes('tomorrow')) {
    const d = new Date(today);
    d.setDate(today.getDate() + 1);
    const cleanTitle = input.replace(/\b(?:due\s+)?tomorrow\b/gi, '').trim();
    return {
      title: cleanTitle || input,
      detectedDate: d.toISOString().split('T')[0],
      dateLabel: 'Tomorrow',
    };
  }

  if (lower.includes('today')) {
    const cleanTitle = input.replace(/\b(?:due\s+)?today\b/gi, '').trim();
    return {
      title: cleanTitle || input,
      detectedDate: today.toISOString().split('T')[0],
      dateLabel: 'Today',
    };
  }

  // Weekdays: e.g. "next friday", "friday"
  const weekdayMatch = lower.match(/\b(?:due\s+)?(?:next\s+)?(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i);
  if (weekdayMatch) {
    const daysMap: Record<string, number> = {
      sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6
    };
    const targetDay = daysMap[weekdayMatch[1].toLowerCase()];
    const currentDay = today.getDay();
    let diff = targetDay - currentDay;
    if (diff <= 0) diff += 7;
    const d = new Date(today);
    d.setDate(today.getDate() + diff);
    const cleanTitle = input.replace(weekdayMatch[0], '').trim();
    return {
      title: cleanTitle || input,
      detectedDate: d.toISOString().split('T')[0],
      dateLabel: weekdayMatch[1].charAt(0).toUpperCase() + weekdayMatch[1].slice(1),
    };
  }

  // Look for "30 Sept", "30 September", "30th Sept"
  const matchDayFirst = lower.match(/\b(?:due\s+)?(\d{1,2})(?:st|nd|rd|th)?\s*(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i);
  if (matchDayFirst) {
    const day = parseInt(matchDayFirst[1], 10);
    const monthRaw = matchDayFirst[2].substring(0, 3).toLowerCase();
    const months: Record<string, number> = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
    };
    const mIdx = months[monthRaw] !== undefined ? months[monthRaw] : 8;
    const currentYear = today.getFullYear();
    const formatted = `${currentYear}-${String(mIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const cleanTitle = input.replace(matchDayFirst[0], '').trim();
    return {
      title: cleanTitle || input,
      detectedDate: formatted,
      dateLabel: `${day} ${monthRaw.charAt(0).toUpperCase() + monthRaw.slice(1)}`,
    };
  }

  // Look for "Sept 30", "September 30", "Sept 30th"
  const matchMonthFirst = lower.match(/\b(?:due\s+)?(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*(\d{1,2})(?:st|nd|rd|th)?\b/i);
  if (matchMonthFirst) {
    const day = parseInt(matchMonthFirst[2], 10);
    const monthRaw = matchMonthFirst[1].substring(0, 3).toLowerCase();
    const months: Record<string, number> = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
    };
    const mIdx = months[monthRaw] !== undefined ? months[monthRaw] : 8;
    const currentYear = today.getFullYear();
    const formatted = `${currentYear}-${String(mIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const cleanTitle = input.replace(matchMonthFirst[0], '').trim();
    return {
      title: cleanTitle || input,
      detectedDate: formatted,
      dateLabel: `${day} ${monthRaw.charAt(0).toUpperCase() + monthRaw.slice(1)}`,
    };
  }

  return { title: input };
}
