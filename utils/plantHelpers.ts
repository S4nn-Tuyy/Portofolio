// Utility functions untuk kalkulasi tanaman

import { PLANT_TYPES, LEAF_CONDITIONS } from '../constants/hydroponics';

export interface Plant {
  id: string;
  name: string;
  typeId: string;
  methodId: string;
  plantedDate: string; // ISO date string
  notes: string;
  photoUri?: string;
  conditions: PlantCondition[];
  status: 'normal' | 'warning' | 'critical' | 'harvested';
  harvestWeight?: number;
  harvestDate?: string;
}

export interface PlantCondition {
  id: string;
  date: string;
  height?: number;
  leafColor: string;
  generalCondition: string;
  notes: string;
  photoUri?: string;
  aiAnalysis?: AIAnalysisResult;
}

export interface AIAnalysisResult {
  condition: string;
  confidence: number;
  possibleCauses: string[];
  recommendations: string[];
}

export interface Reminder {
  id: string;
  plantId: string;
  plantName: string;
  task: string;
  icon: string;
  dueDate: string;
  completed: boolean;
}

// Hitung umur tanaman dalam hari
export function getPlantAge(plantedDate: string): number {
  const planted = new Date(plantedDate);
  const now = new Date();
  const diff = now.getTime() - planted.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

// Dapatkan fase pertumbuhan saat ini
export function getCurrentPhase(typeId: string, plantedDate: string) {
  const plantType = PLANT_TYPES.find(p => p.id === typeId);
  if (!plantType) return null;
  
  const age = getPlantAge(plantedDate);
  const phase = plantType.phases.find(p => age >= p.startDay && age <= p.endDay);
  
  if (!phase) {
    // Sudah melebihi siklus
    return plantType.phases[plantType.phases.length - 1];
  }
  
  return phase;
}

// Hitung progress pertumbuhan (0-100%)
export function getGrowthProgress(typeId: string, plantedDate: string): number {
  const plantType = PLANT_TYPES.find(p => p.id === typeId);
  if (!plantType) return 0;
  
  const age = getPlantAge(plantedDate);
  const progress = Math.min(100, (age / plantType.growthDays) * 100);
  return Math.round(progress);
}

// Format tanggal ke Indonesia
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

// Format tanggal pendek
export function formatDateShort(dateString: string): string {
  const date = new Date(dateString);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${date.getDate()} ${months[date.getMonth()]}`;
}

// Generate reminder berdasarkan jadwal perawatan tanaman dan kondisi kesehatan terkini
export function generateReminders(plant: Plant): Reminder[] {
  const plantType = PLANT_TYPES.find(p => p.id === plant.typeId);
  if (!plantType) return [];
  
  const reminders: Reminder[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // 1. Tambahkan tugas perawatan rutin terjadwal
  plantType.careSchedule.forEach((schedule) => {
    const plantedDate = new Date(plant.plantedDate);
    const age = getPlantAge(plant.plantedDate);
    
    // Cari tanggal reminder terdekat
    let nextDue = new Date(plantedDate);
    let daysSincePlant = 0;
    
    while (daysSincePlant <= age + schedule.intervalDays) {
      daysSincePlant += schedule.intervalDays;
      nextDue = new Date(plantedDate);
      nextDue.setDate(nextDue.getDate() + daysSincePlant);
      
      if (nextDue >= today) break;
    }
    
    reminders.push({
      id: `${plant.id}_${schedule.task}_${nextDue.toISOString()}`,
      plantId: plant.id,
      plantName: plant.name,
      task: schedule.task,
      icon: schedule.icon,
      dueDate: nextDue.toISOString(),
      completed: false,
    });
  });

  // 2. Tambahkan TUGAS DARURAT dinamis jika kondisi tanaman tidak sehat / sakit!
  const latestCondition = plant.conditions && plant.conditions.length > 0 
    ? plant.conditions[plant.conditions.length - 1] 
    : null;

  if (latestCondition) {
    const { leafColor, generalCondition } = latestCondition;

    // A. Masalah Nutrisi / Daun Menguning (Klorosis)
    if (leafColor === 'yellowing' || generalCondition === 'nutrient_issue') {
      reminders.push({
        id: `${plant.id}_koreksi_nutrisi_${today.toISOString()}`,
        plantId: plant.id,
        plantName: plant.name,
        task: 'Koreksi Nutrisi AB Mix & pH Air (Gejala Menguning)',
        icon: '🧪',
        dueDate: today.toISOString(),
        completed: false,
      });
    }

    // B. Masalah Bercak Jamur / Daun Coklat/Hitam
    if (leafColor === 'brown_spots' || leafColor === 'black_spots') {
      reminders.push({
        id: `${plant.id}_fungisida_${today.toISOString()}`,
        plantId: plant.id,
        plantName: plant.name,
        task: 'Potong Daun Terinfeksi & Semprot Fungisida Organik',
        icon: '✂️',
        dueDate: today.toISOString(),
        completed: false,
      });
    }

    // C. Masalah Kekeringan / Daun Layu / Kering
    if (leafColor === 'wilting' || leafColor === 'brown') {
      reminders.push({
        id: `${plant.id}_layu_${today.toISOString()}`,
        plantId: plant.id,
        plantName: plant.name,
        task: 'Cek Suhu Wadah & Tambah Sirkulasi Oksigen (Gejala Layu)',
        icon: '💦',
        dueDate: today.toISOString(),
        completed: false,
      });
    }

    // D. Serangan Hama Kutu / Ulat
    if (generalCondition === 'pest_detected') {
      reminders.push({
        id: `${plant.id}_hama_${today.toISOString()}`,
        plantId: plant.id,
        plantName: plant.name,
        task: 'Semprot Pestisida Nabati & Bersihkan Kutu Daun',
        icon: '🐛',
        dueDate: today.toISOString(),
        completed: false,
      });
    }

    // E. Pembusukan Akar (Root Rot)
    if (generalCondition === 'root_problem') {
      reminders.push({
        id: `${plant.id}_akar_${today.toISOString()}`,
        plantId: plant.id,
        plantName: plant.name,
        task: 'Cuci Akar Berlendir & Ganti Air Penampung Total',
        icon: '🌱',
        dueDate: today.toISOString(),
        completed: false,
      });
    }
  }
  
  return reminders;
}

// Simulasi analisis AI
export function simulateAIAnalysis(leafColor: string, generalCondition: string): AIAnalysisResult {
  const leafInfo = LEAF_CONDITIONS.find(l => l.id === leafColor);
  
  if (!leafInfo || leafInfo.status === 'normal') {
    return {
      condition: 'Tanaman dalam kondisi sehat',
      confidence: 0.92,
      possibleCauses: [],
      recommendations: [
        'Pertahankan jadwal perawatan saat ini',
        'Terus pantau pertumbuhan tanaman',
        'Pastikan nutrisi dan pH tetap stabil',
      ],
    };
  }
  
  if (leafInfo.status === 'warning') {
    const causes: Record<string, string[]> = {
      yellowing: ['Kekurangan nitrogen', 'pH air terlalu tinggi', 'Nutrisi tidak seimbang'],
      brown_spots: ['Kelebihan nutrisi', 'Jamur pada daun', 'Kekurangan kalsium'],
      wilting: ['Suhu air terlalu tinggi', 'Kekurangan oksigen di akar', 'Root rot tahap awal'],
    };
    
    const recs: Record<string, string[]> = {
      yellowing: ['Tambahkan nutrisi nitrogen (A-Mix)', 'Cek dan sesuaikan pH ke 5.5-6.5', 'Ganti larutan nutrisi baru'],
      brown_spots: ['Kurangi konsentrasi nutrisi', 'Semprot fungisida organik', 'Tambahkan kalsium'],
      wilting: ['Turunkan suhu air ke 18-22°C', 'Tambahkan aerator', 'Cek kondisi akar'],
    };
    
    return {
      condition: `Terdeteksi masalah: ${leafInfo.label}`,
      confidence: 0.78,
      possibleCauses: causes[leafColor] || ['Kondisi tanaman perlu perhatian'],
      recommendations: recs[leafColor] || ['Periksa nutrisi dan pH air', 'Konsultasi dengan ahli'],
    };
  }
  
  // Critical
  return {
    condition: `Kondisi kritis: ${leafInfo.label}`,
    confidence: 0.85,
    possibleCauses: [
      'Penyakit tanaman serius',
      'Kerusakan akar (root rot)',
      'Nutrisi sangat tidak seimbang',
      'Serangan hama berat',
    ],
    recommendations: [
      '⚠️ Segera ganti larutan nutrisi',
      'Potong bagian tanaman yang rusak',
      'Cek dan bersihkan akar dari lendir',
      'Tambahkan fungisida/bakterisida',
      'Pertimbangkan untuk memulai tanaman baru jika tidak membaik',
    ],
  };
}

// Ekstraksi AI dari gambar menggunakan Google Gemini Vision
const GEMINI_API_KEY = 'AIzaSyBEmYdlyv1QmeHZYA4kNibN32P8noOjE2A';

export async function analyzeLeafImage(imageUri: string, base64Image?: string | null, expectedPlantName?: string): Promise<{
  leafColorId: string;
  generalConditionId: string;
  analysis: AIAnalysisResult;
}> {
  if (!base64Image) {
    console.warn('Base64 image missing, using fallback simulation');
    return fallbackSimulation();
  }

  const prompt = `Anda adalah seorang pakar botani dan ahli pertanian hidroponik.
Tugas Anda adalah menganalisis foto daun atau tanaman hidroponik ini.

1. PERTAMA, verifikasi apakah gambar ini memuat unsur daun atau tanaman.
2. Jika gambar ini SECARA JELAS BUKAN gambar tanaman sama sekali (misal: wajah manusia, hewan peliharaan, benda mati seperti keyboard/laptop, dll), Anda HARUS mengatur "isExpectedPlant" menjadi false dan berikan alasan singkat di "condition" (contoh: "Gambar ini adalah seekor kucing, bukan tanaman.").
3. Jika gambar tersebut ADALAH tanaman (tidak peduli jenisnya apa, apakah dia sehat, layu, atau bahkan sudah mati kekeringan), atur "isExpectedPlant" menjadi true dan WAJIB lakukan analisis untuk memberitahu pengguna tentang kondisi kesehatannya saat ini.

Berdasarkan foto, pilih SATU opsi paling tepat untuk 'leafColorId' dari daftar berikut:
- "green" (Hijau Segar / Sehat)
- "light_green" (Hijau Muda)
- "yellowing" (Menguning / Klorosis)
- "brown_spots" (Bercak Coklat)
- "wilting" (Layu)
- "brown" (Coklat / Kering)
- "black_spots" (Bercak Hitam)

Pilih SATU opsi paling tepat untuk 'generalConditionId' dari daftar berikut:
- "healthy" (Sehat)
- "growing_well" (Tumbuh Baik)
- "slow_growth" (Pertumbuhan Lambat)
- "pest_detected" (Ada Hama)
- "root_problem" (Masalah Akar)
- "nutrient_issue" (Masalah Nutrisi)

Berikan juga:
1. "condition": Deskripsi singkat kondisi
2. "confidence": Angka desimal antara 0.0 sampai 1.0 yang menunjukkan tingkat keyakinan Anda
3. "possibleCauses": Array string berisi 1-3 kemungkinan penyebab masalah (atau kosong jika sehat)
4. "recommendations": Array string berisi 1-3 saran tindakan perbaikan atau perawatan

Anda HARUS merespon HANYA dengan format JSON murni yang valid tanpa tambahan teks markdown apapun, seperti contoh berikut:
{
  "isExpectedPlant": true,
  "leafColorId": "yellowing",
  "generalConditionId": "nutrient_issue",
  "condition": "Terdeteksi Masalah: Daun Menguning (Klorosis)",
  "confidence": 0.92,
  "possibleCauses": ["Kekurangan nutrisi Nitrogen", "pH air larutan terlalu tinggi"],
  "recommendations": ["Tambahkan takaran nutrisi AB Mix daun", "Turunkan pH air ke kisaran 5.5 - 6.5"]
}`;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: 'image/jpeg',
                  data: base64Image
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          response_mime_type: "application/json",
        }
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('Gemini Error:', data);
      throw new Error(data.error?.message || 'Gagal menganalisis gambar dengan Gemini');
    }

    let jsonText = data.candidates[0].content.parts[0].text;
    jsonText = jsonText.replace(/```json/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(jsonText);

    if (parsed.isExpectedPlant === false) {
      return {
        leafColorId: '',
        generalConditionId: '',
        analysis: {
          condition: parsed.condition || `Gambar ini tidak terdeteksi sebagai tanaman ${expectedPlantName || ''}.`,
          confidence: parsed.confidence || 1.0,
          possibleCauses: [],
          recommendations: ['Harap unggah foto daun atau tanaman yang jelas agar AI dapat menganalisis.']
        }
      };
    }

    return {
      leafColorId: parsed.leafColorId || 'green',
      generalConditionId: parsed.generalConditionId || 'healthy',
      analysis: {
        condition: parsed.condition || 'Dianalisis oleh AI',
        confidence: parsed.confidence || 0.85,
        possibleCauses: parsed.possibleCauses || [],
        recommendations: parsed.recommendations || []
      }
    };

  } catch (error: any) {
    console.error('AI Analysis Failed:', error);
    return fallbackSimulation();
  }
}

function fallbackSimulation(): { leafColorId: string, generalConditionId: string, analysis: AIAnalysisResult } {
  const rand = Math.random();
  let leafColorId = 'green';
  let generalConditionId = 'healthy';

  if (rand > 0.85) {
    leafColorId = 'brown'; generalConditionId = 'root_problem';
  } else if (rand > 0.6) {
    leafColorId = 'yellowing'; generalConditionId = 'nutrient_issue';
  }

  const analysis = simulateAIAnalysis(leafColorId, generalConditionId);
  analysis.condition = "[MOCK] " + analysis.condition;
  analysis.confidence = 0.75 + (Math.random() * 0.23);

  return { leafColorId, generalConditionId, analysis };
}

// Determine plant status from conditions
export function determineStatus(leafColor: string, generalCondition: string): 'normal' | 'warning' | 'critical' {
  const leafInfo = LEAF_CONDITIONS.find(l => l.id === leafColor);
  
  if (generalCondition === 'pest_detected' || generalCondition === 'root_problem') {
    return 'warning';
  }
  if (generalCondition === 'nutrient_issue') {
    return 'warning';
  }
  
  return (leafInfo?.status as 'normal' | 'warning' | 'critical') || 'normal';
}

// Generate unique ID
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export interface GuideStep {
  id: string;
  day: number;
  date: string; // ISO String
  title: string;
  description: string;
  isCompleted: boolean;
  isToday: boolean;
  type: 'milestone' | 'action';
  icon: string;
}

export function generateCultivationGuide(plant: Plant): GuideStep[] {
  // Import here to avoid circular dependency issues if constants change
  const { PLANT_TYPES, HYDROPONIC_METHODS } = require('../constants/hydroponics');
  
  const plantType = PLANT_TYPES.find((p: any) => p.id === plant.typeId);
  const method = HYDROPONIC_METHODS.find((m: any) => m.id === plant.methodId);
  if (!plantType || !method) return [];

  const age = getPlantAge(plant.plantedDate);
  const plantedDate = new Date(plant.plantedDate);
  plantedDate.setHours(0,0,0,0);
  
  const today = new Date();
  today.setHours(0,0,0,0);

  const steps: GuideStep[] = [];

  // Day 0: Persiapan
  steps.push({
    id: 'day_0',
    day: 0,
    date: plantedDate.toISOString(),
    title: `Persiapan Sistem ${method.name.split('(')[0].trim()}`,
    description: method.id === 'kratky' ? 'Siapkan wadah penampung non-transparan (cat/lakban hitam) agar lumut tidak tumbuh. Buat lubang untuk netpot.' : 
                 method.id === 'wick' ? 'Siapkan wadah penampung dan potong kain flanel sebagai sumbu. Pastikan sumbu menyentuh dasar wadah.' :
                 'Pastikan pompa berfungsi dengan baik, cek aliran air dan pastikan tidak ada kebocoran pada sistem pipa/wadah.',
    isCompleted: age > 0,
    isToday: age === 0,
    type: 'milestone',
    icon: '🛠️'
  });

  // Day 1: Semai
  const day1Date = new Date(plantedDate);
  day1Date.setDate(day1Date.getDate() + 1);
  steps.push({
    id: 'day_1',
    day: 1,
    date: day1Date.toISOString(),
    title: `Semai Benih ${plant.name}`,
    description: 'Basahi rockwool, buat lubang tanam kecil, dan masukkan benih. Simpan di tempat teduh selama 1-2 hari sampai pecah benih (sprout).',
    isCompleted: age > 1,
    isToday: age === 1,
    type: 'milestone',
    icon: '🌱'
  });

  // Loop through days 2 to growthDays
  for (let d = 2; d <= plantType.growthDays; d++) {
    const stepDate = new Date(plantedDate);
    stepDate.setDate(stepDate.getDate() + d);
    const isCompleted = age > d;
    const isToday = age === d;
    
    // Check for phase change
    const currentPhase = plantType.phases.find((p: any) => p.startDay === d);
    if (currentPhase) {
      let desc = '';
      if (currentPhase.name.toLowerCase().includes('vegetatif')) {
        desc = 'Tanaman mulai membutuhkan nutrisi penuh. Pindahkan semaian ke sistem hidroponik utama. Beri nutrisi AB Mix dengan PPM sekitar 800-1000.';
      } else if (currentPhase.name.toLowerCase().includes('bunga') || currentPhase.name.toLowerCase().includes('buah')) {
        desc = 'Fase generatif dimulai. Ganti nutrisi ke racikan khusus bunga/buah (jika ada) dan naikkan PPM sesuai kebutuhan.';
      } else if (currentPhase.name.toLowerCase().includes('panen')) {
        desc = 'Tanaman sudah siap dipanen! Hentikan pemberian nutrisi (gunakan air putih saja) 2-3 hari sebelum panen untuk membuang sisa residu pupuk.';
      }

      steps.push({
        id: `phase_${d}`,
        day: d,
        date: stepDate.toISOString(),
        title: `Fase Baru: ${currentPhase.name}`,
        description: desc || `Memasuki fase ${currentPhase.name}. Terus pantau pertumbuhan tanaman.`,
        isCompleted,
        isToday,
        type: 'milestone',
        icon: '⭐'
      });
    }

    // Check for care schedule actions
    const dailyActions: string[] = [];
    plantType.careSchedule.forEach((care: any) => {
      if (d % care.intervalDays === 0) {
        dailyActions.push(`${care.icon} ${care.task}`);
      }
    });

    if (dailyActions.length > 0) {
      steps.push({
        id: `action_${d}`,
        day: d,
        date: stepDate.toISOString(),
        title: `Perawatan Rutin`,
        description: dailyActions.join('\\n'),
        isCompleted,
        isToday,
        type: 'action',
        icon: '📋'
      });
    }
  }

  return steps;
}

