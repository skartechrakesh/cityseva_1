import React, { useState, useEffect, useMemo } from 'react';
import {
  MapPin,
  ShieldCheck,
  Camera,
  Bell,
  Search,
  Filter,
  Plus,
  Minus,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  Wrench,
  Navigation,
  ClipboardList,
  Activity,
  Lock,
  Upload,
  Send,
  Home,
  Compass,
  User,
  Settings,
  Building2,
  Users,
  BarChart3,
  Globe,
  X,
  ArrowRight,
  ThumbsUp,
  Calendar,
  Download,
  RefreshCw,
  MessageSquare,
  Flame,
  FileText,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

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
  const bg1 = isAfter ? '#283F24' : type === 'garbage' ? '#5c4b1c' : type === 'light' ? '#1f2d21' : type === 'water' ? '#1e423d' : '#3a4a37';
  const bg2 = isAfter ? '#467235' : '#1A2617';
  const accent = isAfter ? '#FFF78D' : '#FFBF00';

  const illustration = isAfter
    ? `<rect x="40" y="96" width="400" height="72" rx="10" fill="#2f3f2d" stroke="#7FA65E" stroke-width="2"/>
       <line x1="65" y1="132" x2="415" y2="132" stroke="#FFF78D" stroke-width="4" stroke-dasharray="24 16"/>
       <circle cx="408" cy="58" r="24" fill="#FFBF00"/>
       <path d="M398 58 l7 7 l14 -14" stroke="#283F24" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    : type === 'pothole'
    ? `<ellipse cx="240" cy="136" rx="95" ry="34" fill="#182216" stroke="#7FA65E" stroke-width="4"/>
       <ellipse cx="240" cy="142" rx="64" ry="18" fill="#0e140d"/>
       <path d="M180 120 l20 12 M270 112 l18 14" stroke="#FFBF00" stroke-width="3" stroke-linecap="round"/>`
    : type === 'garbage'
    ? `<rect x="175" y="95" width="130" height="68" rx="8" fill="#3a4a37" stroke="#FFBF00" stroke-width="2"/>
       <circle cx="205" cy="92" r="20" fill="#d9c37a"/>
       <circle cx="245" cy="84" r="24" fill="#FFF78D"/>
       <circle cx="282" cy="94" r="18" fill="#C99700"/>`
    : type === 'light'
    ? `<rect x="234" y="52" width="12" height="118" fill="#7FA65E"/>
       <path d="M240 58 L296 58 L296 70 L240 70 Z" fill="#DCE4D7"/>
       <circle cx="288" cy="76" r="10" fill="#FFBF00" opacity="0.45"/>`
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
const buildInitialSeedState = () => {
  const now = Date.now();
  const day = 1000 * 60 * 60 * 24;
  const hour = 1000 * 60 * 60;

  return {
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

const isOverdue = (c) => {
  if (!c.targetDate || c.status === 'Verified & Closed' || c.status === 'Rejected as Duplicate') return false;
  return c.targetDate < new Date().toISOString().slice(0, 10);
};

const statusPillClass = (status) => {
  switch (status) {
    case 'Pending':
      return 'bg-[#FFF78D] text-[#283F24] border-[#FFBF00]';
    case 'Reviewed':
    case 'Assigned':
      return 'bg-[#E9F2E5] text-[#283F24] border-[#467235]/40';
    case 'In Progress':
    case 'Evidence Submitted':
      return 'bg-[#FFBF00]/25 text-[#283F24] border-[#FFBF00]';
    case 'Awaiting Confirmation':
      return 'bg-[#FFBF00] text-[#283F24] border-[#283F24]/20';
    case 'Verified & Closed':
      return 'bg-[#467235] text-white border-[#283F24]';
    case 'Reopened':
    case 'Rejected as Duplicate':
      return 'bg-[#283F24] text-[#FFF78D] border-[#283F24]';
    default:
      return 'bg-white text-[#283F24] border-[#DCE4D7]';
  }
};

const priorityPillClass = (priority) => {
  if (priority === 'Critical' || priority === 'High') return 'bg-[#FFBF00] text-[#283F24]';
  if (priority === 'Medium') return 'bg-[#FFF78D] text-[#283F24]';
  return 'bg-[#E9F2E5] text-[#467235]';
};

// ============================================================================
// INTERACTIVE CITY MAP COMPONENT (SVG, CLUSTERING, HOTSPOTS, PIN DROP)
// ============================================================================
function CitySevaMap({
  complaints,
  wards,
  categoriesList,
  lang,
  onSelectComplaint,
  initialCategory = 'ALL',
  pickMode = false,
  pickedLocation = null,
  onPickLocation = null
}) {
  const t = I18N[lang];
  const [zoom, setZoom] = useState(1);
  const [selectedCats, setSelectedCats] = useState(
    initialCategory === 'ALL' ? categoriesList : [initialCategory]
  );
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showHotspots, setShowHotspots] = useState(false);
  const [pin, setActivePin] = useState(null);
  const activePin = pin && complaints.find(c=>c.id===pin.id);



  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      const catOk = selectedCats.includes(c.category);
      const stOk =
        statusFilter === 'ALL' ||
        (statusFilter === 'Pending' && c.status === 'Pending') ||
        (statusFilter === 'In Progress' && ['Reviewed', 'Assigned', 'In Progress', 'Evidence Submitted'].includes(c.status)) ||
        (statusFilter === 'Awaiting Confirmation' && c.status === 'Awaiting Confirmation') ||
        (statusFilter === 'Resolved' && c.status === 'Verified & Closed');
      return catOk && stOk;
    });
  }, [complaints, selectedCats, statusFilter]);

  // Cluster by ward when zoomed out (< 1.1)
  const wardClusters = useMemo(() => {
    if (zoom >= 1.1 || pickMode) return [];
    return wards
      .map((w) => {
        const items = filtered.filter((c) => c.ward === w.name);
        return { ...w, items, count: items.length };
      })
      .filter((w) => w.count > 0);
  }, [filtered, wards, zoom, pickMode]);

  const handleSvgClick = (e) => {
    if (!pickMode || !onPickLocation) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lng = Math.max(8, Math.min(92, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const lat = Math.max(10, Math.min(90, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
    onPickLocation({ lat, lng });
  };

  return (
    <div className="bg-white rounded-2xl border border-[#DCE4D7] shadow-sm overflow-hidden">
      {/* Header Toolbar */}
      <div className="p-4 border-b border-[#DCE4D7] flex flex-wrap items-center justify-between gap-3 bg-[#F7F9F5]">
        <div>
          <h3 className="font-bold text-[#283F24] flex items-center gap-2 text-sm sm:text-base">
            <MapPin className="w-4 h-4 text-[#467235]" />
            {pickMode ? 'Tap Map to Drop Approximate Public Pin' : 'Interactive CitySeva Ward Map'}
          </h3>
          <p className="text-xs text-[#52634D] flex items-center gap-1 mt-0.5">
            <Lock className="w-3 h-3 text-[#467235]" />
            Approximate snapped locations only. Zero personal citizen contact info published.
          </p>
        </div>

        {!pickMode && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHotspots((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
                showHotspots
                  ? 'bg-[#FFBF00] text-[#283F24] border-[#283F24]/20'
                  : 'bg-white text-[#283F24] border-[#DCE4D7] hover:bg-[#FFF78D]/40'
              }`}
            >
              <Flame className="w-3.5 h-3.5" /> Hotspot Layer
            </button>
            {['ALL', 'Pending', 'In Progress', 'Awaiting Confirmation', 'Resolved'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                  statusFilter === st
                    ? 'bg-[#283F24] text-[#FFF78D]'
                    : 'bg-white border border-[#DCE4D7] text-[#52634D] hover:bg-[#E9F2E5]'
                }`}
              >
                {st === 'ALL' ? 'All' : st === 'Awaiting Confirmation' ? 'Confirm' : st}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4">
        {!pickMode && (
          <div className="p-4 border-b lg:border-b-0 lg:border-r border-[#DCE4D7] bg-white space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#52634D]">Filter Categories</p>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
              {categoriesList.map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-2 text-xs font-semibold text-[#1A2617] cursor-pointer hover:bg-[#F7F9F5] p-1.5 rounded-lg"
                >
                  <input
                    type="checkbox"
                    checked={selectedCats.includes(cat)}
                    onChange={() =>
                      setSelectedCats((prev) =>
                        prev.includes(cat) ? prev.filter((x) => x !== cat) : [...prev, cat]
                      )
                    }
                    className="rounded accent-[#467235] w-3.5 h-3.5"
                  />
                  <span>{t.categories[cat] || cat}</span>
                </label>
              ))}
            </div>
            <div className="pt-2 border-t border-[#DCE4D7] text-xs text-[#52634D] space-y-1">
              <p>Showing <strong className="text-[#283F24]">{filtered.length}</strong> issues</p>
              <p className="text-[11px]">
                {zoom < 1.1 ? 'Clustered by Ward — zoom in (+) to inspect individual pins.' : 'Individual Pin View active.'}
              </p>
            </div>
          </div>
        )}

        <div className={`${pickMode ? 'lg:col-span-4' : 'lg:col-span-3'} relative h-[360px] sm:h-[430px] bg-[#E9F2E5] overflow-hidden select-none`}>
          <div
            onClick={handleSvgClick}
            className={`w-full h-full relative transition-transform duration-200 origin-center ${pickMode ? 'cursor-crosshair' : ''}`}
            style={{ transform: `scale(${zoom})` }}
          >
            {/* Stylized Civic Ward Map SVG */}
            <svg viewBox="0 0 800 460" className="w-full h-full object-cover">
              <rect width="800" height="460" fill="#ECF2E8" />
              {/* Parks / Greenbelts */}
              <rect x="45" y="42" width="170" height="118" rx="20" fill="#D5E6CE" />
              <rect x="520" y="295" width="215" height="125" rx="24" fill="#D5E6CE" />
              {/* River / Tank Bund Contour */}
              <path d="M 0 365 Q 240 315 440 375 T 800 330 L 800 415 Q 580 455 390 420 T 0 425 Z" fill="#C7DFD9" />
              {/* Ward Boundaries */}
              <path d="M 285 0 L 285 460 M 530 0 L 530 460 M 0 215 L 800 215" stroke="#467235" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.3" />
              {/* Arterial Roads */}
              <line x1="0" y1="225" x2="800" y2="225" stroke="#FFFFFF" strokeWidth="16" />
              <line x1="0" y1="225" x2="800" y2="225" stroke="#C7D4C0" strokeWidth="1.5" strokeDasharray="12 10" />
              <line x1="400" y1="0" x2="400" y2="460" stroke="#FFFFFF" strokeWidth="16" />
              <line x1="400" y1="0" x2="400" y2="460" stroke="#C7D4C0" strokeWidth="1.5" strokeDasharray="12 10" />
              <line x1="180" y1="0" x2="210" y2="460" stroke="#FFFFFF" strokeWidth="9" />
              <line x1="600" y1="0" x2="575" y2="460" stroke="#FFFFFF" strokeWidth="9" />
              {/* Ward Labels */}
              {wards.map((w) => (
                <text
                  key={w.id}
                  x={w.centerX * 8}
                  y={w.centerY * 4.6 - 24}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill="#283F24"
                  opacity="0.55"
                >
                  {w.name.split(' - ')[0]} · {w.name.split(' - ')[1] || ''}
                </text>
              ))}
            </svg>

            {/* Hotspot Density Overlay */}
            {showHotspots &&
              wards.map((w) => {
                const openCount = filtered.filter((c) => c.ward === w.name && c.status !== 'Verified & Closed').length;
                if (openCount === 0) return null;
                const size = 60 + openCount * 28;
                return (
                  <div
                    key={`hs-${w.id}`}
                    style={{
                      left: `${w.centerX}%`,
                      top: `${w.centerY}%`,
                      width: size,
                      height: size
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
                    title={`${w.name}: ${openCount} open issues`}
                  >
                    <div
                      className="w-full h-full rounded-full"
                      style={{
                        background:
                          openCount >= 2
                            ? 'radial-gradient(circle, rgba(255,191,0,0.65) 0%, rgba(255,191,0,0.2) 55%, rgba(255,247,141,0) 75%)'
                            : 'radial-gradient(circle, rgba(70,114,53,0.45) 0%, rgba(70,114,53,0) 72%)'
                      }}
                    />
                  </div>
                );
              })}

            {/* Clustered Ward Bubbles (zoom < 1.1) */}
            {!pickMode &&
              zoom < 1.1 &&
              wardClusters.map((cluster) => (
                <button
                  key={`cl-${cluster.id}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (cluster.count === 1) {
                      setActivePin(cluster.items[0]);
                    } else {
                      setZoom(1.25);
                    }
                  }}
                  style={{ left: `${cluster.centerX}%`, top: `${cluster.centerY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#283F24] text-[#FFF78D] border-4 border-[#FFBF00] shadow-lg flex flex-col items-center justify-center hover:scale-110 transition z-10"
                >
                  <span className="text-sm font-extrabold leading-none">{cluster.count}</span>
                  <span className="text-[9px] font-bold opacity-80">{cluster.id}</span>
                </button>
              ))}

            {/* Individual Pins (zoom >= 1.1) */}
            {!pickMode &&
              zoom >= 1.1 &&
              filtered.map((c) => {
                const isResolved = c.status === 'Verified & Closed';
                const isUrgent = c.priority === 'Critical' || c.priority === 'High';
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePin(c);
                    }}
                    style={{ left: `${c.lng}%`, top: `${c.lat}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-full transition hover:scale-125 ${
                      activePin?.id === c.id ? 'scale-125 z-20' : 'z-10'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full border-2 border-white shadow-md flex items-center justify-center ${
                        isResolved ? 'bg-[#467235] text-white' : isUrgent ? 'bg-[#FFBF00] text-[#283F24]' : 'bg-[#283F24] text-[#FFF78D]'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                    </div>
                  </button>
                );
              })}

            {/* Dropped Pin in Report Mode */}
            {pickMode && pickedLocation && (
              <div
                style={{ left: `${pickedLocation.lng}%`, top: `${pickedLocation.lat}%` }}
                className="absolute -translate-x-1/2 -translate-y-full pointer-events-none z-20"
              >
                <div className="w-9 h-9 rounded-full bg-[#FFBF00] text-[#283F24] border-2 border-[#283F24] shadow-xl flex items-center justify-center animate-bounce">
                  <MapPin className="w-5 h-5" />
                </div>
              </div>
            )}
          </div>

          {/* Zoom Controls */}
          <div className="absolute bottom-4 right-4 flex flex-col gap-1.5 z-20">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.25).toFixed(2)))}
              className="w-8 h-8 rounded-lg bg-white border border-[#DCE4D7] text-[#283F24] shadow flex items-center justify-center hover:bg-[#FFF78D]"
              title="Zoom In"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
              className="w-8 h-8 rounded-lg bg-white border border-[#DCE4D7] text-[#283F24] shadow flex items-center justify-center hover:bg-[#FFF78D]"
              title="Zoom Out"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setActivePin(null);
              }}
              className="w-8 h-8 rounded-lg bg-white border border-[#DCE4D7] text-[#283F24] shadow flex items-center justify-center hover:bg-[#FFF78D]"
              title="Reset Map"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Selected Pin Safe Summary Card */}
          {!pickMode && activePin && (
            <div className="absolute top-4 right-4 w-72 bg-white rounded-2xl border border-[#DCE4D7] shadow-xl p-3.5 z-30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold text-[#467235]">{activePin.refNumber}</span>
                <button onClick={() => setActivePin(null)} className="text-[#52634D] hover:text-[#283F24]">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {activePin.beforePhoto?.startsWith('data:image/') && <img
                src={activePin.beforePhoto}
                alt={activePin.title}
                className="w-full h-24 object-cover rounded-xl mb-2 border border-[#DCE4D7]"
              />}
              <h4 className="font-bold text-sm text-[#283F24] leading-snug">{activePin.title}</h4>
              <p className="text-[11px] text-[#52634D] mt-0.5">{activePin.ward}{activePin.createdAt && ' · '+timeAgo(activePin.createdAt)}</p>
              <div className="flex items-center justify-between mt-2.5">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusPillClass(activePin.status)}`}>
                  {t.statuses[activePin.status] || activePin.status}
                </span>
                <button
                  onClick={() => onSelectComplaint(activePin)}
                  className="text-xs font-bold text-[#467235] hover:underline flex items-center gap-0.5"
                >
                  View Details <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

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
    const ward = config.wards.find(w=>w.name === row.ward);
    return {...row,lat:ward?.centerY,lng:ward?.centerX,description:'Public ward summary',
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
    const {wards, departments, routingRules} = buildInitialSeedState();
    return {wards,departments,routingRules};
  });
  const [readAt,setReadAt] = useState(0);
  const [saving,setSaving] = useState(false);
  const state = useMemo(()=>live ? liveState(localState,live,readAt) : localState,[localState,live,readAt]);
  const [activeRole, setActiveRole] = useState(live?.role || 'public');
  const [lang, setLang] = useState('en');

  // Navigation tabs
  const [citizenTab, setCitizenTab] = useState(live?.tab || 'home'); // home | report | map | complaints | profile
  const [officerTab, setOfficerTab] = useState('dashboard'); // dashboard | queue | map | assignments | analytics | settings
  const [adminTab, setAdminTab] = useState('overview'); // overview | users | departments | audit | settings
  const [mapPresetCategory, setMapPresetCategory] = useState('ALL');

  // Modals & Drawers
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [showGpsDialog, setShowGpsDialog] = useState(false);
  const [toast, setToast] = useState(null);

  // Public Tracker
  const [trackRefInput, setTrackRefInput] = useState('');
  const [trackedId, setTrackedId] = useState(null);
  const trackResult = trackedId && (state.complaints.find(c=>c.id === trackedId) || 'NOT_FOUND');

  // Citizen Report Form
  const [reportForm, setReportForm] = useState({
    category: 'Roads',
    title: '',
    description: '',
    ward: state.wards[2]?.name || 'Ward 12 - Main Road',
    beforePhoto: '',
    lat: 48,
    lng: 50
  });
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPreview, setAiPreview] = useState(null);

  // Officer Filters & Modals
  const [queueSearch, setQueueSearch] = useState('');
  const [queueCat, setQueueCat] = useState('All');
  const [queueStatus, setQueueStatus] = useState('All');
  const [queueWard, setQueueWard] = useState('All');
  const [queueOverdueOnly, setQueueOverdueOnly] = useState(false);
  const [assignDraft, setAssignDraft] = useState(() => ({ department: 'Roads', team: 'Road Crew Alpha', priority: 'High', targetDate: new Date(Date.now()+3*86400000).toISOString().slice(0,10), note: '' }));
  const [officerDecisionNote, setOfficerDecisionNote] = useState('');

  // Field Worker Proof Modal
  const [proofJobId, setProofJobId] = useState(null);
  const [proofNote, setProofNote] = useState('');
  const [proofPhoto, setProofPhoto] = useState('');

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

  // Derived KPI stats
  const stats = useMemo(() => {
    const list = state.complaints;
    return {
      total: list.length,
      pending: list.filter((c) => c.status === 'Pending' || c.status === 'Reopened').length,
      inProgress: list.filter((c) => ['Reviewed', 'Assigned', 'In Progress', 'Evidence Submitted'].includes(c.status)).length,
      awaiting: list.filter((c) => c.status === 'Awaiting Confirmation').length,
      resolved: list.filter((c) => c.status === 'Verified & Closed').length,
      overdue: list.filter(isOverdue).length
    };
  }, [state.complaints]);

  const unreadCount = useMemo(() => state.notifications.filter((n) => !n.read).length, [state.notifications]);

  // Analytics Datasets
  const trendData = live ? Array.from({length:6},(_,i)=>{
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth()-5+i);
    const sameMonth = time => new Date(time).toISOString().slice(0,7) === date.toISOString().slice(0,7);
    return {month:date.toLocaleString('en',{month:'short'}),
      reported:state.complaints.filter(c=>c.createdAt && sameMonth(c.createdAt)).length,
      resolved:state.complaints.filter(c=>c.status==='Verified & Closed' && c.updatedAt && sameMonth(c.updatedAt)).length};
  }) : [
    { month: 'Jan', reported: 34, resolved: 29 },
    { month: 'Feb', reported: 41, resolved: 38 },
    { month: 'Mar', reported: 39, resolved: 36 },
    { month: 'Apr', reported: 52, resolved: 45 },
    { month: 'May', reported: 48, resolved: 44 },
    { month: 'Jun', reported: 56 + stats.total - 12, resolved: 50 + stats.resolved - 2 }
  ];

  const categoryChartData = useMemo(() => {
    const palette = ['#283F24', '#467235', '#FFBF00', '#7FA65E', '#C99700', '#52634D'];
    return categoriesList
      .map((cat, idx) => ({
        name: cat,
        value: state.complaints.filter((c) => c.category === cat).length,
        color: palette[idx % palette.length]
      }))
      .filter((x) => x.value > 0);
  }, [state.complaints, categoriesList]);

  const wardHotspotData = useMemo(() => {
    return state.wards.map((w) => ({
      name: w.id,
      fullName: w.name,
      open: state.complaints.filter((c) => c.ward === w.name && c.status !== 'Verified & Closed').length,
      closed: state.complaints.filter((c) => c.ward === w.name && c.status === 'Verified & Closed').length
    }));
  }, [state.wards, state.complaints]);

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
    const nextNum = 1036 + state.complaints.length;
    const refNumber = live ? live.reference() : `CS-2026-${nextNum}`;
    const rule = state.routingRules.find((r) => r.category === reportForm.category) || state.routingRules[0];
    const newId = live ? refNumber : `cmp-${Date.now()}`;
    const newItem = {
      id: newId,
      refNumber,
      title: reportForm.title.trim() || `${reportForm.category} Issue in ${reportForm.ward.split(' - ')[0]}`,
      description: reportForm.description.trim(),
      category: reportForm.category,
      ward: reportForm.ward,
      status: 'Pending',
      priority: aiPreview?.priority || 'Medium',
      priorityScore: aiPreview?.priority === 'Critical' ? 92 : aiPreview?.priority === 'High' ? 80 : 60,
      department: aiPreview?.department || rule.department,
      assignedTeam: '',
      targetDate: '',
      lat: reportForm.lat,
      lng: reportForm.lng,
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
        { status: 'Pending', note: 'Submitted by citizen with approximate public pin.', actor: 'Citizen', time: Date.now() }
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
      ward: state.wards[2]?.name || 'Ward 12 - Main Road',
      beforePhoto: '',
      lat: 48,
      lng: 50
    });
    setAiPreview(null);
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
  // PERSISTENT TOP UTILITY BAR
  // ==========================================================================
  const TopUtilityBar = () => (
    <header className="sticky top-0 z-40 bg-[#283F24] text-white border-b border-[#467235]/60 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
        {/* Wordmark */}
        <button
          onClick={() => live ? live.home() : setActiveRole('public')}
          className="flex items-center gap-2 text-left"
        >
          <div className="w-8 h-8 rounded-xl bg-[#FFBF00] text-[#283F24] flex items-center justify-center shadow-sm">
            <MapPin className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div className="leading-tight">
            <span className="font-extrabold text-base tracking-tight text-white">
              City<span className="text-[#FFBF00]">Seva</span>
            </span>
            <p className="hidden sm:block text-[10px] text-[#FFF78D]/90 font-medium">
              Report · Track · Resolve
            </p>
          </div>
        </button>

        {live ? <nav className="flex items-center gap-3 text-sm font-bold">
          {live.email ? <span>{t.roles[live.role]} · {live.email}</span> :
            activeRole === 'public' ?
              <button onClick={()=>live.openResident('complaints')}>{t.myComplaints}</button> :
              <button onClick={live.home}>← {t.roles.public}</button>}
          <button className="rounded-lg bg-[#FFBF00] px-4 py-2 text-[#283F24]" onClick={live.email ? live.logout : live.login}>
            {live.email ? 'Sign out' : 'Staff sign in'}
          </button>
        </nav> : (
        <nav className="flex flex-wrap items-center gap-1 bg-[#1A2617]/50 p-1 rounded-xl border border-[#467235]/50">
          {['public', 'citizen', 'authority', 'field', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setActiveRole(r)}
              className={`px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition ${
                activeRole === r
                  ? 'bg-[#FFBF00] text-[#283F24] shadow-sm'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              {t.roles[r]}
            </button>
          ))}
        </nav>)}

        {/* Language Toggle & Notification Bell */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#1A2617]/50 rounded-lg p-0.5 border border-[#467235]/50">
            <Globe className="w-3.5 h-3.5 text-[#FFF78D] ml-1.5 mr-0.5" />
            {[
              { id: 'en', label: 'EN' },
              { id: 'te', label: 'తె' },
              { id: 'hi', label: 'हि' }
            ].map((l) => (
              <button
                key={l.id}
                onClick={() => setLang(l.id)}
                className={`px-2 py-0.5 rounded text-[11px] font-bold transition ${
                  lang === l.id ? 'bg-[#FFF78D] text-[#283F24]' : 'text-white/75 hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowNotifDrawer(true)}
            className="relative p-2 rounded-xl bg-[#467235] hover:bg-[#467235]/80 text-white transition"
            title={t.notifications}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FFBF00] text-[#283F24] text-[10px] font-extrabold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );

  // ==========================================================================
  // 1. PUBLIC LANDING PAGE
  // ==========================================================================
  const renderPublicLanding = () => (
    <div className="min-h-screen bg-[#F7F9F5] text-[#1A2617]">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#283F24] via-[#34542C] to-[#467235] text-white py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF78D] text-[#283F24] text-[11px] font-bold shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5" /> {live?.label || t.demoBadge}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight text-white">
            {t.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#E9F2E5] max-w-2xl leading-relaxed">
              {t.heroSub}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => {
                  if (live) return live.openResident('report');
                  setActiveRole('citizen');
                  setCitizenTab('report');
                }}
                className="px-6 py-3 rounded-2xl bg-[#FFBF00] hover:bg-[#FFF78D] text-[#283F24] font-extrabold text-sm shadow-lg flex items-center gap-2 transition"
              >
                {t.reportBtn} <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#tracker"
                className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm transition"
              >
                {t.trackBtn}
              </a>
              <a
                href="#public-map"
                className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-sm transition"
              >
                {t.exploreBtn}
              </a>
            </div>
          </div>

          {/* Live Stats Strip */}
          <div className="lg:col-span-5 bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FFF78D]">Live Civic Pulse</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFBF00] text-[#283F24]">
                {live ? 'Public ward summaries' : 'Demo + Live Local Data'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: t.totalIssues, value: stats.total, color: 'text-[#283F24]' },
                { label: t.resolved, value: stats.resolved, color: 'text-[#467235]' },
                { label: t.inProgress, value: stats.inProgress, color: 'text-[#B38600]' },
                { label: t.pending, value: stats.pending, color: 'text-[#283F24]' }
              ].map((s, i) => (
                <div key={i} className="bg-white rounded-xl p-4 text-[#1A2617]">
                  <p className="text-xs font-semibold text-[#52634D]">{s.label}</p>
                  <p className={`text-3xl font-extrabold mt-1 ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5-Step Process Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-7 relative z-10">
        <div className="bg-white rounded-2xl border border-[#DCE4D7] shadow-md p-5 grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
          {t.processSteps.map((step, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-xl bg-[#E9F2E5] text-[#283F24] font-extrabold flex items-center justify-center mb-1.5 border border-[#467235]/20">
                {idx + 1}
              </div>
              <p className="font-bold text-sm text-[#283F24]">{step}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8">
        <h2 className="text-xl font-extrabold text-[#283F24] mb-4">Explore Issue Categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categoriesList.map((cat) => {
            const count = state.complaints.filter((c) => c.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => {
                  setMapPresetCategory(cat);
                  document.getElementById('public-map')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-white hover:bg-[#FFF78D]/35 border border-[#DCE4D7] rounded-2xl p-4 text-left shadow-sm transition"
              >
                <p className="font-bold text-sm text-[#283F24]">{t.categories[cat] || cat}</p>
                <p className="text-xs text-[#467235] font-semibold mt-1">{count} reports →</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Public Complaint Tracker */}
      <section id="tracker" className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="bg-white rounded-2xl border border-[#DCE4D7] p-6 shadow-sm">
          <h2 className="text-xl font-extrabold text-[#283F24]">{t.trackBtn}</h2>
          <p className="text-xs text-[#52634D] mt-1">
            {live ? 'Enter the reference from your complaint. Only the category, ward and status are public.' : <>Enter a reference number like <code className="bg-[#FFF78D] px-1.5 py-0.5 rounded text-[#283F24] font-bold">CS-2026-1024</code> or <code className="bg-[#FFF78D] px-1.5 py-0.5 rounded text-[#283F24] font-bold">CS-2026-1028</code>. Zero personal info is exposed publicly.</>}
          </p>
          <div className="flex gap-2 mt-4 max-w-xl">
            <input
              type="text"
              value={trackRefInput}
              onChange={(e) => setTrackRefInput(e.target.value)}
              placeholder={live ? 'CS-…' : 'CS-2026-1024'}
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#DCE4D7] text-sm outline-none focus:ring-2 focus:ring-[#467235]"
            />
            <button
              onClick={() => {
                const found = state.complaints.find(
                  (c) => c.refNumber.toLowerCase() === trackRefInput.trim().toLowerCase()
                );
                setTrackedId(found?.id || 'NOT_FOUND');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#467235] hover:bg-[#283F24] text-white font-bold text-sm transition"
            >
              Search
            </button>
          </div>
          {trackResult === 'NOT_FOUND' && (
            <p className="mt-3 text-sm text-[#283F24] bg-[#FFF78D] inline-block px-3 py-1 rounded-lg font-semibold">
              No complaint found with that reference number.
            </p>
          )}
          {trackResult && trackResult !== 'NOT_FOUND' && (
            <div className="mt-4 p-4 rounded-xl bg-[#F7F9F5] border border-[#DCE4D7] flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-mono font-bold text-[#467235]">{trackResult.refNumber}</span>
                <p className="font-bold text-[#283F24]">{trackResult.title}</p>
                <p className="text-xs text-[#52634D]">{trackResult.ward} · {trackResult.reporterAlias}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${statusPillClass(trackResult.status)}`}>
                  {t.statuses[trackResult.status] || trackResult.status}
                </span>
                <button
                  onClick={() => live ? live.openResident('complaints') : setSelectedComplaintId(trackResult.id)}
                  className="text-xs font-bold text-[#467235] hover:underline"
                >
                  {live ? 'My reports on this browser' : 'Timeline →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Embedded Interactive Map */}
      <section id="public-map" className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <CitySevaMap
          complaints={state.complaints}
          wards={state.wards}
          categoriesList={categoriesList}
          lang={lang}
          key={mapPresetCategory} initialCategory={mapPresetCategory}
          onSelectComplaint={(c) => {
            if (!live) return setSelectedComplaintId(c.id);
            setTrackRefInput(c.refNumber);
            setTrackedId(c.id);
            document.getElementById('tracker')?.scrollIntoView({behavior:'smooth'});
          }}
        />
      </section>

      {/* AI Features Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-[#FFF78D]/50 border border-[#FFBF00] rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h2 className="text-2xl font-extrabold text-[#283F24] flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-[#467235]" /> AI-Powered Civic Triage
            </h2>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#283F24] text-[#FFF78D]">
              Human-in-the-loop: Officers make final decisions
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Smart Classification', desc: 'Suggests issue category from photo & description via Gemini AI.' },
              { title: 'Duplicate Detection', desc: 'Matches ward, category & keywords against open complaints.' },
              { title: 'Priority Scoring', desc: 'Transparent urgency ranking with clear safety reasoning.' },
              { title: 'Hotspot Analysis', desc: 'Identifies recurring ward clusters via thermal density overlay.' }
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-xl p-4 border border-[#DCE4D7]">
                <h3 className="font-bold text-[#283F24] text-sm">{item.title}</h3>
                <p className="text-xs text-[#52634D] mt-1 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#283F24] text-white/90 py-8 px-4 sm:px-6 mt-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
          <div>
            <p className="font-extrabold text-white text-sm">CitySeva Civic Ecosystem</p>
            <p className="text-[#FFF78D] mt-0.5">{t.tagline}</p>
          </div>
          <p className="text-white/75">{live?.label || t.demoBadge}</p>
        </div>
      </footer>
    </div>
  );

  // ==========================================================================
  // 2. CITIZEN PORTAL (MOBILE-FIRST WITH BOTTOM NAV)
  // ==========================================================================
  const renderCitizenPortal = () => (
    <div className="min-h-screen bg-[#F7F9F5] pb-24 sm:pb-10">
      <div className="max-w-4xl mx-auto px-4 pt-6 space-y-6">
        {live && <p className="text-sm text-[#52634D]">No sign-in needed. Save your reference number to track progress anywhere. Use this browser to view photos or confirm repairs.</p>}
        {/* Desktop sub-nav */}
        <div className="hidden sm:flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-[#DCE4D7] w-fit shadow-sm">
          {[
            { id: 'home', label: t.home, icon: Home },
            { id: 'report', label: t.report, icon: Camera },
            { id: 'map', label: t.map, icon: Compass },
            { id: 'complaints', label: t.myIssues, icon: FileText },
            { id: 'profile', label: live ? 'Privacy' : t.profile, icon: User }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCitizenTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                citizenTab === tab.id ? 'bg-[#467235] text-white' : 'text-[#52634D] hover:bg-[#E9F2E5]'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" /> {tab.label}
            </button>
          ))}
        </div>

        {/* HOME */}
        {citizenTab === 'home' && (
          <div className="space-y-5">
            <div className="bg-gradient-to-r from-[#283F24] to-[#467235] text-white rounded-2xl p-6 shadow-md">
              <h1 className="text-2xl font-extrabold">{live ? 'Your reports on this browser' : t.helloCitizen}</h1>
              <p className="text-sm text-[#FFF78D] mt-0.5">{t.citizenSub}</p>
              <button
                onClick={() => setCitizenTab('report')}
                className="mt-5 w-full py-3.5 px-5 rounded-xl bg-[#FFBF00] hover:bg-[#FFF78D] text-[#283F24] font-extrabold text-sm flex items-center justify-center gap-2 shadow transition"
              >
                <Camera className="w-5 h-5" /> {t.reportBtn}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <button onClick={() => setCitizenTab('map')} className="bg-white p-5 rounded-2xl border border-[#DCE4D7] text-left shadow-sm hover:border-[#467235]">
                <Compass className="w-6 h-6 text-[#467235] mb-2" />
                <p className="font-bold text-sm text-[#283F24]">{t.exploreMap}</p>
                <p className="text-xs text-[#52634D]">{state.complaints.length} active pins</p>
              </button>
              <button onClick={() => setCitizenTab('complaints')} className="bg-white p-5 rounded-2xl border border-[#DCE4D7] text-left shadow-sm hover:border-[#467235]">
                <FileText className="w-6 h-6 text-[#467235] mb-2" />
                <p className="font-bold text-sm text-[#283F24]">{t.myComplaints}</p>
                <p className="text-xs text-[#52634D]">Track timelines</p>
              </button>
              <button onClick={() => setShowNotifDrawer(true)} className="bg-white p-5 rounded-2xl border border-[#DCE4D7] text-left shadow-sm hover:border-[#467235]">
                <Bell className="w-6 h-6 text-[#FFBF00] mb-2" />
                <p className="font-bold text-sm text-[#283F24]">{t.notifications}</p>
                <p className="text-xs text-[#52634D]">{unreadCount} unread</p>
              </button>
              <button onClick={() => setCitizenTab('profile')} className="bg-white p-5 rounded-2xl border border-[#DCE4D7] text-left shadow-sm hover:border-[#467235]">
                <User className="w-6 h-6 text-[#283F24] mb-2" />
                <p className="font-bold text-sm text-[#283F24]">{live ? 'Privacy' : t.profile}</p>
                <p className="text-xs text-[#52634D]">Privacy settings</p>
              </button>
            </div>

            {stats.awaiting > 0 && (
              <div className="bg-[#FFF78D] border border-[#FFBF00] rounded-2xl p-4 space-y-2">
                <p className="text-xs font-extrabold text-[#283F24] uppercase tracking-wider">
                  Action Needed · Confirm Resolution ({stats.awaiting})
                </p>
                {state.complaints
                  .filter((c) => c.status === 'Awaiting Confirmation')
                  .map((c) => (
                    <div key={c.id} className="bg-white p-3 rounded-xl flex items-center justify-between gap-2 border border-[#DCE4D7]">
                      <div>
                        <span className="text-[11px] font-mono font-bold text-[#467235]">{c.refNumber}</span>
                        <p className="font-bold text-xs text-[#283F24]">{c.title}</p>
                      </div>
                      <button
                        onClick={() => setSelectedComplaintId(c.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#467235] text-white text-xs font-bold shrink-0"
                      >
                        Review Proof
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* REPORT FORM */}
        {citizenTab === 'report' && (
          <form onSubmit={handleSubmitReport} className="bg-white rounded-2xl border border-[#DCE4D7] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE4D7] pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#283F24]">{t.reportBtn}</h2>
                <p className="text-xs text-[#52634D]">Attach photo & drop an approximate public map pin.</p>
              </div>
              <button
                type="button"
                onClick={handleRunAI}
                disabled={aiLoading}
                className="px-4 py-2 rounded-xl bg-[#FFBF00] hover:bg-[#FFF78D] text-[#283F24] text-xs font-extrabold flex items-center gap-1.5 shadow-sm disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" /> {aiLoading ? 'Analyzing...' : t.analyzeAI}
              </button>
            </div>

            {aiPreview && (
              <div className="p-4 rounded-xl bg-[#FFF78D]/70 border border-[#FFBF00] space-y-2 text-[#283F24]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> AI Suggestion Only — Authorized Officer Decides
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setReportForm((p) => ({ ...p, category: aiPreview.category }));
                      showToast('AI category suggestion applied!');
                    }}
                    className="px-3 py-1 rounded-lg bg-[#283F24] text-[#FFF78D] text-xs font-bold"
                  >
                    {t.applyAI}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="bg-white p-2 rounded-lg border border-[#DCE4D7]">
                    <span className="text-[#52634D] block">Category</span>
                    <strong>{aiPreview.category}</strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-[#DCE4D7]">
                    <span className="text-[#52634D] block">Priority</span>
                    <strong>{aiPreview.priority}</strong>
                  </div>
                  <div className="bg-white p-2 rounded-lg border border-[#DCE4D7]">
                    <span className="text-[#52634D] block">Department</span>
                    <strong>{aiPreview.department}</strong>
                  </div>
                </div>
                <p className="text-xs"><strong>Reason:</strong> {aiPreview.priorityReason}</p>
                {aiPreview.duplicates?.length > 0 && (
                  <p className="text-xs bg-white/90 border border-[#FFBF00] p-2 rounded-lg font-semibold">
                    Possible Duplicate(s): {aiPreview.duplicates.map((d) => `${d.refNumber} (${d.title})`).join(', ')}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#283F24] mb-1">Category</label>
                <select
                  value={reportForm.category}
                  onChange={(e) => setReportForm({ ...reportForm, category: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DCE4D7] text-sm"
                >
                  {categoriesList.map((c) => (
                    <option key={c} value={c}>{t.categories[c] || c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#283F24] mb-1">Ward / Locality</label>
                <select
                  value={reportForm.ward}
                  onChange={(e) => setReportForm({ ...reportForm, ward: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#DCE4D7] text-sm"
                >
                  {state.wards.map((w) => (
                    <option key={w.id} value={w.name}>{w.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#283F24] mb-1">Issue Title</label>
              <input
                type="text"
                maxLength={160} value={reportForm.title}
                onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
                placeholder="e.g., Deep pothole near Main Road bus stop"
                className="w-full px-3 py-2.5 rounded-xl border border-[#DCE4D7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#283F24] mb-1">Description *</label>
              <textarea
                rows={3}
                required
                maxLength={4000} value={reportForm.description}
                onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                placeholder="Describe the civic issue clearly..."
                className="w-full px-3 py-2.5 rounded-xl border border-[#DCE4D7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#283F24] mb-1">Photo Evidence</label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="cursor-pointer px-4 py-2 rounded-xl border border-dashed border-[#467235] bg-[#F7F9F5] text-xs font-bold text-[#283F24] flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#467235]" /> Upload Photo
                  <input
                    type="file"
                    accept={live ? 'image/jpeg,image/png,image/webp' : 'image/*'}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => setReportForm((p) => ({ ...p, beforePhoto: ev.target.result }));
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {reportForm.beforePhoto && (
                  <div className="relative">
                    <img src={reportForm.beforePhoto} alt="Preview" className="h-16 w-24 object-cover rounded-xl border border-[#DCE4D7]" />
                    <button
                      type="button"
                      onClick={() => setReportForm((p) => ({ ...p, beforePhoto: '' }))}
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#283F24] text-white flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#283F24]">Approximate Location Pin</label>
                <button
                  type="button"
                  onClick={() => setShowGpsDialog(true)}
                  className="text-xs font-bold text-[#467235] hover:underline flex items-center gap-1"
                >
                  <Navigation className="w-3.5 h-3.5" /> Use GPS Location
                </button>
              </div>
              <CitySevaMap
                complaints={[]}
                wards={state.wards}
                categoriesList={categoriesList}
                lang={lang}
                pickMode
                pickedLocation={{ lat: reportForm.lat, lng: reportForm.lng }}
                onPickLocation={(loc) => setReportForm((p) => ({ ...p, lat: loc.lat, lng: loc.lng }))}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCitizenTab('home')} className="px-4 py-2.5 rounded-xl border border-[#DCE4D7] text-xs font-bold text-[#52634D]">
                Cancel
              </button>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#467235] hover:bg-[#283F24] text-white font-bold text-sm flex items-center gap-2 shadow">
                <Send className="w-4 h-4" /> {t.submitReport}
              </button>
            </div>
          </form>
        )}

        {/* MAP */}
        {citizenTab === 'map' && (
          <CitySevaMap
            complaints={state.complaints}
            wards={state.wards}
            categoriesList={categoriesList}
            lang={lang}
            onSelectComplaint={(c) => setSelectedComplaintId(c.id)}
          />
        )}

        {/* MY COMPLAINTS */}
        {citizenTab === 'complaints' && (
          <div className="space-y-3">
            <h2 className="text-xl font-extrabold text-[#283F24]">{t.myComplaints} ({state.complaints.length})</h2>
            {live && !state.complaints.length && <p>No reports on this browser yet. <button className="font-bold underline" onClick={()=>setCitizenTab('report')}>{t.reportBtn}</button></p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {state.complaints.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedComplaintId(c.id)}
                  className="bg-white rounded-2xl border border-[#DCE4D7] p-3.5 shadow-sm hover:border-[#467235] flex gap-3.5 text-left transition"
                >
                  <Evidence live={live} key={c.beforePhoto} src={c.beforePhoto} alt={c.title} className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#DCE4D7]" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono font-bold text-[#467235]">{c.refNumber}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusPillClass(c.status)}`}>
                        {t.statuses[c.status] || c.status}
                      </span>
                    </div>
                    <p className="font-bold text-sm text-[#283F24] truncate mt-1">{c.title}</p>
                    <p className="text-xs text-[#52634D] truncate">{c.ward}</p>
                    <p className="text-[11px] text-[#52634D]/80 mt-1.5">Updated {timeAgo(c.updatedAt)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* PROFILE */}
        {citizenTab === 'profile' && (
          <div className="bg-white rounded-2xl border border-[#DCE4D7] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#283F24] text-[#FFF78D] flex items-center justify-center font-extrabold text-xl">
                {live ? <Lock/> : 'VR'}
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-[#283F24]">{live ? 'Guest reporting' : 'Varshitha R.'}</h3>
                <p className="text-xs text-[#52634D]">{live ? 'No account needed' : 'Verified Citizen · Ward 12 - Main Road'}</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#F7F9F5] border border-[#DCE4D7] text-xs text-[#52634D] space-y-1">
              <p className="font-bold text-[#283F24] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#467235]" /> Privacy Protection Active
              </p>
              <p>{live ? 'Keep your reference number to track the status anywhere. Private details, photos and resolution actions are available only in the browser used to report the issue. Clearing site data removes that access.' : 'Your phone number and email are never published on the public map or tracker.'}</p>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#DCE4D7] px-2 py-2 flex justify-around z-30">
        {[
          { id: 'home', label: t.home, icon: Home },
          { id: 'report', label: t.report, icon: Camera },
          { id: 'map', label: t.map, icon: Compass },
          { id: 'complaints', label: t.myIssues, icon: FileText },
          { id: 'profile', label: live ? 'Privacy' : t.profile, icon: User }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setCitizenTab(item.id)}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold px-2 ${
              citizenTab === item.id ? 'text-[#467235]' : 'text-[#52634D]'
            }`}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </button>
        ))}
      </nav>
    </div>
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
      const matchOverdue = !queueOverdueOnly || isOverdue(c);
      return matchQ && matchCat && matchSt && matchWard && matchOverdue;
    });
  }, [state.complaints, queueSearch, queueCat, queueStatus, queueWard, queueOverdueOnly]);

  const renderAnalyticsCharts = () => (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-extrabold text-[#283F24]">Analytics & Civic Insights</h2>
        <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#FFF78D] text-[#283F24] border border-[#FFBF00]">
          {live?.label || t.demoBadge}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-[#DCE4D7] shadow-sm">
          <h3 className="font-bold text-sm text-[#283F24] mb-3">Issue Trends Over Time (Reported vs. Resolved)</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCE4D7" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#52634D' }} />
                <YAxis tick={{ fontSize: 12, fill: '#52634D' }} />
                <Tooltip />
                <Area type="monotone" dataKey="reported" stroke="#283F24" fill="#FFF78D" fillOpacity={0.7} name="Reported" />
                <Area type="monotone" dataKey="resolved" stroke="#467235" fill="#467235" fillOpacity={0.25} name="Resolved" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#DCE4D7] shadow-sm flex flex-col justify-between">
          <h3 className="font-bold text-sm text-[#283F24] mb-2">Top Issue Categories</h3>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryChartData} dataKey="value" nameKey="name" innerRadius={42} outerRadius={68} paddingAngle={3}>
                  {categoryChartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-xs text-[#52634D] border-t border-[#DCE4D7] pt-2">
            Avg Resolution Time: <strong className="text-[#283F24]">2.8 days</strong>
          </p>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-[#DCE4D7] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="font-bold text-sm text-[#283F24]">Ward Hotspot Ranking (Open vs Closed)</h3>
          <span className="text-[11px] text-[#52634D]">Compare departments/wards only when underlying pilot data is reliable.</span>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={wardHotspotData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DCE4D7" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#283F24' }} />
              <YAxis tick={{ fontSize: 12, fill: '#52634D' }} />
              <Tooltip />
              <Bar dataKey="open" fill="#FFBF00" name="Open Issues" radius={[6, 6, 0, 0]} />
              <Bar dataKey="closed" fill="#467235" name="Resolved" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderAuthorityDashboard = () => (
    <div className="min-h-screen bg-[#F7F9F5] flex flex-col lg:flex-row">
      <aside className="lg:w-64 bg-[#283F24] text-white p-4 shrink-0">
        <div className="hidden lg:flex items-center gap-2.5 pb-4 mb-3 border-b border-white/15">
          <ShieldCheck className="w-6 h-6 text-[#FFBF00]" />
          <div>
            <p className="font-extrabold leading-tight">Authority Desk</p>
            <p className="text-[11px] text-[#FFF78D]">{live?.email || 'Officer S. Rao'}</p>
          </div>
        </div>
        <div className="flex lg:flex-col gap-1.5 overflow-x-auto">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: ClipboardList },
            { id: 'queue', label: 'Complaint Queue', icon: Filter },
            { id: 'map', label: 'Map View', icon: MapPin },
            { id: 'analytics', label: 'Reports / Analytics', icon: BarChart3 },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].filter(item=>!live || !['settings','users','departments'].includes(item.id)).map((item) => (
            <button
              key={item.id}
              onClick={() => setOfficerTab(item.id)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition ${
                officerTab === item.id ? 'bg-[#FFBF00] text-[#283F24]' : 'text-white/85 hover:bg-[#467235]'
              }`}
            >
              <item.icon className="w-4 h-4" /> {item.label}
            </button>
          ))}
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 space-y-6 overflow-x-hidden">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total', value: stats.total, bg: 'bg-white' },
            { label: 'Pending Review', value: stats.pending, bg: 'bg-[#FFF78D]/60' },
            { label: 'In Progress', value: stats.inProgress, bg: 'bg-white' },
            { label: 'Awaiting Verify', value: stats.awaiting, bg: 'bg-[#FFBF00]/25' },
            { label: 'Resolved', value: stats.resolved, bg: 'bg-[#E9F2E5]' },
            { label: 'Overdue', value: stats.overdue, bg: 'bg-[#283F24] text-[#FFF78D]' }
          ].map((kpi, i) => (
            <div key={i} className={`rounded-2xl border border-[#DCE4D7] p-4 shadow-sm ${kpi.bg}`}>
              <p className={`text-[11px] font-bold ${kpi.bg.includes('#283F24') ? 'text-[#FFF78D]/85' : 'text-[#52634D]'}`}>
                {kpi.label}
              </p>
              <p className={`text-2xl font-extrabold mt-1 ${kpi.bg.includes('#283F24') ? 'text-[#FFBF00]' : 'text-[#283F24]'}`}>
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        {(officerTab === 'dashboard' || officerTab === 'queue') && (
          <div className="bg-white rounded-2xl border border-[#DCE4D7] shadow-sm overflow-hidden">
            <div className="p-4 border-b border-[#DCE4D7] flex flex-wrap items-center gap-2.5 bg-[#F7F9F5]">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[#52634D] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={queueSearch}
                  onChange={(e) => setQueueSearch(e.target.value)}
                  placeholder="Search Ref #, Title, Ward..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DCE4D7] text-xs bg-white"
                />
              </div>
              <select value={queueCat} onChange={(e) => setQueueCat(e.target.value)} className="px-2.5 py-2 rounded-xl border border-[#DCE4D7] text-xs bg-white">
                <option value="All">All Categories</option>
                {categoriesList.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={queueWard} onChange={(e) => setQueueWard(e.target.value)} className="px-2.5 py-2 rounded-xl border border-[#DCE4D7] text-xs bg-white">
                <option value="All">All Wards</option>
                {state.wards.map((w) => <option key={w.id} value={w.name}>{w.name}</option>)}
              </select>
              <select value={queueStatus} onChange={(e) => setQueueStatus(e.target.value)} className="px-2.5 py-2 rounded-xl border border-[#DCE4D7] text-xs bg-white">
                <option value="All">All Statuses</option>
                {Object.keys(t.statuses).map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#283F24] cursor-pointer px-2">
                <input type="checkbox" checked={queueOverdueOnly} onChange={(e) => setQueueOverdueOnly(e.target.checked)} className="accent-[#467235]" />
                Overdue Only
              </label>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#E9F2E5] text-[#283F24] uppercase tracking-wider border-b border-[#DCE4D7]">
                  <tr>
                    <th className="px-4 py-3">Ref # & Issue</th>
                    <th className="px-4 py-3">Ward & Dept</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Target</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE4D7]">
                  {filteredQueue.map((c) => {
                    const over = isOverdue(c);
                    return (
                      <tr key={c.id} className="hover:bg-[#F7F9F5]">
                        <td className="px-4 py-3">
                          <span className="font-mono font-bold text-[#467235]">{c.refNumber}</span>
                          <p className="font-bold text-[#283F24] text-sm">{c.title}</p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#1A2617]">{c.ward}</p>
                          <p className="text-[#52634D]">{c.department}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-bold px-2.5 py-0.5 rounded-full ${priorityPillClass(c.priority)}`}>
                            {c.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`font-bold px-2.5 py-0.5 rounded-full border ${statusPillClass(c.status)}`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {c.targetDate ? (
                            <span className={over ? 'font-extrabold text-[#283F24] bg-[#FFBF00] px-2 py-0.5 rounded' : 'text-[#52634D]'}>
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
                                targetDate: c.targetDate || new Date(Date.now()+3*86400000).toISOString().slice(0,10),
                                note: ''
                              });
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#467235] hover:bg-[#283F24] text-white font-bold transition"
                          >
                            Inspect & Act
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
          <CitySevaMap complaints={state.complaints} wards={state.wards} categoriesList={categoriesList} lang={lang} onSelectComplaint={(c) => setSelectedComplaintId(c.id)} />
        )}

        {officerTab === 'analytics' && renderAnalyticsCharts()}

        {officerTab === 'settings' && (
          <div className="bg-white rounded-2xl border border-[#DCE4D7] p-6 space-y-4">
            <h3 className="font-bold text-[#283F24]">Portal Settings & Demo Controls</h3>
            <div className="flex flex-wrap gap-3">
              <button onClick={handleResetDemo} className="px-4 py-2.5 rounded-xl bg-[#FFBF00] text-[#283F24] font-bold text-xs flex items-center gap-2">
                <RefreshCw className="w-4 h-4" /> Reset Demo Data
              </button>
              <button onClick={handleExportJSON} className="px-4 py-2.5 rounded-xl bg-[#283F24] text-white font-bold text-xs flex items-center gap-2">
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
    <div className="min-h-screen bg-[#F7F9F5] p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        <div className="bg-[#283F24] text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <Wrench className="w-6 h-6 text-[#FFBF00]" /> Field Worker Job Queue
            </h1>
            <p className="text-xs text-[#FFF78D] mt-1">
              An image alone is not automatic proof — officer review & citizen confirmation are required.
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#FFBF00] text-[#283F24] text-xs font-extrabold">
            {fieldQueue.length} Active Tasks
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fieldQueue.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-[#DCE4D7] p-5 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-mono font-bold text-[#467235]">{c.refNumber}</span>
                  <h3 className="font-bold text-[#283F24]">{c.title}</h3>
                  <p className="text-xs text-[#52634D]">{c.ward} · {c.assignedTeam}</p>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusPillClass(c.status)}`}>
                  {c.status}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 text-xs bg-[#F7F9F5] p-2.5 rounded-xl">
                <span className={`font-bold px-2 py-0.5 rounded ${priorityPillClass(c.priority)}`}>{c.priority}</span>
              {live && <button className="text-sm font-bold underline" onClick={()=>setSelectedComplaintId(c.id)}>View details</button>}
                <span className="text-[#52634D] flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> SLA: {c.targetDate || 'ASAP'}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {c.status === 'Assigned' && (
                  <button onClick={() => handleFieldStartWork(c)} className="flex-1 py-2.5 rounded-xl bg-[#FFBF00] text-[#283F24] font-bold text-xs">
                    Start Field Work
                  </button>
                )}
                {(live ? c.status === 'In Progress' : c.status !== 'Evidence Submitted') && (
                  <button
                    onClick={() => {
                      setProofJobId(c.id);
                      setProofNote('');
                      setProofPhoto('');
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#467235] text-white font-bold text-xs"
                  >
                    Upload Resolution Proof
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
    <div className="min-h-screen bg-[#F7F9F5] flex flex-col lg:flex-row">
      <aside className="lg:w-64 bg-[#283F24] text-white p-4 shrink-0">
        <div className="hidden lg:flex items-center gap-2.5 pb-4 mb-3 border-b border-white/15">
          <Building2 className="w-6 h-6 text-[#FFBF00]" />
          <div>
            <p className="font-extrabold leading-tight">Admin Panel</p>
            <p className="text-[11px] text-[#FFF78D]">City Governance</p>
          </div>
        </div>
        <div className="flex lg:flex-col gap-1.5 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview & Analytics', icon: BarChart3 },
            { id: 'users', label: 'Users & Roles', icon: Users },
            { id: 'departments', label: 'Departments & Wards', icon: Building2 },
            { id: 'audit', label: 'Audit Logs', icon: Activity },
            { id: 'settings', label: 'System Settings', icon: Settings }
          ].filter(item=>!live || !['settings','users','departments'].includes(item.id)).map((item) => (
            <button
              key={item.id}
              onClick={() => setAdminTab(item.id)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition ${
                adminTab === item.id ? 'bg-[#FFBF00] text-[#283F24]' : 'text-white/85 hover:bg-[#467235]'
              }`}
            >
              <item.icon className="w-4 h-4" /> {item.label}
            </button>
          ))}
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bg-white p-4 rounded-2xl border border-[#DCE4D7]">
            <p className="text-xs font-semibold text-[#52634D]">{live ? 'Reporting citizens' : 'Total Users'}</p>
            <p className="text-2xl font-extrabold text-[#283F24] mt-1">{live ? new Set(state.complaints.map(c=>c.citizenId)).size : state.profiles.length}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#DCE4D7]">
            <p className="text-xs font-semibold text-[#52634D]">Active Complaints</p>
            <p className="text-2xl font-extrabold text-[#467235] mt-1">{stats.total - stats.resolved}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#DCE4D7]">
            <p className="text-xs font-semibold text-[#52634D]">Resolution Rate</p>
            <p className="text-2xl font-extrabold text-[#283F24] mt-1">
              {stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0}%
            </p>
          </div>
          <div className="bg-[#FFF78D] p-4 rounded-2xl border border-[#FFBF00]">
            <p className="text-xs font-bold text-[#283F24]">Overdue Rate</p>
            <p className="text-2xl font-extrabold text-[#283F24] mt-1">
              {stats.total ? Math.round((stats.overdue / stats.total) * 100) : 0}%
            </p>
          </div>
        </div>

        {adminTab === 'overview' && renderAnalyticsCharts()}

        {adminTab === 'users' && (
          <div className="bg-white rounded-2xl border border-[#DCE4D7] p-5 space-y-3">
            <h3 className="font-bold text-[#283F24]">Users & Role-Based Access Control</h3>
            {state.profiles.map((u) => (
              <div key={u.id} className="p-3.5 rounded-xl bg-[#F7F9F5] border border-[#DCE4D7] flex flex-wrap justify-between items-center gap-2">
                <div>
                  <p className="font-bold text-sm text-[#283F24]">{u.name} <span className="text-xs font-normal text-[#52634D]">({u.role})</span></p>
                  <p className="text-xs text-[#52634D]">{u.ward} · {u.email}</p>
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
                    u.verified ? 'bg-[#467235] text-white' : 'bg-[#FFBF00] text-[#283F24]'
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
            <div className="bg-white rounded-2xl border border-[#DCE4D7] p-5">
              <h3 className="font-bold text-[#283F24] mb-3">Add New Ward</h3>
              <div className="flex gap-2 max-w-md">
                <input
                  type="text"
                  value={newWardName}
                  onChange={(e) => setNewWardName(e.target.value)}
                  placeholder="e.g., Ward 22 - Jubilee Hills"
                  className="flex-1 px-3 py-2 rounded-xl border border-[#DCE4D7] text-sm"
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
                  className="px-4 py-2 rounded-xl bg-[#467235] text-white text-xs font-bold"
                >
                  Add Ward
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.departments.map((d) => (
                <div key={d.id} className="bg-white p-4 rounded-2xl border border-[#DCE4D7]">
                  <div className="flex justify-between">
                    <h4 className="font-bold text-[#283F24]">{d.name}</h4>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#FFF78D] text-[#283F24]">SLA {d.slaDays}d</span>
                  </div>
                  <p className="text-xs text-[#52634D] mt-1">Lead: {d.lead}</p>
                  <p className="text-xs text-[#52634D]">Teams: {d.teams.join(', ')}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {adminTab === 'audit' && (
          <div className="bg-white rounded-2xl border border-[#DCE4D7] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-[#283F24]">Immutable Audit Logs</h3>
              <input
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Filter logs..."
                className="px-3 py-1.5 rounded-xl border border-[#DCE4D7] text-xs"
              />
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {state.auditLogs
                .filter((l) => !auditSearch || `${l.action} ${l.details} ${l.actor}`.toLowerCase().includes(auditSearch.toLowerCase()))
                .map((log) => (
                  <div key={log.id} className="p-3 rounded-xl bg-[#F7F9F5] border border-[#DCE4D7] text-xs flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-[#467235]">{log.action}</span>
                      <span className="ml-2 text-[#1A2617] font-semibold">{log.details}</span>
                    </div>
                    <span className="text-[#52634D]">{log.actor} · {timeAgo(log.timestamp)}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {adminTab === 'settings' && (
          <div className="bg-white rounded-2xl border border-[#DCE4D7] p-6 space-y-4">
            <h3 className="font-bold text-[#283F24]">System Settings & Data Persistence</h3>
            <p className="text-xs text-[#52634D]">All data is persisted in <code className="bg-[#FFF78D] px-1.5 rounded text-[#283F24]">{STORAGE_KEY}</code> via an abstracted <code>dataAdapter</code> ready for Supabase PostgreSQL.</p>
            <div className="flex flex-wrap gap-3">
              <button onClick={handleResetDemo} className="px-5 py-2.5 rounded-xl bg-[#FFBF00] text-[#283F24] font-bold text-xs flex items-center gap-2">
                <RefreshCw className="w-4 h-4" /> Reset Demo Data
              </button>
              <button onClick={handleExportJSON} className="px-5 py-2.5 rounded-xl bg-[#283F24] text-white font-bold text-xs flex items-center gap-2">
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
    <div className="font-sans antialiased text-[#1A2617] bg-[#F7F9F5] min-h-screen">
      {TopUtilityBar()}
      {saving && <div role="status" className="fixed inset-0 z-[90] grid place-items-center bg-black/40"><span className="bg-white p-5 rounded-xl">Saving complaint…</span></div>}

      {activeRole === 'public' && renderPublicLanding()}
      {activeRole === 'citizen' && renderCitizenPortal()}
      {activeRole === 'authority' && renderAuthorityDashboard()}
      {activeRole === 'field' && renderFieldWorker()}
      {activeRole === 'admin' && renderAdminPanel()}

      {/* COMPLAINT DETAIL & WORKFLOW MODAL */}
      {selectedComplaint && (
        <div className="fixed inset-0 bg-[#283F24]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DCE4D7] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-5 border-b border-[#DCE4D7] flex justify-between items-start gap-2 sticky top-0 bg-white z-10">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#467235]">{selectedComplaint.refNumber}</span>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusPillClass(selectedComplaint.status)}`}>
                    {t.statuses[selectedComplaint.status] || selectedComplaint.status}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${priorityPillClass(selectedComplaint.priority)}`}>
                    {selectedComplaint.priority}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-[#283F24] mt-1">{selectedComplaint.title}</h3>
                <p className="text-xs text-[#52634D]">{selectedComplaint.ward} · {selectedComplaint.department}</p>
              </div>
              <button onClick={() => setSelectedComplaintId(null)} className="p-1.5 rounded-lg hover:bg-[#F7F9F5]">
                <X className="w-5 h-5 text-[#52634D]" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <p className="text-sm text-[#1A2617] leading-relaxed">{selectedComplaint.description}</p>

              {/* Privacy-Scoped Reporter Info */}
              <div className="p-3 rounded-xl bg-[#F7F9F5] border border-[#DCE4D7] text-xs flex flex-wrap justify-between gap-2">
                <span><strong>Reporter:</strong> {selectedComplaint.reporterAlias}</span>
                {!live && (activeRole === 'authority' || activeRole === 'admin') ? (
                  <span className="text-[#467235] font-bold">
                    Staff Only Contact: {selectedComplaint.citizenContact} · {selectedComplaint.citizenEmail}
                  </span>
                ) : (
                  <span className="text-[#52634D] flex items-center gap-1"><Lock className="w-3 h-3" /> Contact hidden publicly</span>
                )}
              </div>

              {/* Before / After Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase text-[#52634D] mb-1">Before Photo</p>
                  <Evidence live={live} key={selectedComplaint.beforePhoto} src={selectedComplaint.beforePhoto} alt="Before" className="w-full h-36 object-cover rounded-xl border border-[#DCE4D7]" />
                </div>
                {selectedComplaint.afterPhoto && (
                  <div>
                    <p className="text-[11px] font-bold uppercase text-[#467235] mb-1">After-Work Evidence</p>
                    <Evidence live={live} key={selectedComplaint.afterPhoto} src={selectedComplaint.afterPhoto} alt="After" className="w-full h-36 object-cover rounded-xl border-2 border-[#467235]" />
                  </div>
                )}
              </div>

              {selectedComplaint.workNote && (
                <div className="p-3 rounded-xl bg-[#E9F2E5] border border-[#467235]/30 text-xs text-[#283F24]">
                  <strong>Field Work Note:</strong> {selectedComplaint.workNote}
                </div>
              )}

              {/* Timeline */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#52634D] mb-2">Chronological Status Timeline</h4>
                <div className="border-l-2 border-[#467235]/40 pl-4 ml-1 space-y-2.5">
                  {selectedComplaint.timeline.map((step, i) => (
                    <div key={i} className="relative">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#467235] absolute -left-[21px] top-1 ring-4 ring-white" />
                      <p className="text-xs font-bold text-[#283F24]">
                        {step.status} <span className="font-normal text-[#52634D]">· {step.actor} · {timeAgo(step.time)}</span>
                      </p>
                      <p className="text-xs text-[#52634D]">{step.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Officer Actions */}
              {activeRole === 'authority' && ['Pending', 'Reopened', 'Reviewed'].includes(selectedComplaint.status) && (
                <div className="p-4 rounded-xl bg-[#F7F9F5] border border-[#DCE4D7] space-y-3">
                  <p className="text-xs font-extrabold text-[#283F24]">Officer Assignment & Triage</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <select value={assignDraft.department} onChange={(e) => setAssignDraft({ ...assignDraft, department: e.target.value })} className="px-2 py-2 rounded-lg border border-[#DCE4D7] bg-white">
                      {state.departments.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                    <input list="field-teams" value={assignDraft.team} onChange={(e) => setAssignDraft({ ...assignDraft, team: e.target.value })} className="px-2 py-2 rounded-lg border border-[#DCE4D7] bg-white" placeholder="Field Team" />
                    <datalist id="field-teams">{state.departments.flatMap(d=>d.teams).map(team=><option key={team} value={team}/>)}</datalist>
                    <select value={assignDraft.priority} onChange={(e) => setAssignDraft({ ...assignDraft, priority: e.target.value })} className="px-2 py-2 rounded-lg border border-[#DCE4D7] bg-white">
                      {['Low', 'Medium', 'High', 'Critical'].map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <input type="date" value={assignDraft.targetDate} onChange={(e) => setAssignDraft({ ...assignDraft, targetDate: e.target.value })} className="px-2 py-2 rounded-lg border border-[#DCE4D7] bg-white" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => handleOfficerAssign(selectedComplaint)} className="px-4 py-2 rounded-xl bg-[#467235] text-white text-xs font-bold">
                      Assign Team & SLA
                    </button>
                    <button onClick={() => handleOfficerRejectDuplicate(selectedComplaint)} className="px-4 py-2 rounded-xl bg-[#283F24] text-[#FFF78D] text-xs font-bold">
                      Reject as Duplicate
                    </button>
                  </div>
                </div>
              )}

              {/* Officer Proof Review */}
              {activeRole === 'authority' && selectedComplaint.status === 'Evidence Submitted' && (
                <div className="p-4 rounded-xl bg-[#FFF78D] border border-[#FFBF00] space-y-2">
                  <p className="text-xs font-extrabold text-[#283F24]">Review Field Worker Resolution Evidence</p>
                  <input
                    type="text"
                    value={officerDecisionNote}
                    onChange={(e) => setOfficerDecisionNote(e.target.value)}
                    placeholder="Optional reason / feedback note..."
                    className="w-full px-3 py-2 rounded-lg border border-[#DCE4D7] bg-white text-xs"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => handleOfficerApproveProof(selectedComplaint, true)} className="px-4 py-2 rounded-xl bg-[#467235] text-white text-xs font-bold">
                      Approve & Notify Citizen
                    </button>
                    <button onClick={() => handleOfficerApproveProof(selectedComplaint, false)} className="px-4 py-2 rounded-xl bg-[#283F24] text-[#FFF78D] text-xs font-bold">
                      Return for Rework
                    </button>
                  </div>
                </div>
              )}

              {/* Citizen Confirmation */}
              {(!live || activeRole === 'citizen') && selectedComplaint.status === 'Awaiting Confirmation' && (
                <div className="p-4 rounded-xl bg-[#FFF78D] border border-[#FFBF00] flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-bold text-[#283F24]">Satisfied with the repair proof?</p>
                  <div className="flex gap-2">
                    <button onClick={() => setReopenTargetId(selectedComplaint.id)} className="px-3.5 py-2 rounded-xl bg-white border border-[#283F24] text-[#283F24] text-xs font-bold">
                      Request Reopening
                    </button>
                    <button onClick={() => handleCitizenConfirm(selectedComplaint)} className="px-4 py-2 rounded-xl bg-[#467235] text-white text-xs font-bold flex items-center gap-1">
                      <ThumbsUp className="w-3.5 h-3.5" /> Confirm Resolution
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FIELD WORKER PROOF UPLOAD MODAL */}
      {proofJobId && (
        <div className="fixed inset-0 bg-[#283F24]/60 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleFieldSubmitProof} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-lg text-[#283F24]">Upload Resolution Proof</h3>
            <p className="text-xs bg-[#FFF78D] text-[#283F24] p-2.5 rounded-xl font-semibold">
              An image alone is not automatic proof — officer review & citizen confirmation required.
            </p>
            <input
              type="file"
              accept={live ? 'image/jpeg,image/png,image/webp' : 'image/*'}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => setProofPhoto(ev.target.result);
                reader.readAsDataURL(file);
              }}
              className="text-xs w-full"
            />
            <textarea
              rows={3}
              required
              maxLength={2000} value={proofNote}
              onChange={(e) => setProofNote(e.target.value)}
              placeholder="Mandatory work note describing materials used & work completed..."
              className="w-full px-3 py-2 rounded-xl border border-[#DCE4D7] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setProofJobId(null)} className="px-4 py-2 rounded-xl border text-xs font-bold">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[#467235] text-white text-xs font-bold">Submit Proof</button>
            </div>
          </form>
        </div>
      )}

      {/* REOPEN MODAL */}
      {reopenTargetId && (
        <div className="fixed inset-0 bg-[#283F24]/60 z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCitizenReopen} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-extrabold text-lg text-[#283F24]">Request Reopening</h3>
            <textarea
              rows={3}
              required
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="Explain why the issue needs further attention..."
              className="w-full px-3 py-2 rounded-xl border border-[#DCE4D7] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReopenTargetId(null)} className="px-4 py-2 rounded-xl border text-xs font-bold">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[#283F24] text-[#FFF78D] text-xs font-bold">Reopen Issue</button>
            </div>
          </form>
        </div>
      )}

      {/* GPS PERMISSION DIALOG */}
      {showGpsDialog && (
        <div className="fixed inset-0 bg-[#283F24]/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-3">
            <h3 className="font-extrabold text-[#283F24]">Allow CitySeva to access your location?</h3>
            <p className="text-xs text-[#52634D]">We snap coordinates to an approximate public area and never publish your home address.</p>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowGpsDialog(false)} className="px-4 py-2 rounded-xl border text-xs font-bold">Not Now</button>
              <button
                onClick={() => {
                  setShowGpsDialog(false);
                  if ('geolocation' in navigator) {
                    navigator.geolocation.getCurrentPosition(
                      () => {
                        setReportForm((p) => ({ ...p, lat: 46, lng: 52 }));
                        showToast('Approximate pin set from GPS!');
                      },
                      () => showToast('GPS unavailable; tap the map manually.')
                    );
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[#467235] text-white text-xs font-bold"
              >
                Allow
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATION DRAWER */}
      {showNotifDrawer && (
        <div className="fixed inset-0 bg-[#283F24]/50 z-50 flex justify-end">
          <div className="bg-white w-full max-w-sm h-full shadow-2xl flex flex-col">
            <div className="p-4 border-b border-[#DCE4D7] flex items-center justify-between bg-[#F7F9F5]">
              <h3 className="font-extrabold text-[#283F24] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#467235]" /> {t.notifications}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    live ? setReadAt(Date.now()) : setState((prev) => ({ ...prev, notifications: prev.notifications.map((n) => ({ ...n, read: true })) }))
                  }
                  className="text-[11px] font-bold text-[#467235] hover:underline"
                >
                  Mark all read
                </button>
                <button onClick={() => setShowNotifDrawer(false)}><X className="w-5 h-5 text-[#52634D]" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {state.notifications.map((n) => (
                <div key={n.id} className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${n.read ? 'bg-white border-[#DCE4D7]' : 'bg-[#FFF78D]/55 border-[#FFBF00]'}`}>
                  <div className="flex justify-between">
                    <span className="font-mono font-bold text-[#467235]">{n.refNumber}</span>
                    <span className="text-[#52634D]">{timeAgo(n.timestamp)}</span>
                  </div>
                  <p className="font-bold text-[#283F24]">{n.title}</p>
                  <p className="text-[#52634D]">{n.message}</p>
                  <button
                    onClick={() => {
                      const found = state.complaints.find((c) => c.refNumber === n.refNumber);
                      if (found) setSelectedComplaintId(found.id);
                      setShowNotifDrawer(false);
                    }}
                    className="mt-1 px-3 py-1 rounded-lg bg-[#283F24] text-[#FFF78D] font-bold"
                  >
                    {n.type === 'confirm' ? 'Confirm Resolution' : 'View Issue'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FLOATING ASK CITYSEVA AI ASSISTANT */}
      <button
        onClick={() => setShowAssistant((v) => !v)}
        className="fixed bottom-20 sm:bottom-6 right-5 z-40 px-4 py-3 rounded-2xl bg-[#283F24] text-[#FFF78D] border-2 border-[#FFBF00] shadow-xl font-bold text-xs flex items-center gap-2 hover:scale-105 transition"
      >
        <MessageSquare className="w-4 h-4 text-[#FFBF00]" /> Ask CitySeva AI
      </button>

      {showAssistant && (
        <div className="fixed bottom-36 sm:bottom-20 right-5 w-80 max-w-[90vw] bg-white rounded-2xl border border-[#DCE4D7] shadow-2xl z-50 overflow-hidden flex flex-col max-h-[420px]">
          <div className="bg-[#283F24] text-white px-4 py-3 flex items-center justify-between">
            <span className="font-bold text-xs flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#FFBF00]" /> CitySeva AI Assistant
            </span>
            <button onClick={() => setShowAssistant(false)}><X className="w-4 h-4 text-white/80" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2 text-xs bg-[#F7F9F5]">
            {assistantMessages.map((m, i) => (
              <div
                key={i}
                className={`p-2.5 rounded-xl max-w-[85%] ${
                  m.role === 'user' ? 'bg-[#467235] text-white ml-auto' : 'bg-[#FFF78D] text-[#283F24]'
                }`}
              >
                {m.text}
              </div>
            ))}
            {assistantBusy && <p className="text-[11px] text-[#52634D]">Thinking...</p>}
          </div>
          <form onSubmit={handleSendAssistant} className="p-2 border-t border-[#DCE4D7] flex gap-1.5 bg-white">
            <input
              type="text"
              value={assistantInput}
              onChange={(e) => setAssistantInput(e.target.value)}
              placeholder="Ask about SLAs, wards, stats..."
              className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#DCE4D7] text-xs outline-none"
            />
            <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#FFBF00] text-[#283F24] font-bold text-xs">
              Send
            </button>
          </form>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-20 sm:bottom-6 left-5 z-50 bg-[#283F24] text-[#FFF78D] border border-[#FFBF00] px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#FFBF00]" /> {toast}
        </div>
      )}
    </div>
  );
}
