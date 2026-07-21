import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Trash2, 
  RotateCcw, 
  Download, 
  Sparkles, 
  TrendingUp, 
  ChevronRight, 
  ChevronLeft,
  Settings,
  X,
  Check,
  Award,
  HelpCircle,
  FileSpreadsheet,
  AlertCircle,
  Edit,
  User,
  Palette,
  MoreVertical,
  Menu,
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  Lock,
  Mail
} from 'lucide-react';

import { 
  auth, 
  db,
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  OperationType,
  handleFirestoreError
} from './firebase';

interface Habit {
  id: string;
  name: string;
  emoji: string;
  goal: number;
  checkedDays: Record<number, boolean>; // key: day number (1-indexed), value: checked status
}

interface MentalState {
  mood: Record<number, number>; // key: day number, value: 1-10
  motivation: Record<number, number>; // key: day number, value: 1-10
}

// Themes setup
interface ThemeStyle {
  bg: string;
  containerBg: string;
  cardBg: string;
  text: string;
  subText: string;
  border: string;
  borderHex: string;
  accent: string;
  accentText: string;
  tableHeaderBg: string;
  tableWeekBg: string;
  tableRowHover: string;
  cardInnerBg: string;
}

const THEMES: Record<'original' | 'olive' | 'dark' | 'slate' | 'warm' | 'darkOlive' | 'cherryWood', ThemeStyle> = {
  original: {
    bg: 'bg-[#f0efeb]',
    containerBg: 'bg-[#eae8e4]',
    cardBg: 'bg-white',
    text: 'text-[#2d2a27]',
    subText: 'text-[#615d58]',
    border: 'border-[#bbb8b1]',
    borderHex: '#bbb8b1',
    accent: '#75726b',
    accentText: 'text-white',
    tableHeaderBg: 'bg-[#75726b]',
    tableWeekBg: 'bg-[#bbb8b1]',
    tableRowHover: 'hover:bg-black/[0.02]',
    cardInnerBg: 'bg-[#fcfbf9]'
  },
  olive: {
    bg: 'bg-[#f1f2eb]',
    containerBg: 'bg-[#e6e8dd]',
    cardBg: 'bg-white',
    text: 'text-[#2d3a22]',
    subText: 'text-[#5a6a4e]',
    border: 'border-[#c0c5af]',
    borderHex: '#c0c5af',
    accent: '#588157',
    accentText: 'text-white',
    tableHeaderBg: 'bg-[#588157]',
    tableWeekBg: 'bg-[#a3b19b]',
    tableRowHover: 'hover:bg-[#588157]/[0.02]',
    cardInnerBg: 'bg-[#fcfdfa]'
  },
  dark: {
    bg: 'bg-[#0f0f11]',
    containerBg: 'bg-[#18181b]',
    cardBg: 'bg-[#242427]',
    text: 'text-[#f4f4f5]',
    subText: 'text-[#a1a1aa]',
    border: 'border-[#3f3f46]',
    borderHex: '#3f3f46',
    accent: '#71717a',
    accentText: 'text-white',
    tableHeaderBg: 'bg-[#3f3f46]',
    tableWeekBg: 'bg-[#27272a]',
    tableRowHover: 'hover:bg-white/[0.04]',
    cardInnerBg: 'bg-[#1e1e21]'
  },
  slate: {
    bg: 'bg-[#f8fafc]',
    containerBg: 'bg-[#f1f5f9]',
    cardBg: 'bg-white',
    text: 'text-[#0f172a]',
    subText: 'text-[#475569]',
    border: 'border-[#cbd5e1]',
    borderHex: '#cbd5e1',
    accent: '#475569',
    accentText: 'text-white',
    tableHeaderBg: 'bg-[#475569]',
    tableWeekBg: 'bg-[#94a3b8]',
    tableRowHover: 'hover:bg-slate-50',
    cardInnerBg: 'bg-[#f8fafc]'
  },
  warm: {
    bg: 'bg-[#fffbf7]',
    containerBg: 'bg-[#f7efe5]',
    cardBg: 'bg-white',
    text: 'text-[#433422]',
    subText: 'text-[#8a7a68]',
    border: 'border-[#e3d5ca]',
    borderHex: '#e3d5ca',
    accent: '#dd8e58',
    accentText: 'text-white',
    tableHeaderBg: 'bg-[#dd8e58]',
    tableWeekBg: 'bg-[#e6ccb2]',
    tableRowHover: 'hover:bg-[#dd8e58]/[0.02]',
    cardInnerBg: 'bg-[#fdfbf7]'
  },
  darkOlive: {
    bg: 'bg-[#1b2016]',
    containerBg: 'bg-[#22291c]',
    cardBg: 'bg-[#2a3323]',
    text: 'text-[#f1f5ef]',
    subText: 'text-[#a3b19b]',
    border: 'border-[#3e4c34]',
    borderHex: '#3e4c34',
    accent: '#80a070',
    accentText: 'text-white',
    tableHeaderBg: 'bg-[#3a4731]',
    tableWeekBg: 'bg-[#2a3323]',
    tableRowHover: 'hover:bg-white/[0.04]',
    cardInnerBg: 'bg-[#22291c]'
  },
  cherryWood: {
    bg: 'bg-[#2c1618]',
    containerBg: 'bg-[#381e20]',
    cardBg: 'bg-[#48282b]',
    text: 'text-[#f9f2f2]',
    subText: 'text-[#cbb8b9]',
    border: 'border-[#603a3d]',
    borderHex: '#603a3d',
    accent: '#d94e5a',
    accentText: 'text-white',
    tableHeaderBg: 'bg-[#582c30]',
    tableWeekBg: 'bg-[#3c1d20]',
    tableRowHover: 'hover:bg-white/[0.04]',
    cardInnerBg: 'bg-[#381e20]'
  }
};

const FONTS = {
  inter: "'Inter', sans-serif",
  roboto: "'Roboto', sans-serif",
  serif: "'Playfair Display', Georgia, serif",
  mono: "'JetBrains Mono', monospace",
  signature: "'Mr De Haviland', 'Mrs Saint Delafield', 'Sacramento', cursive"
};

const ACCENTS = [
  { name: 'Theme', hex: '' },
  { name: 'Charcoal', hex: '#44423e' },
  { name: 'Crimson', hex: '#a63a3a' },
  { name: 'Emerald', hex: '#2d6a4f' },
  { name: 'Deep Blue', hex: '#2a4d69' },
  { name: 'Amber', hex: '#b36a1b' },
  { name: 'Sage', hex: '#587058' }
];

const EMOJIS_CATEGORIES = [
  {
    category: 'Health & Fitness 🏃',
    emojis: [
      '🏃', '🏃‍♀️', '🏃‍♂️', '🚶', '🚶‍♀️', '🚶‍♂️', '💪', '🚴', '🚴‍♀️', '🚴‍♂️', '🏊', '🏊‍♀️', '🏊‍♂️', '🧘', '🧘‍♀️', '🧘‍♂️',
      '🤸', '🤸‍♀️', '🤸‍♂️', '🧗', '🧗‍♀️', '🧗‍♂️', '🥗', '💧', '🍎', '🥦', '🍌', '🥛', '🚿', '💤', '🛌', '🏋️',
      '🏋️‍♀️', '🏋️‍♂️', '🥊', '🥋', '👟', '🩺', '🥑', '🍋', '🥕', '🥩', '💊', '🩹', '🌡️', '🧠'
    ]
  },
  {
    category: 'Productivity & Mind 🧠',
    emojis: [
      '📚', '✍️', '💻', '🧠', '💡', '🎨', '🎵', '💼', '📈', '🗓️', '⏰', '🎯', '🧩', '🚀', '🔑', '💎',
      '📖', '✏️', '📊', '📉', '📂', '📁', '📌', '📎', '🔒', '🔓', '⚙️', '🛠️', '🔬', '🔭', '🎓', '🏫',
      '🏛️', '🎭', '🎤', '🎧', '🎸', '🎹', '🎬', '📸', '🎮', '👾', '♟️', '🗒️', '🖊️', '🔍'
    ]
  },
  {
    category: 'Routines & Habit ⭐',
    emojis: [
      '☀️', '🌙', '🍵', '☕', '🍫', '🍷', '📱', '🚗', '🧼', '🧹', '🛒', '💵', '🌱', '🌸', '⭐', '❤️',
      '🌅', '🌇', '🌌', '⚡', '🔥', '🪥', '🧺', '🍳', '🍽️', '🥛', '🧴', '💄', '💇', '💇‍♀️', '💇‍♂️', '👔',
      '👜', '🔑', '🏠', '🚲', '🚇', '🚌', '✈️', '💰', '💳', '🎁', '🎈', '🎉', '🕯️'
    ]
  },
  {
    category: 'Smileys & Emotions 😊',
    emojis: [
      '😊', '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘',
      '😋', '😛', '😜', '🤪', '🧐', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '🥺', '😢', '😭', '😤',
      '😠', '😡', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😓', '🤗', '🤔', '🤫', '🫠', '😐', '😑',
      '😬', '🙄', '🥱', '😴', '🤤', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '😇', '🤠', '🤡', '👽', '💀'
    ]
  },
  {
    category: 'Animals & Nature 🐶',
    emojis: [
      '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔',
      '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌',
      '🐞', '🐜', '🕷️', '🐢', '🐍', '🦎', '🐙', '🦑', '🦞', '🦀', '🐟', '🐬', '🐳',
      '🐋', '🦈', '🐊', '🐅', '🐆', '🦓', '🦍', '🐘', '🦛', '🦏'
    ]
  },
  {
    category: 'Food & Drink 🍔',
    emojis: [
      '🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍒', '🍑', '🥭',
      '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️',
      '🫑', '🌽', '🥕', '🧅', '🥔', '🍠', '🥐', '🍞', '🥖',
      '🥨', '🥯', '🥞', '🧇', '🧀', '🍖', '🍗', '🥩',
      '🥓', '🍔', '🍟', '🍕', '🌭', '🥪', '🌮', '🌯'
    ]
  },
  {
    category: 'Activities & Sports ⚽',
    emojis: [
      '⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒',
      '🏏', '⛳', '🪁', '🏹', '🎣', '🥊', '🥋',
      '🛹', '🛼', '🛷', '⛸️', '🎿', '🏂', '🏋️',
      '🤸', '🧘', '🏄', '🏊', '🚣', '🧗', '🚴', '🏆', '🏅', '🎫', '🎮'
    ]
  },
  {
    category: 'Travel & Places ✈️',
    emojis: [
      '🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🚲', '🛴',
      '🛵', '🏍️', '🚂', '🚆', '🚇', '🚊', '🚉', '🚁', '🛩️', '✈️', '🛫', '🛬', '🚀', '🛸', '🛰️', '🗺️',
      '🧭', '🏔️', '⛰️', '🌋', '🗻', '🏕️', '⛺', '🏠', '🏨', '🏰',
      '⛩️', '🗽', '🗼', '⛲', '🌫️', '🌪️', '🌈', '☔'
    ]
  },
  {
    category: 'Objects & Tools 🛠️',
    emojis: [
      '⌚', '📱', '📲', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '🖲️', '🕹️',
      '📷', '📹', '🎦', '☎️', '📺', '📻', '🎤',
      '🎧', '⏱️', '⏳', '🔋', '💡', '🔦', '🧯',
      '💵', '💳', '💎', '🔨', '🔧', '🔑', '⚙️', '📘'
    ]
  },
  {
    category: 'Hearts, Symbols & Flags 💖',
    emojis: [
      '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❤️‍🔥', '❤️‍🩹', '❣️', '💕', '💞', '💓',
      '💗', '💖', '💘', '💝', '💟', '☮️', '✝️', '☪️', '🕉️', '☸️', '✡️', '🕎', '☯️', '♈', '♉', '♊',
      '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓', '🔀', '🔁', '🔂', '▶️', '🏁', '🚩', '🎌',
      '🏴', '🏳️', '🏳️‍🌈', '🏳️‍⚧️', '🇺🇳', '🇺🇸', '🇬🇧', '🇨🇦', '🇯🇵', '🇩🇪', '🇫🇷', '🇮🇹', '🇪🇸', '🇮🇳', '🇧🇷', '🇦🇺'
    ]
  }
];

interface EmojiPickerProps {
  selectedEmoji: string;
  onSelect: (emoji: string) => void;
  accent: string;
  borderHex: string;
}

const EmojiPicker = React.memo(function EmojiPicker({ selectedEmoji, onSelect, accent, borderHex }: EmojiPickerProps) {
  return (
    <div 
      className="space-y-2 max-h-[160px] overflow-y-auto p-2 bg-[#fcfbf9] border rounded-sm text-sm emoji-scrollbar"
      style={{ borderColor: borderHex }}
    >
      {EMOJIS_CATEGORIES.map(cat => (
        <div key={cat.category} className="space-y-1">
          <div className="text-[9px] font-black text-stone-500 uppercase tracking-widest">{cat.category}</div>
          <div className="flex flex-wrap gap-1">
            {cat.emojis.map(emo => {
              const isSelected = selectedEmoji === emo;
              return (
                <button
                  key={emo}
                  type="button"
                  onClick={() => onSelect(emo)}
                  className={`w-7 h-7 text-base flex items-center justify-center hover:bg-white border rounded transition-all cursor-pointer ${
                    isSelected 
                      ? 'text-white scale-110 shadow-sm font-bold' 
                      : 'border-transparent text-stone-700'
                  }`}
                  style={isSelected ? { backgroundColor: accent, borderColor: accent } : {}}
                >
                  {emo}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
});

export default function App() {
  const [year, setYear] = useState<number>(2026);
  const [month, setMonth] = useState<string>('January');
  
  // User Personal Space State
  const [userId, setUserId] = useState<string>(() => localStorage.getItem('current_user_id') || 'guest');
  
  // Firebase Auth & Cloud Sync States
  const [fbUser, setFbUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'synced' | 'syncing' | 'error' | 'offline'>('offline');
  
  // Customization States
  const [theme, setTheme] = useState<'original' | 'olive' | 'dark' | 'slate' | 'warm' | 'darkOlive' | 'cherryWood'>(
    () => (localStorage.getItem('current_theme') as any) || 'original'
  );
  const [font, setFont] = useState<'inter' | 'roboto' | 'serif' | 'mono' | 'signature'>(
    () => (localStorage.getItem('current_font') as any) || 'inter'
  );
  const [accentColor, setAccentColor] = useState<string>(
    () => localStorage.getItem('current_accent_color') || ''
  );
  const [enableAnimations, setEnableAnimations] = useState<boolean>(
    () => localStorage.getItem('animations_enabled') !== 'false'
  );
  const [isThemePanelOpen, setIsThemePanelOpen] = useState(false);
  const [activeMenuHabitId, setActiveMenuHabitId] = useState<string | null>(null);
  const [isLeftPanelMenuOpen, setIsLeftPanelMenuOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const [habits, setHabits] = useState<Habit[]>([]);
  const [mentalState, setMentalState] = useState<MentalState>({ mood: {}, motivation: {} });
  
  // Custom habits state
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitEmoji, setNewHabitEmoji] = useState('⭐');
  const [newHabitGoal, setNewHabitGoal] = useState(31);

  // Editing habit state
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [editHabitName, setEditHabitName] = useState('');
  const [editHabitEmoji, setEditHabitEmoji] = useState('⭐');
  const [editHabitGoal, setEditHabitGoal] = useState(31);

  // Deleting habit state
  const [deletingHabit, setDeletingHabit] = useState<Habit | null>(null);

  // Editing mental state day
  const [editingDay, setEditingDay] = useState<number | null>(null);

  // Active theme calculations
  const activeTheme = useMemo(() => {
    const base = THEMES[theme];
    if (accentColor) {
      return {
        ...base,
        accent: accentColor,
      };
    }
    return base;
  }, [theme, accentColor]);

  // Days in selected month
  const daysInMonth = useMemo(() => {
    const monthIndex = [
      'January', 'February', 'March', 'April', 'May', 'June', 
      'July', 'August', 'September', 'October', 'November', 'December'
    ].indexOf(month);
    
    return new Date(year, monthIndex + 1, 0).getDate();
  }, [month, year]);

  const getWeekdayName = React.useCallback((dayNum: number) => {
    const monthIndex = [
      'January', 'February', 'March', 'April', 'May', 'June', 
      'July', 'August', 'September', 'October', 'November', 'December'
    ].indexOf(month);
    const date = new Date(year, monthIndex, dayNum);
    const weekdayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    return weekdayNames[date.getDay()];
  }, [month, year]);

  // Sync on auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setFbUser(u);
      setAuthLoading(false);
      if (u) {
        setUserId(u.uid);
        localStorage.setItem('current_user_id', u.uid);
      } else {
        setUserId('guest');
        localStorage.setItem('current_user_id', 'guest');
      }
    });
    return () => unsubscribe();
  }, []);

  // Sync to local storage & cloud
  const saveState = async (updatedHabits: Habit[], updatedMental: MentalState) => {
    // Save locally first for high responsiveness
    localStorage.setItem(`habits_user_${userId}_${year}_${month}`, JSON.stringify(updatedHabits));
    localStorage.setItem(`mental_user_${userId}_${year}_${month}`, JSON.stringify(updatedMental));

    if (userId === 'guest') {
      setCloudSyncStatus('offline');
      return;
    }

    setCloudSyncStatus('syncing');
    try {
      const { doc, setDoc } = await import('firebase/firestore');
      const year_month = `${year}_${month}`;
      const docRef = doc(db, 'users', userId, 'data', year_month);
      
      await setDoc(docRef, {
        habits: updatedHabits,
        mentalState: updatedMental,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      
      setCloudSyncStatus('synced');
    } catch (err) {
      console.error("Error saving to Firestore:", err);
      setCloudSyncStatus('error');
      handleFirestoreError(err, OperationType.WRITE, `users/${userId}/data/${year}_${month}`);
    }
  };

  // Load state when userId, year, or month changes
  useEffect(() => {
    let isMounted = true;
    
    const loadData = async () => {
      const year_month = `${year}_${month}`;
      
      // Default offline load first for immediate UI response
      const savedHabits = localStorage.getItem(`habits_user_${userId}_${year}_${month}`);
      const savedMental = localStorage.getItem(`mental_user_${userId}_${year}_${month}`);
      
      if (savedHabits && savedMental) {
        setHabits(JSON.parse(savedHabits));
        setMentalState(JSON.parse(savedMental));
      } else {
        setHabits([]);
        setMentalState({ mood: {}, motivation: {} });
      }

      if (userId === 'guest') {
        setCloudSyncStatus('offline');
        return;
      }

      setCloudSyncStatus('syncing');
      try {
        const { doc, getDoc, setDoc } = await import('firebase/firestore');
        const docRef = doc(db, 'users', userId, 'data', year_month);
        const docSnap = await getDoc(docRef);

        if (!isMounted) return;

        if (docSnap.exists()) {
          const data = docSnap.data();
          const loadedHabits = data.habits || [];
          const loadedMental = data.mentalState || { mood: {}, motivation: {} };
          
          setHabits(loadedHabits);
          setMentalState(loadedMental);
          
          // Sync back to local storage
          localStorage.setItem(`habits_user_${userId}_${year}_${month}`, JSON.stringify(loadedHabits));
          localStorage.setItem(`mental_user_${userId}_${year}_${month}`, JSON.stringify(loadedMental));
          setCloudSyncStatus('synced');
        } else {
          // If Firestore is empty, see if we can migrate the guest data or local data
          const guestHabits = localStorage.getItem(`habits_user_guest_${year}_${month}`);
          const guestMental = localStorage.getItem(`mental_user_guest_${year}_${month}`);
          
          let habitsToUpload: Habit[] = [];
          let mentalToUpload: MentalState = { mood: {}, motivation: {} };

          if (savedHabits && savedMental) {
            habitsToUpload = JSON.parse(savedHabits);
            mentalToUpload = JSON.parse(savedMental);
          } else if (guestHabits && guestMental) {
            habitsToUpload = JSON.parse(guestHabits);
            mentalToUpload = JSON.parse(guestMental);
          }

          if (habitsToUpload.length > 0) {
            await setDoc(docRef, {
              habits: habitsToUpload,
              mentalState: mentalToUpload,
              updatedAt: new Date().toISOString()
            });
            if (isMounted) {
              setHabits(habitsToUpload);
              setMentalState(mentalToUpload);
              localStorage.setItem(`habits_user_${userId}_${year}_${month}`, JSON.stringify(habitsToUpload));
              localStorage.setItem(`mental_user_${userId}_${year}_${month}`, JSON.stringify(mentalToUpload));
              setCloudSyncStatus('synced');
            }
          } else {
            setCloudSyncStatus('synced');
          }
        }
      } catch (err) {
        console.error("Error loading from Firestore:", err);
        if (isMounted) {
          setCloudSyncStatus('error');
        }
        handleFirestoreError(err, OperationType.GET, `users/${userId}/data/${year_month}`);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [userId, month, year]);

  // Handle resetting the selected month and year's data (local and cloud)
  const handleResetData = async () => {
    const emptyHabits: Habit[] = [];
    const emptyMental: MentalState = { mood: {}, motivation: {} };
    
    setHabits(emptyHabits);
    setMentalState(emptyMental);
    await saveState(emptyHabits, emptyMental);
    setIsResetConfirmOpen(false);
    setIsLeftPanelMenuOpen(false); // Close the drawer too for a clean flow
  };


  // Load preset demo/sample data for users to visualize easily
  const seedSampleData = () => {
    const demoHabits: Habit[] = [
      {
        id: `habit_1_${Date.now()}`,
        name: 'Morning Workout',
        emoji: '💪',
        goal: 22,
        checkedDays: { 1: true, 2: true, 4: true, 5: true, 7: true, 8: true, 10: true, 11: true, 13: true, 14: true, 15: true, 17: true, 18: true, 20: true, 21: true, 22: true, 24: true, 25: true, 27: true, 28: true }
      },
      {
        id: `habit_2_${Date.now()}`,
        name: 'Mindfulness Yoga',
        emoji: '🧘',
        goal: 26,
        checkedDays: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 8: true, 9: true, 10: true, 11: true, 12: true, 14: true, 15: true, 16: true, 17: true, 18: true, 19: true, 21: true, 22: true, 23: true, 24: true, 25: true, 26: true, 28: true, 29: true }
      },
      {
        id: `habit_3_${Date.now()}`,
        name: 'Hydration (3L Water)',
        emoji: '💧',
        goal: 28,
        checkedDays: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true, 10: true, 11: true, 12: true, 13: true, 14: true, 15: true, 16: true, 17: true, 18: true, 19: true, 20: true, 21: true, 22: true, 23: true, 24: true, 25: true, 26: true }
      },
      {
        id: `habit_4_${Date.now()}`,
        name: 'Read 10 Pages',
        emoji: '📖',
        goal: 18,
        checkedDays: { 2: true, 3: true, 5: true, 6: true, 8: true, 9: true, 11: true, 12: true, 14: true, 15: true, 17: true, 18: true, 20: true, 21: true, 23: true, 24: true, 26: true, 27: true }
      }
    ];

    const demoMoods: Record<number, number> = {};
    const demoMotivations: Record<number, number> = {};
    for (let d = 1; d <= 31; d++) {
      demoMoods[d] = Math.floor(Math.sin(d / 1.8) * 2) + 7;
      demoMotivations[d] = Math.floor(Math.cos(d / 2.2) * 2.5) + 6.5;
    }

    setHabits(demoHabits);
    const state = { mood: demoMoods, motivation: demoMotivations };
    setMentalState(state);
    saveState(demoHabits, state);
  };

  // Toggle check state for a habit on a specific day
  const toggleDay = (habitId: string, day: number) => {
    const updated = habits.map(h => {
      if (h.id === habitId) {
        const currentChecked = !!h.checkedDays[day];
        return {
          ...h,
          checkedDays: {
            ...h.checkedDays,
            [day]: !currentChecked
          }
        };
      }
      return h;
    });
    setHabits(updated);
    saveState(updated, mentalState);
  };

  // Update mental state score
  const updateMentalScore = (day: number, type: 'mood' | 'motivation', value: number) => {
    const updatedMental = {
      ...mentalState,
      [type]: {
        ...mentalState[type],
        [day]: value
      }
    };
    setMentalState(updatedMental);
    saveState(habits, updatedMental);
  };

  // Calculate dynamic statistics
  const totalPossibleChecks = habits.length * daysInMonth;
  const totalCompletedChecks = habits.reduce((sum, h) => {
    return sum + Object.keys(h.checkedDays).filter(d => h.checkedDays[Number(d)] && Number(d) <= daysInMonth).length;
  }, 0);
  const totalLeftChecks = Math.max(0, totalPossibleChecks - totalCompletedChecks);
  const overallCompletionPercentage = totalPossibleChecks > 0 
    ? parseFloat(((totalCompletedChecks / totalPossibleChecks) * 100).toFixed(1)) 
    : 0;

  // Group days into weeks dynamically based on actual calendar weeks (Monday to Sunday)
  const weeks = useMemo(() => {
    const w: { name: string; days: number[] }[] = [];
    const monthIndex = [
      'January', 'February', 'March', 'April', 'May', 'June', 
      'July', 'August', 'September', 'October', 'November', 'December'
    ].indexOf(month);

    let currentWeekDays: number[] = [];
    let weekNumber = 1;

    for (let d = 1; d <= daysInMonth; d++) {
      currentWeekDays.push(d);
      
      const date = new Date(year, monthIndex, d);
      const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

      // If Sunday (0) or the last day of the month, complete the current week
      if (dayOfWeek === 0 || d === daysInMonth) {
        w.push({
          name: `Week ${weekNumber}`,
          days: currentWeekDays
        });
        currentWeekDays = [];
        weekNumber++;
      }
    }
    return w;
  }, [month, year, daysInMonth]);

  // Calculate stats for each habit
  const habitStats = useMemo(() => {
    return habits.map(h => {
      const actual = Object.keys(h.checkedDays).filter(d => h.checkedDays[Number(d)] && Number(d) <= daysInMonth).length;
      const left = Math.max(0, h.goal - actual);
      const percentage = h.goal > 0 ? Math.round((actual / h.goal) * 100) : 0;
      return {
        id: h.id,
        name: h.name,
        emoji: h.emoji,
        goal: h.goal,
        actual,
        left,
        percentage
      };
    });
  }, [habits, daysInMonth]);

  // Leaderboard of Top Habits
  const topHabits = useMemo(() => {
    return [...habitStats]
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 10);
  }, [habitStats]);

  // Calculate progress on each day (for daily bar chart)
  const dailyProgressData = useMemo(() => {
    const data: { day: number; percentage: number }[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      if (habits.length === 0) {
        data.push({ day: d, percentage: 0 });
        continue;
      }
      const checkedCount = habits.filter(h => h.checkedDays[d]).length;
      const pct = Math.round((checkedCount / habits.length) * 100);
      data.push({ day: d, percentage: pct });
    }
    return data;
  }, [habits, daysInMonth]);

  // Calculate progress for each week (for weekly bar chart)
  const weeklyProgressData = useMemo(() => {
    return weeks.map((w, index) => {
      if (w.days.length === 0 || habits.length === 0) return 0;
      const totalPossible = w.days.length * habits.length;
      let checked = 0;
      w.days.forEach(d => {
        habits.forEach(h => {
          if (h.checkedDays[d]) checked++;
        });
      });
      return Math.round((checked / totalPossible) * 100);
    });
  }, [weeks, habits]);

  // Calculate maximum consecutive streak for any habit
  const maxStreak = useMemo(() => {
    let globalMax = 0;
    habits.forEach(h => {
      let currentStreak = 0;
      let maxHabitStreak = 0;
      for (let d = 1; d <= daysInMonth; d++) {
        if (h.checkedDays[d]) {
          currentStreak++;
          if (currentStreak > maxHabitStreak) {
            maxHabitStreak = currentStreak;
          }
        } else {
          currentStreak = 0;
        }
      }
      if (maxHabitStreak > globalMax) {
        globalMax = maxHabitStreak;
      }
    });
    return globalMax;
  }, [habits, daysInMonth]);

  // Check if there is any 100% completed day
  const hasPerfectDay = useMemo(() => {
    if (habits.length === 0) return false;
    return dailyProgressData.some(d => d.percentage === 100);
  }, [dailyProgressData, habits]);

  // Check if any habit has reached 100% of its goal
  const hasCompletedHabit = useMemo(() => {
    return habitStats.some(s => s.actual >= s.goal && s.goal > 0);
  }, [habitStats]);

  // Count active habits (with at least 1 check-in)
  const activeHabitsCount = useMemo(() => {
    return habitStats.filter(s => s.actual > 0).length;
  }, [habitStats]);

  // Check if overall progress is at least 50%
  const isHalfway = overallCompletionPercentage >= 50;

  // Compile achievements list
  const achievements = useMemo(() => {
    return [
      {
        id: 'first_step',
        title: 'First Step',
        desc: 'Record your very first habit check-in.',
        icon: '🎯',
        color: 'from-blue-500 to-indigo-600',
        unlocked: totalCompletedChecks > 0,
        progress: totalCompletedChecks > 0 ? 100 : 0,
        progressText: totalCompletedChecks > 0 ? 'Unlocked' : '0/1 checks'
      },
      {
        id: 'perfect_day',
        title: 'Perfect Day',
        desc: 'Achieve 100% completion in a single day.',
        icon: '☀️',
        color: 'from-amber-400 to-orange-500',
        unlocked: hasPerfectDay,
        progress: hasPerfectDay ? 100 : 0,
        progressText: hasPerfectDay ? 'Unlocked' : '0/1 days'
      },
      {
        id: 'week_streak',
        title: '7-Day Streak',
        desc: 'Maintain a 7-day consecutive streak for any habit.',
        icon: '🔥',
        color: 'from-red-500 to-orange-600',
        unlocked: maxStreak >= 7,
        progress: Math.min(100, Math.round((maxStreak / 7) * 100)),
        progressText: `${maxStreak}/7 days`
      },
      {
        id: 'habit_master',
        title: 'Habit Master',
        desc: 'Reach 100% of the goal for at least one habit.',
        icon: '🏆',
        color: 'from-yellow-400 to-amber-600',
        unlocked: hasCompletedHabit,
        progress: hasCompletedHabit ? 100 : 0,
        progressText: hasCompletedHabit ? 'Unlocked' : '0/1 done'
      },
      {
        id: 'halfway_there',
        title: 'Halfway There',
        desc: 'Achieve 50% or higher overall monthly progress.',
        icon: '🧗',
        color: 'from-emerald-400 to-teal-600',
        unlocked: isHalfway,
        progress: Math.min(100, Math.round((overallCompletionPercentage / 50) * 100)),
        progressText: `${overallCompletionPercentage}% / 50%`
      },
      {
        id: 'multi_disciplined',
        title: 'Multi-Habit',
        desc: 'Keep at least 5 different habits active this month.',
        icon: '🌟',
        color: 'from-purple-500 to-pink-600',
        unlocked: activeHabitsCount >= 5,
        progress: Math.min(100, Math.round((activeHabitsCount / 5) * 100)),
        progressText: `${activeHabitsCount}/5 active`
      }
    ];
  }, [totalCompletedChecks, hasPerfectDay, maxStreak, hasCompletedHabit, isHalfway, overallCompletionPercentage, activeHabitsCount]);

  // Reset function to clear user's local space
  const resetToDefault = () => {
    localStorage.removeItem(`habits_user_${userId}_${year}_${month}`);
    localStorage.removeItem(`mental_user_${userId}_${year}_${month}`);
    setHabits([]);
    setMentalState({ mood: {}, motivation: {} });
  };

  // Add new habit
  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    const newHabit: Habit = {
      id: `habit_${Date.now()}`,
      name: newHabitName,
      emoji: newHabitEmoji,
      goal: newHabitGoal,
      checkedDays: {}
    };

    const updated = [...habits, newHabit];
    setHabits(updated);
    saveState(updated, mentalState);

    setNewHabitName('');
    setNewHabitEmoji('⭐');
    setNewHabitGoal(31);
    setIsAddingHabit(false);
  };

  // Edit an existing habit
  const handleEditHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHabit || !editHabitName.trim()) return;

    const updated = habits.map(h => {
      if (h.id === editingHabit.id) {
        return {
          ...h,
          name: editHabitName,
          emoji: editHabitEmoji,
          goal: editHabitGoal
        };
      }
      return h;
    });

    setHabits(updated);
    saveState(updated, mentalState);
    setEditingHabit(null);
  };

  // Open Edit Modal for a habit
  const startEditHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setEditHabitName(habit.name);
    setEditHabitEmoji(habit.emoji);
    setEditHabitGoal(habit.goal);
  };

  // Delete habit
  const handleDeleteHabit = (id: string) => {
    const updated = habits.filter(h => h.id !== id);
    setHabits(updated);
    saveState(updated, mentalState);
    setDeletingHabit(null);
  };

  // Google Authentication
  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error("Google auth error", err);
      // Fallback message if block popups or general error
      setAuthError("Failed to sign in with Google popup. Try email login instead.");
    }
  };

  // Email/Password Authentication Submit
  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword.trim()) return;
    setAuthError('');
    setCloudSyncStatus('syncing');
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, authEmail.trim(), authPassword);
      } else {
        await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword);
      }
      setAuthEmail('');
      setAuthPassword('');
      setShowEmailForm(false);
    } catch (err: any) {
      console.error("Email auth error", err);
      let errMsg = "Failed to authenticate.";
      if (err.code === 'auth/wrong-password') errMsg = "Incorrect password.";
      else if (err.code === 'auth/user-not-found') errMsg = "No user found with this email.";
      else if (err.code === 'auth/email-already-in-use') errMsg = "Email already in use.";
      else if (err.code === 'auth/invalid-email') errMsg = "Invalid email format.";
      else if (err.code === 'auth/weak-password') errMsg = "Password should be at least 6 characters.";
      setAuthError(errMsg);
      setCloudSyncStatus('error');
    }
  };

  // Sign Out
  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Sign out error", err);
    }
  };

  return (

    <div 
      className={`min-h-screen transition-all duration-300 p-3 sm:p-6 2xl:p-10 flex flex-col items-center relative overflow-x-hidden selection:bg-stone-600 selection:text-white ${activeTheme.bg} ${activeTheme.text}`}
      style={{ fontFamily: FONTS[font] }}
    >
      <style dangerouslySetInnerHTML={{ __html: `
        *, *::placeholder, select, option, input, button, textarea {
          font-family: ${FONTS[font]} !important;
        }
      `}} />

      {!enableAnimations && (
        <style dangerouslySetInnerHTML={{ __html: `
          *, *::before, *::after {
            transition: none !important;
            transition-duration: 0s !important;
            animation: none !important;
            animation-duration: 0s !important;
          }
        `}} />
      )}
      
      {/* Pristine Minimal Header bar */}
      <div className={`w-full max-w-[1800px] 2xl:max-w-[2300px] flex flex-wrap justify-between items-center mb-5 px-1 relative z-10 text-sm border-b pb-4 ${activeTheme.border}`}>
        <div className="flex items-center gap-2">
          <span 
            className="inline-block w-3.5 h-3.5 rounded-full animate-pulse-glow" 
            style={{ backgroundColor: activeTheme.accent }}
          ></span>
          <span className="font-mono tracking-widest font-black text-2xl uppercase">011</span>
        </div>
        <div className="flex gap-4 items-center font-mono text-xs sm:text-sm" style={{ color: activeTheme.accent }}>
          <span>PERSONAL WORKSPACE</span>
          <span className="opacity-30">|</span>
          <span className="font-bold">USER ID: {userId.toUpperCase()}</span>
          <span className="opacity-30">|</span>
          <span>SYSTEM ONLINE</span>
        </div>
      </div>

      {/* Main Dashboard Container */}
      <div className={`w-full max-w-[1800px] 2xl:max-w-[2300px] rounded-[12px] p-3 sm:p-4 2xl:p-6 border shadow-sm select-none relative overflow-x-auto min-w-[1100px] xl:min-w-0 transition-colors duration-300 ${activeTheme.containerBg} ${activeTheme.border}`}>
        <div className="space-y-4 2xl:space-y-6">
          
          {/* TOP ROW: Title & Charts */}
         <div className="grid grid-cols-12 gap-1">
            
            {/* Box 1: Personal Control & Settings */}
            <div className={`col-span-3 border p-4 shadow-sm transition-colors duration-300 relative flex flex-col justify-center ${activeTheme.cardBg} ${activeTheme.border}`}>
              
              <div className="flex flex-col gap-5 py-2">
                {/* Header Banner with Nested Small Menu Button */}
                <div className="relative">
                  <div 
                    className="text-white text-center py-2.5 px-8 font-bold tracking-widest text-lg uppercase rounded-sm shadow-sm transition-colors duration-300"
                    style={{ backgroundColor: activeTheme.accent }}
                  >
                    <span className="leading-none block">011 TRACKER</span>
                    <span className="block text-[10px] font-normal font-serif lowercase mt-1 opacity-90">- {month} {year} -</span>
                  </div>

                  {/* Tiny, clean Menu button nestled in the top-right corner */}
                  <button
                    type="button"
                    onClick={() => setIsLeftPanelMenuOpen(!isLeftPanelMenuOpen)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 flex items-center justify-center rounded-sm text-white/80 hover:text-white hover:bg-white/15 active:scale-90 transition-all cursor-pointer"
                    title="Workspace Control Panel"
                  >
                    <Menu className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Symmetrical divider */}
                <div className="flex items-center justify-center gap-2">
                  <div className={`h-[1px] flex-1 border-t border-dashed ${activeTheme.border} opacity-50`}></div>
                  <span className="text-[10px] font-mono tracking-widest opacity-40 uppercase">HEAD PLANNER</span>
                  <div className={`h-[1px] flex-1 border-t border-dashed ${activeTheme.border} opacity-50`}></div>
                </div>

                {/* Calendar Settings */}
                <div className="space-y-1.5">
                  <div className={`text-[10px] font-black px-2 py-0.5 border uppercase tracking-wider text-center ${activeTheme.border} ${activeTheme.cardInnerBg}`}>
                    📅 CALENDAR SETTINGS
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-xs">
                    <div className={`p-1.5 flex justify-between items-center border ${activeTheme.border} ${activeTheme.cardInnerBg}`}>
                      <span className="font-black text-[9px] opacity-75">YEAR</span>
                      <select 
                        value={year} 
                        onChange={(e) => setYear(Number(e.target.value))}
                        className={`font-mono font-bold bg-transparent outline-none text-right cursor-pointer`}
                      >
                        <option value={2025}>2025</option>
                        <option value={2026}>2026</option>
                        <option value={2027}>2027</option>
                      </select>
                    </div>
                    <div className={`p-1.5 flex justify-between items-center border ${activeTheme.border} ${activeTheme.cardInnerBg}`}>
                      <span className="font-black text-[9px] opacity-75">MONTH</span>
                      <select 
                        value={month} 
                        onChange={(e) => setMonth(e.target.value)}
                        className={`font-mono font-bold bg-transparent outline-none text-right cursor-pointer`}
                      >
                        {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dropdown Menu Overlay */}
              <AnimatePresence>
                {isLeftPanelMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className={`absolute inset-x-2 top-2 z-30 shadow-xl flex flex-col gap-3.5 h-fit min-h-[calc(100%-16px)] p-3 rounded-sm border overflow-visible pb-4 ${activeTheme.cardBg} ${activeTheme.border}`}
                  >
                    {/* Menu Header with Close button */}
                    <div className="flex justify-between items-center border-b pb-1.5">
                      <span className="text-[10px] font-black tracking-widest uppercase opacity-75">⚙️ CONTROL PANEL</span>
                      <button
                        type="button"
                        onClick={() => setIsLeftPanelMenuOpen(false)}
                        className={`p-1 rounded-sm border hover:bg-black/5 cursor-pointer ${activeTheme.border}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Full layout controls without scrolling */}
                    <div className="space-y-4 flex-1 overflow-visible">
                      {/* Theme & Style Toggle button */}
                      <div className="space-y-1">
                        <div className={`text-[10px] font-black px-2 py-0.5 border uppercase tracking-wider text-center ${activeTheme.border} ${activeTheme.cardInnerBg}`}>
                          🎨 VISUAL STYLE
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsThemePanelOpen(true);
                            setIsLeftPanelMenuOpen(false); // Close menu when opening theme modal
                          }}
                          className="w-full text-white py-2 px-2 text-xs font-black uppercase rounded-sm shadow-sm transition-all hover:opacity-90 active:translate-y-0.5 cursor-pointer flex flex-col items-center justify-center gap-1"
                          style={{ backgroundColor: activeTheme.accent }}
                        >
                          <div className="flex items-center gap-1.5 font-bold">
                            <Palette className="w-3.5 h-3.5" />
                            <span>THEME SETTINGS</span>
                          </div>
                          <div className="text-[9px] opacity-75 font-mono lowercase tracking-normal flex gap-1.5 items-center">
                            <span className="bg-black/15 px-1 py-0.5 rounded uppercase">{theme}</span>
                            <span>•</span>
                            <span className="bg-black/15 px-1 py-0.5 rounded uppercase">{font}</span>
                          </div>
                        </button>
                      </div>

                      {/* Database & Account Cloud Sync */}
                      <div className="space-y-1.5">
                        <div className={`text-[10px] font-black px-2 py-0.5 border uppercase tracking-wider text-center flex items-center justify-center gap-1.5 ${activeTheme.border} ${activeTheme.cardInnerBg}`}>
                          {userId === 'guest' ? <CloudOff className="w-3.5 h-3.5 opacity-70" /> : <Cloud className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />}
                          <span>DATABASE & CLOUD SYNC</span>
                        </div>

                        {authLoading ? (
                          <div className="text-center py-2 text-xs font-mono opacity-60">
                            Securing cloud link...
                          </div>
                        ) : userId === 'guest' ? (
                          <div className={`p-2 border rounded-sm text-xs space-y-2 ${activeTheme.border} ${activeTheme.cardInnerBg}`}>
                            <p className="text-[10px] opacity-75 leading-tight text-center">
                              Login to automatically sync your habit checklist and mental logs across sessions.
                            </p>

                            {/* Google Sign In */}
                            <button
                              type="button"
                              onClick={handleGoogleSignIn}
                              className="w-full py-1.5 px-2 text-xs font-bold border border-stone-300 bg-white hover:bg-stone-50 cursor-pointer flex items-center justify-center gap-1.5 rounded transition-all shadow-sm text-stone-700"
                            >
                              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fillRule="evenodd" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                              </svg>
                              <span>Sign In with Google</span>
                            </button>

                            <div className="text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  setShowEmailForm(!showEmailForm);
                                  setAuthError('');
                                }}
                                className="text-[9px] font-bold uppercase tracking-wider underline opacity-75 hover:opacity-100 cursor-pointer"
                              >
                                {showEmailForm ? "Hide Email Login" : "Or Sign In via Email"}
                              </button>
                            </div>

                            {showEmailForm && (
                              <form onSubmit={handleEmailAuthSubmit} className="space-y-2 pt-1 border-t border-dashed border-stone-200">
                                <div className="flex items-center gap-1 bg-white border rounded-sm px-1.5 py-1">
                                  <Mail className="w-3.5 h-3.5 opacity-60 flex-shrink-0 text-stone-500" />
                                  <input
                                    type="email"
                                    required
                                    placeholder="Email address"
                                    value={authEmail}
                                    onChange={(e) => setAuthEmail(e.target.value)}
                                    className="w-full bg-transparent text-[10px] outline-none text-[#2d2a27]"
                                  />
                                </div>

                                <div className="flex items-center gap-1 bg-white border rounded-sm px-1.5 py-1">
                                  <Lock className="w-3.5 h-3.5 opacity-60 flex-shrink-0 text-stone-500" />
                                  <input
                                    type="password"
                                    required
                                    placeholder="Password"
                                    value={authPassword}
                                    onChange={(e) => setAuthPassword(e.target.value)}
                                    className="w-full bg-transparent text-[10px] outline-none text-[#2d2a27]"
                                  />
                                </div>

                                {authError && (
                                  <div className="text-[9px] text-red-600 font-mono font-bold leading-tight bg-red-50 p-1 border border-red-200 rounded-sm">
                                    ⚠️ {authError}
                                  </div>
                                )}

                                <button
                                  type="submit"
                                  className="w-full py-1.5 text-[10px] font-black uppercase text-white tracking-wider rounded-sm shadow-sm hover:opacity-95 cursor-pointer"
                                  style={{ backgroundColor: activeTheme.accent }}
                                >
                                  {isSignUp ? "Create Account" : "Access Database"}
                                </button>

                                <div className="text-center">
                                  <button
                                    type="button"
                                    onClick={() => setIsSignUp(!isSignUp)}
                                    className="text-[9px] opacity-75 hover:underline cursor-pointer"
                                  >
                                    {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
                                  </button>
                                </div>
                              </form>
                            )}
                          </div>
                        ) : (
                          <div className={`p-2 border rounded-sm text-xs space-y-1.5 ${activeTheme.border} ${activeTheme.cardInnerBg}`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                                <span className="text-[10px] font-black text-emerald-700 uppercase">Cloud Sync Active</span>
                              </div>
                              <span className="font-mono text-[8px] bg-stone-100 border px-1 rounded uppercase">
                                {cloudSyncStatus}
                              </span>
                            </div>

                            <div className="text-[10px] opacity-80 break-all leading-tight text-[#2d2a27]">
                              <span className="font-black text-[9px] block opacity-60 uppercase text-[#615d58]">User Database Email:</span>
                              {fbUser?.email || "Synced User"}
                            </div>

                            {authError && (
                              <div className="text-[9px] text-red-600 font-mono leading-tight">
                                {authError}
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={handleSignOut}
                              className="w-full py-1 px-1.5 border border-red-300 text-red-700 bg-red-50 hover:bg-red-100 hover:text-red-800 text-[10px] font-black uppercase tracking-wider cursor-pointer rounded-sm flex items-center justify-center gap-1 transition-all"
                            >
                              <LogOut className="w-3.5 h-3.5" />
                              <span>Log Out / Securely Disconnect</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Danger Zone / Reset Options */}
                      <div className="pt-2 border-t border-dashed border-stone-300">
                        <div className={`text-[10px] font-black px-2 py-0.5 border uppercase tracking-wider text-center text-red-700 bg-red-50 ${activeTheme.border}`}>
                          ⚠️ DANGER ZONE
                        </div>
                        <div className="mt-1.5">
                          <button
                            type="button"
                            onClick={() => setIsResetConfirmOpen(true)}
                            className="w-full py-2 px-2 text-xs font-black uppercase rounded-sm shadow-sm transition-all text-white bg-red-600 hover:bg-red-700 active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>RESET DATA</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Confirmation Dialog Overlay inside the Drawer */}
                    <AnimatePresence>
                      {isResetConfirmOpen && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-stone-900/95 text-white z-40 p-4 flex flex-col justify-center items-center text-center rounded-sm"
                        >
                          <AlertCircle className="w-10 h-10 text-red-500 mb-3 animate-bounce" />
                          <h4 className="text-sm font-black uppercase tracking-wider text-red-400">CRITICAL ACTION</h4>
                          <p className="text-[11px] text-stone-300 mt-2 leading-relaxed max-w-[200px]">
                            This will permanently delete all your habits and mental logs for <span className="font-bold text-white uppercase">{month} {year}</span> from this device and the cloud.
                          </p>
                          <p className="text-[10px] text-red-400 font-bold uppercase tracking-widest mt-1">
                            This cannot be undone!
                          </p>
                          
                          <div className="flex flex-col gap-2 w-full mt-5 max-w-[180px]">
                            <button
                              type="button"
                              onClick={handleResetData}
                              className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-wider text-xs rounded-sm cursor-pointer shadow-md transition-all active:scale-95"
                            >
                              YES, ERASE EVERYTHING
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsResetConfirmOpen(false)}
                              className="w-full py-1.5 border border-stone-500 hover:bg-white/10 text-stone-300 font-bold uppercase tracking-wider text-[10px] rounded-sm cursor-pointer transition-all"
                            >
                              CANCEL / GO BACK
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Box 2: Daily Progress Bar Chart */}
            <div className={`col-span-4 border p-3 2xl:p-4 shadow-sm flex flex-col min-h-[160px] 2xl:min-h-[200px] transition-colors duration-300 ${activeTheme.cardBg} ${activeTheme.border}`}>
              <div className={`flex items-center gap-2 border-b pb-1.5 mb-1.5 ${activeTheme.border}`}>
                <TrendingUp className="w-4 h-4 text-[#10b981] stroke-[2.5]" />
                <span className="text-sm font-black tracking-wider uppercase text-[#2d2a27]">Daily Progress</span>
              </div>
              
              {/* Bar chart canvas container */}
              <div className="w-full flex flex-col flex-1 mt-1 select-none">
                {/* Plot Area */}
                <div className="flex-1 w-full relative flex items-end min-h-[75px]">
                  {/* Y Axis Grid Lines */}
                  <div className="absolute inset-y-0 left-0 right-0 pointer-events-none">
                    {[100, 75, 50, 25, 0].map((val, idx) => {
                      const topPercent = 100 - val;
                      return (
                        <div 
                          key={idx} 
                          className="absolute left-0 right-0 flex items-center h-0"
                          style={{ top: `${topPercent}%` }}
                        >
                          <span className="text-[9px] 2xl:text-[10px] font-mono font-bold text-[#615d58] w-7 pr-1 text-right absolute left-0 -translate-y-0">
                            {val}%
                          </span>
                          <div className="w-full border-t border-[#bbb8b1]/30 border-dashed ml-7" />
                        </div>
                      );
                    })}
                  </div>

                  {/* Vertical Bars */}
                  <div className="absolute inset-y-0 left-7 right-0 flex items-end justify-between z-10">
                    {dailyProgressData.map((d, idx) => (
                      <div 
                         key={d.day} 
                         className="flex-1 flex items-end justify-center h-full group relative px-[1px]"
                      >
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-1 bg-[#1a1918] text-white text-xs py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30 whitespace-nowrap shadow">
                          Day {d.day}: {d.percentage}%
                        </div>
                        {/* Active bar */}
                        <div 
                          className="w-full bg-[#57534e] hover:bg-[#292524] transition-all duration-300 relative border border-[#2d2a27]/10" 
                          style={{ height: `${d.percentage}%` }}
                        >
                          <div className="absolute inset-x-0 top-0 h-0.5 bg-white/10" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* X Axis Labels */}
                <div className="flex pl-7 pr-0 mt-3 mb-1 justify-between select-none">
                  {dailyProgressData.map((d) => (
                    <div key={d.day} className="flex-1 flex flex-col items-center leading-none px-[1px]">
                      <span className="text-[7px] 2xl:text-[8px] font-mono font-bold text-[#615d58] opacity-150 transform rotate-[-45deg] origin-center whitespace-nowrap inline-block">
                        {getWeekdayName(d.day)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {/* Box 3: Weekly Progress Bar Chart */}
            <div className={`col-span-2 border p-3 2xl:p-4 shadow-sm flex flex-col min-h-[160px] 2xl:min-h-[200px] transition-colors duration-300 ${activeTheme.cardBg} ${activeTheme.border}`}>
              <div className={`flex items-center gap-2 border-b pb-1.5 mb-1.5 ${activeTheme.border}`}>
                <TrendingUp className="w-4 h-4 text-[#10b981] stroke-[2.5]" />
                <span className="text-sm font-black tracking-wider uppercase text-[#2d2a27] whitespace-nowrap">Weekly Progress</span>
              </div>
              
              {/* Weekly Bar Chart container */}
              <div className="w-full flex flex-col flex-1 mt-1 select-none">
                {/* Plot Area */}
                <div className="flex-1 w-full relative flex items-end min-h-[75px]">
                  {/* Y Axis Grid Lines */}
                  <div className="absolute inset-y-0 left-0 right-0 pointer-events-none">
                    {[100, 75, 50, 25, 0].map((val, idx) => {
                      const topPercent = 100 - val;
                      return (
                        <div 
                          key={idx} 
                          className="absolute left-0 right-0 flex items-center h-0"
                          style={{ top: `${topPercent}%` }}
                        >
                          <span className="text-[9px] 2xl:text-[10px] font-mono font-bold text-[#615d58] w-7 pr-1 text-right absolute left-0 -translate-y-0">
                            {val}%
                          </span>
                          <div className="w-full border-t border-[#bbb8b1]/30 border-dashed ml-7" />
                        </div>
                      );
                    })}
                  </div>

                  {/* 5 bars */}
                  <div className="absolute inset-y-0 left-7 right-0 flex items-end justify-between z-10">
                    {weeklyProgressData.map((pct, idx) => (
                      <div key={idx} className="flex-1 h-full flex items-end justify-center group relative">
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-1 bg-[#1a1918] text-white text-xs py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30 whitespace-nowrap shadow">
                          Week {idx + 1}: {pct}%
                        </div>
                        {/* Active bar */}
                        <div 
                          className="w-5 sm:w-6 2xl:w-8 bg-[#57534e] hover:bg-[#292524] transition-all duration-300 relative border border-[#2d2a27]/10"
                          style={{ height: `${pct}%` }}
                        >
                          <div className="absolute inset-x-0 top-0 h-1 bg-white/10" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* X Axis Labels */}
                <div className="w-full pl-7 pr-0 mt-2 mb-1 select-none">
                  <div className="flex justify-between w-full">
                    {weeklyProgressData.map((_, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center justify-center min-w-0">
                        <span className="text-[7.5px] sm:text-[9.5px] 2xl:text-[10px] font-bold text-[#615d58] whitespace-nowrap font-mono text-center tracking-tighter sm:tracking-normal">
                          <span className="xs:hidden">W{idx + 1}</span>
                          <span className="hidden xs:inline">Week&nbsp;{idx + 1}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Box 4: Goal / Completed / Left Numbers */}
            <div className="col-span-1 bg-white border border-[#bbb8b1] p-2 shadow-sm flex flex-col justify-between text-center min-h-[160px] 2xl:min-h-[200px] gap-1">
              <div className="flex-1 flex flex-col justify-center border border-[#bbb8b1] bg-[#fcfbf9] py-0.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-[#615d58]">Goal</div>
                <div className="text-xl 2xl:text-2xl font-black font-mono text-[#2d2a27] leading-none">{totalPossibleChecks}</div>
              </div>
              <div className="flex-1 flex flex-col justify-center border border-[#bbb8b1] bg-[#fcfbf9] py-0.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-[#615d58]">Completed</div>
                <div className="text-xl 2xl:text-2xl font-black font-mono text-[#2d2a27] leading-none">{totalCompletedChecks}</div>
              </div>
              <div className="flex-1 flex flex-col justify-center border border-[#bbb8b1] bg-[#fcfbf9] py-0.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-[#615d58]">Left</div>
                <div className="text-xl 2xl:text-2xl font-black font-mono text-[#2d2a27] leading-none">{totalLeftChecks}</div>
              </div>
            </div>

            {/* Box 5: Overall Stats Circular Chart */}
            <div className={`col-span-2 border p-3 2xl:p-4 shadow-sm flex flex-col items-center min-h-[160px] 2xl:min-h-[200px] transition-colors duration-300 ${activeTheme.cardBg} ${activeTheme.border}`}>
              <div className={`w-full text-center border-b pb-1 mb-1 ${activeTheme.border}`}>
                <span className="text-sm font-black tracking-wider uppercase text-[#2d2a27]">Overall Stats</span>
              </div>

              {/* Centered Donut container */}
              <div className="flex-1 flex items-center justify-center w-full mt-1">
                {/* Donut Chart SVG */}
                <div className="relative w-24 h-24 2xl:w-28 2xl:h-28 flex items-center justify-center select-none">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    {/* Background circle */}
                    <path
                      className="text-[#e4e2de]"
                      stroke="currentColor"
                      strokeWidth="3.8"
                      fill="transparent"
                      d="M18 1.9 a 16.1 16.1 0 0 1 0 32.2 a 16.1 16.1 0 0 1 0 -32.2"
                    />
                    {/* Highlighted portion (Completed) */}
                    <path
                      className="text-[#57534e] transition-all duration-500 ease-out"
                      strokeDasharray={`${overallCompletionPercentage}, 100`}
                      stroke="currentColor"
                      strokeWidth="3.8"
                      fill="transparent"
                      d="M18 1.9 a 16.1 16.1 0 0 1 0 32.2 a 16.1 16.1 0 0 1 0 -32.2"
                    />
                  </svg>
                  {/* Central Text */}
                  <div className="absolute text-center">
                    <span className="text-base 2xl:text-lg font-black font-mono text-[#2d2a27]">{overallCompletionPercentage}%</span>
                  </div>

                  {/* Donut annotations pointing like the screenshot */}
                  <div className="absolute -top-1 -left-1 bg-[#e4e2de] text-[#2d2a27] border border-[#bbb8b1] text-[9px] font-mono font-black px-1 py-0.5 rounded shadow-xs">
                    {(100 - overallCompletionPercentage).toFixed(1)}%
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-[#57534e] text-white text-[9px] font-mono font-black px-1 py-0.5 rounded shadow-xs border border-white/20">
                    {overallCompletionPercentage}%
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* MIDDLE & BOTTOM ROW: Grid on Left, Analysis/Top 10 on Right */}
          <div className="grid grid-cols-12 gap-3 2xl:gap-5">
            
            {/* LEFT COLUMN: Checkbox Grid & Mental State */}
            <div className="col-span-9 flex flex-col gap-3 2xl:gap-5">
              
              {/* Grid Container */}
              <div className="bg-white border border-[#bbb8b1] p-1 shadow-sm overflow-x-auto">
                <table className="w-full border-collapse text-center table-fixed">
                  <colgroup>
                    {/* First column: 14% width to match labels */}
                    <col className="w-[14%] min-w-[160px]" />
                    {/* Dynamic Day columns: take the remaining width equally */}
                    {Array.from({ length: daysInMonth }).map((_, i) => (
                      <col key={i} style={{ width: `${86 / daysInMonth}%` }} />
                    ))}
                  </colgroup>
                  <thead>
                    
                    {/* Row 1: Week headers */}
                    <tr>
                      {/* Habit name column spacer */}
                      <th className="bg-[#bbb8b1] border border-white"></th>
                      {weeks.map((w, index) => (
                        <th 
                          key={index}
                          colSpan={w.days.length} 
                          className="bg-[#75726b] text-white text-xs font-black uppercase py-1 border border-white text-center select-none"
                        >
                          {w.name}
                        </th>
                      ))}
                    </tr>

                    {/* Row 2: Weekday indicators */}
                    <tr className="bg-[#e4e2de]">
                      <th className="bg-[#bbb8b1] text-sm font-black text-[#2d2a27] py-1 border border-white">
                        <div className="flex items-center justify-between px-2 w-full gap-2">
                          <span className="truncate tracking-wide text-xs">My Habits</span>
                          <button 
                            type="button"
                            onClick={() => setIsAddingHabit(true)}
                            className="w-4 h-4 rounded-full text-white flex items-center justify-center cursor-pointer transition-all hover:scale-110 active:scale-90 shadow-xs flex-shrink-0"
                            style={{ backgroundColor: activeTheme.accent }}
                            title="Add a new custom habit"
                          >
                            <Plus className="w-2.5 h-2.5 stroke-[3.5]" />
                          </button>
                        </div>
                      </th>
                      {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
                        <th 
                          key={day} 
                          className="text-[10px] 2xl:text-xs font-bold text-[#615d58] border border-white p-0.5 select-none"
                        >
                          {getWeekdayName(day)}
                        </th>
                      ))}
                    </tr>

                    {/* Row 3: Day numbers */}
                    <tr className="bg-[#e4e2de]">
                      <th className="bg-[#bbb8b1] border border-white text-sm text-left px-2 select-none">
                        <span className="text-[11px] text-[#615d58] font-mono">Count: {habits.length}</span>
                      </th>
                      {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
                        <th 
                          key={day} 
                          className="text-xs font-black text-[#2d2a27] font-mono border border-white p-0.5 select-none bg-[#bbb8b1]/30"
                        >
                          {day}
                        </th>
                      ))}
                    </tr>

                  </thead>
                  <tbody>
                    
                    {/* Habit Grid Checkboxes */}
                    {habits.map((habit) => (
                      <tr key={habit.id} className="hover:bg-black/[0.02] transition-colors">
                        
                        {/* Habit header label */}
                        <td className="bg-[#bbb8b1] border border-white text-left px-2 py-1.5 text-sm font-bold text-[#2d2a27] relative group">
                          <div className="flex items-center justify-between w-full h-full">
                            <span className="truncate flex items-center gap-1.5 pr-2">
                              <span title={habit.name} className="truncate">{habit.name}</span>
                              <span className="text-base leading-none">{habit.emoji}</span>
                            </span>
                            
                            {/* 3 dots trigger button */}
                            <div className="relative flex items-center">
                              <button 
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveMenuHabitId(activeMenuHabitId === habit.id ? null : habit.id);
                                }}
                                className="text-stone-700 hover:text-stone-900 hover:bg-black/10 p-0.5 rounded-full cursor-pointer transition-colors"
                                title="Habit Options"
                              >
                                <MoreVertical className="w-3 h-3" />
                              </button>

                              {/* Dropdown Menu */}
                              {activeMenuHabitId === habit.id && (
                                <>
                                  <div 
                                    className="fixed inset-0 z-20 cursor-default" 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveMenuHabitId(null);
                                    }}
                                  />
                                  <div className="absolute right-0 top-6 z-30 bg-white border border-stone-300 rounded shadow-lg py-1 w-28 text-[11px] font-mono normal-case font-black text-stone-800">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        startEditHabit(habit);
                                        setActiveMenuHabitId(null);
                                      }}
                                      className="w-full text-left px-2.5 py-1.5 hover:bg-stone-100 flex items-center gap-1.5"
                                    >
                                      <Edit className="w-3 h-3 text-stone-600" />
                                      <span>EDIT HABIT</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setDeletingHabit(habit);
                                        setActiveMenuHabitId(null);
                                      }}
                                      className="w-full text-left px-2.5 py-1.5 hover:bg-red-50 text-red-600 hover:text-red-700 flex items-center gap-1.5 border-t border-stone-100"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      <span>DELETE</span>
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Grid cells containing checkboxes */}
                        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                          const isChecked = !!habit.checkedDays[day];
                          return (
                            <td 
                              key={day} 
                              onClick={() => toggleDay(habit.id, day)}
                              className={`border border-[#bbb8b1]/60 p-0 text-center select-none cursor-pointer h-9 hover:bg-black/[0.04] transition-colors ${
                                isChecked ? 'bg-black/[0.02]' : 'bg-white'
                              }`}
                            >
                              <div className="w-full h-full flex items-center justify-center p-0.5">
                                <div className={`w-4 h-4 border border-[#75726b] rounded-sm flex items-center justify-center transition-all ${
                                  isChecked ? 'bg-[#75726b] text-white' : 'bg-white'
                                }`} style={isChecked ? { backgroundColor: activeTheme.accent, borderColor: activeTheme.accent } : {}}>
                                  {isChecked && (
                                    <Check className="w-3 h-3 stroke-[3]" />
                                  )}
                                </div>
                              </div>
                            </td>
                          );
                        })}

                      </tr>
                    ))}

                   {/* Spacer Row */}
                   <tr className="h-2 bg-transparent">
                     <td colSpan={daysInMonth + 1} className="border-none"></td>
                    </tr>

                    {/* Mental State Header Header */}
                    <tr className="bg-[#75726b] text-white">
                      <td className="w-[14%] min-w-[160px] text-left px-2 py-1 text-xs font-black uppercase border border-[#bbb8b1] tracking-wider bg-[#75726b]">
                        Mental state
                      </td>
                      <td colSpan={daysInMonth} className="text-[11px] font-mono border border-[#bbb8b1] text-right pr-2">
                      </td>
                    </tr>

                    {/* Mood scores */}
                    <tr className="hover:bg-black/[0.02] transition-colors">
                      <td className="w-[14%] min-w-[160px] bg-[#bbb8b1] border border-white text-left px-2 py-1.5 text-sm font-bold text-[#2d2a27]">
                        Mood 🧠
                      </td>+
                      
                      {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                        const val = mentalState.mood[day] || 7;
                        return (
                          <td 
                            key={day} 
                            onClick={() => setEditingDay(day)}
                            className="border border-[#bbb8b1]/60 text-xs font-mono font-bold text-[#2d2a27] bg-white hover:bg-[#eae8e4] cursor-pointer select-none h-8 py-1"
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Motivation scores */}
                    <tr className="hover:bg-black/[0.02] transition-colors">
                      <td className="w-[14%] min-w-[160px] bg-[#bbb8b1] border border-white text-left px-2 py-1.5 text-sm font-bold text-[#2d2a27]">
                        Motivation ⚡
                      </td>
                      {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                        const val = mentalState.motivation[day] || 7;
                        return (
                          <td 
                            key={day} 
                            onClick={() => setEditingDay(day)}
                            className="border border-[#bbb8b1]/60 text-xs font-mono font-bold text-[#2d2a27] bg-white hover:bg-[#eae8e4] cursor-pointer select-none h-8 py-1"
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>

                  </tbody>
                </table>
              </div>

              {/* Mental State Graph Line Chart */}
              <div className="bg-white border border-[#bbb8b1] p-4 shadow-sm">
                {/* Line chart canvas (SVG based with left alignment spacer) */}
                <div className="h-[120px] 2xl:h-[155px] w-full relative select-none flex">
                  {/* Left spacer matching the table's first column perfectly */}
                  <div className="w-[14%] min-w-[160px] border-r border-[#bbb8b1]/30 flex flex-col justify-between py-1 pr-3 text-right pointer-events-none select-none relative">
                    {/* Empty spacer but aligns Y-axis perfectly on the right edge */}
                    <div className="absolute inset-y-0 right-0 flex flex-col justify-between py-1 pr-2">
                      {[10, 8, 6, 4, 2].map((val) => (
                        <span key={val} className="text-[10px] font-mono font-black text-[#615d58] block leading-none">{val}</span>
                      ))}
                    </div>
                  </div>

                  {/* Active graph plot area spanning remaining 31 columns width */}
                  <div className="flex-1 h-full relative">
                    {/* Grid Y axis horizontal lines */}
                    <div className="absolute inset-y-0 left-0 right-0 flex flex-col justify-between pointer-events-none py-1">
                      {[10, 8, 6, 4, 2].map((val, idx) => (
                        <div key={idx} className="w-full flex items-center h-0 relative">
                          <div className="w-full border-t border-[#bbb8b1]/35" />
                        </div>
                      ))}
                    </div>

                    {/* SVG plots */}
                    <div className="absolute inset-y-0 left-0 right-0 z-10 h-full py-1">
                      <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 120" preserveAspectRatio="none">
                        {/* Generate points coordinates dynamically */}
                        {(() => {
                          const pointsCount = daysInMonth;
                          
                          // Helper to map score 1-10 to SVG Y (0 to 120, where 10 is near top 5 and 1 is near bottom 115)
                          const mapY = (score: number) => {
                            const clamp = Math.max(1, Math.min(10, score));
                            // Inverse map: 10 -> 8px, 1 -> 112px
                            return 112 - ((clamp - 1) * (104 / 9));
                          };

                          // Math formula to map point idx (0 to 30) to exactly centered X position of the table's column:
                          const mapX = (idx: number) => {
                            return (idx + 0.5) * (1000 / pointsCount);
                          };

                          const moodPoints = Array.from({ length: pointsCount }, (_, idx) => {
                            const d = idx + 1;
                            const score = mentalState.mood[d] || 7;
                            return { x: mapX(idx), y: mapY(score) };
                          });

                          const motivationPoints = Array.from({ length: pointsCount }, (_, idx) => {
                            const d = idx + 1;
                            const score = mentalState.motivation[d] || 7;
                            return { x: mapX(idx), y: mapY(score) };
                          });

                          const buildPath = (pts: { x: number; y: number }[]) => {
                            return pts.reduce((acc, p, idx) => {
                              return acc + `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y} `;
                            }, '');
                          };

                          const buildAreaPath = (pts: { x: number; y: number }[]) => {
                            if (pts.length === 0) return '';
                            const first = pts[0];
                            const last = pts[pts.length - 1];
                            const linePath = buildPath(pts);
                            return `${linePath} L ${last.x} 120 L ${first.x} 120 Z`;
                          };

                          return (
                            <>
                              <defs>
                                <linearGradient id="moodAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="#2d2a27" stopOpacity="0.18" />
                                  <stop offset="100%" stopColor="#2d2a27" stopOpacity="0.0" />
                                </linearGradient>
                                <linearGradient id="motivationAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="#75726b" stopOpacity="0.08" />
                                  <stop offset="100%" stopColor="#75726b" stopOpacity="0.0" />
                                </linearGradient>
                              </defs>

                              {/* Mood Shaded Area */}
                              <path
                                d={buildAreaPath(moodPoints)}
                                fill="url(#moodAreaGrad)"
                                className="transition-all duration-300"
                              />

                              {/* Motivation Shaded Area */}
                              <path
                                d={buildAreaPath(motivationPoints)}
                                fill="url(#motivationAreaGrad)"
                                className="transition-all duration-300"
                              />

                              {/* Motivation Line - Dash line */}
                              <path
                                d={buildPath(motivationPoints)}
                                fill="none"
                                stroke="#75726b"
                                strokeWidth="1.5"
                                strokeDasharray="3 3"
                                className="transition-all duration-300"
                              />

                              {/* Mood Line - Dark line */}
                              <path
                                d={buildPath(moodPoints)}
                                fill="none"
                                stroke="#2d2a27"
                                strokeWidth="2"
                                className="transition-all duration-300"
                              />

                              {/* Mood circular dots */}
                              {moodPoints.map((p, idx) => (
                                <circle
                                  key={`mood-dot-${idx}`}
                                  cx={p.x}
                                  cy={p.y}
                                  r="2.5"
                                  fill="#ffffff"
                                  stroke="#2d2a27"
                                  strokeWidth="1.5"
                                  className="cursor-pointer transition-all hover:r-3.5"
                                />
                              ))}

                              {/* Motivation circular dots */}
                              {motivationPoints.map((p, idx) => (
                                <circle
                                  key={`mot-dot-${idx}`}
                                  cx={p.x}
                                  cy={p.y}
                                  r="2"
                                  fill="#ffffff"
                                  stroke="#75726b"
                                  strokeWidth="1"
                                  className="cursor-pointer transition-all hover:r-3"
                                />
                              ))}
                            </>
                          );
                        })()}
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: Analysis & Top 10 Leaders */}
            <div className="col-span-3 flex flex-col gap-3 2xl:gap-5">
              
              {/* Box 6: Analysis Table */}
              <div className="bg-white border border-[#bbb8b1] p-2 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="bg-[#75726b] text-white text-sm font-black py-1.5 px-2.5 border border-[#75726b] uppercase tracking-wider text-center">
                    Analysis
                  </div>
                  
                  <div className="mt-1 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs 2xl:text-sm">
                      <thead>
                        <tr className="bg-[#bbb8b1] text-stone-800 font-black border-b border-[#bbb8b1] text-xs">
                          <th className="p-1.5">Habit</th>
                          <th className="p-1.5 text-center">Actual</th>
                          <th className="p-1.5 text-center">Left</th>
                          <th className="p-1.5">Progress</th>
                          <th className="p-1.5 text-right">%</th>
                        </tr>
                      </thead>
                      <tbody>
                        {habitStats.map((stat, idx) => (
                          <tr key={stat.id} className="border-b border-[#bbb8b1]/40 hover:bg-black/[0.02] transition-colors">
                            <td className="p-1.5 font-bold flex items-center gap-1.5 truncate max-w-[110px] 2xl:max-w-[140px]" title={stat.name}>
                              <span className="truncate">{stat.name}</span>
                              <span className="flex-shrink-0">{stat.emoji}</span>
                            </td>
                            <td className="p-2 text-center font-mono font-bold bg-[#bbb8b1]/15">
                              <span>{stat.actual}</span>
                              <span className="text-[10px] text-stone-500 font-normal block 2xl:inline">/{stat.goal}</span>
                            </td>
                            <td className="p-1.5 text-center font-mono">{stat.left}</td>
                            <td className="p-1.5 w-20">
                              <div className="w-full bg-[#dfdeda] h-2 rounded-full overflow-hidden border border-[#ffffff]/50">
                                <div 
                                  className="bg-[#75726b] h-full transition-all duration-500 ease-out"
                                  style={{ width: `${stat.percentage}%` }}
                                />
                              </div>
                            </td>
                            <td className="p-1.5 text-right font-mono font-bold">{stat.percentage}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Box 7: Top 10 Leaderboard */}
              <div className="bg-white border border-[#bbb8b1] p-2 shadow-sm">
                <div className="bg-[#75726b] text-white text-sm font-black py-1.5 px-2.5 border border-[#75726b] uppercase tracking-wider text-center">
                  TOP 10 DAILY HABIT
                </div>
                
                <div className="mt-2 divide-y divide-black/[0.08]">
                  {topHabits.map((item, idx) => (
                    <div key={item.id} className="flex items-center justify-between py-2 text-sm text-[#2d2a27]">
                      <div className="flex items-center gap-2 font-semibold">
                        <span className="w-5 h-5 bg-[#75726b]/10 text-[#2d2a27] font-mono text-xs font-bold rounded-full flex items-center justify-center border border-[#75726b]/20">
                          {idx + 1}
                        </span>
                        <span className="truncate max-w-[140px] flex items-center gap-1">
                          <span className="truncate">{item.name}</span>
                          <span>{item.emoji}</span>
                        </span>
                      </div>
                      <span className="font-mono text-xs font-bold bg-[#bbb8b1]/20 px-1.5 py-0.5 rounded border border-[#bbb8b1]/30">
                        {item.actual} days
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Box 8: Achievements */}
              <div className="bg-white border border-[#bbb8b1] p-2 shadow-sm">
                <div className="bg-[#75726b] text-white text-sm font-black py-1.5 px-2.5 border border-[#75726b] uppercase tracking-wider text-center flex items-center justify-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-300 animate-pulse-glow" />
                  <span>ACHIEVEMENTS</span>
                </div>
                
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {achievements.map((ach) => (
                    <div 
                      key={ach.id} 
                      className={`border p-2 rounded-sm relative flex flex-col justify-between transition-all duration-300 hover:shadow-md ${
                        ach.unlocked 
                          ? 'border-[#bbb8b1] bg-[#fdfbf7]' 
                          : 'border-dashed border-stone-300 bg-stone-50/50 opacity-60'
                      }`}
                    >
                      <div className="flex items-start gap-1.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-base shadow-sm flex-shrink-0 transition-transform hover:scale-110 duration-200 ${
                          ach.unlocked 
                            ? `bg-gradient-to-br ${ach.color} text-white` 
                            : 'bg-stone-200 text-stone-400'
                        }`}>
                          {ach.unlocked ? ach.icon : '🔒'}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className={`text-[10px] 2xl:text-xs font-black tracking-tight leading-none ${ach.unlocked ? 'text-[#2d2a27]' : 'text-stone-500'}`}>
                            {ach.title}
                          </h4>
                          <p className="text-[8px] 2xl:text-[9px] text-[#615d58] leading-tight mt-1 font-medium">
                            {ach.desc}
                          </p>
                        </div>
                      </div>
                      
                      {/* Mini Progress Bar */}
                      <div className="mt-2 pt-1.5 border-t border-black/[0.04] flex items-center justify-between gap-1.5">
                        <div className="flex-1 bg-stone-200 h-1 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              ach.unlocked ? 'bg-amber-500' : 'bg-stone-300'
                            }`}
                            style={{ width: `${ach.progress}%` }}
                          />
                        </div>
                        <span className="font-mono text-[7px] 2xl:text-[8px] font-bold text-stone-600 uppercase whitespace-nowrap">
                          {ach.progressText}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* MODAL: Edit Mood & Motivation for a day */}
      {editingDay !== null && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border-2 border-[#75726b] rounded-lg w-full max-w-sm p-4 shadow-2xl relative text-[#2d2a27]">
            <button 
              onClick={() => setEditingDay(null)}
              className="absolute top-2.5 right-2.5 hover:bg-black/5 p-1 rounded-full cursor-pointer transition-colors text-[#75726b]"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-sm font-black uppercase tracking-wider text-center border-b border-[#bbb8b1] pb-2 mb-4">
              Edit Day {editingDay} ({month} {year})
            </h3>
 
            <div className="space-y-4">
              {/* Mood Slider */}
              <div className="bg-[#fcfbf9] p-3 border border-[#bbb8b1] rounded-sm">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-black uppercase text-[#615d58]">🧠 Mood Score:</span>
                  <span className="text-sm font-black font-mono bg-white px-2 py-0.5 rounded border border-[#bbb8b1]">
                    {mentalState.mood[editingDay] || 7} / 10
                  </span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  value={mentalState.mood[editingDay] || 7}
                  onChange={(e) => updateMentalScore(editingDay, 'mood', Number(e.target.value))}
                  className="w-full accent-[#75726b] cursor-pointer mt-1"
                />
                <div className="flex justify-between text-[9px] text-[#615d58] font-bold mt-1">
                  <span>1 (Lowest)</span>
                  <span>5 (Average)</span>
                  <span>10 (Highest)</span>
                </div>
              </div>
 
              {/* Motivation Slider */}
              <div className="bg-[#fcfbf9] p-3 border border-[#bbb8b1] rounded-sm">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-black uppercase text-[#615d58]">⚡ Motivation Score:</span>
                  <span className="text-sm font-black font-mono bg-white px-2 py-0.5 rounded border border-[#bbb8b1]">
                    {mentalState.motivation[editingDay] || 7} / 10
                  </span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  value={mentalState.motivation[editingDay] || 7}
                  onChange={(e) => updateMentalScore(editingDay, 'motivation', Number(e.target.value))}
                  className="w-full accent-[#75726b] cursor-pointer mt-1"
                />
                <div className="flex justify-between text-[11px] text-[#615d58] font-black mt-1">
                  <span>1 (Lowest)</span>
                  <span>5 (Average)</span>
                  <span>10 (Highest)</span>
                </div>
              </div>
            </div>
 
            <button 
              onClick={() => setEditingDay(null)}
              className="mt-4 w-full bg-[#75726b] hover:bg-[#615d58] text-white py-2 text-sm font-black uppercase tracking-wider rounded-sm cursor-pointer transition-colors shadow"
            >
              Apply Values
            </button>
          </div>
        </div>
      )}
 
      {/* MODAL: Add Custom Habit */}
      {isAddingHabit && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form 
            onSubmit={handleAddHabit}
            className="bg-white border-2 rounded-lg w-full max-w-sm p-4 shadow-2xl relative text-[#2d2a27]"
            style={{ borderColor: activeTheme.accent }}
          >
            <button 
              type="button"
              onClick={() => setIsAddingHabit(false)}
              className="absolute top-2.5 right-2.5 hover:bg-black/5 p-1 rounded-full cursor-pointer transition-colors text-stone-500"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-base font-black uppercase tracking-wider text-center border-b pb-2 mb-4" style={{ borderColor: activeTheme.borderHex }}>
              Add New Custom Habit
            </h3>
 
            <div className="space-y-3">
              {/* Habit Name */}
              <div>
                <label className="block text-xs font-black uppercase mb-1 text-[#615d58]">Habit Name:</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Morning stretch, Drink 2L water..."
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                  className="w-full bg-white border rounded-sm px-2 py-1.5 text-sm outline-none text-[#2d2a27] focus:border-stone-500"
                  style={{ borderColor: activeTheme.borderHex }}
                />
              </div>
 
              {/* Emoji Selector with Categorized Network Emojis */}
              <div>
                <label className="block text-xs font-black uppercase mb-1 text-[#615d58]">Choose Icon / Emoji:</label>
                <EmojiPicker
                  selectedEmoji={newHabitEmoji}
                  onSelect={setNewHabitEmoji}
                  accent={activeTheme.accent}
                  borderHex={activeTheme.borderHex}
                />
              </div>
 
              {/* Goal Input */}
              <div>
                <label className="block text-xs font-black uppercase mb-1 text-[#615d58]">Target Monthly Goal (Days):</label>
                <input 
                  type="number" 
                  min="1"
                  max={daysInMonth}
                  required
                  value={newHabitGoal}
                  onChange={(e) => setNewHabitGoal(Math.min(daysInMonth, Number(e.target.value)))}
                  className="w-full bg-white border rounded-sm px-2 py-1.5 text-sm outline-none font-mono font-bold text-[#2d2a27] focus:border-stone-500"
                  style={{ borderColor: activeTheme.borderHex }}
                />
              </div>
            </div>
 
            <div className="mt-4 flex gap-2">
              <button 
                type="button"
                onClick={() => setIsAddingHabit(false)}
                className="flex-1 bg-stone-300 hover:bg-stone-400 text-stone-800 py-2.5 text-sm font-black uppercase rounded-sm cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-1 text-white py-2.5 text-sm font-black uppercase rounded-sm cursor-pointer transition-colors animate-pulse-glow"
                style={{ backgroundColor: activeTheme.accent }}
              >
                Create Habit
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: Edit Custom Habit */}
      {editingHabit !== null && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form 
            onSubmit={handleEditHabit}
            className="bg-white border-2 rounded-lg w-full max-w-sm p-4 shadow-2xl relative text-[#2d2a27]"
            style={{ borderColor: activeTheme.accent }}
          >
            <button 
              type="button"
              onClick={() => setEditingHabit(null)}
              className="absolute top-2.5 right-2.5 hover:bg-black/5 p-1 rounded-full cursor-pointer transition-colors text-stone-500"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-base font-black uppercase tracking-wider text-center border-b pb-2 mb-4" style={{ borderColor: activeTheme.borderHex }}>
              Edit Custom Habit
            </h3>
 
            <div className="space-y-3">
              {/* Habit Name */}
              <div>
                <label className="block text-xs font-black uppercase mb-1 text-[#615d58]">Habit Name:</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Morning stretch..."
                  value={editHabitName}
                  onChange={(e) => setEditHabitName(e.target.value)}
                  className="w-full bg-white border rounded-sm px-2 py-1.5 text-sm outline-none text-[#2d2a27] focus:border-stone-500"
                  style={{ borderColor: activeTheme.borderHex }}
                />
              </div>
 
              {/* Emoji Selector */}
              <div>
                <label className="block text-xs font-black uppercase mb-1 text-[#615d58]">Choose Icon / Emoji:</label>
                <EmojiPicker
                  selectedEmoji={editHabitEmoji}
                  onSelect={setEditHabitEmoji}
                  accent={activeTheme.accent}
                  borderHex={activeTheme.borderHex}
                />
              </div>
 
              {/* Goal Input */}
              <div>
                <label className="block text-xs font-black uppercase mb-1 text-[#615d58]">Target Monthly Goal (Days):</label>
                <input 
                  type="number" 
                  min="1"
                  max={daysInMonth}
                  required
                  value={editHabitGoal}
                  onChange={(e) => setEditHabitGoal(Math.min(daysInMonth, Number(e.target.value)))}
                  className="w-full bg-white border rounded-sm px-2 py-1.5 text-sm outline-none font-mono font-bold text-[#2d2a27] focus:border-stone-500"
                  style={{ borderColor: activeTheme.borderHex }}
                />
              </div>
            </div>
 
            <div className="mt-4 flex gap-2">
              <button 
                type="button"
                onClick={() => setEditingHabit(null)}
                className="flex-1 bg-stone-300 hover:bg-stone-400 text-stone-800 py-2.5 text-sm font-black uppercase rounded-sm cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-1 text-white py-2.5 text-sm font-black uppercase rounded-sm cursor-pointer transition-colors animate-pulse-glow"
                style={{ backgroundColor: activeTheme.accent }}
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Custom Confirmation Modal for Habit Deletion */}
      {deletingHabit !== null && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div 
            className="bg-white border-2 rounded-lg w-full max-w-sm p-5 shadow-2xl relative text-[#2d2a27] animate-fade-in"
            style={{ borderColor: activeTheme.accent }}
          >
            {/* Warning Header */}
            <div className="flex items-center gap-2.5 mb-3 text-red-600">
              <AlertCircle className="w-5 h-5 flex-shrink-0 animate-pulse-glow" />
              <h3 className="font-mono tracking-wider font-black text-sm uppercase">Confirm Habit Deletion</h3>
            </div>

            {/* Targeted Habit Banner */}
            <div className="p-3 bg-stone-50 border rounded flex items-center gap-2.5 mb-4" style={{ borderColor: activeTheme.borderHex }}>
              <span className="text-2xl">{deletingHabit.emoji}</span>
              <div className="min-w-0">
                <p className="text-xs font-black text-[#2d2a27] truncate uppercase tracking-wide">{deletingHabit.name}</p>
                <p className="text-[10px] text-stone-500 font-mono">Goal: {deletingHabit.goal} days / month</p>
              </div>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed mb-5">
              Are you sure you want to delete this habit? This action will permanently wipe this habit and all its recorded checkpoints for this month. This cannot be undone.
            </p>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => setDeletingHabit(null)}
                className="flex-1 bg-stone-100 hover:bg-stone-200 border text-stone-700 py-2.5 text-xs font-mono font-black uppercase rounded cursor-pointer transition-colors"
                style={{ borderColor: activeTheme.borderHex }}
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={() => handleDeleteHabit(deletingHabit.id)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 text-xs font-mono font-black uppercase rounded cursor-pointer transition-all active:translate-y-0.5 shadow-sm"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DRAWER: All-in-one Slide-out Customization Panel */}
      <AnimatePresence>
        {isThemePanelOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsThemePanelOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs cursor-pointer"
            />
            
            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className={`relative z-10 w-full max-w-sm h-full shadow-2xl flex flex-col justify-between border-l p-5 sm:p-6 transition-colors duration-300 overflow-y-auto theme-scrollbar ${activeTheme.bg} ${activeTheme.border} ${activeTheme.text}`}
              style={{
                '--scrollbar-color': activeTheme.accent + '55',
                '--scrollbar-color-hover': activeTheme.accent + '88'
              } as React.CSSProperties}
            >
              <div>
                {/* Header */}
                <div className="flex justify-between items-center pb-3.5 mb-5 border-b" style={{ borderColor: activeTheme.borderHex }}>
                  <div className="flex items-center gap-2">
                    <Palette className="w-5 h-5" style={{ color: activeTheme.accent }} />
                    <h2 className="font-mono tracking-widest font-black text-lg uppercase">THEME STUDIO</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsThemePanelOpen(false)}
                    className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-5">
                  {/* Visual Theme Section */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-black uppercase tracking-wider opacity-85">
                      🎨 Base Palette Theme
                    </label>
                    <p className="text-[10px] opacity-65 leading-tight">
                      Select background canvas coloring and styling presets.
                    </p>
                    <div className="grid grid-cols-1 gap-1.5 mt-2">
                      {(['original', 'olive', 'dark', 'slate', 'warm', 'darkOlive', 'cherryWood'] as const).map(t => {
                        const themeSpec = THEMES[t];
                        const isSelected = theme === t;
                        
                        let themeDisplayName: string = t;
                        if (t === 'darkOlive') themeDisplayName = 'Dark Olive';
                        else if (t === 'cherryWood') themeDisplayName = 'Cherry Wood';

                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setTheme(t);
                              localStorage.setItem('current_theme', t);
                            }}
                            className={`w-full text-left p-2.5 border rounded transition-all cursor-pointer relative flex items-center justify-between group ${
                              isSelected 
                                ? 'font-bold scale-[1.01]' 
                                : 'opacity-75 hover:opacity-100 hover:bg-black/[0.02] dark:hover:bg-white/[0.02]'
                            } ${themeSpec.bg} ${themeSpec.text}`}
                            style={{ 
                              borderColor: isSelected ? activeTheme.accent : activeTheme.borderHex,
                              borderWidth: isSelected ? '2px' : '1px'
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <span 
                                className="w-2.5 h-2.5 rounded-full" 
                                style={{ backgroundColor: themeSpec.accent }}
                              />
                              <span className="capitalize font-mono text-xs">{themeDisplayName} Theme</span>
                            </div>
                            
                            <div className="flex gap-1">
                              <span className={`w-3.5 h-3.5 rounded-xs border ${themeSpec.containerBg} ${themeSpec.border}`} />
                              <span className={`w-3.5 h-3.5 rounded-xs border ${themeSpec.cardBg} ${themeSpec.border}`} />
                            </div>

                            {isSelected && (
                              <div 
                                className="absolute -right-1 -top-1 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[7px] text-white font-bold shadow-sm"
                                style={{ backgroundColor: activeTheme.accent }}
                              >
                                ✓
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Accent Color Section */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-black uppercase tracking-wider opacity-85">
                      ✨ Highlights & Accents
                    </label>
                    <p className="text-[10px] opacity-65 leading-tight">
                      Apply custom vibrant highlights across checked days, charts, and buttons.
                    </p>
                    <div className={`grid grid-cols-4 gap-1.5 p-2 border rounded transition-colors duration-300 mt-2 ${activeTheme.cardInnerBg} ${activeTheme.border}`}>
                      {ACCENTS.map(acc => {
                        const isSelected = accentColor === acc.hex;
                        return (
                          <button
                            key={acc.name}
                            type="button"
                            onClick={() => {
                              setAccentColor(acc.hex);
                              localStorage.setItem('current_accent_color', acc.hex);
                            }}
                            title={acc.name}
                            className={`py-1.5 px-0.5 rounded border transition-all flex flex-col items-center gap-1 relative hover:scale-105 cursor-pointer ${
                              isSelected ? 'bg-black/[0.03] dark:bg-white/[0.03]' : ''
                            }`}
                            style={{ 
                              borderColor: isSelected ? activeTheme.accent : 'transparent',
                              borderWidth: '1.5px'
                            }}
                          >
                            <span 
                              className="w-3.5 h-3.5 rounded-full border border-stone-300 shadow-xs block"
                              style={{ 
                                backgroundColor: acc.hex || THEMES[theme].accent,
                              }}
                            />
                            <span className="text-[8px] font-mono font-bold truncate w-full text-center uppercase tracking-tighter">
                              {acc.name === 'Theme' ? 'Default' : acc.name}
                            </span>
                            {isSelected && (
                              <span className="absolute top-0.5 right-0.5 text-[7px]" style={{ color: activeTheme.accent }}>✓</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Font Selector Section */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-black uppercase tracking-wider opacity-85">
                      🔤 System Typography Font
                    </label>
                    <p className="text-[10px] opacity-65 leading-tight">
                      Adjust workspace font mapping across lists and headings.
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 mt-2">
                      {Object.entries(FONTS).map(([key, value]) => {
                        const isSelected = font === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              setFont(key as any);
                              localStorage.setItem('current_font', key);
                            }}
                            className={`p-2 text-left border rounded transition-all cursor-pointer ${
                              isSelected 
                                ? 'bg-black/[0.02] dark:bg-white/[0.02] font-black' 
                                : 'opacity-70 hover:opacity-100'
                            }`}
                            style={{ 
                              fontFamily: value,
                              borderColor: isSelected ? activeTheme.accent : activeTheme.borderHex,
                              borderWidth: isSelected ? '1.5px' : '1px'
                            }}
                          >
                            <span className="block text-xs capitalize">{key}</span>
                            <span className="block text-[8px] font-mono opacity-50 uppercase tracking-widest mt-0.5">Sample Text</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Animations Toggle Section */}
                  <div className="space-y-1.5 pt-4 border-t" style={{ borderColor: activeTheme.borderHex }}>
                    <div className="flex items-center justify-between">
                      <div className="pr-2">
                        <label className="block text-xs font-black uppercase tracking-wider opacity-85">
                          ⚡ Dashboard Animations
                        </label>
                        <p className="text-[10px] opacity-65 leading-tight">
                          Toggle all CSS motion, transitions, and effects.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const nextVal = !enableAnimations;
                          setEnableAnimations(nextVal);
                          localStorage.setItem('animations_enabled', String(nextVal));
                        }}
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors duration-200 focus:outline-none cursor-pointer flex-shrink-0 ${
                          enableAnimations ? '' : 'bg-stone-300 dark:bg-stone-700'
                        }`}
                        style={{ backgroundColor: enableAnimations ? activeTheme.accent : undefined }}
                      >
                        <div
                          className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform duration-200 ${
                            enableAnimations ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                </div>
              </div>

              {/* Bottom Apply & Close */}
              <div className="mt-8 border-t pt-4 text-center" style={{ borderColor: activeTheme.borderHex }}>
                <div className="text-[9px] font-mono opacity-50 uppercase tracking-widest">
                  STYLING ENGINE v2.2
                </div>
                <button
                  type="button"
                  onClick={() => setIsThemePanelOpen(false)}
                  className="w-full mt-2.5 py-2 text-white font-mono font-bold text-xs uppercase rounded cursor-pointer transition-all active:translate-y-0.5 shadow-sm hover:opacity-95"
                  style={{ backgroundColor: activeTheme.accent }}
                >
                  Apply Settings
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
