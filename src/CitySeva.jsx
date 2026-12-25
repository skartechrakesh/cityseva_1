import {preparePhoto} from './services/photo';
import {AddressBox} from './AddressFields';
import {addressText} from './address';
import {IssueMap,LocationPicker,PrivateLocation,TrackingSteps} from './Locations';
import {wardOnly,hasPin,locationFields} from './location';
import {SidePanel,PrivacyPage} from './SidePanel';
import StaffReports from './StaffReports';
import {isActive,isOverdue,localDay} from './reporting';
import Overlay from './Overlay';
import {Header, Introduction, Process} from './Civic';
import {usePreferences} from './preferences';
import React, { useState, useEffect, useMemo } from 'react';
import {
  MapPin,
  ShieldCheck,
  Camera,
  Bell,
  Search,
  Filter,
  CheckCircle2,
  Sparkles,
  Wrench,
  ClipboardList,
  Activity,
  Lock,
  Upload,
  Send,
  Compass,
  User,
  Settings,
  Building2,
  Users,
  BarChart3,
  X,
  ThumbsUp,
  Calendar,
  Download,
  RefreshCw,
  MessageSquare,
  FileText,
} from 'lucide-react';
const STORAGE_KEY = 'cityseva_state_v1';

// ============================================================================
// MULTILINGUAL DICTIONARY (ENGLISH, TELUGU, HINDI)
// ============================================================================
const I18N = {
  en: {
    brand: 'CitySeva',
    tagline: 'Report · Track · Resolve — From Reporting to Resolution',
    demoBadge: 'Demo Data · Local Persistence (Supabase-Ready Architecture)',
    heroTitle: 'A Cleaner, Safer & Smarter City for You!',
    heroSub: 'Report public issues, track real-time municipal progress, verify resolution evidence, and build accountable neighborhoods together.',
    reportBtn: 'Report an Issue',
    trackBtn: 'Track a Complaint',
    exploreBtn: 'Explore Public Issues',
    totalIssues: 'Total Issues',
    resolved: 'Resolved',
    inProgress: 'In Progress',
    pending: 'Pending',
    awaiting: 'Awaiting Confirmation',
    processSteps: ['Report', 'Review', 'Assign', 'Resolve', 'Verify'],
    helloCitizen: 'Hello, Varshitha!',
    citizenSub: "Let's make our city better together.",
    myComplaints: 'My Complaints',
    exploreMap: 'Explore Map',
    notifications: 'Notifications',
    profile: 'Profile',
    home: 'Home',
    report: 'Report',
    map: 'Map',
    myIssues: 'My Issues',
    submitReport: 'Submit Report',
    analyzeAI: 'Analyze with AI (Gemini)',
    applyAI: 'Apply Suggestions',
    roles: {
      public: 'Public Landing',
      citizen: 'Citizen Portal',
      authority: 'Authority Officer',
      field: 'Field Worker',
      admin: 'Admin Panel'
    },
    categories: {
      Roads: 'Roads',
      Garbage: 'Garbage',
      Streetlights: 'Streetlights',
      Drainage: 'Drainage',
      'Water Leakage': 'Water Leakage',
      Others: 'Others'
    },
    statuses: {
      Pending: 'Pending',
      Reviewed: 'Reviewed',
      Assigned: 'Assigned',
      'In Progress': 'In Progress',
      'Evidence Submitted': 'Evidence Submitted',
      'Awaiting Confirmation': 'Awaiting Confirmation',
      'Verified & Closed': 'Verified & Closed',
      Reopened: 'Reopened',
      'Rejected as Duplicate': 'Rejected as Duplicate'
    }
  },
  te: {
    brand: 'CitySeva',
    tagline: 'నివేదించండి · ట్రాక్ చేయండి · పరిష్కరించండి',
    demoBadge: 'డెమో డేటా · లోకల్ నిల్వ (Supabase-సిద్ధమైన ఆర్కిటెక్చర్)',
    heroTitle: 'మీ కోసం పరిశుభ్రమైన, సురక్షితమైన & స్మార్ట్ నగరం!',
    heroSub: 'ప్రజా సమస్యలను నివేదించండి, మున్సిపల్ పురోగతిని ట్రాక్ చేయండి, పరిష్కార సాక్ష్యాలను ధృవీకరించండి.',
    reportBtn: 'సమస్యను నివేదించండి',
    trackBtn: 'ఫిర్యాదును ట్రాక్ చేయండి',
    exploreBtn: 'ప్రజా సమస్యలను చూడండి',
    totalIssues: 'మొత్తం సమస్యలు',
    resolved: 'పరిష్కరించబడినవి',
    inProgress: 'పురోగతిలో',
    pending: 'పెండింగ్',
    awaiting: 'నిర్ధారణ కోసం',
    processSteps: ['నివేదిక', 'సమీక్ష', 'కేటాయింపు', 'పరిష్కారం', 'ధృవీకరణ'],
    helloCitizen: 'నమస్కారం, వర్షిత!',
    citizenSub: 'మన నగరాన్ని కలిసి మరింత మెరుగ్గా చేద్దాం.',
    myComplaints: 'నా ఫిర్యాదులు',
    exploreMap: 'నగర మ్యాప్',
    notifications: 'నోటిఫికేషన్లు',
    profile: 'ప్రొఫైల్',
    home: 'హోమ్',
    report: 'నివేదిక',
    map: 'మ్యాప్',
    myIssues: 'నా సమస్యలు',
    submitReport: 'ఫిర్యాదు సమర్పించండి',
    analyzeAI: 'AI తో విశ్లేషించండి',
    applyAI: 'సూచనలను వర్తింపజేయండి',
    roles: {
      public: 'పబ్లిక్ హోమ్',
      citizen: 'పౌర పోర్టల్',
      authority: 'అధికారి డ్యాష్‌బోర్డ్',
      field: 'ఫీల్డ్ వర్కర్',
      admin: 'అడ్మిన్ ప్యానెల్'
    },
    categories: {
      Roads: 'రోడ్లు',
      Garbage: 'చెత్త',
      Streetlights: 'వీధి దీపాలు',
      Drainage: 'డ్రైనేజీ',
      'Water Leakage': 'నీటి లీకేజీ',
      Others: 'ఇతరాలు'
    },
    statuses: {
      Pending: 'పెండింగ్',
      Reviewed: 'సమీక్షించబడింది',
      Assigned: 'కేటాయించబడింది',
      'In Progress': 'పురోగతిలో ఉంది',
      'Evidence Submitted': 'సాక్ష్యం సమర్పించబడింది',
      'Awaiting Confirmation': 'నిర్ధారణ వేచి ఉంది',
      'Verified & Closed': 'ధృవీకరించబడింది & మూసివేయబడింది',
      Reopened: 'మళ్లీ తెరవబడింది',
      'Rejected as Duplicate': 'నకిలీగా తిరస్కరించబడింది'
    }
  },
  hi: {
    brand: 'CitySeva',
    tagline: 'रिपोर्ट करें · ट्रैक करें · समाधान पाएं',
    demoBadge: 'डेमो डेटा · लोकल स्टोरेज (Supabase-रेडी आर्किटेक्चर)',
    heroTitle: 'आपके लिए एक स्वच्छ, सुरक्षित और स्मार्ट शहर!',
    heroSub: 'सार्वजनिक समस्याओं की रिपोर्ट करें, प्रगति ट्रैक करें, समाधान प्रमाण सत्यापित करें और जवाबदेह शहर बनाएं।',
    reportBtn: 'समस्या रिपोर्ट करें',
    trackBtn: 'शिकायत ट्रैक करें',
    exploreBtn: 'सार्वजनिक समस्याएं देखें',
    totalIssues: 'कुल समस्याएं',
    resolved: 'हल हो गईं',
    inProgress: 'प्रगति पर',
    pending: 'लंबित',
    awaiting: 'पुष्टि की प्रतीक्षा',
    processSteps: ['रिपोर्ट', 'समीक्षा', 'आवंटन', 'समाधान', 'सत्यापन'],
    helloCitizen: 'नमस्ते, वर्षिता!',
    citizenSub: 'आइए मिलकर अपने शहर को बेहतर बनाएं।',
    myComplaints: 'मेरी शिकायतें',
    exploreMap: 'शहर का नक्शा',
    notifications: 'सूचनाएं',
    profile: 'प्रोफ़ाइल',
    home: 'होम',
    report: 'रिपोर्ट',
    map: 'नक्शा',
    myIssues: 'मेरी समस्याएं',
    submitReport: 'रिपोर्ट जमा करें',
    analyzeAI: 'AI से विश्लेषण करें',
    applyAI: 'सुझाव लागू करें',
    roles: {
      public: 'पब्लिक होम',
      citizen: 'नागरिक पोर्टल',
      authority: 'अधिकारी डैशबोर्ड',
      field: 'फ़ील्ड वर्कर',
      admin: 'एडमिन पैनल'
    },
    categories: {
      Roads: 'सड़कें',
      Garbage: 'कचरा',
      Streetlights: 'स्ट्रीट लाइट',
      Drainage: 'नाली / ड्रेनेज',
      'Water Leakage': 'पानी रिसाव',
      Others: 'अन्य'
    },
    statuses: {
      Pending: 'लंबित',
      Reviewed: 'समीक्षित',
      Assigned: 'आवंटित',
      'In Progress': 'प्रगति पर',
      'Evidence Submitted': 'प्रमाण जमा',
      'Awaiting Confirmation': 'पुष्टि की प्रतीक्षा',
      'Verified & Closed': 'सत्यापित और बंद',
      Reopened: 'फिर से खोला गया',
      'Rejected as Duplicate': 'डुप्लीकेट के रूप में अस्वीकृत'
    }
  }
};

// ============================================================================
// STYLIZED SVG VISUAL GENERATOR (NO BROKEN EXTERNAL IMAGE URLS)
// ============================================================================
const makeCivicVisual = (title, subtitle, type = 'pothole', isAfter = false) => {
  const bg1 = isAfter ? '#103d2b' : type === 'garbage' ? '#5c4b1c' : type === 'light' ? '#1f2d21' : type === 'water' ? '#1e423d' : '#3a4a37';
  const bg2 = isAfter ? '#196040' : '#1A2617';
  const accent = isAfter ? '#FFF78D' : '#dfad5d';

  const illustration = isAfter
    ? `<rect x="40" y="96" width="400" height="72" rx="10" fill="#2f3f2d" stroke="#7FA65E" stroke-width="2"/>
       <line x1="65" y1="132" x2="415" y2="132" stroke="#FFF78D" stroke-width="4" stroke-dasharray="24 16"/>
       <circle cx="408" cy="58" r="24" fill="#dfad5d"/>
       <path d="M398 58 l7 7 l14 -14" stroke="#103d2b" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    : type === 'pothole'
    ? `<ellipse cx="240" cy="136" rx="95" ry="34" fill="#182216" stroke="#7FA65E" stroke-width="4"/>
       <ellipse cx="240" cy="142" rx="64" ry="18" fill="#0e140d"/>
       <path d="M180 120 l20 12 M270 112 l18 14" stroke="#dfad5d" stroke-width="3" stroke-linecap="round"/>`
    : type === 'garbage'
    ? `<rect x="175" y="95" width="130" height="68" rx="8" fill="#3a4a37" stroke="#dfad5d" stroke-width="2"/>
       <circle cx="205" cy="92" r="20" fill="#d9c37a"/>
       <circle cx="245" cy="84" r="24" fill="#FFF78D"/>
       <circle cx="282" cy="94" r="18" fill="#C99700"/>`
    : type === 'light'
    ? `<rect x="234" y="52" width="12" height="118" fill="#7FA65E"/>
       <path d="M240 58 L296 58 L296 70 L240 70 Z" fill="#dce2d4"/>
       <circle cx="288" cy="76" r="10" fill="#dfad5d" opacity="0.45"/>`
    : `<path d="M240 62 C210 105 196 125 196 142 A44 44 0 0 0 284 142 C284 125 270 105 240 62 Z" fill="#7FA65E"/>
       <circle cx="228" cy="134" r="10" fill="#FFF78D" opacity="0.6"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
    <rect width="480" height="270" fill="url(#g)"/>
    ${illustration}
    <rect x="0" y="182" width="480" height="88" fill="rgba(40,63,36,0.92)"/>
    <text x="22" y="218" font-family="system-ui, sans-serif" font-size="19" font-weight="700" fill="#FFFFFF">${title}</text>
    <text x="22" y="246" font-family="system-ui, sans-serif" font-size="13" font-weight="500" fill="${accent}">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// ============================================================================
// INITIAL SEED DATA (SUPBASE / POSTGRESQL TABLE STRUCTURE)
// ============================================================================
const buildRoutingConfig = () => ({
    wards: [
      { id: 'W4', name: 'Ward 4 - Market Road', zone: 'West', centerX: 20, centerY: 62 },
      { id: 'W8', name: 'Ward 8 - Gandhi Nagar', zone: 'North-West', centerX: 28, centerY: 28 },
      { id: 'W12', name: 'Ward 12 - Main Road', zone: 'Central', centerX: 50, centerY: 48 },
      { id: 'W15', name: 'Ward 15 - Collectorate Junction', zone: 'East', centerX: 74, centerY: 36 },
      { id: 'W19', name: 'Ward 19 - Tank Bund Colony', zone: 'South-East', centerX: 70, centerY: 74 }
    ],
    departments: [
      { id: 'dept-roads', name: 'Roads', lead: 'Eng. Ramesh K.', teams: ['Road Crew Alpha', 'Asphalt Unit B'], slaDays: 3 },
      { id: 'dept-sanitation', name: 'Sanitation', lead: 'Smt. Lakshmi D.', teams: ['Sanitation Squad 1', 'Waste Collection Unit 4'], slaDays: 1 },
      { id: 'dept-electrical', name: 'Electrical', lead: 'Sri. Venkat R.', teams: ['Grid Maintenance A', 'Streetlight Team 2'], slaDays: 2 },
      { id: 'dept-water', name: 'Water & Drainage', lead: 'Eng. Priya S.', teams: ['Emergency Leak Squad', 'Drainage Clearance Team'], slaDays: 2 }
    ],
    routingRules: [
      { category: 'Roads', department: 'Roads', slaDays: 3 },
      { category: 'Garbage', department: 'Sanitation', slaDays: 1 },
      { category: 'Streetlights', department: 'Electrical', slaDays: 2 },
      { category: 'Drainage', department: 'Water & Drainage', slaDays: 2 },
      { category: 'Water Leakage', department: 'Water & Drainage', slaDays: 1 },
      { category: 'Others', department: 'Roads', slaDays: 4 }
    ],
});

const buildInitialSeedState = () => {
  const now = Date.now();
  const day = 1000 * 60 * 60 * 24;
  const hour = 1000 * 60 * 60;

  return {
    ...buildRoutingConfig(),
    profiles: [
      { id: 'u1', name: 'Varshitha R.', role: 'Citizen', ward: 'Ward 12 - Main Road', contact: '+91-98480-11223', email: 'varshitha.r@example.in', verified: true },
      { id: 'u2', name: 'Officer S. Rao', role: 'Authority Officer', ward: 'Central Zone', contact: '+91-94400-33445', email: 's.rao@cityseva.gov.in', verified: true },
      { id: 'u3', name: 'Road Crew Alpha', role: 'Field Worker', ward: 'All Wards', contact: '+91-99080-55667', email: 'crew.alpha@cityseva.gov.in', verified: true },
      { id: 'u4', name: 'Commissioner M. Devi', role: 'Admin', ward: 'City HQ', contact: '+91-8518-220011', email: 'admin@cityseva.gov.in', verified: true },
      { id: 'u5', name: 'Sanitation Squad 1', role: 'Field Worker', ward: 'Ward 4 & 8', contact: '+91-98490-77889', email: 'sanitation1@cityseva.gov.in', verified: false }
    ],
    complaints: [
      {
        id: 'cmp-1024',
        refNumber: 'CS-2026-1024',
        title: 'Deep Pothole Near Bus Stand',
        description: 'Large pothole on Ward 12 Main Road causing severe evening congestion and risk to two-wheelers.',
        category: 'Roads',
        ward: 'Ward 12 - Main Road',
        status: 'In Progress',
        priority: 'High',
        priorityScore: 84,
        department: 'Roads',
        assignedTeam: 'Road Crew Alpha',
        targetDate: '2026-12-26',
        lat: 47,
        lng: 52,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #481',
        citizenContact: '+91-98480-11223',
        citizenEmail: 'varshitha.r@example.in',
        beforePhoto: makeCivicVisual('Before: Deep Pothole', 'Ward 12 · Main Road Bus Stand', 'pothole', false),
        afterPhoto: '',
        workNote: 'Crew excavated loose gravel and preparing hot-mix bitumen patch.',
        aiSuggestion: {
          category: 'Roads',
          department: 'Roads',
          priority: 'High',
          priorityReason: 'Arterial road hazard near public transit stop increases accident risk.',
          duplicateCheckKeywords: 'pothole main road bus stand'
        },
        createdAt: now - day * 2,
        updatedAt: now - hour * 2,
        timeline: [
          { status: 'Pending', note: 'Complaint submitted with approximate public map pin.', actor: 'Citizen', time: now - day * 2 },
          { status: 'Reviewed', note: 'Verified by Officer S. Rao. High priority confirmed.', actor: 'Authority Officer', time: now - hour * 36 },
          { status: 'Assigned', note: 'Assigned to Roads — Road Crew Alpha. SLA: 2026-12-26.', actor: 'Authority Officer', time: now - hour * 34 },
          { status: 'In Progress', note: 'Crew arrived on site and commenced repair work.', actor: 'Field Worker', time: now - hour * 2 }
        ]
      },
      {
        id: 'cmp-1025',
        refNumber: 'CS-2026-1025',
        title: 'Overflowing Garbage Bin at Park Gate',
        description: 'Waste bin near Gandhi Nagar walking park has not been emptied for 3 days, emitting foul odor.',
        category: 'Garbage',
        ward: 'Ward 8 - Gandhi Nagar',
        status: 'Pending',
        priority: 'Medium',
        priorityScore: 62,
        department: 'Sanitation',
        assignedTeam: '',
        targetDate: '',
        lat: 26,
        lng: 30,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #219',
        citizenContact: '+91-98480-44551',
        citizenEmail: 'kiran.g@example.in',
        beforePhoto: makeCivicVisual('Before: Overflowing Bin', 'Ward 8 · Gandhi Nagar Park', 'garbage', false),
        afterPhoto: '',
        workNote: '',
        aiSuggestion: {
          category: 'Garbage',
          department: 'Sanitation',
          priority: 'Medium',
          priorityReason: 'Public hygiene concern in residential recreation zone.',
          duplicateCheckKeywords: 'garbage bin park'
        },
        createdAt: now - hour * 7,
        updatedAt: now - hour * 7,
        timeline: [
          { status: 'Pending', note: 'Submitted via Citizen Portal.', actor: 'Citizen', time: now - hour * 7 }
        ]
      },
      {
        id: 'cmp-1026',
        refNumber: 'CS-2026-1026',
        title: 'Three Streetlights Out on Collectorate Rd',
        description: 'Consecutive LED poles dark after 6:30 PM along the pedestrian stretch near the junction.',
        category: 'Streetlights',
        ward: 'Ward 15 - Collectorate Junction',
        status: 'Assigned',
        priority: 'High',
        priorityScore: 79,
        department: 'Electrical',
        assignedTeam: 'Streetlight Team 2',
        targetDate: '2026-12-23', // Intentionally overdue for demo
        lat: 34,
        lng: 76,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #604',
        citizenContact: '+91-94401-88990',
        citizenEmail: 'sneha.m@example.in',
        beforePhoto: makeCivicVisual('Before: Dark Street Stretch', 'Ward 15 · Collectorate Junction', 'light', false),
        afterPhoto: '',
        workNote: '',
        aiSuggestion: {
          category: 'Streetlights',
          department: 'Electrical',
          priority: 'High',
          priorityReason: 'Night-time pedestrian safety risk near public office zone.',
          duplicateCheckKeywords: 'streetlight pole dark collectorate'
        },
        createdAt: now - day * 3,
        updatedAt: now - day * 1,
        timeline: [
          { status: 'Pending', note: 'Submitted by resident.', actor: 'Citizen', time: now - day * 3 },
          { status: 'Assigned', note: 'Assigned to Electrical — Streetlight Team 2.', actor: 'Authority Officer', time: now - day * 1 }
        ]
      },
      {
        id: 'cmp-1027',
        refNumber: 'CS-2026-1027',
        title: 'Drinking Water Pipe Burst Near Tank Bund',
        description: 'Clean water leaking heavily from an underground valve beside the colony entrance.',
        category: 'Water Leakage',
        ward: 'Ward 19 - Tank Bund Colony',
        status: 'Evidence Submitted',
        priority: 'Critical',
        priorityScore: 95,
        department: 'Water & Drainage',
        assignedTeam: 'Emergency Leak Squad',
        targetDate: '2026-12-25',
        lat: 74,
        lng: 68,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #312',
        citizenContact: '+91-97011-22334',
        citizenEmail: 'arjun.v@example.in',
        beforePhoto: makeCivicVisual('Before: Active Pipe Leak', 'Ward 19 · Tank Bund Colony', 'water', false),
        afterPhoto: makeCivicVisual('After: Valve Replaced', 'Zero leakage · Pressure tested', 'water', true),
        workNote: 'Replaced 4-inch gate valve gasket, tightened flange bolts, and restored supply line.',
        aiSuggestion: {
          category: 'Water Leakage',
          department: 'Water & Drainage',
          priority: 'Critical',
          priorityReason: 'Active potable water loss and potential road base erosion.',
          duplicateCheckKeywords: 'water pipe leak tank bund'
        },
        createdAt: now - day * 2,
        updatedAt: now - hour * 1,
        timeline: [
          { status: 'Pending', note: 'Emergency water leak reported.', actor: 'Citizen', time: now - day * 2 },
          { status: 'Assigned', note: 'Dispatched Emergency Leak Squad.', actor: 'Authority Officer', time: now - hour * 30 },
          { status: 'In Progress', note: 'Valve exposed and replacement underway.', actor: 'Field Worker', time: now - hour * 6 },
          { status: 'Evidence Submitted', note: 'After-work photo and mandatory work note uploaded for officer review.', actor: 'Field Worker', time: now - hour * 1 }
        ]
      },
      {
        id: 'cmp-1028',
        refNumber: 'CS-2026-1028',
        title: 'Resurfaced Road Patch at Main Signal',
        description: 'Broken asphalt near the central traffic signal making left turns difficult.',
        category: 'Roads',
        ward: 'Ward 12 - Main Road',
        status: 'Awaiting Confirmation',
        priority: 'High',
        priorityScore: 81,
        department: 'Roads',
        assignedTeam: 'Asphalt Unit B',
        targetDate: '2026-12-24',
        lat: 53,
        lng: 46,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #481',
        citizenContact: '+91-98480-11223',
        citizenEmail: 'varshitha.r@example.in',
        beforePhoto: makeCivicVisual('Before: Broken Asphalt', 'Ward 12 · Main Signal', 'pothole', false),
        afterPhoto: makeCivicVisual('After: Freshly Resurfaced', 'Approved by Officer · Confirm Now', 'pothole', true),
        workNote: 'Cleared debris, applied tack coat, and compacted hot-mix bitumen layer.',
        aiSuggestion: null,
        createdAt: now - day * 4,
        updatedAt: now - hour * 3,
        timeline: [
          { status: 'Pending', note: 'Reported with photo.', actor: 'Citizen', time: now - day * 4 },
          { status: 'Assigned', note: 'Assigned to Asphalt Unit B.', actor: 'Authority Officer', time: now - day * 3 },
          { status: 'Evidence Submitted', note: 'After-work photo uploaded.', actor: 'Field Worker', time: now - hour * 8 },
          { status: 'Awaiting Confirmation', note: 'Officer approved proof. Waiting for citizen confirmation.', actor: 'Authority Officer', time: now - hour * 3 }
        ]
      },
      {
        id: 'cmp-1029',
        refNumber: 'CS-2026-1029',
        title: 'Blocked Stormwater Drain Grate',
        description: 'Silt and plastic wrappers blocking water outflow at Market Road corner.',
        category: 'Drainage',
        ward: 'Ward 4 - Market Road',
        status: 'Verified & Closed',
        priority: 'Medium',
        priorityScore: 58,
        department: 'Water & Drainage',
        assignedTeam: 'Drainage Clearance Team',
        targetDate: '2026-12-22',
        lat: 64,
        lng: 22,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #112',
        citizenContact: '+91-91234-56789',
        citizenEmail: 'meera.n@example.in',
        beforePhoto: makeCivicVisual('Before: Blocked Drain', 'Ward 4 · Market Road Corner', 'water', false),
        afterPhoto: makeCivicVisual('After: Drain Desilted', 'Verified & Closed by Citizen', 'water', true),
        workNote: 'Desilted drain chamber and removed 45kg of plastic/silt waste.',
        aiSuggestion: null,
        createdAt: now - day * 5,
        updatedAt: now - day * 1,
        timeline: [
          { status: 'Pending', note: 'Submitted by citizen.', actor: 'Citizen', time: now - day * 5 },
          { status: 'Assigned', note: 'Assigned to Drainage Clearance Team.', actor: 'Authority Officer', time: now - day * 4 },
          { status: 'Awaiting Confirmation', note: 'Evidence approved by officer.', actor: 'Authority Officer', time: now - day * 2 },
          { status: 'Verified & Closed', note: 'Citizen confirmed clean drainage flow.', actor: 'Citizen', time: now - day * 1 }
        ]
      },
      {
        id: 'cmp-1030',
        refNumber: 'CS-2026-1030',
        title: 'Uncollected Commercial Waste Pile',
        description: 'Vegetable market vendors leaving organic waste along the side lane after 8 PM.',
        category: 'Garbage',
        ward: 'Ward 4 - Market Road',
        status: 'Pending',
        priority: 'Medium',
        priorityScore: 60,
        department: 'Sanitation',
        assignedTeam: '',
        targetDate: '',
        lat: 58,
        lng: 18,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #518',
        citizenContact: '+91-90001-33442',
        citizenEmail: 'ravi.p@example.in',
        beforePhoto: makeCivicVisual('Before: Market Waste Pile', 'Ward 4 · Market Road', 'garbage', false),
        afterPhoto: '',
        workNote: '',
        aiSuggestion: null,
        createdAt: now - hour * 12,
        updatedAt: now - hour * 12,
        timeline: [
          { status: 'Pending', note: 'Submitted via Citizen Portal.', actor: 'Citizen', time: now - hour * 12 }
        ]
      },
      {
        id: 'cmp-1031',
        refNumber: 'CS-2026-1031',
        title: 'Broken Manhole Cover Near School',
        description: 'Cracked concrete slab covering roadside drain poses hazard to schoolchildren.',
        category: 'Drainage',
        ward: 'Ward 12 - Main Road',
        status: 'Assigned',
        priority: 'Critical',
        priorityScore: 93,
        department: 'Water & Drainage',
        assignedTeam: 'Drainage Clearance Team',
        targetDate: '2026-12-25',
        lat: 44,
        lng: 48,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #709',
        citizenContact: '+91-98661-00991',
        citizenEmail: 'anitha.k@example.in',
        beforePhoto: makeCivicVisual('Before: Cracked Slab', 'Ward 12 · Near High School', 'pothole', false),
        afterPhoto: '',
        workNote: '',
        aiSuggestion: null,
        createdAt: now - hour * 18,
        updatedAt: now - hour * 9,
        timeline: [
          { status: 'Pending', note: 'High-priority school zone hazard reported.', actor: 'Citizen', time: now - hour * 18 },
          { status: 'Assigned', note: 'Escalated to Drainage Clearance Team.', actor: 'Authority Officer', time: now - hour * 9 }
        ]
      },
      {
        id: 'cmp-1032',
        refNumber: 'CS-2026-1032',
        title: 'Flickering LED Pole Outside Library',
        description: 'Streetlight flickers continuously throughout the evening.',
        category: 'Streetlights',
        ward: 'Ward 8 - Gandhi Nagar',
        status: 'Verified & Closed',
        priority: 'Low',
        priorityScore: 34,
        department: 'Electrical',
        assignedTeam: 'Grid Maintenance A',
        targetDate: '2026-12-21',
        lat: 24,
        lng: 25,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #882',
        citizenContact: '+91-93910-44112',
        citizenEmail: 'prakash.s@example.in',
        beforePhoto: makeCivicVisual('Before: Flickering Pole', 'Ward 8 · Library Road', 'light', false),
        afterPhoto: makeCivicVisual('After: Driver Replaced', 'Stable illumination verified', 'light', true),
        workNote: 'Replaced faulty LED driver module.',
        aiSuggestion: null,
        createdAt: now - day * 6,
        updatedAt: now - day * 2,
        timeline: [
          { status: 'Pending', note: 'Reported.', actor: 'Citizen', time: now - day * 6 },
          { status: 'Verified & Closed', note: 'Fixed and verified by citizen.', actor: 'Citizen', time: now - day * 2 }
        ]
      },
      {
        id: 'cmp-1033',
        refNumber: 'CS-2026-1033',
        title: 'Faded Zebra Crossing at Junction',
        description: 'Pedestrian crossing markings completely worn off near Collectorate entrance.',
        category: 'Roads',
        ward: 'Ward 15 - Collectorate Junction',
        status: 'In Progress',
        priority: 'Medium',
        priorityScore: 64,
        department: 'Roads',
        assignedTeam: 'Road Crew Alpha',
        targetDate: '2026-12-28',
        lat: 39,
        lng: 72,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #193',
        citizenContact: '+91-98485-77123',
        citizenEmail: 'padma.l@example.in',
        beforePhoto: makeCivicVisual('Before: Faded Crossing', 'Ward 15 · Collectorate Gate', 'pothole', false),
        afterPhoto: '',
        workNote: 'Surface cleaned; thermoplastic paint application scheduled.',
        aiSuggestion: null,
        createdAt: now - day * 3,
        updatedAt: now - hour * 10,
        timeline: [
          { status: 'Pending', note: 'Submitted by commuter.', actor: 'Citizen', time: now - day * 3 },
          { status: 'In Progress', note: 'Road marking crew notified.', actor: 'Field Worker', time: now - hour * 10 }
        ]
      },
      {
        id: 'cmp-1034',
        refNumber: 'CS-2026-1034',
        title: 'Waterlogging After Light Drizzle',
        description: 'Low-lying lane near Tank Bund retains water for hours due to blocked side channel.',
        category: 'Drainage',
        ward: 'Ward 19 - Tank Bund Colony',
        status: 'Pending',
        priority: 'Medium',
        priorityScore: 67,
        department: 'Water & Drainage',
        assignedTeam: '',
        targetDate: '',
        lat: 70,
        lng: 74,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #401',
        citizenContact: '+91-94408-66221',
        citizenEmail: 'suresh.b@example.in',
        beforePhoto: makeCivicVisual('Before: Waterlogging', 'Ward 19 · Tank Bund Lane 3', 'water', false),
        afterPhoto: '',
        workNote: '',
        aiSuggestion: null,
        createdAt: now - hour * 20,
        updatedAt: now - hour * 20,
        timeline: [
          { status: 'Pending', note: 'Submitted with location pin.', actor: 'Citizen', time: now - hour * 20 }
        ]
      },
      {
        id: 'cmp-1035',
        refNumber: 'CS-2026-1035',
        title: 'Leaking Public Handpump Valve',
        description: 'Continuous trickle wasting potable water near community hall.',
        category: 'Water Leakage',
        ward: 'Ward 4 - Market Road',
        status: 'Awaiting Confirmation',
        priority: 'Medium',
        priorityScore: 55,
        department: 'Water & Drainage',
        assignedTeam: 'Emergency Leak Squad',
        targetDate: '2026-12-24',
        lat: 61,
        lng: 27,
        citizenId: 'u1',
        reporterAlias: 'Verified Citizen #905',
        citizenContact: '+91-99490-12345',
        citizenEmail: 'deepa.r@example.in',
        beforePhoto: makeCivicVisual('Before: Valve Trickle', 'Ward 4 · Community Hall', 'water', false),
        afterPhoto: makeCivicVisual('After: Washer Replaced', 'Tap sealed & inspected', 'water', true),
        workNote: 'Replaced worn rubber washer and tightened spindle.',
        aiSuggestion: null,
        createdAt: now - day * 3,
        updatedAt: now - hour * 5,
        timeline: [
          { status: 'Pending', note: 'Submitted.', actor: 'Citizen', time: now - day * 3 },
          { status: 'Awaiting Confirmation', note: 'Officer approved proof photo. Citizen confirmation requested.', actor: 'Authority Officer', time: now - hour * 5 }
        ]
      }
    ],
    notifications: [
      {
        id: 'ntf-1',
        refNumber: 'CS-2026-1028',
        title: 'Issue Resolved — Please Confirm',
        message: 'Officer approved repair proof for Resurfaced Road Patch at Main Signal. Review Before/After proof.',
        type: 'confirm',
        read: false,
        timestamp: now - hour * 3
      },
      {
        id: 'ntf-2',
        refNumber: 'CS-2026-1024',
        title: 'Field Work In Progress',
        message: 'Road Crew Alpha has begun asphalt repair at Ward 12 - Main Road.',
        type: 'info',
        read: false,
        timestamp: now - hour * 2
      },
      {
        id: 'ntf-3',
        refNumber: 'CS-2026-1035',
        title: 'Issue Resolved — Please Confirm',
        message: 'Leaking Public Handpump Valve has been repaired. Please confirm outcome.',
        type: 'confirm',
        read: false,
        timestamp: now - hour * 5
      }
    ],
    auditLogs: [
      { id: 'log-1', action: 'SYSTEM_SEED', actor: 'System', details: 'Loaded 12 realistic pilot complaints across 5 wards.', reason: 'Initial Demo Setup', timestamp: now - day * 1 },
      { id: 'log-2', action: 'PROOF_SUBMITTED', actor: 'Field Worker', details: 'CS-2026-1027 after-work photo & note uploaded.', reason: 'Valve gasket replaced', timestamp: now - hour * 1 },
      { id: 'log-3', action: 'PROOF_APPROVED', actor: 'Authority Officer', details: 'CS-2026-1028 moved to Awaiting Confirmation.', reason: 'Before/After photo verified', timestamp: now - hour * 3 }
    ]
  };
};

// ============================================================================
// DATA ADAPTER ABSTRACTION (DROP-IN READY FOR SUPABASE / POSTGRESQL / EXPRESS)
// ============================================================================
const dataAdapter = {
  loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = buildInitialSeedState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      return JSON.parse(raw);
    } catch {
      return buildInitialSeedState();
    }
  },
  saveState(state) {
    // Future swap: PATCH/POST to Express API -> Supabase PostgreSQL tables
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota exceeded silently for demo safety
    }
  },
  resetDemoState() {
    const seed = buildInitialSeedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
};

// ============================================================================
// GEMINI AI INTEGRATION WITH TRANSPARENT DETERMINISTIC FALLBACK
// ============================================================================
async function analyzeWithGeminiOrFallback({ description, ward, imageDataUrl, complaints, routingRules }) {
  const apiKey = ''; // Runtime-provided in Canvas; no hardcoded key in UI
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const prompt = `You are the CitySeva AI Civic Triage Assistant.
Analyze the citizen complaint below and respond ONLY with valid JSON.
Description: ${description || 'Not provided'}
Ward: ${ward || 'Not provided'}
Allowed categories: ${routingRules.map((r) => r.category).join(', ')}.
Allowed priorities: Low, Medium, High, Critical.

Return JSON with keys:
- category (string)
- department (string)
- priority (string)
- priorityReason (string)
- summary (string)
- duplicateCheckKeywords (string)`;

  const parts = [{ text: prompt }];
  if (imageDataUrl && imageDataUrl.startsWith('data:image/')) {
    const mimeMatch = imageDataUrl.match(/^data:(image\/\w+);base64,(.+)$/);
    if (mimeMatch) {
      parts.push({ inlineData: { mimeType: mimeMatch[1], data: mimeMatch[2] } });
    }
  }

  let aiOutput = null;
  try {
    if (!apiKey) throw new Error('Use local suggestions');
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    if (res.ok) {
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) aiOutput = JSON.parse(text);
    }
  } catch {
    // Graceful deterministic fallback below
  }

  if (!aiOutput) {
    const lower = (description || '').toLowerCase();
    let category = 'Others';
    let priority = 'Medium';
    let priorityReason = 'Standard civic triage priority applied based on description.';

    if (/(pothole|road|asphalt|zebra|footpath|highway|signal)/.test(lower)) {
      category = 'Roads';
      priority = /(deep|accident|school|bus|danger|broken)/.test(lower) ? 'High' : 'Medium';
      priorityReason = 'Road surface defects pose direct commuter and two-wheeler safety risks.';
    } else if (/(garbage|trash|waste|bin|smell|dump|litter)/.test(lower)) {
      category = 'Garbage';
      priority = /(overflow|days|hospital|school|rot)/.test(lower) ? 'High' : 'Medium';
      priorityReason = 'Accumulated waste affects neighborhood sanitation and public health.';
    } else if (/(light|lamp|pole|dark|flicker|bulb)/.test(lower)) {
      category = 'Streetlights';
      priority = /(dark|night|safety|three|all)/.test(lower) ? 'High' : 'Medium';
      priorityReason = 'Poor street illumination reduces night-time pedestrian safety.';
    } else if (/(drain|sewer|manhole|waterlog|flood|silt|block)/.test(lower)) {
      category = 'Drainage';
      priority = /(manhole|open|broken|school|flood)/.test(lower) ? 'Critical' : 'Medium';
      priorityReason = 'Drainage blockages or open covers can cause flooding or severe injury.';
    } else if (/(water|pipe|leak|burst|valve|tap)/.test(lower)) {
      category = 'Water Leakage';
      priority = /(burst|heavy|gush|main|drinking)/.test(lower) ? 'Critical' : 'High';
      priorityReason = 'Active water leaks waste potable supply and undermine road bases.';
    }

    const rule = routingRules.find((r) => r.category === category) || routingRules[0];
    aiOutput = {
      category,
      department: rule.department,
      priority,
      priorityReason,
      summary: `${category} issue reported in ${ward}. Recommended SLA: ${rule.slaDays} day(s).`,
      duplicateCheckKeywords: lower.split(/\s+/).filter((w) => w.length > 3).slice(0, 4).join(' ')
    };
  }

  // Duplicate detection against live state (ward + category + keyword overlap)
  const words = (description || '').toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  const duplicates = complaints.filter((c) => {
    if (c.status === 'Verified & Closed') return false;
    const sameWard = c.ward === ward;
    const sameCat = c.category === aiOutput.category;
    const titleLower = `${c.title} ${c.description}`.toLowerCase();
    const overlap = words.filter((w) => titleLower.includes(w)).length;
    return (sameWard && sameCat) || (sameWard && overlap >= 2);
  });

  return { ...aiOutput, duplicates };
}

async function askCitySevaAssistant(question, lang, stats, wards) {
  const apiKey = '';
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;
  const contextText = `You are the CitySeva Civic Assistant. Reply concisely in ${lang === 'te' ? 'Telugu' : lang === 'hi' ? 'Hindi' : 'English'}.
Current live stats: Total ${stats.total}, Pending ${stats.pending}, In Progress ${stats.inProgress}, Awaiting Confirmation ${stats.awaiting}, Resolved ${stats.resolved}.
Wards: ${wards.map((w) => w.name).join(', ')}.
SLAs: Garbage 1 day, Water Leakage 1 day, Streetlights 2 days, Drainage 2 days, Roads 3 days.
Question: ${question}`;

  try {
    if (!apiKey) throw new Error('Use local suggestions');
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: contextText }] }] })
    });
    if (res.ok) {
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
    }
  } catch {
    // Fallback below
  }

  return `CitySeva Live Summary: We currently track ${stats.total} complaints (${stats.resolved} resolved, ${stats.inProgress} in progress, ${stats.pending} pending). Standard SLAs are 1 day for Garbage/Water Leaks, 2 days for Streetlights/Drainage, and 3 days for Roads. You can report an issue directly from the Citizen Portal with a photo and map pin!`;
}

// ============================================================================
// UTILITY HELPERS
// ============================================================================
const timeAgo = (ts) => {
  const diff = Math.max(0, Math.floor((Date.now() - (ts || Date.now())) / 1000));
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

const statusPillClass = (status) => {
  switch (status) {
    case 'Pending':
      return 'bg-[var(--wash)] text-[color:var(--ink)] border-[#dfad5d]';
    case 'Reviewed':
    case 'Assigned':
      return 'bg-[var(--wash)] text-[color:var(--ink)] border-[#70a189]/40';
    case 'In Progress':
    case 'Evidence Submitted':
      return 'bg-[#dfad5d]/25 text-[color:var(--ink)] border-[#dfad5d]';
    case 'Awaiting Confirmation':
      return 'bg-[#196040] text-white border-[#103d2b]/20';
    case 'Verified & Closed':
      return 'bg-[#196040] text-white border-[#103d2b]';
    case 'Reopened':
    case 'Rejected as Duplicate':
      return 'bg-[#103d2b] text-[#ffeed0] border-[#103d2b]';
    default:
      return 'bg-white text-[color:var(--ink)] border-[color:var(--line)]';
  }
};

const priorityPillClass = (priority) => {
  if (priority === 'Critical' || priority === 'High') return 'bg-[#196040] text-white';
  if (priority === 'Medium') return 'bg-[var(--wash)] text-[color:var(--ink)]';
  return 'bg-[var(--wash)] text-[color:var(--accent)]';
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
function Evidence({live,src,...props}) {
  const loadEvidence = live?.loadEvidence;
  const [url,setUrl] = useState('');
  useEffect(()=>{
    if (!loadEvidence || !src) return;
    let cancelled = false;
    let objectUrl;
    loadEvidence(src).then(blob=>{
      if (!cancelled) {
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      }
    }).catch(()=>{if (!cancelled) setUrl('error')});
    return ()=>{cancelled=true;if (objectUrl) URL.revokeObjectURL(objectUrl)};
  },[loadEvidence,src]);
  if (!src) return <span className="text-xs">No photo attached</span>;
  if (live && !url) return <span>Loading photo…</span>;
  if (url === 'error') return <span role="alert">Photo unavailable</span>;
  return <img {...props} src={live ? url : src}/>;
}

function liveState(config,live,readAt) {
  const complaints = live.rows.map(row=>{
    if (live.role !== 'public') return row;
    return {...row,description:'Public ward summary',
      timeline:[],department:'',priority:'Medium'};
  });
  const auditLogs = complaints.flatMap(c=>c.timeline.map((event,i)=>({
    id:c.id+'-'+i, actor:event.actor, action:event.status, details:c.refNumber,
    reason:event.note, timestamp:event.time
  }))).sort((a,b)=>b.timestamp-a.timestamp);
  const notifications = live.role === 'public' ? [] : complaints.map(c=>({
    id:c.id, refNumber:c.refNumber, title:c.status, message:c.title,
    timestamp:c.updatedAt, read:c.updatedAt <= readAt
  }));
  return {...config,complaints,notifications,auditLogs,profiles:[]};
}

export default function App({live}) {
  const [localState, setState] = useState(() => {
    if (!live) return dataAdapter.loadState();
    return buildRoutingConfig();
  });
  const [readAt,setReadAt] = useState(0);
  const [saving,setSaving] = useState(false);
  const state = useMemo(()=>live ? liveState(localState,live,readAt) : localState,[localState,live,readAt]);
  const [activeRole, setActiveRole] = useState(live?.role || 'public');
  const {lang,tr} = usePreferences();

  // Navigation tabs
  const [citizenTab, setCitizenTab] = useState(live?.tab || 'home'); // home | report | map | complaints | profile
  const [officerTab, setOfficerTab] = useState('dashboard'); // dashboard | queue | map | assignments | analytics | settings
  const [adminTab, setAdminTab] = useState('overview'); // overview | users | departments | audit | settings
  const [mapPresetCategory, setMapPresetCategory] = useState('ALL');

  // Modals & Drawers
  const [selectedComplaintId, setSelectedComplaintId] = useState(live?.referenceId || null);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [mapWard,setMapWard] = useState('');
  const [mapVersion,setMapVersion] = useState(0);
  const [mapDraft,setMapDraft] = useState({...wardOnly,locationSource:''});
  const [toast, setToast] = useState(null);

  // Public Tracker
  const [trackRefInput, setTrackRefInput] = useState('');
  const loadingReports = live?.loaded === false;
  const [trackedRef, setTrackedRef] = useState(null);
  const trackResult = trackedRef && (state.complaints.find(c=>c.refNumber.toUpperCase() === trackedRef) || 'NOT_FOUND');

  // Citizen Report Form
  const [reportForm, setReportForm] = useState({
    category: 'Roads',
    title: '',
    description: '',
    ward: 'Unassigned',
    beforePhoto: '',
    location: live?.draft || {...wardOnly,locationSource:''}
  });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPreview, setAiPreview] = useState(null);

  // Officer Filters & Modals
  const [queueSearch, setQueueSearch] = useState('');
  const [queueCat, setQueueCat] = useState('All');
  const [queueStatus, setQueueStatus] = useState('All');
  const [queueWard, setQueueWard] = useState('All');
  const [queueOverdueOnly, setQueueOverdueOnly] = useState(false);
  const [assignDraft, setAssignDraft] = useState(() => ({ department: 'Roads', team: 'Road Crew Alpha', priority: 'High', targetDate: localDay(Date.now()+3*86400000), note: '' }));
  const [officerDecisionNote, setOfficerDecisionNote] = useState('');

  // Field Worker Proof Modal
  const [proofJobId, setProofJobId] = useState(null);
  const [proofNote, setProofNote] = useState('');
  const [proofPhoto, setProofPhoto] = useState('');
  const [preparing,setPreparing] = useState(false);
  const photoRequest = React.useRef(0);
  async function selectPhoto(event, apply) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    const request = ++photoRequest.current;
    setPreparing(true);
    apply('');
    try {
      const photo = await preparePhoto(file, Boolean(live));
      if (request === photoRequest.current) apply(photo);
    } catch (err) {
      if (request === photoRequest.current) showToast(err.message);
    } finally {
      if (request === photoRequest.current) setPreparing(false);
    }
  }
  function closeProof() {
    photoRequest.current++;
    setPreparing(false);
    setProofJobId(null);
  }

  // Citizen Reopen Modal
  const [reopenTargetId, setReopenTargetId] = useState(null);
  const [reopenReason, setReopenReason] = useState('');

  // Admin New Ward / Rule Form
  const [newWardName, setNewWardName] = useState('');
  const [auditSearch, setAuditSearch] = useState('');

  // AI Assistant Chat
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantMessages, setAssistantMessages] = useState([
    { role: 'ai', text: 'Namaste! I am the CitySeva AI Assistant. Ask me about reporting issues, SLAs, or live ward statistics.' }
  ]);
  const [assistantBusy, setAssistantBusy] = useState(false);

  const t = I18N[lang];
  const categoriesList = useMemo(() => state.routingRules.map((r) => r.category), [state.routingRules]);

  useEffect(() => {
    if (!live) dataAdapter.saveState(localState);
  }, [localState,live]);

  async function commit(id, reducer) {
    if (!live) { setState(reducer); return true; }
    if (saving) return false;
    setSaving(true);
    try {
      const next = reducer(state).complaints.find(c=>c.id===id);
      const previous = state.complaints.find(c=>c.id===id);
      await live.saveComplaint(next,previous,live);
      return true;
    } catch (error) {
      showToast(error.code ? 'Save failed ('+error.code+'). Check permissions and try again.' : error.message);
      return false;
    } finally { setSaving(false); }
  }

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const selectedComplaint = useMemo(
    () => state.complaints.find((c) => c.id === selectedComplaintId) || null,
    [state.complaints, selectedComplaintId]
  );

  const [today,setToday] = useState(()=>localDay());
  useEffect(()=>{
    const timer = setInterval(()=>setToday(localDay()),60000);
    return ()=>clearInterval(timer);
  },[]);
  // Derived KPI stats
  const stats = useMemo(() => {
    const list = state.complaints;
    return {
      total: list.length,
      pending: list.filter((c) => c.status === 'Pending' || c.status === 'Reopened').length,
      inProgress: list.filter((c) => ['Reviewed', 'Assigned', 'In Progress', 'Evidence Submitted'].includes(c.status)).length,
      awaiting: list.filter((c) => c.status === 'Awaiting Confirmation').length,
      resolved: list.filter((c) => c.status === 'Verified & Closed').length,
      active: list.filter(isActive).length,
      overdue: list.filter(c=>isOverdue(c,today)).length
    };
  }, [state.complaints,today]);

  const unreadCount = useMemo(() => state.notifications.filter((n) => !n.read).length, [state.notifications]);

  // Mutation helper that logs audit entry
  const appendAudit = (prev, action, actor, details, reason = '') => [
    { id: `log-${Date.now()}-${Math.random()}`, action, actor, details, reason, timestamp: Date.now() },
    ...prev.auditLogs
  ];

  // --------------------------------------------------------------------------
  // WORKFLOW ACTIONS
  // --------------------------------------------------------------------------
  const handleRunAI = async () => {
    if (!reportForm.description.trim() && !reportForm.title.trim()) {
      showToast('Enter a description first so AI can analyze it.');
      return;
    }
    setAiLoading(true);
    const result = await analyzeWithGeminiOrFallback({
      description: `${reportForm.title} ${reportForm.description}`,
      ward: reportForm.ward,
      imageDataUrl: reportForm.beforePhoto,
      complaints: state.complaints,
      routingRules: state.routingRules
    });
    setAiPreview(result);
    setAiLoading(false);
    showToast('AI Triage suggestion ready!');
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportForm.description.trim()) {
      showToast('Please enter a short description.');
      return;
    }
    if (preparing || reportForm.location.locating || (live && !live.ready)) return;
    const address=addressText(reportForm.location).trim();
    if (!address) {
      document.getElementById('issue-address')?.focus();
      showToast(tr('Enter the issue address or a nearby place.'));
      return;
    }
    const nextNum = 1036 + state.complaints.length;
    const refNumber = live ? live.reference() : `CS-2026-${nextNum}`;
    const rule = state.routingRules.find((r) => r.category === reportForm.category) || state.routingRules[0];
    const newId = live ? refNumber : `cmp-${Date.now()}`;
    const newItem = {
      id: newId,
      refNumber,
      title: reportForm.title.trim() || `${reportForm.category} Issue`,
      description: reportForm.description.trim(),
      address,
      category: reportForm.category,
      ward: reportForm.ward,
      status: 'Pending',
      priority: aiPreview?.priority || 'Medium',
      priorityScore: aiPreview?.priority === 'Critical' ? 92 : aiPreview?.priority === 'High' ? 80 : 60,
      department: aiPreview?.department || rule.department,
      assignedTeam: '',
      targetDate: '',
      ...locationFields(hasPin(reportForm.location)?reportForm.location:wardOnly),
      ...(live ? {citizenId:live.uid, reporterAlias:'Citizen'} : {
        citizenId:'u1', reporterAlias:'Verified Citizen #481',
        citizenContact:'+91-98480-11223', citizenEmail:'varshitha.r@example.in'
      }),
      beforePhoto:
        live ? reportForm.beforePhoto : reportForm.beforePhoto ||
        makeCivicVisual(
          reportForm.title.slice(0, 22) || reportForm.category,
          reportForm.ward,
          reportForm.category === 'Garbage' ? 'garbage' : reportForm.category === 'Streetlights' ? 'light' : reportForm.category.includes('Water') || reportForm.category === 'Drainage' ? 'water' : 'pothole',
          false
        ),
      afterPhoto: '',
      workNote: '',
      aiSuggestion: aiPreview,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      timeline: [
        { status: 'Pending', note: hasPin(reportForm.location) ? 'Submitted with private issue pin.' : 'Submitted with private address.', actor: 'Citizen', time: Date.now() }
      ]
    };

    if (!await commit(newId, (prev) => ({
      ...prev,
      complaints: [newItem, ...prev.complaints],
      notifications: [
        {
          id: `ntf-${Date.now()}`,
          refNumber,
          title: 'Complaint Logged Successfully',
          message: `Your issue ${refNumber} has been assigned to the ${newItem.department} review queue.`,
          type: 'info',
          read: false,
          timestamp: Date.now()
        },
        ...prev.notifications
      ],
      auditLogs: appendAudit(prev, 'COMPLAINT_CREATED', 'Citizen', `${refNumber} (${newItem.category}) in ${newItem.ward}`, 'New civic report')
    }))) return;

    setReportForm({
      category: 'Roads',
      title: '',
      description: '',
      ward: 'Unassigned',
      beforePhoto: '',
      location: {...wardOnly,locationSource:''}
    });
    setAiPreview(null);
    window.scrollTo(0,0);
    setSelectedComplaintId(newId);
    setCitizenTab('complaints');
    showToast(`Complaint ${refNumber} submitted!`);
  };

  const handleOfficerAssign = async (c) => {
    if (!await commit(c.id, (prev) => {
      const complaints = prev.complaints.map((item) => {
        if (item.id !== c.id) return item;
        return {
          ...item,
          status: 'Assigned',
          department: assignDraft.department,
          assignedTeam: assignDraft.team,
          priority: assignDraft.priority,
          targetDate: assignDraft.targetDate,
          updatedAt: Date.now(),
          timeline: [
            ...item.timeline,
            {
              status: 'Assigned',
              note: `Assigned to ${assignDraft.department} (${assignDraft.team}). Target: ${assignDraft.targetDate}. ${assignDraft.note}`,
              actor: 'Authority Officer',
              time: Date.now()
            }
          ]
        };
      });
      return {
        ...prev,
        complaints,
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            refNumber: c.refNumber,
            title: 'Assigned to Field Team',
            message: `${c.refNumber} assigned to ${assignDraft.team} (${assignDraft.department}). Target date: ${assignDraft.targetDate}.`,
            type: 'info',
            read: false,
            timestamp: Date.now()
          },
          ...prev.notifications
        ],
        auditLogs: appendAudit(prev, 'OFFICER_ASSIGNED', 'Authority Officer', `${c.refNumber} -> ${assignDraft.team}`, assignDraft.note || 'Routine assignment')
      };
    })) return;
    setAssignDraft({ ...assignDraft, note: '' });
    showToast(`${c.refNumber} assigned to ${assignDraft.team}`);
  };

  const handleOfficerRejectDuplicate = async (c) => {
    const reason = officerDecisionNote.trim() || 'Confirmed duplicate of an existing open complaint in the same ward.';
    if (!await commit(c.id, (prev) => ({
      ...prev,
      complaints: prev.complaints.map((item) =>
        item.id === c.id
          ? {
              ...item,
              status: 'Rejected as Duplicate',
              updatedAt: Date.now(),
              timeline: [...item.timeline, { status: 'Rejected as Duplicate', note: reason, actor: 'Authority Officer', time: Date.now() }]
            }
          : item
      ),
      auditLogs: appendAudit(prev, 'MARKED_DUPLICATE', 'Authority Officer', c.refNumber, reason)
    }))) return;
    setOfficerDecisionNote('');
    showToast(`${c.refNumber} marked as duplicate.`);
  };

  const handleOfficerApproveProof = async (c, approve) => {
    const note = approve
      ? 'Officer verified Before/After resolution evidence. Sent to citizen for confirmation.'
      : officerDecisionNote.trim() || 'Evidence insufficient — returned to field team for rework.';
    const newStatus = approve ? 'Awaiting Confirmation' : 'In Progress';

    if (!await commit(c.id, (prev) => ({
      ...prev,
      complaints: prev.complaints.map((item) =>
        item.id === c.id
          ? {
              ...item,
              status: newStatus,
              updatedAt: Date.now(),
              timeline: [...item.timeline, { status: newStatus, note, actor: 'Authority Officer', time: Date.now() }]
            }
          : item
      ),
      notifications: approve
        ? [
            {
              id: `ntf-${Date.now()}`,
              refNumber: c.refNumber,
              title: 'Issue Resolved — Please Confirm',
              message: `${c.refNumber} repair proof has been approved by the officer. Please review and confirm.`,
              type: 'confirm',
              read: false,
              timestamp: Date.now()
            },
            ...prev.notifications
          ]
        : prev.notifications,
      auditLogs: appendAudit(prev, approve ? 'PROOF_APPROVED' : 'PROOF_RETURNED', 'Authority Officer', c.refNumber, note)
    }))) return;
    setOfficerDecisionNote('');
    showToast(approve ? `${c.refNumber} sent to Citizen for confirmation!` : `${c.refNumber} returned for rework.`);
  };

  const handleFieldStartWork = async (c) => {
    if (!await commit(c.id, (prev) => ({
      ...prev,
      complaints: prev.complaints.map((item) =>
        item.id === c.id
          ? {
              ...item,
              status: 'In Progress',
              updatedAt: Date.now(),
              timeline: [...item.timeline, { status: 'In Progress', note: `${item.assignedTeam || 'Field Crew'} started on-site work.`, actor: 'Field Worker', time: Date.now() }]
            }
          : item
      ),
      auditLogs: appendAudit(prev, 'WORK_STARTED', 'Field Worker', c.refNumber, 'Crew arrived on site')
    }))) return;
    showToast(`${c.refNumber} marked In Progress`);
  };

  const handleFieldSubmitProof = async (e) => {
    e.preventDefault();
    if (preparing) return;
    const job = state.complaints.find((c) => c.id === proofJobId);
    if (!job || !proofNote.trim()) {
      showToast('Mandatory work note is required.');
      return;
    }
    if (live && !proofPhoto) return showToast('Attach an after photo.');
    const finalPhoto =
      proofPhoto || makeCivicVisual('After: Repair Completed', job.ward, 'pothole', true);

    if (!await commit(job.id, (prev) => ({
      ...prev,
      complaints: prev.complaints.map((item) =>
        item.id === job.id
          ? {
              ...item,
              status: 'Evidence Submitted',
              afterPhoto: finalPhoto,
              workNote: proofNote.trim(),
              updatedAt: Date.now(),
              timeline: [
                ...item.timeline,
                { status: 'Evidence Submitted', note: `Work note: "${proofNote.trim()}". After photo submitted for officer review.`, actor: 'Field Worker', time: Date.now() }
              ]
            }
          : item
      ),
      auditLogs: appendAudit(prev, 'EVIDENCE_SUBMITTED', 'Field Worker', job.refNumber, proofNote.trim())
    }))) return;
    setProofJobId(null);
    setProofNote('');
    setProofPhoto('');
    showToast('Proof uploaded for Officer review!');
  };

  const handleCitizenConfirm = async (c) => {
    if (!await commit(c.id, (prev) => ({
      ...prev,
      complaints: prev.complaints.map((item) =>
        item.id === c.id
          ? {
              ...item,
              status: 'Verified & Closed',
              updatedAt: Date.now(),
              timeline: [...item.timeline, { status: 'Verified & Closed', note: 'Citizen confirmed satisfactory resolution.', actor: 'Citizen', time: Date.now() }]
            }
          : item
      ),
      auditLogs: appendAudit(prev, 'CITIZEN_CONFIRMED', 'Citizen', c.refNumber, 'Resolution verified')
    }))) return;
    showToast(`Thank you! ${c.refNumber} is now Verified & Closed.`);
  };

  const handleCitizenReopen = async (e) => {
    e.preventDefault();
    const c = state.complaints.find((x) => x.id === reopenTargetId);
    if (!c || !reopenReason.trim()) return;
    if (!await commit(c.id, (prev) => ({
      ...prev,
      complaints: prev.complaints.map((item) =>
        item.id === c.id
          ? {
              ...item,
              status: 'Reopened',
              updatedAt: Date.now(),
              timeline: [...item.timeline, { status: 'Reopened', note: `Citizen requested reopening: "${reopenReason.trim()}"`, actor: 'Citizen', time: Date.now() }]
            }
          : item
      ),
      auditLogs: appendAudit(prev, 'REOPEN_REQUESTED', 'Citizen', c.refNumber, reopenReason.trim())
    }))) return;
    setReopenTargetId(null);
    setReopenReason('');
    showToast(`${c.refNumber} reopened and returned to Officer inbox.`);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(state.complaints, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cityseva_complaints_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported complaints JSON backup.');
  };

  const handleResetDemo = () => {
    const fresh = dataAdapter.resetDemoState();
    setState(fresh);
    setSelectedComplaintId(null);
    showToast('Demo data reset to fresh seed state!');
  };

  const handleSendAssistant = async (e) => {
    e.preventDefault();
    if (!assistantInput.trim() || assistantBusy) return;
    const q = assistantInput.trim();
    setAssistantMessages((prev) => [...prev, { role: 'user', text: q }]);
    setAssistantInput('');
    setAssistantBusy(true);
    const reply = await askCitySevaAssistant(q, lang, stats, state.wards);
    setAssistantMessages((prev) => [...prev, { role: 'ai', text: reply }]);
    setAssistantBusy(false);
  };

  // ==========================================================================
  const visitor = ['citizen','public'].includes(activeRole);
  function navigateVisitor(tab) {
    setShowAssistant(false);
    if (reportForm.location.locating) setReportForm(p=>({...p,location:{...p.location,locating:false}}));
    if (tab!=='map') setMapDraft({...wardOnly,locationSource:''});
    setMapVersion(n=>n+1);
    setMapPresetCategory('ALL');
    setMapWard('');
    if (!live) {
      setActiveRole(['report','complaints'].includes(tab) ? 'citizen' : 'public');
    } else if (tab==='home' || tab==='map') {
      if (activeRole==='citizen') return live.home(tab);
    } else if (tab!=='profile' && activeRole==='public') {
      return live.openResident(tab);
    }
    setCitizenTab(tab);
    window.scrollTo(0,0);
  }
  const renderPublicLanding = () => (
    <main className={citizenTab==='map'?'landing map-page':'landing'}>
      {citizenTab!=='map' && <Introduction loading={loadingReports} t={t} stats={stats} categories={categoriesList} complaints={state.complaints}
        report={()=>{
          if(live) return live.openResident('report');
          setActiveRole('citizen');
          setCitizenTab('report');
        }}
        choose={category=>{
          setMapPresetCategory(category);
          setMapWard('');
          setCitizenTab('map');
          window.scrollTo(0,0);
        }}/>}
      {/* Public Complaint Tracker */}
      <section id="tracker" className="wrap">
        <div className="bg-white rounded-2xl border border-[color:var(--line)] p-6 shadow-sm">
          <h2 className="text-xl font-extrabold text-[color:var(--ink)]">{t.trackBtn}</h2>
          <p className="text-xs text-[color:var(--muted)] mt-1">
            {tr('Enter your complaint reference to check its current status.','ప్రస్తుత స్థితి కోసం ఫిర్యాదు సంఖ్యను నమోదు చేయండి.','स्थिति देखने के लिए शिकायत संख्या दर्ज करें।')}
          </p>
          <form className="lookup" onSubmit={e=>{
            e.preventDefault();
            setTrackedRef(trackRefInput.trim().toUpperCase());
          }}>
            <input id="reference" required aria-label={t.trackBtn} value={trackRefInput}
              onChange={e=>{setTrackRefInput(e.target.value);setTrackedRef(null)}} placeholder="CS-…"/>
            <button className="primary"><Search size={17}/>{tr('Search','వెతకండి','खोजें')}</button>
          </form>
          {trackResult === 'NOT_FOUND' && (!live || live.ready) && (
            <p role="status" className="mt-3 text-sm text-[color:var(--ink)] bg-[var(--wash)] inline-block px-3 py-1 rounded-lg font-semibold">
              {tr('No complaint found with that reference number.')}
            </p>
          )}
          {trackResult && trackResult !== 'NOT_FOUND' && (
            <div role="status" className="mt-4 p-4 rounded-xl bg-[var(--page)] border border-[color:var(--line)] flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-mono font-bold text-[color:var(--accent)]">{trackResult.refNumber}</span>
                <p className="font-bold text-[color:var(--ink)]">{live ? t.categories[trackResult.category] : trackResult.title}</p>
                <p className="text-xs text-[color:var(--muted)]">{trackResult.ward}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${statusPillClass(trackResult.status)}`}>
                  {t.statuses[trackResult.status] || trackResult.status}
                </span>
                <button
                  onClick={() => live ? live.openResident('complaints',undefined,trackResult.id) : setSelectedComplaintId(trackResult.id)}
                  className="text-xs font-bold text-[color:var(--accent)] hover:underline"
                >
                  {live ? tr('My reports on this browser') : 'Timeline →'}
                </button>
              </div>
              <TrackingSteps status={trackResult.status} t={t}/>
              <button className="text-sm underline" onClick={()=>{
                setMapPresetCategory('ALL');
                setMapWard(trackResult.ward);
                setMapVersion(n=>n+1);
                requestAnimationFrame(()=>document.querySelector('.issue-map')?.scrollIntoView({behavior:'smooth'}));
              }}>{tr('View ward reports','వార్డు నివేదికలు','वार्ड की रिपोर्टें')}</button>
            </div>
          )}
        </div>
      </section>

      {/* Embedded Interactive Map */}
      <section id="public-map" className="wrap space-y-4">
        {citizenTab==='map' && <div className="space-y-3">
          <LocationPicker value={mapDraft} onChange={setMapDraft} preview/>
          {hasPin(mapDraft) && !mapDraft.locating && <button className="primary px-5 py-3" onClick={()=>{
            if(live) return live.openResident('report',mapDraft);
            setReportForm(p=>({...p,location:mapDraft}));
            navigateVisitor('report');
          }}>{tr('Report at this pin','ఇక్కడ ఫిర్యాదు చేయండి','इस पिन पर रिपोर्ट करें')}</button>}
        </div>}
        <IssueMap t={t} loading={loadingReports}
          complaints={state.complaints}
          wards={state.wards}
          lang={lang}
          key={mapVersion+mapPresetCategory+mapWard} initialCategory={mapPresetCategory} initialWard={mapWard} publicView
          onSelectComplaint={(c) => {
            setTrackRefInput(c.refNumber);
            setTrackedRef(c.refNumber.toUpperCase());
            document.getElementById('tracker')?.scrollIntoView({behavior:'smooth'});
          }}
        />
      </section>

      {citizenTab!=='map' && <Process t={t}/>}
      <footer><div className="wrap"><strong>CitySeva</strong><span>{t.tagline}</span>
        <small>{live?.label || t.demoBadge}</small></div></footer>
    </main>
  );

  // 2. CITIZEN PORTAL
  // ==========================================================================
  const renderCitizenPortal = () => (
    <main className="resident min-h-screen bg-[var(--page)] pb-24 sm:pb-10">
      <div className="max-w-4xl mx-auto px-4 pt-6 space-y-6">
        {live && <p className="text-sm text-[color:var(--muted)]">{tr('No sign-in needed. Save your reference number to track progress anywhere. Use this browser to view photos or confirm repairs.')}</p>}
        {/* HOME */}
        {citizenTab === 'home' && (
          <div className="space-y-5">
            <div className="bg-gradient-to-r from-[#103d2b] to-[#196040] text-white rounded-2xl p-6 shadow-md">
              <h1 className="text-2xl font-extrabold">{live ? tr('Your reports on this browser') : t.helloCitizen}</h1>
              <p className="text-sm text-[#ffeed0] mt-0.5">{t.citizenSub}</p>
              <button
                onClick={() => setCitizenTab('report')}
                className="mt-5 w-full py-3.5 px-5 rounded-xl bg-[#196040] hover:bg-[#10452d] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow transition"
              >
                <Camera className="w-5 h-5" /> {t.reportBtn}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <button onClick={() => setCitizenTab('map')} className="bg-white p-5 rounded-2xl border border-[color:var(--line)] text-left shadow-sm hover:border-[#70a189]">
                <Compass className="w-6 h-6 text-[color:var(--accent)] mb-2" />
                <p className="font-bold text-sm text-[color:var(--ink)]">{t.exploreMap}</p>
                <p className="text-xs text-[color:var(--muted)]">{state.complaints.length} active pins</p>
              </button>
              <button onClick={() => setCitizenTab('complaints')} className="bg-white p-5 rounded-2xl border border-[color:var(--line)] text-left shadow-sm hover:border-[#70a189]">
                <FileText className="w-6 h-6 text-[color:var(--accent)] mb-2" />
                <p className="font-bold text-sm text-[color:var(--ink)]">{t.myComplaints}</p>
                <p className="text-xs text-[color:var(--muted)]">{tr('Track timelines')}</p>
              </button>
              <button onClick={() => setShowNotifDrawer(true)} className="bg-white p-5 rounded-2xl border border-[color:var(--line)] text-left shadow-sm hover:border-[#70a189]">
                <Bell className="w-6 h-6 text-[#f1cc91] mb-2" />
                <p className="font-bold text-sm text-[color:var(--ink)]">{t.notifications}</p>
                <p className="text-xs text-[color:var(--muted)]">{unreadCount} unread</p>
              </button>
              <button onClick={() => setCitizenTab('profile')} className="bg-white p-5 rounded-2xl border border-[color:var(--line)] text-left shadow-sm hover:border-[#70a189]">
                <User className="w-6 h-6 text-[color:var(--ink)] mb-2" />
                <p className="font-bold text-sm text-[color:var(--ink)]">{live ? tr('Privacy') : t.profile}</p>
                <p className="text-xs text-[color:var(--muted)]">{tr('Privacy settings')}</p>
              </button>
            </div>

            {stats.awaiting > 0 && (
              <div className="bg-[var(--wash)] border border-[#dfad5d] rounded-2xl p-4 space-y-2">
                <p className="text-xs font-extrabold text-[color:var(--ink)] uppercase tracking-wider">
                  Action Needed · Confirm Resolution ({stats.awaiting})
                </p>
                {state.complaints
                  .filter((c) => c.status === 'Awaiting Confirmation')
                  .map((c) => (
                    <div key={c.id} className="bg-white p-3 rounded-xl flex items-center justify-between gap-2 border border-[color:var(--line)]">
                      <div>
                        <span className="text-[11px] font-mono font-bold text-[color:var(--accent)]">{c.refNumber}</span>
                        <p className="font-bold text-xs text-[color:var(--ink)]">{c.title}</p>
                      </div>
                      <button
                        onClick={() => setSelectedComplaintId(c.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#196040] text-white text-xs font-bold shrink-0"
                      >
                        {tr('Review Proof')}
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* REPORT FORM */}
        {citizenTab === 'report' && (
          <form onSubmit={handleSubmitReport} className="bg-white rounded-2xl border border-[color:var(--line)] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[color:var(--line)] pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-[color:var(--ink)]">{t.reportBtn}</h2>
                <p className="text-xs text-[color:var(--muted)]">{tr('Enter the address and nearby places. A map pin is optional.','చిరునామా రాయండి. పిన్ ఐచ్ఛికం.','पता लिखें। पिन लगाना वैकल्पिक है।')}</p>
              </div>
              <button
                type="button"
                onClick={handleRunAI}
                disabled={aiLoading}
                className="px-4 py-2 rounded-xl bg-[#196040] hover:bg-[#10452d] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" /> {aiLoading ? 'Analyzing...' : tr('Suggest a category','వర్గం సూచించండి','श्रेणी सुझाएँ')}
              </button>
            </div>

            {aiPreview && (
              <div className="p-4 rounded-xl bg-[var(--wash)]/70 border border-[#dfad5d] space-y-2 text-[color:var(--ink)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> {tr('Suggested classification','సూచించిన వర్గం','सुझाई गई श्रेणी')}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setReportForm((p) => ({ ...p, category: aiPreview.category }));
                      showToast('AI category suggestion applied!');
                    }}
                    className="px-3 py-1 rounded-lg bg-[#103d2b] text-[#ffeed0] text-xs font-bold"
                  >
                    {t.applyAI}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="bg-white p-2 rounded-lg border border-[color:var(--line)]">
                    <span className="text-[color:var(--muted)] block">Category</span>
                    <strong>{aiPreview.category}</strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-[color:var(--line)]">
                    <span className="text-[color:var(--muted)] block">{tr('Priority')}</span>
                    <strong>{aiPreview.priority}</strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-[color:var(--line)]">
                    <span className="text-[color:var(--muted)] block">{tr('Department')}</span>
                    <strong>{aiPreview.department}</strong>
                  </div>
                </div>
                <p className="text-xs"><strong>Reason:</strong> {aiPreview.priorityReason}</p>
                {aiPreview.duplicates?.length > 0 && (
                  <p className="text-xs bg-white/90 border border-[#dfad5d] p-2 rounded-lg font-semibold">
                    Possible Duplicate(s): {aiPreview.duplicates.map((d) => `${d.refNumber} (${d.title})`).join(', ')}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[color:var(--ink)] mb-1" htmlFor="issue-category">{tr("Category","వర్గం","श्रेणी")}</label>
                <select
                  id="issue-category" value={reportForm.category}
                  onChange={(e) => setReportForm({ ...reportForm, category: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[color:var(--line)] text-sm"
                >
                  {categoriesList.map((c) => (
                    <option key={c} value={c}>{t.categories[c] || c}</option>
                  ))}
                </select>
              </div>
              <AddressBox required value={reportForm.location} onChange={location=>setReportForm(p=>({...p,location}))}/>
            </div>

            <div>
              <label className="block text-xs font-bold text-[color:var(--ink)] mb-1" htmlFor="issue-title">{tr("Issue Title","సమస్య శీర్షిక","समस्या का शीर्षक")}</label>
              <input
                type="text"
                maxLength={160} id="issue-title" value={reportForm.title}
                onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
                placeholder={tr('e.g., Deep pothole near Main Road bus stop')}
                className="w-full px-3 py-2.5 rounded-xl border border-[color:var(--line)] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[color:var(--ink)] mb-1" htmlFor="issue-description">{tr("Description *","వివరణ *","विवरण *")}</label>
              <textarea
                rows={3}
                required
                maxLength={4000} id="issue-description" value={reportForm.description}
                onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                placeholder={tr('Describe the civic issue clearly...')}
                className="w-full px-3 py-2.5 rounded-xl border border-[color:var(--line)] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[color:var(--ink)] mb-1">{tr('Photo Evidence')}</label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="cursor-pointer px-4 py-2 rounded-xl border border-dashed border-[#70a189] bg-[var(--page)] text-xs font-bold text-[color:var(--ink)] flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[color:var(--accent)]" /> {tr('Upload Photo')}
                  <input
                    type="file"
                    accept={live ? 'image/jpeg,image/png,image/webp' : 'image/*'}
                    className="sr-only"
                    onChange={e=>selectPhoto(e,photo=>setReportForm(p=>({...p,beforePhoto:photo})))}
                  />
                </label>
                {reportForm.beforePhoto && (
                  <div className="relative">
                    <img src={reportForm.beforePhoto} alt="Preview" className="h-16 w-24 object-cover rounded-xl border border-[color:var(--line)]" />
                    <button
                      type="button"
                      aria-label={tr("Close","మూసివేయండి","बंद करें")} onClick={() => setReportForm((p) => ({ ...p, beforePhoto: '' }))}
                      className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#103d2b] text-white flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <LocationPicker value={reportForm.location} onChange={location=>setReportForm(p=>({...p,location}))}/>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button type="button" onClick={() => navigateVisitor('home')} className="px-4 py-2.5 rounded-xl border border-[color:var(--line)] text-xs font-bold text-[color:var(--muted)]">
                {tr('Cancel')}
              </button>
              {live && !live.ready && <p role="status">{tr('Reconnect to submit. Your draft stays on this page.','సమర్పించడానికి మళ్లీ కనెక్ట్ అవ్వండి.','भेजने के लिए दोबारा कनेक्ट करें।')}</p>}
              <button type="submit" disabled={preparing || saving || reportForm.location.locating || (live && !live.ready)} className="px-6 py-2.5 rounded-xl bg-[#196040] hover:bg-[#103d2b] text-white font-bold text-sm flex items-center gap-2 shadow">
                <Send className="w-4 h-4" /> {preparing ? tr('Preparing photo…') : t.submitReport}
              </button>
            </div>
          </form>
        )}

        {/* MAP */}
        {citizenTab === 'map' && (
          <IssueMap t={t}
            complaints={state.complaints}
            wards={state.wards}
            lang={lang}
            onSelectComplaint={(c) => setSelectedComplaintId(c.id)}
          />
        )}

        {/* MY COMPLAINTS */}
        {citizenTab === 'complaints' && (
          <div className="space-y-3">
            <h2 className="text-xl font-extrabold text-[color:var(--ink)]">{t.myComplaints} ({loadingReports ? '…' : state.complaints.length})</h2>
            {live?.ready && !state.complaints.length && <p>{tr('No reports on this browser yet.')} <button className="font-bold underline" onClick={()=>setCitizenTab('report')}>{t.reportBtn}</button></p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {state.complaints.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedComplaintId(c.id)}
                  className="bg-white rounded-2xl border border-[color:var(--line)] p-3.5 shadow-sm hover:border-[#70a189] flex gap-3.5 text-left transition"
                >
                  <Evidence live={live} key={c.beforePhoto} src={c.beforePhoto} alt={c.title} className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[color:var(--line)]" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold text-[color:var(--accent)]">{c.refNumber}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusPillClass(c.status)}`}>
                        {t.statuses[c.status] || c.status}
                      </span>
                    </div>
                    <p className="font-bold text-sm text-[color:var(--ink)] truncate mt-1">{c.title}</p>
                    <p className="text-xs text-[color:var(--muted)] truncate">{c.address || c.ward}</p>
                    <p className="text-[11px] text-[color:var(--muted)]/80 mt-1.5">Updated {timeAgo(c.updatedAt)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* PROFILE */}
        {citizenTab === 'profile' && (
          <div className="bg-white rounded-2xl border border-[color:var(--line)] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#103d2b] text-[#ffeed0] flex items-center justify-center font-extrabold text-xl">
                {live ? <Lock/> : 'VR'}
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-[color:var(--ink)]">{live ? tr('Guest reporting') : 'Varshitha R.'}</h3>
                <p className="text-xs text-[color:var(--muted)]">{live ? tr('No account needed') : 'Verified Citizen · Ward 12 - Main Road'}</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[var(--page)] border border-[color:var(--line)] text-xs text-[color:var(--muted)] space-y-1">
              <p className="font-bold text-[color:var(--ink)] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[color:var(--accent)]" /> {tr('Privacy Protection Active')}
              </p>
              <p>{live ? 'Keep your reference number to track the status anywhere. Private details, photos and resolution actions are available only in the browser used to report the issue. Clearing site data removes that access.' : 'Your phone number and email are never published on the public map or tracker.'}</p>
            </div>
          </div>
        )}
      </div>

    </main>
  );

  // ==========================================================================
  // 3. AUTHORITY OFFICER DASHBOARD
  // ==========================================================================
  const filteredQueue = useMemo(() => {
    return state.complaints.filter((c) => {
      const q = queueSearch.toLowerCase();
      const matchQ = !q || c.refNumber.toLowerCase().includes(q) || c.title.toLowerCase().includes(q) || c.ward.toLowerCase().includes(q);
      const matchCat = queueCat === 'All' || c.category === queueCat;
      const matchSt = queueStatus === 'All' || c.status === queueStatus;
      const matchWard = queueWard === 'All' || c.ward === queueWard;
      const matchOverdue = !queueOverdueOnly || isOverdue(c,today);
      return matchQ && matchCat && matchSt && matchWard && matchOverdue;
    });
  }, [state.complaints, queueSearch, queueCat, queueStatus, queueWard, queueOverdueOnly, today]);

  const renderAuthorityDashboard = () => (
    <div className="min-h-screen bg-[var(--page)] flex flex-col lg:flex-row">
      <aside className="lg:w-64 bg-[#103d2b] text-white p-4 shrink-0">
        <div className="hidden lg:flex items-center gap-2.5 pb-4 mb-3 border-b border-white/15">
          <ShieldCheck className="w-6 h-6 text-[#f1cc91]" />
          <div>
            <p className="font-extrabold leading-tight">{tr('Authority Desk')}</p>
            <p className="text-[11px] text-[#ffeed0]">{live?.email || 'Officer S. Rao'}</p>
          </div>
        </div>
        <div className="flex lg:flex-col gap-1.5 overflow-x-auto">
          {[
            { id: 'dashboard', label: tr('Dashboard'), icon: ClipboardList },
            { id: 'queue', label: tr('Complaint Queue'), icon: Filter },
            { id: 'map', label: tr('Map View'), icon: MapPin },
            { id: 'analytics', label: tr('Reports / Analytics'), icon: BarChart3 },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].filter(item=>!live || !['settings','users','departments'].includes(item.id)).map((item) => (
            <button
              key={item.id}
              aria-current={officerTab===item.id?"page":undefined} onClick={() => setOfficerTab(item.id)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition ${
                officerTab === item.id ? 'bg-[#196040] text-white' : 'text-white/85 hover:bg-[#196040]'
              }`}
            >
              <item.icon className="w-4 h-4" /> {item.label}
            </button>
          ))}
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 space-y-6 overflow-x-hidden">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: tr('Total'), value: stats.total, bg: 'bg-white' },
            { label: tr('Pending Review'), value: stats.pending, bg: 'bg-[var(--wash)]/60' },
            { label: tr('In Progress'), value: stats.inProgress, bg: 'bg-white' },
            { label: tr('Awaiting Verify'), value: stats.awaiting, bg: 'bg-[#dfad5d]/25' },
            { label: tr('Resolved'), value: stats.resolved, bg: 'bg-[var(--wash)]' },
            { label: tr('Overdue'), value: stats.overdue, bg: 'bg-[#103d2b] text-[#ffeed0]' }
          ].map((kpi, i) => (
            <div key={i} className={`rounded-2xl border border-[color:var(--line)] p-4 shadow-sm ${kpi.bg}`}>
              <p className={`text-[11px] font-bold ${kpi.bg.includes('#103d2b') ? 'text-[#ffeed0]/85' : 'text-[color:var(--muted)]'}`}>
                {kpi.label}
              </p>
              <p className={`text-2xl font-extrabold mt-1 ${kpi.bg.includes('#103d2b') ? 'text-[#f1cc91]' : 'text-[color:var(--ink)]'}`}>
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        {(officerTab === 'dashboard' || officerTab === 'queue') && (
          <div className="bg-white rounded-2xl border border-[color:var(--line)] shadow-sm overflow-hidden">
            <div className="p-4 border-b border-[color:var(--line)] flex flex-wrap items-center gap-2.5 bg-[var(--page)]">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[color:var(--muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  aria-label={tr('Search Ref #, Title, Ward...')} value={queueSearch}
                  onChange={(e) => setQueueSearch(e.target.value)}
                  placeholder={tr('Search Ref #, Title, Ward...')}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[color:var(--line)] text-xs bg-white"
                />
              </div>
              <select aria-label="Category" value={queueCat} onChange={(e) => setQueueCat(e.target.value)} className="px-2.5 py-2 rounded-xl border border-[color:var(--line)] text-xs bg-white">
                <option value="All">{tr('All Categories')}</option>
                {categoriesList.map((c) => <option key={c} value={c}>{t.categories[c] || c}</option>)}
              </select>
              <select aria-label="Ward" value={queueWard} onChange={(e) => setQueueWard(e.target.value)} className="px-2.5 py-2 rounded-xl border border-[color:var(--line)] text-xs bg-white">
                <option value="All">{tr('All Wards')}</option>
                {state.wards.map((w) => <option key={w.id} value={w.name}>{w.name}</option>)}
              </select>
              <select aria-label={tr('Status')} value={queueStatus} onChange={(e) => setQueueStatus(e.target.value)} className="px-2.5 py-2 rounded-xl border border-[color:var(--line)] text-xs bg-white">
                <option value="All">{tr('All Statuses')}</option>
                {Object.keys(t.statuses).map((s) => <option key={s} value={s}>{t.statuses[s] || s}</option>)}
              </select>
              <label className="flex items-center gap-1.5 text-xs font-bold text-[color:var(--ink)] cursor-pointer px-2">
                <input type="checkbox" checked={queueOverdueOnly} onChange={(e) => setQueueOverdueOnly(e.target.checked)} className="accent-[#196040]" />
                {tr('Overdue Only')}
              </label>
            </div>

            <div className="overflow-x-auto">
              <table className="queue w-full text-left text-xs">
                <thead className="bg-[var(--wash)] text-[color:var(--ink)] uppercase tracking-wider border-b border-[color:var(--line)]">
                  <tr>
                    <th className="px-4 py-3">{tr('Ref # & Issue')}</th>
                    <th className="px-4 py-3">{tr('Ward & Dept')}</th>
                    <th className="px-4 py-3">{tr('Priority')}</th>
                    <th className="px-4 py-3">{tr('Status')}</th>
                    <th className="px-4 py-3">{tr('Target')}</th>
                    <th className="px-4 py-3">{tr('Action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dce2d4]">
                  {!filteredQueue.length && <tr><td colSpan={6} className="p-6">{tr("No matching complaints","ఫిర్యాదులు లేవు","कोई शिकायत नहीं मिली")}</td></tr>}
                  {filteredQueue.map((c) => {
                    const over = isOverdue(c,today);
                    return (
                      <tr key={c.id} className="hover:bg-[var(--page)]">
                        <td className="px-4 py-3">
                          <span className="font-mono font-bold text-[color:var(--accent)]">{c.refNumber}</span>
                          <p className="font-bold text-[color:var(--ink)] text-sm">{c.title}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[color:var(--ink)]">{c.ward}</p>
                          <p className="text-[color:var(--muted)]">{c.department}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-bold px-2.5 py-0.5 rounded-full ${priorityPillClass(c.priority)}`}>
                            {c.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-bold px-2.5 py-0.5 rounded-full border ${statusPillClass(c.status)}`}>
                            {t.statuses[c.status] || c.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {c.targetDate ? (
                            <span className={over ? 'font-extrabold text-[#583900] bg-[#ffdf88] px-2 py-0.5 rounded' : 'text-[color:var(--muted)]'}>
                              {c.targetDate} {over ? '(Overdue)' : ''}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => {
                              setSelectedComplaintId(c.id);
                              setAssignDraft({
                                department: c.department || 'Roads',
                                team: c.assignedTeam || 'Road Crew Alpha',
                                priority: c.priority || 'High',
                                targetDate: c.targetDate || localDay(Date.now()+3*86400000),
                                note: ''
                              });
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#196040] hover:bg-[#103d2b] text-white font-bold transition"
                          >
                            {tr('Inspect & Act')}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {officerTab === 'map' && (
          <IssueMap t={t} complaints={state.complaints} wards={state.wards} onSelectComplaint={(c) => setSelectedComplaintId(c.id)} />
        )}

        {officerTab === 'analytics' && <StaffReports state={state} t={t} today={today} label={live?.label || t.demoBadge}/>}

        {officerTab === 'settings' && (
          <div className="bg-white rounded-2xl border border-[color:var(--line)] p-6 space-y-4">
            <h3 className="font-bold text-[color:var(--ink)]">Portal Settings & Demo Controls</h3>
            <div className="flex flex-wrap gap-3">
              <button onClick={handleResetDemo} className="px-4 py-2.5 rounded-xl bg-[#196040] text-white font-bold text-xs flex items-center gap-2">
                <RefreshCw className="w-4 h-4" /> Reset Demo Data
              </button>
              <button onClick={handleExportJSON} className="px-4 py-2.5 rounded-xl bg-[#103d2b] text-white font-bold text-xs flex items-center gap-2">
                <Download className="w-4 h-4" /> Export Complaints JSON
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );

  // ==========================================================================
  // 4. FIELD WORKER PORTAL
  // ==========================================================================
  const fieldQueue = useMemo(
    () => state.complaints.filter((c) => ['Assigned', 'In Progress', 'Evidence Submitted'].includes(c.status)),
    [state.complaints]
  );

  const renderFieldWorker = () => (
    <div className="min-h-screen bg-[var(--page)] p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        <div className="bg-[#103d2b] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <Wrench className="w-6 h-6 text-[#f1cc91]" /> {tr('Field Worker Job Queue')}
            </h1>
            <p className="text-xs text-[#ffeed0] mt-1">
              {tr('An officer reviews each repair before the resident confirms it.','నివాసి నిర్ధారించే ముందు అధికారి మరమ్మతును పరిశీలిస్తారు.','नागरिक की पुष्टि से पहले अधिकारी मरम्मत की जाँच करते हैं।')}
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#196040] text-white text-xs font-extrabold">
            {fieldQueue.length} {tr('Active tasks','పనులు','सक्रिय कार्य')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {!fieldQueue.length && <p>{tr("No assigned tasks","పనులు కేటాయించలేదు","कोई कार्य नहीं सौंपा गया")}</p>}
          {fieldQueue.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-[color:var(--line)] p-5 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-mono font-bold text-[color:var(--accent)]">{c.refNumber}</span>
                  <h3 className="font-bold text-[color:var(--ink)]">{c.title}</h3>
                  <p className="text-xs text-[color:var(--muted)]">{c.ward} · {c.assignedTeam}</p>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusPillClass(c.status)}`}>
                  {t.statuses[c.status] || c.status}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 text-xs bg-[var(--page)] p-2.5 rounded-xl">
                <span className={`font-bold px-2 py-0.5 rounded ${priorityPillClass(c.priority)}`}>{c.priority}</span>
              {live && <button className="text-sm font-bold underline" onClick={()=>setSelectedComplaintId(c.id)}>{tr('View details')}</button>}
                <span className="text-[color:var(--muted)] flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> SLA: {c.targetDate || 'ASAP'}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {c.status === 'Assigned' && (
                  <button onClick={() => handleFieldStartWork(c)} className="flex-1 py-2.5 rounded-xl bg-[#196040] text-white font-bold text-xs">
                    {tr('Start Field Work')}
                  </button>
                )}
                {(live ? c.status === 'In Progress' : c.status !== 'Evidence Submitted') && (
                  <button
                    onClick={() => {
                      setProofJobId(c.id);
                      setProofNote('');
                      setProofPhoto('');
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#196040] text-white font-bold text-xs"
                  >
                    {tr('Upload Resolution Proof')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ==========================================================================
  // 5. ADMIN PANEL
  // ==========================================================================
  const renderAdminPanel = () => (
    <div className="min-h-screen bg-[var(--page)] flex flex-col lg:flex-row">
      <aside className="lg:w-64 bg-[#103d2b] text-white p-4 shrink-0">
        <div className="hidden lg:flex items-center gap-2.5 pb-4 mb-3 border-b border-white/15">
          <Building2 className="w-6 h-6 text-[#f1cc91]" />
          <div>
            <p className="font-extrabold leading-tight">{tr('Admin Panel')}</p>
            <p className="text-[11px] text-[#ffeed0]">{tr('City Governance')}</p>
          </div>
        </div>
        <div className="flex lg:flex-col gap-1.5 overflow-x-auto">
          {[
            { id: 'overview', label: tr('Overview & Analytics'), icon: BarChart3 },
            { id: 'users', label: 'Users & Roles', icon: Users },
            { id: 'departments', label: 'Departments & Wards', icon: Building2 },
            { id: 'audit', label: tr('Audit Logs'), icon: Activity },
            { id: 'settings', label: 'System Settings', icon: Settings }
          ].filter(item=>!live || !['settings','users','departments'].includes(item.id)).map((item) => (
            <button
              key={item.id}
              aria-current={adminTab===item.id?"page":undefined} onClick={() => setAdminTab(item.id)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition ${
                adminTab === item.id ? 'bg-[#196040] text-white' : 'text-white/85 hover:bg-[#196040]'
              }`}
            >
              <item.icon className="w-4 h-4" /> {item.label}
            </button>
          ))}
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bg-white p-4 rounded-2xl border border-[color:var(--line)]">
            <p className="text-xs font-semibold text-[color:var(--muted)]">{live ? tr('Reporting citizens') : 'Total Users'}</p>
            <p className="text-2xl font-extrabold text-[color:var(--ink)] mt-1">{live ? new Set(state.complaints.map(c=>c.citizenId)).size : state.profiles.length}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[color:var(--line)]">
            <p className="text-xs font-semibold text-[color:var(--muted)]">{tr('Active Complaints')}</p>
            <p className="text-2xl font-extrabold text-[color:var(--accent)] mt-1">{stats.active}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[color:var(--line)]">
            <p className="text-xs font-semibold text-[color:var(--muted)]">{tr('Resolution Rate')}</p>
            <p className="text-2xl font-extrabold text-[color:var(--ink)] mt-1">
              {stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0}%
            </p>
          </div>
          <div className="bg-[var(--wash)] p-4 rounded-2xl border border-[#dfad5d]">
            <p className="text-xs font-bold text-[color:var(--ink)]">{tr('Overdue Rate')}</p>
            <p className="text-2xl font-extrabold text-[color:var(--ink)] mt-1">
              {stats.total ? Math.round((stats.overdue / stats.total) * 100) : 0}%
            </p>
          </div>
        </div>

        {adminTab === 'overview' && <StaffReports state={state} t={t} today={today} label={live?.label || t.demoBadge}/>}

        {adminTab === 'users' && (
          <div className="bg-white rounded-2xl border border-[color:var(--line)] p-5 space-y-3">
            <h3 className="font-bold text-[color:var(--ink)]">Users & Role-Based Access Control</h3>
            {state.profiles.map((u) => (
              <div key={u.id} className="p-3.5 rounded-xl bg-[var(--page)] border border-[color:var(--line)] flex flex-wrap justify-between items-center gap-2">
                <div>
                  <p className="font-bold text-sm text-[color:var(--ink)]">{u.name} <span className="text-xs font-normal text-[color:var(--muted)]">({u.role})</span></p>
                  <p className="text-xs text-[color:var(--muted)]">{u.ward} · {u.email}</p>
                </div>
                <button
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      profiles: prev.profiles.map((p) => (p.id === u.id ? { ...p, verified: !p.verified } : p)),
                      auditLogs: appendAudit(prev, 'ROLE_VERIFY_TOGGLE', 'Admin', `${u.name} verified=${!u.verified}`)
                    }))
                  }
                  className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                    u.verified ? 'bg-[#196040] text-white' : 'bg-[#196040] text-white'
                  }`}
                >
                  {u.verified ? 'Verified' : 'Verify Account'}
                </button>
              </div>
            ))}
          </div>
        )}

        {adminTab === 'departments' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-[color:var(--line)] p-5">
              <h3 className="font-bold text-[color:var(--ink)] mb-3">Add New Ward</h3>
              <div className="flex gap-2 max-w-md">
                <input
                  type="text"
                  value={newWardName}
                  onChange={(e) => setNewWardName(e.target.value)}
                  placeholder="e.g., Ward 22 - Jubilee Hills"
                  className="flex-1 px-3 py-2 rounded-xl border border-[color:var(--line)] text-sm"
                />
                <button
                  onClick={() => {
                    if (!newWardName.trim()) return;
                    const id = `W${20 + state.wards.length}`;
                    setState((prev) => ({
                      ...prev,
                      wards: [...prev.wards, { id, name: newWardName.trim(), zone: 'New', centerX: 50, centerY: 50 }],
                      auditLogs: appendAudit(prev, 'WARD_ADDED', 'Admin', newWardName.trim())
                    }));
                    setNewWardName('');
                    showToast('New ward added!');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#196040] text-white text-xs font-bold"
                >
                  Add Ward
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.departments.map((d) => (
                <div key={d.id} className="bg-white p-4 rounded-2xl border border-[color:var(--line)]">
                  <div className="flex justify-between">
                    <h4 className="font-bold text-[color:var(--ink)]">{d.name}</h4>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-[var(--wash)] text-[color:var(--ink)]">SLA {d.slaDays}d</span>
                  </div>
                  <p className="text-xs text-[color:var(--muted)] mt-1">Lead: {d.lead}</p>
                  <p className="text-xs text-[color:var(--muted)]">Teams: {d.teams.join(', ')}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {adminTab === 'audit' && (
          <div className="bg-white rounded-2xl border border-[color:var(--line)] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-[color:var(--ink)]">{tr('Immutable Audit Logs')}</h3>
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder={tr('Filter logs...')}
                className="px-3 py-1.5 rounded-xl border border-[color:var(--line)] text-xs"
              />
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {state.auditLogs
                .filter((l) => !auditSearch || `${l.action} ${l.details} ${l.actor}`.toLowerCase().includes(auditSearch.toLowerCase()))
                .map((log) => (
                  <div key={log.id} className="p-3 rounded-xl bg-[var(--page)] border border-[color:var(--line)] text-xs flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-[color:var(--accent)]">{log.action}</span>
                      <span className="ml-2 text-[color:var(--ink)] font-semibold">{log.details}</span>
                    </div>
                    <span className="text-[color:var(--muted)]">{log.actor} · {timeAgo(log.timestamp)}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {adminTab === 'settings' && (
          <div className="bg-white rounded-2xl border border-[color:var(--line)] p-6 space-y-4">
            <h3 className="font-bold text-[color:var(--ink)]">System Settings & Data Persistence</h3>
            <p className="text-xs text-[color:var(--muted)]">All data is persisted in <code className="bg-[var(--wash)] px-1.5 rounded text-[color:var(--ink)]">{STORAGE_KEY}</code> via an abstracted <code>dataAdapter</code> ready for Supabase PostgreSQL.</p>
            <div className="flex flex-wrap gap-3">
              <button onClick={handleResetDemo} className="px-5 py-2.5 rounded-xl bg-[#196040] text-white font-bold text-xs flex items-center gap-2">
                <RefreshCw className="w-4 h-4" /> Reset Demo Data
              </button>
              <button onClick={handleExportJSON} className="px-5 py-2.5 rounded-xl bg-[#103d2b] text-white font-bold text-xs flex items-center gap-2">
                <Download className="w-4 h-4" /> Export Complaints JSON
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );

  // ==========================================================================
  // RENDER ROOT + MODALS + DRAWERS
  // ==========================================================================
  return (
    <div className="portal antialiased text-[color:var(--ink)] bg-[var(--page)] min-h-screen" data-visitor={Boolean(visitor)}>
      {visitor ? <SidePanel t={t} current={citizenTab} navigate={navigateVisitor} login={live?.login} demoRole={activeRole} switchRole={setActiveRole}
        assist={()=>setShowAssistant(true)} notify={()=>setShowNotifDrawer(true)} unread={unreadCount} resident={activeRole==='citizen'}/> :
      <Header live={live} t={t} role={activeRole} unread={unreadCount}
        assist={()=>setShowAssistant(true)} notify={()=>setShowNotifDrawer(true)} navigate={live ? setCitizenTab : setActiveRole}/>}
      <div id="content" tabIndex={-1}>
      {saving && <div role="status" className="fixed inset-0 z-[90] grid place-items-center bg-black/40"><span className="bg-white p-5 rounded-xl">{tr('Saving complaint…')}</span></div>}

      {visitor && citizenTab==='profile' ? <PrivacyPage/> : <>
        {activeRole === 'public' && renderPublicLanding()}
        {activeRole === 'citizen' && renderCitizenPortal()}
      </>}
      {activeRole === 'authority' && renderAuthorityDashboard()}
      {activeRole === 'field' && renderFieldWorker()}
      {activeRole === 'admin' && renderAdminPanel()}

      </div>
      {/* COMPLAINT DETAIL & WORKFLOW MODAL */}
      {selectedComplaint && (
        <Overlay name={selectedComplaint.refNumber} close={()=>setSelectedComplaintId(null)} className="fixed inset-0 bg-[#103d2b]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[color:var(--line)] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-5 border-b border-[color:var(--line)] flex justify-between items-start gap-2 sticky top-0 bg-white z-10">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[color:var(--accent)]">{selectedComplaint.refNumber}</span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusPillClass(selectedComplaint.status)}`}>
                    {t.statuses[selectedComplaint.status] || selectedComplaint.status}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${priorityPillClass(selectedComplaint.priority)}`}>
                    {selectedComplaint.priority}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-[color:var(--ink)] mt-1">{selectedComplaint.title}</h3>
                <p className="text-xs text-[color:var(--muted)]">{selectedComplaint.ward} · {selectedComplaint.department}</p>
              </div>
              <button aria-label={tr("Close","మూసివేయండి","बंद करें")} onClick={() => setSelectedComplaintId(null)} className="p-1.5 rounded-lg hover:bg-[var(--page)]">
                <X className="w-5 h-5 text-[color:var(--muted)]" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <p className="text-sm text-[color:var(--ink)] leading-relaxed whitespace-pre-line">{selectedComplaint.description}</p>

              {activeRole!=='public' && selectedComplaint.address && <p className="whitespace-pre-line break-words text-sm"><strong>{tr('Location address and nearby places','చిరునామా మరియు సమీప ప్రదేశాలు','पता और आसपास के स्थान')}</strong><br/>{selectedComplaint.address}</p>}
              {activeRole!=='public' && <PrivateLocation key={selectedComplaint.id} point={selectedComplaint}/>}
              {/* Privacy-Scoped Reporter Info */}
              <div className="p-3 rounded-xl bg-[var(--page)] border border-[color:var(--line)] text-xs flex flex-wrap justify-between gap-2">
                <span><strong>Reporter:</strong> {selectedComplaint.reporterAlias}</span>
                {!live && (activeRole === 'authority' || activeRole === 'admin') ? (
                  <span className="text-[color:var(--accent)] font-bold">
                    Staff Only Contact: {selectedComplaint.citizenContact} · {selectedComplaint.citizenEmail}
                  </span>
                ) : (
                  <span className="text-[color:var(--muted)] flex items-center gap-1"><Lock className="w-3 h-3" /> Contact hidden publicly</span>
                )}
              </div>

              {/* Before / After Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase text-[color:var(--muted)] mb-1">{tr('Before Photo')}</p>
                  <Evidence live={live} key={selectedComplaint.beforePhoto} src={selectedComplaint.beforePhoto} alt="Before" className="w-full h-36 object-cover rounded-xl border border-[color:var(--line)]" />
                </div>
                {selectedComplaint.afterPhoto && (
                  <div>
                    <p className="text-[11px] font-bold uppercase text-[color:var(--accent)] mb-1">{tr('After-Work Evidence')}</p>
                    <Evidence live={live} key={selectedComplaint.afterPhoto} src={selectedComplaint.afterPhoto} alt="After" className="w-full h-36 object-cover rounded-xl border-2 border-[#70a189]" />
                  </div>
                )}
              </div>

              {selectedComplaint.workNote && (
                <div className="p-3 rounded-xl bg-[var(--wash)] border border-[#70a189]/30 text-xs text-[color:var(--ink)]">
                  <strong>Field Work Note:</strong> {selectedComplaint.workNote}
                </div>
              )}

              {/* Timeline */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[color:var(--muted)] mb-2">{tr('Chronological Status Timeline')}</h4>
                <div className="border-l-2 border-[#70a189]/40 pl-4 ml-1 space-y-2.5">
                  {selectedComplaint.timeline.map((step, i) => (
                    <div key={i} className="relative">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#196040] absolute -left-[21px] top-1 ring-4 ring-white" />
                      <p className="text-xs font-bold text-[color:var(--ink)]">
                        {t.statuses[step.status] || step.status} <span className="font-normal text-[color:var(--muted)]">· {step.actor} · {timeAgo(step.time)}</span>
                      </p>
                      <p className="text-xs text-[color:var(--muted)]">{step.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Officer Actions */}
              {activeRole === 'authority' && ['Pending', 'Reopened', 'Reviewed'].includes(selectedComplaint.status) && (
                <div className="p-4 rounded-xl bg-[var(--page)] border border-[color:var(--line)] space-y-3">
                  <p className="text-xs font-extrabold text-[color:var(--ink)]">{tr('Officer Assignment & Triage')}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <select aria-label={tr('Department')} value={assignDraft.department} onChange={(e) => setAssignDraft({ ...assignDraft, department: e.target.value })} className="px-2 py-2 rounded-lg border border-[color:var(--line)] bg-white">
                      {state.departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                    <input list="field-teams" value={assignDraft.team} onChange={(e) => setAssignDraft({ ...assignDraft, team: e.target.value })} className="px-2 py-2 rounded-lg border border-[color:var(--line)] bg-white" placeholder="Field Team" />
                    <datalist id="field-teams">{state.departments.flatMap(d=>d.teams).map(team=><option key={team} value={team}/>)}</datalist>
                    <select aria-label={tr('Priority')} value={assignDraft.priority} onChange={(e) => setAssignDraft({ ...assignDraft, priority: e.target.value })} className="px-2 py-2 rounded-lg border border-[color:var(--line)] bg-white">
                      {['Low', 'Medium', 'High', 'Critical'].map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <input type="date" aria-label="Target date" value={assignDraft.targetDate} onChange={(e) => setAssignDraft({ ...assignDraft, targetDate: e.target.value })} className="px-2 py-2 rounded-lg border border-[color:var(--line)] bg-white" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => handleOfficerAssign(selectedComplaint)} className="px-4 py-2 rounded-xl bg-[#196040] text-white text-xs font-bold">
                      {tr('Assign Team & SLA')}
                    </button>
                    <button onClick={() => handleOfficerRejectDuplicate(selectedComplaint)} className="px-4 py-2 rounded-xl bg-[#103d2b] text-[#ffeed0] text-xs font-bold">
                      {tr('Reject as Duplicate')}
                    </button>
                  </div>
                </div>
              )}

              {/* Officer Proof Review */}
              {activeRole === 'authority' && selectedComplaint.status === 'Evidence Submitted' && (
                <div className="p-4 rounded-xl bg-[var(--wash)] border border-[#dfad5d] space-y-2">
                  <p className="text-xs font-extrabold text-[color:var(--ink)]">Review Field Worker Resolution Evidence</p>
                  <input
                    type="text"
                    value={officerDecisionNote}
                    onChange={(e) => setOfficerDecisionNote(e.target.value)}
                    placeholder="Optional reason / feedback note..."
                    className="w-full px-3 py-2 rounded-lg border border-[color:var(--line)] bg-white text-xs"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => handleOfficerApproveProof(selectedComplaint, true)} className="px-4 py-2 rounded-xl bg-[#196040] text-white text-xs font-bold">
                      {tr('Approve & Notify Citizen')}
                    </button>
                    <button onClick={() => handleOfficerApproveProof(selectedComplaint, false)} className="px-4 py-2 rounded-xl bg-[#103d2b] text-[#ffeed0] text-xs font-bold">
                      {tr('Return for Rework')}
                    </button>
                  </div>
                </div>
              )}

              {/* Citizen Confirmation */}
              {(!live || activeRole === 'citizen') && selectedComplaint.status === 'Awaiting Confirmation' && (
                <div className="p-4 rounded-xl bg-[var(--wash)] border border-[#dfad5d] flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-bold text-[color:var(--ink)]">{tr('Satisfied with the repair proof?')}</p>
                  <div className="flex gap-2">
                    <button onClick={() => setReopenTargetId(selectedComplaint.id)} className="px-3.5 py-2 rounded-xl bg-white border border-[#103d2b] text-[color:var(--ink)] text-xs font-bold">
                      {tr('Request Reopening')}
                    </button>
                    <button onClick={() => handleCitizenConfirm(selectedComplaint)} className="px-4 py-2 rounded-xl bg-[#196040] text-white text-xs font-bold flex items-center gap-1">
                      <ThumbsUp className="w-3.5 h-3.5" /> {tr('Confirm Resolution')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Overlay>
      )}

      {/* FIELD WORKER PROOF UPLOAD MODAL */}
      {proofJobId && (
        <Overlay name={tr('Upload Resolution Proof')} close={closeProof} className="fixed inset-0 bg-[#103d2b]/60 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleFieldSubmitProof} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-lg text-[color:var(--ink)]">{tr('Upload Resolution Proof')}</h3>
            <p className="text-xs bg-[var(--wash)] text-[color:var(--ink)] p-2.5 rounded-xl font-semibold">
              An image alone is not automatic proof — officer review & citizen confirmation required.
            </p>
            <input
              aria-label={tr('Upload Resolution Proof')} type="file"
              accept={live ? 'image/jpeg,image/png,image/webp' : 'image/*'}
              onChange={e=>selectPhoto(e,setProofPhoto)}
              className="text-xs w-full"
            />
            <textarea
              rows={3}
              required
              maxLength={2000} value={proofNote}
              onChange={(e) => setProofNote(e.target.value)}
              aria-label={tr('Work note','పని వివరాలు','कार्य विवरण')} placeholder={tr('Describe the completed work','చేసిన పనిని వివరించండి','किए गए काम का विवरण दें')}
              className="w-full px-3 py-2 rounded-xl border border-[color:var(--line)] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setProofJobId(null)} className="px-4 py-2 rounded-xl border text-xs font-bold">{tr('Cancel')}</button>
              <button type="submit" disabled={preparing || saving} className="px-5 py-2 rounded-xl bg-[#196040] text-white text-xs font-bold">{preparing ? tr('Preparing photo…') : tr('Submit Proof')}</button>
            </div>
          </form>
        </Overlay>
      )}

      {/* REOPEN MODAL */}
      {reopenTargetId && (
        <Overlay name={tr('Request Reopening')} close={()=>setReopenTargetId(null)} className="fixed inset-0 bg-[#103d2b]/60 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCitizenReopen} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-lg text-[color:var(--ink)]">{tr('Request Reopening')}</h3>
            <textarea
              rows={3}
              required
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              aria-label={tr('Request Reopening')} placeholder={tr('Explain why the issue needs further attention...','సమస్యను మళ్లీ ఎందుకు పరిశీలించాలి?','समस्या फिर क्यों खोलनी है?')}
              className="w-full px-3 py-2 rounded-xl border border-[color:var(--line)] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReopenTargetId(null)} className="px-4 py-2 rounded-xl border text-xs font-bold">{tr('Cancel')}</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[#103d2b] text-[#ffeed0] text-xs font-bold">{tr('Reopen Issue')}</button>
            </div>
          </form>
        </Overlay>
      )}

      {/* NOTIFICATION DRAWER */}
      {showNotifDrawer && (
        <Overlay name={t.notifications} close={()=>setShowNotifDrawer(false)} className="fixed inset-0 bg-[#103d2b]/50 z-50 flex justify-end">
          <div className="bg-white w-full max-w-sm h-full shadow-2xl flex flex-col">
            <div className="p-4 border-b border-[color:var(--line)] flex items-center justify-between bg-[var(--page)]">
              <h3 className="font-extrabold text-[color:var(--ink)] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[color:var(--accent)]" /> {t.notifications}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    live ? setReadAt(Date.now()) : setState((prev) => ({ ...prev, notifications: prev.notifications.map((n) => ({ ...n, read: true })) }))
                  }
                  className="text-[11px] font-bold text-[color:var(--accent)] hover:underline"
                >
                  {tr('Mark all read')}
                </button>
                <button aria-label={tr("Close","మూసివేయండి","बंद करें")} onClick={() => setShowNotifDrawer(false)}><X className="w-5 h-5 text-[color:var(--muted)]" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {!state.notifications.length && <p>{tr("No notifications","నోటిఫికేషన్లు లేవు","कोई सूचना नहीं")}</p>}
              {state.notifications.map((n) => (
                <div key={n.id} className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${n.read ? 'bg-white border-[color:var(--line)]' : 'bg-[var(--wash)]/55 border-[#dfad5d]'}`}>
                  <div className="flex justify-between">
                    <span className="font-mono font-bold text-[color:var(--accent)]">{n.refNumber}</span>
                    <span className="text-[color:var(--muted)]">{timeAgo(n.timestamp)}</span>
                  </div>
                  <p className="font-bold text-[color:var(--ink)]">{t.statuses[n.title] || n.title}</p>
                  <p className="text-[color:var(--muted)]">{n.message}</p>
                  <button
                    onClick={() => {
                      const found = state.complaints.find((c) => c.refNumber === n.refNumber);
                      if (found) setSelectedComplaintId(found.id);
                      setShowNotifDrawer(false);
                    }}
                    className="mt-1 px-3 py-1 rounded-lg bg-[#103d2b] text-[#ffeed0] font-bold"
                  >
                    {n.type === 'confirm' ? 'Confirm Resolution' : tr('View Issue')}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Overlay>
      )}

      {/* FLOATING ASK CITYSEVA AI ASSISTANT */}
      {!visitor && <button title={tr("CitySeva assistant","సిటీ సేవ సహాయకుడు","सिटीसेवा सहायक")} aria-expanded={showAssistant}
        onClick={() => setShowAssistant((v) => !v)}
        className="chat-trigger" data-resident={activeRole==='citizen'}>
        <MessageSquare size={23}/><span>{tr('Ask CitySeva','సిటీ సేవను అడగండి','सिटीसेवा से पूछें')}</span>
      </button>}

      {showAssistant && (
        <div onKeyDown={e=>{if(e.key==="Escape") setShowAssistant(false)}} className="fixed bottom-5 sm:bottom-20 right-5 w-80 max-w-[90vw] bg-white rounded-2xl border border-[color:var(--line)] shadow-2xl z-50 overflow-hidden flex flex-col max-h-[420px]">
          <div className="bg-[#103d2b] text-white px-4 py-3 flex items-center justify-between">
            <span className="font-bold text-xs flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#f1cc91]" /> CitySeva AI Assistant
            </span>
            <button aria-label={tr("Close","మూసివేయండి","बंद करें")} onClick={() => setShowAssistant(false)}><X className="w-4 h-4 text-white/80" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs bg-[var(--page)]">
            {assistantMessages.map((m, i) => (
              <div
                key={i}
                className={`p-2.5 rounded-xl max-w-[85%] ${
                  m.role === 'user' ? 'bg-[#196040] text-white ml-auto' : 'bg-[var(--wash)] text-[color:var(--ink)]'
                }`}
              >
                {m.text}
              </div>
            ))}
            {assistantBusy && <p className="text-[11px] text-[color:var(--muted)]">Thinking...</p>}
          </div>
          <form onSubmit={handleSendAssistant} className="p-2 border-t border-[color:var(--line)] flex gap-1.5 bg-white">
            <input
              type="text"
              value={assistantInput}
              onChange={(e) => setAssistantInput(e.target.value)}
              placeholder="Ask about SLAs, wards, stats..."
              className="flex-1 px-2.5 py-1.5 rounded-lg border border-[color:var(--line)] text-xs outline-none"
            />
            <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#196040] text-white font-bold text-xs">
              {tr('Send')}
            </button>
          </form>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div role="status" className="fixed bottom-20 sm:bottom-6 left-5 z-50 bg-[#103d2b] text-[#ffeed0] border border-[#dfad5d] px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#f1cc91]" /> {toast}
        </div>
      )}
    </div>
  );
}
