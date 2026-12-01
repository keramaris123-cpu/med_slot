import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Users,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  Smartphone,
  Send,
  Plus,
  RotateCcw,
  Settings,
  Bell,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Star,
  Phone,
  Trash2,
  Zap,
  ChevronRight,
  Activity,
  Award,
  Stethoscope,
  Sliders,
  MessageSquare,
  Lock
} from 'lucide-react';

// ============================================================================
// SPECIALTY CONFIGURATIONS & DEFAULT DATA (MULTI-SPECIALTY READY)
// ============================================================================
const SPECIALTY_PRESETS = {
  dental: {
    id: 'dental',
    label: 'Οδοντιατρείο (Dental)',
    defaultClinicName: 'Οδοντιατρικό Κέντρο Αθηνών — Δρ. Παπαδόπουλος',
    avgVisitValue: 65,
    services: [
      { id: 'd1', name: 'Καθαρισμός & Φθορίωση', duration: 45, value: 50 },
      { id: 'd2', name: 'Σφράγισμα Σύνθετης Ρητίνης', duration: 60, value: 70 },
      { id: 'd3', name: 'Ενδοδοντική Θεραπεία (Απονεύρωση)', duration: 75, value: 140 },
      { id: 'd4', name: 'Λεύκανση Δοντιών Laser', duration: 60, value: 180 },
      { id: 'd5', name: 'Διαγνωστικός Έλεγχος', duration: 30, value: 40 }
    ]
  },
  dermatology: {
    id: 'dermatology',
    label: 'Δερματολογικό Ιατρείο',
    defaultClinicName: 'DermaCare Clinic — Δρ. Κωνσταντίνου',
    avgVisitValue: 80,
    services: [
      { id: 'der1', name: 'Χαρτογράφηση Σπίλων', duration: 45, value: 80 },
      { id: 'der2', name: 'Laser Αποτρίχωση', duration: 45, value: 90 },
      { id: 'der3', name: 'Θεραπεία Ακμής / Καθαρισμός', duration: 60, value: 75 },
      { id: 'der4', name: 'Κλινική Εξέταση', duration: 30, value: 60 }
    ]
  },
  physiotherapy: {
    id: 'physiotherapy',
    label: 'Φυσικοθεραπευτήριο',
    defaultClinicName: 'PhysioMotion Κέντρο Αποκατάστασης',
    avgVisitValue: 45,
    services: [
      { id: 'ph1', name: 'Συνεδρία Φυσικοθεραπείας', duration: 45, value: 45 },
      { id: 'ph2', name: 'Αποκατάσταση Αθλητικών Κακώσεων', duration: 60, value: 55 },
      { id: 'ph3', name: 'Θεραπευτική Μάλαξη & Manual Therapy', duration: 45, value: 50 }
    ]
  },
  pediatrics: {
    id: 'pediatrics',
    label: 'Παιδιατρικό Ιατρείο',
    defaultClinicName: 'Παιδιατρικό Ιατρείο — Δρ. Αλεξίου',
    avgVisitValue: 50,
    services: [
      { id: 'ped1', name: 'Παιδιατρικός Έλεγχος & Ανάπτυξη', duration: 30, value: 50 },
      { id: 'ped2', name: 'Εμβολιασμός', duration: 20, value: 50 },
      { id: 'ped3', name: 'Επείγον Περιστατικό', duration: 30, value: 60 }
    ]
  }
};

const INITIAL_APPOINTMENTS = [
  {
    id: 'apt-101',
    patientName: 'Γεώργιος Αντωνίου',
    patientPhone: '+30 694 512 8890',
    serviceName: 'Καθαρισμός & Φθορίωση',
    date: 'Αύριο',
    time: '10:30',
    timeWindow: 'morning',
    value: 50,
    status: 'reminder_sent', // scheduled | reminder_sent | confirmed | cancelled | filled_from_waitlist
    token: 'tok-8841a'
  },
  {
    id: 'apt-102',
    patientName: 'Μαρία Καραγιάννη',
    patientPhone: '+30 697 234 1102',
    serviceName: 'Σφράγισμα Σύνθετης Ρητίνης',
    date: 'Αύριο',
    time: '12:00',
    timeWindow: 'morning',
    value: 70,
    status: 'confirmed',
    token: 'tok-9921b'
  },
  {
    id: 'apt-103',
    patientName: 'Δημήτρης Οικονόμου',
    patientPhone: '+30 698 776 5432',
    serviceName: 'Ενδοδοντική Θεραπεία (Απονεύρωση)',
    date: 'Αύριο',
    time: '17:30',
    timeWindow: 'afternoon',
    value: 140,
    status: 'scheduled',
    token: 'tok-3310c'
  },
  {
    id: 'apt-104',
    patientName: 'Ελένη Βλάχου',
    patientPhone: '+30 693 901 2245',
    serviceName: 'Λεύκανση Δοντιών Laser',
    date: 'Αύριο',
    time: '19:00',
    timeWindow: 'afternoon',
    value: 180,
    status: 'scheduled',
    token: 'tok-4452d'
  },
  {
    id: 'apt-105',
    patientName: 'Κωνσταντίνος Μπέλλος',
    patientPhone: '+30 695 443 1987',
    serviceName: 'Διαγνωστικός Έλεγχος',
    date: 'Μεθαύριο',
    time: '11:00',
    timeWindow: 'morning',
    value: 40,
    status: 'confirmed',
    token: 'tok-7712e'
  }
];

const INITIAL_WAITLIST = [
  {
    id: 'wl-201',
    patientName: 'Σοφία Παπαγεωργίου',
    patientPhone: '+30 694 881 0091',
    desiredService: 'Καθαρισμός & Φθορίωση',
    timeWindow: 'morning', // morning | afternoon | anytime
    priority: 5,
    status: 'active', // active | notified | booked
    notes: 'Επείγει πριν από ταξίδι'
  },
  {
    id: 'wl-202',
    patientName: 'Νικόλαος Τσακίρης',
    patientPhone: '+30 697 665 3321',
    desiredService: 'Οποιαδήποτε Θεραπεία',
    timeWindow: 'anytime',
    priority: 4,
    status: 'active',
    notes: 'Εργάζεται κοντά στο ιατρείο'
  },
  {
    id: 'wl-203',
    patientName: 'Αικατερίνη Λάμπρου',
    patientPhone: '+30 698 112 7789',
    desiredService: 'Ενδοδοντική Θεραπεία (Απονεύρωση)',
    timeWindow: 'afternoon',
    priority: 5,
    status: 'active',
    notes: 'Ήπια ενόχληση, θέλει άμεσο ραντεβού'
  },
  {
    id: 'wl-204',
    patientName: 'Παναγιώτης Ζερβός',
    patientPhone: '+30 693 554 9012',
    desiredService: 'Σφράγισμα Σύνθετης Ρητίνης',
    timeWindow: 'morning',
    priority: 3,
    status: 'active',
    notes: ''
  }
];

const INITIAL_LOGS = [
  {
    id: 'log-1',
    time: 'Πριν 18 λεπτά',
    type: 'confirmed',
    text: 'Η Μαρία Καραγιάννη επιβεβαίωσε το αυριανό ραντεβού (12:00) με 1-κλικ.'
  },
  {
    id: 'log-2',
    time: 'Πριν 42 λεπτά',
    type: 'reminder',
    text: 'Εστάλη αυτόματο SMS υπενθύμισης στον Γεώργιο Αντωνίου (Αύριο, 10:30).'
  },
  {
    id: 'log-3',
    time: 'Χθες, 18:15',
    type: 'filled',
    text: 'Καλύφθηκε κενό 70€ από τη Λίστα Αναμονής σε 6 λεπτά!'
  }
];

const MONTHLY_STATS = [
  { month: 'Ιούλ', recovered: 840, prevented: 620 },
  { month: 'Αύγ', recovered: 690, prevented: 510 },
  { month: 'Σεπ', recovered: 1120, prevented: 890 },
  { month: 'Οκτ', recovered: 1280, prevented: 960 },
  { month: 'Νοέ', recovered: 1390, prevented: 1050 },
  { month: 'Δεκ (Τρέχων)', recovered: 1440, prevented: 1140 }
];

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Persistent State with localStorage fallback
  const [specialty, setSpecialty] = useState(() => {
    return localStorage.getItem('medslot_specialty') || 'dental';
  });

  const [clinicName, setClinicName] = useState(() => {
    return (
      localStorage.getItem('medslot_clinic_name') ||
      SPECIALTY_PRESETS.dental.defaultClinicName
    );
  });

  const [senderId, setSenderId] = useState(() => {
    return localStorage.getItem('medslot_sender_id') || 'MedSlot';
  });

  const [reminderTemplate, setReminderTemplate] = useState(() => {
    return (
      localStorage.getItem('medslot_tpl_reminder') ||
      'Υπενθύμιση από {clinic_name}: Έχετε ραντεβού ({service}) {date} στις {time}. Επιβεβαιώστε ή ακυρώστε εδώ: {link}'
    );
  });

  const [waitlistTemplate, setWaitlistTemplate] = useState(() => {
    return (
      localStorage.getItem('medslot_tpl_waitlist') ||
      '{clinic_name}: Άνοιξε έκτακτη θέση {date} στις {time} ({service})! Κλείστε την πρώτοι εδώ: {link}'
    );
  });

  const [appointments, setAppointments] = useState(() => {
    try {
      const saved = localStorage.getItem('medslot_appointments');
      return saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
    } catch {
      return INITIAL_APPOINTMENTS;
    }
  });

  const [waitlist, setWaitlist] = useState(() => {
    try {
      const saved = localStorage.getItem('medslot_waitlist');
      return saved ? JSON.parse(saved) : INITIAL_WAITLIST;
    } catch {
      return INITIAL_WAITLIST;
    }
  });

  const [baseRecoveredRevenue, setBaseRecoveredRevenue] = useState(() => {
    const saved = localStorage.getItem('medslot_base_revenue');
    return saved ? Number(saved) : 1440;
  });

  const [baseFilledCount, setBaseFilledCount] = useState(() => {
    const saved = localStorage.getItem('medslot_base_filled');
    return saved ? Number(saved) : 22;
  });

  const [activityLogs, setActivityLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('medslot_logs');
      return saved ? JSON.parse(saved) : INITIAL_LOGS;
    } catch {
      return INITIAL_LOGS;
    }
  });

  // Navigation & UI States
  const [activeTab, setActiveTab] = useState('overview'); // overview | appointments | waitlist | settings
  const [phoneTab, setPhoneTab] = useState('patient'); // patient | waitlist
  const [phoneScreen, setPhoneScreen] = useState('inbox'); // inbox | action_page | claim_page
  const [activePatientAptId, setActivePatientAptId] = useState('apt-101');
  const [openSlot, setOpenSlot] = useState(null); // { id, appointmentId, date, time, serviceName, value, status: 'open' | 'claimed', claimedByName, notifiedCandidates: [] }
  const [selectedWaitlistCandidateId, setSelectedWaitlistCandidateId] = useState(null);
  const [raceConditionAlert, setRaceConditionAlert] = useState(null);
  const [toastNotification, setToastNotification] = useState(null);

  // Forms State
  const [showNewAptForm, setShowNewAptForm] = useState(false);
  const [newApt, setNewApt] = useState({
    patientName: '',
    patientPhone: '+30 69',
    serviceName: SPECIALTY_PRESETS.dental.services[0].name,
    date: 'Αύριο',
    time: '11:30',
    value: 50
  });

  const [newWl, setNewWl] = useState({
    patientName: '',
    patientPhone: '+30 69',
    desiredService: 'Οποιαδήποτε Θεραπεία',
    timeWindow: 'anytime',
    priority: 4,
    notes: ''
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('medslot_specialty', specialty);
    localStorage.setItem('medslot_clinic_name', clinicName);
    localStorage.setItem('medslot_sender_id', senderId);
    localStorage.setItem('medslot_tpl_reminder', reminderTemplate);
    localStorage.setItem('medslot_tpl_waitlist', waitlistTemplate);
    localStorage.setItem('medslot_appointments', JSON.stringify(appointments));
    localStorage.setItem('medslot_waitlist', JSON.stringify(waitlist));
    localStorage.setItem('medslot_base_revenue', String(baseRecoveredRevenue));
    localStorage.setItem('medslot_base_filled', String(baseFilledCount));
    localStorage.setItem('medslot_logs', JSON.stringify(activityLogs));
  }, [
    specialty,
    clinicName,
    senderId,
    reminderTemplate,
    waitlistTemplate,
    appointments,
    waitlist,
    baseRecoveredRevenue,
    baseFilledCount,
    activityLogs
  ]);

  // Helper: Show non-blocking Toast
  const triggerToast = (title, message, type = 'teal') => {
    setToastNotification({ title, message, type });
    setTimeout(() => {
      setToastNotification(null);
    }, 4500);
  };

  // Helper: Add Activity Log
  const addLog = (type, text) => {
    setActivityLogs((prev) => [
      { id: 'log-' + Date.now(), time: 'Μόλις τώρα', type, text },
      ...prev.slice(0, 14)
    ]);
  };

  // Switch Specialty Handler
  const handleSpecialtyChange = (newSpecKey) => {
    const preset = SPECIALTY_PRESETS[newSpecKey];
    if (!preset) return;
    setSpecialty(newSpecKey);
    setClinicName(preset.defaultClinicName);
    setNewApt((prev) => ({
      ...prev,
      serviceName: preset.services[0].name,
      value: preset.services[0].value
    }));
    triggerToast(
      'Αλλαγή Ειδικότητας',
      `Το σύστημα προσαρμόστηκε σε: ${preset.label}`,
      'teal'
    );
  };

  // Reset Demo Data
  const handleResetDemo = () => {
    localStorage.clear();
    setSpecialty('dental');
    setClinicName(SPECIALTY_PRESETS.dental.defaultClinicName);
    setSenderId('MedSlot');
    setAppointments(INITIAL_APPOINTMENTS);
    setWaitlist(INITIAL_WAITLIST);
    setBaseRecoveredRevenue(1440);
    setBaseFilledCount(22);
    setActivityLogs(INITIAL_LOGS);
    setOpenSlot(null);
    setActivePatientAptId('apt-101');
    setPhoneTab('patient');
    setPhoneScreen('inbox');
    setRaceConditionAlert(null);
    triggerToast(
      'Επαναφορά Δεδομένων',
      'Όλα τα δοκιμαστικά ραντεβού και η λίστα αναμονής επανήλθαν.',
      'slate'
    );
  };

  // ============================================================================
  // CORE WORKFLOW 1: SEND REMINDER TO VIRTUAL PHONE
  // ============================================================================
  const handleSendReminder = (aptId) => {
    const targetApt = appointments.find((a) => a.id === aptId);
    if (!targetApt) return;

    setAppointments((prev) =>
      prev.map((a) =>
        a.id === aptId && a.status === 'scheduled'
          ? { ...a, status: 'reminder_sent' }
          : a
      )
    );

    setActivePatientAptId(aptId);
    setPhoneTab('patient');
    setPhoneScreen('inbox');
    addLog(
      'reminder',
      `Εστάλη SMS υπενθύμισης στον/στην ${targetApt.patientName} (${targetApt.date}, ${targetApt.time}).`
    );
    triggerToast(
      '📱 SMS Εστάλη στο Κινητό!',
      `Δείτε το μήνυμα του/της ${targetApt.patientName} στον Προσομοιωτή δεξιά.`,
      'blue'
    );
  };

  // ============================================================================
  // CORE WORKFLOW 2: PATIENT CLICKS CONFIRM OR CANCEL ON VIRTUAL PHONE
  // ============================================================================
  const handlePatientConfirm = (aptId) => {
    const targetApt = appointments.find((a) => a.id === aptId);
    if (!targetApt) return;

    setAppointments((prev) =>
      prev.map((a) => (a.id === aptId ? { ...a, status: 'confirmed' } : a))
    );
    addLog(
      'confirmed',
      `Ο/Η ${targetApt.patientName} επιβεβαίωσε το ραντεβού (${targetApt.date}, ${targetApt.time}).`
    );
    triggerToast(
      '✅ Ραντεβού Επιβεβαιώθηκε',
      `Το πρόγραμμα ενημερώθηκε αυτόματα για τον/την ${targetApt.patientName}.`,
      'emerald'
    );
  };

  const handlePatientCancel = (aptId) => {
    const targetApt = appointments.find((a) => a.id === aptId);
    if (!targetApt) return;

    // 1. Mark appointment as cancelled
    setAppointments((prev) =>
      prev.map((a) => (a.id === aptId ? { ...a, status: 'cancelled' } : a))
    );

    addLog(
      'cancelled',
      `ΑΚΥΡΩΣΗ: Ο/Η ${targetApt.patientName} ακύρωσε το ραντεβού (${targetApt.date}, ${targetApt.time}).`
    );

    // 2. Find matching active waitlist patients (smart matching by time window + priority)
    const matchingCandidates = waitlist
      .filter(
        (w) =>
          w.status === 'active' &&
          (w.timeWindow === 'anytime' || w.timeWindow === targetApt.timeWindow)
      )
      .sort((a, b) => b.priority - a.priority);

    // Fallback to any active waitlist patient if no strict time match
    const finalCandidates =
      matchingCandidates.length > 0
        ? matchingCandidates
        : waitlist
            .filter((w) => w.status === 'active')
            .sort((a, b) => b.priority - a.priority);

    const notifiedIds = finalCandidates.map((c) => c.id);

    // 3. Update waitlist candidates status to 'notified'
    if (notifiedIds.length > 0) {
      setWaitlist((prev) =>
        prev.map((w) =>
          notifiedIds.includes(w.id) ? { ...w, status: 'notified' } : w
        )
      );
    }

    // 4. Create Open Slot for Race-Condition-Safe Claiming
    const newSlot = {
      id: 'slot-' + Date.now(),
      appointmentId: targetApt.id,
      date: targetApt.date,
      time: targetApt.time,
      serviceName: targetApt.serviceName,
      value: targetApt.value,
      status: 'open',
      claimedByName: null,
      notifiedCandidates: finalCandidates
    };

    setOpenSlot(newSlot);
    setRaceConditionAlert(null);

    if (finalCandidates.length > 0) {
      setSelectedWaitlistCandidateId(finalCandidates[0].id);
      addLog(
        'blast',
        `Αυτόματο SMS Blast σε ${finalCandidates.length} ασθενείς της Λίστας Αναμονής για το κενό (${targetApt.date}, ${targetApt.time}).`
      );
      triggerToast(
        '⚡ Ενεργοποιήθηκε η Λίστα Αναμονής!',
        `Εστάλησαν ${finalCandidates.length} SMS. Αλλάξτε στην καρτέλα «Κινητό Αναμονής» για να κλείσετε τη θέση!`,
        'amber'
      );
    } else {
      triggerToast(
        '❌ Ραντεβού Ακυρώθηκε',
        'Δεν υπάρχουν ενεργοί ασθενείς στη λίστα αναμονής αυτή τη στιγμή.',
        'red'
      );
    }
  };

  // ============================================================================
  // CORE WORKFLOW 3: ATOMIC WAITLIST SLOT CLAIMING (FIRST-CLICK-WINS)
  // ============================================================================
  const handleClaimSlot = (candidateId) => {
    if (!openSlot) return;

    // Atomic check: prevent double booking
    if (openSlot.status === 'claimed') {
      setRaceConditionAlert(
        `Δυστυχώς η θέση μόλις κατοχυρώθηκε από τον/την ${openSlot.claimedByName}. Θα σας ειδοποιήσουμε πρώτους στην επόμενη διαθεσιμότητα!`
      );
      return;
    }

    const winner = waitlist.find((w) => w.id === candidateId);
    if (!winner) return;

    // 1. Lock the open slot
    setOpenSlot((prev) => ({
      ...prev,
      status: 'claimed',
      claimedByName: winner.patientName
    }));

    // 2. Update appointment with the new patient & filled status
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === openSlot.appointmentId
          ? {
              ...a,
              patientName: winner.patientName,
              patientPhone: winner.patientPhone,
              status: 'filled_from_waitlist'
            }
          : a
      )
    );

    // 3. Mark winner as 'booked' and reset other notified candidates back to 'active'
    setWaitlist((prev) =>
      prev.map((w) => {
        if (w.id === winner.id) return { ...w, status: 'booked' };
        if (w.status === 'notified') return { ...w, status: 'active' };
        return w;
      })
    );

    // 4. Increment Recovered Revenue & Filled Slots KPIs
    setBaseRecoveredRevenue((prev) => prev + openSlot.value);
    setBaseFilledCount((prev) => prev + 1);

    addLog(
      'filled',
      `ΑΝΑΚΤΗΣΗ +${openSlot.value}€: Ο/Η ${winner.patientName} έκλεισε το κενό (${openSlot.date}, ${openSlot.time})!`
    );

    triggerToast(
      `🎉 Ανακτήθηκαν +${openSlot.value}€!`,
      `Ο/Η ${winner.patientName} κατοχύρωσε τη θέση (${openSlot.date}, ${openSlot.time}).`,
      'emerald'
    );
  };

  // Simulate another waitlist patient clicking 50ms later
  const handleSimulateRaceCondition = () => {
    if (!openSlot || openSlot.status !== 'claimed') return;
    setRaceConditionAlert(
      `🔒 Προστασία Διπλοκράτησης (Atomic Lock): Δεύτερος ασθενής πάτησε το link 0.2 δευτερόλεπτα αργότερα και έλαβε μήνυμα ότι η θέση κατοχυρώθηκε ήδη στον/στην ${openSlot.claimedByName}.`
    );
  };

  // ============================================================================
  // ADD APPOINTMENT & ADD WAITLIST HANDLERS
  // ============================================================================
  const handleAddAppointment = (e) => {
    e.preventDefault();
    if (!newApt.patientName.trim()) return;
    const hourNum = parseInt(newApt.time.split(':')[0] || '10', 10);
    const timeWindow = hourNum < 15 ? 'morning' : 'afternoon';
    const created = {
      id: 'apt-' + Date.now(),
      patientName: newApt.patientName.trim(),
      patientPhone: newApt.patientPhone.trim() || '+30 690 000 0000',
      serviceName: newApt.serviceName,
      date: newApt.date,
      time: newApt.time,
      timeWindow,
      value: Number(newApt.value) || 50,
      status: 'scheduled',
      token: 'tok-' + Math.random().toString(36).substring(2, 7)
    };
    setAppointments((prev) => [created, ...prev]);
    setNewApt((prev) => ({ ...prev, patientName: '', patientPhone: '+30 69' }));
    setShowNewAptForm(false);
    addLog(
      'reminder',
      `Νέο ραντεβού καταχωρήθηκε: ${created.patientName} (${created.date}, ${created.time}).`
    );
    triggerToast(
      'Προστέθηκε Νέο Ραντεβού',
      `Πατήστε «Αποστολή SMS» στη σειρά του/της ${created.patientName} για δοκιμή!`,
      'teal'
    );
  };

  const handleAddWaitlist = (e) => {
    e.preventDefault();
    if (!newWl.patientName.trim()) return;
    const created = {
      id: 'wl-' + Date.now(),
      patientName: newWl.patientName.trim(),
      patientPhone: newWl.patientPhone.trim() || '+30 690 000 0000',
      desiredService: newWl.desiredService,
      timeWindow: newWl.timeWindow,
      priority: Number(newWl.priority) || 3,
      status: 'active',
      notes: newWl.notes.trim()
    };
    setWaitlist((prev) => [created, ...prev]);
    setNewWl({
      patientName: '',
      patientPhone: '+30 69',
      desiredService: 'Οποιαδήποτε Θεραπεία',
      timeWindow: 'anytime',
      priority: 4,
      notes: ''
    });
    addLog(
      'reminder',
      `Προσθήκη στη Λίστα Αναμονής: ${created.patientName} (Προτεραιότητα ${created.priority}/5).`
    );
    triggerToast(
      'Προστέθηκε στη Λίστα Αναμονής',
      `Ο/Η ${created.patientName} θα ειδοποιηθεί αυτόματα στην επόμενη ακύρωση.`,
      'teal'
    );
  };

  // ============================================================================
  // COMPUTED METRICS & HELPERS
  // ============================================================================
  const kpis = useMemo(() => {
    const total = appointments.length || 1;
    const confirmedOrFilled = appointments.filter(
      (a) => a.status === 'confirmed' || a.status === 'filled_from_waitlist'
    ).length;
    const confirmationRate = Math.round((confirmedOrFilled / total) * 100);
    const activeWaitlistCount = waitlist.filter(
      (w) => w.status === 'active' || w.status === 'notified'
    ).length;

    return {
      recoveredRevenue: baseRecoveredRevenue,
      confirmationRate: Math.max(confirmationRate, 78),
      filledSlots: baseFilledCount,
      activeWaitlistCount
    };
  }, [appointments, waitlist, baseRecoveredRevenue, baseFilledCount]);

  const activePatientApt = useMemo(() => {
    return (
      appointments.find((a) => a.id === activePatientAptId) || appointments[0]
    );
  }, [appointments, activePatientAptId]);

  const selectedCandidate = useMemo(() => {
    if (!openSlot || !openSlot.notifiedCandidates?.length) return null;
    return (
      openSlot.notifiedCandidates.find(
        (c) => c.id === selectedWaitlistCandidateId
      ) || openSlot.notifiedCandidates[0]
    );
  }, [openSlot, selectedWaitlistCandidateId]);

  const formatSmsText = (template, vars) => {
    return template
      .replace('{clinic_name}', vars.clinic_name || clinicName)
      .replace('{patient_name}', vars.patient_name || '')
      .replace('{date}', vars.date || '')
      .replace('{time}', vars.time || '')
      .replace('{service}', vars.service || '')
      .replace('{link}', vars.link || 'medslot.gr/r/abc');
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'scheduled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            Προγραμματισμένο
          </span>
        );
      case 'reminder_sent':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
            <Send className="w-3.5 h-3.5 text-sky-600" />
            Εστάλη Υπενθύμιση
          </span>
        );
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Επιβεβαιωμένο
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            Ακυρώθηκε
          </span>
        );
      case 'filled_from_waitlist':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-300 shadow-xs">
            <Zap className="w-3.5 h-3.5 text-teal-600 fill-teal-600" />
            Καλύφθηκε από Αναμονή
          </span>
        );
      default:
        return null;
    }
  };

  const renderTimeWindowLabel = (tw) => {
    if (tw === 'morning') return 'Πρωί (09:00–14:30)';
    if (tw === 'afternoon') return 'Απόγευμα (15:00–21:00)';
    return 'Οποιαδήποτε ώρα';
  };

  const currentServices = SPECIALTY_PRESETS[specialty]?.services || [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* ====================================================================
          LIVE TOAST NOTIFICATION BANNER
         ==================================================================== */}
      {toastNotification && (
        <div className="fixed bottom-5 left-5 z-50 max-w-md animate-bounce">
          <div
            className={`rounded-xl shadow-xl border p-4 flex items-start gap-3 bg-white ${
              toastNotification.type === 'emerald'
                ? 'border-emerald-400'
                : toastNotification.type === 'amber'
                ? 'border-amber-400'
                : toastNotification.type === 'red'
                ? 'border-rose-400'
                : 'border-teal-400'
            }`}
          >
            <div
              className={`p-2 rounded-lg shrink-0 ${
                toastNotification.type === 'emerald'
                  ? 'bg-emerald-100 text-emerald-700'
                  : toastNotification.type === 'amber'
                  ? 'bg-amber-100 text-amber-700'
                  : toastNotification.type === 'red'
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-teal-100 text-teal-700'
              }`}
            >
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm text-slate-900">
                {toastNotification.title}
              </p>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                {toastNotification.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TOP NAVIGATION BAR
         ==================================================================== */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-slate-900">
                  MedSlot
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 border border-teal-200">
                  No-Show Killer
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block truncate max-w-xs">
                {clinicName}
              </p>
            </div>
          </div>

          {/* Specialty Switcher + Reset */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              <Stethoscope className="w-4 h-4 text-teal-600 shrink-0" />
              <select
                value={specialty}
                onChange={(e) => handleSpecialtyChange(e.target.value)}
                aria-label="Επιλογή Ειδικότητας Ιατρείου"
                className="bg-transparent text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                {Object.values(SPECIALTY_PRESETS).map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleResetDemo}
              title="Επαναφορά Αρχικών Δεδομένων Demo"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Επαναφορά Demo</span>
            </button>
          </div>
        </div>
      </header>

      {/* ====================================================================
          MAIN SPLIT WORKSPACE: CLINIC DASHBOARD (LEFT) + PHONE SIMULATOR (RIGHT)
         ==================================================================== */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: CLINIC ADMIN WORKSPACE (8 cols on xl) */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          {/* Interactive Onboarding Guide Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 rounded-2xl p-4 sm:p-5 text-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-300 uppercase tracking-wider">
                <Zap className="w-3.5 h-3.5" />
                Ζωντανή Επίδειξη Ροής (End-to-End)
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                Δοκιμάστε το σενάριο live: Πατήστε{' '}
                <span className="font-bold text-white underline decoration-teal-400">
                  «Ακύρωση»
                </span>{' '}
                στο κινητό δεξιά και δείτε πώς ειδοποιείται αυτόματα η{' '}
                <span className="font-bold text-teal-300">Λίστα Αναμονής</span>{' '}
                και ανακτώνται τα έσοδα!
              </p>
            </div>
            <button
              onClick={() => {
                setActiveTab('appointments');
                handleSendReminder('apt-101');
              }}
              className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs sm:text-sm transition shadow-sm cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              Δοκιμή Τώρα
            </button>
          </div>

          {/* Dashboard Navigation Tabs */}
          <nav className="flex flex-wrap gap-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-2xs">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              Επισκόπηση & ROI
            </button>

            <button
              onClick={() => setActiveTab('appointments')}
              className={`flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition cursor-pointer ${
                activeTab === 'appointments'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Ραντεβού ({appointments.length})
            </button>

            <button
              onClick={() => setActiveTab('waitlist')}
              className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition cursor-pointer ${
                activeTab === 'waitlist'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Users className="w-4 h-4" />
              Λίστα Αναμονής ({kpis.activeWaitlistCount})
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`flex-1 min-w-[120px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Settings className="w-4 h-4" />
              Ρυθμίσεις SMS
            </button>
          </nav>

          {/* ================================================================
              TAB 1: OVERVIEW & ROI ANALYTICS
             ================================================================ */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Ανακτημένα Έσοδα
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900">
                    {kpis.recoveredRevenue.toLocaleString('el-GR')}€
                  </div>
                  <p className="text-xs font-semibold text-emerald-600 mt-1.5 flex items-center gap-1">
                    <ArrowRight className="w-3.5 h-3.5 -rotate-45" />
                    +18% σε σχέση με τον προηγ. μήνα
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Ποσοστό Επιβεβαίωσης
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900">
                    {kpis.confirmationRate}%
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">
                    Αυτόματα μέσω 1-κλικ SMS
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Κενά που Καλύφθηκαν
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Zap className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900">
                    {kpis.filledSlots}
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">
                    Μέσος χρόνος κάλυψης: 11 λεπτά
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Λίστα Αναμονής
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900">
                    {kpis.activeWaitlistCount}
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">
                    Έτοιμοι ασθενείς για άμεση κράτηση
                  </p>
                </div>
              </div>

              {/* Monthly ROI Chart + Live Activity Feed */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Visual Bar Chart */}
                <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-bold text-base text-slate-900">
                        Μηνιαία Ανάκτηση Εσόδων (€)
                      </h3>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                        ROI: 19x της συνδρομής
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-6">
                      Έσοδα που σώθηκαν από ακυρώσεις της τελευταίας στιγμής
                    </p>
                  </div>

                  <div className="grid grid-cols-6 gap-3 items-end h-52 pt-4 px-2 border-b border-slate-100">
                    {MONTHLY_STATS.map((item, idx) => {
                      const isCurrent = idx === MONTHLY_STATS.length - 1;
                      const displayVal = isCurrent
                        ? kpis.recoveredRevenue
                        : item.recovered;
                      const heightPct = Math.min(
                        Math.round((displayVal / 1800) * 100),
                        100
                      );
                      return (
                        <div
                          key={item.month}
                          className="flex flex-col items-center gap-2 h-full justify-end"
                        >
                          <span className="text-[11px] font-bold text-slate-700">
                            {displayVal}€
                          </span>
                          <div
                            style={{ height: `${heightPct}%` }}
                            className={`w-full max-w-[44px] rounded-t-xl transition-all duration-500 ${
                              isCurrent
                                ? 'bg-gradient-to-t from-teal-600 to-emerald-400 shadow-sm'
                                : 'bg-slate-200 hover:bg-teal-200'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-6 gap-3 pt-3 px-2 text-center">
                    {MONTHLY_STATS.map((item, idx) => (
                      <span
                        key={item.month}
                        className={`text-[11px] font-semibold ${
                          idx === MONTHLY_STATS.length - 1
                            ? 'text-teal-700 font-bold'
                            : 'text-slate-500'
                        }`}
                      >
                        {item.month}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Live Activity Log */}
                <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-teal-600" />
                      Ζωντανή Ροή Ενεργειών
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      Live
                    </span>
                  </div>

                  <div className="space-y-3 overflow-y-auto max-h-64 pr-1">
                    {activityLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3"
                      >
                        <div
                          className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                            log.type === 'filled'
                              ? 'bg-emerald-500'
                              : log.type === 'cancelled'
                              ? 'bg-rose-500'
                              : log.type === 'blast'
                              ? 'bg-amber-500'
                              : 'bg-teal-500'
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-slate-800 font-medium leading-relaxed">
                            {log.text}
                          </p>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {log.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              TAB 2: APPOINTMENTS SCHEDULE
             ================================================================ */}
          {activeTab === 'appointments' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-bold text-lg text-slate-900">
                    Πρόγραμμα Ραντεβού Ιατρείου
                  </h2>
                  <p className="text-xs text-slate-500">
                    Συγχρονισμένο με Google Calendar • Πατήστε «Αποστολή SMS» για
                    δοκιμή στον προσομοιωτή
                  </p>
                </div>
                <button
                  onClick={() => setShowNewAptForm(!showNewAptForm)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Νέο Ραντεβού
                </button>
              </div>

              {/* Add New Appointment Form */}
              {showNewAptForm && (
                <form
                  onSubmit={handleAddAppointment}
                  className="p-5 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Ονοματεπώνυμο Ασθενή
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="π.χ. Άννα Γεωργίου"
                      value={newApt.patientName}
                      onChange={(e) =>
                        setNewApt({ ...newApt, patientName: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Κινητό (+30)
                    </label>
                    <input
                      type="text"
                      required
                      value={newApt.patientPhone}
                      onChange={(e) =>
                        setNewApt({ ...newApt, patientPhone: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Θεραπεία / Υπηρεσία
                    </label>
                    <select
                      value={newApt.serviceName}
                      onChange={(e) => {
                        const found = currentServices.find(
                          (s) => s.name === e.target.value
                        );
                        setNewApt({
                          ...newApt,
                          serviceName: e.target.value,
                          value: found ? found.value : newApt.value
                        });
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-teal-500"
                    >
                      {currentServices.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name} ({s.value}€)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Ημέρα
                      </label>
                      <select
                        value={newApt.date}
                        onChange={(e) =>
                          setNewApt({ ...newApt, date: e.target.value })
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="Σήμερα">Σήμερα</option>
                        <option value="Αύριο">Αύριο</option>
                        <option value="Μεθαύριο">Μεθαύριο</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Ώρα
                      </label>
                      <input
                        type="time"
                        value={newApt.time}
                        onChange={(e) =>
                          setNewApt({ ...newApt, time: e.target.value })
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition cursor-pointer"
                  >
                    Καταχώρηση
                  </button>
                </form>
              )}

              {/* Appointments Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Ημέρα & Ώρα</th>
                      <th className="py-3.5 px-4">Ασθενής</th>
                      <th className="py-3.5 px-4">Θεραπεία & Αξία</th>
                      <th className="py-3.5 px-4">Κατάσταση</th>
                      <th className="py-3.5 px-4 text-right">Ενέργειες</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {appointments.map((apt) => {
                      const isSelectedOnPhone =
                        activePatientApt?.id === apt.id &&
                        phoneTab === 'patient';
                      return (
                        <tr
                          key={apt.id}
                          className={`transition ${
                            isSelectedOnPhone
                              ? 'bg-teal-50/40'
                              : 'hover:bg-slate-50/80'
                          }`}
                        >
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-bold text-slate-900">
                              {apt.time}
                            </div>
                            <div className="text-xs text-slate-500">
                              {apt.date}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">
                              {apt.patientName}
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {apt.patientPhone}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-slate-800">
                              {apt.serviceName}
                            </div>
                            <div className="text-xs font-bold text-teal-700">
                              {apt.value}€
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {renderStatusBadge(apt.status)}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => handleSendReminder(apt.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-teal-600 text-white text-xs font-bold transition cursor-pointer"
                              >
                                <Smartphone className="w-3.5 h-3.5" />
                                Αποστολή SMS
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================
              TAB 3: SMART WAITLIST MANAGER
             ================================================================ */}
          {activeTab === 'waitlist' && (
            <div className="space-y-6">
              {/* Quick Add to Waitlist Card */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Προσθήκη Ασθενή στη Λίστα Αναμονής
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Όταν ακυρώνεται ένα ραντεβού, το σύστημα ειδοποιεί αυτόματα τους
                  ασθενείς που ταιριάζουν στη ζώνη ώρας.
                </p>

                <form
                  onSubmit={handleAddWaitlist}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Όνομα Ασθενή
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="π.χ. Χρήστος Δαμιανός"
                      value={newWl.patientName}
                      onChange={(e) =>
                        setNewWl({ ...newWl, patientName: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Κινητό (+30)
                    </label>
                    <input
                      type="text"
                      required
                      value={newWl.patientPhone}
                      onChange={(e) =>
                        setNewWl({ ...newWl, patientPhone: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Προτίμηση Ώρας
                    </label>
                    <select
                      value={newWl.timeWindow}
                      onChange={(e) =>
                        setNewWl({ ...newWl, timeWindow: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="anytime">Οποιαδήποτε ώρα</option>
                      <option value="morning">Πρωί (09:00–14:30)</option>
                      <option value="afternoon">Απόγευμα (15:00–21:00)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Προτεραιότητα (1-5)
                    </label>
                    <select
                      value={newWl.priority}
                      onChange={(e) =>
                        setNewWl({ ...newWl, priority: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value={5}>★★★★★ (5 - Επείγον)</option>
                      <option value={4}>★★★★☆ (4 - Υψηλή)</option>
                      <option value={3}>★★★☆☆ (3 - Κανονική)</option>
                      <option value={2}>★★☆☆☆ (2 - Χαμηλή)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 px-4 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition cursor-pointer"
                  >
                    + Προσθήκη
                  </button>
                </form>
              </div>

              {/* Waitlist Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <th className="py-3.5 px-4">Ασθενής</th>
                        <th className="py-3.5 px-4">Επιθυμητή Θεραπεία</th>
                        <th className="py-3.5 px-4">Ζώνη Ώρας</th>
                        <th className="py-3.5 px-4">Προτεραιότητα</th>
                        <th className="py-3.5 px-4">Κατάσταση</th>
                        <th className="py-3.5 px-4 text-right">Διαγραφή</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {waitlist.map((w) => (
                        <tr key={w.id} className="hover:bg-slate-50/80">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-slate-900">
                              {w.patientName}
                            </div>
                            <div className="text-xs text-slate-500">
                              {w.patientPhone}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-slate-800">
                              {w.desiredService}
                            </div>
                            {w.notes && (
                              <div className="text-xs text-slate-400">
                                {w.notes}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-semibold text-slate-600">
                            {renderTimeWindowLabel(w.timeWindow)}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-0.5 text-amber-500">
                              {Array.from({ length: w.priority }).map((_, i) => (
                                <Star
                                  key={i}
                                  className="w-3.5 h-3.5 fill-amber-400"
                                />
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            {w.status === 'active' && (
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                                Ενεργός
                              </span>
                            )}
                            {w.status === 'notified' && (
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 animate-pulse">
                                Εστάλη SMS Blast
                              </span>
                            )}
                            {w.status === 'booked' && (
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                                Έκλεισε Ραντεβού
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() =>
                                setWaitlist((prev) =>
                                  prev.filter((item) => item.id !== w.id)
                                )
                              }
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================
              TAB 4: SETTINGS & SMS TEMPLATES
             ================================================================ */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs space-y-6">
              <div>
                <h2 className="font-bold text-lg text-slate-900">
                  Ρυθμίσεις Ιατρείου & Αυτοματοποιημένων SMS
                </h2>
                <p className="text-xs text-slate-500">
                  Προσαρμόστε το όνομα αποστολέα (Alphanumeric Sender ID) και τα
                  πρότυπα μηνυμάτων.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Επωνυμία Ιατρείου / Κλινικής
                  </label>
                  <input
                    type="text"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Όνομα Αποστολέα SMS (έως 11 χαρακτήρες)
                  </label>
                  <input
                    type="text"
                    maxLength={11}
                    value={senderId}
                    onChange={(e) => setSenderId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Πρότυπο SMS Υπενθύμισης (24 ώρες πριν)
                  </label>
                  <textarea
                    rows={3}
                    value={reminderTemplate}
                    onChange={(e) => setReminderTemplate(e.target.value)}
                    className="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-teal-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Διαθέσιμες ετικέτες:{' '}
                    <code>
                      {'{clinic_name}, {patient_name}, {date}, {time}, {service}, {link}'}
                    </code>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Πρότυπο SMS Έκτακτης Διαθεσιμότητας (Λίστα Αναμονής)
                  </label>
                  <textarea
                    rows={3}
                    value={waitlistTemplate}
                    onChange={(e) => setWaitlistTemplate(e.target.value)}
                    className="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ====================================================================
            RIGHT COLUMN: INTERACTIVE VIRTUAL SMARTPHONE SIMULATOR (4 cols on xl)
           ==================================================================== */}
        <div className="xl:col-span-4 flex flex-col items-center">
          <div className="w-full max-w-[400px] bg-slate-900 rounded-[44px] p-3.5 shadow-2xl border-[5px] border-slate-800 relative">
            {/* Phone Notch */}
            <div className="w-32 h-5 bg-slate-950 rounded-b-2xl mx-auto mb-2 flex items-center justify-center">
              <div className="w-10 h-1 rounded-full bg-slate-800" />
            </div>

            {/* Phone Screen */}
            <div className="bg-slate-100 rounded-[32px] overflow-hidden min-h-[600px] flex flex-col">
              {/* Top Simulator Persona Switcher inside Phone */}
              <div className="bg-white border-b border-slate-200 p-2.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-center text-slate-400 mb-1.5">
                  Προσομοιωτής Κινητού Ασθενή
                </div>
                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => {
                      setPhoneTab('patient');
                      setPhoneScreen('inbox');
                    }}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                      phoneTab === 'patient'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    1. Ασθενής Ραντεβού
                  </button>
                  <button
                    onClick={() => {
                      setPhoneTab('waitlist');
                      setPhoneScreen('inbox');
                    }}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition relative cursor-pointer ${
                      phoneTab === 'waitlist'
                        ? 'bg-white text-teal-700 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    2. Λίστα Αναμονής
                    {openSlot?.status === 'open' && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-amber-500 border-2 border-white animate-ping" />
                    )}
                  </button>
                </div>
              </div>

              {/* ==============================================================
                  PHONE VIEW A: SCHEDULED PATIENT SMS & 1-CLICK ACTION PAGE
                 ============================================================== */}
              {phoneTab === 'patient' && activePatientApt && (
                <div className="flex-1 flex flex-col">
                  {/* SMS Header */}
                  <div className="bg-white/90 backdrop-blur px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center">
                        {senderId.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-slate-900">
                          {senderId}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Προς: {activePatientApt.patientName}
                        </div>
                      </div>
                    </div>

                    {/* Quick switcher between patients */}
                    <select
                      value={activePatientApt.id}
                      onChange={(e) => {
                        setActivePatientAptId(e.target.value);
                        setPhoneScreen('inbox');
                      }}
                      className="text-[11px] bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 font-semibold text-slate-700"
                    >
                      {appointments.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.patientName.split(' ')[0]} ({a.time})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Screen Content */}
                  {phoneScreen === 'inbox' ? (
                    <div className="flex-1 p-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="text-center">
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-200/70 px-2.5 py-0.5 rounded-full">
                            SMS • Σήμερα
                          </span>
                        </div>

                        {/* SMS Bubble */}
                        <div className="bg-white rounded-2xl rounded-tl-sm p-3.5 shadow-2xs border border-slate-200 text-xs text-slate-800 leading-relaxed space-y-2.5">
                          <p>
                            {formatSmsText(reminderTemplate, {
                              clinic_name: clinicName,
                              patient_name: activePatientApt.patientName,
                              date: activePatientApt.date,
                              time: activePatientApt.time,
                              service: activePatientApt.serviceName,
                              link: `medslot.gr/r/${activePatientApt.token}`
                            })}
                          </p>

                          <button
                            onClick={() => setPhoneScreen('action_page')}
                            className="w-full py-2.5 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-xs cursor-pointer"
                          >
                            Άνοιγμα Συνδέσμου Επιβεβαίωσης
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="bg-teal-50 border border-teal-200 rounded-xl p-3 text-[11px] text-teal-900">
                        <strong>Tip:</strong> Πατήστε το κουμπί μέσα στο SMS για
                        να ανοίξετε τη σελίδα 1-κλικ του ασθενή.
                      </div>
                    </div>
                  ) : (
                    /* Mobile Web Page (/r/[token]) */
                    <div className="flex-1 bg-white p-5 flex flex-col justify-between">
                      <div className="space-y-4">
                        <button
                          onClick={() => setPhoneScreen('inbox')}
                          className="text-xs font-bold text-slate-400 hover:text-slate-700"
                        >
                          ← Πίσω στα SMS
                        </button>

                        <div className="text-center space-y-1 pt-1">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700">
                            {clinicName}
                          </span>
                          <h4 className="font-extrabold text-lg text-slate-900">
                            Διαχείριση Ραντεβού
                          </h4>
                          <p className="text-xs text-slate-500">
                            Γεια σας, {activePatientApt.patientName}
                          </p>
                        </div>

                        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-500">Ημέρα:</span>
                            <span className="font-bold text-slate-900">
                              {activePatientApt.date}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Ώρα:</span>
                            <span className="font-bold text-slate-900">
                              {activePatientApt.time}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Υπηρεσία:</span>
                            <span className="font-bold text-slate-900">
                              {activePatientApt.serviceName}
                            </span>
                          </div>
                        </div>

                        {/* Status Feedback Inside Phone */}
                        {activePatientApt.status === 'confirmed' && (
                          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold text-center">
                            ✅ Το ραντεβού σας επιβεβαιώθηκε! Σας περιμένουμε.
                          </div>
                        )}

                        {activePatientApt.status === 'cancelled' && (
                          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold text-center space-y-1">
                            <div>❌ Το ραντεβού σας ακυρώθηκε.</div>
                            <div className="font-normal text-[11px]">
                              Η θέση αποδεσμεύτηκε αυτόματα για ασθενή σε
                              αναμονή.
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 1-Click Confirm / Cancel Buttons */}
                      <div className="space-y-2.5 pt-4">
                        <button
                          onClick={() =>
                            handlePatientConfirm(activePatientApt.id)
                          }
                          className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-sm transition cursor-pointer"
                        >
                          ✅ Επιβεβαίωση Ραντεβού
                        </button>

                        <button
                          onClick={() =>
                            handlePatientCancel(activePatientApt.id)
                          }
                          className="w-full py-3 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-sm transition cursor-pointer"
                        >
                          ❌ Ακύρωση / Αλλαγή
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ==============================================================
                  PHONE VIEW B: WAITLIST BLAST & INSTANT SLOT CLAIM
                 ============================================================== */}
              {phoneTab === 'waitlist' && (
                <div className="flex-1 flex flex-col">
                  {!openSlot ? (
                    <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-slate-200 text-slate-500 flex items-center justify-center">
                        <MessageSquare className="w-6 h-6" />
                      </div>
                      <h4 className="font-bold text-sm text-slate-800">
                        Αναμονή για Ακύρωση...
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Μόλις κάποιος ασθενής πατήσει{' '}
                        <strong>«Ακύρωση»</strong> στην 1η καρτέλα, θα φτάσει
                        εδώ ακαριαία το SMS έκτακτης διαθεσιμότητας!
                      </p>
                      <button
                        onClick={() => {
                          setPhoneTab('patient');
                          setPhoneScreen('action_page');
                        }}
                        className="mt-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                      >
                        Πήγαινε στην 1η καρτέλα
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col">
                      {/* Waitlist Recipient Header */}
                      <div className="bg-white px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                        <div>
                          <div className="text-xs font-extrabold text-slate-900">
                            {senderId} (SMS Αναμονής)
                          </div>
                          <div className="text-[10px] text-teal-700 font-bold">
                            Ειδοποιήθηκαν:{' '}
                            {openSlot.notifiedCandidates?.length || 0} ασθενείς
                          </div>
                        </div>

                        {openSlot.notifiedCandidates?.length > 0 && (
                          <select
                            value={selectedCandidate?.id || ''}
                            onChange={(e) => {
                              setSelectedWaitlistCandidateId(e.target.value);
                              setRaceConditionAlert(null);
                            }}
                            className="text-[11px] bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 font-bold text-amber-900"
                          >
                            {openSlot.notifiedCandidates.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.patientName.split(' ')[0]} (★{c.priority})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      {/* Waitlist Claim Content */}
                      <div className="flex-1 p-4 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="bg-white rounded-2xl rounded-tl-sm p-3.5 shadow-2xs border border-amber-200 text-xs text-slate-800 leading-relaxed space-y-2">
                            <div className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-700 uppercase">
                              <Zap className="w-3 h-3" />
                              Έκτακτη Διαθεσιμότητα
                            </div>
                            <p>
                              {formatSmsText(waitlistTemplate, {
                                clinic_name: clinicName,
                                patient_name:
                                  selectedCandidate?.patientName || 'Ασθενή',
                                date: openSlot.date,
                                time: openSlot.time,
                                service: openSlot.serviceName,
                                link: 'medslot.gr/claim/live'
                              })}
                            </p>
                          </div>

                          {/* Claim Card */}
                          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-500">
                                Ελεύθερη Θέση:
                              </span>
                              <span className="text-xs font-extrabold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                                {openSlot.date}, {openSlot.time}
                              </span>
                            </div>
                            <div className="text-xs text-slate-700 font-semibold">
                              {openSlot.serviceName} ({openSlot.value}€)
                            </div>

                            {openSlot.status === 'open' && selectedCandidate ? (
                              <button
                                onClick={() =>
                                  handleClaimSlot(selectedCandidate.id)
                                }
                                className="w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Zap className="w-4 h-4 fill-white" />
                                Κράτηση Θέσης ως{' '}
                                {selectedCandidate.patientName.split(' ')[0]}
                              </button>
                            ) : (
                              <div className="space-y-2">
                                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold text-center">
                                  🎉 Κλείστηκε από: {openSlot.claimedByName}!
                                </div>
                                <button
                                  onClick={handleSimulateRaceCondition}
                                  className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                                >
                                  <Lock className="w-3.5 h-3.5 text-slate-600" />
                                  Δοκιμή Ταυτόχρονου Κλικ (2ος Ασθενής)
                                </button>
                              </div>
                            )}

                            {raceConditionAlert && (
                              <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-[11px] leading-relaxed font-medium">
                                {raceConditionAlert}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="text-[10px] text-center text-slate-400 font-medium">
                          First-Come, First-Served Engine • Μηδέν Διπλοκρατήσεις
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Phone Home Bar */}
            <div className="w-28 h-1 bg-slate-700 rounded-full mx-auto mt-3" />
          </div>
        </div>
      </div>
    </div>
  );
}
