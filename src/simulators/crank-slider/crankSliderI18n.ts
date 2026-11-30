import { registerSimulatorTranslations } from '../../i18n/simulatorRegistry';

registerSimulatorTranslations('crank-slider', {
  id: {
    title: 'Mekanisme Engkol-Peluncur & Gerak Bolak-Balik',
    shortTitle: 'Engkol-Peluncur',
    description:
      'Analisis kinematika mekanisme engkol-peluncur sebaris (in-line), offset quick-return, dan Scotch yoke: posisi piston, kecepatan, percepatan, sudut miring batang hubung, gaya dinding silinder, dan torsi poros engkol.',
    explore: [
      {
        title: 'Kinematika Engkol-Peluncur & Rasio Batang Hubung (λ)',
        summary:
          'Mekanisme engkol-peluncur mengubah gerak rotasi poros engkol berjari-jari r menjadi gerak translasi bolak-balik piston melalui batang hubung (connecting rod) sepanjang l. Karena sudut kemiringan batang hubung φ terus berubah, gerak piston bersifat non-harmonik dan bergantung pada rasio λ = r / l.',
        equations: [
          {
            label: 'Posisi Piston Sebaris (In-Line)',
            formula: 'x(θ) = r·cos(θ) + √(l² − r²·sin²(θ))  [mm]',
            note: 'Diukur dari pusat engkol; θ = 0° adalah Titik Mati Atas (TMA/TDC)',
          },
          {
            label: 'Sudut Kemiringan Batang Hubung (φ)',
            formula: 'sin(φ) = (r·sin(θ) − e) / l',
            note: 'e = eksentrisitas vertikal (e = 0 untuk mekanisme sebaris)',
          },
          {
            label: 'Kecepatan & Percepatan Piston',
            formula: 'v ≈ −ω·r·[sin(θ) + (λ/2)·sin(2θ)],   a ≈ −ω²·r·[cos(θ) + λ·cos(2θ)]',
            note: 'ω = 2π·RPM / 60 [rad/s]; suku harmonik kedua muncul akibat λ = r/l',
          },
        ],
        workedExample: {
          title: 'Kecepatan Piston pada θ = 90° dengan r = 60 mm, l = 240 mm, 120 RPM',
          given: [
            'Jari-jari engkol r = 60 mm = 0,060 m, panjang batang l = 240 mm = 0,240 m',
            'Putaran engkol N = 120 RPM, sudut engkol θ = 90°',
          ],
          steps: [
            'Kecepatan sudut: ω = (2π × 120) / 60 = 12,566 rad/s',
            'Sudut kemiringan batang: sin(φ) = 60·sin(90°) / 240 = 0,25 → φ = 14,48°',
            'Kecepatan eksak: v = −ω·r·sin(θ + φ)/cos(φ) = −12,566 × 0,060 × sin(104,48°)/cos(14,48°)',
            'v = −0,754 × (0,9682 / 0,9682) = −0,754 m/s (bergerak menuju BDC)',
          ],
          answer: 'ω = 12,57 rad/s, φ = 14,48°, v = −0,754 m/s',
        },
      },
      {
        title: 'Transmisi Gaya, Gesekan Dinding Silinder, Torsi & Scotch Yoke',
        summary:
          'Beban gas atau proses F_p pada piston diteruskan sepanjang batang hubung sebagai gaya aksial F_rod = F_p / cos(φ), sekaligus menimbulkan gaya normal ke dinding silinder F_side = F_p · tan(φ). Sebaliknya, mekanisme Scotch Yoke menghasilkan gerak harmonik sederhana murni tanpa kemiringan batang hubung (φ = 0°).',
        equations: [
          {
            label: 'Gaya Batang Hubung & Dinding Silinder',
            formula: 'F_rod = F_p / cos(φ),   F_side = F_p · tan(φ)  [N]',
            note: 'Batang hubung lebih panjang memperkecil φ sehingga mengurangi keausan dinding silinder',
          },
          {
            label: 'Torsi Sesaat Poros Engkol',
            formula: 'T(θ) = F_p · r · sin(θ + φ) / cos(φ)  [N·m]',
            note: 'Bernilai nol di TMA (0°) dan TMB (180°), maksimum mendekati θ ≈ 75°–90°',
          },
          {
            label: 'Kinematika Scotch Yoke (Harmonik Murni)',
            formula: 'x(θ) = r·cos(θ),   v(θ) = −ω·r·sin(θ),   a(θ) = −ω²·r·cos(θ)',
            note: 'φ = 0° selalu sehingga F_side = 0 N pada seluruh putaran',
          },
        ],
        workedExample: {
          title: 'Menghitung Gaya Batang, Gaya Samping & Torsi pada θ = 60°',
          given: [
            'Beban piston F_p = 1000 N, r = 0,050 m, l = 0,200 m (λ = 0,25)',
            'Sudut engkol θ = 60°',
          ],
          steps: [
            'sin(φ) = 0,25 × sin(60°) = 0,2165 → φ = 12,50°, cos(φ) = 0,9763',
            'Gaya aksial batang: F_rod = 1000 / 0,9763 = 1024,3 N',
            'Gaya normal dinding silinder: F_side = 1000 × tan(12,50°) = 221,7 N',
            'Torsi engkol: T = 1000 × 0,050 × sin(72,50°) / 0,9763 = 48,8 N·m',
          ],
          answer: 'F_rod = 1024,3 N, F_side = 221,7 N, T = 48,8 N·m',
        },
      },
    ],
    practice: [
      {
        id: 'cs-prac-1',
        prompt:
          'Sebuah mekanisme engkol-peluncur sebaris memiliki jari-jari engkol r = 65 mm dan panjang batang hubung l = 260 mm. Hitung panjang langkah total piston (stroke) dalam mm.',
        hint: 'Untuk mekanisme sebaris (e = 0), stroke S = 2 × r.',
        targetValue: 130,
        unit: 'mm',
        tolerance: 0.5,
        solutionSteps: [
          'TDC = l + r = 260 + 65 = 325 mm',
          'BDC = l − r = 260 − 65 = 195 mm',
          'Stroke S = 325 − 195 = 2 × 65 = 130 mm',
        ],
      },
      {
        id: 'cs-prac-2',
        prompt:
          'Dengan r = 50 mm dan l = 200 mm pada engkol-peluncur sebaris, hitung sudut kemiringan maksimum batang hubung φ_max (dalam derajat) saat θ = 90°.',
        hint: 'Gunakan sin(φ_max) = r / l.',
        targetValue: 14.48,
        unit: '°',
        tolerance: 0.2,
        solutionSteps: [
          'sin(φ_max) = 50 / 200 = 0,25',
          'φ_max = arcsin(0,25) = 14,48°',
        ],
      },
      {
        id: 'cs-prac-3',
        prompt:
          'Sebuah piston menerima beban gaya F_p = 1200 N saat sudut kemiringan batang hubung φ = 15°. Hitung gaya normal dinding silinder F_side = F_p · tan(φ) (dalam N).',
        hint: 'Hitung 1200 × tan(15°).',
        targetValue: 321.5,
        unit: 'N',
        tolerance: 1.5,
        solutionSteps: [
          'tan(15°) = 0,26795',
          'F_side = 1200 × 0,26795 = 321,5 N',
        ],
      },
      {
        id: 'cs-prac-4',
        prompt:
          'Sebuah mekanisme Scotch Yoke berjari-jari engkol r = 0,08 m berputar pada 150 RPM. Hitung kelajuan maksimum piston v_max = ω · r (dalam m/s).',
        hint: 'Hitung ω = 2π × 150 / 60, lalu kalikan dengan 0,08 m.',
        targetValue: 1.257,
        unit: 'm/s',
        tolerance: 0.02,
        solutionSteps: [
          'ω = 2π × 150 / 60 = 15,708 rad/s',
          'v_max = 15,708 × 0,08 = 1,257 m/s',
        ],
      },
    ],
    quiz: [
      {
        id: 'cs-quiz-1',
        question:
          'Pada posisi engkol manakah sudut kemiringan batang hubung φ mencapai nilai maksimum pada mekanisme engkol-peluncur sebaris?',
        options: [
          'Pada TMA (θ = 0°)',
          'Pada TMB (θ = 180°)',
          'Saat θ = 90° dan 270°',
          'Saat θ = 45°',
        ],
        correctIndex: 2,
        explanation:
          'Karena sin(φ) = (r/l)·sin(θ), nilai |sin(φ)| mencapai maksimum saat |sin(θ)| = 1, yaitu pada θ = 90° dan 270°.',
      },
      {
        id: 'cs-quiz-2',
        question:
          'Apa keuntungan utama memperpanjang batang hubung l (memperkecil rasio λ = r/l) pada mesin atau kompresor torak?',
        options: [
          'Memperbesar langkah piston (stroke)',
          'Mengurangi sudut miring φ dan gaya samping dinding silinder F_side',
          'Mengurangi torsi engkol maksimum hingga nol',
          'Membuat piston bergerak lebih cepat dari kecepatan keliling engkol',
        ],
        correctIndex: 1,
        explanation:
          'Memperkecil λ = r/l menurunkan sudut kemiringan maksimum φ sehingga gaya normal ke dinding silinder F_side = F_p·tan(φ) dan keausan piston berkurang.',
      },
      {
        id: 'cs-quiz-3',
        question:
          'Berapakah torsi poros engkol T(θ) pada Titik Mati Atas (θ = 0°) dan Titik Mati Bawah (θ = 180°) untuk engkol-peluncur sebaris?',
        options: [
          'Maksimum sebesar F_p × r',
          'Setengah dari torsi maksimum',
          'Nol (0 N·m)',
          'Tak terhingga',
        ],
        correctIndex: 2,
        explanation:
          'Pada θ = 0° dan 180°, engkol dan batang hubung segaris (φ = 0°) sehingga sin(θ + φ) = 0 dan lengan momen efektif terhadap pusat engkol adalah nol.',
      },
      {
        id: 'cs-quiz-4',
        question:
          'Karakteristik gerak apakah yang dihasilkan oleh mekanisme Scotch Yoke pada putaran konstan?',
        options: [
          'Gerak dengan rasio quick-return asimetris',
          'Gerak harmonik sederhana murni (sinusoidal murni)',
          'Gerak berkecepatan konstan sepanjang langkah',
          'Gerak dengan gaya dinding silinder sangat besar',
        ],
        correctIndex: 1,
        explanation:
          'Pada Scotch Yoke, x(θ) = r·cos(θ) tanpa suku harmonik kedua dari batang hubung, menghasilkan gerak harmonik sederhana murni.',
      },
      {
        id: 'cs-quiz-5',
        question:
          'Apa fungsi eksentrisitas vertikal e ≠ 0 pada mekanisme engkol-peluncur offset?',
        options: [
          'Menghasilkan langkah maju dan langkah balik dengan durasi sudut berbeda (efek quick-return)',
          'Menghilangkan kebutuhan pelumasan silinder',
          'Mengubah panjang batang hubung secara otomatis',
          'Menjadikan langkah piston tepat nol',
        ],
        correctIndex: 0,
        explanation:
          'Offset vertikal e menggeser posisi sudut engkol saat TMA dan TMB sehingga sudut putar engkol untuk langkah maju dan langkah kembali tidak sama (efek quick-return).',
      },
    ],
  },
});
