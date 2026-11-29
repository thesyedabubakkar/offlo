# 📱 Offlo Google AdMob: Complete Ad Placement & Monetization Guide

This manual covers the complete architecture, setup, policy compliance, and high-eCPM monetization guide for Google AdMob in **Offlo**.

---

## 1. Google AdMob Account & Ad Units Overview

In Offlo, ads are divided into three high-performing formats:
1. **Adaptive Anchor Banner** (`ca-app-pub-6499613268931436/6481701686`): Renders docked at the bottom of the screen with automatic safe-area padding.
2. **Periodic Interstitial Video Ads** (`ca-app-pub-6499613268931436/3414800622`): Runs every **30 minutes** of active usage, triggered non-disruptively during view/board switches.
3. **Rewarded Video Ads** (`ca-app-pub-6499613268931436/1420946690`): $15–$45+ eCPM video ads that users voluntarily choose to watch to unlock premium feature slots:
   - **Board Limit (>10 boards)**: Unlocks an additional board slot permanently.
   - **Workspace Collaborators (>10 members)**: Unlocks an additional collaborator seat.
   - **Free AI Supercharge Credits**: Unlocks +3 AI Task generation credits.
   - **Executive Board Exports**: Unlocks full PDF/CSV export.
   - **Daily Habit Streak Shields**: Restores a lost daily flame.

---

## 2. Setting Up Google AdMob Console (Step-by-Step)

### Step 1: Create or Sign In to AdMob
1. Visit [https://admob.google.com/](https://admob.google.com/) and sign in with your Google account.
2. Click **Apps** -> **Add App**.
3. Select **Android** platform.
4. Select **Is the app listed on a supported app store?** -> Choose **Yes** once published on Google Play (or **No** initially during internal testing).
5. Enter App Name: `Offlo`.

### Step 2: Create the 3 Core Ad Units
Navigate to **Apps** -> **Offlo** -> **Ad units** -> **Add Ad Unit**:

1. **Adaptive Banner**:
   - Format: **Banner**
   - Ad Unit Name: `Offlo Main Adaptive Banner`
   - Ad Type: Text, image, and rich media
   - Refresh rate: **Google-optimized** (30–60 seconds automatic refresh)
2. **Interstitial Video**:
   - Format: **Interstitial**
   - Ad Unit Name: `Offlo 30-Min Session Break`
   - Ad Type: Video & Rich media
   - Frequency capping: Managed by Offlo client-side logic (30-minute interval) + set 2 impressions per hour in AdMob dashboard.
3. **Rewarded Video**:
   - Format: **Rewarded**
   - Ad Unit Name: `Offlo Feature Unlock Rewarded Video`
   - Reward amount: `1`
   - Reward item: `Feature Slot / AI Credit`

---

## 3. `app-ads.txt` Setup for Full AdMob Verification & Max Revenue

Without `app-ads.txt`, AdMob heavily throttles ad fill rates and advertising networks cannot bid top dollar.

### Step-by-Step `app-ads.txt` Deployment:
1. In the AdMob console, go to **Apps** -> **app-ads.txt**.
2. Copy your unique publisher snippet, which looks like:
   ```text
   google.com, pub-6499613268931436, DIRECT, f08c47fec0942fa0
   ```
3. Offlo is deployed at `https://offlo.techorbitpvt.com/`. Place the `app-ads.txt` file in the root directory:
   - Full URL: `https://offlo.techorbitpvt.com/app-ads.txt`
4. In your **Google Play Console** store listing:
   - Go to **Store Presence** -> **Store Settings**.
   - Ensure the **Website URL** is set to: `https://offlo.techorbitpvt.com`.
   - AdMob crawlers check the Play Store website field and automatically verify `https://offlo.techorbitpvt.com/app-ads.txt`.

---

## 4. Android Configuration (`AndroidManifest.xml`)

In `android/app/src/main/AndroidManifest.xml`, the AdMob Application ID is registered under the `<application>` tag:

```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-6499613268931436~3242751098" />
```

Ensure this ID strictly matches your App ID in the AdMob console.

---

## 5. Feature Gating Logic & User Experience

### 10 Boards Cap (Watch to Unlock)
- Users can create up to 10 boards completely free.
- When creating board #11, Offlo checks:
  ```typescript
  const limitInfo = adGateService.getBoardLimitInfo(boards.length);
  if (limitInfo.isLocked) {
    // Open AdUnlockModal with featureType='board'
  }
  ```
- User watches a 15–30 second sponsor video.
- On completion, `adGateService.unlockBoardSlot(1)` increments the user's permanent bonus board slots, and the board creation proceeds automatically.

### 10 Members Cap (Watch to Unlock)
- Free workspaces can invite up to 10 collaborators.
- When inviting member #11, Offlo checks:
  ```typescript
  const memberInfo = adGateService.getMemberLimitInfo(workspaceId, members.length);
  if (memberInfo.isLocked) {
    // Open AdUnlockModal with featureType='member'
  }
  ```
- User completes the video ad -> `adGateService.unlockMemberSeat(workspaceId, 1)` unlocks the seat and sends the invitation immediately.

---

## 6. 30-Minute Timed Periodic Video Ads

### Non-Disruptive Rule (AdMob Policy Compliant)
- **Never interrupt user typing**: Ads must never display while the user is inside a Card Detail modal, writing descriptions, or dragging tasks across Kanban columns.
- **Natural Transition Triggers**:
  - Offlo checks `adGateService.shouldShowPeriodicAd()` every 60 seconds.
  - If 30 minutes have elapsed, an `isAdDue` flag is marked.
  - The video ad is triggered only when the user performs a natural navigation (e.g. clicking "Home", switching workspaces, or closing a modal).
- After the ad is displayed, `adGateService.recordPeriodicAdShown()` sets the timestamp and resets the 30-minute timer.

---

## 7. Testing vs. Production Ads

> [!CAUTION]
> **Never click your own live production ads!** Doing so will cause Google to permanently ban your AdMob account for invalid traffic.

### How to Safely Test:
1. **AdMob Test Device IDs**:
   - In AdMob dashboard, go to **Settings** -> **Test Devices**.
   - Add your physical Android phone's Advertising ID (found under Android **Settings** -> **Google** -> **Ads**).
   - This ensures your real device always receives test ads without triggering invalid traffic warnings.
2. In `src/services/admob.ts`, testing mode can be toggled via `initializeForTesting: true` during local debugging.
