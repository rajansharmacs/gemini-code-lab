/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PitchConfig {
  id: string;
  productName: string;
  productDescription: string;
  customerPersonaName: string;
  customerPersonaDetails: string;
  keyFeatures: string[];
  pricing: string;
}

export interface PitchCoachingFeedback {
  timestamp: number; // seconds from start
  transcriptChunk: string;
  pacingFeedback: 'good' | 'too-fast' | 'too-slow';
  pacingText: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  sentimentScore: number; // -1 to +1
  suggestions: string[];
  objectionDetected: string | null;
  objectionResponseTip: string | null;
}

export interface DialogueTurn {
  id: string;
  speaker: 'agent' | 'customer'; // 'agent' is the user, 'customer' are simulated customers or system labels
  text: string;
  timestamp: number; // in seconds
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface ScorecardBreakdown {
  valueProposition: number; // 0-100
  objectionHandling: number; // 0-100
  pacingAndClarity: number; // 0-100
  sentimentAndTone: number; // 0-100
}

export interface PitchRetrospectiveAnalysis {
  overallScore: number; // 0-100
  summary: string;
  strengths: string[];
  weaknesses: string[];
  objectionsHandledWell: string[];
  objectionsFailedOrMissed: string[];
  actionItems: string[];
  scorecard: ScorecardBreakdown;
}

export interface MeetingSession {
  id: string;
  title: string;
  createdAt: string;
  config: PitchConfig;
  durationSeconds: number;
  dialogue: DialogueTurn[];
  feedbacks: PitchCoachingFeedback[];
  analysis?: PitchRetrospectiveAnalysis;
  videoBlobUrl?: string;
  audioBlobUrl?: string;
}
