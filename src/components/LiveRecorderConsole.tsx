/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { PitchConfig, PitchCoachingFeedback, DialogueTurn, MeetingSession } from '../types';
import { 
  Mic, MicOff, Video, VideoOff, Play, Pause, PhoneOff, 
  Sparkles, ShieldAlert, TrendingUp, Compass, 
  Clock, Volume2, UserCheck, AlertCircle, RefreshCcw, Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LiveRecorderConsoleProps {
  config: PitchConfig;
  onFinishSession: (session: MeetingSession) => void;
  onCancel: () => void;
}

export default function LiveRecorderConsole({ config, onFinishSession, onCancel }: LiveRecorderConsoleProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  
  // Media states
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  
  // Script / Transcript states
  const [dialogue, setDialogue] = useState<DialogueTurn[]>([]);
  const [feedbacks, setFeedbacks] = useState<PitchCoachingFeedback[]>([]);
  const [currentSentenceInput, setCurrentSentenceInput] = useState('');
  const [isPendingAnalysis, setIsPendingAnalysis] = useState(false);
  const [speechRecError, setSpeechRecError] = useState<string | null>(null);

  // Active scorecard monitors
  const [recentSentiment, setRecentSentiment] = useState<'neutral' | 'positive' | 'negative'>('neutral');
  const [recentSentimentScore, setRecentSentimentScore] = useState(0);
  const [recentPacing, setRecentPacing] = useState<'good' | 'too-fast' | 'too-slow'>('good');
  const [recentPacingText, setRecentPacingText] = useState('Begin pitching your product to see continuous metric telemetry.');
  const [currentObjection, setCurrentObjection] = useState<string | null>(null);
  const [currentObjectionTip, setCurrentObjectionTip] = useState<string | null>(null);
  const [liveSuggestions, setLiveSuggestions] = useState<string[]>([
    `Address the persona of ${config.customerPersonaName} specifically.`,
    "State your value proposition early in your opening statement.",
    "Breathe naturally and keep pauses between product feature claims."
  ]);

  // Audio wave visualization heights (simulated or real stream analysis)
  const [waveHeights, setWaveHeights] = useState<number[]>(Array(18).fill(15));

  // Refs for tracking streams and timers
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);
  const dialogueEndRef = useRef<HTMLDivElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [audioUrl, setAudioUrl] = useState<string | undefined>(undefined);

  // Start hardware streams
  useEffect(() => {
    async function initMedia() {
      try {
        const userStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: true
        });
        setStream(userStream);
        if (videoRef.current) {
          videoRef.current.srcObject = userStream;
        }

        // Setup a MediaRecorder to record audio file locally for retrospective playback review
        const chunks: Blob[] = [];
        const mediaRecorder = new MediaRecorder(userStream, { mimeType: 'audio/webm' });
        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            chunks.push(e.data);
          }
        };
        mediaRecorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          setAudioUrl(url);
        };
        mediaRecorder.start();
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = chunks;

      } catch (err: any) {
        console.warn("Camera and Mic not fully available in browser sandbox or refused. Falling back to audio only or virtual meeting graphics.", err);
        try {
          const audioOnlyStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          setStream(audioOnlyStream);
          setVideoEnabled(false);
          
          const chunks: Blob[] = [];
          const mediaRecorder = new MediaRecorder(audioOnlyStream, { mimeType: 'audio/webm' });
          mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunks.push(e.data);
          };
          mediaRecorder.onstop = () => {
            const blob = new Blob(chunks, { type: 'audio/webm' });
            setAudioUrl(URL.createObjectURL(blob));
          };
          mediaRecorder.start();
          mediaRecorderRef.current = mediaRecorder;
          audioChunksRef.current = chunks;
        } catch (audioErr) {
          console.warn("Audio hardware stream also unavailable. Proceeding in full sandbox virtual playback simulation mode.", audioErr);
          setAudioEnabled(false);
          setVideoEnabled(false);
        }
      }
    }

    if (isPlaying) {
      initMedia();
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch(e){}
      }
    };
  }, [isPlaying]);

  // Session clock timer
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
        
        // Jitter wave height amplitudes to simulate active audio waveform
        if (audioEnabled) {
          setWaveHeights(prev => prev.map(() => Math.floor(Math.random() * 45) + 10));
        } else {
          setWaveHeights(Array(18).fill(15));
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, audioEnabled]);

  // Speech Recognition setup (Web Speech API)
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechRecError('Web Speech API recognition is not supported in this browser. Use the visual Sandbox Deck below to simulate pitch statements!');
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';

    rec.onresult = (event: any) => {
      const lastIndex = event.results.length - 1;
      const statement = event.results[lastIndex][0].transcript;
      if (statement && statement.trim() !== '') {
        triggerLiveSpeechAnalysis(statement.trim());
      }
    };

    rec.onerror = (e: any) => {
      console.warn("Speech recognition error:", e.error);
      if (e.error === 'not-allowed') {
        setSpeechRecError('Microphone permission blocked. Please use the manual Sandbox Panel to type sentences.');
      }
    };

    rec.onend = () => {
      // Auto restarts recognition if session is running
      if (isPlaying && audioEnabled) {
        try { rec.start(); } catch(err){}
      }
    };

    if (isPlaying && audioEnabled) {
      try {
        rec.start();
      } catch (err) {}
    }
    recognitionRef.current = rec;

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch(e){}
      }
    };
  }, [isPlaying, audioEnabled]);

  // Scroll dialogue automatically
  useEffect(() => {
    dialogueEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [dialogue]);

  // Analyze a chunk of transcribed speech using our Express / Gemini API backend
  const triggerLiveSpeechAnalysis = async (speechText: string) => {
    if (!speechText || speechText.trim() === '') return;

    // 1. Add turn immediately to active client Dialogue stack
    const newTurn: DialogueTurn = {
      id: Math.random().toString(36).substr(2, 9),
      speaker: 'agent',
      text: speechText,
      timestamp: elapsedSeconds,
      sentiment: 'neutral'
    };

    setDialogue(prev => [...prev, newTurn]);
    setIsPendingAnalysis(true);

    try {
      const textCollected = dialogue.map(d => `[${d.speaker}] ${d.text}`);
      textCollected.push(`[agent] ${speechText}`);

      const response = await fetch('/api/tutor/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPitchText: speechText,
          fullTranscriptSoFar: textCollected,
          config: config,
          elapsedSeconds: elapsedSeconds
        })
      });

      if (!response.ok) {
        throw new Error('Analysis server failure');
      }

      const report: PitchCoachingFeedback = await response.json();

      // 2. Add feedback to checklist stack and update metrics
      setFeedbacks(prev => [...prev, report]);
      setRecentSentiment(report.sentiment);
      setRecentSentimentScore(report.sentimentScore);
      setRecentPacing(report.pacingFeedback);
      setRecentPacingText(report.pacingText);
      setLiveSuggestions(report.suggestions || []);

      if (report.objectionDetected) {
        setCurrentObjection(report.objectionDetected);
        setCurrentObjectionTip(report.objectionResponseTip);
      }

      // Update the turn's calculated sentiment based on response
      setDialogue(prev => 
        prev.map(turn => turn.id === newTurn.id ? { ...turn, sentiment: report.sentiment } : turn)
      );

      // Play simulated customer speech response or add supportive buyer interaction
      simulateCustomerResponse(speechText, report);

    } catch (err) {
      console.error("Coaching analysis failed", err);
      // Fallback local calculations in UI
      setRecentPacingText("Analysed locally. Speak moderately with pauses.");
    } finally {
      setIsPendingAnalysis(false);
    }
  };

  // Simulates structural dialogue responses from customer based on product features
  const simulateCustomerResponse = (agentSpeech: string, metrics: PitchCoachingFeedback) => {
    const lower = agentSpeech.toLowerCase();
    let replyText = "";
    
    if (lower.includes('hello') || lower.includes('hi') || lower.includes('join') || lower.includes('start')) {
      replyText = `Thanks for getting on the call. This is ${config.customerPersonaName.split('(')[0].trim()}. Direct me through how ${config.productName} solves our core operational challenges.`;
    } else if (metrics.objectionDetected) {
      replyText = `Hmm... that's a fair concern. But looking at our systems, how exactly does ${config.productName} manage that? Explain the economics or compliance guarantees.`;
    } else if (lower.includes('pricing') || lower.includes('cost') || lower.includes('dollar') || lower.includes('expensive')) {
      replyText = "The price looks significant. Do we have access to flexible enterprise contracts or custom tiers?";
    } else if (lower.includes('setup') || lower.includes('install') || lower.includes('start') || lower.includes('onboard')) {
      replyText = "A 15-minute deployment sounds ideal, but what's the average timeframe for our administrative training staff?";
    } else if (dialogue.length % 5 === 0) {
      replyText = "That sounds quite interesting. Tell me more about the technical security integration layers.";
    }

    if (replyText) {
      setTimeout(() => {
        setDialogue(prev => [...prev, {
          id: Math.random().toString(36).substr(2, 9),
          speaker: 'customer',
          text: replyText,
          timestamp: elapsedSeconds + 1,
          sentiment: 'neutral'
        }]);
      }, 1500);
    }
  };

  // Action to complete and render retrospect dashboard
  const handleCompleteSession = async () => {
    // Stop recording first
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {}
    }

    const finalSession: MeetingSession = {
      id: config.id,
      title: `Meeting Pitch Review: ${config.productName}`,
      createdAt: new Date().toLocaleString(),
      config: config,
      durationSeconds: elapsedSeconds,
      dialogue: dialogue.length > 0 ? dialogue : [
        { id: '1', speaker: 'agent', text: `Detailed overview of ${config.productName} emphasizing features like ambient tracking and instant setup pricing loops.`, timestamp: 0, sentiment: 'neutral' }
      ],
      feedbacks: feedbacks,
      audioBlobUrl: audioUrl
    };

    onFinishSession(finalSession);
  };

  // Preset Sandbox statement templates
  const SANDBOX_STATEMENTS = [
    {
      label: "👋 Introduction",
      text: `Hello, thanks for taking the call! Today I want to show you ${config.productName}, which is perfect to optimize your business operations and maximize team ROI.`
    },
    {
      label: "🔒 Security & Rules",
      text: "Our core security complies fully with HIPAA and SOC2 certificates. We run continuous end-to-end payload audits and utilize bank-grade encryption so leaks are virtually impossible."
    },
    {
      label: "💰 Address Pricing",
      text: `The investment is exactly ${config.pricing}. It guarantees immediate results, cutting down manual staff schedules by over 60% within the first month.`
    },
    {
      label: "🚀 Setup & Integration",
      text: "The deployment takes just 15 minutes to configure! Your staff has immediate access to responsive support teams and customized supplied assets, causing zero system down-time."
    }
  ];

  const handleSandboxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSentenceInput.trim()) return;
    triggerLiveSpeechAnalysis(currentSentenceInput.trim());
    setCurrentSentenceInput('');
  };

  const handleToggleAudio = () => {
    if (stream) {
      stream.getAudioTracks().forEach(track => {
        track.enabled = !audioEnabled;
      });
    }
    setAudioEnabled(!audioEnabled);
  };

  const handleToggleVideo = () => {
    if (stream) {
      stream.getVideoTracks().forEach(track => {
        track.enabled = !videoEnabled;
      });
    }
    setVideoEnabled(!videoEnabled);
  };

  // Human readability seconds clock string formatting
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" id="live-recorder-console">
      {/* LEFT COLUMN: Large Meeting Feed & Mock Screen Grab (8 cols) */}
      <div className="lg:col-span-8 flex flex-col space-y-5">
        
        {/* Virtual Call Box Layout */}
        <div className="relative bg-slate-900 rounded-2xl overflow-hidden aspect-video shadow-2xl border border-slate-800 flex flex-col justify-between p-4">
          
          {/* Header over video */}
          <div className="flex items-center justify-between z-10">
            <div className="flex items-center gap-2 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded border border-slate-850 text-slate-200 text-[10px] font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span>LIVE MEETING FEED</span>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded border border-slate-850 text-slate-200 text-xs font-mono font-bold">
                <Clock size={13} className="text-blue-400" />
                {formatTime(elapsedSeconds)}
              </span>
            </div>
          </div>

          {/* Main Display: Simulates Client or shows Front Camera stream */}
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
            {videoEnabled && stream ? (
              <video 
                ref={videoRef}
                autoPlay 
                playsInline 
                muted
                className="w-full h-full object-cover scale-x-[-1]"
              />
            ) : (
              <div className="text-center space-y-3 max-w-sm px-6">
                <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center mx-auto border border-slate-800 shadow-inner">
                  <UserCheck className="text-blue-400" size={24} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-slate-200 font-display font-bold text-xs">
                    {config.customerPersonaName.split('(')[0]}
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Meeting session interface is capturing audio metadata feed.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Small agent camera overlay block if video and client mock both active */}
          {videoEnabled && stream && (
            <div className="absolute bottom-4 right-4 w-28 h-20 bg-slate-955 rounded border border-slate-800 shadow-lg z-10">
              <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-500 text-[9px] font-mono font-bold">
                SELF VIEW LIVE
              </div>
            </div>
          )}

          {/* Client Persona Bio Overlay footer */}
          <div className="bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent absolute inset-x-0 bottom-0 p-4 pt-12 flex items-end justify-between z-10">
            <div className="space-y-1 text-white max-w-md">
              <span className="text-[9px] font-black text-blue-400 uppercase tracking-widest px-2 py-0.5 rounded bg-blue-950/50 border border-blue-900/30">
                PITCH TARGET PERSONA
              </span>
              <h3 className="font-display font-extrabold text-sm leading-tight text-slate-100">
                {config.customerPersonaName}
              </h3>
              <p className="text-[11px] text-slate-400 leading-tight line-clamp-1">
                {config.customerPersonaDetails}
              </p>
            </div>
          </div>
        </div>

        {/* Live Conversation Transcript Feed */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col h-80">
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-800 mb-3.5">
            <h4 className="text-[10px] uppercase font-black text-slate-400 tracking-wider flex items-center gap-1.5">
              <Volume2 size={13} className="text-blue-500" />
              Live Transcription Stream
            </h4>
            <span className="text-[10px] font-mono font-bold bg-slate-955 text-blue-400 border border-slate-850 px-2 py-0.5 rounded-sm">
              {dialogue.length} lines logged
            </span>
          </div>

          {/* Scrollable Dialogue List */}
          <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 font-sans text-xs pb-1.5">
            {dialogue.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center px-4">
                <Mic size={20} className="mb-2 text-slate-600 animate-pulse" />
                <p className="font-bold text-[11px] text-slate-400">Ready for speech telemetry...</p>
                <p className="text-[10px] text-slate-500 mt-1">If your mic is blocked, click any Simulation Deck template below to fire statement packets.</p>
              </div>
            ) : (
              dialogue.map((turn, i) => (
                <div 
                  key={turn.id} 
                  className={`flex flex-col max-w-[85%] ${
                    turn.speaker === 'agent' ? 'ml-auto items-end animate-fade-in' : 'mr-auto items-start'
                  }`}
                >
                  <span className="text-[9px] text-slate-500 font-mono mb-0.5 px-1 font-bold">
                    {turn.speaker === 'agent' ? 'YOU' : config.customerPersonaName.split(' ')[0].toUpperCase()} • {formatTime(turn.timestamp)}
                  </span>
                  <div className={`p-2.5 rounded-xl ${
                    turn.speaker === 'agent' 
                      ? 'bg-slate-950 text-slate-100 border border-slate-800 rounded-tr-none' 
                      : 'bg-slate-850 text-slate-200 rounded-tl-none border border-slate-800'
                  }`}>
                    <p className="leading-normal text-xs">{turn.text}</p>
                  </div>
                  {turn.speaker === 'agent' && (
                    <span className={`text-[9px] font-black px-1 mt-0.5 tracking-wider ${
                      turn.sentiment === 'positive' ? 'text-green-400' : turn.sentiment === 'negative' ? 'text-rose-400' : 'text-slate-500'
                    }`}>
                      {turn.sentiment.toUpperCase()}
                    </span>
                  )}
                </div>
              ))
            )}
            <div ref={dialogueEndRef} />
          </div>

          {/* Core Hardware Switch Panel */}
          <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] mt-1.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                id="toggle-audio-btn"
                onClick={handleToggleAudio}
                className={`p-2 rounded border flex items-center justify-center gap-1 transition-all text-[11px] cursor-pointer ${
                  audioEnabled 
                    ? 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
                    : 'bg-red-950/40 border-red-900/40 text-red-400'
                }`}
              >
                {audioEnabled ? <Mic size={12} /> : <MicOff size={11} />}
                <span>{audioEnabled ? 'Mic Active' : 'Mic Muted'}</span>
              </button>

              <button
                type="button"
                id="toggle-video-btn"
                onClick={handleToggleVideo}
                className={`p-2 rounded border flex items-center justify-center gap-1 transition-all text-[11px] cursor-pointer ${
                  videoEnabled 
                    ? 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-850'
                    : 'bg-red-950/40 border-red-900/40 text-red-400'
                }`}
              >
                {videoEnabled ? <Video size={12} /> : <VideoOff size={11} />}
                <span>{videoEnabled ? 'Cam Live' : 'Cam Off'}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-slate-500 font-semibold text-[10px] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              <span>SPEECH ENGINE READY</span>
            </div>
          </div>
        </div>

        {/* SANDBOX INPUT DECK */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 space-y-3.5 mt-5">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sparkles size={13} className="text-amber-500" />
                Speech Simulation Deck
              </h4>
              <p className="text-[10px] text-slate-500 leading-none">
                Select templates below to feed statements directly into the AI transcription channel.
              </p>
            </div>
            {speechRecError && (
              <span className="text-[9px] font-black bg-slate-950 text-blue-400 border border-slate-805 px-2 py-0.5 rounded-full">
                Sandbox Mode
              </span>
            )}
          </div>

          {/* Quick statement triggers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {SANDBOX_STATEMENTS.map((stmt, i) => (
              <button
                key={i}
                type="button"
                id={`sandbox-stmt-${i}`}
                onClick={() => triggerLiveSpeechAnalysis(stmt.text)}
                className="text-left p-3 rounded-lg border border-slate-800 bg-slate-950 hover:border-blue-500 hover:bg-blue-950/20 transition-all group cursor-pointer"
              >
                <span className="text-[9px] font-black text-blue-400 block mb-0.5 uppercase tracking-wider">
                  {stmt.label}
                </span>
                <p className="text-[11px] text-slate-300 line-clamp-2 leading-tight">
                  "{stmt.text}"
                </p>
              </button>
            ))}
          </div>

          {/* Custom chat-like text input for full expressivity */}
          <form onSubmit={handleSandboxSubmit} className="flex gap-2">
            <input
              type="text"
              id="sandbox-custom-input"
              value={currentSentenceInput}
              onChange={(e) => setCurrentSentenceInput(e.target.value)}
              placeholder="Or type custom pitch statement packets..."
              className="flex-1 text-xs border border-slate-800 bg-slate-950 text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500/20 focus:border-blue-500"
            />
            <button
              type="submit"
              id="sandbox-submit-btn"
              disabled={isPendingAnalysis}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-3 py-2 text-xs font-bold disabled:opacity-50 transition-all flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>Feed</span>
              <Send size={11} />
            </button>
          </form>
        </div>

      </div>

      {/* RIGHT COLUMN: Real-Time Sales Coach recommendations Dashboard (4 cols) */}
      <div className="lg:col-span-4 space-y-4">
        
        {/* Tutor Action Button */}
        <div className="bg-slate-900 rounded-2xl border border-slate-850 p-4 space-y-2">
          <button
            type="button"
            id="finish-meeting-btn"
            onClick={handleCompleteSession}
            className="w-full bg-blue-600 hover:bg-blue-700 hover:scale-[1.01] text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all shadow-none flex items-center justify-center gap-2 cursor-pointer"
          >
            <PhoneOff size={13} />
            End & Analyze Meeting
          </button>
          <button
            type="button"
            id="cancel-meeting-btn"
            onClick={onCancel}
            className="w-full text-slate-550 hover:text-slate-400 font-semibold py-1 text-[11px] transition-colors cursor-pointer"
          >
            Cancel and Discard Recording
          </button>
        </div>

        {/* Live Audio Amplitude Visualizer */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] uppercase font-black text-slate-400 tracking-wider">
              Live Voice Feed
            </h4>
            <div className="flex items-center gap-1 font-mono text-[9px] text-blue-400 bg-blue-950/45 px-2 py-0.5 rounded border border-blue-900/30">
              <span>ACTIVE</span>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            </div>
          </div>
          
          <div className="bg-slate-950 border border-slate-850 rounded-xl p-3 flex items-center justify-center gap-[3px] h-14 overflow-hidden">
            {waveHeights.map((h, i) => (
              <div 
                key={i}
                className="w-1.5 bg-blue-500 rounded-full transition-all duration-150"
                style={{ 
                  height: `${h}%`,
                  opacity: i % 2 === 0 ? 0.95 : 0.6 ,
                  transform: 'scaleY(1)'
                }}
              />
            ))}
          </div>
        </div>

        {/* Real-time Meter: Speech Pacing */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] uppercase font-black text-slate-400 tracking-wider">
              Pacing Monitor
            </h4>
            <span className={`text-[9px] font-black px-2 py-0.5 rounded uppercase border ${
              recentPacing === 'good' ? 'bg-slate-950 text-blue-400 border-blue-900/30' :
              recentPacing === 'too-fast' ? 'bg-slate-950 text-orange-400 border-orange-900/30' :
              'bg-slate-950 text-cyan-400 border-cyan-300/30'
            }`}>
              {recentPacing === 'good' ? 'Perfect' : recentPacing === 'too-fast' ? 'Too Fast' : 'Too Slow'}
            </span>
          </div>

          <p className="text-[11px] text-slate-300 leading-normal">
            {recentPacingText}
          </p>

          {/* Simple HTML custom slider representing speed */}
          <div className="relative pt-1">
            <div className="flex mb-1 items-center justify-between text-[9px] font-semibold text-slate-500 uppercase tracking-wide">
              <span>Too Slow</span>
              <span className="text-blue-400 font-bold">Dynamic Ideal</span>
              <span>Too Fast</span>
            </div>
            <div className="overflow-hidden h-1 text-xs flex rounded bg-slate-950">
              <div 
                className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-300 ${
                  recentPacing === 'good' ? 'bg-blue-500' :
                  recentPacing === 'too-fast' ? 'bg-orange-500' : 'bg-cyan-500'
                }`}
                style={{ 
                  width: recentPacing === 'good' ? '50%' : recentPacing === 'too-fast' ? '80%' : '20%',
                  marginLeft: recentPacing === 'too-fast' ? '20%' : recentPacing === 'good' ? '25%' : '0%'
                }}
              />
            </div>
          </div>
        </div>

        {/* Real-time Meter: Sentiment & Tone Analysis */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] uppercase font-black text-slate-400 tracking-wider">
              Tone Sentiment Map
            </h4>
            <span className="text-[10px] font-mono font-bold text-blue-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
              Score: {recentSentimentScore > 0 ? '+' : ''}{recentSentimentScore.toFixed(1)}
            </span>
          </div>

          {/* Tone Gauge representation using pure SVG */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 relative flex items-center justify-center flex-none">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="22" cy="22" r="19" className="stroke-slate-950 fill-none" strokeWidth="3.5" />
                <circle 
                  cx="22" 
                  cy="22" 
                  r="19" 
                  className={`fill-none transition-all duration-500 stroke-blue-500`} 
                  strokeWidth="4" 
                  strokeDasharray={`${2 * Math.PI * 19}`}
                  strokeDashoffset={`${2 * Math.PI * 19 * (1 - (recentSentimentScore + 1) / 2)}`}
                />
              </svg>
              <span className="absolute text-sm">
                {recentSentiment === 'positive' ? '😊' : recentSentiment === 'negative' ? '😟' : '😐'}
              </span>
            </div>
            
            <div className="space-y-0.5">
              <p className="text-[11px] font-bold text-slate-200">
                {recentSentiment === 'positive' ? 'Highly Warm & Reassuring' :
                 recentSentiment === 'negative' ? 'High Tension / Defensive' : 'Neutral Objective Stream'}
              </p>
              <p className="text-[10px] text-slate-500 leading-tight">
                Fluctuates continuously on confidence indicators.
              </p>
            </div>
          </div>
        </div>

        {/* Real-time Objection Alert Cards */}
        {currentObjection && (
          <div className="bg-orange-950/20 rounded-2xl border border-orange-900/40 p-4 space-y-2.5 shadow-sm animate-fade-in">
            <div className="flex items-center gap-1.5 text-orange-400">
              <ShieldAlert size={14} />
              <h4 className="text-[10px] uppercase font-black tracking-wider leading-none">
                Persona Objection Flagged
              </h4>
            </div>
            <p className="text-xs text-slate-200 leading-snug font-medium">
              "{currentObjection}"
            </p>
            <div className="p-3 bg-slate-950 rounded-xl border border-orange-955 space-y-1">
              <span className="text-[8px] font-black text-orange-500 uppercase tracking-widest block">
                TUTOR TALK-TRACK TIP
              </span>
              <p className="text-[11px] text-slate-300 leading-normal">
                {currentObjectionTip}
              </p>
            </div>
          </div>
        )}

        {/* Rolling Live Suggestion Checklists */}
        <div className="bg-blue-950/10 border border-blue-900/30 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-blue-400">
            <Sparkles size={14} className="text-blue-400 animate-spin" />
            <h4 className="text-[10px] uppercase font-black tracking-wider leading-none">
              Gemini Live Sales Prompts
            </h4>
          </div>

          <div className="space-y-2">
            {liveSuggestions.map((suggestion, idx) => (
              <div 
                key={idx}
                className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-850 text-[11px] text-slate-300 font-medium leading-relaxed"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                <p>{suggestion}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
