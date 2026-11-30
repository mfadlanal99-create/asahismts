import { registerSimulatorTranslations } from '../../i18n/simulatorRegistry';

registerSimulatorTranslations('cam-follower', {
  id: {
    title: 'Kinematika Cam & Follower (Eksentrik, Pir, Hati, Siput)',
    shortTitle: 'Cam & Follower',
    description:
      'Simulator mekanisme cam dan roller follower interaktif. Analisis profil eksentrik SHM, pir dwell-naik-turun, hati kecepatan konstan, dan cam jatuh siput dengan diagram gerak s(θ), v(θ), sudut tekan α, gaya pegas, dan torsi penggerak.',
    explore: [
      {
        title: 'Kinematika Cam & Diagram Perpindahan s(θ)',
        summary:
          'Mekanisme cam mengubah gerak rotasi kontinu menjadi gerak translasi bolak-balik pada follower sesuai kontur radial r(θ) = R_b + s(θ). Kecepatan follower sebanding dengan kemiringan kurva angkat (ds/dθ) dikalikan kecepatan sudut ω.',
        equations: [
          {
            label: 'Kontur Polar Cam',
            formula: 'r(θ) = R_b + s(θ)',
            note: 'R_b = jari-jari lingkaran dasar (mm), s(θ) = angkatan follower (mm).',
          },
          {
            label: 'Kecepatan & Percepatan Follower',
            formula: 'v(θ) = (ds/dθ) · ω,   a(θ) = (d²s/dθ²) · ω²',
            note: 'ω = 2π·RPM / 60 (rad/s).',
          },
        ],
        workedExample: {
          title: 'Kecepatan Maksimum Cam Eksentrik SHM',
          given: [
            'Langkah maksimum H = 24 mm',
            'Kecepatan sudut poros cam ω = 10 rad/s',
          ],
          steps: [
            'Untuk cam eksentrik SHM: s(θ) = 0.5·H·(1 - cos θ).',
            'Turunan pertama maksimum terjadi pada θ = 90°: (ds/dθ)_max = 0.5·H = 12 mm/rad.',
            'Kalikan dengan ω: v_max = 12 mm/rad × 10 rad/s = 120 mm/s.',
          ],
          answer: 'v_max = 120 mm/s',
        },
      },
      {
        title: 'Sudut Tekan (α), Gaya Pegas & Torsi Penggerak',
        summary:
          'Sudut tekan α adalah sudut antara arah gerak follower dan garis normal pada titik kontak cam-roller. Menjaga α ≤ 30° mencegah kemacetan (jamming) dan keausan berlebih pada bushing pemandu.',
        equations: [
          {
            label: 'Sudut Tekan',
            formula: 'tan(α) = (ds/dθ) / (R_b + R_r + s(θ))',
            note: 'R_r = jari-jari roller follower (mm). Disarankan α_max ≤ 30°.',
          },
          {
            label: 'Gaya Kontak Normal & Torsi Poros',
            formula: 'F_n = F_spring / cos(α),   T = F_spring · (ds/dθ)',
            note: 'F_spring = F_preload + k · s(θ).',
          },
        ],
      },
    ],
    practice: [
      {
        id: 'cam-p1',
        prompt:
          'Sebuah cam eksentrik SHM memiliki langkah maksimum H = 24 mm dan berputar pada ω = 10 rad/s. Berapakah kecepatan maksimum follower (mm/s)?',
        hint: 'Untuk gerak SHM, v_max = 0.5 × H × ω.',
        solutionSteps: [
          '(ds/dθ)_max = 0.5 × 24 mm = 12 mm/rad.',
          'v_max = 12 × 10 = 120 mm/s.',
        ],
      },
      {
        id: 'cam-p2',
        prompt:
          'Pada suatu sudut cam, kemiringan kurva angkat ds/dθ = 18 mm/rad dan jari-jari pitch R_p = R_b + R_r + s = 54 mm. Berapakah sudut tekan α (derajat)?',
        hint: 'Gunakan α = arctan((ds/dθ) / R_p).',
        solutionSteps: [
          'tan(α) = 18 / 54 = 0.3333.',
          'α = arctan(0.3333) ≈ 18.4°.',
        ],
      },
      {
        id: 'cam-p3',
        prompt:
          'Pegas pengembali memiliki gaya awal 15 N dan kekakuan k = 6 N/mm. Saat angkatan s = 20 mm dan sudut tekan α = 0°, berapakah gaya kontak normal F_n (N)?',
        hint: 'F_spring = F_preload + k × s, dan F_n = F_spring / cos(0°).',
        solutionSteps: [
          'F_spring = 15 + 6 × 20 = 135 N.',
          'Karena cos(0°) = 1, F_n = 135 N.',
        ],
      },
      {
        id: 'cam-p4',
        prompt:
          'Jika gaya pegas F_spring = 150 N dan kemiringan cam ds/dθ = 12 mm/rad (0.012 m/rad), berapakah torsi penggerak sesaat T (N·m)?',
        hint: 'T = F_spring × (ds/dθ dalam m/rad).',
        solutionSteps: [
          'Konversi ds/dθ = 12 mm/rad = 0.012 m/rad.',
          'T = 150 N × 0.012 m/rad = 1.80 N·m.',
        ],
      },
    ],
    quiz: [
      {
        id: 'cam-q1',
        question: 'Apa yang terjadi jika sudut tekan α terlalu besar (misalnya > 35°)?',
        options: [
          'Gaya samping pada pemandu follower meningkat drastis dan berisiko macet (jamming)',
          'Langkah maksimum H otomatis menjadi nol',
          'Kecepatan sudut ω meningkat dua kali lipat',
          'Pegas pengembali tidak lagi diperlukan',
        ],
        explanation:
          'Sudut tekan yang besar memperbesar komponen gaya samping F_n·sin(α) pada bushing pemandu, meningkatkan gesekan dan risiko macet.',
      },
      {
        id: 'cam-q2',
        question: 'Manakah profil cam yang memiliki periode diam (dwell) di bagian bawah?',
        options: [
          'Cam Eksentrik',
          'Cam Pir (Dwell-Rise-Fall)',
          'Cam Hati (Kecepatan Konstan)',
          'Semua profil cam',
        ],
        explanation:
          'Cam Pir mempertahankan jari-jari konstan (diam) selama setengah putaran sebelum naik dan turun secara sikloidal.',
      },
      {
        id: 'cam-q3',
        question: 'Bagaimana cara memperkecil sudut tekan maksimum tanpa mengubah langkah H?',
        options: [
          'Memperkecil jari-jari lingkaran dasar R_b',
          'Memperbesar jari-jari lingkaran dasar R_b',
          'Meningkatkan kekakuan pegas k',
          'Mengurangi RPM cam',
        ],
        explanation:
          'Karena tan(α) = (ds/dθ) / (R_b + R_r + s), memperbesar R_b memperbesar penyebut sehingga sudut tekan α mengecil.',
      },
      {
        id: 'cam-q4',
        question: 'Pada cam kecepatan konstan (Heart cam), di mana kecepatan follower bernilai konstan?',
        options: [
          'Sepanjang fase naik dan fase turun (kecuali titik balik)',
          'Hanya pada puncak angkatan',
          'Hanya pada sudut 0°',
          'Tidak pernah konstan',
        ],
        explanation:
          'Kurva angkat linier menghasilkan turunan ds/dθ yang konstan sehingga kecepatan translasi follower konstan pada setiap fase.',
      },
      {
        id: 'cam-q5',
        question: 'Mengapa pegas pengembali diperlukan pada follower tipe roller non-positif?',
        options: [
          'Untuk menjaga kontak antara roller dan permukaan cam saat fase turun/deselerasi',
          'Untuk mengubah arah putaran poros cam',
          'Untuk mengurangi jari-jari lingkaran dasar',
          'Untuk menghilangkan torsi poros cam',
        ],
        explanation:
          'Tanpa pegas pengembali, inersia follower saat deselerasi atau fase turun dapat membuat roller terlepas (cam jump) dari permukaan cam.',
      },
    ],
  },
  ja: {
    title: 'カム・フォロワー運動学シミュレーター',
    shortTitle: 'カム・フォロワー',
    description:
      '偏心・洋ナシ・ハート・うずまきカムの極座標輪郭、フォロワー変位 s(θ)、速度 v(θ)、圧力角 α、駆動トルクをリアルタイムに可視化するCADグレード物理シミュレーター。',
  },
});
