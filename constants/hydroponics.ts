// Data konstanta untuk tanaman hidroponik

export interface PlantType {
  id: string;
  name: string;
  icon: string;
  difficulty?: 'Mudah' | 'Sedang' | 'Sulit';
  growthDays: number; // total hari sampai panen (hidroponik)
  microgreenDays?: number; // total hari sampai panen khusus metode microgreen
  phases: {
    name: string;
    startDay: number;
    endDay: number;
    color: string;
  }[];
  careSchedule: {
    task: string;
    intervalDays: number;
    icon: string;
  }[];
  recommendedMethods: string[];
  image?: string; // Tautan gambar placeholder
}

export const PLANT_TYPES: PlantType[] = [
  {
    id: 'selada',
    name: 'Selada',
    icon: '🥬',
    difficulty: 'Sedang',
    growthDays: 45,
    microgreenDays: 12, // Selada microgreen: 10–14 hari
    phases: [
      { name: 'Semai', startDay: 0, endDay: 7, color: '#A8E6CF' },
      { name: 'Vegetatif', startDay: 8, endDay: 30, color: '#4CAF50' },
      { name: 'Panen', startDay: 31, endDay: 45, color: '#FF9800' },
    ],
    careSchedule: [
      { task: 'Cek nutrisi', intervalDays: 3, icon: '💧' },
      { task: 'Ganti air', intervalDays: 7, icon: '🔄' },
      { task: 'Cek pH', intervalDays: 2, icon: '🧪' },
      { task: 'Cek kondisi daun', intervalDays: 3, icon: '🍃' },
    ],
    recommendedMethods: ['hidroponik', 'microgreen'],
    image: 'https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?w=500&q=80',
  },
  {
    id: 'kangkung',
    name: 'Kangkung',
    icon: '🌿',
    difficulty: 'Mudah',
    growthDays: 30,
    microgreenDays: 8, // Kangkung microgreen: 7–10 hari (tercepat)
    phases: [
      { name: 'Semai', startDay: 0, endDay: 5, color: '#A8E6CF' },
      { name: 'Vegetatif', startDay: 6, endDay: 20, color: '#4CAF50' },
      { name: 'Panen', startDay: 21, endDay: 30, color: '#FF9800' },
    ],
    careSchedule: [
      { task: 'Cek nutrisi', intervalDays: 3, icon: '💧' },
      { task: 'Ganti air', intervalDays: 5, icon: '🔄' },
      { task: 'Cek pH', intervalDays: 2, icon: '🧪' },
    ],
    recommendedMethods: ['hidroponik', 'microgreen'],
    image: 'https://d1vbn70lmn1nqe.cloudfront.net/prod/wp-content/uploads/2021/11/15081555/Manfaat-Makan-Kangkung-untuk-Kecantikan-dan-Kesehatan-01.jpg',
  },
  {
    id: 'bayam',
    name: 'Bayam',
    icon: '🌱',
    difficulty: 'Mudah',
    growthDays: 35,
    microgreenDays: 10, // Bayam microgreen: 8–12 hari
    phases: [
      { name: 'Semai', startDay: 0, endDay: 7, color: '#A8E6CF' },
      { name: 'Vegetatif', startDay: 8, endDay: 25, color: '#4CAF50' },
      { name: 'Panen', startDay: 26, endDay: 35, color: '#FF9800' },
    ],
    careSchedule: [
      { task: 'Cek nutrisi', intervalDays: 3, icon: '💧' },
      { task: 'Ganti air', intervalDays: 7, icon: '🔄' },
      { task: 'Cek pH', intervalDays: 2, icon: '🧪' },
      { task: 'Cek kondisi daun', intervalDays: 4, icon: '🍃' },
    ],
    recommendedMethods: ['hidroponik', 'microgreen'],
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80',
  },
  {
    id: 'tomat',
    name: 'Tomat',
    icon: '🍅',
    difficulty: 'Sulit',
    growthDays: 90,
    phases: [
      { name: 'Semai', startDay: 0, endDay: 14, color: '#A8E6CF' },
      { name: 'Vegetatif', startDay: 15, endDay: 45, color: '#4CAF50' },
      { name: 'Berbunga', startDay: 46, endDay: 65, color: '#E91E63' },
      { name: 'Berbuah', startDay: 66, endDay: 80, color: '#FF5722' },
      { name: 'Panen', startDay: 81, endDay: 90, color: '#FF9800' },
    ],
    careSchedule: [
      { task: 'Cek nutrisi', intervalDays: 2, icon: '💧' },
      { task: 'Ganti air', intervalDays: 7, icon: '🔄' },
      { task: 'Cek pH', intervalDays: 2, icon: '🧪' },
      { task: 'Pangkas tunas', intervalDays: 7, icon: '✂️' },
      { task: 'Cek kondisi daun', intervalDays: 3, icon: '🍃' },
    ],
    recommendedMethods: ['hidroponik'],
    image: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=500&q=80',
  },
  {
    id: 'cabai',
    name: 'Cabai',
    icon: '🌶️',
    difficulty: 'Sulit',
    growthDays: 100,
    phases: [
      { name: 'Semai', startDay: 0, endDay: 14, color: '#A8E6CF' },
      { name: 'Vegetatif', startDay: 15, endDay: 50, color: '#4CAF50' },
      { name: 'Berbunga', startDay: 51, endDay: 70, color: '#E91E63' },
      { name: 'Berbuah', startDay: 71, endDay: 90, color: '#FF5722' },
      { name: 'Panen', startDay: 91, endDay: 100, color: '#FF9800' },
    ],
    careSchedule: [
      { task: 'Cek nutrisi', intervalDays: 2, icon: '💧' },
      { task: 'Ganti air', intervalDays: 7, icon: '🔄' },
      { task: 'Cek pH', intervalDays: 2, icon: '🧪' },
      { task: 'Cek kondisi daun', intervalDays: 3, icon: '🍃' },
    ],
    recommendedMethods: ['hidroponik'],
    image: 'https://unair.ac.id/wp-content/uploads/2021/10/Foto-oleh-The-Sport-Review.jpg',
  },
  {
    id: 'pakcoy',
    name: 'Pak Choy',
    icon: '🥗',
    difficulty: 'Mudah',
    growthDays: 40,
    microgreenDays: 12, // Pak Choy microgreen: 10–14 hari
    phases: [
      { name: 'Semai', startDay: 0, endDay: 7, color: '#A8E6CF' },
      { name: 'Vegetatif', startDay: 8, endDay: 30, color: '#4CAF50' },
      { name: 'Panen', startDay: 31, endDay: 40, color: '#FF9800' },
    ],
    careSchedule: [
      { task: 'Cek nutrisi', intervalDays: 3, icon: '💧' },
      { task: 'Ganti air', intervalDays: 7, icon: '🔄' },
      { task: 'Cek pH', intervalDays: 2, icon: '🧪' },
    ],
    recommendedMethods: ['hidroponik', 'microgreen'],
    image: 'https://static.vecteezy.com/system/resources/previews/035/284/686/large_2x/organic-and-fresh-bok-choy-or-pak-choi-or-pok-choi-vegetables-photo.jpg',
  },
];

export const HYDROPONIC_METHODS = [
  { id: 'hidroponik', name: 'Hidroponik', icon: '💧', description: 'Butuh ruang lebih besar', detailedDescription: 'Butuh ruang lebih besar, bisa dipanen berkali-kali, tingkat kesulitan sedang, waktu panen 2-4 minggu, ukuran tanaman lebih besar.' },
  { id: 'microgreen', name: 'Microgreen', icon: '🌱', description: 'Ruang kecil sudah cukup', detailedDescription: 'Ruang kecil sudah cukup, sekali panen, tingkat kesulitan mudah, waktu panen 7 hari, ukuran tanaman kecil.' },
];

export const LEAF_CONDITIONS = [
  { id: 'green', label: 'Hijau Segar', color: '#4CAF50', status: 'normal' as const },
  { id: 'light_green', label: 'Hijau Muda', color: '#8BC34A', status: 'normal' as const },
  { id: 'yellowing', label: 'Menguning', color: '#FFC107', status: 'warning' as const },
  { id: 'brown_spots', label: 'Bercak Coklat', color: '#795548', status: 'warning' as const },
  { id: 'wilting', label: 'Layu', color: '#FF9800', status: 'warning' as const },
  { id: 'brown', label: 'Coklat/Kering', color: '#8D6E63', status: 'critical' as const },
  { id: 'black_spots', label: 'Bercak Hitam', color: '#424242', status: 'critical' as const },
];

export const GENERAL_CONDITIONS = [
  { id: 'healthy', label: 'Sehat', icon: '✅' },
  { id: 'growing_well', label: 'Tumbuh Baik', icon: '📈' },
  { id: 'slow_growth', label: 'Pertumbuhan Lambat', icon: '📉' },
  { id: 'pest_detected', label: 'Ada Hama', icon: '🐛' },
  { id: 'root_problem', label: 'Masalah Akar', icon: '🌱' },
  { id: 'nutrient_issue', label: 'Masalah Nutrisi', icon: '⚠️' },
];

export const HYDROPONIC_GUIDES = [
  {
    id: '1',
    title: 'Apa itu Hidroponik?',
    icon: '🌱',
    content: 'Hidroponik adalah metode bercocok tanam tanpa menggunakan tanah sebagai media tanam. Tanaman ditanam menggunakan larutan mineral dalam air sebagai sumber nutrisi. Metode ini sangat efisien dan cocok untuk lahan terbatas.',
    tips: [
      'Cocok untuk area perkotaan dengan lahan terbatas',
      'Pertumbuhan tanaman lebih cepat dibanding media tanah',
      'Hemat air hingga 90% dibanding pertanian konvensional',
      'Hasil panen lebih bersih dan bebas pestisida',
    ],
  },
  {
    id: '2',
    title: 'Memilih Metode yang Tepat',
    icon: '🔧',
    content: 'Ada beberapa metode hidroponik yang bisa dipilih sesuai kebutuhan dan budget. Untuk pemula, metode Wick atau Kratky sangat direkomendasikan karena sederhana dan tidak memerlukan pompa.',
    tips: [
      'Pemula: Mulai dengan Wick System atau Kratky',
      'Menengah: Coba NFT atau DFT untuk hasil optimal',
      'Budget rendah: Kratky hanya butuh wadah dan netpot',
      'Skala besar: NFT paling efisien untuk produksi massal',
    ],
  },
  {
    id: '3',
    title: 'Nutrisi & pH yang Ideal',
    icon: '🧪',
    content: 'Nutrisi dan pH air adalah kunci keberhasilan hidroponik. Gunakan nutrisi AB Mix yang sudah banyak tersedia di pasaran. pH ideal untuk kebanyakan tanaman hidroponik adalah 5.5-6.5.',
    tips: [
      'pH ideal: 5.5 - 6.5 untuk sebagian besar tanaman',
      'PPM nutrisi: 800-1200 untuk sayuran daun',
      'Ganti larutan nutrisi setiap 1-2 minggu',
      'Gunakan pH meter digital untuk akurasi',
      'Air PAM perlu didiamkan 24 jam sebelum digunakan',
    ],
  },
  {
    id: '4',
    title: 'Pencahayaan yang Tepat',
    icon: '☀️',
    content: 'Tanaman hidroponik membutuhkan cahaya yang cukup untuk fotosintesis. Idealnya 6-8 jam sinar matahari langsung. Jika indoor, gunakan grow light LED.',
    tips: [
      'Outdoor: Minimal 6 jam sinar matahari langsung',
      'Indoor: Gunakan grow light LED 12-16 jam/hari',
      'Jarak lampu ke tanaman: 15-30 cm',
      'Sayuran daun butuh cahaya lebih sedikit dari buah',
    ],
  },
  {
    id: '5',
    title: 'Mengenali Masalah Tanaman',
    icon: '🔍',
    content: 'Mengenali tanda-tanda masalah pada tanaman sangat penting untuk penanganan dini. Perhatikan warna daun, bentuk batang, dan kondisi akar secara rutin.',
    tips: [
      'Daun menguning: Kemungkinan kekurangan nitrogen',
      'Ujung daun coklat: Kemungkinan nutrisi terlalu pekat',
      'Daun layu: Cek suhu air dan sirkulasi oksigen',
      'Akar coklat/berlendir: Kemungkinan root rot',
      'Pertumbuhan lambat: Cek pH dan kadar nutrisi',
    ],
  },
];

// Warna tema aplikasi (Sage Green - Light Theme)
export const COLORS = {
  primary: '#587C71', // Sage Green
  primaryLight: '#728B78',
  primaryDark: '#4A6B60',
  secondary: '#9FB8C6',
  accent: '#FF9800',
  background: '#FAFAFA', // Light Background
  surface: '#FFFFFF', 
  surfaceLight: '#F0F5F2',
  card: '#FFFFFF', 
  text: '#1A1D1E', // Dark Text
  textSecondary: '#334145',
  textMuted: '#8A9A92',
  border: '#EBF0EC', // Light Border
  success: '#4CAF50',
  warning: '#FF9800',
  danger: '#F44336',
  info: '#2196F3',
  white: '#FFFFFF',
  gradientStart: '#E8EFE3',
  gradientEnd: '#B6C4AD',
};
