import React, { useState, useEffect, useRef } from 'react';
import { 
  Phone, 
  Heart, 
  Activity, 
  AlertCircle, 
  Volume2, 
  VolumeX,
  MapPin, 
  Clock, 
  User, 
  Menu, 
  X, 
  Ambulance, 
  ChevronRight, 
  ChevronLeft, 
  Play, 
  Pause, 
  Stethoscope,
  Info,
  Thermometer,
  Zap,
  Skull,
  Baby,
  Brain,
  Flame,
  Droplets,
  Car,
  AlertTriangle,
  Syringe,
  Sun,
  StopCircle,
  Loader2,
  Pill,
  GlassWater,
  BedDouble,
  ShieldAlert,
  HandMetal,
  ArrowDown,
  CheckCircle2,
  AlertOctagon,
  Circle,
  Timer,
  RotateCcw,
  Check,
  CalendarDays,
  Stethoscope as StethoscopeIcon,
  FileText,
  Eye,
  Cross,
  HelpCircle,
  Mic,
  MicOff,
  PhoneOff,
  Video,
  Waves,
  BarChart3,
  Share2
} from 'lucide-react';

// --- Shared Data & Constants ---

const EMERGENCY_NUMBER = "0934703789"; 
const LOGO_URL = "image_51aa94.png"; 
const SPLASH_BG = "image_50417f.png";

// --- GOOGLE SHEETS CONFIGURATION ---
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz_6r7cCUT6ptO316eBWR-SYtm6iY6E2pKDCyOO8yvymfiBFucL1rAxV4k4d6fQPis/exec"; 

// --- GEMINI TTS CONFIGURATION ---
const GEMINI_API_KEY = "AIzaSyAlBbF56NUvus0dEomcPNgICh4L4p00-Xo"; 

// Helper: Write String to DataView
const writeString = (view, offset, string) => {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
};

// Helper: Convert Base64 to ArrayBuffer
const base64ToArrayBuffer = (base64) => {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
};

// Helper: Convert PCM16 to WAV Blob URL
const pcmToWav = (pcmData, sampleRate = 24000) => {
  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const dataLen = pcmData.length;
  
  // RIFF identifier
  writeString(view, 0, 'RIFF');
  // file length
  view.setUint32(4, 36 + dataLen, true);
  // RIFF type
  writeString(view, 8, 'WAVE');
  // format chunk identifier
  writeString(view, 12, 'fmt ');
  // format chunk length
  view.setUint32(16, 16, true);
  // sample format (raw)
  view.setUint16(20, 1, true);
  // channel count (mono)
  view.setUint16(22, 1, true);
  // sample rate
  view.setUint32(24, sampleRate, true);
  // byte rate (sampleRate * blockAlign)
  view.setUint32(28, sampleRate * 2, true);
  // block align (channel count * bytes per sample)
  view.setUint16(32, 2, true);
  // bits per sample
  view.setUint16(34, 16, true);
  // data chunk identifier
  writeString(view, 36, 'data');
  // data chunk length
  view.setUint32(40, dataLen, true);

  // Create Blob from header and PCM data
  const blob = new Blob([header, pcmData], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
};
// ------------------------------

// Update Levels: Removed Level 5 (White)
const SEVERITY_LEVELS = [
  {
    id: 'red',
    color: 'red',
    icon: '🚨',
    badge: 'ระดับ 1: วิกฤต (สีแดง)',
    subtext: 'Resuscitation - ตรวจทันที',
    action: 'โทร 1669 ทันที / กู้ชีพ',
    bgClass: 'bg-red-50 border-red-200',
    textClass: 'text-red-700',
    accentColor: 'bg-red-600',
    borderColor: 'border-red-600',
    headerText: 'text-white',
    bulletIcon: AlertOctagon,
    examples: [
        'หัวใจหยุดเต้น / ไม่หายใจ',
        'สำลักอาหาร / ทางเดินหายใจอุดกั้น',
        'หมดสติ ปลุกไม่ตื่น',
        'จมน้ำ / อุบัติเหตุรุนแรง',
        'ชักเกร็ง / ช็อค'
    ]
  },
  {
    id: 'pink',
    color: 'pink',
    icon: '🚑',
    badge: 'ระดับ 2: ฉุกเฉินหนัก (สีชมพู)',
    subtext: 'Emergency - รอไม่เกิน 10 นาที',
    action: 'รีบพบแพทย์ทันที',
    bgClass: 'bg-pink-50 border-pink-200',
    textClass: 'text-pink-700',
    accentColor: 'bg-pink-500',
    borderColor: 'border-pink-500',
    headerText: 'text-white',
    bulletIcon: Heart, 
    examples: [
        'เจ็บแน่นหน้าอกรุนแรง',
        'แขนขาอ่อนแรง / ปากเบี้ยว',
        'เบาหวานฉุกเฉิน / วูบ',
        'กินยาเกินขนาด / สารพิษ',
        'สับสน / ซึมลง'
    ]
  },
  {
    id: 'yellow',
    color: 'yellow',
    icon: '⚠️',
    badge: 'ระดับ 3: เร่งด่วน (สีเหลือง)',
    subtext: 'Urgency - รอได้ 30-60 นาที',
    action: 'พบแพทย์โดยเร็ว',
    bgClass: 'bg-yellow-50 border-yellow-200',
    textClass: 'text-yellow-800',
    accentColor: 'bg-yellow-400',
    borderColor: 'border-yellow-400',
    headerText: 'text-yellow-900',
    bulletIcon: AlertTriangle,
    examples: [
        'ปวดท้องรุนแรง (ไส้ติ่ง)',
        'กระดูกหัก / ข้อหลุด',
        'แผลฉีกขาดขนาดใหญ่',
        'ถูกทำร้ายร่างกาย',
        'ไฟไหม้ / น้ำร้อนลวก'
    ]
  },
  {
    id: 'green',
    color: 'green',
    icon: '🩺',
    badge: 'ระดับ 4: ไม่รุนแรง (สีเขียว)',
    subtext: 'Semi-Urgency - รอได้',
    action: 'ประเมินอาการ / รอตรวจ',
    bgClass: 'bg-green-50 border-green-200',
    textClass: 'text-green-700',
    accentColor: 'bg-green-600',
    borderColor: 'border-green-600',
    headerText: 'text-white',
    bulletIcon: CheckCircle2,
    examples: [
        'ไข้หวัด / เจ็บคอ',
        'ท้องเสีย / อาเจียน',
        'แผลถลอก / แผลเล็กน้อย',
        'ผื่นคัน / แพ้เล็กน้อย',
        'ปวดศีรษะทั่วไป'
    ]
  }
];

// --- Custom Icons ---

const CPRIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none">
    <path d="M50 90 C50 90 10 65 10 35 C10 15 25 5 40 5 C48 5 50 10 50 10 C50 10 52 5 60 5 C75 5 90 15 90 35 C90 65 50 90 50 90 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="3"/>
    <g transform="translate(25, 25)">
       <path d="M10 20 Q5 20 5 30 L10 50 L40 50 L45 30 Q45 20 40 20 Z" fill="#fca5a5" stroke="#b91c1c" strokeWidth="2" />
       <path d="M15 15 Q10 15 10 25 L15 45 L35 45 L40 25 Q40 15 35 15 Z" fill="#fecaca" stroke="#b91c1c" strokeWidth="2" />
       <line x1="20" y1="15" x2="20" y2="35" stroke="#ef4444" strokeWidth="2" />
       <line x1="30" y1="15" x2="30" y2="35" stroke="#ef4444" strokeWidth="2" />
    </g>
    <path d="M50 15 V 20" stroke="white" strokeWidth="3" strokeLinecap="round" />
    <path d="M30 10 L35 15" stroke="white" strokeWidth="3" strokeLinecap="round" />
    <path d="M70 10 L65 15" stroke="white" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const CBD_CRITERIA = {
  // --- LEVEL 1: RED (Resuscitation) ---
  cardiac_arrest: { 
    id: '6', name: 'หัวใจหยุดเต้น / ไม่หายใจ', category: 'medical', icon: CPRIcon, image: '21.png', color: 'red', severity: 'วิกฤต', 
    script: 'แจ้งว่า: "ผู้ป่วยหมดสติ ปลุกไม่ตื่น ไม่หายใจ ต้องการทีมแพทย์กู้ชีพด่วน"',
    advice: 'ปั๊มหัวใจทันที! วางส้นมือตรงกึ่งกลางหน้าอก กดให้ลึก (ประมาณ 2 นิ้ว) กดให้เร็ว (100-120 ครั้งต่อนาที) ทำต่อเนื่องห้ามหยุดจนกว่ารถพยาบาลจะมา',
    video: '1206.mp4'
  },
  choking: { 
    id: '8', name: 'สำลักอุดกั้นทางเดินหายใจ', category: 'medical', icon: Activity, image: '7.png', color: 'red', severity: 'วิกฤต',
    script: 'แจ้งว่า: "ผู้ป่วยสำลักอาหาร/สิ่งแปลกปลอม หายใจไม่ออก หน้าเขียว พูดไม่ได้"',
    advice: 'ยืนด้านหลังผู้ป่วย โอบเอวแล้วกำมือวางเหนือสะดือใต้ลิ้นปี่ ออกแรงกระทุ้งเฉียงขึ้นแรงๆ จนกว่าสิ่งของจะหลุด ถ้าหมดสติให้เริ่มปั๊มหัวใจ',
    video: '1206 (1)(2).mp4'
  },
  unconscious: { 
    id: '19', name: 'ไม่รู้สึกตัว / หมดสติ', category: 'medical', icon: AlertCircle, image: '19.png', color: 'red', severity: 'วิกฤต',
    script: 'แจ้งว่า: "ผู้ป่วยหมดสติ ปลุกตื่นยาก แต่ยังหายใจอยู่/ไม่หายใจ"',
    advice: 'จับนอนตะแคงตัวทันทีเพื่อเปิดทางเดินหายใจ (ป้องกันลิ้นอุดคอ) คอยดูหน้าอกว่ายังขยับหายใจอยู่ไหม ถ้าหยุดหายใจให้เริ่มปั๊มหัวใจทันที',
    video: '1206.mp4'
  },
  drowning: { 
    id: 'red_3', name: 'จมน้ำ', category: 'medical', icon: Waves, image: '23.png', color: 'red', severity: 'วิกฤต',
    script: 'แจ้งว่า: "ผู้ป่วยจมน้ำ หมดสติ/หายใจรวยริน"',
    advice: 'นำขึ้นจากน้ำ วางบนพื้นราบแข็ง ถ้าไม่หายใจให้เริ่ม CPR ทันที ห้ามจับอุ้มพาดบ่าเพื่อเอาน้ำออกเด็ดขาด (เสียเวลา)',
    video: '1206.mp4'
  },
  car_accident: { 
    id: 'red_4', name: 'อุบัติเหตุรถยนต์รุนแรง', category: 'trauma', icon: Car, image: '19.png', color: 'red', severity: 'วิกฤต',
    script: 'แจ้งว่า: "อุบัติเหตุรถยนต์รุนแรง มีผู้บาดเจ็บติดภายใน/หมดสติ"',
    advice: 'เปิดไฟฉุกเฉินกั้นที่เกิดเหตุ ห้ามเคลื่อนย้ายผู้ป่วยหากไม่จำเป็น (ระวังกระดูกคอ) หากผู้ป่วยหยุดหายใจต้องรีบนำออกมา CPR ทันที'
  },
  seizure: { 
    id: '16', name: 'ชักเกร็งต่อเนื่อง', category: 'medical', icon: Activity, image: '13.png', color: 'red', severity: 'วิกฤต',
    script: 'แจ้งว่า: "ผู้ป่วยมีอาการชักเกร็งกระตุก หมดสติ"',
    advice: 'จับนอนตะแคงทันทีเพื่อกันสำลัก ห้ามงัดปากหรือเอาอะไรยัดปากเด็ดขาด! (ฟันอาจหักลงคอได้) หาหมอนรองหัวกันกระแทก จับเวลาที่ชัก'
  },
  shock: { 
    id: '4', name: 'ภาวะช็อค / แพ้รุนแรง', category: 'medical', icon: Droplets, image: '4.png', color: 'red', severity: 'วิกฤต',
    script: 'แจ้งว่า: "ผู้ป่วยตัวเย็นซีด เหงื่อแตก ชีพจรเบาเร็ว หรือมีอาการแพ้รุนแรงหายใจไม่ออก"',
    advice: 'ให้นอนราบ ยกปลายเท้าสูงเพื่อให้เลือดเลี้ยงสมอง หากมีอาการแพ้รุนแรง (หน้าบวม หายใจไม่ออก) ให้รีบนำส่ง รพ. หรือโทร 1669 ทันที'
  },

  // --- LEVEL 2: PINK (Emergency) ---
  labor: { 
    id: 'pink_5', name: 'เจ็บครรภ์คลอด / น้ำเดิน', category: 'medical', icon: Baby, image: '17.png', color: 'pink', severity: 'ฉุกเฉินหนัก',
    script: 'แจ้งว่า: "หญิงตั้งครรภ์เจ็บท้องถี่ (ทุก 2-3 นาที) น้ำเดิน หรือมีศีรษะเด็กโผล่"',
    advice: 'ให้นอนราบ ตะแคงซ้ายเล็กน้อย หายใจยาวๆ ห้ามเบ่งถ้าแพทย์ยังไม่มา หากศีรษะเด็กโผล่แล้วให้ประคองหัวเด็กไว้ ห้ามดึง'
  },
  pediatric: { 
    id: 'pink_6', name: 'เด็กป่วยฉุกเฉิน / ชัก', category: 'medical', icon: Baby, image: '15.png', color: 'pink', severity: 'ฉุกเฉินหนัก',
    script: 'แจ้งว่า: "เด็กเล็กมีไข้สูงชัก / หายใจหอบเหนื่อย / ซึมลง"',
    advice: 'หากมีไข้ให้เช็ดตัวด้วยน้ำธรรมดา หากชักให้จับนอนตะแคง ห้ามเอาอะไรยัดปาก รีบนำส่งโรงพยาบาล'
  },
  chest_pain: { 
    id: '7', name: 'เจ็บหน้าอกเฉียบพลัน', category: 'medical', icon: Heart, image: '6.png', color: 'pink', severity: 'ฉุกเฉินหนัก',
    script: 'แจ้งว่า: "ผู้ป่วยเจ็บแน่นหน้าอกร้าวไปกราม/แขนซ้าย เหงื่อแตก ตัวเย็น"',
    advice: 'ให้นั่งพักทันที ห้ามเดิน ห้ามออกแรงเด็ดขาด! คลายเสื้อผ้าให้สบาย อยู่ในที่อากาศถ่ายเท ถ้ามียาอมใต้ลิ้นโรคหัวใจให้ใช้ทันที'
  },
  stroke: { 
    id: '18', name: 'อ่อนแรงครึ่งซีก / ปากเบี้ยว', category: 'medical', icon: Brain, image: '16.png', color: 'pink', severity: 'ฉุกเฉินหนัก',
    script: 'แจ้งว่า: "ผู้ป่วยปากเบี้ยว พูดไม่ชัด แขนขาอ่อนแรงครึ่งซีก"',
    advice: 'ให้นอนราบ หนุนหัวให้สูงเล็กน้อย ห้ามป้อนน้ำ ยา หรืออาหารเด็ดขาด (เสี่ยงสำลักลงปอด) รีบนำส่งโรงพยาบาลทันที'
  },
  diabetes: { 
    id: 'pink_3', name: 'เบาหวานฉุกเฉิน / วูบ', category: 'medical', icon: Activity, image: '11.png', color: 'pink', severity: 'ฉุกเฉินหนัก',
    script: 'แจ้งว่า: "ผู้ป่วยโรคเบาหวาน มีอาการวูบ ใจสั่น เหงื่อแตก หรือซึมลง"',
    advice: 'หากตื่นดี: ให้ดื่มน้ำหวาน/อมลูกอมทันที\nหากซึม/ไม่รู้สึกตัว: ห้ามกรอกน้ำหรือยา รีบนำส่ง รพ. ทันที'
  },
  overdose: { 
    id: 'pink_4', name: 'กินยาเกินขนาด', category: 'medical', icon: Pill, image: '12.png', color: 'pink', severity: 'ฉุกเฉินหนัก',
    script: 'แจ้งว่า: "ผู้ป่วยกินยาเกินขนาด (ระบุชนิด/จำนวน) เริ่มมีอาการซึม/คลื่นไส้"',
    advice: 'นำกระปุกยา/แผงยาไปด้วย ห้ามล้วงคอ (เสี่ยงสำลัก) ดูแลการหายใจใกล้ชิด'
  },
  confusion: { 
    id: 'pink_1', name: 'สับสน / ซึมลงกว่าปกติ', category: 'medical', icon: HelpCircle, image: '10.png', color: 'pink', severity: 'ฉุกเฉินหนัก',
    script: 'แจ้งว่า: "ผู้ป่วยมีอาการสับสน พูดคุยไม่รู้เรื่อง หรือซึมลงเรียกไม่ค่อยรู้สึกตัว"',
    advice: 'เฝ้าระวังการพลัดตกหกล้ม ดูแลทางเดินหายใจ หากซึมมากจับนอนตะแคง นำส่งโรงพยาบาลทันที'
  },
  poison: { 
    id: 'pink_2', name: 'กินสารพิษ / งูพิษกัด', category: 'medical', icon: Skull, image: '8.png', color: 'pink', severity: 'ฉุกเฉินหนัก',
    script: 'แจ้งว่า: "ผู้ป่วยได้รับสารพิษ/ถูกงูกัด (ระบุชนิดถ้าทราบ)"',
    advice: 'หากกินสารพิษ: ห้ามล้วงคอให้อาเจียน (ยกเว้นแพทย์สั่ง) นำส่งพร้อมบรรจุภัณฑ์\nหากงูกัด: ล้างแผล ดามอวัยวะให้อยู่นิ่งที่สุด ห้ามดูดพิษ ห้ามขันชะเนาะ'
  },

  // --- LEVEL 3: YELLOW (Urgency) ---
  assault: { 
    id: 'yellow_5', name: 'ถูกทำร้ายร่างกาย', category: 'trauma', icon: AlertTriangle, image: '18.png', color: 'yellow', severity: 'เร่งด่วน',
    script: 'แจ้งว่า: "ผู้ป่วยถูกทำร้ายร่างกาย มีบาดแผล/ฟกช้ำ (ระบุตำแหน่ง)"',
    advice: 'ห้ามเลือดหากมีแผลเปิด ประคบเย็นบริเวณที่ฟกช้ำ สังเกตอาการปวดศีรษะหรืออาเจียน (อาจมีเลือดออกในสมอง)'
  },
  burn: { 
    id: 'yellow_6', name: 'ไฟไหม้ / น้ำร้อนลวก', category: 'trauma', icon: Flame, image: '22.png', color: 'yellow', severity: 'เร่งด่วน',
    script: 'แจ้งว่า: "ผู้ป่วยถูกไฟไหม้/น้ำร้อนลวก ผิวหนังพุพอง ปวดแสบปวดร้อน"',
    advice: 'ล้างด้วยน้ำสะอาดอุณหภูมิปกติ (ห้ามใช้น้ำแข็ง) 15-20 นาที ห้ามเจาะตุ่มพอง ห้ามทายาสีฟัน ใช้ผ้าสะอาดปิดแผล'
  },
  fall_injury: { 
    id: 'yellow_3', name: 'พลัดตกหกล้ม / กระดูกหัก', category: 'trauma', icon: Activity, image: '20.png', color: 'yellow', severity: 'เร่งด่วน',
    script: 'แจ้งว่า: "พลัดตกจากที่สูง/หกล้ม แขนขาบวมผิดรูป ขยับไม่ได้"',
    advice: 'ประคบเย็นลดบวม ห้ามดัดกระดูกเอง หาไม้ดามประคองไว้ให้อยู่นิ่งที่สุดก่อนเคลื่อนย้าย'
  },
  appendicitis: { 
    id: 'yellow_1', name: 'ปวดท้องรุนแรง (สงสัยไส้ติ่ง)', category: 'medical', icon: AlertTriangle, image: '1.png', color: 'yellow', severity: 'เร่งด่วน',
    script: 'แจ้งว่า: "ปวดท้องรุนแรง โดยเฉพาะด้านขวาล่าง มีไข้/อาเจียน"',
    advice: 'งดน้ำและอาหารทุกชนิดทันที (เผื่อผ่าตัด) ห้ามกินยาแก้ปวด นอนพักท่าที่สบายที่สุด รีบไปโรงพยาบาล'
  },
  large_wound: { 
    id: 'yellow_2', name: 'แผลฉีกขาดขนาดใหญ่ / เลือดออก', category: 'trauma', icon: Droplets, image: '2.png', color: 'yellow', severity: 'เร่งด่วน',
    script: 'แจ้งว่า: "มีแผลเปิดขนาดใหญ่ เลือดไหลไม่หยุด"',
    advice: 'ใช้ผ้าสะอาดกดแผลให้แน่นเพื่อนห้ามเลือด หากเลือดชุ่มให้ทบผ้าเพิ่ม (ห้ามดึงผ้าเดิมออก) ยกอวัยวะให้สูง'
  },
  eye_injury: { 
    id: 'yellow_4', name: 'แผลที่กระจกตา / ตาอักเสบรุนแรง', category: 'medical', icon: Eye, color: 'yellow', severity: 'เร่งด่วน',
    script: 'แจ้งว่า: "ปวดตา เคืองตา ตามัว หรือมีสารเคมีเข้าตา"',
    advice: 'หากสารเคมีเข้าตาให้ล้างด้วยน้ำสะอาดต่อเนื่อง 15 นาที\nหากมีสิ่งแปลกปลอม ห้ามขยี้ตาเด็ดขาด ให้ปิดตาแล้วไปพบแพทย์'
  },

  // --- LEVEL 4: GREEN (Semi-Urgency) ---
  // Symptoms here redirect to GreenAssessment or generic advice
  cold_flu: { 
    id: 'green_1', name: 'ไข้หวัด / เจ็บคอ', category: 'medical', icon: Thermometer, image: '9.png', color: 'green', severity: 'ไม่รุนแรง',
    advice: 'เช็ดตัวลดไข้ ดื่มน้ำมากๆ พักผ่อน หากไข้สูงติดต่อกันเกิน 3 วันควรพบแพทย์'
  },
  dysuria: { 
    id: 'green_2', name: 'ปัสสาวะขัด / แสบ', category: 'medical', icon: GlassWater, color: 'green', severity: 'ไม่รุนแรง',
    advice: 'ดื่มน้ำสะอาดมากๆ อย่ากลั้นปัสสาวะ หากมีไข้หรือปวดเอวร่วมด้วยควรพบแพทย์'
  },
  abdominal_mild: { 
    id: 'green_3', name: 'ปวดท้องทั่วไป', category: 'medical', icon: Circle, image: '1.png', color: 'green', severity: 'ไม่รุนแรง',
    advice: 'ทานอาหารอ่อน ย่อยง่าย หากปวดโรคกระเพาะให้ทานยาลดกรด สังเกตอาการหากปวดมากขึ้น'
  },
  headache_mild: { 
    id: 'green_4', name: 'ปวดศีรษะไม่รุนแรง', category: 'medical', icon: Brain, image: '9.png', color: 'green', severity: 'ไม่รุนแรง',
    advice: 'นอนพักในที่เงียบสงบ ทานยาพาราเซตามอล หากปวดรุนแรงขึ้นหรือมีอาการทางตาร่วมด้วยให้รีบพบแพทย์'
  },
  wound_small: { 
    id: 'green_5', name: 'แผลถลอก / ฉีกขาดเล็กน้อย', category: 'trauma', icon: HandMetal, image: '2.png', color: 'green', severity: 'ไม่รุนแรง',
    advice: 'ล้างแผลด้วยน้ำสะอาดและสบู่ ใส่ยาฆ่าเชื้อ ปิดพลาสเตอร์ หากแผลบวมแดงมีหนองควรพบแพทย์'
  },
};

// --- Helper Functions ---

const getSickInfo = (type) => {
  // Enhanced Medical Advice (Layman Terms)
  switch(type) {
      case 'ไข้': return { icon: Thermometer, image: '9.png', advice: '1. เช็ดตัวด้วยน้ำอุณหภูมิห้อง (ห้ามใช้น้ำเย็นจัด) เช็ดต้านรูขุมขน เน้นซอกคอ รักแร้ ขาหนีบ\n2. ทานยาพาราเซตามอลเมื่อมีไข้สูง ห่างกันอย่างน้อย 4-6 ชม.\n3. ดื่มน้ำเปล่าบ่อยๆ เพื่อระบายความร้อน' };
      case 'ท้องเสีย': return { icon: GlassWater, image: '1.png', advice: '1. จิบน้ำเกลือแร่ (ORS) บ่อยๆ เพื่อทดแทนน้ำที่เสียไป (ห้ามดื่มน้ำอัดลมหรือเกลือแร่เสียเหงื่อ)\n2. ทานอาหารอ่อนๆ เช่น โจ๊ก ข้าวต้ม\n3. งดนม ผักผลไม้สด และอาหารรสจัด' };
      case 'อาเจียน': return { icon: AlertCircle, image: '3.png', advice: '1. หลังอาเจียนให้บ้วนปากด้วยน้ำสะอาด\n2. งดน้ำและอาหารประมาณ 1-2 ชั่วโมงเพื่อให้กระเพาะพัก\n3. จากนั้นเริ่มจิบน้ำเกลือแร่ทีละนิด อย่าดื่มทีเดียวหมดแก้ว' };
      case 'ไอ': return { icon: Info, image: '3.png', advice: '1. จิบน้ำอุ่นบ่อยๆ ช่วยละลายเสมหะ\n2. หลีกเลี่ยงน้ำเย็น ของทอด ของมัน\n3. งดสูบบุหรี่และหลีกเลี่ยงควัน/ฝุ่นละออง' };
      case 'ปวดหัว': return { icon: Brain, image: '9.png', advice: '1. นอนพักในห้องมืดและเงียบ\n2. ทานยาแก้ปวด (พาราเซตามอล) พักผ่อนให้เพียงพอ\n3. ประคบเย็นที่หน้าผากช่วยลดอาการปวด' };
      case 'เหนื่อยเพลีย': return { icon: BedDouble, image: '3.png', advice: '1. นอนหลับพักผ่อนให้เพียงพอ (6-8 ชม.)\n2. ดื่มน้ำให้มากขึ้น\n3. ทานอาหารให้ครบ 5 หมู่' };
      case 'แผล': return { icon: HandMetal, image: '2.png', advice: '1. ล้างแผลด้วยน้ำสะอาดและสบู่ฟอกรอบๆ แผล (ห้ามถูแรงที่แผล)\n2. ซับให้แห้ง ใส่ยาฆ่าเชื้อ (เช่น เบตาดีน)\n3. ปิดพลาสเตอร์ และระวังอย่าให้แผลโดนน้ำ' };
      case 'ผื่น': return { icon: Sun, image: '4.png', advice: '1. หลีกเลี่ยงสิ่งที่ทำให้แพ้\n2. อาบน้ำฟอกสบู่ให้สะอาด ทาคาราไมล์ลดคัน\n3. ห้ามเกา! หากมีอาการแน่นหน้าอกหายใจไม่ออก ให้รีบไปโรงพยาบาลทันที' };
      default: return { icon: Info, advice: 'พักผ่อน สังเกตอาการ หากไม่ดีขึ้นให้พบแพทย์' };
  }
};

const handleEmergencyCall = () => {
  window.location.href = `tel:${EMERGENCY_NUMBER}`;
};

// --- Sub-Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', size = 'md', icon: Icon }) => {
  const baseStyle = "font-prompt font-bold rounded-full transition-all duration-200 flex items-center justify-center shadow-md active:scale-95 select-none"; 
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white border-2 border-transparent",
    secondary: "bg-white text-blue-600 border-2 border-blue-600 hover:bg-blue-50",
    danger: "bg-red-600 hover:bg-red-700 text-white animate-pulse",
    warning: "bg-yellow-500 hover:bg-yellow-600 text-white",
    success: "bg-green-600 hover:bg-green-700 text-white",
    outline: "bg-transparent border-2 border-gray-300 text-gray-500 hover:border-gray-400"
  };
  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-xl",
  };

  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}>
      {Icon && <Icon className="mr-2 w-5 h-5" />}
      {children}
    </button>
  );
};

const Navbar = ({ setPage }) => (
  <nav className="bg-blue-900 text-white shadow-lg sticky top-0 z-50">
    <div className="container mx-auto px-4 py-3 flex justify-between items-center">
      <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setPage('home')}>
        <div className="bg-white p-1 rounded-full">
            <Ambulance className="w-6 h-6 text-blue-900" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-wide">EMS NAVIGATOR</h1>
          <p className="text-xs text-blue-200">ระบบนำทางแพทย์ฉุกเฉิน</p>
        </div>
      </div>
      <div className="hidden md:flex space-x-6 font-medium">
        <button onClick={() => setPage('home')} className="hover:text-blue-200">หน้าแรก</button>
        <button className="hover:text-blue-200">ติดต่อเรา</button>
      </div>
    </div>
  </nav>
);

const HomeView = ({ setPage, speakingId, handleSpeak }) => (
  <div className="pb-20 bg-slate-50 min-h-screen">
    {/* Clean Hero Header - Adjusted rounded-b to look less pointed */}
    <div className="relative bg-gradient-to-b from-blue-600 to-cyan-500 text-white p-8 pb-16 rounded-b-[2.5rem] shadow-xl text-center overflow-hidden">
       {/* Decorative Elements */}
       <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <Activity size={300} className="absolute -top-10 -right-10 text-white" />
       </div>

       <div className="relative z-10 flex flex-col items-center">
          {/* Removed visual logo here as requested previously. */}
          <div className="mt-4"></div> {/* spacer */}
          
          <h1 className="text-3xl md:text-4xl font-bold mb-2 tracking-wide mt-8">EMS NAVIGATOR</h1>
          <p className="text-blue-100 text-lg mb-4">ระบบนำทางแพทย์ฉุกเฉินอัจฉริยะ</p>
          <div className="inline-block bg-white/20 px-4 py-1 rounded-full text-sm border border-white/30">
              พร้อมช่วยเหลือ 24 ชม.
          </div>
       </div>
    </div>
    
    <div className="container mx-auto px-4 -mt-10 relative z-20 pb-32">
       {/* Main Action Button */}
       <div className="bg-white p-2 rounded-[2.5rem] shadow-xl mb-8">
           <Button 
              onClick={() => setPage('triage')} 
              variant="primary" 
              size="lg" 
              className="w-full text-2xl py-8 rounded-[2rem] bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 shadow-lg shadow-blue-500/30"
           >
              <div className="flex flex-col items-center">
                  <span className="font-bold">เริ่มประเมินอาการฉุกเฉิน</span>
                  <span className="text-sm font-normal opacity-90 mt-1">กดที่นี่เพื่อเริ่มต้น</span>
              </div>
           </Button>
       </div>

       {/* Severity Levels - Detailed Cards (Single Column for Mobile) */}
       <h3 className="text-gray-700 font-bold mb-4 ml-2 text-xl flex items-center">
          <Info className="mr-2 text-blue-600" size={24} />
          เกณฑ์การคัดแยกผู้ป่วย (Triage Criteria)
       </h3>
       
       <div className="grid grid-cols-1 gap-4 mb-10">
          {SEVERITY_LEVELS.map((level) => (
              <div 
                key={level.id} 
                className={`relative rounded-3xl overflow-hidden flex flex-col shadow-md border-2 transition-transform hover:scale-[1.01] cursor-default bg-white ${level.bgClass}`}
              >
                  {/* Card Header */}
                  <div className={`p-4 text-white flex items-center justify-between ${level.accentColor}`}>
                     <div className="flex items-center flex-shrink-0">
                        <div className="text-3xl mr-3 drop-shadow-md">{level.icon}</div>
                        <div>
                            <h4 className="font-bold text-lg leading-tight">{level.badge}</h4>
                            <p className="text-xs opacity-90">{level.subtext}</p>
                        </div>
                     </div>
                      {/* Mini Speaker Icon */}
                      <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            handleSpeak(level.id, `${level.badge}. ${level.subtext}. ตัวอย่างอาการได้แก่. ${level.examples.join('. ')}`);
                        }}
                        className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors flex-shrink-0"
                      >
                          {speakingId === level.id ? <Loader2 size={20} className="animate-spin"/> : <Volume2 size={20}/>}
                      </button>
                  </div>

                  {/* Card Body - List of Examples */}
                  <div className="p-4 bg-white/80 flex-grow">
                      <ul className="space-y-2.5">
                          {level.examples.map((example, index) => (
                              <li key={index} className="flex items-start text-gray-700 text-sm font-medium">
                                  {(() => {
                                      const BulletIcon = level.bulletIcon;
                                      return <BulletIcon size={16} className={`mr-2.5 mt-0.5 flex-shrink-0 ${level.textClass}`} />;
                                  })()}
                                  <span className="leading-snug">{example}</span>
                              </li>
                          ))}
                      </ul>
                  </div>
              </div>
          ))}
       </div>

       {/* Info Cards - Adjusted Grid to prevent squashing */}
       <div className="grid grid-cols-3 gap-3 mb-8">
           <div className="group bg-white p-3 rounded-2xl shadow-lg border border-blue-50 flex flex-col items-center text-center cursor-default h-full justify-start">
             <div className="bg-gradient-to-tr from-blue-600 to-cyan-400 p-3 rounded-xl mb-2 text-white shadow-lg shadow-blue-200 shrink-0">
               <Phone className="w-5 h-5" />
             </div>
             <h4 className="text-sm font-bold text-gray-800 mb-1 group-hover:text-blue-600">โทร 1669</h4>
             <p className="text-gray-500 text-xs leading-tight">ฉุกเฉินวิกฤต 24 ชม.</p>
           </div>
           <div className="group bg-white p-3 rounded-2xl shadow-lg border border-blue-50 flex flex-col items-center text-center cursor-default h-full justify-start">
             <div className="bg-gradient-to-tr from-blue-600 to-cyan-400 p-3 rounded-xl mb-2 text-white shadow-lg shadow-blue-200 shrink-0">
               <Clock className="w-5 h-5" />
             </div>
             <h4 className="text-sm font-bold text-gray-800 mb-1 group-hover:text-blue-600">รถฉุกเฉิน</h4>
             <p className="text-gray-500 text-xs leading-tight">ประเมินตามความรุนแรง</p>
           </div>
           <div className="group bg-white p-3 rounded-2xl shadow-lg border border-blue-50 flex flex-col items-center text-center cursor-default h-full justify-start">
             <div className="bg-gradient-to-tr from-blue-600 to-cyan-400 p-3 rounded-xl mb-2 text-white shadow-lg shadow-blue-200 shrink-0">
               <Activity className="w-5 h-5" />
             </div>
             <h4 className="text-sm font-bold text-gray-800 mb-1 group-hover:text-blue-600">ปฐมพยาบาล</h4>
             <p className="text-gray-500 text-xs leading-tight">คำแนะนำเบื้องต้น</p>
           </div>
       </div>
    </div>

    {/* Fixed Bottom Call Button */}
    <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md p-4 bg-white/90 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-40">
        <div className="container mx-auto max-w-lg">
            <button 
                onClick={handleEmergencyCall} 
                className="w-full bg-red-600 text-white font-bold py-4 rounded-full text-2xl shadow-red-500/40 shadow-lg flex items-center justify-center animate-pulse hover:bg-red-700 transition-colors"
            >
                <div className="bg-white/20 p-2 rounded-full mr-3">
                    <Phone size={24} fill="white" />
                </div>
                <span>โทรฉุกเฉิน 1669</span>
            </button>
        </div>
    </div>
  </div>
);

const CallModeView = ({ selectedSymptom, onEndCall }) => { // Modified prop to onEndCall
    const [duration, setDuration] = useState(0);
    const [isMuted, setIsMuted] = useState(false);
    const [isSpeaker, setIsSpeaker] = useState(false);

    // Wakelock implementation
    useEffect(() => {
        let wakeLock = null;
        
        const requestWakeLock = async () => {
            try {
                if ('wakeLock' in navigator) {
                    wakeLock = await navigator.wakeLock.request('screen');
                }
            } catch (err) {
                console.error(`${err.name}, ${err.message}`);
            }
        };

        requestWakeLock();

        const handleVisibilityChange = async () => {
            if (wakeLock !== null && document.visibilityState === 'visible') {
                await requestWakeLock();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            if (wakeLock !== null) {
                wakeLock.release();
            }
        };
    }, []);

    // Call Timer
    useEffect(() => {
        const timer = setInterval(() => {
            setDuration(d => d + 1);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (secs) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const symptomName = selectedSymptom?.name || selectedSymptom?.label || "แจ้งเหตุฉุกเฉิน";
    const script = selectedSymptom?.script || "มีผู้ป่วยฉุกเฉิน อาการ...";

    return (
        <div className="fixed inset-0 z-50 bg-slate-900 text-white flex flex-col animate-in fade-in duration-300">
            {/* Top Info Section - Scrollable if needed, but fixed height to leave room for controls */}
            <div className="flex-grow overflow-y-auto p-6 pb-40">
                <div className="text-center mb-6">
                    <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse">
                        <Phone size={40} className="text-green-400" />
                    </div>
                    <h2 className="text-2xl font-bold">กำลังติดต่อ 1669...</h2>
                    <p className="text-slate-400 font-mono text-xl mt-1">{formatTime(duration)}</p>
                </div>

                {/* Reporting Card */}
                <div className="bg-slate-800 rounded-2xl p-5 border border-slate-700 shadow-xl">
                    <h3 className="text-blue-400 font-bold text-lg mb-3 flex items-center border-b border-slate-700 pb-2">
                        <Volume2 className="mr-2" size={20} /> ข้อมูลแจ้งเจ้าหน้าที่
                    </h3>
                    <div className="space-y-3 text-slate-200">
                        <div>
                            <span className="text-slate-400 text-sm block">อาการ:</span>
                            <span className="font-bold text-lg">{symptomName.replace("คำแนะนำ: ", "")}</span>
                        </div>
                        
                        {/* Script Box */}
                        <div className="bg-blue-900/30 p-3 rounded-lg border border-blue-500/30 my-3">
                            <span className="text-blue-300 text-xs block mb-1">พูดว่า:</span>
                            <p className="font-bold text-xl leading-relaxed text-blue-100">
                                "{script || "ผู้ป่วยมีอาการ... สถานที่คือ..."}"
                            </p>
                        </div>

                        <div>
                            <span className="text-slate-400 text-sm block">สถานที่:</span>
                            <div className="flex items-center text-slate-300 bg-slate-700/50 p-2 rounded">
                                <MapPin size={16} className="mr-2 text-red-400 shrink-0" />
                                <span className="text-sm">กำลังระบุพิกัด... (แจ้งจุดสังเกตใกล้เคียง)</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Controls - Fixed */}
            <div className="bg-slate-800 rounded-t-3xl p-6 pb-10 shadow-[0_-4px_20px_rgba(0,0,0,0.5)]">
                <div className="grid grid-cols-3 gap-6 max-w-sm mx-auto">
                    {/* Mute Button */}
                    <div className="flex flex-col items-center gap-2">
                        <button 
                            onClick={() => setIsMuted(!isMuted)}
                            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isMuted ? 'bg-white text-slate-900' : 'bg-slate-700 text-white hover:bg-slate-600'}`}
                        >
                            {isMuted ? <MicOff size={28} /> : <Mic size={28} />}
                        </button>
                        <span className="text-xs text-slate-400">ปิดเสียง</span>
                    </div>

                    {/* Keypad Placeholder */}
                    <div className="flex flex-col items-center gap-2">
                        <button className="w-16 h-16 rounded-full bg-slate-700 text-white flex items-center justify-center hover:bg-slate-600">
                            <div className="grid grid-cols-3 gap-1">
                                {[...Array(9)].map((_, i) => <div key={i} className="w-1 h-1 bg-white rounded-full"></div>)}
                            </div>
                        </button>
                        <span className="text-xs text-slate-400">ปุ่มกด</span>
                    </div>

                    {/* Speaker Button */}
                    <div className="flex flex-col items-center gap-2">
                        <button 
                            onClick={() => setIsSpeaker(!isSpeaker)}
                            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isSpeaker ? 'bg-white text-slate-900' : 'bg-slate-700 text-white hover:bg-slate-600'}`}
                        >
                            {isSpeaker ? <Volume2 size={28} /> : <VolumeX size={28} />}
                        </button>
                        <span className="text-xs text-slate-400">ลำโพง</span>
                    </div>
                </div>

                {/* End Call Button */}
                <div className="mt-8 flex justify-center">
                    <button 
                        onClick={() => onEndCall(duration)}
                        className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center shadow-lg hover:bg-red-700 active:scale-95 transition-transform"
                    >
                        <PhoneOff size={36} fill="white" className="text-white" />
                    </button>
                </div>
            </div>
        </div>
    );
};

// NEW: Call Summary View
const CallSummaryView = ({ duration, setPage, sheetStats }) => {
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m} นาที ${s} วินาที`;
  };

  const getDurationText = (secs) => {
      if (!secs) return "0 นาที 0 วินาที";
      return formatTime(secs);
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 animate-in zoom-in duration-300">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 size={48} className="text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">สิ้นสุดการโทร</h2>
        <p className="text-gray-500 mb-8">บันทึกข้อมูลการโทรเรียบร้อยแล้ว</p>
        
        <div className="w-full max-w-sm bg-gray-50 rounded-2xl p-6 border border-gray-200 shadow-sm mb-6">
             <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-4">
                 <span className="text-gray-600 font-medium">ระยะเวลาสายของคุณ</span>
                 <span className="text-xl font-bold text-blue-600">{formatTime(duration)}</span>
             </div>
             
             <div className="space-y-4">
                 <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center">
                     <BarChart3 size={16} className="mr-2" /> สถิติภาพรวม
                 </h4>
                 
                 {sheetStats ? (
                    <>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">ระยะเวลาเฉลี่ย</span>
                            <span className="font-bold text-gray-800">{getDurationText(Math.round(sheetStats.avgDuration))}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">จำนวนการโทรทั้งหมด</span>
                            <span className="font-bold text-gray-800">{sheetStats.totalCalls} ครั้ง</span>
                        </div>
                    </>
                 ) : (
                    <div className="text-center text-gray-400 py-2 flex items-center justify-center">
                        <Loader2 size={16} className="animate-spin mr-2" /> กำลังโหลดข้อมูล...
                    </div>
                 )}
             </div>
        </div>

        <button 
            onClick={() => setPage('home')} 
            className="w-full max-w-sm bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-colors"
        >
            กลับหน้าหลัก
        </button>
    </div>
  );
};

// ... TriageView, AdviceModal, SickMenuView, CPRSummaryView, GreenAssessmentView remain same but removed from this snippet for brevity as they are unchanged except for the main return ... 

const TriageView = ({ setPage, setSelectedSymptom, autoSpeak, speakingId, handleSpeak }) => {
  // Helper to render a group section
  const renderGroup = (level) => {
    // Filter items belonging to this level
    const items = Object.values(CBD_CRITERIA).filter(i => i.color === level.id);
    
    return (
        <div key={level.id} className="mb-8 w-full">
        {/* Header of the group */}
        <div className={`${level.accentColor} rounded-t-2xl py-4 px-6 shadow-md border-b-4 ${level.borderColor} flex flex-col items-center justify-center text-center relative overflow-hidden`}>
            <div className="absolute top-0 right-0 p-2 opacity-20 transform rotate-12">
                <span className="text-4xl">{level.icon}</span>
            </div>
            <h3 className={`text-xl font-bold ${level.headerText} relative z-10`}>{level.badge}</h3>
            <p className={`text-sm ${level.headerText} opacity-90 relative z-10 font-medium`}>{level.subtext}</p>
        </div>
        
        {/* Items Container */}
        <div className={`bg-white border-2 border-t-0 ${level.borderColor} rounded-b-2xl p-4 space-y-3 shadow-md`}>
            {items.map(item => (
            <div 
                key={item.id}
                onClick={() => {
                    // Specific logic per item type (Modified to include id 8 for choking video)
                    if (item.id === '6' || item.id === '19' || item.id === '8') {
                        setSelectedSymptom(item);
                        setPage('cpr_summary');
                    } else {
                        setSelectedSymptom(item);
                        setPage('advice');
                    }
                    // REMOVED autoSpeak HERE
                    // Moved to the useEffect of the destination page to ensure sequence
                }}
                className={`w-full ${level.bgClass} rounded-2xl p-4 flex items-center justify-between hover:brightness-95 active:scale-[0.98] transition-all cursor-pointer group shadow-sm min-h-[5rem]`}
            >
                <div className="flex items-center flex-grow min-w-0">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 mr-4 shadow-sm bg-white border-2 ${level.borderColor} overflow-hidden`}>
                        {item.image ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                            item.icon && <item.icon size={24} className={level.textClass} />
                        )}
                    </div>
                    <div className="text-left overflow-hidden">
                        <span className={`text-lg font-bold ${level.textClass} block leading-tight break-words`}>{item.name}</span>
                        {/* Optional sub-label could go here */}
                    </div>
                </div>
                
                <button 
                    onClick={(e) => { e.stopPropagation(); handleSpeak(item.id, item.name); }} 
                    className="p-3 text-gray-400 hover:text-blue-600 bg-white rounded-full shadow-sm group-hover:bg-blue-100 transition-colors ml-2 flex-shrink-0"
                >
                    {speakingId === item.id ? <Loader2 className="animate-spin" size={20} /> : <Volume2 size={20} />}
                </button>
            </div>
            ))}

            {/* Special Button for GREEN Level (Level 4) */}
            {level.id === 'green' && (
                <div className="mt-4 pt-4 border-t border-dashed border-green-300">
                    <p className="text-gray-600 mb-3 text-center text-sm font-medium">หากไม่แน่ใจ หรือมีอาการทั่วไปอื่นๆ</p>
                    <button 
                        onClick={() => setPage('green_assessment')}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white text-lg font-bold py-3 rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center"
                    >
                        <StethoscopeIcon className="mr-2" /> ระบบประเมินอาการทั่วไป
                    </button>
                </div>
            )}
        </div>
        </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 pb-32 bg-slate-50 min-h-screen">
       {/* Header */}
       <div className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-4 px-4 rounded-b-3xl shadow-lg mb-6 -mx-4 -mt-6 text-center relative">
          <button onClick={() => setPage('home')} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 p-2 rounded-full hover:bg-white/30 transition-colors">
              <ChevronLeft size={28} />
          </button>
          <h2 className="text-3xl font-bold drop-shadow-md">เลือกอาการ</h2>
       </div>

       <h2 className="text-center text-red-600 text-2xl font-bold mb-6 animate-pulse">“กรุณากดอาการแสดง”</h2>

       <div className="max-w-xl mx-auto">
           {/* Loop through all 5 Levels */}
           {SEVERITY_LEVELS.map(level => renderGroup(level))}
       </div>
       
       {/* Fixed Bottom Call Button */}
        <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md p-4 bg-white/90 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-40">
            <div className="container mx-auto max-w-lg">
                <button 
                    onClick={handleEmergencyCall} 
                    className="w-full bg-red-600 text-white font-bold py-4 rounded-full text-2xl shadow-red-500/40 shadow-lg flex items-center justify-center animate-pulse hover:bg-red-700 transition-colors"
                >
                    <div className="bg-white/20 p-2 rounded-full mr-3">
                        <Phone size={24} fill="white" />
                    </div>
                    <span>โทรฉุกเฉิน 1669</span>
                </button>
            </div>
        </div>
    </div>
  );
};

const GreenAssessmentView = ({ setPage, autoSpeak, setSickSubSymptom, setNotification }) => {
    const [selectedSymptom, setSelectedSymptom] = useState(null);
    const [selectedDuration, setSelectedDuration] = useState(null);

    const symptomOptions = [
        { id: 'fever', label: 'ไข้ตัวร้อน / ปวดศีรษะ', full_label: 'ไข้', image: '9.png' },
        { id: 'diarrhea', label: 'ท้องเสียถ่ายเหลว', full_label: 'ท้องเสีย', image: '1.png' },
        { id: 'wound', label: 'แผลถลอก / บาดแผลเล็กน้อย', full_label: 'แผล', image: '2.png' },
        { id: 'rash', label: 'ผื่นคัน / แพ้เล็กน้อย', full_label: 'ผื่น', image: '4.png' },
        { id: 'fatigue', label: 'อ่อนเพลียทั่วไป', full_label: 'เหนื่อยเพลีย', image: '3.png' }
    ];

    const durationOptions = [
        { id: '3_days', label: '3 วัน' },
        { id: '7_days', label: '7 วัน' },
        { id: 'just_started', label: 'เพิ่งเป็น' }
    ];

    const handleProcess = () => {
        if (!selectedSymptom || !selectedDuration) {
            autoSpeak("กรุณาเลือกอาการและระยะเวลาที่เป็นก่อนครับ");
            // Show simple alert using notification system
            if(setNotification) setNotification("กรุณาเลือกข้อมูลให้ครบถ้วน");
            return;
        }

        // Logic processing
        let shouldGoToHospital = false;
        let adviceTitle = "คำแนะนำการดูแลเบื้องต้น";
        let urgencyColor = "green"; // Default green
        let customAdvice = "";

        // 1. Chronic (7 days) -> Always see doctor
        if (selectedDuration === '7_days') {
            shouldGoToHospital = true;
            urgencyColor = "yellow";
            adviceTitle = "ควรไปพบแพทย์";
            customAdvice = "เนื่องจากอาการเป็นมานานเรื้อรัง (7 วัน) ควรไปพบแพทย์เพื่อตรวจหาสาเหตุที่แท้จริงและรับการรักษาที่เหมาะสม";
        } 
        // 2. 3 Days Rule
        else if (selectedDuration === '3_days') {
            if (['fever', 'diarrhea', 'wound'].includes(selectedSymptom)) {
                 shouldGoToHospital = true;
                 urgencyColor = "yellow";
                 adviceTitle = "ควรไปพบแพทย์";
                 customAdvice = "อาการไม่ดีขึ้นภายใน 3 วัน หรืออาจมีการติดเชื้อ ควรไปพบแพทย์เพื่อประเมินอาการซ้ำ";
            } else {
                 customAdvice = "อาการเป็นมา 3 วัน หากยังพอทนได้ให้ดูแลตามอาการ แต่หากรุนแรงขึ้นให้รีบพบแพทย์";
            }
        } 
        // 3. Just Started -> Home Care
        else {
             customAdvice = "อาการเพิ่งเริ่มเป็น สามารถดูแลเบื้องต้นที่บ้านได้ สังเกตอาการอย่างใกล้ชิด";
        }

        // Get specific medical advice
        const specificAdvice = getSickInfo(symptomOptions.find(s => s.id === selectedSymptom).full_label);
        
        // Construct final advice object mimicking CBD_CRITERIA structure to reuse AdviceModal logic
        const resultObject = {
            id: 'green_result',
            name: adviceTitle,
            color: urgencyColor,
            advice: `${customAdvice}\n\nคำแนะนำเฉพาะ:\n${specificAdvice.advice}\n\n----------------\nหากไม่สบายใจสามารถโทร 1669 ได้ทันที`,
            icon: specificAdvice.icon,
            script: null // No script needed for green generally
        };

        // Reuse the logic from SickMenuView to open modal
        setSickSubSymptom(resultObject); // We hijack this state to pass our result object
    };

    return (
        <div className="container mx-auto px-4 py-6 pb-24 bg-white min-h-screen">
            {/* Header */}
            <div className="bg-green-500 rounded-3xl py-4 px-6 text-center shadow-md mb-6 relative">
                 <button onClick={() => setPage('triage')} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 p-2 rounded-full hover:bg-white/30 text-white">
                    <ChevronLeft size={24} />
                 </button>
                 <h2 className="text-3xl font-bold text-white">รุนแรงน้อย</h2>
            </div>

            <div className="max-w-md mx-auto">
                {/* Symptom Selection */}
                <h3 className="text-center text-red-600 text-xl font-bold mb-4">กรุณากดอาการแสดง</h3>
                <div className="space-y-3 mb-8">
                    {symptomOptions.map((option) => (
                        <button
                            key={option.id}
                            onClick={() => setSelectedSymptom(option.id)}
                            className={`w-full py-3 px-6 rounded-full flex items-center transition-all ${
                                selectedSymptom === option.id 
                                ? 'bg-green-100 border-2 border-green-500 shadow-md' 
                                : 'bg-gray-100 border-2 border-transparent hover:bg-gray-200'
                            }`}
                        >
                            <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center mr-4 flex-shrink-0 overflow-hidden ${
                                selectedSymptom === option.id ? 'border-green-500 bg-green-500' : 'border-gray-400 bg-white'
                            }`}>
                                {option.image ? (
                                    <img src={option.image} alt={option.label} className="w-full h-full object-cover" />
                                ) : (
                                    selectedSymptom === option.id && <Check size={16} className="text-white" />
                                )}
                            </div>
                            <span className={`text-lg font-bold ${selectedSymptom === option.id ? 'text-green-700' : 'text-gray-700'}`}>
                                {option.label}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Duration Selection */}
                <div className="bg-green-600 rounded-t-2xl py-2 px-4 text-center mt-6 mx-4">
                    <h3 className="text-white text-xl font-bold">เป็นมากี่วัน</h3>
                </div>
                <div className="bg-gray-100 rounded-b-2xl p-6 mx-4 mb-8 border-2 border-t-0 border-green-600">
                     <div className="flex justify-between gap-2">
                         {durationOptions.map((option) => (
                             <button
                                key={option.id}
                                onClick={() => setSelectedDuration(option.id)}
                                className={`flex-1 py-3 px-2 rounded-xl font-bold text-center transition-all ${
                                    selectedDuration === option.id
                                    ? 'bg-green-500 text-white shadow-lg scale-105'
                                    : 'bg-white text-gray-600 shadow-sm hover:bg-gray-50'
                                }`}
                             >
                                 {option.label}
                             </button>
                         ))}
                     </div>
                </div>

                {/* Process Button */}
                <button 
                    onClick={handleProcess}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white text-2xl font-bold py-4 rounded-full shadow-lg transform transition active:scale-95 flex items-center justify-center"
                >
                    ประเมินผล
                </button>
            </div>
        </div>
    );
};

const AdviceModal = ({ selectedSymptom, page, sickSubSymptom, setPage, autoSpeak }) => {
  let title = "ข้อมูลสำหรับแจ้งเจ้าหน้าที่";
  let script = selectedSymptom?.script;
  let advice = selectedSymptom?.advice;
  let IconComponent = selectedSymptom?.icon || Info;
  let color = selectedSymptom?.color || 'green';
  
  // Logic for Sick Menu or Green Assessment Result
  let symptomName = selectedSymptom?.name || title; // Default symptom name

  if (page === 'advice' && sickSubSymptom) {
      if (typeof sickSubSymptom === 'object') {
          // This handles the result object from GreenAssessmentView
          title = sickSubSymptom.name;
          advice = sickSubSymptom.advice;
          IconComponent = sickSubSymptom.icon || Info;
          color = sickSubSymptom.color;
          script = null;
          symptomName = title; // For green results, the title is usually descriptive enough
      } else {
          // Backward compatibility for SickMenuView string only
          const sickInfo = getSickInfo(sickSubSymptom);
          title = `คำแนะนำ: ${sickSubSymptom}`;
          symptomName = sickSubSymptom;
          script = null; 
          advice = sickInfo.advice;
          IconComponent = sickInfo.icon;
      }
  }

  // Define color schemes for modal header
  const getHeaderColor = (c) => {
    switch(c) {
      case 'red': return 'bg-red-600';
      case 'pink': return 'bg-pink-500';
      case 'yellow': return 'bg-yellow-500';
      case 'green': return 'bg-green-600';
      case 'white': return 'bg-slate-500';
      default: return 'bg-blue-600';
    }
  };
  
  const getIconBgColor = (c) => {
    switch(c) {
      case 'red': return 'bg-red-100 text-red-600';
      case 'pink': return 'bg-pink-100 text-pink-600';
      case 'yellow': return 'bg-yellow-100 text-yellow-600';
      case 'green': return 'bg-green-100 text-green-600';
      case 'white': return 'bg-slate-100 text-slate-600';
      default: return 'bg-blue-100 text-blue-600';
    }
  };

  useEffect(() => {
      // UPDATED: Combined text with a pause
      // The "..." or double space creates a natural pause in most TTS engines
      const intro = `คุณเลือก ${symptomName}.`;
      const content = script ? `สิ่งที่ต้องพูด. ${script}. คำแนะนำเบื้องต้น. ${advice}` : `${title}. ${advice}`;
      
      const fullText = `${intro} ... ${content}`;
      autoSpeak(fullText);
  }, []);

  return (
      <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
         <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-slide-up flex flex-col max-h-[85vh]">
            {/* Header */}
            <div className={`p-5 text-white flex justify-between items-center ${getHeaderColor(color)}`}>
               <h3 className="text-xl font-bold flex items-center">
                  <Info className="mr-2" /> {title}
               </h3>
               <button onClick={() => { window.speechSynthesis.cancel(); setPage('triage'); }} className="bg-white/20 p-2 rounded-full hover:bg-white/30"><X /></button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6">
               {/* Reporting Info Section */}
               <div className="bg-blue-50 p-5 rounded-xl border border-blue-200 shadow-sm">
                   <h3 className="text-blue-800 font-bold text-xl mb-3 flex items-center border-b border-blue-200 pb-2">
                       <Volume2 className="mr-2" size={24} /> สิ่งที่ต้องแจ้งเจ้าหน้าที่ 1669
                   </h3>
                   <div className="space-y-4 text-gray-700 text-lg">
                       <ul className="list-disc pl-5 space-y-2">
                           <li><span className="font-bold text-blue-800">อาการ:</span> {symptomName.replace("คำแนะนำ: ", "")}</li>
                           <li><span className="font-bold text-blue-800">ชื่อผู้ป่วย:</span> (ถ้าทราบ)</li>
                           <li><span className="font-bold text-blue-800">สถานที่:</span> บ้านเลขที่, ซอย, ถนน</li>
                           <li><span className="font-bold text-blue-800">จุดสังเกต:</span> สถานที่สำคัญใกล้เคียง</li>
                           <li><span className="font-bold text-blue-800">ข้อมูลผู้แจ้ง:</span> ชื่อและเบอร์โทรศัพท์ของคุณ</li>
                       </ul>
                   </div>
                   {script && (
                       <div className="mt-4 pt-3 border-t border-blue-200 bg-white/50 p-4 rounded-lg shadow-sm">
                           <p className="text-blue-900 font-bold text-center text-xl leading-relaxed">
                               "{script}"
                           </p>
                       </div>
                   )}
               </div>

               {/* Advice Section */}
               <div className="bg-gray-50 p-5 rounded-xl border border-gray-200">
                  <h4 className="text-gray-800 font-bold mb-3 flex items-center"><ShieldAlert className="mr-2" size={18}/> คำแนะนำ/การปฐมพยาบาล:</h4>
                  <div className="flex items-start mb-2">
                      <div className={`p-3 rounded-full mr-3 shrink-0 ${getIconBgColor(color)}`}>
                          <IconComponent size={24} />
                      </div>
                      <p className="text-xl text-gray-800 leading-relaxed whitespace-pre-line tracking-wide font-medium">{advice}</p>
                  </div>
               </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 bg-gray-50 border-t flex flex-col gap-3">
               {/* Show call button for Red, Pink, Yellow */}
               {['red', 'pink', 'yellow'].includes(color) && (
                   <button onClick={handleEmergencyCall} className="w-full bg-red-600 text-white font-bold py-4 rounded-xl text-xl shadow-lg hover:bg-red-700 flex items-center justify-center animate-bounce">
                      <Phone className="mr-2" /> โทร 1669 เดี๋ยวนี้
                   </button>
               )}
               <button onClick={() => { window.speechSynthesis.cancel(); setPage('triage'); }} className="w-full bg-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-300">
                  ยกเลิก / ย้อนกลับ
               </button>
            </div>
         </div>
      </div>
  );
};

const SickMenuView = ({ setPage, setSickSubSymptom, autoSpeak }) => {
  const options = [
      { label: 'ไข้', icon: Thermometer },
      { label: 'ไอ', icon: Info },
      { label: 'เหนื่อยเพลีย', icon: BedDouble },
      { label: 'ปวดหัว', icon: Brain },
      { label: 'ท้องเสีย', icon: GlassWater },
      { label: 'อาเจียน', icon: AlertCircle }
  ];

  return (
      <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center mb-6">
              <button onClick={() => setPage('triage')} className="bg-white border shadow-sm px-4 py-2 rounded-full font-bold text-gray-600"><ChevronRight className="rotate-180 inline"/> กลับ</button>
              <h2 className="text-xl font-bold text-green-700">เลือกอาการที่เป็น</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
              {options.map((opt) => (
                  <button 
                      key={opt.label}
                      onClick={() => {
                          setSickSubSymptom(opt.label);
                          setPage('advice');
                          // REMOVED autoSpeak HERE
                          // Logic moved to AdviceModal's useEffect
                      }}
                      className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg flex flex-col items-center justify-center gap-3 border border-gray-100 hover:border-green-400 transition-all active:scale-95 aspect-square"
                  >
                      <div className="bg-green-50 p-4 rounded-full text-green-600 flex-shrink-0"><opt.icon size={32} /></div>
                      <span className="text-lg font-bold text-gray-700">{opt.label}</span>
                  </button>
              ))}
          </div>
          <button onClick={() => setPage('triage')} className="w-full mt-8 bg-gray-200 text-gray-600 font-bold py-3 rounded-xl">ยกเลิก</button>
      </div>
  );
};

const CPRSummaryView = ({ setPage, autoSpeak, selectedSymptom }) => {
  const [timer, setTimer] = useState(120);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const audioCtxRef = useRef(null); // Keep AudioContext reference

  useEffect(() => {
      // UPDATED: Dynamic Speak based on symptom ID with PAUSE
      const intro = `คุณเลือก ${selectedSymptom?.name}.`;
      let content = "";
      
      if (selectedSymptom?.id === '8') { // Choking
          content = "ช่วยคนสำลัก ยืนด้านหลัง สอดมือใต้ลิ้นปี่ กระทุ้งขึ้นแรงๆ 5 ครั้ง";
      } else { // CPR
          content = "กรุณากดหน้าอกตามจังหวะเสียง จนกว่าจะได้ยินเสียงสัญญาณพูดอีกครั้ง";
      }
      
      const fullText = `${intro} ... ${content}`;
      autoSpeak(fullText);
  }, [selectedSymptom]);

  useEffect(() => {
      let interval = null;
      let metronomeInterval = null;

      if (isTimerRunning && timer > 0) {
        // Timer countdown
        interval = setInterval(() => setTimer(t => t - 1), 1000);
        
        // Metronome Sound (120 BPM = every 500ms)
        // Initialize AudioContext on user interaction (when isTimerRunning becomes true)
        if (!audioCtxRef.current) {
             audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtxRef.current.state === 'suspended') {
             audioCtxRef.current.resume();
        }

        const playBeep = () => {
            const ctx = audioCtxRef.current;
            if (!ctx) return;
            
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);

            // High pitch short beep
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(1000, ctx.currentTime); // 1000Hz
            gainNode.gain.setValueAtTime(0.1, ctx.currentTime); // Volume
            
            oscillator.start();
            oscillator.stop(ctx.currentTime + 0.1); // 100ms duration
        };

        // Initial beat
        playBeep();
        // Subsequent beats
        metronomeInterval = setInterval(playBeep, 500);

      } else if (timer === 0) {
        if (selectedSymptom?.id === '8') {
             // For choking, maybe repeat advice or just stop
             autoSpeak("ประเมินอาการซ้ำ หากหมดสติให้เริ่ม CPR");
        } else {
             autoSpeak("เปลี่ยนคนกดหน้าอก");
        }
        setTimer(120);
        setIsTimerRunning(false); // Stop automatically after 2 mins
      }
      
      return () => {
          clearInterval(interval);
          clearInterval(metronomeInterval);
      };
  }, [isTimerRunning, timer, autoSpeak, selectedSymptom]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const isChoking = selectedSymptom?.id === '8';
  const videoSrc = selectedSymptom?.video || '1206.mp4';
  const title = isChoking ? 'ช่วยเหลือคนสำลัก' : 'ทำ CPR เดี๋ยวนี้!';
  const subtitle = isChoking ? 'Heimlich Maneuver' : 'กดหน้าอก ลึก 2 นิ้ว เร็ว 100-120 ครั้ง/นาที';

  return (
      <div className="container mx-auto px-4 py-6 max-w-xl min-h-screen flex flex-col bg-white overflow-y-auto">
          <div className="bg-red-600 text-white p-6 rounded-b-3xl shadow-xl text-center mb-6 -mx-4 -mt-6 relative z-10">
              <h2 className="text-3xl font-bold mb-2">{title}</h2>
              <p className="text-lg opacity-90">{subtitle}</p>
          </div>

          <div className="flex-grow flex flex-col items-center space-y-6">
              {/* VIDEO PLAYER SECTION */}
              <div className="w-full max-w-sm mx-auto bg-black rounded-xl shadow-lg overflow-hidden relative">
                  <video 
                    key={videoSrc}
                    controls 
                    // Removed autoPlay to not interfere with instruction
                    loop 
                    className="w-full h-auto aspect-video object-cover"
                    src={videoSrc}
                  >
                    Your browser does not support the video tag.
                  </video>
                  <div className="absolute top-2 right-2 bg-black/50 px-2 py-1 rounded text-white text-xs">
                    วิดีโอสาธิต
                  </div>
              </div>

              {/* Timer Section */}
              <div className="flex flex-col items-center justify-center text-center">
                   {!isTimerRunning && timer === 120 && (
                       <p className="text-red-500 font-bold animate-pulse mb-3 text-lg bg-red-50 px-4 py-2 rounded-lg border border-red-200 shadow-sm">
                           👇 กรุณากดปุ่ม Play เพื่อเริ่มจับเวลาและจังหวะกดหน้าอก
                       </p>
                   )}
                   <div className={`relative w-48 h-48 rounded-full flex flex-col items-center justify-center border-4 shadow-inner transition-all duration-300 ${isTimerRunning ? 'bg-red-100 border-red-500 scale-105' : 'bg-gray-100 border-gray-300'}`}>
                        <Timer size={40} className={`${isTimerRunning ? 'text-red-600 animate-bounce' : 'text-gray-400'} mb-2`} />
                        <span className={`text-5xl font-bold font-mono tracking-wider ${isTimerRunning ? 'text-red-700' : 'text-gray-500'}`}>{formatTime(timer)}</span>
                        <span className="text-xs text-gray-500 mt-1">เวลา 2 นาที</span>
                   </div>
                   <div className="flex gap-4 mt-4">
                      <button 
                        onClick={() => setIsTimerRunning(!isTimerRunning)} 
                        className={`p-4 rounded-full shadow-lg transition-all active:scale-95 ${isTimerRunning ? 'bg-yellow-500 hover:bg-yellow-600 text-white' : 'bg-green-500 hover:bg-green-600 text-white animate-bounce'}`}
                      >
                          {isTimerRunning ? <Pause size={32} /> : <Play size={32} />}
                      </button>
                      <button onClick={() => { setTimer(120); setIsTimerRunning(false); }} className="bg-gray-200 p-4 rounded-full hover:bg-gray-300 text-gray-600 shadow-md active:scale-95">
                          <RotateCcw size={32} />
                      </button>
                   </div>
              </div>
              
              {/* Reporting Info Section (Modified to remove inputs and show topics) */}
              <div className="w-full bg-blue-50 p-5 rounded-2xl border border-blue-200 text-left shadow-sm">
                  <h3 className="text-blue-800 font-bold text-xl mb-3 flex items-center border-b border-blue-200 pb-2">
                      <Volume2 className="mr-2" size={24} /> สิ่งที่ต้องแจ้งเจ้าหน้าที่ 1669
                  </h3>
                  <div className="space-y-4 text-gray-700 text-lg">
                      <ul className="list-disc pl-5 space-y-2">
                          <li><span className="font-bold text-blue-800">อาการ:</span> {selectedSymptom?.name}</li>
                          <li><span className="font-bold text-blue-800">ชื่อผู้ป่วย:</span> (ถ้าทราบ)</li>
                          <li><span className="font-bold text-blue-800">สถานที่:</span> บ้านเลขที่, ซอย, ถนน</li>
                          <li><span className="font-bold text-blue-800">จุดสังเกต:</span> สถานที่สำคัญใกล้เคียง</li>
                          <li><span className="font-bold text-blue-800">ข้อมูลผู้แจ้ง:</span> ชื่อและเบอร์โทรศัพท์ของคุณ</li>
                      </ul>
                  </div>
                  <div className="mt-4 pt-3 border-t border-blue-200 bg-white/50 p-4 rounded-lg shadow-sm">
                      <p className="text-red-600 font-bold text-center text-xl leading-relaxed">
                          "{selectedSymptom?.script || `ผู้ป่วย${selectedSymptom?.name} ต้องการความช่วยเหลือด่วน`}"
                      </p>
                  </div>
              </div>
          </div>

          <div className="mt-6 space-y-3 pb-6">
              <button onClick={handleEmergencyCall} className="w-full bg-red-600 text-white font-bold py-5 rounded-2xl text-2xl shadow-lg animate-bounce flex items-center justify-center">
                  <Phone className="mr-3" /> โทร 1669
              </button>
              <button onClick={() => { window.speechSynthesis.cancel(); setPage('triage'); }} className="w-full bg-gray-100 text-gray-700 font-bold py-4 rounded-2xl border border-gray-200">
                  ยกเลิก / กลับ
              </button>
          </div>
      </div>
  );
};

// --- Main App ---

export default function App() {
  const [page, setPage] = useState('home'); 
  const [selectedSymptom, setSelectedSymptom] = useState(null);
  const [sickSubSymptom, setSickSubSymptom] = useState(null);
  const [notification, setNotification] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const [voices, setVoices] = useState([]);
  const [isCalling, setIsCalling] = useState(false); // Call Mode State
  const [isLoading, setIsLoading] = useState(true);
  
  // New State for Call Stats
  const [callDuration, setCallDuration] = useState(0);
  const [sheetStats, setSheetStats] = useState(null);
  const [showSummary, setShowSummary] = useState(false);

  const audioCache = useRef({});

  // TTS Setup
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
    };
    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000); // 2 seconds splash screen
    return () => clearTimeout(timer);
  }, []);

  const getThaiVoice = () => {
    if (!('speechSynthesis' in window)) return null;
    const allVoices = window.speechSynthesis.getVoices();
    let voice = allVoices.find(v => v.lang === 'th-TH') || allVoices.find(v => v.lang.includes('th')) || allVoices.find(v => v.lang.startsWith('th'));
    return voice;
  };

  // --- GEMINI TTS FUNCTION ---
  const playGeminiTTS = async (text) => {
      // Check cache first
      if (audioCache.current[text]) {
          const audio = new Audio(audioCache.current[text]);
          audio.play();
          return;
      }
      
      try {
          const response = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${GEMINI_API_KEY}`,
              {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                      contents: [{ parts: [{ text: text }] }],
                      generationConfig: {
                          responseModalities: ["AUDIO"],
                          speechConfig: {
                              voiceConfig: {
                                  prebuiltVoiceConfig: { voiceName: "Aoede" } // Female voice
                              }
                          }
                      }
                  })
              }
          );

          const data = await response.json();
          if (data.candidates && data.candidates[0].content.parts[0].inlineData) {
              const base64Audio = data.candidates[0].content.parts[0].inlineData.data;
              const arrayBuffer = base64ToArrayBuffer(base64Audio);
              // Gemini returns PCM 24kHz mono usually. Convert to WAV for browser playback.
              const wavUrl = pcmToWav(arrayBuffer, 24000); 
              
              // Save to cache
              audioCache.current[text] = wavUrl;

              const audio = new Audio(wavUrl);
              audio.play();
          }
      } catch (error) {
          console.error("Gemini TTS Error:", error);
          // Fallback to browser TTS if API fails
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = 'th-TH';
          window.speechSynthesis.speak(utterance);
      }
  };

  const handleSpeak = (id, text) => {
      // Stop previous
      window.speechSynthesis.cancel(); // Stop browser tts just in case
      // Simple toggle logic for loading state could be added here
      setSpeakingId(id);
      playGeminiTTS(text).finally(() => {
          // Reset speaking icon after some time or let it be (since we don't have onEnded easily from Audio object created inside)
          setTimeout(() => setSpeakingId(null), 3000); // Rough timeout reset
      });
  };

  const autoSpeak = (text) => {
      window.speechSynthesis.cancel();
      playGeminiTTS(text);
  };

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Trigger Call Mode UI
  const handleEmergencyCallWithMode = () => {
      setIsCalling(true);
      // Only redirect if not in simulation mode or specific requirement
      window.location.href = `tel:${EMERGENCY_NUMBER}`;
  };

  // Handle End Call logic
  const handleEndCall = async (durationInSeconds) => {
      setIsCalling(false);
      setCallDuration(durationInSeconds);
      setShowSummary(true);

      // Send data to Google Sheet
      if (GOOGLE_SCRIPT_URL) {
          try {
              const response = await fetch(GOOGLE_SCRIPT_URL, {
                  method: 'POST',
                  mode: 'no-cors', // Important for Google Apps Script simple requests
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({ duration: durationInSeconds })
              });
              // Note: no-cors mode doesn't return JSON data, so we simulate success or use a separate GET to fetch stats
              // For this demo, we'll mock the stats return after "sending"
              setTimeout(() => {
                 setSheetStats({ avgDuration: 185, totalCalls: 42 }); // Mock update
              }, 500);

          } catch (error) {
              console.error("Error saving to Google Sheet:", error);
              setSheetStats({ avgDuration: 0, totalCalls: 0 }); 
          }
      } else {
          // Mock data if no URL provided
          setTimeout(() => {
              setSheetStats({ avgDuration: 150, totalCalls: 12 });
          }, 1000);
      }
  };

  // Reset Summary View
  const closeSummary = () => {
      setShowSummary(false);
      setPage('home');
      setSheetStats(null);
  };

  if (isLoading) {
    return (
      <div 
        className="min-h-screen bg-cover bg-center flex items-center justify-center flex-col relative"
        style={{ backgroundImage: `url('${SPLASH_BG}')` }}
      >
         <div className="mb-6 animate-bounce"> 
            <img src={LOGO_URL} alt="Logo" className="w-64 h-auto object-contain rounded-xl shadow-2xl" />
         </div>
         {/* Removed text as per request to match cleaner look with new logo */}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center font-prompt text-gray-800">
      <div className="w-full max-w-md bg-slate-50 min-h-screen shadow-2xl relative flex flex-col">
        {/* Navbar removed as requested */}
        
        {notification && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-lg z-50 transition-all">
            {notification}
          </div>
        )}

        {/* Conditional Rendering of Views */}
        {showSummary ? (
            <CallSummaryView 
                duration={callDuration} 
                setPage={closeSummary} // Reuse setPage to close/reset
                sheetStats={sheetStats}
            />
        ) : isCalling ? (
            <CallModeView 
                selectedSymptom={selectedSymptom || sickSubSymptom} 
                onEndCall={handleEndCall} 
            />
        ) : (
            <>
                {page === 'home' && <HomeView setPage={setPage} showNotification={showNotification} speakingId={speakingId} handleSpeak={handleSpeak} />}
                {page === 'triage' && <TriageView setPage={setPage} setSelectedSymptom={setSelectedSymptom} autoSpeak={autoSpeak} speakingId={speakingId} handleSpeak={handleSpeak} />}
                {page === 'advice' && <AdviceModal selectedSymptom={selectedSymptom} page={page} sickSubSymptom={sickSubSymptom} setPage={setPage} showNotification={showNotification} autoSpeak={autoSpeak} />}
                {page === 'sick_menu' && <SickMenuView setPage={setPage} setSickSubSymptom={setSickSubSymptom} autoSpeak={autoSpeak} />}
                {page === 'cpr_summary' && <CPRSummaryView setPage={setPage} showNotification={showNotification} autoSpeak={autoSpeak} selectedSymptom={selectedSymptom} />}
                {page === 'green_assessment' && (
                  <GreenAssessmentView 
                      setPage={setPage} 
                      autoSpeak={autoSpeak} 
                      setSickSubSymptom={(val) => {
                          setSickSubSymptom(val);
                          setPage('advice');
                      }} 
                      setNotification={showNotification}
                  />
                )}
            </>
        )}
      </div>

      {/* Global CSS */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;700&display=swap');
        .font-prompt { font-family: 'Prompt', sans-serif; }
        @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .animate-slide-up { animation: slide-up 0.3s ease-out forwards; }
        .animate-fade-in-down { animation: fadeInDown 0.5s ease-out; }
        @keyframes fadeInDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}