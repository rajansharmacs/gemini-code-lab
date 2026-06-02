/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PitchConfig, MeetingSession } from './types';
import PitchSelector from './components/PitchSelector';
import LiveRecorderConsole from './components/LiveRecorderConsole';
import ScorecardDashboard from './components/ScorecardDashboard';
import { Calendar, HelpCircle, MonitorPlay, Sparkles, BookOpen, User } from 'lucide-react';

export default function App() {
  const [currentStep, setCurrentStep] = useState<'setup' | 'recording' | 'scorecard'>('setup');
  const [activeConfig, setActiveConfig] = useState<PitchConfig | null>(null);
  const [finishedSession, setFinishedSession] = useState<MeetingSession | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  const handleStartSession = (config: PitchConfig) => {
    setActiveConfig(config);
    setCurrentStep('recording');
  };

  const handleFinishSession = (session: MeetingSession) => {
    setFinishedSession(session);
    setCurrentStep('scorecard');
  };

  const handleRestart = () => {
    setCurrentStep('setup');
    setActiveConfig(null);
    setFinishedSession(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans" id="applet-root">
      
      {/* Desktop Top navigation bar - High Density Dark Mode */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 px-6 py-3.5 flex items-center justify-between" id="common-header">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-base">
            P
          </div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-extrabold text-base text-slate-100 tracking-tight">
              PitchPerfect <span className="text-blue-500">Pro</span>
            </h1>
            <span className="text-[9px] font-mono font-bold bg-slate-840 text-blue-400 border border-slate-800/80 px-2 py-0.5 rounded uppercase">
              v1.0
            </span>
          </div>

          <div className="h-6 w-px bg-slate-800 hidden md:block mx-1" />

          {currentStep === 'recording' ? (
            <div className="flex items-center gap-2 px-3 py-1 bg-red-950/40 border border-red-900/40 rounded-full animate-pulse">
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
              <span className="text-[10px] font-mono text-red-400 font-bold uppercase tracking-widest">Recording • Live Pitch</span>
            </div>
          ) : currentStep === 'scorecard' ? (
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-950/40 border border-emerald-950/80 rounded-full">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest">Audit Compiled</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-950/60 border border-slate-800 rounded-full">
              <div className="w-1.5 h-1.5 bg-slate-500 rounded-full" />
              <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-widest">Ready Scenario</span>
            </div>
          )}
        </div>

        {/* Global Toolbar buttons */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            id="toolbar-help-btn"
            onClick={() => setShowHelp(!showHelp)}
            className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-850 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            <HelpCircle size={15} />
            <span>How It Works</span>
          </button>
          
          <div className="h-4 w-px bg-slate-850" />
          
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            <span>Live Sales Coach Active</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 overflow-hidden flex flex-col">
        {currentStep === 'setup' && (
          <PitchSelector onStartSession={handleStartSession} />
        )}

        {currentStep === 'recording' && activeConfig && (
          <LiveRecorderConsole 
            config={activeConfig} 
            onFinishSession={handleFinishSession}
            onCancel={handleRestart}
          />
        )}

        {currentStep === 'scorecard' && finishedSession && (
          <ScorecardDashboard 
            session={finishedSession} 
            onRestart={handleRestart}
          />
        )}
      </main>

      {/* Help drawer banner */}
      {showHelp && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="help-drawer-overlay">
          <div className="bg-slate-900 border border-slate-800 max-w-lg w-full p-8 space-y-6 shadow-2xl rounded-3xl relative animate-up text-slate-200">
            <h3 className="font-display font-bold text-lg text-slate-100 flex items-center gap-2">
              <BookOpen size={18} className="text-blue-500" />
              Live Sales Coach Guide
            </h3>

            <div className="space-y-4 font-sans text-xs text-slate-400 leading-relaxed">
              <div className="space-y-1">
                <h4 className="font-bold text-slate-200 flex items-center gap-1">
                  <MonitorPlay size={13} className="text-blue-400" /> Capture & Transcription
                </h4>
                <p>
                  Our system records system mic/camera inputs locally. The browser transcribes spoken words line-by-line while saving the session recording WebM locally in memory for immediate safety auditing.
                </p>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-slate-200 flex items-center gap-1">
                  <Sparkles size={13} className="text-amber-500" /> Cognitive Mentoring
                </h4>
                <p>
                  Segment transcript data is continuously posted to our Express backend. Gemini audits the content to calculate sentence pacing, positive tone sentiment, and objections matching your buyer persona, delivering live coaching cards straight to the margins.
                </p>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-slate-200 flex items-center gap-1">
                  <Calendar size={13} className="text-indigo-400" /> Complete Retrospect Scoring
                </h4>
                <p>
                  Finishing the session transmits the entire dialogue sequence to Gemini, generating an interactive diagnostic scorecard with strengths, weaknesses, custom objection ledgers, and standard follow-up action items.
                </p>
              </div>
            </div>

            <button
              type="button"
              id="close-help-btn"
              onClick={() => setShowHelp(false)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
            >
              Great, Let's Pitch!
            </button>
          </div>
        </div>
      )}

      {/* Aesthetic desktop footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-3 px-6 text-center text-[10px] text-slate-500 font-semibold" id="common-footer">
        © 2026 PitchPerfect Pro Client. Conforms fully with browser sandbox standards. Using secure full-stack server credentials.
      </footer>
    </div>
  );
}
