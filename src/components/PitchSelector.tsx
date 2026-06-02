/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { PitchConfig } from '../types';
import { PRESET_PRODUCTS, PRESET_PERSONAS } from '../data';
import { ArrowRight, ShieldCheck, Flame, Cpu, Users, Layers, BadgeCent } from 'lucide-react';

interface PitchSelectorProps {
  onStartSession: (config: PitchConfig) => void;
}

export default function PitchSelector({ onStartSession }: PitchSelectorProps) {
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  
  // Form fields
  const [productName, setProductName] = useState(PRESET_PRODUCTS[0].productName);
  const [productDescription, setProductDescription] = useState(PRESET_PRODUCTS[0].productDescription);
  const [keyFeaturesText, setKeyFeaturesText] = useState(PRESET_PRODUCTS[0].keyFeatures.join(', '));
  const [pricing, setPricing] = useState(PRESET_PRODUCTS[0].pricing);
  const [customerPersonaName, setCustomerPersonaName] = useState(PRESET_PRODUCTS[0].customerPersonaName);
  const [customerPersonaDetails, setCustomerPersonaDetails] = useState(PRESET_PRODUCTS[0].customerPersonaDetails);

  const handleSelectPreset = (index: number) => {
    setSelectedPresetIndex(index);
    const preset = PRESET_PRODUCTS[index];
    setProductName(preset.productName);
    setProductDescription(preset.productDescription);
    setKeyFeaturesText(preset.keyFeatures.join(', '));
    setPricing(preset.pricing);
    setCustomerPersonaName(preset.customerPersonaName);
    setCustomerPersonaDetails(preset.customerPersonaDetails);
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    const config: PitchConfig = {
      id: Math.random().toString(36).substr(2, 9),
      productName,
      productDescription,
      keyFeatures: keyFeaturesText.split(',').map(s => s.trim()).filter(Boolean),
      pricing,
      customerPersonaName,
      customerPersonaDetails,
    };
    onStartSession(config);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6" id="pitch-selector-container">
      {/* Header section */}
      <div className="text-center space-y-1.5">
        <h2 className="text-2xl font-display font-extrabold tracking-tight text-white md:text-3xl">
          Configure Your Live Sales Coach Scenario
        </h2>
        <p className="text-xs text-slate-400 max-w-xl mx-auto">
          Host a simulated client meeting with direct Web Speech voice analysis. Gemini monitors pacing and tone, giving live cognitive suggestions straight to the margins.
        </p>
      </div>

      {/* Preset pickers */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-3.5">
        <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400">
          Step 1: Select Operational Scenario Preset
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PRESET_PRODUCTS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              id={`preset-btn-${idx}`}
              onClick={() => handleSelectPreset(idx)}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                selectedPresetIndex === idx
                  ? 'bg-slate-950 border-blue-500 ring-2 ring-blue-500/20'
                  : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-850 hover:border-slate-705'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`p-1.5 rounded ${
                  selectedPresetIndex === idx ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  {idx === 0 ? <ShieldCheck size={14} /> : idx === 1 ? <Flame size={14} /> : <Cpu size={14} />}
                </span>
                <span className="font-display font-bold text-slate-200 text-xs truncate">
                  {preset.productName}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-2 leading-snug">
                Client: {preset.customerPersonaName.split(' ')[0]} - {preset.customerPersonaDetails}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Detail Form */}
      <form onSubmit={handleStart} className="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-5" id="pitch-config-form">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-800">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
            Step 2: Tune Sales Parameters
          </h3>
          <span className="text-[9px] font-mono font-bold bg-slate-950 text-blue-400 py-1 px-2.5 rounded border border-slate-800">
            Telemetry Feed Configured
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Left Column: Product Information */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers size={13} /> Product Configuration
            </h4>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Name</label>
              <input
                type="text"
                id="input-product-name"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                placeholder="Product/Service Name"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Product Description</label>
              <textarea
                id="input-product-desc"
                rows={3}
                required
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="A brief description of what the product does and its core utility"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Key Features / Value Matrix (Comma-separated)</label>
              <input
                type="text"
                id="input-product-features"
                required
                value={keyFeaturesText}
                onChange={(e) => setKeyFeaturesText(e.target.value)}
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                placeholder="Feature 1, Feature 2, Feature 3"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pricing / License Structure</label>
              <input
                type="text"
                id="input-product-pricing"
                required
                value={pricing}
                onChange={(e) => setPricing(e.target.value)}
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                placeholder="e.g. $100/user/month"
              />
            </div>
          </div>

          {/* Right Column: Customer / Audience Information */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <Users size={13} /> Target Persona Profile
            </h4>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Customer Persona Name</label>
              <input
                type="text"
                id="input-customer-name"
                required
                value={customerPersonaName}
                onChange={(e) => setCustomerPersonaName(e.target.value)}
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                placeholder="e.g. Sarah Jenkins (Enterprise CFO)"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Persona Blockers & Pain Points</label>
              <textarea
                id="input-customer-details"
                rows={5}
                required
                value={customerPersonaDetails}
                onChange={(e) => setCustomerPersonaDetails(e.target.value)}
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 hover:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="Explain what objections they will bring up, what financial or technical blockers they operate under."
              />
            </div>

            {/* Simulated Desktop Media Settings */}
            <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl space-y-1">
              <h5 className="text-[10px] font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                Hardware Audio Feed Routing
              </h5>
              <p className="text-[11px] text-slate-400 leading-normal">
                This simulator records local conversation threads. The Web Speech engine translates statements on-the-fly for cognitive metric appraisal.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-3.5 border-t border-slate-880 flex items-center justify-between">
          <p className="text-[10px] font-semibold text-slate-500">
            *Ensure local microphone permissions are allowed upon entry.
          </p>
          <button
            type="submit"
            id="start-pitch-btn"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 hover:scale-[1.01] text-white font-bold px-5.5 py-2 rounded-lg text-xs transition-all duration-150 shadow-md shadow-blue-500/10 cursor-pointer"
          >
            Start Sales Meeting
            <ArrowRight size={13} />
          </button>
        </div>
      </form>
    </div>
  );
}
