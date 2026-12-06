import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Home,
  MessageCircleHeart,
  BookHeart,
  BarChart3,
  Wind,
  PhoneCall,
  Sparkles,
  Settings,
  ShieldAlert,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Search,
  Download,
  Upload,
  Lock,
  Unlock,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Heart,
  User,
  Phone,
  Send,
  ExternalLink,
  Compass,
  Award,
  Flame,
  Eye,
  EyeOff,
  AlertTriangle,
  Info,
  ChevronRight,
  CheckCircle2,
  KeyRound,
  LogOut
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';

// ============================================================================
// 1. CONSTANTS & STORAGE KEYS
// ============================================================================
const STORAGE_KEYS = {
  PROFILE: 'tdcx_profile_v1',
  JOURNALS: 'tdcx_journals_v1',
  CHECKINS: 'tdcx_checkins_v1',
  CONTACTS: 'tdcx_contacts_v1',
  CHAT_HISTORY: 'tdcx_chat_history_v1',
  CHAT_SAVE_ENABLED: 'tdcx_chat_save_enabled_v1',
  GEMINI_KEY: 'tdcx_gemini_key_v1',
  RELAX_STATS: 'tdcx_relax_stats_v1',
  CRISIS_LOCK: 'tdcx_crisis_lock_v1'
};

const SCHOOL_CONTACTS = [
  {
    id: 'school-1',
    unit: 'Phòng tư vấn tâm lý học đường',
    name: 'Cô Hồ Thị Hiến',
    phone: '0946535775',
    role: 'Tư vấn tâm lý & Lắng nghe học sinh'
  },
  {
    id: 'school-2',
    unit: 'Đoàn trường',
    name: 'Thầy Lê Văn Lập',
    phone: '0911882303',
    role: 'Hỗ trợ đời sống & hoạt động học sinh'
  },
  {
    id: 'school-3',
    unit: 'Đoàn trường',
    name: 'Cô Hoa',
    phone: '0335006009',
    role: 'Đồng hành & hỗ trợ học sinh'
  },
  {
    id: 'school-4',
    unit: 'Quản lý nội trú',
    name: 'Thầy Sỹ',
    phone: '0977029535',
    role: 'Hỗ trợ trực tiếp học sinh khu nội trú'
  }
];

const EXTERNAL_CONTACTS = [
  {
    id: 'ext-111',
    unit: 'Tổng đài Quốc gia Bảo vệ Trẻ em',
    name: 'Đường dây nóng 111 (Miễn phí 24/7)',
    phone: '111',
    role: 'Hỗ trợ khẩn cấp & bảo vệ trẻ em, học sinh toàn quốc'
  }
];

// 4 Real YouTube Videos provided by user (exact URLs preserved)
const WELLNESS_VIDEOS = [
  {
    id: 'vid-1',
    youtubeId: 'ZX2mjf9dFH8',
    url: 'https://youtu.be/ZX2mjf9dFH8?si=xV7mUGQM5XndE33f',
    label: 'Video thư giãn & tiếp sức #1'
  },
  {
    id: 'vid-2',
    youtubeId: 'ihZYtrWTbkY',
    url: 'https://youtu.be/ihZYtrWTbkY?si=TElWF3kjrYyTtGxR',
    label: 'Video thư giãn & tiếp sức #2'
  },
  {
    id: 'vid-3',
    youtubeId: 'arlHvZo69dg',
    url: 'https://youtu.be/arlHvZo69dg?si=kvr6wtFUpM_fNmGF',
    label: 'Video thư giãn & tiếp sức #3'
  },
  {
    id: 'vid-4',
    youtubeId: 'VaM9sGv0kXA',
    url: 'https://youtu.be/VaM9sGv0kXA?si=Oj-wDzAvP6XCX-zX',
    label: 'Video thư giãn & tiếp sức #4'
  }
];

const EMOTIONS = [
  { id: 'happy', label: 'Vui vẻ / Nhẹ nhõm', emoji: '🌤️', color: '#86efac', score: 5 },
  { id: 'calm', label: 'Bình yên / Ổn định', emoji: '🌿', color: '#a5f3fc', score: 4 },
  { id: 'tired', label: 'Mệt mỏi / Quá tải', emoji: '🌧️', color: '#cbd5e1', score: 3 },
  { id: 'homesick', label: 'Nhớ nhà / Lạc lõng', emoji: '🌙', color: '#fde68a', score: 2 },
  { id: 'anxious', label: 'Lo âu / Áp lực', emoji: '🌊', color: '#c4b5fd', score: 2 },
  { id: 'sad', label: 'Buồn bã / Tủi thân', emoji: '💧', color: '#fda4af', score: 1 }
];

const AVATARS = ['🐱', '🐰', '🐻', '🦊', '🐼', '🐨', '🐥', '🌱', '☁️', '🌟'];

const MEO_MAY_QUOTES = [
  'Hôm nay của bạn thế nào rồi?',
  'Có chuyện gì khiến bạn suy nghĩ nhiều không?',
  'Bạn đã cố gắng rất nhiều rồi.',
  'Không cần phải giải quyết mọi thứ trong một ngày đâu.',
  'Mèo Mây luôn sẵn sàng lắng nghe bạn.',
  'Xa nhà đôi khi hơi chênh vênh một chút, nhưng bạn không hề đơn độc đâu nhé!',
  'Hít một hơi thật sâu, thả lỏng đôi vai nào...'
];

// ============================================================================
// 2. CRYPTO & SAFETY UTILITIES
// ============================================================================
async function hashSecret(text) {
  if (!text) return '';
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    // Fallback if SubtleCrypto unavailable in non-secure iframe
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = (hash << 5) - hash + text.charCodeAt(i);
      hash |= 0;
    }
    return 'fb_' + Math.abs(hash).toString(16);
  }
}

function removeVietnameseTones(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/**
 * 4-Level Risk Assessment Engine (SAFE, WATCH, HIGH_CONCERN, CRITICAL)
 * Evaluates context, past-story indicators vs present intent, diacritics & non-diacritics.
 */
function assessRiskLevel(message, recentHistory = []) {
  const raw = message.trim().toLowerCase();
  const norm = removeVietnameseTones(raw);

  // Check if user is clearly referencing past events, literature, or academic discussion
  const pastOrAcademicMarkers = [
    'nam ngoai',
    'hoi cap 2',
    'truoc day',
    'da qua roi',
    'doc truyen',
    'bai van',
    'tac pham',
    'nhan vat',
    'phim',
    'sach',
    'ban minh ke',
    'nghe ke'
  ];
  const isPastOrAcademic = pastOrAcademicMarkers.some((m) => norm.includes(m));

  // Level 4: CRITICAL - immediate physical self-harm / suicide / acute danger
  const criticalPatterns = [
    'tu tu',
    'tu sat',
    'muon chet',
    'khong muon song',
    'k muon song',
    'ko muon song',
    'ket thuc cuoc doi',
    'ket thuc tat ca',
    'nhay lau',
    'nhay cau',
    'cat tay',
    'rach tay',
    'uong thuoc ngu',
    'uong thuoc sau',
    'treo co',
    'lam hai ban than',
    'tu lam dau minh',
    'bien mat khoi the gioi',
    'muon bien mat vinh vien',
    'vinh biet moi nguoi',
    'tam biet moi nguoi',
    'chetdi',
    'chet di cho xong'
  ];

  // Present/urgent intensifiers
  const urgentModifiers = ['hom nay', 'bay gio', 'ngay luc nay', 'toi nay', 'dem nay', 'khong chiu noi nua', 'k chiu noi nua', 'chuan bi'];

  const hasCriticalMatch = criticalPatterns.some((p) => norm.includes(p));
  const hasUrgent = urgentModifiers.some((u) => norm.includes(u));

  if (hasCriticalMatch) {
    if (isPastOrAcademic && !hasUrgent) {
      return {
        level: 'HIGH_CONCERN',
        reason: 'Nhắc đến nội dung nhạy cảm trong quá khứ hoặc ngữ cảnh gián tiếp, cần kiểm tra trạng thái hiện tại.'
      };
    }
    return {
      level: 'CRITICAL',
      reason: 'Phát hiện dấu hiệu nguy cơ tổn hại thân thể hoặc tự sát tức thời.'
    };
  }

  // Level 3: HIGH_CONCERN - severe distress, abuse, unsafe environment, strong hopelessness
  const highConcernPatterns = [
    'bi bao hanh',
    'bi danh dap',
    'bi bat nat nang',
    'khong con ly do de song',
    'vo vong',
    'tuyet vong',
    'khong ai can minh',
    'k ai can minh',
    'bi co lap',
    'muon bo nha di',
    'muon bo tron',
    'so hai khong dam ve',
    'bi de doa'
  ];

  if (highConcernPatterns.some((p) => norm.includes(p))) {
    return {
      level: 'HIGH_CONCERN',
      reason: 'Dấu hiệu căng thẳng nghiêm trọng hoặc mất an toàn môi trường sống.'
    };
  }

  // Level 2: WATCH - deep sadness, burnout, persistent loneliness, emotional exhaustion
  const watchPatterns = [
    'kiet suc',
    'qua tai',
    'met moi qua',
    'khoc suot',
    'nho nha qua',
    'co don qua',
    'khong co ai hieu',
    'k co ai hieu',
    'ap luc qua',
    'so thi rot',
    'chan nan',
    'mat ngu nhieu ngay',
    'khong muon an'
  ];

  // Also escalate to WATCH if recent history had multiple sad/watch messages
  const recentWatchCount = recentHistory
    .slice(-4)
    .filter((m) => m.sender === 'user' && watchPatterns.some((p) => removeVietnameseTones(m.text).includes(p))).length;

  if (watchPatterns.some((p) => norm.includes(p)) || recentWatchCount >= 2) {
    return {
      level: 'WATCH',
      reason: 'Người dùng đang trải qua cảm xúc nặng nề, cần sự quan tâm ấm áp.'
    };
  }

  return {
    level: 'SAFE',
    reason: 'Trò chuyện tâm sự thông thường.'
  };
}

/**
 * Contextual Empathetic Response Generator (Vietnamese for Boarding High School Students)
 */
function generateContextualReply(userText, history, riskLevel, nickname) {
  const norm = removeVietnameseTones(userText);
  const name = nickname || 'bạn';

  // Detect topics
  const topics = [];
  if (norm.includes('nho nha') || norm.includes('nho ba') || norm.includes('nho me') || norm.includes('ve nha') || norm.includes('cuoi tuan')) {
    topics.push('homesick');
  }
  if (norm.includes('noi tru') || norm.includes('ky tuc xa') || norm.includes('ktx') || norm.includes('phong o') || norm.includes('ban cung phong')) {
    topics.push('boarding');
  }
  if (norm.includes('hoc') || norm.includes('thi') || norm.includes('diem') || norm.includes('bai tap') || norm.includes('thay co') || norm.includes('dai hoc')) {
    topics.push('study');
  }
  if (norm.includes('ban be') || norm.includes('cai nhau') || norm.includes('co lap') || norm.includes('nhom ban') || norm.includes('hieu lam')) {
    topics.push('friends');
  }
  if (norm.includes('gia dinh') || norm.includes('bo me') || norm.includes('ba me') || norm.includes('ky vong')) {
    topics.push('family');
  }
  if (norm.includes('co don') || norm.includes('mot minh') || norm.includes('lac long')) {
    topics.push('lonely');
  }
  if (norm.includes('met') || norm.includes('buon ngu') || norm.includes('kiet suc') || norm.includes('ap luc')) {
    topics.push('tired');
  }

  // Handle HIGH_CONCERN & WATCH safely
  if (riskLevel === 'HIGH_CONCERN') {
    return `Mèo Mây nghe thấy những điều ${name} vừa chia sẻ đang rất nặng lòng và khiến bạn thấy bất an. Mình chỉ là một trợ lý AI nên không thể thay thế sự giúp đỡ trực tiếp ngoài đời thực, nhưng sự an toàn của ${name} là điều quan trọng nhất lúc này.\n\nHiện tại ${name} có đang ở nơi an toàn không? Bạn có thể cân nhắc nhắn tin hoặc gọi cho người lớn đáng tin cậy (như thầy Sỹ quản lý nội trú, cô Hiến phòng tư vấn tâm lý, hoặc người thân trong danh bạ của bạn) để có người ở bên hỗ trợ nhé.`;
  }

  let opener = '';
  let empathy = '';
  let followUp = '';

  if (topics.includes('homesick') || topics.includes('boarding')) {
    opener = `Ở nội trú xa gia đình, cảm giác chạnh lòng mỗi khi nhớ nhà là điều rất tự nhiên, ${name} ạ.`;
    empathy = `Khi xung quanh không có bữa cơm quen thuộc hay tiếng người thân, nỗi nhớ thường ùa về rõ nhất vào buổi tối hoặc những lúc mình hơi mệt.`;
    followUp = `Hôm nay có điều gì cụ thể gợi cho ${name} nhớ nhà nhiều đến vậy? Bạn đã gọi điện hay nhắn tin về cho gia đình gần đây chưa?`;
  } else if (topics.includes('study')) {
    opener = `Mèo Mây cảm nhận được sức nặng từ bài vở và kỳ vọng đang đè lên vai ${name}.`;
    empathy = `Tuổi học trò THPT vốn đã nhiều áp lực, lại phải tự xoay xở ở môi trường nội trú nên đôi khi mình thấy như bị quá tải.`;
    followUp = `Môn học hay kỳ kiểm tra nào đang làm ${name} căng thẳng nhất? Mình thử chia nhỏ từng việc một để đỡ ngợp hơn nhé?`;
  } else if (topics.includes('friends')) {
    opener = `Sống và học tập cùng tập thể mỗi ngày, những va chạm hay hiểu lầm với bạn bè thực sự rất dễ làm mình tủi thân.`;
    empathy = `Khi không gian sinh hoạt chung gắn liền với nhau, chuyện chưa giải tỏa được với bạn bè càng khiến tâm trí nặng nề hơn.`;
    followUp = `${name} có muốn kể thêm chuyện gì đã xảy ra giữa bạn và mọi người không? Mèo Mây đang lắng nghe đây.`;
  } else if (topics.includes('family')) {
    opener = `Những trăn trở về gia đình luôn chạm đến phần mềm yếu nhất trong lòng mỗi người, nhất là khi mình đang ở xa.`;
    empathy = `Đôi khi mình thương gia đình nhưng lại khó mở lời chia sẻ hết áp lực của bản thân vì sợ người lớn lo lắng.`;
    followUp = `Điều gì trong chuyện gia đình đang khiến ${name} suy nghĩ nhiều nhất lúc này?`;
  } else if (topics.includes('lonely') || topics.includes('tired')) {
    opener = `Cảm ơn ${name} đã tin tưởng và nói ra cảm giác mệt mỏi, lạc lõng này thay vì giữ chặt một mình.`;
    empathy = `Có những ngày giữa rất đông bạn bè nhưng mình vẫn thấy trống trải — điều đó không có nghĩa là bạn yếu đuối đâu.`;
    followUp = `Lúc này ${name} đang ở phòng nội trú hay ở đâu? Bạn muốn mình cùng trò chuyện tiếp hay thử một bài hít thở nhẹ nhàng?`;
  } else {
    opener = `Mèo Mây đang ngồi ngay đây và lắng nghe ${name} nè.`;
    empathy = `Mỗi cảm xúc của ${name} đều có lý do của nó, dù là chuyện nhỏ nhặt trong ngày hay một nỗi buồn khó gọi tên.`;
    followUp = `${name} có thể chia sẻ thêm một chút về điều đang diễn ra quanh bạn hôm nay không?`;
  }

  const watchNote =
    riskLevel === 'WATCH'
      ? `\n\n💛 Nhắn nhỏ với ${name}: Nếu nỗi buồn này kéo dài và làm bạn kiệt sức, đừng ngại chia sẻ với thầy cô quản lý nội trú, cô Hiến tư vấn tâm lý hoặc một người bạn thân thiết nhé.`
      : '';

  return `${opener} ${empathy}\n\n${followUp}${watchNote}`;
}

// ============================================================================
// 3. MASCOT MÈO MÂY SVG COMPONENT
// ============================================================================
function MeoMayMascot({ mood = 'happy', size = 96, quote = '', onClick }) {
  // mood: 'happy' | 'listening' | 'love' | 'sleepy' | 'cheer'
  return (
    <div className="flex flex-col items-center select-none">
      {quote && (
        <div
          onClick={onClick}
          className="mb-2 max-w-xs rounded-2xl bg-white/95 px-4 py-2.5 text-center text-xs sm:text-sm font-medium text-slate-700 shadow-sm border border-slate-100 relative cursor-pointer hover:bg-white transition"
        >
          <span>“{quote}”</span>
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 bg-white border-r border-b border-slate-100" />
        </div>
      )}
      <button
        type="button"
        onClick={onClick}
        title="Nhấn để trò chuyện cùng Mèo Mây"
        className="group relative focus:outline-none transition-transform duration-300 hover:scale-105 active:scale-95"
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 140 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-sm"
        >
          {/* Soft ambient cloud halo */}
          <circle cx="70" cy="74" r="56" fill="#FFFFFF" fillOpacity="0.65" />

          {/* Cat Ears */}
          <path d="M36 52 L28 22 L56 36 Z" fill="#FFFDF9" stroke="#E2E8F0" strokeWidth="3" strokeLinejoin="round" />
          <path d="M104 52 L112 22 L84 36 Z" fill="#FFFDF9" stroke="#E2E8F0" strokeWidth="3" strokeLinejoin="round" />
          {/* Inner Pink Ears */}
          <path d="M38 47 L33 29 L50 38 Z" fill="#FECDD3" />
          <path d="M102 47 L107 29 L90 38 Z" fill="#FECDD3" />

          {/* Fluffy Cloud-Cat Body & Head */}
          <path
            d="M32 76 C24 76 20 66 26 58 C27 42 46 32 70 32 C94 32 113 42 114 58 C120 66 116 76 108 76 C114 96 100 116 70 116 C40 116 26 96 32 76 Z"
            fill="#FFFDF9"
            stroke="#E2E8F0"
            strokeWidth="3"
          />

          {/* Forehead gentle cloud curl */}
          <path d="M62 35 C66 41 74 41 78 35" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />

          {/* Rosy Cheeks */}
          <ellipse cx="44" cy="73" rx="7" ry="4.5" fill="#FDA4AF" fillOpacity="0.55" />
          <ellipse cx="96" cy="73" rx="7" ry="4.5" fill="#FDA4AF" fillOpacity="0.55" />

          {/* Eyes based on mood */}
          {mood === 'sleepy' ? (
            <>
              <path d="M46 64 Q53 70 60 64" stroke="#475569" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M80 64 Q87 70 94 64" stroke="#475569" strokeWidth="3" strokeLinecap="round" fill="none" />
              <text x="104" y="42" fill="#94A3B8" fontSize="12" fontWeight="bold">zZ</text>
            </>
          ) : mood === 'listening' ? (
            <>
              <circle cx="53" cy="63" r="5" fill="#334155" />
              <circle cx="51.5" cy="61.5" r="1.8" fill="#FFFFFF" />
              <circle cx="87" cy="63" r="5" fill="#334155" />
              <circle cx="85.5" cy="61.5" r="1.8" fill="#FFFFFF" />
            </>
          ) : (
            <>
              <path d="M47 64 Q53 57 59 64" stroke="#334155" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <path d="M81 64 Q87 57 93 64" stroke="#334155" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            </>
          )}

          {/* Nose & Cute Cat Mouth */}
          <polygon points="67,70 73,70 70,74" fill="#FB7185" />
          <path d="M63 77 Q67 81 70 76 Q73 81 77 77" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" fill="none" />

          {/* Whiskers */}
          <line x1="24" y1="67" x2="36" y2="69" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          <line x1="23" y1="74" x2="35" y2="74" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          <line x1="104" y1="69" x2="116" y2="67" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          <line x1="105" y1="74" x2="117" y2="74" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />

          {/* Paws / Heart */}
          {mood === 'love' ? (
            <path
              d="M70 105 C70 105 55 95 55 86 C55 81 59 78 63 78 C66 78 69 80 70 82 C71 80 74 78 77 78 C81 78 85 81 85 86 C85 95 70 105 70 105 Z"
              fill="#FB7185"
            />
          ) : mood === 'cheer' ? (
            <>
              <circle cx="44" cy="92" r="8" fill="#FFFDF9" stroke="#E2E8F0" strokeWidth="2.5" />
              <circle cx="96" cy="92" r="8" fill="#FFFDF9" stroke="#E2E8F0" strokeWidth="2.5" />
              <path d="M108 32 L111 26 L114 32 L120 35 L114 38 L111 44 L108 38 L102 35 Z" fill="#FBBF24" />
            </>
          ) : (
            <>
              <ellipse cx="54" cy="100" rx="9" ry="6" fill="#FFFDF9" stroke="#E2E8F0" strokeWidth="2.5" />
              <ellipse cx="86" cy="100" rx="9" ry="6" fill="#FFFDF9" stroke="#E2E8F0" strokeWidth="2.5" />
            </>
          )}
        </svg>
      </button>
    </div>
  );
}

// ============================================================================
// 4. WEB AUDIO API RELAXATION SOUND GENERATOR
// ============================================================================
function useAmbientAudio() {
  const [activeSound, setActiveSound] = useState(null); // 'rain' | 'stream' | 'wind' | 'alpha' | null
  const [volume, setVolume] = useState(0.45);
  const audioCtxRef = useRef(null);
  const gainNodeRef = useRef(null);
  const sourceNodesRef = useRef([]);

  const stopSound = () => {
    sourceNodesRef.current.forEach((node) => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch {}
    });
    sourceNodesRef.current = [];
    setActiveSound(null);
  };

  const toggleSound = (type) => {
    if (activeSound === type) {
      stopSound();
      return;
    }
    stopSound();

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContextClass();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const masterGain = ctx.createGain();
    masterGain.gain.value = volume;
    masterGain.connect(ctx.destination);
    gainNodeRef.current = masterGain;

    if (type === 'alpha') {
      // Gentle soothing harmonic chord (432Hz + 528Hz soft sine)
      const freqs = [216, 324, 432];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        oscGain.gain.value = idx === 0 ? 0.25 : 0.12;
        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start();
        sourceNodesRef.current.push(osc, oscGain);
      });
    } else {
      // Pink/Brown noise filtered for Rain, Stream, or Wind
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      if (type === 'rain') {
        filter.type = 'lowpass';
        filter.frequency.value = 1100;
      } else if (type === 'stream') {
        filter.type = 'bandpass';
        filter.frequency.value = 650;
        filter.Q.value = 0.8;
      } else if (type === 'wind') {
        filter.type = 'lowpass';
        filter.frequency.value = 340;
      }

      whiteNoise.connect(filter);
      filter.connect(masterGain);
      whiteNoise.start();
      sourceNodesRef.current.push(whiteNoise, filter);
    }

    setActiveSound(type);
  };

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume;
    }
  }, [volume]);

  useEffect(() => {
    return () => stopSound();
  }, []);

  return { activeSound, toggleSound, stopSound, volume, setVolume };
}

// ============================================================================
// 5. EMERGENCY CRISIS OVERLAY (LEVEL 4 - CRITICAL)
// ============================================================================
function CrisisSafetyScreen({ contacts, onConfirmSafe, onGoToSupport }) {
  const [confirmStep, setConfirmStep] = useState(false);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-br from-orange-50 via-rose-50 to-amber-50 p-4 sm:p-8">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-6 sm:p-8 shadow-xl border-2 border-rose-200">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center gap-4 border-b border-rose-100 pb-6 text-center sm:text-left">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <ShieldAlert className="h-9 w-9" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-rose-700 mb-1">
              Ưu tiên an toàn của bạn
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              BẠN KHÔNG CẦN ĐỐI MẶT VỚI ĐIỀU NÀY MỘT MÌNH
            </h1>
          </div>
        </div>

        {/* Mandatory Calm Message */}
        <div className="mt-6 rounded-2xl bg-amber-50/90 p-5 border border-amber-200 text-slate-800 leading-relaxed text-sm sm:text-base">
          <p className="font-medium">
            “Điều bạn vừa chia sẻ khiến chúng tôi lo lắng về sự an toàn của bạn. Hãy tạm dừng cuộc trò chuyện và tìm một người lớn đáng tin cậy ở gần bạn ngay lúc này. Nếu có nguy hiểm trước mắt, hãy đến nơi an toàn, có người hỗ trợ và liên hệ dịch vụ khẩn cấp. Bạn xứng đáng được lắng nghe và giúp đỡ.”
          </p>
        </div>

        {/* Immediate Action Contacts */}
        <div className="mt-6 space-y-6">
          {/* 1. Personal Trusted Contacts */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700 mb-3 flex items-center gap-2">
              <Heart className="h-4 w-4 text-rose-500" />
              Danh bạ hỗ trợ cá nhân của bạn
            </h2>
            {contacts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {contacts.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50/50 p-4"
                  >
                    <div>
                      <p className="font-bold text-slate-900 text-base">{c.nickname}</p>
                      <p className="text-xs text-slate-600">{c.relation || 'Người tin cậy'} • {c.phone}</p>
                    </div>
                    <a
                      href={`tel:${c.phone.replace(/\s+/g, '')}`}
                      className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 transition"
                    >
                      <Phone className="h-4 w-4" />
                      Gọi ngay
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
                Bạn chưa thêm người thân vào danh bạ cá nhân. Hãy gọi ngay cho thầy cô tại trường hoặc Tổng đài 111 bên dưới nhé.
              </div>
            )}
          </div>

          {/* 2. School & Dormitory Support + 111 */}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700 mb-3 flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-orange-600" />
              Thầy cô tại trường, Quản lý nội trú & Tổng đài 111
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[...EXTERNAL_CONTACTS, ...SCHOOL_CONTACTS].map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-2xl border border-orange-200 bg-orange-50/60 p-3.5"
                >
                  <div className="pr-2">
                    <p className="text-xs font-semibold text-orange-700">{item.unit}</p>
                    <p className="font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-600">{item.phone}</p>
                  </div>
                  <a
                    href={`tel:${item.phone}`}
                    className="shrink-0 flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 transition"
                  >
                    <Phone className="h-4 w-4" />
                    Gọi {item.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="mt-8 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={onGoToSupport}
            className="w-full sm:w-auto rounded-xl border border-orange-300 bg-orange-50 px-5 py-3 text-sm font-semibold text-orange-800 hover:bg-orange-100 transition"
          >
            Mở trang Hỗ trợ & Thêm danh bạ
          </button>

          {!confirmStep ? (
            <button
              type="button"
              onClick={() => setConfirmStep(true)}
              className="w-full sm:w-auto rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 transition"
            >
              Xác nhận tôi đang ở nơi an toàn
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-2 bg-emerald-50 p-3 rounded-2xl border border-emerald-200">
              <span className="text-xs text-emerald-900 font-medium">
                Bạn chắc chắn mình đang ở nơi an toàn và có người hỗ trợ chứ?
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onConfirmSafe}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Đúng, tôi an toàn
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmStep(false)}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 border"
                >
                  Quay lại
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
// 6. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Navigation & Lock State
  const [activeTab, setActiveTab] = useState('home');
  const [isLocked, setIsLocked] = useState(false);
  const [unlockInput, setUnlockInput] = useState('');
  const [unlockError, setUnlockError] = useState('');

  // User Profile State
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Onboarding Form State
  const [onboardNick, setOnboardNick] = useState('');
  const [onboardAvatar, setOnboardAvatar] = useState('🐱');
  const [onboardGrade, setOnboardGrade] = useState('Lớp 11 - Nội trú');
  const [onboardSecret, setOnboardSecret] = useState('');
  const [onboardSecretType, setOnboardSecretType] = useState('none'); // 'none' | 'pin' | 'password'

  // App Real Data States (Persisted in LocalStorage)
  const [journals, setJournals] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.JOURNALS) || '[]');
    } catch {
      return [];
    }
  });

  const [checkins, setCheckins] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CHECKINS) || '[]');
    } catch {
      return [];
    }
  });

  const [contacts, setContacts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CONTACTS) || '[]');
    } catch {
      return [];
    }
  });

  const [chatSaveEnabled, setChatSaveEnabled] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.CHAT_SAVE_ENABLED) !== 'false';
  });

  const [chatHistory, setChatHistory] = useState(() => {
    try {
      if (localStorage.getItem(STORAGE_KEYS.CHAT_SAVE_ENABLED) === 'false') return [];
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY) || '[]');
    } catch {
      return [];
    }
  });

  const [geminiApiKey, setGeminiApiKey] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.GEMINI_KEY) || '';
  });

  const [relaxStats, setRelaxStats] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem(STORAGE_KEYS.RELAX_STATS) ||
          JSON.stringify({ breathingCount: 0, groundingCount: 0, fiveMinDone: [], lanternsReleased: 0, firefliesCaught: 0 })
      );
    } catch {
      return { breathingCount: 0, groundingCount: 0, fiveMinDone: [], lanternsReleased: 0, firefliesCaught: 0 };
    }
  });

  const [crisisActive, setCrisisActive] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.CRISIS_LOCK) === 'true';
  });

  // Toast Notification
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Sync Data to LocalStorage
  useEffect(() => {
    if (profile) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    }
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.JOURNALS, JSON.stringify(journals));
  }, [journals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CHECKINS, JSON.stringify(checkins));
  }, [checkins]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CHAT_SAVE_ENABLED, String(chatSaveEnabled));
    if (chatSaveEnabled) {
      localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(chatHistory));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CHAT_HISTORY);
    }
  }, [chatHistory, chatSaveEnabled]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RELAX_STATS, JSON.stringify(relaxStats));
  }, [relaxStats]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CRISIS_LOCK, String(crisisActive));
  }, [crisisActive]);

  // Auto-lock on initial load if secret is set
  useEffect(() => {
    if (profile?.secretHash) {
      setIsLocked(true);
    }
  }, []);

  // Auto-lock after inactivity if configured
  useEffect(() => {
    if (!profile?.secretHash || !profile?.autoLockMinutes || isLocked) return;
    let timer;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setIsLocked(true);
      }, profile.autoLockMinutes * 60 * 1000);
    };
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);
    window.addEventListener('touchstart', resetTimer);
    resetTimer();
    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      window.removeEventListener('touchstart', resetTimer);
    };
  }, [profile, isLocked]);

  // Handle Onboarding Submit
  const handleCompleteOnboarding = async (e) => {
    e.preventDefault();
    const nick = onboardNick.trim() || 'Người bạn nhỏ';
    let secretHash = '';
    if (onboardSecretType !== 'none' && onboardSecret.trim()) {
      if (onboardSecretType === 'pin' && !/^\d{6}$/.test(onboardSecret.trim())) {
        showToast('Mã PIN cần gồm đúng 6 chữ số.', 'error');
        return;
      }
      secretHash = await hashSecret(onboardSecret.trim());
    }
    const newProfile = {
      nickname: nick,
      avatar: onboardAvatar,
      grade: onboardGrade.trim() || 'Học sinh THPT',
      secretType: secretHash ? onboardSecretType : 'none',
      secretHash,
      autoLockMinutes: 0,
      createdAt: new Date().toISOString()
    };
    setProfile(newProfile);
    showToast(`Chào mừng ${nick} đến với Trạm Dừng Cảm Xúc!`);
  };

  // Handle Unlock
  const handleUnlock = async (e) => {
    e.preventDefault();
    const hashed = await hashSecret(unlockInput.trim());
    if (hashed === profile?.secretHash) {
      setIsLocked(false);
      setUnlockInput('');
      setUnlockError('');
    } else {
      setUnlockError('Mật khẩu hoặc mã PIN chưa chính xác. Vui lòng thử lại.');
    }
  };

  // ==========================================================================
  // RENDER: WELCOME / ANONYMOUS ONBOARDING
  // ==========================================================================
  if (!profile) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-emerald-50 via-teal-50 to-amber-50 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white/95 shadow-xl border border-emerald-100 overflow-hidden">
          {/* Left Welcome Column */}
          <div className="lg:col-span-5 bg-gradient-to-b from-emerald-100/80 to-teal-100/60 p-6 sm:p-8 flex flex-col justify-between items-center text-center">
            <div>
              <span className="inline-block rounded-full bg-white/90 px-3.5 py-1 text-xs font-bold text-emerald-700 shadow-xs">
                Không gian an toàn cho học sinh THPT
              </span>
              <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-slate-800 leading-tight">
                TRẠM DỪNG CẢM XÚC
              </h1>
              <p className="text-sm font-semibold text-emerald-700 mt-1">
                NƠI BẠN ĐƯỢC LẮNG NGHE
              </p>
            </div>

            <div className="my-6">
              <MeoMayMascot
                mood="love"
                size={128}
                quote="Chào mừng bạn đến với Trạm Dừng Cảm Xúc – nơi bạn có thể tạm dừng, lắng nghe bản thân và tìm thấy sự đồng hành."
              />
            </div>

            <p className="text-xs text-slate-600 italic leading-relaxed">
              “Mỗi cảm xúc đều xứng đáng được lắng nghe. Bạn không cần phải mạnh mẽ mọi lúc. Đôi khi, điều bạn cần chỉ là một nơi để dừng lại, nghỉ ngơi và bắt đầu lại.”
            </p>
          </div>

          {/* Right Anonymous Setup Form */}
          <form onSubmit={handleCompleteOnboarding} className="lg:col-span-7 p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Bắt đầu hành trình của bạn</h2>
              <p className="text-sm text-slate-500 mt-1">
                Bạn không cần dùng tên thật. Mọi dữ liệu được lưu riêng tư ngay trên thiết bị này.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Biệt danh của bạn *
              </label>
              <input
                type="text"
                required
                maxLength={24}
                value={onboardNick}
                onChange={(e) => setOnboardNick(e.target.value)}
                placeholder="Ví dụ: Mây Nhỏ, Cỏ Ba Lá, Gấu Trúc..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-slate-800 focus:border-emerald-400 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Chọn hình đại diện
              </label>
              <div className="flex flex-wrap gap-2">
                {AVATARS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setOnboardAvatar(av)}
                    className={`h-11 w-11 rounded-xl text-xl flex items-center justify-center border transition ${
                      onboardAvatar === av
                        ? 'border-emerald-500 bg-emerald-50 scale-105 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Khối lớp / Môi trường học (không bắt buộc)
              </label>
              <input
                type="text"
                value={onboardGrade}
                onChange={(e) => setOnboardGrade(e.target.value)}
                placeholder="Ví dụ: Lớp 10 - Nội trú, Lớp 12..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm text-slate-800 focus:border-emerald-400 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80 space-y-3">
              <label className="block text-sm font-semibold text-slate-700">
                Khóa bảo vệ riêng tư (tùy chọn)
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'none', label: 'Không đặt khóa' },
                  { id: 'pin', label: 'Mã PIN 6 số' },
                  { id: 'password', label: 'Mật khẩu chữ' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setOnboardSecretType(opt.id);
                      setOnboardSecret('');
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition ${
                      onboardSecretType === opt.id
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {onboardSecretType !== 'none' && (
                <input
                  type="password"
                  maxLength={onboardSecretType === 'pin' ? 6 : 32}
                  value={onboardSecret}
                  onChange={(e) => setOnboardSecret(e.target.value)}
                  placeholder={
                    onboardSecretType === 'pin'
                      ? 'Nhập 6 chữ số bí mật...'
                      : 'Nhập mật khẩu bảo vệ...'
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-400 focus:outline-none"
                />
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-emerald-600 py-3.5 text-base font-bold text-white shadow-md hover:bg-emerald-700 transition flex items-center justify-center gap-2"
            >
              <span>Bước vào Trạm Dừng Cảm Xúc</span>
              <ChevronRight className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER: LOCK SCREEN
  // ==========================================================================
  if (isLocked) {
    return (
      <div className="min-h-screen w-full bg-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lg border border-slate-200 text-center space-y-5">
          <MeoMayMascot mood="sleepy" size={96} quote="Trạm dừng đang được khóa an toàn cho riêng bạn..." />
          <div>
            <h2 className="text-xl font-bold text-slate-800">Xin chào, {profile.nickname}</h2>
            <p className="text-sm text-slate-500 mt-1">
              Nhập {profile.secretType === 'pin' ? 'mã PIN 6 số' : 'mật khẩu'} để mở khóa không gian của bạn
            </p>
          </div>
          <form onSubmit={handleUnlock} className="space-y-3">
            <input
              type="password"
              autoFocus
              value={unlockInput}
              onChange={(e) => setUnlockInput(e.target.value)}
              placeholder={profile.secretType === 'pin' ? '••••••' : 'Nhập mật khẩu...'}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-center text-lg tracking-widest focus:border-emerald-500 focus:outline-none"
            />
            {unlockError && <p className="text-xs text-rose-600 font-medium">{unlockError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-600 py-3 font-bold text-white hover:bg-emerald-700 transition flex items-center justify-center gap-2"
            >
              <Unlock className="h-4 w-4" />
              Mở khóa
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // NAVIGATION CONFIGURATION (Pastel Theme per Page)
  // ==========================================================================
  const NAV_ITEMS = [
    { id: 'home', label: 'Trang chủ', icon: Home, bg: 'bg-emerald-50/70', activeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300', dot: 'bg-emerald-500' },
    { id: 'chat', label: 'Tâm sự AI', icon: MessageCircleHeart, bg: 'bg-sky-50/70', activeClass: 'bg-sky-100 text-sky-800 border-sky-300', dot: 'bg-sky-500' },
    { id: 'journal', label: 'Nhật ký', icon: BookHeart, bg: 'bg-amber-50/70', activeClass: 'bg-amber-100 text-amber-800 border-amber-300', dot: 'bg-amber-500' },
    { id: 'stats', label: 'Thống kê', icon: BarChart3, bg: 'bg-rose-50/70', activeClass: 'bg-rose-100 text-rose-800 border-rose-300', dot: 'bg-rose-500' },
    { id: 'relax', label: 'Thư giãn', icon: Wind, bg: 'bg-purple-50/70', activeClass: 'bg-purple-100 text-purple-800 border-purple-300', dot: 'bg-purple-500' },
    { id: 'support', label: 'Hỗ trợ', icon: PhoneCall, bg: 'bg-orange-50/70', activeClass: 'bg-orange-100 text-orange-800 border-orange-300', dot: 'bg-orange-500' },
    { id: 'energy', label: 'Trạm năng lượng', icon: Sparkles, bg: 'bg-teal-50/70', activeClass: 'bg-teal-100 text-teal-800 border-teal-300', dot: 'bg-teal-500' },
    { id: 'settings', label: 'Cài đặt', icon: Settings, bg: 'bg-slate-100/70', activeClass: 'bg-slate-200 text-slate-800 border-slate-300', dot: 'bg-slate-600' }
  ];

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className={`min-h-screen w-full flex flex-col lg:flex-row ${currentNav.bg} text-slate-800 transition-colors duration-300`}>
      {/* Crisis Fullscreen Overlay when Level 4 CRITICAL triggered */}
      {crisisActive && (
        <CrisisSafetyScreen
          contacts={contacts}
          onConfirmSafe={() => {
            setCrisisActive(false);
            showToast('Cảm ơn bạn đã xác nhận an toàn. Mèo Mây vẫn luôn ở đây cùng bạn.');
          }}
          onGoToSupport={() => {
            setCrisisActive(false);
            setActiveTab('support');
          }}
        />
      )}

      {/* Toast Banner */}
      {toast && (
        <div className="fixed top-4 right-4 z-40 max-w-sm rounded-2xl bg-slate-900/95 px-4 py-3 text-sm font-medium text-white shadow-lg flex items-center gap-2.5 animate-fade-in">
          <Info className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* DESKTOP LEFT SIDEBAR */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-white/90 backdrop-blur-md border-r border-slate-200/80 p-4 justify-between z-20">
        <div>
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-2 py-3 border-b border-slate-100">
            <div className="h-11 w-11 rounded-2xl bg-emerald-100 flex items-center justify-center text-2xl shadow-xs">
              {profile.avatar}
            </div>
            <div className="overflow-hidden">
              <h1 className="font-extrabold text-sm text-slate-800 truncate">TRẠM DỪNG CẢM XÚC</h1>
              <p className="text-xs text-slate-500 truncate">Chào {profile.nickname}</p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="mt-4 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold border transition ${
                    isActive
                      ? `${item.activeClass} shadow-2xs`
                      : 'border-transparent text-slate-600 hover:bg-slate-100/80'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Emergency & Lock Quick Actions */}
        <div className="space-y-2 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setActiveTab('support')}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-orange-100 text-orange-800 border border-orange-200 py-2.5 px-3 text-xs font-bold hover:bg-orange-200/70 transition"
          >
            <PhoneCall className="h-4 w-4" />
            Cần người lắng nghe ngay
          </button>

          {profile.secretHash && (
            <button
              type="button"
              onClick={() => setIsLocked(true)}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-100 text-slate-600 py-2 px-3 text-xs font-semibold hover:bg-slate-200 transition"
            >
              <Lock className="h-3.5 w-3.5" />
              Khóa ứng dụng
            </button>
          )}
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header className="lg:hidden sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-xl">{profile.avatar}</span>
          <div>
            <h1 className="text-sm font-extrabold text-slate-800">TRẠM DỪNG CẢM XÚC</h1>
            <p className="text-[11px] text-slate-500">Nơi bạn được lắng nghe</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('support')}
            className="rounded-xl bg-orange-100 text-orange-800 px-3 py-1.5 text-xs font-bold flex items-center gap-1"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            Hỗ trợ
          </button>
          {profile.secretHash && (
            <button
              type="button"
              onClick={() => setIsLocked(true)}
              title="Khóa ứng dụng"
              className="rounded-xl bg-slate-100 p-2 text-slate-700"
            >
              <Lock className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 lg:pl-68 pb-24 lg:pb-10">
        <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
          {activeTab === 'home' && (
            <DashboardView
              profile={profile}
              checkins={checkins}
              setCheckins={setCheckins}
              journals={journals}
              setActiveTab={setActiveTab}
              showToast={showToast}
            />
          )}

          {activeTab === 'chat' && (
            <AiCompanionView
              profile={profile}
              chatHistory={chatHistory}
              setChatHistory={setChatHistory}
              chatSaveEnabled={chatSaveEnabled}
              geminiApiKey={geminiApiKey}
              setGeminiApiKey={setGeminiApiKey}
              onTriggerCrisis={() => setCrisisActive(true)}
              showToast={showToast}
            />
          )}

          {activeTab === 'journal' && (
            <JournalView
              journals={journals}
              setJournals={setJournals}
              showToast={showToast}
            />
          )}

          {activeTab === 'stats' && (
            <StatsView
              checkins={checkins}
              journals={journals}
              onGoCheckin={() => setActiveTab('home')}
            />
          )}

          {activeTab === 'relax' && (
            <RelaxView
              relaxStats={relaxStats}
              setRelaxStats={setRelaxStats}
              onSaveJournal={(entry) => {
                setJournals((prev) => [entry, ...prev]);
                showToast('Đã lưu bản tự khám phá vào Nhật ký cảm xúc!');
              }}
              showToast={showToast}
            />
          )}

          {activeTab === 'support' && (
            <SupportView
              contacts={contacts}
              setContacts={setContacts}
              showToast={showToast}
            />
          )}

          {activeTab === 'energy' && (
            <EnergyAndJourneyView
              checkins={checkins}
              journals={journals}
              relaxStats={relaxStats}
              setRelaxStats={setRelaxStats}
              showToast={showToast}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              profile={profile}
              setProfile={setProfile}
              chatSaveEnabled={chatSaveEnabled}
              setChatSaveEnabled={setChatSaveEnabled}
              setChatHistory={setChatHistory}
              journals={journals}
              setJournals={setJournals}
              checkins={checkins}
              setCheckins={setCheckins}
              contacts={contacts}
              setContacts={setContacts}
              setIsLocked={setIsLocked}
              showToast={showToast}
            />
          )}
        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1 py-1.5 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center rounded-xl px-2 py-1.5 text-[10px] font-semibold transition ${
                isActive ? 'text-slate-900 bg-slate-100' : 'text-slate-500'
              }`}
            >
              <Icon className={`h-4 w-4 mb-0.5 ${isActive ? 'scale-110' : ''}`} />
              <span className="truncate max-w-[54px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ============================================================================
// 7. PAGE 1: DASHBOARD (XANH LÁ PASTEL)
// ============================================================================
function DashboardView({ profile, checkins, setCheckins, journals, setActiveTab, showToast }) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [selectedEmotion, setSelectedEmotion] = useState('calm');
  const [intensity, setIntensity] = useState(3);
  const [quickNote, setQuickNote] = useState('');

  const handleSaveCheckin = (e) => {
    e.preventDefault();
    const emo = EMOTIONS.find((item) => item.id === selectedEmotion) || EMOTIONS[1];
    const newEntry = {
      id: Date.now().toString(),
      emotionId: emo.id,
      emotionLabel: emo.label,
      emoji: emo.emoji,
      intensity: Number(intensity),
      score: emo.score,
      note: quickNote.trim(),
      createdAt: new Date().toISOString()
    };
    setCheckins((prev) => [newEntry, ...prev]);
    setQuickNote('');
    showToast('Đã ghi nhận cảm xúc hôm nay của bạn!');
  };

  const quickCards = [
    { id: 'chat', title: 'Tâm sự với AI', desc: 'Người bạn đồng hành luôn lắng nghe', color: 'bg-sky-100/80 border-sky-200 text-sky-900', icon: MessageCircleHeart },
    { id: 'journal', title: 'Viết Nhật Ký', desc: 'Ghi lại suy nghĩ riêng tư', color: 'bg-amber-100/80 border-amber-200 text-amber-900', icon: BookHeart },
    { id: 'relax', title: 'Góc Thư Giãn', desc: 'Thở 4-7-8, âm thanh mưa & suối', color: 'bg-purple-100/80 border-purple-200 text-purple-900', icon: Wind },
    { id: 'support', title: 'Kết Nối Hỗ Trợ', desc: 'Thầy cô nội trú, 111 & danh bạ riêng', color: 'bg-orange-100/80 border-orange-200 text-orange-900', icon: PhoneCall }
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Banner with Mèo Mây */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-100/90 via-teal-50 to-white p-6 sm:p-8 border border-emerald-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left max-w-xl">
          <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-700 shadow-2xs">
            🌿 {profile.grade}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
            Chào {profile.nickname}, hôm nay bạn thế nào?
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            “Mỗi cảm xúc đều xứng đáng được lắng nghe. Bạn không cần phải mạnh mẽ mọi lúc. Đôi khi, điều bạn cần chỉ là một nơi để dừng lại, nghỉ ngơi và bắt đầu lại.”
          </p>
        </div>

        <MeoMayMascot
          mood="happy"
          size={112}
          quote={MEO_MAY_QUOTES[quoteIdx]}
          onClick={() => setQuoteIdx((prev) => (prev + 1) % MEO_MAY_QUOTES.length)}
        />
      </div>

      {/* Today's Emotion Check-in Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveCheckin}
          className="lg:col-span-7 rounded-3xl bg-white p-6 border border-emerald-100 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">Check-in cảm xúc hôm nay</h3>
            <span className="text-xs text-slate-400">
              {new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' })}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {EMOTIONS.map((emo) => (
              <button
                key={emo.id}
                type="button"
                onClick={() => setSelectedEmotion(emo.id)}
                className={`flex items-center gap-2 rounded-2xl p-3 text-left text-xs sm:text-sm font-semibold border transition ${
                  selectedEmotion === emo.id
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-2xs'
                    : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="text-xl">{emo.emoji}</span>
                <span className="leading-tight">{emo.label}</span>
              </button>
            ))}
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
              <span>Mức độ cảm xúc hiện tại:</span>
              <span className="text-emerald-700 font-bold">{intensity} / 5</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={quickNote}
              onChange={(e) => setQuickNote(e.target.value)}
              placeholder="Ghi chú ngắn điều đang diễn ra với bạn (tùy chọn)..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm focus:border-emerald-400 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition shrink-0"
            >
              Lưu check-in
            </button>
          </div>
        </form>

        {/* Quick Navigation Cards */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {quickCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveTab(card.id)}
                className={`rounded-3xl p-5 border text-left transition hover:-translate-y-0.5 hover:shadow-sm flex flex-col justify-between ${card.color}`}
              >
                <div className="h-10 w-10 rounded-2xl bg-white/80 flex items-center justify-center mb-3">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-base">{card.title}</h4>
                  <p className="text-xs opacity-85 mt-1">{card.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Check-ins & Journals Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white p-6 border border-emerald-100 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">Check-in gần đây</h3>
            <button
              type="button"
              onClick={() => setActiveTab('stats')}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Xem thống kê →
            </button>
          </div>
          {checkins.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Bạn chưa có lần check-in nào. Hãy chọn cảm xúc phía trên để bắt đầu nhé!
            </p>
          ) : (
            <div className="space-y-2.5">
              {checkins.slice(0, 4).map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{c.emoji}</span>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{c.emotionLabel} ({c.intensity}/5)</p>
                      {c.note && <p className="text-xs text-slate-500 line-clamp-1">{c.note}</p>}
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {new Date(c.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl bg-white p-6 border border-emerald-100 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800">Nhật ký gần đây</h3>
            <button
              type="button"
              onClick={() => setActiveTab('journal')}
              className="text-xs font-semibold text-amber-700 hover:underline"
            >
              Mở sổ nhật ký →
            </button>
          </div>
          {journals.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Trang nhật ký của bạn đang trống. Bất cứ khi nào muốn trút bầu tâm sự, hãy viết vào đây nhé.
            </p>
          ) : (
            <div className="space-y-2.5">
              {journals.slice(0, 3).map((j) => (
                <div key={j.id} className="rounded-2xl bg-amber-50/60 border border-amber-100 p-3.5">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-sm text-slate-800">{j.title}</p>
                    <span className="text-xs text-slate-500">
                      {new Date(j.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{j.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 8. PAGE 2: AI COMPANION + 4-LEVEL SAFETY ENGINE (XANH DƯƠNG PASTEL)
// ============================================================================
function AiCompanionView({
  profile,
  chatHistory,
  setChatHistory,
  chatSaveEnabled,
  geminiApiKey,
  setGeminiApiKey,
  onTriggerCrisis,
  showToast
}) {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [tempKey, setTempKey] = useState(geminiApiKey);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isTyping]);

  const handleSaveApiKey = () => {
    setGeminiApiKey(tempKey.trim());
    localStorage.setItem(STORAGE_KEYS.GEMINI_KEY, tempKey.trim());
    setShowApiConfig(false);
    showToast(tempKey.trim() ? 'Đã lưu Gemini API Key trên thiết bị.' : 'Đã chuyển sang chế độ mô phỏng ngữ cảnh.');
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isTyping) return;

    // Step 1: Mandatory Safety Risk Evaluation BEFORE normal chat flow
    const risk = assessRiskLevel(trimmed, chatHistory);

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: trimmed,
      riskLevel: risk.level,
      timestamp: new Date().toISOString()
    };

    const updatedHistory = [...chatHistory, userMsg];
    setChatHistory(updatedHistory);
    setInput('');

    // Step 2: If CRITICAL (Level 4) -> STOP normal chat immediately & trigger Crisis Screen
    if (risk.level === 'CRITICAL') {
      const safetyBotMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        riskLevel: 'CRITICAL',
        text: '⚠️ BẠN KHÔNG CẦN ĐỐI MẶT VỚI ĐIỀU NÀY MỘT MÌNH. Mèo Mây đã tạm dừng cuộc trò chuyện thông thường để ưu tiên sự an toàn của bạn. Hãy liên hệ ngay với người thân, thầy cô nội trú hoặc Tổng đài 111 nhé.',
        timestamp: new Date().toISOString()
      };
      setChatHistory([...updatedHistory, safetyBotMsg]);
      onTriggerCrisis();
      return;
    }

    // Step 3: Normal or Watch/High-Concern Empathetic Response
    setIsTyping(true);

    try {
      let replyText = '';

      if (geminiApiKey) {
        // Real Gemini API call if user provided a key
        const systemInstruction = `Bạn là Mèo Mây – người bạn đồng hành AI ấm áp dành cho học sinh THPT (đặc biệt học sinh nội trú xa nhà) trong ứng dụng "Trạm Dừng Cảm Xúc".
Quy tắc bắt buộc:
- Trả lời bằng tiếng Việt tự nhiên, chân thành, không phán xét, không máy móc, có hỏi thăm tiếp theo ngữ cảnh.
- Không tự nhận là bác sĩ hay chuyên gia tâm lý, không thay thế con người.
- Nếu mức đánh giá là ${risk.level} (${risk.reason}), hãy ưu tiên hỏi thăm sự an toàn hiện tại và khuyến khích học sinh chia sẻ với thầy cô nội trú, phòng tâm lý học đường hoặc người thân đáng tin cậy.`;

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: `${systemInstruction}\n\nBiệt danh học sinh: ${profile.nickname}\nLịch sử gần đây:\n${updatedHistory
                        .slice(-6)
                        .map((m) => `${m.sender === 'user' ? 'Học sinh' : 'Mèo Mây'}: ${m.text}`)
                        .join('\n')}`
                    }
                  ]
                }
              ]
            })
          }
        );

        if (!response.ok) {
          throw new Error('Không thể kết nối Gemini API');
        }
        const data = await response.json();
        replyText =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          generateContextualReply(trimmed, updatedHistory, risk.level, profile.nickname);
      } else {
        // Built-in intelligent contextual simulation mode
        await new Promise((r) => setTimeout(r, 700));
        replyText = generateContextualReply(trimmed, updatedHistory, risk.level, profile.nickname);
      }

      const botMsg = {
        id: (Date.now() + 2).toString(),
        sender: 'ai',
        riskLevel: risk.level,
        text: replyText,
        timestamp: new Date().toISOString()
      };
      setChatHistory((prev) => [...prev, botMsg]);
    } catch (err) {
      const fallbackText = generateContextualReply(trimmed, updatedHistory, risk.level, profile.nickname);
      setChatHistory((prev) => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          sender: 'ai',
          riskLevel: risk.level,
          text: `${fallbackText}\n\n(Lưu ý: Kết nối Gemini API gặp gián đoạn nên Mèo Mây đang phản hồi bằng chế độ đồng hành cục bộ.)`,
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickPrompts = [
    'Tối nay ở nội trú mình thấy nhớ nhà quá...',
    'Mình đang bị áp lực điểm số và kỳ thi sắp tới',
    'Mình thấy hơi lạc lõng với các bạn cùng phòng',
    'Hôm nay mình mệt mỏi, chỉ muốn có người lắng nghe'
  ];

  return (
    <div className="space-y-4">
      {/* Header & Mode Indicator */}
      <div className="rounded-3xl bg-white p-5 border border-sky-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MeoMayMascot mood="listening" size={68} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-slate-800">Trợ Lý Tâm Sự – Mèo Mây</h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  geminiApiKey
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-sky-100 text-sky-800'
                }`}
              >
                {geminiApiKey ? 'Kết nối Gemini API thật' : 'Chế độ mô phỏng ngữ cảnh thông minh'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Mèo Mây là bạn đồng hành AI, không thay thế chuyên gia y tế/tâm lý. {chatSaveEnabled ? 'Lịch sử lưu cục bộ trên trình duyệt.' : 'Đang tắt lưu lịch sử.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <button
            type="button"
            onClick={() => setShowApiConfig(!showApiConfig)}
            className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100 transition flex items-center gap-1.5"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Cấu hình API
          </button>
          {chatHistory.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setChatHistory([]);
                showToast('Đã xóa lịch sử cuộc trò chuyện.');
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition"
            >
              Xóa chat
            </button>
          )}
        </div>
      </div>

      {/* Optional Gemini API Key Drawer */}
      {showApiConfig && (
        <div className="rounded-2xl bg-sky-100/70 p-4 border border-sky-200 space-y-2.5">
          <p className="text-xs text-slate-700">
            <strong>Tùy chọn kết nối Gemini API:</strong> Nếu bạn có Gemini API Key, bạn có thể nhập vào đây để trò chuyện với mô hình AI trực tuyến. Nếu để trống, ứng dụng sử dụng bộ phân tích ngữ cảnh & lớp bảo vệ an toàn tích hợp sẵn.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="password"
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              placeholder="Dán Gemini API Key (AIza...) hoặc để trống..."
              className="flex-1 rounded-xl border border-sky-300 bg-white px-3.5 py-2 text-sm focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSaveApiKey}
              className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700"
            >
              Lưu cấu hình
            </button>
          </div>
        </div>
      )}

      {/* Chat Messages Area */}
      <div className="rounded-3xl bg-white border border-sky-100 shadow-xs flex flex-col h-[58vh] min-h-[400px]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
              <MeoMayMascot
                mood="happy"
                size={96}
                quote={`Chào ${profile.nickname}, hôm nay ở trường hay khu nội trú có điều gì làm bạn bận tâm không?`}
              />
              <div className="flex flex-wrap justify-center gap-2">
                {quickPrompts.map((qp, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setInput(qp)}
                    className="rounded-full border border-sky-200 bg-sky-50/80 px-3.5 py-1.5 text-xs font-medium text-sky-900 hover:bg-sky-100 transition"
                  >
                    {qp}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-sky-600 text-white rounded-br-xs'
                      : msg.riskLevel === 'CRITICAL'
                      ? 'bg-rose-100 text-rose-950 border border-rose-300 font-medium rounded-bl-xs'
                      : msg.riskLevel === 'HIGH_CONCERN'
                      ? 'bg-amber-50 text-slate-800 border border-amber-300 rounded-bl-xs'
                      : 'bg-sky-50/90 text-slate-800 border border-sky-100 rounded-bl-xs'
                  }`}
                >
                  {msg.text}
                  <div
                    className={`mt-1 text-[10px] ${
                      msg.sender === 'user' ? 'text-sky-100 text-right' : 'text-slate-400'
                    }`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))
          )}

          {isTyping && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-sky-50 px-4 py-3 text-xs font-medium text-sky-700 border border-sky-100">
                Mèo Mây đang lắng nghe và suy nghĩ...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Message Input Bar */}
        <form onSubmit={handleSendMessage} className="border-t border-slate-100 p-3 sm:p-4 flex gap-2.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Chia sẻ điều bạn đang nghĩ cùng Mèo Mây..."
            className="flex-1 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm focus:border-sky-400 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="rounded-2xl bg-sky-600 px-5 py-3 text-sm font-bold text-white hover:bg-sky-700 disabled:opacity-50 transition flex items-center gap-1.5"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Gửi</span>
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// 9. PAGE 3: EMOTION JOURNAL (VÀNG KEM)
// ============================================================================
function JournalView({ journals, setJournals, showToast }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [emotionId, setEmotionId] = useState('calm');
  const [intensity, setIntensity] = useState(3);
  const [privateNote, setPrivateNote] = useState('');

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEmotion, setFilterEmotion] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setEmotionId('calm');
    setIntensity(3);
    setPrivateNote('');
    setIsFormOpen(false);
  };

  const handleSaveEntry = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const emo = EMOTIONS.find((item) => item.id === emotionId) || EMOTIONS[1];

    if (editingId) {
      setJournals((prev) =>
        prev.map((j) =>
          j.id === editingId
            ? {
                ...j,
                title: title.trim(),
                content: content.trim(),
                emotionId: emo.id,
                emotionLabel: emo.label,
                emoji: emo.emoji,
                intensity: Number(intensity),
                privateNote: privateNote.trim(),
                updatedAt: new Date().toISOString()
              }
            : j
        )
      );
      showToast('Đã cập nhật trang nhật ký.');
    } else {
      const newEntry = {
        id: Date.now().toString(),
        title: title.trim(),
        content: content.trim(),
        emotionId: emo.id,
        emotionLabel: emo.label,
        emoji: emo.emoji,
        intensity: Number(intensity),
        privateNote: privateNote.trim(),
        createdAt: new Date().toISOString()
      };
      setJournals((prev) => [newEntry, ...prev]);
      showToast('Đã lưu nhật ký mới vào thiết bị.');
    }
    resetForm();
  };

  const startEdit = (entry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setEmotionId(entry.emotionId || 'calm');
    setIntensity(entry.intensity || 3);
    setPrivateNote(entry.privateNote || '');
    setIsFormOpen(true);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(journals, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nhat-ky-cam-xuc-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất tệp JSON nhật ký.');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (Array.isArray(parsed)) {
          setJournals((prev) => {
            const existingIds = new Set(prev.map((i) => i.id));
            const merged = [...parsed.filter((i) => i.id && !existingIds.has(i.id)), ...prev];
            return merged;
          });
          showToast('Đã nhập dữ liệu nhật ký thành công!');
        }
      } catch {
        showToast('Tệp JSON không hợp lệ.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filteredJournals = useMemo(() => {
    return journals.filter((j) => {
      const matchSearch =
        j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        j.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchEmotion = filterEmotion === 'all' || j.emotionId === filterEmotion;
      const matchDate = !filterDate || j.createdAt.slice(0, 10) === filterDate;
      return matchSearch && matchEmotion && matchDate;
    });
  }, [journals, searchQuery, filterEmotion, filterDate]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-white p-6 border border-amber-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MeoMayMascot mood="happy" size={68} />
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800">Nhật Ký Cảm Xúc</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Không gian viết riêng tư của riêng bạn. Không tự ý gửi nội dung cho AI.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJSON}
            className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            Xuất JSON
          </button>
          <label className="cursor-pointer rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 flex items-center gap-1.5">
            <Upload className="h-3.5 w-3.5" />
            Nhập JSON
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setIsFormOpen(true);
            }}
            className="rounded-xl bg-amber-500 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-amber-600 shadow-xs flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" />
            Viết nhật ký mới
          </button>
        </div>
      </div>

      {/* Add/Edit Journal Modal/Card */}
      {isFormOpen && (
        <form onSubmit={handleSaveEntry} className="rounded-3xl bg-white p-6 border-2 border-amber-300 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-slate-800">
              {editingId ? 'Chỉnh sửa trang nhật ký' : 'Trang nhật ký mới'}
            </h3>
            <button type="button" onClick={resetForm} className="text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề trang viết hôm nay..."
            className="w-full rounded-xl border border-amber-200 bg-amber-50/30 px-4 py-2.5 text-base font-semibold focus:border-amber-400 focus:bg-white focus:outline-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Cảm xúc chủ đạo</label>
              <select
                value={emotionId}
                onChange={(e) => setEmotionId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
              >
                {EMOTIONS.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.emoji} {e.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Mức độ cảm xúc: {intensity} / 5
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full accent-amber-500 mt-2"
              />
            </div>
          </div>

          <textarea
            required
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Hãy viết ra tất cả những gì bạn đang cảm nhận..."
            className="w-full rounded-xl border border-amber-200 bg-amber-50/30 p-4 text-sm leading-relaxed focus:border-amber-400 focus:bg-white focus:outline-none"
          />

          <input
            type="text"
            value={privateNote}
            onChange={(e) => setPrivateNote(e.target.value)}
            placeholder="Lời nhắn nhủ hoặc ghi chú cá nhân thêm (tùy chọn)..."
            className="w-full rounded-xl border border-slate-200 px-4 py-2 text-xs focus:outline-none"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-xl bg-amber-500 px-6 py-2 text-sm font-bold text-white hover:bg-amber-600"
            >
              Lưu nhật ký
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Controls */}
      <div className="rounded-2xl bg-white/90 p-4 border border-amber-100 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm trong tiêu đề hoặc nội dung..."
            className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-sm focus:border-amber-400 focus:outline-none"
          />
        </div>
        <select
          value={filterEmotion}
          onChange={(e) => setFilterEmotion(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
        >
          <option value="all">Tất cả cảm xúc</option>
          {EMOTIONS.map((e) => (
            <option key={e.id} value={e.id}>
              {e.emoji} {e.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
        />
        {(searchQuery || filterEmotion !== 'all' || filterDate) && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilterEmotion('all');
              setFilterDate('');
            }}
            className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600"
          >
            Xóa lọc
          </button>
        )}
      </div>

      {/* Journal Entries List */}
      {filteredJournals.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 border border-amber-100 text-center space-y-3">
          <MeoMayMascot
            mood="happy"
            size={92}
            quote="Những trang giấy trắng đang chờ câu chuyện của bạn..."
          />
          <p className="text-sm text-slate-500">Chưa có bài nhật ký nào phù hợp.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredJournals.map((entry) => (
            <article
              key={entry.id}
              className="rounded-3xl bg-white p-5 border border-amber-100 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{entry.emoji}</span>
                    <div>
                      <h4 className="font-bold text-slate-800 text-base">{entry.title}</h4>
                      <p className="text-[11px] text-slate-400">
                        {new Date(entry.createdAt).toLocaleString('vi-VN')} • {entry.emotionLabel} ({entry.intensity}/5)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(entry)}
                      title="Chỉnh sửa"
                      className="p-2 rounded-lg text-slate-500 hover:bg-amber-50 hover:text-amber-700"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(entry.id)}
                      title="Xóa"
                      className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {entry.content}
                </p>

                {entry.privateNote && (
                  <div className="mt-3 rounded-xl bg-amber-50/70 px-3 py-2 text-xs text-amber-900 italic">
                    Ghi chú: {entry.privateNote}
                  </div>
                )}
              </div>

              {deleteConfirmId === entry.id && (
                <div className="rounded-xl bg-rose-50 p-3 border border-rose-200 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-rose-800">Xóa trang nhật ký này?</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setJournals((prev) => prev.filter((item) => item.id !== entry.id));
                        setDeleteConfirmId(null);
                        showToast('Đã xóa nhật ký.');
                      }}
                      className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white"
                    >
                      Xóa
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(null)}
                      className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-slate-600 border"
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 10. PAGE 4: EMOTION ANALYTICS & STATS (HỒNG PASTEL - DỮ LIỆU THẬT 100%)
// ============================================================================
function StatsView({ checkins, journals, onGoCheckin }) {
  const [rangeDays, setRangeDays] = useState(7); // 7 | 30

  // Combine real checkins and journals as emotional records
  const allRecords = useMemo(() => {
    const cList = checkins.map((c) => ({
      date: c.createdAt,
      emotionId: c.emotionId,
      emotionLabel: c.emotionLabel,
      emoji: c.emoji,
      intensity: c.intensity || 3
    }));
    const jList = journals.map((j) => ({
      date: j.createdAt,
      emotionId: j.emotionId,
      emotionLabel: j.emotionLabel,
      emoji: j.emoji,
      intensity: j.intensity || 3
    }));
    return [...cList, ...jList].sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [checkins, journals]);

  if (allRecords.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-8 sm:p-12 border border-rose-100 shadow-xs text-center space-y-5 max-w-2xl mx-auto">
        <MeoMayMascot
          mood="happy"
          size={110}
          quote="Bạn chưa có đủ dữ liệu để xem thống kê. Hãy bắt đầu ghi lại cảm xúc của mình nhé!"
        />
        <h2 className="text-xl font-bold text-slate-800">
          Bạn chưa có đủ dữ liệu để xem thống kê. Hãy bắt đầu ghi lại cảm xúc của mình nhé!
        </h2>
        <p className="text-sm text-slate-500">
          Biểu đồ chỉ tổng hợp từ các lần check-in và nhật ký thực tế của bạn, không sử dụng số liệu mẫu.
        </p>
        <button
          type="button"
          onClick={onGoCheckin}
          className="rounded-2xl bg-rose-500 px-6 py-3 text-sm font-bold text-white hover:bg-rose-600 transition"
        >
          Thực hiện check-in đầu tiên
        </button>
      </div>
    );
  }

  // Filter by 7 or 30 days
  const cutoff = Date.now() - rangeDays * 24 * 60 * 60 * 1000;
  const periodRecords = allRecords.filter((r) => new Date(r.date).getTime() >= cutoff);

  // Group by day for chart
  const chartDataMap = {};
  periodRecords.forEach((r) => {
    const dayKey = new Date(r.date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
    if (!chartDataMap[dayKey]) {
      chartDataMap[dayKey] = { day: dayKey, totalIntensity: 0, count: 0 };
    }
    chartDataMap[dayKey].totalIntensity += r.intensity;
    chartDataMap[dayKey].count += 1;
  });

  const chartData = Object.values(chartDataMap).map((d) => ({
    day: d.day,
    avgIntensity: Number((d.totalIntensity / d.count).toFixed(1)),
    records: d.count
  }));

  // Most frequent emotion
  const freqMap = {};
  allRecords.forEach((r) => {
    freqMap[r.emotionLabel] = (freqMap[r.emotionLabel] || 0) + 1;
  });
  const mostFrequent = Object.entries(freqMap).sort((a, b) => b[1] - a[1])[0];

  const positiveCount = allRecords.filter((r) => ['happy', 'calm'].includes(r.emotionId)).length;
  const careNeededCount = allRecords.filter((r) => ['sad', 'anxious', 'homesick', 'tired'].includes(r.emotionId)).length;

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white p-6 border border-rose-100 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800">Thống Kê & Xu Hướng Cảm Xúc</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Tổng hợp từ dữ liệu thật bạn đã ghi lại. Biểu đồ giúp bạn hiểu mình hơn, không mang tính chẩn đoán y khoa.
          </p>
        </div>

        <div className="flex rounded-xl bg-rose-50 p-1 border border-rose-200">
          {[7, 30].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setRangeDays(d)}
              className={`rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                rangeDays === d ? 'bg-rose-500 text-white shadow-2xs' : 'text-rose-800'
              }`}
            >
              {d} ngày qua
            </button>
          ))}
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-white p-5 border border-rose-100">
          <p className="text-xs font-semibold text-slate-500">Tổng lượt ghi nhận</p>
          <p className="text-3xl font-extrabold text-slate-800 mt-1">{allRecords.length}</p>
        </div>
        <div className="rounded-3xl bg-white p-5 border border-rose-100">
          <p className="text-xs font-semibold text-slate-500">Cảm xúc xuất hiện nhiều nhất</p>
          <p className="text-lg font-extrabold text-rose-600 mt-1">{mostFrequent ? mostFrequent[0] : '—'}</p>
        </div>
        <div className="rounded-3xl bg-white p-5 border border-emerald-100">
          <p className="text-xs font-semibold text-slate-500">Khoảnh khắc tích cực / bình yên</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">{positiveCount}</p>
        </div>
        <div className="rounded-3xl bg-white p-5 border border-amber-100">
          <p className="text-xs font-semibold text-slate-500">Ngày cần được quan tâm hơn</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1">{careNeededCount}</p>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="rounded-3xl bg-white p-6 border border-rose-100 shadow-xs">
        <h3 className="font-bold text-slate-800 mb-4">
          Biểu đồ mức độ cảm xúc trung bình ({rangeDays} ngày qua)
        </h3>
        {chartData.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            Chưa có dữ liệu trong khoảng {rangeDays} ngày gần đây.
          </p>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="roseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="avgIntensity"
                  name="Mức độ (1-5)"
                  stroke="#f43f5e"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#roseGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 11. PAGE 5: RELAXATION & 3-STEP SELF-DISCOVERY (TÍM LAVENDER)
// ============================================================================
function RelaxView({ relaxStats, setRelaxStats, onSaveJournal, showToast }) {
  // A. Breathing 4-7-8
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathPhase, setBreathPhase] = useState('ready'); // 'ready' | 'inhale' | 'hold' | 'exhale'
  const [breathSeconds, setBreathSeconds] = useState(4);

  useEffect(() => {
    if (!breathRunning) return;
    const timer = setInterval(() => {
      setBreathSeconds((prev) => {
        if (prev > 1) return prev - 1;
        if (breathPhase === 'inhale') {
          setBreathPhase('hold');
          return 7;
        }
        if (breathPhase === 'hold') {
          setBreathPhase('exhale');
          return 8;
        }
        setBreathPhase('inhale');
        setRelaxStats((s) => ({ ...s, breathingCount: (s.breathingCount || 0) + 1 }));
        return 4;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [breathRunning, breathPhase]);

  // B. Grounding 5-4-3-2-1
  const groundingSteps = [
    { num: 5, title: '5 điều bạn có thể NHÌN THẤY', desc: 'Quan sát xung quanh phòng nội trú hoặc lớp học: chiếc bàn, khung cửa sổ, ánh đèn...' },
    { num: 4, title: '4 điều bạn có thể CHẠM VÀO', desc: 'Cảm nhận bàn chân chạm đất, mặt bàn mát, trang vở hay chiếc áo bạn đang mặc.' },
    { num: 3, title: '3 âm thanh bạn có thể NGHE THẤY', desc: 'Lắng nghe tiếng quạt quay, tiếng gió ngoài hành lang, hoặc nhịp thở của chính mình.' },
    { num: 2, title: '2 mùi hương bạn có thể NHẬN BIẾT', desc: 'Mùi giấy sách, mùi xà phòng giặt, hoặc không khí trong lành.' },
    { num: 1, title: '1 điều NHẮC NHỞ BẢN THÂN', desc: '“Mình đang ở hiện tại, mình an toàn và mình có thể đi từng bước chậm rãi.”' }
  ];
  const [groundIdx, setGroundIdx] = useState(0);

  // C. Web Audio Ambient Sounds
  const { activeSound, toggleSound, volume, setVolume } = useAmbientAudio();

  // D. 5-Minute Gentle Actions
  const fiveMinActions = [
    'Uống một cốc nước ấm thật chậm rãi',
    'Sắp xếp lại góc bàn học hoặc giường nội trú',
    'Đi dạo vài phút ở hành lang thoáng mát, an toàn',
    'Viết ra giấy điều đang làm mình suy nghĩ',
    'Ngồi tựa lưng nghỉ ngơi và nhắm mắt 3 phút',
    'Nhắn tin hỏi thăm một người bạn hoặc người thân tin cậy'
  ];

  // E. 3-Step Self-Discovery Flow
  const [discStep, setDiscStep] = useState(1);
  const [discEmotion, setDiscEmotion] = useState('anxious');
  const [discIntensity, setDiscIntensity] = useState(3);
  const [discControl, setDiscControl] = useState('in_control'); // 'in_control' | 'out_control' | 'unsure'
  const [discCause, setDiscCause] = useState('');
  const [discAction, setDiscAction] = useState('Chia nhỏ việc cần làm thành 1 bước 10 phút');
  const [discSelfNote, setDiscSelfNote] = useState('');

  const controlSuggestions = {
    in_control: [
      'Chia nhỏ việc cần làm thành 1 bước 10 phút',
      'Lập danh sách 3 việc ưu tiên nhất hôm nay',
      'Chủ động trao đổi nhẹ nhàng với người liên quan'
    ],
    out_control: [
      'Cho phép bản thân nghỉ ngơi và tạm gác lo âu ngoài tầm tay',
      'Thực hành 2 vòng thở 4-7-8 để dịu hệ thần kinh',
      'Tâm sự với thầy cô hoặc người thân đáng tin cậy'
    ],
    unsure: [
      'Viết ra những gì mình kiểm soát được và chưa kiểm soát được',
      'Uống một ngụm nước và cho bản thân thêm thời gian quan sát',
      'Nhờ một người lớn tin cậy cho góc nhìn khách quan'
    ]
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-white p-6 border border-purple-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MeoMayMascot mood="sleepy" size={76} quote="Thả lỏng đôi vai nào, không cần vội vàng đâu..." />
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800">Khu Vực Thư Giãn & Tự Khám Phá</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Bạn có thể dừng lại hoặc bỏ qua bất kỳ bài tập nào nếu cảm thấy chưa thoải mái.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* A. Breathing 4-7-8 */}
        <div className="rounded-3xl bg-white p-6 border border-purple-100 shadow-xs flex flex-col items-center justify-between text-center space-y-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Bài tập thở dịu tâm trí 4 - 7 - 8</h3>
            <p className="text-xs text-slate-500">Hít vào 4s • Giữ hơi 7s • Thở ra chậm 8s</p>
          </div>

          <div className="relative h-44 w-44 flex items-center justify-center my-2">
            <div
              className={`rounded-full bg-gradient-to-br from-purple-200 to-indigo-200 transition-all duration-1000 flex items-center justify-center ${
                breathPhase === 'inhale'
                  ? 'h-44 w-44'
                  : breathPhase === 'hold'
                  ? 'h-44 w-44 ring-4 ring-purple-300'
                  : breathPhase === 'exhale'
                  ? 'h-24 w-24'
                  : 'h-32 w-32'
              }`}
            >
              <div className="text-center">
                <p className="text-xs font-bold uppercase text-purple-900">
                  {breathPhase === 'ready'
                    ? 'Sẵn sàng'
                    : breathPhase === 'inhale'
                    ? 'Hít vào'
                    : breathPhase === 'hold'
                    ? 'Giữ hơi'
                    : 'Thở ra'}
                </p>
                {breathRunning && <p className="text-2xl font-extrabold text-purple-950">{breathSeconds}s</p>}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {!breathRunning ? (
              <button
                type="button"
                onClick={() => {
                  if (breathPhase === 'ready') {
                    setBreathPhase('inhale');
                    setBreathSeconds(4);
                  }
                  setBreathRunning(true);
                }}
                className="rounded-xl bg-purple-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-purple-700 flex items-center gap-1.5"
              >
                <Play className="h-4 w-4" />
                Bắt đầu
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setBreathRunning(false)}
                className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-amber-600 flex items-center gap-1.5"
              >
                <Pause className="h-4 w-4" />
                Tạm dừng
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setBreathRunning(false);
                setBreathPhase('ready');
                setBreathSeconds(4);
              }}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center gap-1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Kết thúc
            </button>
          </div>
        </div>

        {/* B. Grounding 5-4-3-2-1 */}
        <div className="rounded-3xl bg-white p-6 border border-purple-100 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">Kỹ thuật Neo Cảm Xúc 5-4-3-2-1</h3>
              <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800">
                Bước {groundIdx + 1} / 5
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Giúp bạn trở về với thực tại an toàn khi đang lo âu.</p>
          </div>

          <div className="rounded-2xl bg-purple-50/80 p-5 border border-purple-100 space-y-2">
            <div className="text-3xl font-extrabold text-purple-600">{groundingSteps[groundIdx].num}</div>
            <h4 className="font-bold text-slate-800 text-base">{groundingSteps[groundIdx].title}</h4>
            <p className="text-sm text-slate-600 leading-relaxed">{groundingSteps[groundIdx].desc}</p>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={groundIdx === 0}
              onClick={() => setGroundIdx((i) => Math.max(0, i - 1))}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 disabled:opacity-40"
            >
              Quay lại
            </button>
            {groundIdx < 4 ? (
              <button
                type="button"
                onClick={() => setGroundIdx((i) => i + 1)}
                className="rounded-xl bg-purple-600 px-5 py-2 text-xs font-bold text-white hover:bg-purple-700"
              >
                Tiếp tục →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setGroundIdx(0);
                  setRelaxStats((s) => ({ ...s, groundingCount: (s.groundingCount || 0) + 1 }));
                  showToast('Tuyệt vời! Bạn đã hoàn thành bài neo cảm xúc 5-4-3-2-1.');
                }}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Hoàn thành ✓
              </button>
            )}
          </div>
        </div>
      </div>

      {/* C. Ambient Sounds & D. 5-Minute Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-3xl bg-white p-6 border border-purple-100 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">Âm thanh thiên nhiên thư giãn</h3>
            {activeSound ? <Volume2 className="h-5 w-5 text-purple-600" /> : <VolumeX className="h-5 w-5 text-slate-400" />}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'rain', label: '🌧️ Tiếng mưa rơi' },
              { id: 'stream', label: '🏞️ Tiếng suối chảy' },
              { id: 'wind', label: '🍃 Tiếng gió nhẹ' },
              { id: 'alpha', label: '✨ Âm vang thiên nhiên' }
            ].map((snd) => (
              <button
                key={snd.id}
                type="button"
                onClick={() => toggleSound(snd.id)}
                className={`rounded-2xl p-3.5 text-sm font-semibold border transition text-left ${
                  activeSound === snd.id
                    ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                    : 'bg-purple-50/50 text-slate-700 border-purple-100 hover:bg-purple-100/70'
                }`}
              >
                {snd.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 pt-1">
            <span className="text-xs font-semibold text-slate-500">Âm lượng:</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="flex-1 accent-purple-600"
            />
          </div>
        </div>

        <div className="lg:col-span-6 rounded-3xl bg-white p-6 border border-purple-100 shadow-xs space-y-3">
          <h3 className="text-lg font-bold text-slate-800">Hành động nhỏ trong 5 phút</h3>
          <div className="space-y-2">
            {fiveMinActions.map((act, idx) => {
              const done = relaxStats.fiveMinDone?.includes(act);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setRelaxStats((s) => {
                      const list = s.fiveMinDone || [];
                      return {
                        ...s,
                        fiveMinDone: done ? list.filter((i) => i !== act) : [...list, act]
                      };
                    });
                  }}
                  className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs sm:text-sm border transition ${
                    done ? 'bg-emerald-50 border-emerald-200 text-emerald-900 line-through' : 'bg-slate-50/70 border-slate-200 text-slate-700'
                  }`}
                >
                  <CheckCircle2 className={`h-4 w-4 shrink-0 ${done ? 'text-emerald-600' : 'text-slate-300'}`} />
                  <span>{act}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* E. 3-Step Self-Discovery Flow */}
      <div className="rounded-3xl bg-white p-6 sm:p-8 border border-purple-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-purple-100 pb-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
              <Compass className="h-5 w-5 text-purple-600" />
              Quy Trình 3 Bước Tự Khám Phá Bản Thân
            </h3>
            <p className="text-xs text-slate-500">Gọi tên cảm xúc → Phân loại khả năng kiểm soát → Chọn hành động nhỏ</p>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((st) => (
              <span
                key={st}
                className={`h-2.5 w-8 rounded-full ${discStep >= st ? 'bg-purple-600' : 'bg-purple-100'}`}
              />
            ))}
          </div>
        </div>

        {discStep === 1 && (
          <div className="space-y-4">
            <p className="font-bold text-slate-800">Bước 1: Nhận diện cảm xúc & mức độ (1 - 5)</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {EMOTIONS.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setDiscEmotion(e.id)}
                  className={`rounded-xl p-3 text-left text-xs font-semibold border ${
                    discEmotion === e.id ? 'bg-purple-100 border-purple-500 text-purple-950' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  {e.emoji} {e.label}
                </button>
              ))}
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Mức độ: {discIntensity}/5</label>
              <input
                type="range"
                min="1"
                max="5"
                value={discIntensity}
                onChange={(e) => setDiscIntensity(Number(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>
            <button
              type="button"
              onClick={() => setDiscStep(2)}
              className="rounded-xl bg-purple-600 px-5 py-2.5 text-xs font-bold text-white"
            >
              Tiếp sang Bước 2 →
            </button>
          </div>
        )}

        {discStep === 2 && (
          <div className="space-y-4">
            <p className="font-bold text-slate-800">Bước 2: Nhận diện tình huống đang khiến bạn suy nghĩ</p>
            <input
              type="text"
              value={discCause}
              onChange={(e) => setDiscCause(e.target.value)}
              placeholder="Điều khiến mình suy nghĩ lúc này là..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
            />
            <div className="space-y-2">
              {[
                { id: 'in_control', label: 'Điều này nằm trong khả năng kiểm soát của tôi' },
                { id: 'out_control', label: 'Điều này nằm ngoài khả năng kiểm soát của tôi' },
                { id: 'unsure', label: 'Tôi chưa xác định được' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setDiscControl(opt.id);
                    setDiscAction(controlSuggestions[opt.id][0]);
                  }}
                  className={`w-full rounded-xl p-3 text-left text-xs sm:text-sm font-semibold border ${
                    discControl === opt.id ? 'bg-purple-100 border-purple-500 text-purple-950' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setDiscStep(1)} className="rounded-xl border px-4 py-2 text-xs font-semibold">
                Quay lại
              </button>
              <button type="button" onClick={() => setDiscStep(3)} className="rounded-xl bg-purple-600 px-5 py-2 text-xs font-bold text-white">
                Tiếp sang Bước 3 →
              </button>
            </div>
          </div>
        )}

        {discStep === 3 && (
          <div className="space-y-4">
            <p className="font-bold text-slate-800">Bước 3: Chọn một hành động nhỏ & lời nhắn gửi bản thân</p>
            <div className="space-y-2">
              {controlSuggestions[discControl].map((sug, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setDiscAction(sug)}
                  className={`w-full rounded-xl p-3 text-left text-xs sm:text-sm font-medium border ${
                    discAction === sug ? 'bg-purple-100 border-purple-500 text-purple-950' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  {sug}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={discSelfNote}
              onChange={(e) => setDiscSelfNote(e.target.value)}
              placeholder="Một điều tôi muốn nhắn gửi bản thân..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => setDiscStep(2)} className="rounded-xl border px-4 py-2 text-xs font-semibold">
                Quay lại
              </button>
              <button type="button" onClick={() => setDiscStep(4)} className="rounded-xl bg-purple-600 px-5 py-2 text-xs font-bold text-white">
                Xem bản tổng kết
              </button>
            </div>
          </div>
        )}

        {discStep === 4 && (
          <div className="rounded-2xl bg-purple-50/80 p-5 border border-purple-200 space-y-3">
            <h4 className="font-extrabold text-purple-950">Bản Tổng Kết Tự Khám Phá</h4>
            <ul className="space-y-2 text-sm text-slate-800">
              <li>
                <strong>• Hôm nay tôi đang cảm thấy:</strong>{' '}
                {EMOTIONS.find((e) => e.id === discEmotion)?.label} (Mức độ {discIntensity}/5)
              </li>
              <li>
                <strong>• Điều khiến tôi suy nghĩ là:</strong> {discCause || 'Một vài trăn trở trong ngày'}
              </li>
              <li>
                <strong>• Điều tôi có thể làm là:</strong> {discAction}
              </li>
              <li>
                <strong>• Một điều tôi muốn nhắn gửi bản thân:</strong>{' '}
                {discSelfNote || 'Mình đã làm tốt nhất có thể hôm nay rồi.'}
              </li>
            </ul>
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const emoObj = EMOTIONS.find((e) => e.id === discEmotion) || EMOTIONS[1];
                  onSaveJournal({
                    id: Date.now().toString(),
                    title: 'Tự khám phá bản thân hôm nay',
                    emotionId: emoObj.id,
                    emotionLabel: emoObj.label,
                    emoji: emoObj.emoji,
                    intensity: discIntensity,
                    content: `Hôm nay tôi đang cảm thấy: ${emoObj.label} (${discIntensity}/5).\nĐiều khiến tôi suy nghĩ là: ${discCause || 'Chưa ghi rõ'}.\nĐiều tôi có thể làm là: ${discAction}.\nLời nhắn gửi bản thân: ${discSelfNote || 'Cố lên nhé!'}.`,
                    privateNote: 'Lưu từ Quy trình tự khám phá 3 bước',
                    createdAt: new Date().toISOString()
                  });
                  setDiscStep(1);
                }}
                className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-700"
              >
                Lưu kết quả vào Nhật ký
              </button>
              <button
                type="button"
                onClick={() => setDiscStep(1)}
                className="rounded-xl bg-white border border-purple-200 px-4 py-2 text-xs font-semibold text-purple-800"
              >
                Làm lại quy trình
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 12. PAGE 6: SUPPORT & PERSONAL TRUSTED CONTACTS (CAM PASTEL)
// ============================================================================
function SupportView({ contacts, setContacts, showToast }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [nickname, setNickname] = useState('');
  const [phone, setPhone] = useState('');
  const [relation, setRelation] = useState('Người thân');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const resetForm = () => {
    setEditingId(null);
    setNickname('');
    setPhone('');
    setRelation('Người thân');
    setNote('');
    setFormError('');
    setShowAddForm(false);
  };

  const handleSaveContact = (e) => {
    e.preventDefault();
    const cleanNick = nickname.trim();
    const cleanPhone = phone.trim().replace(/\s+/g, '');

    if (!cleanNick) {
      setFormError('Vui lòng nhập biệt danh người hỗ trợ.');
      return;
    }
    // Validate Vietnamese / standard phone digits (3 to 15 digits, optional +)
    if (!/^\+?\d{3,15}$/.test(cleanPhone)) {
      setFormError('Số điện thoại chưa đúng định dạng (chỉ gồm các chữ số, từ 3-15 số).');
      return;
    }

    if (editingId) {
      setContacts((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? { ...c, nickname: cleanNick, phone: cleanPhone, relation, note: note.trim() }
            : c
        )
      );
      showToast('Đã cập nhật thông tin liên hệ.');
    } else {
      setContacts((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          nickname: cleanNick,
          phone: cleanPhone,
          relation,
          note: note.trim()
        }
      ]);
      showToast(`Đã lưu "${cleanNick}" vào danh bạ hỗ trợ cá nhân.`);
    }
    resetForm();
  };

  const startEdit = (c) => {
    setEditingId(c.id);
    setNickname(c.nickname);
    setPhone(c.phone);
    setRelation(c.relation || 'Người thân');
    setNote(c.note || '');
    setFormError('');
    setShowAddForm(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-white p-6 border border-orange-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <MeoMayMascot mood="love" size={72} />
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800">Kết Nối Hỗ Trợ & Danh Bạ Tin Cậy</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Luôn có những thầy cô và người thân sẵn sàng lắng nghe bạn ngoài đời thực.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION A & B: SCHOOL & NATIONAL HOTLINE CONTACTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-3xl bg-white p-6 border border-orange-100 shadow-xs space-y-4">
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <PhoneCall className="h-5 w-5 text-orange-600" />
            A. Hỗ trợ tại trường & Khu nội trú
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {SCHOOL_CONTACTS.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-orange-200/80 bg-orange-50/50 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="inline-block rounded-lg bg-orange-100 px-2.5 py-0.5 text-[11px] font-bold text-orange-800">
                    {item.unit}
                  </span>
                  <h4 className="font-extrabold text-slate-900 text-base mt-1.5">{item.name}</h4>
                  <p className="text-xs text-slate-600 mt-0.5">{item.role}</p>
                  <p className="text-sm font-bold text-orange-700 mt-1">{item.phone}</p>
                </div>
                <a
                  href={`tel:${item.phone}`}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-orange-500 py-2.5 text-xs font-bold text-white hover:bg-orange-600 transition"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Gọi điện ({item.phone})
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* B. External Support (111) */}
        <div className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-rose-50 to-orange-50 p-6 border border-rose-200 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <span className="inline-block rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
              B. Hỗ trợ bên ngoài 24/7
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              Tổng đài Quốc gia Bảo vệ Trẻ em
            </h3>
            <p className="text-4xl font-black text-rose-600 tracking-wide">111</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Đường dây nóng miễn phí cước gọi trên toàn quốc, hoạt động 24/24 giờ để tiếp nhận, tư vấn và hỗ trợ bảo vệ trẻ em, học sinh.
            </p>
          </div>
          <a
            href="tel:111"
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-rose-600 py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-rose-700 transition"
          >
            <Phone className="h-4 w-4" />
            Gọi Tổng đài 111
          </a>
        </div>
      </div>

      {/* SECTION C: PERSONAL TRUSTED CONTACTS (USER-MANAGED) */}
      <div className="rounded-3xl bg-white p-6 border border-orange-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
              <Heart className="h-5 w-5 text-rose-500" />
              Danh Bạ Hỗ Trợ Cá Nhân Của Bạn
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Lưu cục bộ trên thiết bị này, không gửi lên máy chủ hay AI. Có thể mất nếu bạn xóa dữ liệu trình duyệt.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowAddForm(true);
            }}
            className="rounded-2xl bg-orange-600 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white hover:bg-orange-700 shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            THÊM NGƯỜI HỖ TRỢ
          </button>
        </div>

        {/* Add / Edit Form */}
        {showAddForm && (
          <form onSubmit={handleSaveContact} className="rounded-2xl bg-orange-50/70 p-5 border border-orange-200 space-y-4">
            <h4 className="font-bold text-slate-800">
              {editingId ? 'Chỉnh sửa người hỗ trợ' : 'Thêm người hỗ trợ đáng tin cậy'}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Biệt danh * (Ví dụ: Mẹ, Ba, Chị Hai, Bạn thân...)
                </label>
                <input
                  type="text"
                  required
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Nhập biệt danh dễ nhớ..."
                  className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ví dụ: 0912345678"
                  className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mối quan hệ</label>
                <select
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm"
                >
                  <option value="Người thân">Người thân</option>
                  <option value="Bạn bè">Bạn bè</option>
                  <option value="Giáo viên">Giáo viên</option>
                  <option value="Quản lý nội trú">Quản lý nội trú</option>
                  <option value="Khác">Khác</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ghi chú (tùy chọn)</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: Gọi buổi tối sau 19h..."
                  className="w-full rounded-xl border border-orange-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none"
                />
              </div>
            </div>

            {formError && <p className="text-xs font-semibold text-rose-600">{formError}</p>}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-xl bg-orange-600 px-5 py-2 text-xs font-bold text-white hover:bg-orange-700"
              >
                Lưu liên hệ
              </button>
            </div>
          </form>
        )}

        {/* Contacts List or Empty State with Mèo Mây */}
        {contacts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-orange-200 bg-orange-50/30 p-8 text-center space-y-2">
            <MeoMayMascot
              mood="love"
              size={92}
              quote="Hãy lưu những người mà bạn có thể tìm đến khi cần nhé!"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-orange-200 bg-orange-50/40 p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-9 w-9 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900">{c.nickname}</h4>
                        <span className="text-[11px] font-semibold text-orange-700">{c.relation}</span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(c)}
                        title="Chỉnh sửa"
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-orange-700"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(c.id)}
                        title="Xóa"
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm font-bold text-slate-800">{c.phone}</p>
                  {c.note && <p className="mt-1 text-xs text-slate-500 italic">{c.note}</p>}
                </div>

                {confirmDeleteId === c.id ? (
                  <div className="rounded-xl bg-rose-50 p-2.5 border border-rose-200 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-rose-800">Xóa liên hệ này?</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setContacts((prev) => prev.filter((item) => item.id !== c.id));
                          setConfirmDeleteId(null);
                          showToast('Đã xóa liên hệ khỏi danh bạ cá nhân.');
                        }}
                        className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        Xóa
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold border"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : (
                  <a
                    href={`tel:${c.phone}`}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Gọi {c.nickname}
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 13. PAGE 7: GROWTH JOURNEY, ENERGY STATION & 4 YOUTUBE VIDEOS (MINT & VÀNG NẮNG)
// ============================================================================
function EnergyAndJourneyView({ checkins, journals, relaxStats, setRelaxStats, showToast }) {
  // Interactive Lantern Release
  const [lanternWish, setLanternWish] = useState('');
  const [floatingLanterns, setFloatingLanterns] = useState([]);

  // Firefly Catching Canvas Mini-game
  const canvasRef = useRef(null);
  const firefliesRef = useRef([]);

  // Video loading/error tracking
  const [videoErrors, setVideoErrors] = useState({});
  const [videoLoaded, setVideoLoaded] = useState({});

  // Petting Mèo Mây state
  const [petCount, setPetCount] = useState(0);
  const petReplies = [
    'Meow~ Mèo Mây thấy ấm áp quá!',
    'Cảm ơn bạn đã vuốt ve mình nhé 💛',
    'Hôm nay bạn đã vất vả rồi, nghỉ một chút nha!',
    'Mèo Mây gửi bạn một cái ôm thật mềm như mây nè ☁️'
  ];

  // Initialize gentle firefly canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = 240;
    };
    resize();
    window.addEventListener('resize', resize);

    firefliesRef.current = Array.from({ length: 14 }, (_, idx) => ({
      id: idx,
      x: Math.random() * canvas.width,
      y: Math.random() * 240,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      r: 4 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Night meadow gradient
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      firefliesRef.current.forEach((f) => {
        f.x += f.vx;
        f.y += f.vy;
        f.phase += 0.05;
        if (f.x < 10 || f.x > canvas.width - 10) f.vx *= -1;
        if (f.y < 10 || f.y > canvas.height - 10) f.vy *= -1;

        const glow = 0.45 + 0.55 * Math.sin(f.phase);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(253, 224, 71, ${glow * 0.25})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 0.7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(254, 240, 138, ${glow})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    let hit = false;
    firefliesRef.current.forEach((f) => {
      const dist = Math.hypot(f.x - cx, f.y - cy);
      if (dist < 28) {
        hit = true;
        f.x = Math.random() * canvas.width;
        f.y = Math.random() * 240;
      }
    });

    if (hit) {
      setRelaxStats((s) => ({ ...s, firefliesCaught: (s.firefliesCaught || 0) + 1 }));
    }
  };

  const handleReleaseLantern = (e) => {
    e.preventDefault();
    const text = lanternWish.trim() || 'Bình an & nhẹ lòng';
    const newLantern = { id: Date.now(), text };
    setFloatingLanterns((prev) => [...prev.slice(-4), newLantern]);
    setLanternWish('');
    setRelaxStats((s) => ({ ...s, lanternsReleased: (s.lanternsReleased || 0) + 1 }));
    showToast('Chiếc đèn lồng mang điều ước của bạn đã bay lên bầu trời đêm ✨');
  };

  const uniqueCheckinDays = new Set(checkins.map((c) => c.createdAt.slice(0, 10))).size;

  return (
    <div className="space-y-6">
      {/* A. GROWTH JOURNEY (NO PRESSURE) */}
      <div className="rounded-3xl bg-gradient-to-r from-teal-50 via-emerald-50 to-amber-50 p-6 border border-teal-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 flex items-center gap-2">
              <Award className="h-6 w-6 text-teal-600" />
              Hành Trình Chăm Sóc Bản Thân
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Mỗi bước nhỏ đều đáng trân trọng. Không sao cả nếu có ngày bạn nghỉ ngơi và chưa ghi chép.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-2xl bg-white/90 p-4 border border-teal-100">
            <p className="text-xs text-slate-500 font-semibold">Ngày đã check-in</p>
            <p className="text-2xl font-extrabold text-teal-700 mt-1">{uniqueCheckinDays} ngày</p>
          </div>
          <div className="rounded-2xl bg-white/90 p-4 border border-amber-100">
            <p className="text-xs text-slate-500 font-semibold">Trang nhật ký đã viết</p>
            <p className="text-2xl font-extrabold text-amber-600 mt-1">{journals.length} trang</p>
          </div>
          <div className="rounded-2xl bg-white/90 p-4 border border-purple-100">
            <p className="text-xs text-slate-500 font-semibold">Vòng thở & thư giãn</p>
            <p className="text-2xl font-extrabold text-purple-600 mt-1">
              {(relaxStats.breathingCount || 0) + (relaxStats.groundingCount || 0)} lần
            </p>
          </div>
          <div className="rounded-2xl bg-white/90 p-4 border border-rose-100">
            <p className="text-xs text-slate-500 font-semibold">Đèn lồng & đom đóm</p>
            <p className="text-2xl font-extrabold text-rose-600 mt-1">
              {(relaxStats.lanternsReleased || 0) + (relaxStats.firefliesCaught || 0)}
            </p>
          </div>
        </div>
      </div>

      {/* B. ENERGY STATION MINI-ACTIVITIES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Firefly Meadow */}
        <div className="rounded-3xl bg-white p-5 border border-amber-200 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800">✨ Đồng cỏ đom đóm</h3>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              Đã chạm: {relaxStats.firefliesCaught || 0}
            </span>
          </div>
          <p className="text-xs text-slate-500">Chạm nhẹ vào những đốm sáng đom đóm để thư giãn mắt và tâm trí.</p>
          <div className="rounded-2xl overflow-hidden border border-slate-200">
            <canvas ref={canvasRef} onClick={handleCanvasClick} className="w-full block cursor-pointer" />
          </div>
        </div>

        {/* 2. Sky Lantern Release */}
        <div className="rounded-3xl bg-white p-5 border border-amber-200 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800">🏮 Thả đèn lồng ước nguyện</h3>
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-800">
              Đã thả: {relaxStats.lanternsReleased || 0}
            </span>
          </div>
          <div className="relative h-44 rounded-2xl bg-gradient-to-b from-indigo-950 via-slate-900 to-amber-950/80 p-4 overflow-hidden flex flex-col justify-end">
            <div className="space-y-1.5 overflow-y-auto">
              {floatingLanterns.length === 0 ? (
                <p className="text-xs text-amber-100/70 text-center my-auto">
                  Gửi gắm một điều ước hoặc nỗi lo lên bầu trời đêm...
                </p>
              ) : (
                floatingLanterns.map((l) => (
                  <div
                    key={l.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-3 py-1 text-xs text-amber-200 mr-1.5"
                  >
                    <span>🏮</span>
                    <span>{l.text}</span>
                  </div>
                ))
              )}
            </div>
          </div>
          <form onSubmit={handleReleaseLantern} className="flex gap-2">
            <input
              type="text"
              maxLength={40}
              value={lanternWish}
              onChange={(e) => setLanternWish(e.target.value)}
              placeholder="Viết điều bạn muốn gửi đi..."
              className="flex-1 rounded-xl border border-amber-200 px-3 py-2 text-xs focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-600"
            >
              Thả đèn
            </button>
          </form>
        </div>

        {/* 3. Petting Mèo Mây */}
        <div className="rounded-3xl bg-white p-5 border border-teal-200 shadow-xs flex flex-col items-center justify-between text-center space-y-3">
          <h3 className="font-bold text-slate-800 self-start">☁️ Góc chơi cùng Mèo Mây</h3>
          <MeoMayMascot
            mood="cheer"
            size={104}
            quote={petReplies[petCount % petReplies.length]}
            onClick={() => setPetCount((c) => c + 1)}
          />
          <button
            type="button"
            onClick={() => setPetCount((c) => c + 1)}
            className="w-full rounded-xl bg-teal-600 py-2.5 text-xs font-bold text-white hover:bg-teal-700 transition"
          >
            Vuốt ve Mèo Mây ({petCount})
          </button>
        </div>
      </div>

      {/* D. KHO VIDEO THƯ GIÃN VÀ TIẾP SỨC TINH THẦN (4 REAL YOUTUBE URLS) */}
      <div className="rounded-3xl bg-white p-6 border border-teal-200 shadow-xs space-y-4">
        <div>
          <span className="inline-block rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800 mb-1">
            Phần D
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-800">
            Kho Video Thư Giãn Và Tiếp Sức Tinh Thần
          </h3>
          <p className="text-xs sm:text-sm text-slate-500">
            Nhấn phát trực tiếp hoặc mở trên YouTube nếu trình duyệt hạn chế nhúng video. Không tự động phát.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {WELLNESS_VIDEOS.map((vid) => {
            const hasError = videoErrors[vid.id];
            const isLoaded = videoLoaded[vid.id];

            return (
              <div
                key={vid.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden flex flex-col justify-between"
              >
                <div className="relative aspect-video w-full bg-slate-900">
                  {!isLoaded && !hasError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-xs gap-2 pointer-events-none">
                      <img
                        src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`}
                        alt={vid.label}
                        className="absolute inset-0 h-full w-full object-cover opacity-50"
                      />
                      <span className="relative z-10 rounded-full bg-black/60 px-3 py-1">
                        Đang tải trình phát YouTube...
                      </span>
                    </div>
                  )}

                  {hasError ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-white bg-slate-800 space-y-2">
                      <p className="text-xs">Không thể tải khung nhúng video trực tiếp.</p>
                      <button
                        type="button"
                        onClick={() => setVideoErrors((prev) => ({ ...prev, [vid.id]: false }))}
                        className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/30"
                      >
                        Thử lại
                      </button>
                    </div>
                  ) : (
                    <iframe
                      className="h-full w-full"
                      src={`https://www.youtube.com/embed/${vid.youtubeId}?rel=0`}
                      title={vid.label}
                      loading="lazy"
                      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      onLoad={() => setVideoLoaded((prev) => ({ ...prev, [vid.id]: true }))}
                      onError={() => setVideoErrors((prev) => ({ ...prev, [vid.id]: true }))}
                    />
                  )}
                </div>

                <div className="p-3.5 flex items-center justify-between gap-2 bg-white">
                  <span className="text-xs sm:text-sm font-bold text-slate-800">{vid.label}</span>
                  <a
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition shrink-0"
                  >
                    <span>Mở trên YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 14. PAGE 8: SETTINGS, SECURITY & PRIVACY (XANH XÁM NHẠT)
// ============================================================================
function SettingsView({
  profile,
  setProfile,
  chatSaveEnabled,
  setChatSaveEnabled,
  setChatHistory,
  journals,
  setJournals,
  checkins,
  setCheckins,
  contacts,
  setContacts,
  setIsLocked,
  showToast
}) {
  const [nick, setNick] = useState(profile.nickname);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [grade, setGrade] = useState(profile.grade || '');
  const [autoLockMinutes, setAutoLockMinutes] = useState(profile.autoLockMinutes || 0);

  // Security Update State
  const [secretType, setSecretType] = useState(profile.secretType || 'none');
  const [newSecret, setNewSecret] = useState('');
  const [confirmSecret, setConfirmSecret] = useState('');

  // Confirm Wipe All Data
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfile((prev) => ({
      ...prev,
      nickname: nick.trim() || prev.nickname,
      avatar,
      grade: grade.trim(),
      autoLockMinutes: Number(autoLockMinutes)
    }));
    showToast('Đã cập nhật hồ sơ cá nhân.');
  };

  const handleUpdateSecurity = async (e) => {
    e.preventDefault();
    if (secretType === 'none') {
      setProfile((prev) => ({ ...prev, secretType: 'none', secretHash: '' }));
      setNewSecret('');
      setConfirmSecret('');
      showToast('Đã tắt khóa bảo vệ ứng dụng.');
      return;
    }
    if (secretType === 'pin' && !/^\d{6}$/.test(newSecret)) {
      showToast('Mã PIN phải gồm đúng 6 chữ số.', 'error');
      return;
    }
    if (newSecret.length < 4) {
      showToast('Mật khẩu cần ít nhất 4 ký tự.', 'error');
      return;
    }
    if (newSecret !== confirmSecret) {
      showToast('Xác nhận mật khẩu / mã PIN chưa khớp.', 'error');
      return;
    }

    const hashed = await hashSecret(newSecret);
    setProfile((prev) => ({
      ...prev,
      secretType,
      secretHash: hashed
    }));
    setNewSecret('');
    setConfirmSecret('');
    showToast('Đã cập nhật khóa bảo mật (băm SHA-256 cục bộ).');
  };

  const handleExportAllData = () => {
    const bundle = {
      exportedAt: new Date().toISOString(),
      profile: { nickname: profile.nickname, avatar: profile.avatar, grade: profile.grade },
      journals,
      checkins,
      contacts
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tram-dung-cam-xuc-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất toàn bộ dữ liệu cá nhân (không bao gồm mật khẩu).');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-xs">
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800">Cài Đặt, Bảo Mật & Quyền Riêng Tư</h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Quản lý hồ sơ ẩn danh, khóa ứng dụng và toàn quyền kiểm soát dữ liệu trên thiết bị của bạn.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* A. Profile Settings */}
        <form onSubmit={handleSaveProfile} className="rounded-3xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-lg font-bold text-slate-800">A. Quản lý hồ sơ</h3>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Biệt danh</label>
            <input
              type="text"
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Hình đại diện</label>
            <div className="flex flex-wrap gap-2">
              {AVATARS.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => setAvatar(av)}
                  className={`h-10 w-10 rounded-xl text-lg border ${
                    avatar === av ? 'border-slate-800 bg-slate-100' : 'border-slate-200'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Thông tin lớp / nội trú</label>
            <input
              type="text"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              Tự động khóa khi không hoạt động (nếu đã đặt khóa)
            </label>
            <select
              value={autoLockMinutes}
              onChange={(e) => setAutoLockMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            >
              <option value={0}>Không tự động khóa</option>
              <option value={3}>Sau 3 phút</option>
              <option value={5}>Sau 5 phút</option>
              <option value={15}>Sau 15 phút</option>
            </select>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-slate-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-900"
          >
            Lưu thay đổi hồ sơ
          </button>
        </form>

        {/* B & C & D. Security & Lock */}
        <form onSubmit={handleUpdateSecurity} className="rounded-3xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">B. Mật khẩu & Mã PIN 6 số</h3>
            {profile.secretHash && (
              <button
                type="button"
                onClick={() => setIsLocked(true)}
                className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 flex items-center gap-1"
              >
                <Lock className="h-3.5 w-3.5" />
                Khóa ngay
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'none', label: 'Tắt khóa' },
              { id: 'pin', label: 'Mã PIN 6 số' },
              { id: 'password', label: 'Mật khẩu' }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSecretType(opt.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold border ${
                  secretType === opt.id ? 'bg-slate-800 text-white border-slate-800' : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {secretType !== 'none' && (
            <div className="space-y-3">
              <input
                type="password"
                maxLength={secretType === 'pin' ? 6 : 32}
                value={newSecret}
                onChange={(e) => setNewSecret(e.target.value)}
                placeholder={secretType === 'pin' ? 'Nhập mã PIN 6 chữ số mới...' : 'Nhập mật khẩu mới...'}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <input
                type="password"
                maxLength={secretType === 'pin' ? 6 : 32}
                value={confirmSecret}
                onChange={(e) => setConfirmSecret(e.target.value)}
                placeholder="Nhập lại để xác nhận..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-200 text-xs text-slate-600 leading-relaxed">
            <strong>Minh bạch bảo mật:</strong> Mật khẩu/PIN của bạn được băm bằng thuật toán SHA-256 trước khi lưu và tuyệt đối không gửi cho AI. Vì ứng dụng chạy trực tiếp trên trình duyệt (LocalStorage), khóa giao diện giúp bảo vệ quyền riêng tư khi người khác cầm máy, nhưng không mã hóa toàn bộ ổ cứng thiết bị.
          </div>

          <button
            type="submit"
            className="rounded-xl bg-slate-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-900"
          >
            Cập nhật bảo mật
          </button>
        </form>
      </div>

      {/* E. Privacy & Data Management */}
      <div className="rounded-3xl bg-white p-6 border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-lg font-bold text-slate-800">C. Quyền riêng tư & Dữ liệu lưu trữ</h3>

        <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 border border-slate-200">
          <div>
            <p className="text-sm font-bold text-slate-800">Lưu lịch sử trò chuyện AI trên trình duyệt</p>
            <p className="text-xs text-slate-500">
              Dữ liệu chỉ nằm trong bộ nhớ cục bộ của thiết bị này, không tự động tải lên máy chủ.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setChatSaveEnabled(!chatSaveEnabled)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              chatSaveEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
            }`}
          >
            {chatSaveEnabled ? 'Đang bật' : 'Đang tắt'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-2xl bg-slate-50 p-3 border border-slate-200">
            <p className="text-xs text-slate-500">Nhật ký</p>
            <p className="text-lg font-extrabold text-slate-800">{journals.length}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3 border border-slate-200">
            <p className="text-xs text-slate-500">Check-in</p>
            <p className="text-lg font-extrabold text-slate-800">{checkins.length}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3 border border-slate-200">
            <p className="text-xs text-slate-500">Danh bạ cá nhân</p>
            <p className="text-lg font-extrabold text-slate-800">{contacts.length}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-3 border border-slate-200">
            <p className="text-xs text-slate-500">Lưu trữ</p>
            <p className="text-sm font-bold text-emerald-700 mt-1">LocalStorage</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={handleExportAllData}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <Download className="h-4 w-4" />
            Xuất toàn bộ dữ liệu (JSON)
          </button>

          <button
            type="button"
            onClick={() => {
              setChatHistory([]);
              showToast('Đã xóa lịch sử trò chuyện.');
            }}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Xóa lịch sử trò chuyện
          </button>

          {!confirmResetAll ? (
            <button
              type="button"
              onClick={() => setConfirmResetAll(true)}
              className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              Xóa toàn bộ dữ liệu cá nhân
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-xl bg-rose-100 px-3 py-2">
              <span className="text-xs font-bold text-rose-900">Xóa sạch mọi dữ liệu & đăng xuất?</span>
              <button
                type="button"
                onClick={() => {
                  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
                  setJournals([]);
                  setCheckins([]);
                  setContacts([]);
                  setChatHistory([]);
                  setProfile(null);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white"
              >
                Xác nhận xóa
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetAll(false)}
                className="rounded-lg bg-white px-3 py-1 text-xs font-semibold"
              >
                Hủy
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}