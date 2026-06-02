/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }
  return aiClient;
}

// REST Api check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    isAiSupported: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY',
  });
});

/* Real-time Sales Coach feedback loop */
app.post('/api/tutor/feedback', async (req: express.Request, res: express.Response) => {
  try {
    const { currentPitchText, fullTranscriptSoFar, config, elapsedSeconds } = req.body;

    if (!currentPitchText || currentPitchText.trim() === '') {
      return res.status(400).json({ error: 'currentPitchText is required for feedback.' });
    }

    const client = getGeminiClient();

    if (!client) {
      // Local rule-based analyzer when Gemini API Key is not set or placeholder
      console.log('Using local sandbox rule-based sales analyzer');
      const pacingVal = currentPitchText.split(/\s+/).length > 25 ? 'too-fast' : 'good';
      const lowercase = currentPitchText.toLowerCase();

      // Simple keywords objections matching
      let objection: string | null = null;
      let optionTip: string | null = null;

      if (lowercase.includes('price') || lowercase.includes('cost') || lowercase.includes('expensive')) {
        objection = 'Customer is sensitive to licensing costs or budgets.';
        optionTip = `Explain ROI value or emphasize that ${config.productName}'s licensing includes full implementation consulting!`;
      } else if (lowercase.includes('security') || lowercase.includes('leak') || lowercase.includes('data')) {
        objection = 'Customer is anxious about technical compliance or breach risk.';
        optionTip = 'Reference fully-backed cloud compliance standards and standard 256-bit encryption!';
      }

      // Default feedback object
      const sandboxFeedback = {
        timestamp: elapsedSeconds || 0,
        transcriptChunk: currentPitchText,
        pacingFeedback: pacingVal,
        pacingText: pacingVal === 'too-fast' 
          ? "You pitched rapidly. Slow down, breathe, and use pause structures." 
          : "Speaking pacing is excellent. Flow is steady and conversational.",
        sentiment: lowercase.includes('problem') || lowercase.includes('difficult') ? 'negative' : 'positive',
        sentimentScore: lowercase.includes('problem') ? -0.4 : 0.6,
        suggestions: [
          `Highlight the secondary feature: ${config.keyFeatures?.[0] || 'Uncompromising performance'}.`,
          `Address the persona (${config.customerPersonaName}) specifically by using benefit-driven metrics.`,
          "Pause for 2 seconds to let the buyer formulate their thought or comment query."
        ],
        objectionDetected: objection,
        objectionResponseTip: optionTip,
        isSandboxMode: true
      };

      return res.json(sandboxFeedback);
    }

    // Prepare system instructions and prompt
    const systemInstruction = `You are an elite enterprise Sales Tutor and pitch coach.
Your job is to analyze live speech chunks from an agent during client meetings, evaluate metrics, detect objections from your configured customer persona, and return direct actionable coaching tips.

Configured Product to Sell:
- Name: ${config.productName}
- Description: ${config.productDescription}
- Features: ${config.keyFeatures?.join(', ') || 'Enterprise integration, AI speed'}
- Pricing: ${config.pricing}

Target Customer Buyer Persona:
- Name: ${config.customerPersonaName}
- Persona Details: ${config.customerPersonaDetails}

You must analyze the newest speech segment: "${currentPitchText}".
Context of full conversation so far:
${fullTranscriptSoFar?.slice(-10)?.join('\n') || 'None'}

Evaluate and output JSON structure:
- pacingFeedback: 'good', 'too-fast' or 'too-slow' (assess words and speed based on readability)
- pacingText: Quick explanation of why pacing has that status and advice.
- sentiment: 'positive', 'neutral', 'negative'
- sentimentScore: decimal between -1.0 (very negative) and +1.0 (very positive)
- suggestions: List of 2 to 3 live coaching advice tips. Match advice to the Persona! If it's a CFO, focus on pricing/ROI. If a CTO, focus on code/architectural feasibility. Keep tips very short (max 10 words each) for quick real-time reading on the screen.
- objectionDetected: A short label of the customer objection or doubt found in the text chunk, or null if none.
- objectionResponseTip: Specific talking-point tip to overcome the objection, or null if none.`;

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Provide live pitch evaluation for transcript segment: "${currentPitchText}" at elapsed time ${elapsedSeconds}s.`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['pacingFeedback', 'pacingText', 'sentiment', 'sentimentScore', 'suggestions'],
          properties: {
            pacingFeedback: { type: Type.STRING, enum: ['good', 'too-fast', 'too-slow'] },
            pacingText: { type: Type.STRING },
            sentiment: { type: Type.STRING, enum: ['positive', 'neutral', 'negative'] },
            sentimentScore: { type: Type.NUMBER },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            objectionDetected: { type: Type.STRING, nullable: true },
            objectionResponseTip: { type: Type.STRING, nullable: true },
          },
        },
      },
    });

    const parsedData = JSON.parse(response.text || '{}');
    // Ensure timestamp is injected
    parsedData.timestamp = elapsedSeconds || 0;
    parsedData.transcriptChunk = currentPitchText;
    res.json(parsedData);

  } catch (error: any) {
    console.error('Error analyzing live sales pitch chunk:', error);
    res.status(500).json({ error: error.message || 'Error executing sales analysis.' });
  }
});

/* Complete Meeting Pitch Analysis */
app.post('/api/tutor/analyze-complete', async (req: express.Request, res: express.Response) => {
  try {
    const { session } = req.body;

    if (!session || !session.dialogue || session.dialogue.length === 0) {
      return res.status(400).json({ error: 'At least one speaker conversation line is required for analysis.' });
    }

    const { config } = session;
    const dialogueSummary = session.dialogue.map((d: any) => `[${d.speaker === 'agent' ? 'Sales Agent' : 'Customer'}] ${d.text}`).join('\n');
    const client = getGeminiClient();

    if (!client) {
      console.log('Generating sandbox retrospective meeting scorecard');
      // Dynamic calculations based on mock criteria
      const dialogueLines = session.dialogue.length;
      const numAgentWords = session.dialogue.filter((d: any) => d.speaker === 'agent').reduce((acc: number, cur: any) => acc + cur.text.split(/\s+/).length, 0);
      const isFeatureSetDiscussed = config.keyFeatures?.some((f: string) => dialogueSummary.toLowerCase().includes(f.toLowerCase().slice(0, 5)));

      const valPropScore = isFeatureSetDiscussed ? 88 : 65;
      const pacingScore = numAgentWords / (session.durationSeconds || 1) < 2.5 ? 90 : 72;
      const objectionScore = dialogueSummary.toLowerCase().includes('price') ? 85 : 75;
      const sentimentScore = dialogueSummary.toLowerCase().includes('thank') ? 82 : 78;

      const overall = Math.round((valPropScore + pacingScore + objectionScore + sentimentScore) / 4);

      const responseRetrospective = {
        overallScore: overall,
        summary: `Excellent attempt pitching ${config.productName} to ${config.customerPersonaName}. The conversation spanned ${session.durationSeconds}s, showing a decent balance of feature exploration. Engage more actively in objection handling to increase confidence metrics.`,
        strengths: [
          `Explained features such as "${config.keyFeatures?.[0] || 'modular reliability'}" clearly.`,
          "Maintained a respectful, helpful tone throughout.",
          "Kept questions open-ended to invite customer responses."
        ],
        weaknesses: [
          dialogueSummary.toLowerCase().includes('pricing') ? "Slicked past values too fast when licensing constraints were stated." : "Did not explicitly close the pitch with direct product monetization pricing.",
          pacingScore < 80 ? "Pacing felt slightly rushed in the middle when detailing compliance details." : "Could structure objections response more metrics-first."
        ],
        objectionsHandledWell: [
          dialogueSummary.toLowerCase().includes('pricing') ? "Handled cost objection on value benefits nicely." : "Established high warmth during opening statements."
        ],
        objectionsFailedOrMissed: [
          "Did not clarify exact implementation dependencies upfront for their workspace."
        ],
        actionItems: [
          "Practice introducing the product pricing structure explicitly at the 60% mark.",
          `Re-read ROI responses for ${config.customerPersonaName}.`,
          "Ensure secondary selling points are reinforced during active questioning."
        ],
        scorecard: {
          valueProposition: valPropScore,
          objectionHandling: objectionScore,
          pacingAndClarity: pacingScore,
          sentimentAndTone: sentimentScore
        },
        isSandboxMode: true
      };

      return res.json(responseRetrospective);
    }

    const systemInstruction = `You are an elite enterprise Sales Tutor and pitch reviewer.
Evaluate the complete meeting recording transcript dialogue of sales pitches and return a structured JSON evaluation retrospect scorecard report.

Configured Product Sold:
- Name: ${config.productName}
- Description: ${config.productDescription}
- Features: ${config.keyFeatures?.join(', ')}
- Pricing: ${config.pricing}

Target Customer Buyer Persona:
- Name: ${config.customerPersonaName}
- Persona Details: ${config.customerPersonaDetails}

You must inspect the full Dialogue sequence and compile numerical metrics, strengths, weaknesses, objection track-record, and a checklist of follow-up action items.

You must return a structured JSON report matching:
- overallScore: number (0-100 overall performance based on pitching standard)
- summary: string (honest, direct paragraph of evaluation review)
- strengths: string[] (List of 3 concrete pitch strengths)
- weaknesses: string[] (List of 2-3 pitch weaknesses or logical gaps)
- objectionsHandledWell: string[] (What objections were overcome seamlessly)
- objectionsFailedOrMissed: string[] (What objections could build better value)
- actionItems: string[] (Actionable bullet-points to perfect the next pitch)
- scorecard: Object with number fields (0-100): valueProposition, objectionHandling, pacingAndClarity, sentimentAndTone.`;

    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Evaluate this sales agent pitch dialogue:\n\n${dialogueSummary}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: [
            'overallScore',
            'summary',
            'strengths',
            'weaknesses',
            'objectionsHandledWell',
            'objectionsFailedOrMissed',
            'actionItems',
            'scorecard',
          ],
          properties: {
            overallScore: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            objectionsHandledWell: { type: Type.ARRAY, items: { type: Type.STRING } },
            objectionsFailedOrMissed: { type: Type.ARRAY, items: { type: Type.STRING } },
            actionItems: { type: Type.ARRAY, items: { type: Type.STRING } },
            scorecard: {
              type: Type.OBJECT,
              required: ['valueProposition', 'objectionHandling', 'pacingAndClarity', 'sentimentAndTone'],
              properties: {
                valueProposition: { type: Type.INTEGER },
                objectionHandling: { type: Type.INTEGER },
                pacingAndClarity: { type: Type.INTEGER },
                sentimentAndTone: { type: Type.INTEGER },
              },
            },
          },
        },
      },
    });

    const report = JSON.parse(response.text || '{}');
    res.json(report);

  } catch (error: any) {
    console.error('Error compiling completed meeting retrospection:', error);
    res.status(500).json({ error: error.message || 'Error processing speech metrics.' });
  }
});

// Setup Vite & static file serving based on process.env.NODE_ENV
async function startWebBackend() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Serve HTML
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Live Sales Tutor Server boot-ready running on port ${PORT}`);
  });
}

startWebBackend();
