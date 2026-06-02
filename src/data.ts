/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PitchConfig } from './types';

export const PRESET_PRODUCTS: Omit<PitchConfig, 'id'>[] = [
  {
    productName: "GuardShield SaaS Security",
    productDescription: "An advanced cloud-native firewall and zero-trust security platform designed to shield enterprise infrastructure from zero-day threats with zero latency.",
    keyFeatures: ["Zero-Trust Guarding", "Zero-day Attack Interception", "HIPAA & SOC2 Compliant", "Instant 15-Minute Setup"],
    pricing: "$12,000/year flat rate up to 500 endpoint users, thereafter $10/user/month.",
    customerPersonaName: "Sarah Jenkins (Enterprise CFO)",
    customerPersonaDetails: "Extremely cost-conscious, skeptical, wants hard financial ROI numbers, values short payback timelines and easy contracts."
  },
  {
    productName: "NovaHealth AI Medical Scribe",
    productDescription: "An ambient intelligence healthcare assistant that automatically transcribes physician-patient conversations, formats complex EHR charts, and trims charting time by 60%.",
    keyFeatures: ["Ambient Voice Synthesis", "EHR Sync Integration", "HIPAA Compliant Encryption", "ICD-10 Code Recommendation"],
    pricing: "$150/doctor/month subscription with an option for multi-year enterprise volume discounting.",
    customerPersonaName: "Dr. Marcus Vance (Chief Medical Officer)",
    customerPersonaDetails: "Deeply values accuracy and diagnostic precision, highly sensitive to HIPPA security leaks, hates administrative paperwork."
  },
  {
    productName: "AeroSphere CRM Upgrade",
    productDescription: "A next-generation enterprise CRM customized for heavy manufacturing and aerospace Supply Chain networks with predictive replenishment algorithms.",
    keyFeatures: ["Predictive Analytics", "Supplier Portal Automation", "99.99% AWS High Availability", "Bespoke UI Customization"],
    pricing: "$85,000 corporate licence fee + $2,500/month continuous cloud support and hosting retainer.",
    customerPersonaName: "Tyler Chen (Tech-savvy CTO)",
    customerPersonaDetails: "Deeply interested in REST API capabilities, scalable micro-services, custom database connectors, security vulnerability guarantees."
  }
];

export const PRESET_PERSONAS = [
  {
    name: "Sarah Jenkins (Enterprise CFO)",
    details: "Extremely cost-conscious, skeptical, wants hard financial ROI numbers, values short payback timelines and easy contracts."
  },
  {
    name: "Dr. Marcus Vance (Chief Medical Officer)",
    details: "Deeply values accuracy and diagnostic precision, highly sensitive to HIPAA compliance, hates administrative paperwork."
  },
  {
    name: "Tyler Chen (Tech-savvy CTO)",
    details: "Deeply interested in REST API capabilities, scalable micro-services, custom database connectors, security vulnerability guarantees."
  },
  {
    name: "John Miller (General Purchasing Agent)",
    details: "Focuses heavily on volume contract flexibility, bulk order discounts, support response guarantees (SLA), and legacy compatibility."
  }
];
