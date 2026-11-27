import { GoogleGenAI } from '@google/genai';

// Retrieve API key if injected via environment variables or localStorage
export const getGeminiApiKey = (): string => {
  try {
    const fromStorage = localStorage.getItem('offlo_gemini_api_key');
    if (fromStorage) return fromStorage;
    const metaEnv = (import.meta as any).env;
    if (metaEnv?.VITE_GEMINI_API_KEY) return metaEnv.VITE_GEMINI_API_KEY;
    if (metaEnv?.GEMINI_API_KEY) return metaEnv.GEMINI_API_KEY;
  } catch (e) {
    // Ignore in non-browser context
  }
  return '';
};

export const setGeminiApiKey = (key: string): void => {
  try {
    localStorage.setItem('offlo_gemini_api_key', key.trim());
  } catch (e) {
    // Ignore
  }
};

export interface SrsPromptParams {
  companyName: string;
  industry: string;
  projectScope: string;
  features: string[];
  targetAudience?: string;
  securityCompliance?: string;
}

export interface PrdPromptParams {
  title: string;
  clientName: string;
  targetAudience: string;
  problemStatement: string;
  coreGoals: string[];
}

export interface SowPromptParams {
  clientName: string;
  projectTitle: string;
  timelineWeeks: number;
  budgetEstimate?: string;
  deliverables: string[];
}

export interface DemoPromptParams {
  clientName: string;
  industry: string;
  primaryServices: string[];
  brandTone?: string;
  primaryColor?: string;
}

export interface PitchPromptParams {
  companyName: string;
  recipientName?: string;
  domain: string;
  painPoints: string[];
  auditScore: number;
  demoUrl: string;
}

class AiService {
  private getClient(): GoogleGenAI | null {
    const key = getGeminiApiKey();
    if (!key) return null;
    try {
      return new GoogleGenAI({ apiKey: key });
    } catch (err) {
      console.warn('[Offlo AI] Failed to initialize GoogleGenAI client:', err);
      return null;
    }
  }

  /**
   * Generate IEEE 830 Software Requirements Specification (SRS)
   */
  async generateSrs(params: SrsPromptParams): Promise<string> {
    const client = this.getClient();

    if (client) {
      try {
        const prompt = `You are a Principal Enterprise Solutions Architect at TechOrbit.
Generate a formal, highly detailed, IEEE 830 compliant Software Requirements Specification (SRS) in Markdown for:
- Client Company: "${params.companyName}"
- Industry: "${params.industry}"
- Project Scope: "${params.projectScope}"
- Key Features to specify: ${params.features.join(', ')}
- Target Audience: "${params.targetAudience || 'Enterprise internal and external users'}"
- Security/Compliance Requirements: "${params.securityCompliance || 'SOC2, GDPR, Encrypted REST/TLS'}"

Structure the document with:
# Software Requirements Specification (IEEE 830)
## 1. Introduction (Purpose, Document Conventions, Intended Audience, Project Scope)
## 2. Overall Description (Product Perspective, User Classes & Characteristics, Operating Environment, Design Constraints)
## 3. System Features & Functional Requirements (Detailed Breakdown of each feature with inputs, processing, outputs, and validation rules)
## 4. External Interface Requirements (User Interfaces, Software Interfaces, API Protocols)
## 5. Non-Functional Requirements (Performance, Security & Encryption, Availability 99.9%, Scalability)
## 6. System Architecture Diagram (Include a valid Mermaid.js diagram with \`\`\`mermaid syntax)
## 7. Work Breakdown Structure (WBS) & Story Points Estimation

Make it professional, thorough, and ready to present to corporate board members.`;

        const response = await client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        if (response?.text) {
          return response.text;
        }
      } catch (err) {
        console.warn('[Offlo AI] Gemini API call failed, falling back to corporate template engine:', err);
      }
    }

    // High-fidelity fallback template
    return this.fallbackSrs(params);
  }

  /**
   * Generate Product Requirement Document (PRD)
   */
  async generatePrd(params: PrdPromptParams): Promise<string> {
    const client = this.getClient();

    if (client) {
      try {
        const prompt = `Generate a corporate Product Requirements Document (PRD) in Markdown for:
- Product Title: "${params.title}"
- Client: "${params.clientName}"
- Target Audience: "${params.targetAudience}"
- Problem Statement: "${params.problemStatement}"
- Core Goals: ${params.coreGoals.join(', ')}

Include: Executive Summary, Target Persona, Problem Analysis, User Journey Stories (As a user I want to...), Detailed Feature Specs with Acceptance Criteria, Release Phases (MVP vs V1.0), and Key Success Metrics (KPIs).`;

        const response = await client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        if (response?.text) {
          return response.text;
        }
      } catch (err) {
        console.warn('[Offlo AI] Gemini PRD call failed, using fallback:', err);
      }
    }

    return this.fallbackPrd(params);
  }

  /**
   * Generate Statement of Work (SOW) & Commercial Quotation
   */
  async generateSow(params: SowPromptParams): Promise<string> {
    const client = this.getClient();

    if (client) {
      try {
        const prompt = `Generate a formal Statement of Work (SOW) and Commercial Agreement in Markdown for:
- Client: "${params.clientName}"
- Project: "${params.projectTitle}"
- Timeline: ${params.timelineWeeks} Weeks
- Budget / Commercial Terms: "${params.budgetEstimate || '$18,500 USD'}"
- Scope Deliverables: ${params.deliverables.join(', ')}

Structure:
1. Agreement & Parties
2. Project Purpose & Scope of Work
3. Deliverables Schedule & Acceptance Milestones
4. Commercial Pricing & Payment Schedule (e.g. 40% Kickoff, 30% UAT, 30% Final Launch)
5. Out of Scope Exclusions
6. Intellectual Property & Confidentiality (NDA)
7. Sign-off & Approval Section`;

        const response = await client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        if (response?.text) {
          return response.text;
        }
      } catch (err) {
        console.warn('[Offlo AI] Gemini SOW call failed, using fallback:', err);
      }
    }

    return this.fallbackSow(params);
  }

  /**
   * Autonomous Demo Website Generator (Tailwind CSS + HTML5)
   */
  async generateDemoWebsite(params: DemoPromptParams): Promise<string> {
    const client = this.getClient();

    if (client) {
      try {
        const prompt = `You are a World-Class Frontend Engineer and UI/UX Designer.
Generate a self-contained, responsive, interactive single-page demo website tailored specifically for:
- Client Name: "${params.clientName}"
- Industry: "${params.industry}"
- Services/Capabilities: ${params.primaryServices.join(', ')}
- Brand Tone: "${params.brandTone || 'Modern, Premium, Enterprise Tech'}"
- Primary Accent: "${params.primaryColor || '#2563eb'}"

RULES:
1. Return ONLY the raw HTML starting with <!DOCTYPE html> and ending with </html>. Do not wrap in markdown code blocks.
2. Include <script src="https://cdn.tailwindcss.com"></script> in the head.
3. Include Google Fonts (Inter or Plus Jakarta Sans).
4. Include:
   - Modern Glassmorphism Navbar with Client Logo and "Schedule Live Demo" CTA.
   - High-impact Hero section with glowing badges, persuasive value proposition, and primary/secondary CTA buttons.
   - Interactive Feature / Capabilities Showcase with hover effects.
   - Interactive Live Demo Simulator widget (e.g. dynamic calculator, tabbed workflow preview, or interactive data dashboard card).
   - Social Proof / Metrics / Trust Badges (e.g., 99.9% Uptime, 3.4x Conversion).
   - Interactive Consultation Booking Form / Modal.
   - Elegant Footer with copyright notice: "Tailored Prototype • Prepared by TechOrbit Offlo for ${params.clientName}".
5. Ensure interactive JavaScript is included inline for tab switches, booking confirmation toast, or calculators.`;

        const response = await client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        let text = response?.text?.trim() || '';
        if (text) {
          // Clean up any markdown code fences if model returned them
          text = text.replace(/^```html\s*/i, '').replace(/\s*```$/i, '');
          return text;
        }
      } catch (err) {
        console.warn('[Offlo AI] Gemini Demo Website generation failed, using high-impact fallback:', err);
      }
    }

    return this.fallbackDemo(params);
  }

  /**
   * Automated Cold Outreach Email Pitch
   */
  async generateOutreachPitch(params: PitchPromptParams): Promise<{ subject: string; bodyHtml: string; bodyText: string }> {
    const client = this.getClient();

    if (client) {
      try {
        const prompt = `Write a high-converting, personalized B2B cold outreach email for Syed Abubakkar (Founder / Solutions Lead at TechOrbit) reaching out to:
- Company: "${params.companyName}"
- Prospect Name: "${params.recipientName || 'Founder / CTO'}"
- Target Website: "${params.domain}"
- Identified Pain Points from Audit: ${params.painPoints.join(', ')}
- Audit Score: ${params.auditScore}/100
- Custom Interactive Demo URL: "${params.demoUrl}"

Requirements:
- Subject line must be punchy, respectful, and mention custom value (not salesy).
- Opening line references specific findings from their website.
- Highlight that we pre-built an interactive prototype specifically for their company so they can test drive the solution before any commitment.
- Strong low-friction Call to Action (e.g. "Take a 60-second look at the live demo here: [link]").
- Return as JSON with format: {"subject": "...", "bodyHtml": "...", "bodyText": "..."}`;

        const response = await client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });

        if (response?.text) {
          const parsed = JSON.parse(response.text);
          return {
            subject: parsed.subject || `Interactive Digital Concept for ${params.companyName}`,
            bodyHtml: parsed.bodyHtml || parsed.bodyText,
            bodyText: parsed.bodyText || parsed.bodyHtml,
          };
        }
      } catch (err) {
        console.warn('[Offlo AI] Gemini outreach pitch generation failed, using fallback:', err);
      }
    }

    return this.fallbackPitch(params);
  }

  // ============================================================================
  // Fallback Corporate Engines (Guaranteed instant response without API latency)
  // ============================================================================

  private fallbackSrs(params: SrsPromptParams): string {
    const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    return `# Software Requirements Specification (IEEE 830)
**Project Title**: ${params.companyName} Enterprise Platform  
**Target Organization**: ${params.companyName}  
**Industry Vertical**: ${params.industry}  
**Prepared By**: Syed Abubakkar — Solutions Architecture, TechOrbit Offlo  
**Date**: ${dateStr}  
**Document Version**: 1.0.0 (Release Candidate)  

---

## 1. Introduction

### 1.1 Purpose
This document specifies the software requirements for the bespoke enterprise software solution designed for **${params.companyName}**. It encompasses functional workflows, system interface protocols, non-functional security constraints, and architecture deployment topologies.

### 1.2 Document Conventions
- **MUST / SHALL**: Mandatory requirement.
- **SHOULD**: High priority recommendation.
- **MAY**: Optional capability for phase 2 release.

### 1.3 Intended Audience
This specification is intended for the executive leadership of ${params.companyName}, project managers, technical leads, and QA engineers.

### 1.4 Project Scope
${params.projectScope || `The primary objective is to engineer a secure, highly-scalable, cloud-native digital infrastructure that resolves existing operational bottlenecks, optimizes user conversion, and provides real-time visibility into mission-critical workflows.`}

---

## 2. Overall Description

### 2.1 Product Perspective
The proposed system operates as an autonomous, multi-tenant digital hub connecting corporate stakeholders, administrative operators, and end-clients through responsive edge interfaces and real-time event synchronization.

### 2.2 User Classes and Personas
1. **Corporate Executive / Admin**: Global dashboard view, analytics oversight, user privilege management, audit reports.
2. **Operations Specialist / Team Member**: Day-to-day workflow execution, case processing, communication channels.
3. **End Client / Customer**: Frictionless portal access, self-service interactions, instant status notifications.

### 2.3 Operating Environment
- **Client Frontend**: Modern Web (Chrome, Safari, Edge, Firefox), Mobile-responsive layout (Tailwind CSS).
- **Backend Services**: High-throughput REST API with low-latency JSON serialization.
- **Database Engine**: Relational MySQL with strict foreign-key integrity, indexed timezones, and audit events.
- **Hosting Environment**: Hardened Linux cloud instances with automated SSL termination and CDN edge caching.

---

## 3. System Features & Functional Requirements

${params.features.map((feat, idx) => `### 3.${idx + 1} Feature: ${feat}
- **Description**: Dedicated automated module executing ${feat.toLowerCase()} across ${params.companyName}'s ecosystem.
- **Inputs**: Authenticated user request payloads, form data, and webhook event notifications.
- **Processing Logic**:
  1. Validate payload schema against strict OpenAPI schemas.
  2. Execute business rule authorization and role-based access control.
  3. Commit state mutation atomically within database transactions.
  4. Dispatch transactional notifications via SMTP mailer.
- **Outputs**: HTTP 200/201 JSON response with persistent entity UUID and audit timestamp.
`).join('\n')}

---

## 4. External Interface & API Requirements

### 4.1 User Interfaces
- Responsive design adapting to Desktop (1920x1080), Laptop (1366x768), Tablet (768px), and Smartphone (390px).
- Maximum First Contentful Paint (FCP) under 800ms.

### 4.2 Communications & Protocol Interfaces
- All client-to-server traffic is encrypted using **TLS 1.3 / HTTPS**.
- Transactional email events handled via port 465 authenticated SMTP with SSL/TLS stream wrappers.

---

## 5. Non-Functional Requirements (NFR)

| Metric | Specification Target | Verification Method |
| :--- | :--- | :--- |
| **API Response Time** | $\\le 200\\text{ms}$ at 95th percentile | Automated load testing |
| **System Availability** | $99.9\\%$ Uptime | Health check polling |
| **Data Encryption** | AES-256 at rest, TLS 1.3 in transit | Security audit checklist |
| **Concurrent Users** | Up to 10,000 active sessions | Cloud horizontal scaling |

---

## 6. System Architecture Topology

\`\`\`mermaid
graph TD
    Client["Client Browser / Mobile PWA"] --> Cloudflare["Cloudflare CDN & Edge Shield"]
    Cloudflare --> APIGateway["Offlo Enterprise API Gateway"]
    APIGateway --> Auth["Authentication & RBAC Engine"]
    APIGateway --> CoreServices["Core Business Logic Engine"]
    CoreServices --> DB[("MySQL Database (Strict Schema)")]
    CoreServices --> SMTP["TechOrbit SMTP Mail Engine"]
    CoreServices --> Audit["Real-time Event Logger"]
\`\`\`

---

## 7. Work Breakdown Structure (WBS) & Estimation

| Milestone | Deliverable | Duration | Story Points |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Architecture Blueprint & Database Migration | Week 1 | 8 SP |
| **Phase 2** | Core API Services & Security Hardening | Weeks 2-3 | 13 SP |
| **Phase 3** | Interactive Responsive UI & Dashboards | Weeks 3-4 | 13 SP |
| **Phase 4** | Automated Email Notifications & Integrations | Week 5 | 5 SP |
| **Phase 5** | QA Testing, Security Audit & Staging Release | Week 6 | 8 SP |
| **Phase 6** | Production Cutover & Client Handover | Week 7 | 3 SP |

---
*Generated by TechOrbit Offlo Corporate Documentation Engine.*`;
  }

  private fallbackPrd(params: PrdPromptParams): string {
    return `# Product Requirements Document (PRD)
**Product**: ${params.title}  
**Client**: ${params.clientName}  
**Status**: Approved for Development  

## 1. Problem Statement
${params.problemStatement || `${params.clientName} requires an all-in-one digital operating platform to replace fragmented manual tooling, eliminate communication delays, and accelerate customer conversion.`}

## 2. Core Strategic Goals
${params.coreGoals.map((g, i) => `${i + 1}. **${g}**`).join('\n')}

## 3. Target Audience & Personas
- **Primary**: Enterprise decision-makers requiring consolidated metrics and control.
- **Secondary**: Front-line team members executing rapid client deliverables.

## 4. Release Criteria & Acceptance Standards
- Zero critical security vulnerabilities.
- Sub-second average interaction latency.
- Full mobile responsiveness across iOS Safari and Android Chrome.`;
  }

  private fallbackSow(params: SowPromptParams): string {
    return `# Statement of Work (SOW) & Commercial Quotation
**Client**: ${params.clientName}  
**Project**: ${params.projectTitle}  
**Execution Partner**: TechOrbit Solutions  
**Estimated Project Duration**: ${params.timelineWeeks} Weeks  
**Total Commercial Value**: ${params.budgetEstimate || '$18,500 USD'}  

---

### 1. Scope of Deliverables
${params.deliverables.map((d, i) => `#### Deliverable ${i + 1}: ${d}
Full technical implementation, QA validation, and production deployment.`).join('\n\n')}

### 2. Commercial Milestone Schedule
- **Milestone 1: Project Kickoff & SRS Approval (40%)**: Due upon contract signature.
- **Milestone 2: Staging Prototype & Interactive Sandbox (30%)**: Due upon client functional sign-off.
- **Milestone 3: Production Deployment & Final Handover (30%)**: Due upon final release and DNS cutover.

### 3. Acceptance & Authorization
Both parties agree to the scope and terms specified in this document.`;
  }

  private fallbackDemo(params: DemoPromptParams): string {
    const brandColor = params.primaryColor || '#2563eb';
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${params.clientName} — Next-Gen Corporate Platform</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; }
    .bg-accent { background-color: ${brandColor}; }
    .text-accent { color: ${brandColor}; }
    .border-accent { border-color: ${brandColor}; }
  </style>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen flex flex-col selection:bg-blue-600 selection:text-white">

  <!-- Navigation -->
  <header class="border-b border-white/10 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center font-extrabold text-white text-base shadow-lg shadow-blue-500/30">
          ${params.clientName.substring(0, 2).toUpperCase()}
        </div>
        <span class="font-bold text-lg text-white tracking-tight">${params.clientName}</span>
        <span class="hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
          Enterprise Demo
        </span>
      </div>

      <div class="hidden md:flex items-center gap-6 text-sm text-slate-300 font-medium">
        <a href="#services" class="hover:text-white transition-colors">Services</a>
        <a href="#capabilities" class="hover:text-white transition-colors">Capabilities</a>
        <a href="#simulator" class="hover:text-white transition-colors">Live Sandbox</a>
      </div>

      <div class="flex items-center gap-3">
        <button onclick="document.getElementById('booking-modal').classList.remove('hidden')" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-blue-500/25 transition-all transform active:scale-95 cursor-pointer">
          Book Consultation
        </button>
      </div>
    </div>
  </header>

  <!-- Hero Section -->
  <section class="relative pt-16 pb-20 overflow-hidden">
    <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/30 via-slate-950 to-slate-950 pointer-events-none"></div>
    <div class="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-blue-300 mb-6 font-medium">
        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        Built for ${params.industry} Leaders
      </div>

      <h1 class="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight mb-6">
        Modernize <span class="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">${params.clientName}</span> with Autonomous Speed
      </h1>

      <p class="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed">
        Engineered specifically for ${params.clientName}. Experience streamlined client pipelines, automated reporting, and enterprise-grade performance.
      </p>

      <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button onclick="document.getElementById('simulator').scrollIntoView({ behavior: 'smooth' })" class="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-xl shadow-blue-500/30 transition-all cursor-pointer">
          Explore Interactive Sandbox ↓
        </button>
        <button onclick="document.getElementById('booking-modal').classList.remove('hidden')" class="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/15 transition-all cursor-pointer">
          Request Full Deployment Scope
        </button>
      </div>

      <!-- Trust Metrics -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 pt-12 border-t border-white/10">
        <div class="p-4 rounded-xl bg-white/5 border border-white/5">
          <div class="text-2xl sm:text-3xl font-bold text-white">99.98%</div>
          <div class="text-xs text-slate-400 mt-1">Operational Reliability</div>
        </div>
        <div class="p-4 rounded-xl bg-white/5 border border-white/5">
          <div class="text-2xl sm:text-3xl font-bold text-blue-400">&lt; 180ms</div>
          <div class="text-xs text-slate-400 mt-1">Global Response Time</div>
        </div>
        <div class="p-4 rounded-xl bg-white/5 border border-white/5">
          <div class="text-2xl sm:text-3xl font-bold text-emerald-400">3.8x</div>
          <div class="text-xs text-slate-400 mt-1">Lead Conversion Lift</div>
        </div>
        <div class="p-4 rounded-xl bg-white/5 border border-white/5">
          <div class="text-2xl sm:text-3xl font-bold text-purple-400">SOC2 Type II</div>
          <div class="text-xs text-slate-400 mt-1">Security Standard</div>
        </div>
      </div>
    </div>
  </section>

  <!-- Interactive Sandbox Simulator Section -->
  <section id="simulator" class="py-16 bg-slate-900/60 border-y border-white/10">
    <div class="max-w-6xl mx-auto px-4 sm:px-6">
      <div class="text-center mb-10">
        <h2 class="text-2xl sm:text-3xl font-bold text-white mb-2">Interactive Capabilities Sandbox</h2>
        <p class="text-slate-400 text-sm">Test drive the bespoke modules configured for ${params.clientName}.</p>
      </div>

      <div class="bg-slate-900 rounded-2xl border border-white/10 shadow-2xl p-6 sm:p-8">
        <!-- Interactive Tabs -->
        <div class="flex flex-wrap gap-2 border-b border-white/10 pb-4 mb-6">
          ${params.primaryServices.map((srv, idx) => `
            <button onclick="switchTab(${idx})" id="tab-btn-${idx}" class="px-4 py-2 rounded-lg text-sm font-medium transition-all ${idx === 0 ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}">
              ${srv}
            </button>
          `).join('')}
        </div>

        <!-- Dynamic Content Box -->
        <div id="tab-content" class="p-6 rounded-xl bg-slate-950 border border-white/5">
          <div class="flex items-center justify-between mb-4">
            <span class="text-xs font-semibold px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Live Real-Time Simulation
            </span>
            <span class="text-xs text-slate-500">Target: ${params.clientName} Infrastructure</span>
          </div>
          <h3 id="tab-title" class="text-lg font-bold text-white mb-2">${params.primaryServices[0] || 'Core Architecture'}</h3>
          <p id="tab-desc" class="text-sm text-slate-300 mb-6 leading-relaxed">
            Automated, high-velocity operational pipeline configured with multi-tier access control, automated email receipts, and sub-second data streaming.
          </p>
          <div class="flex items-center gap-3">
            <button onclick="simulateAction()" id="btn-simulate" class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md transition-all cursor-pointer">
              Simulate Instant Workflow Trigger
            </button>
            <span id="sim-status" class="text-xs text-slate-400">Ready to test</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Interactive Booking Modal -->
  <div id="booking-modal" class="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 hidden">
    <div class="bg-slate-900 border border-white/15 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
      <button onclick="document.getElementById('booking-modal').classList.add('hidden')" class="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer">
        ✕
      </button>
      <h3 class="text-lg font-bold text-white mb-1">Schedule Architecture Walkthrough</h3>
      <p class="text-xs text-slate-400 mb-4">Direct discussion with Syed Abubakkar & the TechOrbit engineering team.</p>
      
      <form onsubmit="handleBookSubmit(event)" class="space-y-3">
        <div>
          <label class="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
          <input type="text" required placeholder="Executive Name" class="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-300 mb-1">Corporate Email</label>
          <input type="email" required placeholder="name@${params.clientName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com" class="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500" />
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-300 mb-1">Key Focus Area</label>
          <select class="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500">
            ${params.primaryServices.map(s => `<option>${s}</option>`).join('')}
            <option>Full End-to-End Rebuild</option>
          </select>
        </div>
        <button type="submit" class="w-full mt-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-500/25 transition-all cursor-pointer">
          Confirm Strategy Session
        </button>
      </form>
    </div>
  </div>

  <!-- Footer -->
  <footer class="mt-auto border-t border-white/10 py-8 bg-slate-950 text-center text-xs text-slate-500">
    <p>Tailored Interactive Concept Preview • Specially Engineered for <strong>${params.clientName}</strong> (${params.industry})</p>
    <p class="mt-1">Powered by TechOrbit Offlo Enterprise Studio • All Rights Reserved.</p>
  </footer>

  <script>
    const services = ${JSON.stringify(params.primaryServices)};
    function switchTab(index) {
      services.forEach((_, i) => {
        const btn = document.getElementById('tab-btn-' + i);
        if (btn) {
          btn.className = (i === index) 
            ? 'px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white transition-all'
            : 'px-4 py-2 rounded-lg text-sm font-medium bg-slate-800 text-slate-400 hover:text-white transition-all';
        }
      });
      document.getElementById('tab-title').innerText = services[index] || 'Service Overview';
      document.getElementById('tab-desc').innerText = 'Customized ' + (services[index] || 'operational') + ' module tailored for ${params.clientName}. Engineered with automated state sync and enterprise audit controls.';
      document.getElementById('sim-status').innerText = 'Ready to test ' + services[index];
    }

    function simulateAction() {
      const status = document.getElementById('sim-status');
      status.innerText = '⚡ Processing transaction in 42ms...';
      status.className = 'text-xs text-emerald-400 font-semibold animate-pulse';
      setTimeout(() => {
        status.innerText = '✓ Success: Event synced to ${params.clientName} core ledger.';
        status.className = 'text-xs text-emerald-400 font-semibold';
      }, 700);
    }

    function handleBookSubmit(e) {
      e.preventDefault();
      alert('Thank you! Your walkthrough request for ${params.clientName} has been logged. The TechOrbit team will connect within 2 business hours.');
      document.getElementById('booking-modal').classList.add('hidden');
    }
  </script>
</body>
</html>`;
  }

  private fallbackPitch(params: PitchPromptParams): { subject: string; bodyHtml: string; bodyText: string } {
    const subject = `Interactive Digital Prototype for ${params.companyName} [Live Demo Link]`;
    const bodyHtml = `
<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px;">
  <p>Hi ${params.recipientName || 'there'},</p>
  
  <p>I was analyzing the digital infrastructure for <strong>${params.companyName}</strong> (${params.domain}) and noticed a few high-impact opportunities to accelerate your customer conversion and operational speed.</p>
  
  <p>Specifically, our technical audit noted:</p>
  <ul>
    ${params.painPoints.map(p => `<li>${p}</li>`).join('')}
  </ul>

  <p>Rather than sending a standard pitch deck, our engineering team took the liberty of <strong>pre-building an interactive prototype tailored specifically for ${params.companyName}</strong> so you can test drive the proposed solution directly:</p>

  <p style="margin: 25px 0;">
    <a href="${params.demoUrl}" style="background: #0052cc; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
      Launch ${params.companyName} Interactive Demo →
    </a>
  </p>

  <p>We've also compiled a complete IEEE 830 Software Requirements Specification (SRS) and architecture breakdown ready for your technical team.</p>

  <p>Would you be open to a 10-minute walkthrough later this week?</p>

  <p style="margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 15px; font-size: 13px; color: #64748b;">
    Best regards,<br/>
    <strong>Syed Abubakkar</strong><br/>
    Founder & Solutions Architect, TechOrbit Offlo<br/>
    <a href="mailto:thesyedabubakkar@gmail.com" style="color: #0052cc;">thesyedabubakkar@gmail.com</a>
  </p>
</div>`;

    const bodyText = `Hi ${params.recipientName || 'there'},

I was analyzing the digital infrastructure for ${params.companyName} (${params.domain}) and noticed key opportunities to accelerate your customer conversion.

Key findings from our audit:
${params.painPoints.map(p => `- ${p}`).join('\n')}

Rather than sending a slide deck, we pre-built an interactive prototype tailored specifically for ${params.companyName}:
${params.demoUrl}

Would you be open to a 10-minute walkthrough later this week?

Best regards,
Syed Abubakkar
Founder & Solutions Architect, TechOrbit Offlo
thesyedabubakkar@gmail.com`;

    return { subject, bodyHtml, bodyText };
  }
}

export const aiService = new AiService();
