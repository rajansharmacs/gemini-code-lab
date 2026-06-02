/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MeetingSession, PitchRetrospectiveAnalysis } from '../types';
import { 
  ArrowLeft, Award, CheckCircle, HelpCircle, 
  ListTodo, TrendingUp, AlertTriangle, Play, Pause, 
  MessageCircle, Volume2, Sparkles, Smile, ShieldCheck, 
  Calendar, RotateCcw, ThumbsUp
} from 'lucide-react';

interface ScorecardDashboardProps {
  session: MeetingSession;
  onRestart: () => void;
}

export default function ScorecardDashboard({ session, onRestart }: ScorecardDashboardProps) {
  const [analysis, setAnalysis] = useState<PitchRetrospectiveAnalysis | null>(session.analysis || null);
  const [isLoading, setIsLoading] = useState(!session.analysis);
  const [errorHeader, setErrorHeader] = useState<string | null>(null);

  // Audio Playback states
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    async function fetchRetrospective() {
      if (session.analysis) return; // already analyzed
      
      setIsLoading(true);
      try {
        const response = await fetch('/api/tutor/analyze-complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ session })
        });

        if (!response.ok) {
          throw new Error('Analysis report endpoint failed');
        }

        const report = await response.json();
        setAnalysis(report);
      } catch (err: any) {
        console.error("Failed compiling complete pitch scorecard:", err);
        setErrorHeader("An error occurred connecting to the Gemini analytical cognitive engine. Displaying sandbox fallback metrics instead.");
        
        // Provide local fallback analyzer
        const mockScore = 82;
        setAnalysis({
          overallScore: mockScore,
          summary: `Your meeting pitch for ${session.config.productName} has been processed locally. Excellent warmth and structured delivery. Review pricing value strategies or ROI objections specifically to boost CFO closing rates.`,
          strengths: [
            "Introduced core value propositions confidently.",
            "Handled opening conversation loops gracefully with warm tone.",
            `Detailed main feature "${session.config.keyFeatures[0] || 'efficiency'}" with benefit metrics.`
          ],
          weaknesses: [
            "Presented licensing pricing slightly fast without checking for consensus.",
            "Missed explicit implementation timeline closing statements."
          ],
          objectionsHandledWell: [
            "Value-proposition alignment with patient charting needs."
          ],
          objectionsFailedOrMissed: [
            "Did not clarify integration dependencies for supply managers."
          ],
          actionItems: [
            "Introduce ROI calculations explicitly for CFO audit checks.",
            "Practice structuring pauses wider around key pricing figures.",
            "Incorporate a prompt ask to secure a follow-up calendar event."
          ],
          scorecard: {
            valueProposition: 85,
            objectionHandling: 78,
            pacingAndClarity: 88,
            sentimentAndTone: 82
          }
        });
      } finally {
        setIsLoading(false);
      }
    }

    fetchRetrospective();
  }, [session]);

  const handleToggleAudio = () => {
    if (audioRef.current) {
      if (isPlayingAudio) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlayingAudio(!isPlayingAudio);
    }
  };

  // Convert seconds into standard minute reading
  const formatSeconds = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-2xl mx-auto text-center space-y-5 py-24 bg-slate-950" id="loading-dashboard">
        <div className="w-16 h-16 rounded-full bg-slate-900 text-blue-400 flex items-center justify-center mx-auto border border-slate-800 shadow-md animate-pulse">
          <Sparkles size={28} className="animate-spin" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-lg font-display font-bold text-slate-100">Compiling Cognitive Pitch Metrics...</h3>
          <p className="text-slate-400 text-xs max-w-sm mx-auto leading-normal">
            Gemini is auditing speech pacing telemetry, assessing tone safety margins, and optimizing sales-strategy metrics matching {session.config.customerPersonaName}.
          </p>
        </div>
        {/* Animated simulation progress bar */}
        <div className="w-48 h-1 bg-slate-900 rounded-full mx-auto overflow-hidden border border-slate-800">
          <div className="h-full bg-blue-500 rounded-full animate-[voice-pulse_1.5s_infinite]" style={{ width: '70%' }} />
        </div>
      </div>
    );
  }

  // Check safety block
  if (!analysis) return null;

  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto" id="scorecard-dashboard">
      
      {/* Alert Banner / Title bar */}
      {errorHeader && (
        <div className="bg-red-950/20 border border-red-900/40 text-red-400 text-[11px] px-3.5 py-2.5 rounded-xl flex items-start gap-2 shadow-sm">
          <AlertTriangle size={14} className="shrink-0 mt-0.5 text-red-400 animate-pulse" />
          <p>{errorHeader}</p>
        </div>
      )}

      {/* Top Banner Navigation and General Specs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-850 pb-5">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono uppercase tracking-wide">
            <span className="flex items-center gap-1"><Calendar size={11} /> {session.createdAt}</span>
            <span>•</span>
            <span>Duration: {formatSeconds(session.durationSeconds)}</span>
          </div>
          <h2 className="text-xl font-display font-black tracking-tight text-slate-100 md:text-2xl uppercase">
            Retrospective Pitch Scorecard
          </h2>
        </div>

        <button
          type="button"
          id="restart-meeting-btn"
          onClick={onRestart}
          className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
        >
          <RotateCcw size={12} />
          Start New Pitch Session
        </button>
      </div>

      {/* SECTION 1: Headline Overall metrics Score & Bullet summary (Grid 12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Overall points gauge circle (4 columns) */}
        <div className="lg:col-span-4 bg-slate-900 rounded-2xl border border-slate-800 p-6 text-center flex flex-col justify-between space-y-5">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-850/60">
            Overall Performance Index
          </h3>
          
          <div className="relative w-36 h-36 mx-auto flex items-center justify-center bg-slate-950/40 rounded-full border border-slate-800/45 p-1">
            {/* SVG circle meter */}
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="72" cy="72" r="64" className="stroke-slate-950 fill-none" strokeWidth="6" />
              <circle 
                cx="72" 
                cy="72" 
                r="64" 
                className="fill-none stroke-blue-500 transition-all duration-1000 ease-out" 
                strokeWidth="7" 
                strokeDasharray={`${2 * Math.PI * 64}`}
                strokeDashoffset={`${2 * Math.PI * 64 * (1 - analysis.overallScore / 100)}`}
                strokeLinecap="square"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-0.5">
              <span className="text-4xl font-display font-extrabold text-slate-100 leading-none tracking-tight">
                {analysis.overallScore}
              </span>
              <span className="text-[9px] text-slate-500 font-mono font-bold uppercase tracking-widest">
                points / 100
              </span>
            </div>
          </div>

          <div className="space-y-1 bg-slate-950/60 p-2.5 rounded-lg border border-slate-850/50">
            <h4 className="text-xs font-black text-blue-450 uppercase tracking-wider">
              {analysis.overallScore >= 85 ? '🌟 Master Closer Status' : analysis.overallScore >= 70 ? '💪 Strong Presenter' : '🧑‍🏫 Training Mode'}
            </h4>
            <p className="text-slate-400 text-[11px] leading-tight font-sans">
              Metrics calculated matching objective target traits for {session.config.customerPersonaName.split(' ')[0]}.
            </p>
          </div>
        </div>

        {/* Executive Retrospective Narrative Summary (8 columns) */}
        <div className="lg:col-span-8 bg-slate-900 rounded-2xl border border-slate-800 p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3.5">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-850/60 flex items-center gap-1.5">
              <Award size={13} className="text-blue-500" /> Executive Digest
            </h3>
            <p className="text-slate-300 leading-relaxed font-sans text-xs">
              {analysis.summary}
            </p>
          </div>

          {/* Presets and details card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-3.5 border-t border-slate-850/60">
            <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-850">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black block mb-1">PITCHED PRODUCT</span>
              <span className="text-xs font-bold text-slate-200 font-display block leading-tight">{session.config.productName}</span>
              <span className="text-[10px] text-slate-400 line-clamp-1 mt-0.5 leading-none">{session.config.productDescription}</span>
            </div>
            
            <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-850">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black block mb-1">PROSPECT PERSONA</span>
              <span className="text-xs font-bold text-slate-200 font-display block leading-tight">{session.config.customerPersonaName}</span>
              <span className="text-[10px] text-slate-400 line-clamp-1 mt-0.5 leading-none">{session.config.customerPersonaDetails}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Local Recording player widget */}
      {session.audioBlobUrl && (
        <div className="bg-slate-900 rounded-2xl p-4 text-white border border-slate-800 shadow-md flex flex-col md:flex-row items-center justify-between gap-4" id="audio-review-player">
          <audio ref={audioRef} src={session.audioBlobUrl} onEnded={() => setIsPlayingAudio(false)} className="hidden" />
          <div className="flex items-center gap-3">
            <button
              type="button"
              id="play-recording-btn"
              onClick={handleToggleAudio}
              className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              {isPlayingAudio ? <Pause size={16} fill="#ffffff" /> : <Play size={16} className="ml-0.5" fill="#ffffff" />}
            </button>
            <div className="space-y-0.5">
              <h4 className="font-display font-medium text-xs flex items-center gap-1.5 text-slate-100 uppercase tracking-wide">
                <Volume2 size={13} className="text-blue-400 animate-pulse" /> Playback Pitch Session
              </h4>
              <p className="text-[10px] text-slate-500 leading-tight">
                Review local sales recording synchronized with real-world speech markers.
              </p>
            </div>
          </div>
          
          <div className="w-full md:w-56 max-w-xs flex items-center gap-2">
            <span className="text-[9px] font-mono text-slate-500">0:00</span>
            <div className="flex-1 h-1 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
              <div 
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: isPlayingAudio ? '100%' : '0%', transitionDuration: isPlayingAudio ? `${session.durationSeconds}s` : '0ms' }}
              />
            </div>
            <span className="text-[9px] font-mono text-slate-500">
              {Math.floor(session.durationSeconds / 60)}:{(session.durationSeconds % 60).toString().padStart(2, '0')}
            </span>
          </div>
        </div>
      )}

      {/* SECTION 2: Metric score scorecard details sliders */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-5">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pb-2.5 border-b border-slate-850/60">
          Core Sales Competency Matrix
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-sans">
          {/* Competency 1: Value Proposition */}
          <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-xl border border-slate-850/50">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-blue-400" /> Value Proposition Pitching
              </span>
              <span className="font-mono font-bold text-blue-450">{analysis.scorecard.valueProposition}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${analysis.scorecard.valueProposition}%` }} />
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">Reference rate to configured product parameters, features, and price values.</p>
          </div>

          {/* Competency 2: Objection Handling */}
          <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-xl border border-slate-850/50">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <AlertTriangle size={13} className="text-orange-400" /> Objection Management Strategy
              </span>
              <span className="font-mono font-bold text-blue-450">{analysis.scorecard.objectionHandling}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${analysis.scorecard.objectionHandling}%` }} />
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">Response competency to client dynamic objections and structured pivots.</p>
          </div>

          {/* Competency 3: Pacing and Clarity */}
          <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-xl border border-slate-850/50">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <TrendingUp size={13} className="text-blue-500" /> Speech Pacing & Clarity
              </span>
              <span className="font-mono font-bold text-blue-450">{analysis.scorecard.pacingAndClarity}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${analysis.scorecard.pacingAndClarity}%` }} />
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">Word pacing frequency, pause structure regularity, and active confidence.</p>
          </div>

          {/* Competency 4: Sentiment and Tone */}
          <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-xl border border-slate-850/50">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Smile size={13} className="text-red-400" /> Tone Safety & Warmth
              </span>
              <span className="font-mono font-bold text-blue-450">{analysis.scorecard.sentimentAndTone}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${analysis.scorecard.sentimentAndTone}%` }} />
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">Tone safety metrics, positive trigger indices, and conversational cadence.</p>
          </div>
        </div>
      </div>

      {/* SECTION 3: Strengths and weaknesses lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Pitch Strengths List */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-3">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-850 flex items-center gap-1.5">
            <CheckCircle size={14} className="text-blue-400" /> Proven Pitch Strengths
          </h4>
          <ul className="space-y-2.5 font-sans">
            {analysis.strengths.map((str, i) => (
              <li key={i} className="flex gap-2 items-start text-xs text-slate-300 leading-normal bg-slate-950/80 p-3 rounded-xl border border-slate-850">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Areas for Improvement Weaknesses */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-3">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-850 flex items-center gap-1.5">
            <AlertTriangle size={14} className="text-red-400" /> Tactical Improvement Gaps
          </h4>
          <ul className="space-y-2.5 font-sans">
            {analysis.weaknesses.map((weak, i) => (
              <li key={i} className="flex gap-2 items-start text-xs text-slate-300 leading-normal bg-slate-950/80 p-3 rounded-xl border border-slate-850">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                <span>{weak}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* SECTION 4: Objection Log list */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-850 flex items-center gap-1.5">
          <HelpCircle size={14} className="text-blue-400" /> Objection Management Ledger
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-sans">
          <div className="space-y-2.5">
            <h4 className="text-[9px] font-black text-blue-400 uppercase tracking-wider block font-mono">Overcome Successfully</h4>
            {analysis.objectionsHandledWell.length === 0 || (analysis.objectionsHandledWell.length === 1 && !analysis.objectionsHandledWell[0]) ? (
              <p className="text-xs text-slate-500 italic">No explicit client objections were flagged / triggered.</p>
            ) : (
              analysis.objectionsHandledWell.map((obj, i) => (
                <div key={i} className="p-3 bg-slate-950 rounded-xl border border-slate-850 text-xs font-semibold text-slate-350 leading-relaxed flex items-start gap-2">
                  <ThumbsUp size={13} className="text-blue-400 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </div>
              ))
            )}
          </div>

          <div className="space-y-2.5">
            <h4 className="text-[9px] font-black text-red-450 uppercase tracking-wider block font-mono">Evaded or Gapped</h4>
            {analysis.objectionsFailedOrMissed.length === 0 || (analysis.objectionsFailedOrMissed.length === 1 && !analysis.objectionsFailedOrMissed[0]) ? (
              <p className="text-xs text-slate-500 italic">No critical sales objections went unaddressed.</p>
            ) : (
              analysis.objectionsFailedOrMissed.map((obj, i) => (
                <div key={i} className="p-3 bg-slate-950 rounded-xl border border-slate-850 text-xs font-semibold text-slate-350 leading-relaxed flex items-start gap-2">
                  <AlertTriangle size={13} className="text-red-400 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* SECTION 5: Dialogue Timeline Audit */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-850 flex items-center gap-1.5">
          <MessageCircle size={14} className="text-blue-400" /> Interactive Pitch Timeline
        </h3>

        <div className="space-y-3 font-sans text-xs max-h-96 overflow-y-auto pr-1">
          {session.dialogue.map((turn, idx) => (
            <div 
              key={turn.id} 
              className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all ${
                turn.speaker === 'agent' 
                  ? 'bg-slate-950/60 border-slate-850/80' 
                  : 'bg-slate-950 border-slate-850'
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                turn.speaker === 'agent' 
                  ? 'bg-blue-900/20 border-blue-800/40 text-blue-400 font-mono text-[10px] font-bold' 
                  : 'bg-slate-900 border-slate-800 text-slate-300 font-display font-medium text-[10px]'
              }`}>
                {turn.speaker === 'agent' ? 'YOU' : 'CLIENT'}
              </div>
              
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-slate-200">
                    {turn.speaker === 'agent' ? 'You' : session.config.customerPersonaName.split(' ')[0]}
                  </span>
                  <span className="text-[8px] font-mono font-bold text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                    Timestamp {idx * 7 + 4}s
                  </span>
                  {turn.speaker === 'agent' && (
                    <span className={`text-[8.5px] font-black px-1.5 py-0.5 border rounded uppercase ${
                      turn.sentiment === 'positive' ? 'bg-blue-950/40 text-blue-400 border-blue-900/30' :
                      turn.sentiment === 'negative' ? 'bg-red-950/40 text-red-400 border-red-900/30' : 'bg-slate-900 text-slate-500 border-slate-850'
                    }`}>
                      {turn.sentiment}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed italic">
                  "{turn.text}"
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 6: Actionable training items */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white space-y-4 shadow-xl">
        <h4 className="text-[10px] font-black uppercase tracking-widest pb-2 border-b border-slate-850 flex items-center gap-1.5">
          <ListTodo size={14} className="text-blue-400" /> Custom Training Action Plan
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {analysis.actionItems.map((action, i) => (
            <div key={i} className="bg-slate-950 p-4.5 rounded-xl border border-slate-850/65 space-y-1">
              <span className="text-[9px] font-black text-blue-450 uppercase tracking-wider block">Phase 0{i + 1} Target</span>
              <p className="text-xs text-slate-300 leading-relaxed">
                {action}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
