import React, { useState, useMemo, useEffect } from 'react';
import {
  Calendar,
  Users,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  Smartphone,
  Plus,
  Send,
  Sparkles,
  Bell,
  BellRing,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  Star,
  Stethoscope,
  Sliders,
  Check,
  CalendarDays,
  ArrowRightLeft,
  ChevronLeft,
  ChevronRight,
  ListFilter
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';

// --- DATE HELPERS (Dynamic around current date so calendar is always live) ---
const formatISODate = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDays = (baseDate, days) => {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + days);
  return d;
};

const GREEK_MONTHS = [
  'Ιανουάριος',
  'Φεβρουάριος',
  'Μάρτιος',
  'Απρίλιος',
  'Μάιος',
  'Ιούνιος',
  'Ιούλιος',
  'Αύγουστος',
  'Σεπτέμβριος',
  'Οκτώβριος',
  'Νοέμβριος',
  'Δεκέμβριος'
];

const GREEK_WEEKDAYS_SHORT = ['Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ', 'Σαβ', 'Κυρ'];

const formatGreekFullDate = (isoDateStr, todayIso, tomorrowIso) => {
  if (!isoDateStr) return '';
  if (isoDateStr === todayIso) return 'Σήμερα';
  if (isoDateStr === tomorrowIso) return 'Αύριο';
  const [y, m, d] = isoDateStr.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const dayIdx = (dateObj.getDay() + 6) % 7; // Monday = 0
  return `${GREEK_WEEKDAYS_SHORT[dayIdx]} ${d}/${m}`;
};

// --- SPECIALTY PRESETS (Multi-Specialty Architecture) ---
const SPECIALTY_PRESETS = {
  dental: {
    label: 'Οδοντιατρείο',
    clinicName: 'Οδοντιατρικό Κέντρο Αθηνών',
    doctorName: 'Δρ. Νίκος Παπαδόπουλος',
    avgValue: 65,
    services: [
      { id: 's1', name: 'Καθαρισμός & Φθορίωση', duration: 30, value: 50 },
      { id: 's2', name: 'Σφράγισμα Σύνθετης Ρητίνης', duration: 45, value: 70 },
      { id: 's3', name: 'Ενδοδοντική Θεραπεία', duration: 60, value: 140 },
      { id: 's4', name: 'Λεύκανση / Αισθητική', duration: 60, value: 180 },
      { id: 's5', name: 'Διαγνωστικός Έλεγχος', duration: 20, value: 30 }
    ]
  },
  dermatology: {
    label: 'Δερματολογικό Ιατρείο',
    clinicName: 'DermaCare Κλινική',
    doctorName: 'Δρ. Ελένη Κωνσταντίνου',
    avgValue: 80,
    services: [
      { id: 'd1', name: 'Χαρτογράφηση Σπίλων', duration: 30, value: 80 },
      { id: 'd2', name: 'Καθαρισμός Προσώπου', duration: 45, value: 75 },
      { id: 'd3', name: 'Laser Αποτρίχωση', duration: 30, value: 90 },
      { id: 'd4', name: 'Δερματολογική Εξέταση', duration: 20, value: 50 }
    ]
  },
  physiotherapy: {
    label: 'Φυσικοθεραπευτήριο',
    clinicName: 'PhysioMove Κέντρο Αποκατάστασης',
    doctorName: 'Γιώργος Αντωνίου, PT',
    avgValue: 45,
    services: [
      { id: 'p1', name: 'Συνεδρία Αποκατάστασης', duration: 45, value: 45 },
      { id: 'p2', name: 'Manual Therapy', duration: 45, value: 55 },
      { id: 'p3', name: 'Αξιολόγηση & Πλάνο', duration: 30, value: 40 }
    ]
  },
  pediatrics: {
    label: 'Παιδιατρικό Ιατρείο',
    clinicName: 'Παιδιατρικό Ιατρείο Βορείων',
    doctorName: 'Δρ. Μαρία Γεωργίου',
    avgValue: 50,
    services: [
      { id: 'pd1', name: 'Τακτικός Παιδιατρικός Έλεγχος', duration: 30, value: 50 },
      { id: 'pd2', name: 'Εμβολιασμός', duration: 20, value: 50 },
      { id: 'pd3', name: 'Έκτακτο Περιστατικό', duration: 25, value: 60 }
    ]
  }
};

const WEEK_DAYS = [
  { id: 'Δευ', label: 'Δευτέρα' },
  { id: 'Τρι', label: 'Τρίτη' },
  { id: 'Τετ', label: 'Τετάρτη' },
  { id: 'Πεμ', label: 'Πέμπτη' },
  { id: 'Παρ', label: 'Παρασκευή' }
];

const buildInitialAppointments = (baseDate) => {
  const d1 = formatISODate(addDays(baseDate, 1)); // Αύριο
  const d3 = formatISODate(addDays(baseDate, 3)); // Σε 3 μέρες
  const d7 = formatISODate(addDays(baseDate, 7)); // Επόμενη εβδομάδα
  const d14 = formatISODate(addDays(baseDate, 14)); // Σε 2 εβδομάδες
  const d21 = formatISODate(addDays(baseDate, 21)); // Σε 3 εβδομάδες

  return [
    {
      id: 'apt-101',
      patientName: 'Μαρία Κωνσταντίνου',
      patientPhone: '+30 694 512 8890',
      serviceName: 'Καθαρισμός & Φθορίωση',
      dateISO: d1,
      time: '10:30',
      timeWindow: 'morning',
      value: 50,
      status: 'reminder_sent',
      token: 'tok_9821a'
    },
    {
      id: 'apt-102',
      patientName: 'Δημήτρης Αλεξίου',
      patientPhone: '+30 697 334 1120',
      serviceName: 'Σφράγισμα Σύνθετης Ρητίνης',
      dateISO: d1,
      time: '12:00',
      timeWindow: 'morning',
      value: 70,
      status: 'confirmed',
      token: 'tok_4419b'
    },
    {
      id: 'apt-103',
      patientName: 'Σοφία Νικολάου',
      patientPhone: '+30 698 771 0043',
      serviceName: 'Ενδοδοντική Θεραπεία',
      dateISO: d1,
      time: '17:30',
      timeWindow: 'afternoon',
      value: 140,
      status: 'scheduled',
      token: 'tok_7730c'
    },
    {
      id: 'apt-104',
      patientName: 'Κώστας Βλάχος',
      patientPhone: '+30 693 902 4511',
      serviceName: 'Διαγνωστικός Έλεγχος',
      dateISO: d1,
      time: '18:30',
      timeWindow: 'afternoon',
      value: 30,
      status: 'confirmed',
      token: 'tok_1192d'
    },
    {
      id: 'apt-105',
      patientName: 'Αλέξανδρος Μήτρου',
      patientPhone: '+30 695 221 9087',
      serviceName: 'Λεύκανση / Αισθητική',
      dateISO: d3,
      time: '11:00',
      timeWindow: 'morning',
      value: 180,
      status: 'scheduled',
      token: 'tok_5521e'
    },
    {
      id: 'apt-106',
      patientName: 'Χριστίνα Δελή',
      patientPhone: '+30 694 990 1234',
      serviceName: 'Καθαρισμός & Φθορίωση',
      dateISO: d7,
      time: '10:00',
      timeWindow: 'morning',
      value: 50,
      status: 'scheduled',
      token: 'tok_6632f'
    },
    {
      id: 'apt-107',
      patientName: 'Παναγιώτης Ρούσσος',
      patientPhone: '+30 697 881 4455',
      serviceName: 'Ενδοδοντική Θεραπεία',
      dateISO: d7,
      time: '17:00',
      timeWindow: 'afternoon',
      value: 140,
      status: 'scheduled',
      token: 'tok_7743g'
    },
    {
      id: 'apt-108',
      patientName: 'Ελένη Παπαγεωργίου',
      patientPhone: '+30 694 881 2231',
      serviceName: 'Καθαρισμός & Φθορίωση',
      dateISO: d14,
      time: '18:00',
      timeWindow: 'afternoon',
      value: 50,
      status: 'scheduled',
      token: 'tok_8854h'
    },
    {
      id: 'apt-109',
      patientName: 'Κατερίνα Λάμπρου',
      patientPhone: '+30 698 442 6710',
      serviceName: 'Ενδοδοντική Θεραπεία',
      dateISO: d21,
      time: '19:00',
      timeWindow: 'afternoon',
      value: 140,
      status: 'scheduled',
      token: 'tok_9965i'
    }
  ];
};

const INITIAL_WAITLIST = [
  {
    id: 'w-1',
    patientName: 'Ελένη Παπαγεωργίου',
    patientPhone: '+30 694 881 2231',
    serviceName: 'Καθαρισμός & Φθορίωση',
    existingAppointment: 'Σε 2 εβδομάδες, 18:00',
    desiredTimeText: 'Πρωί 09:30–12:00 (νωρίτερα)',
    preferredWindow: 'morning',
    preferredDays: ['Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ'],
    priority: 5,
    status: 'active'
  },
  {
    id: 'w-2',
    patientName: 'Γιάννης Σταματίου',
    patientPhone: '+30 697 110 9982',
    serviceName: 'Καθαρισμός & Φθορίωση',
    existingAppointment: '',
    desiredTimeText: '10:00–14:00 (οποιαδήποτε μέρα)',
    preferredWindow: 'anytime',
    preferredDays: ['Τρι', 'Πεμ'],
    priority: 4,
    status: 'active'
  },
  {
    id: 'w-3',
    patientName: 'Κατερίνα Λάμπρου',
    patientPhone: '+30 698 442 6710',
    serviceName: 'Ενδοδοντική Θεραπεία',
    existingAppointment: 'Σε 3 εβδομάδες, 19:00',
    desiredTimeText: 'Απόγευμα 16:30–20:00',
    preferredWindow: 'afternoon',
    preferredDays: ['Δευ', 'Τετ', 'Παρ'],
    priority: 5,
    status: 'active'
  }
];

const MONTHLY_ROI_DATA = [
  { month: 'Σεπ', recovered: 840 },
  { month: 'Οκτ', recovered: 1120 },
  { month: 'Νοέ', recovered: 1390 },
  { month: 'Δεκ', recovered: 1650 }
];

export default function App() {
  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => formatISODate(today), [today]);
  const tomorrowISO = useMemo(() => formatISODate(addDays(today, 1)), [today]);

  // Clinic & Specialty State
  const [specialtyKey, setSpecialtyKey] = useState('dental');
  const specialty = SPECIALTY_PRESETS[specialtyKey];
  const [clinicName, setClinicName] = useState(SPECIALTY_PRESETS.dental.clinicName);
  const [doctorName, setDoctorName] = useState(SPECIALTY_PRESETS.dental.doctorName);

  // Calendar Month & Selected Date State
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [selectedDateISO, setSelectedDateISO] = useState(tomorrowISO);
  const [scheduleFilterMode, setScheduleFilterMode] = useState('day'); // 'day' | 'all'

  // Real Browser / Mobile Push Notification Permission State
  const [notifPermission, setNotifPermission] = useState('default');
  const [toastBanner, setToastBanner] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPermission(Notification.permission);
    }
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  const requestPushPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showInAppToast(
        'Ειδοποιήσεις Ενεργές (In-App)',
        'Ο browser σας δεν υποστηρίζει native push, θα εμφανίζονται εδώ.'
      );
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === 'granted') {
        triggerRealNotification(
          '✅ Ειδοποιήσεις MedSlot Ενεργοποιήθηκαν!',
          'Θα λαμβάνετε κανονικά ειδοποιήσεις στη συσκευή σας σε κάθε δοκιμή SMS.'
        );
      } else {
        showInAppToast(
          'Αποκλεισμένες Ειδοποιήσεις',
          'Επιτρέψτε τις ειδοποιήσεις από τις ρυθμίσεις του browser για να έρχονται στην οθόνη σας.'
        );
      }
    } catch {
      showInAppToast('Ειδοποιήσεις', 'Δεν ήταν δυνατή η ενεργοποίηση.');
    }
  };

  const showInAppToast = (title, body) => {
    setToastBanner({ title, body });
    setTimeout(() => setToastBanner(null), 5000);
  };

  const triggerRealNotification = async (title, body, targetScreen = null) => {
    showInAppToast(title, body);

    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification(title, {
            body,
            tag: 'medslot-alert',
            renotify: true
          });
          return;
        }
      }
      const n = new Notification(title, { body });
      n.onclick = () => {
        window.focus();
        if (targetScreen) setPhoneScreen(targetScreen);
      };
    } catch {
      // Fallback handled by in-app toast
    }
  };

  // Core Data State
  const [appointments, setAppointments] = useState(() => buildInitialAppointments(today));
  const [waitlist, setWaitlist] = useState(INITIAL_WAITLIST);
  const [activeTab, setActiveTab] = useState('schedule'); // Start or switch easily
  const [recoveredExtra, setRecoveredExtra] = useState(0);
  const [activityFeed, setActivityFeed] = useState([
    {
      id: 'act-1',
      time: '09:15',
      text: 'Εστάλη αυτόματη υπενθύμιση SMS στη Μαρία Κωνσταντίνου (Αύριο 10:30)',
      type: 'info'
    },
    {
      id: 'act-2',
      time: '09:22',
      text: 'Ο Δημήτρης Αλεξίου επιβεβαίωσε το ραντεβού του με 1 κλικ',
      type: 'success'
    }
  ]);

  // Open Slot & Race-Condition Safe Recovery State
  const [openSlot, setOpenSlot] = useState(null);

  // Simulator Phone State
  const [phoneScreen, setPhoneScreen] = useState('sms_reminder');
  const [selectedAptId, setSelectedAptId] = useState('apt-101');
  const [selectedWaitlistCandidateId, setSelectedWaitlistCandidateId] = useState('w-1');

  // Patient Cancel -> Waitlist Opt-in Form State
  const [cancelStep, setCancelStep] = useState('ask');
  const [optInDays, setOptInDays] = useState(['Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ']);
  const [optInWindow, setOptInWindow] = useState('anytime');

  // Quick Add Forms
  const [newWaitName, setNewWaitName] = useState('');
  const [newWaitPhone, setNewWaitPhone] = useState('');
  const [newWaitService, setNewWaitService] = useState(SPECIALTY_PRESETS.dental.services[0].name);
  const [newWaitExistingApt, setNewWaitExistingApt] = useState('');
  const [newWaitDesiredTime, setNewWaitDesiredTime] = useState('');
  const [newWaitWindow, setNewWaitWindow] = useState('morning');
  const [newWaitPriority, setNewWaitPriority] = useState(4);

  const [newAptName, setNewAptName] = useState('');
  const [newAptPhone, setNewAptPhone] = useState('');
  const [newAptDateISO, setNewAptDateISO] = useState(tomorrowISO);
  const [newAptTime, setNewAptTime] = useState('11:30');
  const [newAptService, setNewAptService] = useState(SPECIALTY_PRESETS.dental.services[0].name);

  // Sync new appointment date picker when user clicks a calendar day
  const handleSelectCalendarDay = (isoDate) => {
    setSelectedDateISO(isoDate);
    setNewAptDateISO(isoDate);
    setScheduleFilterMode('day');
  };

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  // Build Calendar Grid for (calYear, calMonth)
  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(calYear, calMonth, 1);
    const startWeekday = (firstDayOfMonth.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(calYear, calMonth, day);
      const iso = formatISODate(dateObj);
      const dayApts = appointments.filter((a) => a.dateISO === iso);
      cells.push({
        day,
        iso,
        appointments: dayApts
      });
    }
    return cells;
  }, [calYear, calMonth, appointments]);

  const activeApt = useMemo(
    () => appointments.find((a) => a.id === selectedAptId) || appointments[0],
    [appointments, selectedAptId]
  );

  // Filtered appointments for the Schedule view
  const displayedAppointments = useMemo(() => {
    const list =
      scheduleFilterMode === 'day'
        ? appointments.filter((a) => a.dateISO === selectedDateISO)
        : [...appointments];
    return list.sort((a, b) =>
      `${a.dateISO} ${a.time}`.localeCompare(`${b.dateISO} ${b.time}`)
    );
  }, [appointments, scheduleFilterMode, selectedDateISO]);

  // Handle Specialty Change
  const handleSpecialtyChange = (key) => {
    setSpecialtyKey(key);
    const preset = SPECIALTY_PRESETS[key];
    setClinicName(preset.clinicName);
    setDoctorName(preset.doctorName);
    setNewWaitService(preset.services[0].name);
    setNewAptService(preset.services[0].name);
    pushActivity(`Αλλαγή προφίλ κλινικής σε: ${preset.label}`, 'info');
  };

  const pushActivity = (text, type = 'info') => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setActivityFeed((prev) => [{ id: `act-${Date.now()}`, time: timeStr, text, type }, ...prev.slice(0, 7)]);
  };

  // --- WORKFLOW 1: PATIENT CONFIRM / CANCEL ---
  const handlePatientConfirm = (aptId) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === aptId ? { ...a, status: 'confirmed' } : a))
    );
    const apt = appointments.find((a) => a.id === aptId);
    if (apt) {
      const dateLabel = formatGreekFullDate(apt.dateISO, todayISO, tomorrowISO);
      pushActivity(`✅ Επιβεβαίωση: ${apt.patientName} (${dateLabel} ${apt.time})`, 'success');
      triggerRealNotification(
        `✅ Επιβεβαίωση Ραντεβού (${apt.time})`,
        `Ο/Η ${apt.patientName} επιβεβαίωσε την προσέλευσή του/της.`
      );
    }
  };

  const handlePatientCancel = (aptId) => {
    const apt = appointments.find((a) => a.id === aptId);
    if (!apt) return;

    setAppointments((prev) =>
      prev.map((a) => (a.id === aptId ? { ...a, status: 'cancelled' } : a))
    );

    setCancelStep('ask');
    setOptInDays(['Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ']);
    setOptInWindow('anytime');

    const matchingWaitlist = waitlist
      .filter(
        (w) =>
          w.status === 'active' &&
          (w.preferredWindow === 'anytime' || w.preferredWindow === apt.timeWindow)
      )
      .sort((a, b) => b.priority - a.priority);

    const dateLabel = formatGreekFullDate(apt.dateISO, todayISO, tomorrowISO);

    const newSlot = {
      id: `slot-${Date.now()}`,
      originalAptId: apt.id,
      dateLabel,
      time: apt.time,
      serviceName: apt.serviceName,
      value: apt.value,
      status: 'open',
      claimedBy: null,
      notifiedCount: matchingWaitlist.length
    };

    setOpenSlot(newSlot);
    if (matchingWaitlist.length > 0) {
      setSelectedWaitlistCandidateId(matchingWaitlist[0].id);
    }

    pushActivity(
      `❌ Ακύρωση από ${apt.patientName} (${dateLabel} ${apt.time}). Εστάλη SMS σε ${matchingWaitlist.length} ασθενείς αναμονής!`,
      'warning'
    );

    triggerRealNotification(
      `⚡ Έκτακτη Διαθεσιμότητα — ${clinicName}`,
      `Μόλις άδειασε θέση για ${dateLabel} στις ${apt.time} (${apt.serviceName}). Πατήστε για άμεση κράτηση!`,
      'waitlist_sms'
    );
  };

  // --- CANCELLING PATIENT OPTS INTO THIS WEEK'S WAITLIST ---
  const toggleOptInDay = (dayId) => {
    setOptInDays((prev) =>
      prev.includes(dayId)
        ? prev.length > 1
          ? prev.filter((d) => d !== dayId)
          : prev
        : [...prev, dayId]
    );
  };

  const getWindowLabel = (w) => {
    if (w === 'morning') return 'Πρωί (09:00–14:30)';
    if (w === 'afternoon') return 'Απόγευμα (15:00–21:00)';
    return 'Οποιαδήποτε ώρα';
  };

  const handleEnrollCancellingPatient = () => {
    if (!activeApt) return;
    const dateLabel = formatGreekFullDate(activeApt.dateISO, todayISO, tomorrowISO);
    const newEntry = {
      id: `w-${Date.now()}`,
      patientName: activeApt.patientName,
      patientPhone: activeApt.patientPhone,
      serviceName: activeApt.serviceName,
      existingAppointment: `Ακυρωμένο (${dateLabel}, ${activeApt.time})`,
      desiredTimeText: getWindowLabel(optInWindow),
      preferredWindow: optInWindow,
      preferredDays: optInDays,
      priority: 4,
      status: 'active'
    };
    setWaitlist((prev) => [newEntry, ...prev]);
    setCancelStep('enrolled');
    pushActivity(
      `📋 Ο/Η ${activeApt.patientName} μπήκε στη λίστα αναμονής αυτής της εβδομάδας (${optInDays.join(', ')})`,
      'info'
    );
  };

  // --- WORKFLOW 2: RACE-CONDITION SAFE WAITLIST CLAIM ---
  const handleClaimSlot = (candidateId) => {
    if (!openSlot || openSlot.status !== 'open') return;
    const candidate = waitlist.find((w) => w.id === candidateId);
    if (!candidate) return;

    setOpenSlot((prev) => ({
      ...prev,
      status: 'claimed',
      claimedBy: candidate.patientName
    }));

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === openSlot.originalAptId
          ? {
              ...a,
              patientName: candidate.patientName,
              patientPhone: candidate.patientPhone,
              previousSlotInfo: candidate.existingAppointment || null,
              status: 'filled_from_waitlist'
            }
          : a
      )
    );

    setWaitlist((prev) =>
      prev.map((w) => (w.id === candidateId ? { ...w, status: 'booked' } : w))
    );

    setRecoveredExtra((prev) => prev + openSlot.value);
    setPhoneScreen('waitlist_claimed');

    pushActivity(
      `⚡ ΚΑΛΥΦΘΗΚΕ ΚΕΝΟ: Ο/Η ${candidate.patientName} έκλεισε το slot ${openSlot.dateLabel} ${openSlot.time} (+${openSlot.value}€)!`,
      'success'
    );

    triggerRealNotification(
      `🎉 Η θέση καλύφθηκε! (+${openSlot.value}€)`,
      `Ο/Η ${candidate.patientName} έκλεισε το ραντεβού ${openSlot.dateLabel} στις ${openSlot.time}.`
    );
  };

  // Manual Send Reminder
  const handleSendReminder = (aptId) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === aptId ? { ...a, status: 'reminder_sent' } : a))
    );
    setSelectedAptId(aptId);
    setPhoneScreen('sms_reminder');
    const apt = appointments.find((a) => a.id === aptId);
    if (apt) {
      const dateLabel = formatGreekFullDate(apt.dateISO, todayISO, tomorrowISO);
      pushActivity(`📲 Εστάλη SMS υπενθύμισης στον/στην ${apt.patientName}`, 'info');
      triggerRealNotification(
        `📲 ${clinicName} — Υπενθύμιση Ραντεβού`,
        `Καλησπέρα ${apt.patientName}, υπενθύμιση για ${dateLabel} στις ${apt.time} (${apt.serviceName}). Πατήστε για επιβεβαίωση ή ακύρωση.`,
        'patient_landing'
      );
    }
  };

  // Add Waitlist Entry (Admin manual)
  const handleAddWaitlist = (e) => {
    e.preventDefault();
    if (!newWaitName.trim() || !newWaitPhone.trim()) return;
    const entry = {
      id: `w-${Date.now()}`,
      patientName: newWaitName,
      patientPhone: newWaitPhone,
      serviceName: newWaitService,
      existingAppointment: newWaitExistingApt.trim(),
      desiredTimeText: newWaitDesiredTime.trim() || getWindowLabel(newWaitWindow),
      preferredWindow: newWaitWindow,
      preferredDays: ['Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ'],
      priority: Number(newWaitPriority),
      status: 'active'
    };
    setWaitlist((prev) => [entry, ...prev]);
    setNewWaitName('');
    setNewWaitPhone('');
    setNewWaitExistingApt('');
    setNewWaitDesiredTime('');
    pushActivity(`➕ Προστέθηκε στη λίστα αναμονής: ${entry.patientName}`, 'info');
  };

  // Add Appointment
  const handleAddAppointment = (e) => {
    e.preventDefault();
    if (!newAptName.trim()) return;
    const srv = specialty.services.find((s) => s.name === newAptService) || specialty.services[0];
    const hour = parseInt(newAptTime.split(':')[0], 10);
    const targetDate = newAptDateISO || selectedDateISO;
    const apt = {
      id: `apt-${Date.now()}`,
      patientName: newAptName,
      patientPhone: newAptPhone || '+30 694 000 0000',
      serviceName: srv.name,
      dateISO: targetDate,
      time: newAptTime,
      timeWindow: hour < 15 ? 'morning' : 'afternoon',
      value: srv.value,
      status: 'scheduled',
      token: `tok_${Math.floor(1000 + Math.random() * 9000)}`
    };
    setAppointments((prev) => [...prev, apt]);
    setSelectedDateISO(targetDate);
    setScheduleFilterMode('day');
    setNewAptName('');
    setNewAptPhone('');
    const dateLabel = formatGreekFullDate(targetDate, todayISO, tomorrowISO);
    pushActivity(`📅 Νέο ραντεβού: ${apt.patientName} (${dateLabel}, ${apt.time})`, 'info');
  };

  // Computed KPIs
  const totalRecoveredMonth = 1650 + recoveredExtra;
  const filledSlotsCount =
    appointments.filter((a) => a.status === 'filled_from_waitlist').length + 24;
  const confirmedRate = Math.round(
    (appointments.filter((a) => ['confirmed', 'filled_from_waitlist'].includes(a.status)).length /
      appointments.length) *
      100
  );
  const activeWaitlistCount = waitlist.filter((w) => w.status === 'active').length;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" /> Επιβεβαιωμένο
          </span>
        );
      case 'reminder_sent':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" /> Εστάλη SMS
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5" /> Ακυρώθηκε
          </span>
        );
      case 'filled_from_waitlist':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Sparkles className="w-3.5 h-3.5" /> Καλύφθηκε (Αναμονή)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
            Προγραμματισμένο
          </span>
        );
    }
  };

  const chartData = MONTHLY_ROI_DATA.map((d, i) =>
    i === MONTHLY_ROI_DATA.length - 1 ? { ...d, recovered: d.recovered + recoveredExtra } : d
  );

  const selectedCandidate =
    waitlist.find((w) => w.id === selectedWaitlistCandidateId) || waitlist[0];

  const activeAptDateLabel = activeApt
    ? formatGreekFullDate(activeApt.dateISO, todayISO, tomorrowISO)
    : '';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* LIVE SYSTEM TOAST BANNER */}
      {toastBanner && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-teal-500/40 flex items-start gap-3 animate-bounce">
          <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div className="text-xs space-y-1">
            <div className="font-bold text-white">{toastBanner.title}</div>
            <div className="text-slate-300 leading-relaxed">{toastBanner.body}</div>
          </div>
        </div>
      )}

      {/* TOP BAR */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-500 flex items-center justify-center font-bold text-slate-950 shadow-lg shadow-teal-500/20">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight">MedSlot</span>
                <span className="text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30 font-semibold hidden sm:inline">
                  No-Show Recovery
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                {clinicName} • {doctorName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={requestPushPermission}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                notifPermission === 'granted'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-400 text-slate-950 border-amber-300 hover:bg-amber-300 shadow'
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>
                {notifPermission === 'granted'
                  ? 'Ειδοποιήσεις Ενεργές'
                  : 'Ενεργοποίηση Ειδοποιήσεων'}
              </span>
            </button>

            <div className="hidden md:flex items-center gap-2 bg-slate-800/90 px-3 py-1.5 rounded-lg border border-slate-700">
              <Stethoscope className="w-4 h-4 text-teal-400" />
              <select
                value={specialtyKey}
                onChange={(e) => handleSpecialtyChange(e.target.value)}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
              >
                {Object.entries(SPECIALTY_PRESETS).map(([key, val]) => (
                  <option key={key} value={key} className="bg-slate-900 text-white">
                    {val.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN SPLIT WORKSPACE */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 xl:grid-cols-12 gap-6 flex-1">
        {/* LEFT 8 COLS: CLINIC ADMIN DASHBOARD */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex flex-wrap gap-1">
              {[
                { id: 'schedule', label: `Ημερολόγιο & Ραντεβού (${appointments.length})`, icon: Calendar },
                { id: 'waitlist', label: `Λίστα Αναμονής (${activeWaitlistCount})`, icon: Users },
                { id: 'overview', label: 'Επισκόπηση & ROI', icon: TrendingUp },
                { id: 'settings', label: 'Ρυθμίσεις', icon: Sliders }
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {openSlot && openSlot.status === 'open' && (
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-300 text-amber-900 px-3 py-1.5 rounded-lg text-xs font-semibold animate-pulse">
                <Bell className="w-4 h-4 text-amber-600" />
                Κενό Slot {openSlot.time} — Αναμονή απάντησης...
              </div>
            )}
          </div>

          {/* KPI CARDS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
                <span>Ανακτημένα Έσοδα</span>
                <TrendingUp className="w-4 h-4 text-teal-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">
                {totalRecoveredMonth.toLocaleString('el-GR')} €
              </div>
              <p className="text-xs text-emerald-600 font-medium mt-1">
                +28% από τον προηγ. μήνα
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
                <span>Ποσοστό Επιβεβαίωσης</span>
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">{confirmedRate}%</div>
              <p className="text-xs text-slate-500 mt-1">Μέσος όρος ιατρείου</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
                <span>Κενά που Καλύφθηκαν</span>
                <Sparkles className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">{filledSlotsCount}</div>
              <p className="text-xs text-indigo-600 font-medium mt-1">
                Μέσος χρόνος: 6 λεπτά
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
                <span>Λίστα Αναμονής</span>
                <Users className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">{activeWaitlistCount}</div>
              <p className="text-xs text-slate-500 mt-1">Έτοιμοι ασθενείς</p>
            </div>
          </div>

          {/* TAB: FULL INTERACTIVE MONTHLY CALENDAR & SCHEDULE */}
          {activeTab === 'schedule' && (
            <div className="space-y-5">
              {/* MONTHLY CALENDAR WIDGET */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center">
                      <CalendarDays className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        {GREEK_MONTHS[calMonth]} {calYear}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Επιλέξτε ημέρα για να δείτε ή να προσθέσετε ραντεβού επόμενων εβδομάδων & μήνα
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setCalYear(today.getFullYear());
                        setCalMonth(today.getMonth());
                        handleSelectCalendarDay(tomorrowISO);
                      }}
                      className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    >
                      Αύριο
                    </button>
                    <button
                      onClick={handlePrevMonth}
                      className="p-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      title="Προηγούμενος μήνας"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleNextMonth}
                      className="p-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      title="Επόμενος μήνας"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Weekday Headers */}
                <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase text-slate-400 mb-1.5">
                  {GREEK_WEEKDAYS_SHORT.map((d) => (
                    <div key={d} className="py-1">
                      {d}
                    </div>
                  ))}
                </div>

                {/* Calendar Days Grid */}
                <div className="grid grid-cols-7 gap-1.5">
                  {calendarCells.map((cell, idx) => {
                    if (!cell) {
                      return <div key={`empty-${idx}`} className="h-16 rounded-xl bg-slate-50/50" />;
                    }
                    const isSelected =
                      scheduleFilterMode === 'day' && cell.iso === selectedDateISO;
                    const isToday = cell.iso === todayISO;
                    const isTomorrow = cell.iso === tomorrowISO;
                    const count = cell.appointments.length;

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        onClick={() => handleSelectCalendarDay(cell.iso)}
                        className={`h-16 p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                          isSelected
                            ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-teal-500/40'
                            : count > 0
                            ? 'bg-teal-50/40 border-teal-200/80 hover:border-teal-400 text-slate-900'
                            : 'bg-white border-slate-200/80 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span
                            className={`text-xs font-bold ${
                              isSelected
                                ? 'text-white'
                                : isToday
                                ? 'text-teal-700 underline'
                                : ''
                            }`}
                          >
                            {cell.day}
                          </span>
                          {isTomorrow && (
                            <span
                              className={`text-[9px] px-1 rounded font-bold ${
                                isSelected
                                  ? 'bg-teal-500 text-slate-950'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              Αύριο
                            </span>
                          )}
                        </div>

                        {count > 0 ? (
                          <div className="space-y-0.5">
                            <div
                              className={`text-[10px] font-bold truncate ${
                                isSelected ? 'text-teal-300' : 'text-teal-800'
                              }`}
                            >
                              {count} {count === 1 ? 'ραντεβού' : 'ραντ.'}
                            </div>
                            <div className="flex items-center gap-0.5">
                              {cell.appointments.slice(0, 4).map((a) => (
                                <span
                                  key={a.id}
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    a.status === 'confirmed' || a.status === 'filled_from_waitlist'
                                      ? 'bg-emerald-500'
                                      : a.status === 'cancelled'
                                      ? 'bg-rose-500'
                                      : 'bg-amber-400'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        ) : (
                          <span
                            className={`text-[10px] ${
                              isSelected ? 'text-slate-400' : 'text-slate-300'
                            }`}
                          >
                            —
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SELECTED DAY / ALL UPCOMING APPOINTMENTS TABLE */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900">
                        {scheduleFilterMode === 'day'
                          ? `Πρόγραμμα: ${formatGreekFullDate(selectedDateISO, todayISO, tomorrowISO)} (${selectedDateISO})`
                          : 'Όλα τα Επερχόμενα Ραντεβού Μήνα'}
                      </h3>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {displayedAppointments.length}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Κανονική ώρα άφιξης ασθενών • Πατήστε «Αποστολή SMS» για δοκιμή ειδοποίησης
                    </p>
                  </div>

                  {/* Filter Toggle: Selected Day vs All Month */}
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-semibold self-start">
                    <button
                      onClick={() => setScheduleFilterMode('day')}
                      className={`px-2.5 py-1 rounded-md transition ${
                        scheduleFilterMode === 'day'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Επιλεγμένη Μέρα
                    </button>
                    <button
                      onClick={() => setScheduleFilterMode('all')}
                      className={`px-2.5 py-1 rounded-md transition flex items-center gap-1 ${
                        scheduleFilterMode === 'all'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <ListFilter className="w-3.5 h-3.5" /> Όλος ο Μήνας
                    </button>
                  </div>
                </div>

                {/* Add Appointment Form (Supports any future date!) */}
                <form
                  onSubmit={handleAddAppointment}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200"
                >
                  <input
                    type="text"
                    placeholder="Ονοματεπώνυμο ασθενή *"
                    value={newAptName}
                    onChange={(e) => setNewAptName(e.target.value)}
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-teal-600"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Τηλέφωνο (+30 69...)"
                    value={newAptPhone}
                    onChange={(e) => setNewAptPhone(e.target.value)}
                    className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  />
                  <input
                    type="date"
                    value={newAptDateISO}
                    onChange={(e) => setNewAptDateISO(e.target.value)}
                    className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  />
                  <input
                    type="time"
                    value={newAptTime}
                    onChange={(e) => setNewAptTime(e.target.value)}
                    className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  />
                  <select
                    value={newAptService}
                    onChange={(e) => setNewAptService(e.target.value)}
                    className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    {specialty.services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.value}€)
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-teal-600 text-white hover:bg-teal-700"
                  >
                    <Plus className="w-3.5 h-3.5" /> Νέο Ραντεβού
                  </button>
                </form>

                {displayedAppointments.length === 0 ? (
                  <div className="text-center py-8 bg-slate-50/70 rounded-xl border border-dashed border-slate-200 space-y-1">
                    <div className="text-sm font-semibold text-slate-700">
                      Δεν υπάρχουν καταχωρημένα ραντεβού για αυτή τη μέρα
                    </div>
                    <p className="text-xs text-slate-500">
                      Χρησιμοποιήστε τη φόρμα από πάνω για να προσθέσετε ραντεβού σε αυτή την
                      ημερομηνία ή πατήστε «Όλος ο Μήνας».
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                          <th className="py-2.5 px-3">Ημερομηνία & Κανονική Ώρα</th>
                          <th className="py-2.5 px-3">Ασθενής</th>
                          <th className="py-2.5 px-3">Υπηρεσία</th>
                          <th className="py-2.5 px-3">Αξία</th>
                          <th className="py-2.5 px-3">Κατάσταση</th>
                          <th className="py-2.5 px-3 text-right">Αποστολή Ειδοποίησης</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {displayedAppointments.map((apt) => {
                          const dLabel = formatGreekFullDate(apt.dateISO, todayISO, tomorrowISO);
                          return (
                            <tr key={apt.id} className="hover:bg-slate-50">
                              <td className="py-3 px-3">
                                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-teal-600" />
                                  {dLabel}, {apt.time}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {apt.dateISO} •{' '}
                                  {apt.timeWindow === 'morning' ? 'Πρωί' : 'Απόγευμα'}
                                </div>
                              </td>
                              <td className="py-3 px-3">
                                <div className="font-medium text-slate-900">{apt.patientName}</div>
                                <div className="text-xs text-slate-400">{apt.patientPhone}</div>
                                {apt.previousSlotInfo && (
                                  <div className="text-[11px] text-indigo-600 font-medium mt-0.5">
                                    ↳ Μεταφέρθηκε από: {apt.previousSlotInfo}
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-3 text-slate-600">{apt.serviceName}</td>
                              <td className="py-3 px-3 font-semibold">{apt.value} €</td>
                              <td className="py-3 px-3">{getStatusBadge(apt.status)}</td>
                              <td className="py-3 px-3 text-right">
                                <button
                                  onClick={() => handleSendReminder(apt.id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800"
                                >
                                  <Send className="w-3 h-3 text-teal-400" /> Αποστολή SMS
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: SMART WAITLIST */}
          {activeTab === 'waitlist' && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-5">
              <div>
                <h3 className="font-bold text-slate-900">Έξυπνη Λίστα Αναμονής (Smart Waitlist)</h3>
                <p className="text-xs text-slate-500">
                  Εμφανίζει αν ο ασθενής έχει ήδη κλεισμένο ραντεβού για αργότερα και σε ποια ώρα επιθυμεί να το μεταφέρει
                </p>
              </div>

              <form
                onSubmit={handleAddWaitlist}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200"
              >
                <input
                  type="text"
                  placeholder="Ονοματεπώνυμο ασθενή *"
                  value={newWaitName}
                  onChange={(e) => setNewWaitName(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Τηλέφωνο (+30 69...) *"
                  value={newWaitPhone}
                  onChange={(e) => setNewWaitPhone(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  required
                />
                <select
                  value={newWaitService}
                  onChange={(e) => setNewWaitService(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {specialty.services.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Κλεισμένο για αργότερα (π.χ. Σε 2 εβδ., 18:00)"
                  value={newWaitExistingApt}
                  onChange={(e) => setNewWaitExistingApt(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <input
                  type="text"
                  placeholder="Ώρα που θέλει αλλαγή (π.χ. Πρωί 10:00–12:00)"
                  value={newWaitDesiredTime}
                  onChange={(e) => setNewWaitDesiredTime(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
                <select
                  value={newWaitWindow}
                  onChange={(e) => setNewWaitWindow(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="morning">Φίλτρο: Πρωί (09:00–14:30)</option>
                  <option value="afternoon">Φίλτρο: Απόγευμα (15:00–21:00)</option>
                  <option value="anytime">Φίλτρο: Οποιαδήποτε ώρα</option>
                </select>
                <select
                  value={newWaitPriority}
                  onChange={(e) => setNewWaitPriority(e.target.value)}
                  className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value={5}>Προτεραιότητα: 5/5 (Επείγον)</option>
                  <option value={4}>Προτεραιότητα: 4/5 (Υψηλή)</option>
                  <option value={3}>Προτεραιότητα: 3/5 (Κανονική)</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-teal-600 text-white hover:bg-teal-700"
                >
                  <Plus className="w-4 h-4" /> Προσθήκη στην Αναμονή
                </button>
              </form>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                      <th className="py-2.5 px-3">Προτ.</th>
                      <th className="py-2.5 px-3">Ασθενής & Υπηρεσία</th>
                      <th className="py-2.5 px-3">Κλεισμένο Ραντεβού (Αργότερα)</th>
                      <th className="py-2.5 px-3">Επιθυμητή Ώρα / Μεταφορά</th>
                      <th className="py-2.5 px-3">Κατάσταση</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {waitlist.map((w) => (
                      <tr key={w.id} className="hover:bg-slate-50">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-0.5 text-amber-500">
                            {Array.from({ length: w.priority }).map((_, idx) => (
                              <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-slate-900">{w.patientName}</div>
                          <div className="text-xs text-slate-400">{w.patientPhone}</div>
                          <div className="text-xs text-teal-700 font-medium mt-0.5">
                            {w.serviceName}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          {w.existingAppointment ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                              <Calendar className="w-3.5 h-3.5 text-amber-600" />
                              {w.existingAppointment}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 italic">
                              Χωρίς προγραμματισμένο (Νέο)
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-slate-800 text-xs flex items-center gap-1 mb-1">
                            <ArrowRightLeft className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                            <span>{w.desiredTimeText || getWindowLabel(w.preferredWindow)}</span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {(w.preferredDays || ['Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ']).map((d) => (
                              <span
                                key={d}
                                className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-teal-50 text-teal-700 border border-teal-200"
                              >
                                {d}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          {w.status === 'booked' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Μεταφέρθηκε
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                              Ενεργός στην Αναμονή
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: OVERVIEW & ROI */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-slate-900">Ανακτημένα Έσοδα ανά Μήνα (€)</h3>
                    <p className="text-xs text-slate-500">
                      Έσοδα από ακυρώσεις που καλύφθηκαν αυτόματα μέσω MedSlot
                    </p>
                  </div>
                  <span className="text-xs font-semibold bg-teal-50 text-teal-700 px-2.5 py-1 rounded-md border border-teal-200">
                    ROI: 18.5x
                  </span>
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={12} />
                      <YAxis axisLine={false} tickLine={false} fontSize={12} unit="€" />
                      <Tooltip
                        formatter={(val) => [`${val} €`, 'Ανακτημένα Έσοδα']}
                        contentStyle={{
                          borderRadius: '10px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px'
                        }}
                      />
                      <Bar dataKey="recovered" fill="#0d9488" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                <h3 className="font-bold text-slate-900 mb-1">Ζωντανή Ροή Αυτοματισμών</h3>
                <p className="text-xs text-slate-500 mb-4">
                  Καταγραφή ενεργειών σε πραγματικό χρόνο
                </p>
                <div className="space-y-3 overflow-y-auto max-h-56 pr-1">
                  {activityFeed.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-2.5 text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                    >
                      <span className="font-mono text-slate-400 shrink-0">{item.time}</span>
                      <span
                        className={
                          item.type === 'success'
                            ? 'text-emerald-800 font-medium'
                            : item.type === 'warning'
                            ? 'text-amber-800 font-medium'
                            : 'text-slate-700'
                        }
                      >
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Ρυθμίσεις Κλινικής & Προσαρμογή Ειδικότητας
                </h3>
                <p className="text-xs text-slate-500">
                  Η αρχιτεκτονική του MedSlot προσαρμόζεται αυτόματα σε κάθε ιατρική ειδικότητα
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Επωνυμία Ιατρείου / Κλινικής
                  </label>
                  <input
                    type="text"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Υπεύθυνος Ιατρός
                  </label>
                  <input
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Ενεργές Υπηρεσίες & Μέση Αξία Επίσκεψης ({specialty.label})
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {specialty.services.map((srv) => (
                    <div
                      key={srv.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">{srv.name}</div>
                        <div className="text-slate-500">Διάρκεια: {srv.duration} λεπτά</div>
                      </div>
                      <span className="font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded border border-teal-200">
                        {srv.value} €
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT 4 COLS: INTERACTIVE MOBILE SIMULATOR */}
        <div className="xl:col-span-4 flex flex-col items-center">
          <div className="w-full max-w-[390px] bg-slate-900 rounded-[2.5rem] p-3.5 shadow-2xl border-4 border-slate-800 sticky top-20">
            <div className="w-28 h-5 bg-slate-950 rounded-full mx-auto mb-3 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-slate-800" />
            </div>

            <div className="bg-slate-800 p-1 rounded-xl grid grid-cols-2 gap-1 mb-3 text-[11px] font-semibold">
              <button
                onClick={() => setPhoneScreen('sms_reminder')}
                className={`py-1.5 px-2 rounded-lg transition ${
                  phoneScreen === 'sms_reminder' || phoneScreen === 'patient_landing'
                    ? 'bg-teal-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                1. Κινητό Ασθενή
              </button>
              <button
                onClick={() => setPhoneScreen('waitlist_sms')}
                className={`py-1.5 px-2 rounded-lg transition relative ${
                  phoneScreen === 'waitlist_sms' || phoneScreen === 'waitlist_claimed'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                2. Λίστα Αναμονής
                {openSlot && openSlot.status === 'open' && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                )}
              </button>
            </div>

            {/* PHONE SCREEN CONTENT */}
            <div className="bg-white rounded-[1.8rem] min-h-[530px] p-4 flex flex-col justify-between overflow-hidden text-slate-900">
              {/* SCREEN A: SMS REMINDER */}
              {phoneScreen === 'sms_reminder' && activeApt && (
                <div className="space-y-4">
                  <div className="text-center border-b border-slate-100 pb-3">
                    <div className="w-10 h-10 rounded-full bg-slate-200 mx-auto flex items-center justify-center font-bold text-slate-600 text-xs mb-1">
                      SMS
                    </div>
                    <div className="text-xs font-bold text-slate-800">{clinicName}</div>
                    <div className="text-[10px] text-slate-400">Μήνυμα Υπενθύμισης • Τώρα</div>
                  </div>

                  <div className="bg-slate-100 p-3.5 rounded-2xl rounded-tl-none text-xs leading-relaxed text-slate-800 space-y-2 shadow-sm">
                    <p>
                      Καλησπέρα <strong>{activeApt.patientName}</strong>, σας υπενθυμίζουμε το
                      ραντεβού σας στο <strong>{clinicName}</strong> ({doctorName}) για{' '}
                      <strong>
                        {activeAptDateLabel} στις {activeApt.time}
                      </strong>{' '}
                      ({activeApt.serviceName}).
                    </p>
                    <p className="text-slate-600">
                      Παρακαλούμε επιβεβαιώστε ή ενημερώστε μας με 1 κλικ:
                    </p>
                    <button
                      onClick={() => setPhoneScreen('patient_landing')}
                      className="w-full mt-2 py-2.5 px-3 rounded-xl bg-teal-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-teal-700 transition shadow"
                    >
                      Άνοιγμα Συνδέσμου Επιβεβαίωσης <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-[11px] text-blue-800">
                    <strong>Tip:</strong> Επιλέξτε οποιαδήποτε μέρα στο ημερολόγιο αριστερά και
                    πατήστε <strong>«Αποστολή SMS»</strong> για να το δοκιμάσετε!
                  </div>
                </div>
              )}

              {/* SCREEN B: PATIENT 1-CLICK LANDING PAGE */}
              {phoneScreen === 'patient_landing' && activeApt && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <span className="text-xs font-bold text-teal-700">{clinicName}</span>
                    <button
                      onClick={() => setPhoneScreen('sms_reminder')}
                      className="text-[11px] text-slate-400 hover:text-slate-600"
                    >
                      ← Πίσω στο SMS
                    </button>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1">
                    <div className="text-[11px] text-slate-400 uppercase font-semibold">
                      Στοιχεία Ραντεβού
                    </div>
                    <div className="text-sm font-bold text-slate-900">{activeApt.patientName}</div>
                    <div className="text-xs text-slate-600">
                      📅 Κανονική ώρα: {activeAptDateLabel} στις <strong>{activeApt.time}</strong>
                    </div>
                    <div className="text-xs text-slate-600">🩺 {activeApt.serviceName}</div>
                  </div>

                  {activeApt.status === 'confirmed' ? (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center space-y-2">
                      <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                      <div className="font-bold text-emerald-900 text-sm">
                        Το ραντεβού σας επιβεβαιώθηκε!
                      </div>
                      <p className="text-xs text-emerald-700">
                        Σας περιμένουμε {activeAptDateLabel} στις {activeApt.time}.
                      </p>
                    </div>
                  ) : activeApt.status === 'cancelled' ? (
                    <div className="space-y-2.5">
                      <div className="bg-rose-50 border border-rose-200 rounded-xl p-2.5 text-center">
                        <div className="font-bold text-rose-900 text-xs">
                          ❌ Το ραντεβού ακυρώθηκε
                        </div>
                        <p className="text-[11px] text-rose-700">
                          Η θέση αποδεσμεύτηκε για τη λίστα αναμονής.
                        </p>
                      </div>

                      {cancelStep === 'ask' && (
                        <div className="bg-teal-50 border border-teal-200 rounded-2xl p-3.5 space-y-2.5">
                          <div className="flex items-start gap-2">
                            <CalendarDays className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                            <div>
                              <div className="font-bold text-teal-950 text-xs">
                                Θέλετε να μπείτε στη λίστα αναμονής αυτή την εβδομάδα;
                              </div>
                              <p className="text-[11px] text-teal-800 mt-0.5">
                                Αν αδειάσει κάποια θέση τις μέρες και ώρες που σας βολεύουν, θα
                                ειδοποιηθείτε πρώτοι με SMS.
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <button
                              onClick={() => setCancelStep('select_prefs')}
                              className="py-2 px-3 rounded-xl bg-teal-600 text-white font-bold text-xs hover:bg-teal-700 transition"
                            >
                              Ναι, θέλω
                            </button>
                            <button
                              onClick={() => setPhoneScreen('waitlist_sms')}
                              className="py-2 px-3 rounded-xl bg-white border border-slate-300 text-slate-600 font-semibold text-xs hover:bg-slate-50"
                            >
                              Όχι, ευχαριστώ
                            </button>
                          </div>
                        </div>
                      )}

                      {cancelStep === 'select_prefs' && (
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-3">
                          <div>
                            <div className="text-[11px] font-bold text-slate-800 mb-1.5">
                              1. Ποιες μέρες αυτή την εβδομάδα;
                            </div>
                            <div className="grid grid-cols-5 gap-1">
                              {WEEK_DAYS.map((d) => {
                                const active = optInDays.includes(d.id);
                                return (
                                  <button
                                    key={d.id}
                                    type="button"
                                    onClick={() => toggleOptInDay(d.id)}
                                    className={`py-1.5 rounded-lg text-[11px] font-bold border transition ${
                                      active
                                        ? 'bg-teal-600 text-white border-teal-600'
                                        : 'bg-white text-slate-600 border-slate-300'
                                    }`}
                                  >
                                    {d.id}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-bold text-slate-800 mb-1.5">
                              2. Σε ποιον χρονικό ορίζοντα;
                            </div>
                            <div className="space-y-1.5">
                              {[
                                { id: 'morning', label: '🌅 Πρωί (09:00 – 14:30)' },
                                { id: 'afternoon', label: '🌆 Απόγευμα (15:00 – 21:00)' },
                                { id: 'anytime', label: '🕒 Οποιαδήποτε ώρα' }
                              ].map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => setOptInWindow(opt.id)}
                                  className={`w-full py-1.5 px-2.5 rounded-lg text-left text-[11px] font-semibold border flex items-center justify-between ${
                                    optInWindow === opt.id
                                      ? 'bg-slate-900 text-white border-slate-900'
                                      : 'bg-white text-slate-700 border-slate-200'
                                  }`}
                                >
                                  <span>{opt.label}</span>
                                  {optInWindow === opt.id && (
                                    <Check className="w-3.5 h-3.5 text-teal-400" />
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>

                          <button
                            onClick={handleEnrollCancellingPatient}
                            className="w-full py-2.5 rounded-xl bg-teal-600 text-white font-bold text-xs hover:bg-teal-700 transition shadow"
                          >
                            Καταχώρηση στη Λίστα Αναμονής
                          </button>
                        </div>
                      )}

                      {cancelStep === 'enrolled' && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-center space-y-2">
                          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                          <div className="font-bold text-emerald-950 text-xs">
                            Μπήκατε στη λίστα αναμονής!
                          </div>
                          <p className="text-[11px] text-emerald-800">
                            Μέρες: <strong>{optInDays.join(', ')}</strong> •{' '}
                            <strong>{getWindowLabel(optInWindow)}</strong>
                          </p>
                          <button
                            onClick={() => setPhoneScreen('waitlist_sms')}
                            className="w-full mt-1 py-2 px-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs"
                          >
                            Δείτε το SMS που έφυγε στους επόμενους →
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5 pt-2">
                      <button
                        onClick={() => handlePatientConfirm(activeApt.id)}
                        className="w-full py-3 px-4 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-emerald-700 transition shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" /> ✅ Επιβεβαίωση Ραντεβού
                      </button>
                      <button
                        onClick={() => handlePatientCancel(activeApt.id)}
                        className="w-full py-3 px-4 rounded-xl bg-white border-2 border-rose-200 text-rose-700 font-bold text-xs flex items-center justify-center gap-2 hover:bg-rose-50 transition"
                      >
                        <XCircle className="w-4 h-4" /> ❌ Ακύρωση / Αλλαγή
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* SCREEN C: WAITLIST CANDIDATE RECEIVES BLAST SMS */}
              {phoneScreen === 'waitlist_sms' && (
                <div className="space-y-4">
                  <div className="text-center border-b border-slate-100 pb-2.5">
                    <div className="text-xs font-bold text-slate-800">Κινητό Ασθενή Αναμονής</div>
                    <select
                      value={selectedWaitlistCandidateId}
                      onChange={(e) => setSelectedWaitlistCandidateId(e.target.value)}
                      className="mt-1 text-[11px] bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 font-medium"
                    >
                      {waitlist.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.patientName} (Προτ. {w.priority}/5)
                        </option>
                      ))}
                    </select>
                  </div>

                  {!openSlot ? (
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center space-y-2 my-auto">
                      <Clock className="w-8 h-8 text-slate-400 mx-auto" />
                      <div className="text-xs font-bold text-slate-700">
                        Δεν υπάρχει ανοιχτό κενό αυτή τη στιγμή
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Πηγαίνετε στην καρτέλα <strong>«1. Κινητό Ασθενή»</strong> και πατήστε{' '}
                        <strong>Ακύρωση</strong> για να δείτε πώς ενεργοποιείται αυτόματα η λίστα
                        αναμονής!
                      </p>
                    </div>
                  ) : (
                    <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl rounded-tl-none text-xs space-y-2.5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-900">⚡ Έκτακτη Διαθεσιμότητα</span>
                        <span className="text-[10px] bg-amber-200/70 text-amber-900 px-1.5 py-0.5 rounded font-semibold">
                          First-Come
                        </span>
                      </div>
                      <p className="text-slate-800 leading-relaxed">
                        Γεια σας <strong>{selectedCandidate?.patientName}</strong>! Μόλις άδειασε
                        θέση στο <strong>{clinicName}</strong> για{' '}
                        <strong>
                          {openSlot.dateLabel} στις {openSlot.time}
                        </strong>{' '}
                        ({openSlot.serviceName}).
                      </p>
                      {selectedCandidate?.existingAppointment && (
                        <p className="text-[11px] text-amber-900 bg-amber-100/80 px-2.5 py-1.5 rounded-lg">
                          Το τρέχον ραντεβού σας ({selectedCandidate.existingAppointment}) θα
                          μεταφερθεί αυτόματα.
                        </p>
                      )}
                      {openSlot.status === 'open' ? (
                        <button
                          onClick={() => handleClaimSlot(selectedCandidate.id)}
                          className="w-full py-2.5 px-3 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-800 transition shadow"
                        >
                          ⚡ Κράτηση Θέσης Τώρα
                        </button>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-slate-200 text-slate-700 text-[11px] font-semibold text-center">
                          Η θέση κατοχυρώθηκε από: {openSlot.claimedBy}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* SCREEN D: WAITLIST SLOT CLAIMED SUCCESS */}
              {phoneScreen === 'waitlist_claimed' && openSlot && (
                <div className="space-y-4 my-auto text-center">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-base text-slate-900">
                      Η θέση κατοχυρώθηκε!
                    </h4>
                    <p className="text-xs text-slate-600">
                      Ο/Η <strong>{openSlot.claimedBy}</strong> έκλεισε αυτόματα το ραντεβού{' '}
                      <strong>
                        {openSlot.dateLabel} στις {openSlot.time}
                      </strong>
                      .
                    </p>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800 font-medium">
                    + {openSlot.value} € προστέθηκαν στα Ανακτημένα Έσοδα του ιατρείου!
                  </div>
                  <button
                    onClick={() => {
                      setAppointments(buildInitialAppointments(today));
                      setWaitlist(INITIAL_WAITLIST);
                      setOpenSlot(null);
                      setCancelStep('ask');
                      setPhoneScreen('sms_reminder');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 pt-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Επαναφορά Demo
                  </button>
                </div>
              )}

              <div className="pt-3">
                <div className="w-24 h-1 bg-slate-300 rounded-full mx-auto" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
