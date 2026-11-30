import { registerSimulatorTranslations } from '../../i18n/simulatorRegistry';

registerSimulatorTranslations('pendulum-governor', {
  id: {
    title: 'Simulator Bandul, Governor Sentrifugal & Roda Gila',
    shortTitle: 'Bandul & Governor',
    description:
      'Pelajari gerak harmonik bandul gravitasi, regulasi kecepatan governor sentrifugal Watt/Porter, serta penyimpanan energi kinetik rotasi roda gila (flywheel).',
    explore: [
      {
        title: 'Bandul Gravitasi & Pertukaran Energi (KE ↔ PE)',
        summary:
          'Bandul sederhana berayun di bawah gaya pemulih tangensial mg·sin(θ). Pada simpangan kecil, periodenya hanya bergantung pada panjang tali/batang L dan percepatan gravitasi g, tidak bergantung pada massa bandul.',
        equations: [
          {
            label: 'Periode Ayunan Bandul',
            formula: 'T = 2π · √(L / g)',
            note: 'Untuk simpangan kecil; dengan koreksi sudut besar T ≈ T₀(1 + θ₀²/16)',
          },
          {
            label: 'Kekekalan Energi Mekanik',
            formula: 'PE = m·g·L·(1 − cos θ)   |   KE = ½·m·v²',
            note: 'Energi potensial di titik balik berubah penuh menjadi energi kinetik di titik terendah',
          },
          {
            label: 'Tegangan Batang/Tali',
            formula: 'F_T = m·g·cos θ + m·v² / L',
            note: 'Maksimum di titik terendah karena gaya sentripetal m·v²/L mencapai puncak',
          },
        ],
        workedExample: {
          title: 'Menghitung Periode dan Tegangan Puncak Bandul',
          given: [
            'Panjang bandul L = 1.50 m, massa beban m = 4.0 kg',
            'Sudut simpangan maksimum θ₀ = 30° (cos 30° = 0.8660)',
          ],
          steps: [
            'Hitung periode: T ≈ 2π × √(1.50 / 9.81) = 2.46 detik',
            'Hitung kecepatan di titik terendah: v = √(2·g·L·(1 − cos 30°)) = √(2 × 9.81 × 1.5 × 0.134) = 1.99 m/s',
            'Hitung tegangan maksimum di bawah (θ = 0°): F_T = m·g + m·v²/L = 39.24 + (4 × 3.94 / 1.5) = 49.7 N',
          ],
          answer: 'Periode T = 2.46 s dan tegangan puncak F_T = 49.7 N',
        },
      },
      {
        title: 'Governor Sentrifugal Watt & Porter',
        summary:
          'Governor bola terbang (flyball) menggunakan gaya sentrifugal F_c = m·ω²·r untuk mengangkat selongsong (sleeve) dan menutup katup uap/bahan bakar secara otomatis ketika putaran mesin meningkat.',
        equations: [
          {
            label: 'Tinggi Kerucut Governor Watt Murni',
            formula: 'h = g / ω²',
            note: 'Pada governor Watt tanpa beban selongsong, tinggi h hanya bergantung pada kecepatan sudut ω',
          },
          {
            label: 'Tinggi Governor Porter (Beban Selongsong M)',
            formula: 'h = ((m + M) / m) · (g / ω²)',
            note: 'Penambahan massa selongsong M memungkinkan governor bekerja pada RPM lebih tinggi',
          },
          {
            label: 'Gaya Sentrifugal Bola Terbang',
            formula: 'F_c = m · ω² · r   (dengan r = L · sin α)',
            note: 'Menyeimbangkan momen berat bola dan beban selongsong terhadap titik engsel atas',
          },
        ],
        workedExample: {
          title: 'Menentukan Tinggi dan Sudut Kerucut Governor Watt',
          given: [
            'Putaran poros N = 90 RPM (ω = 2π × 90 / 60 = 9.425 rad/s)',
            'Panjang lengan L = 0.30 m, selongsong tanpa beban (M = 0 kg)',
          ],
          steps: [
            'Hitung tinggi governor: h = g / ω² = 9.81 / (9.425)² = 0.1104 m (110.4 mm)',
            'Hitung sudut kerucut: cos α = h / L = 0.1104 / 0.30 = 0.368 → α = 68.4°',
          ],
          answer: 'Tinggi h = 0.110 m dan sudut bukaan lengan α = 68.4°',
        },
      },
      {
        title: 'Penyimpanan Energi Roda Gila (Flywheel)',
        summary:
          'Roda gila bermassa besar yang terkonsentrasi di tepi pelek (rim) memiliki momen inersia I tinggi untuk meredam fluktuasi torsi mesin dan menyimpan energi kinetik rotasi.',
        equations: [
          {
            label: 'Momen Inersia Pelek (Rim Flywheel)',
            formula: 'I = M · R²',
            note: 'M = massa roda gila (kg), R = jari-jari pelek efektif (m)',
          },
          {
            label: 'Energi Kinetik Rotasi Tersimpan',
            formula: 'E_k = ½ · I · ω²',
            note: 'Menggandakan RPM akan meningkatkan energi tersimpan menjadi empat kali lipat',
          },
          {
            label: 'Percepatan Sudut Akibat Torsi',
            formula: 'α = τ / I',
            note: 'Semakin besar inersia I, semakin tahan poros terhadap perubahan kecepatan mendadak',
          },
        ],
        workedExample: {
          title: 'Menghitung Energi Tersimpan pada Flywheel 120 kg',
          given: [
            'Massa M = 120 kg, jari-jari R = 0.50 m, putaran N = 600 RPM',
            'Torsi penggerak τ = 90 N·m',
          ],
          steps: [
            'Hitung inersia: I = M · R² = 120 × (0.50)² = 30.0 kg·m²',
            'Hitung kecepatan sudut: ω = 2π × 600 / 60 = 62.83 rad/s',
            'Hitung energi kinetik: E_k = 0.5 × 30 × (62.83)² = 59,218 J ≈ 59.2 kJ',
            'Hitung percepatan sudut: α = τ / I = 90 / 30 = 3.0 rad/s²',
          ],
          answer: 'Energi tersimpan E_k = 59.2 kJ dengan percepatan sudut 3.0 rad/s²',
        },
      },
    ],
    practice: [
      {
        prompt:
          'Berapakah periode ayunan sudut kecil (dalam detik) dari sebuah bandul sederhana dengan panjang L = 2.45 m di bumi (g = 9.81 m/s²)?',
        hint: 'Gunakan rumus T = 2π × √(L / 9.81).',
        solutionSteps: [
          'T = 2π × √(2.45 / 9.81) = 2π × √0.2497 ≈ 2π × 0.50 = 3.14 s',
        ],
      },
      {
        prompt:
          'Sebuah governor Watt murni (M = 0) berputar pada kecepatan sudut ω = 10 rad/s. Berapakah tinggi vertikal governor h dalam meter (g = 9.81 m/s²)?',
        hint: 'Pada governor Watt murni, h = g / ω².',
        solutionSteps: [
          'h = 9.81 / (10)² = 9.81 / 100 = 0.098 m',
        ],
      },
      {
        prompt:
          'Sebuah flywheel pelek memiliki massa M = 80 kg dan jari-jari R = 0.50 m. Berapakah momen inersia I (dalam kg·m²)?',
        hint: 'Gunakan I = M × R².',
        solutionSteps: [
          'I = 80 × (0.50)² = 80 × 0.25 = 20 kg·m²',
        ],
      },
      {
        prompt:
          'Jika flywheel dengan momen inersia I = 20 kg·m² berputar pada ω = 50 rad/s, berapakah energi kinetik rotasi yang tersimpan dalam kJ?',
        hint: 'Hitung E_k = 0.5 × I × ω² dalam Joule lalu bagi 1000.',
        solutionSteps: [
          'E_k = 0.5 × 20 × (50)² = 10 × 2500 = 25,000 J = 25.0 kJ',
        ],
      },
    ],
    quiz: [
      {
        question:
          'Jika massa beban bandul sederhana digandakan sedangkan panjang L tetap sama, bagaimana perubahan periode ayunan sudut kecilnya?',
        options: [
          'Periode tetap sama karena tidak bergantung pada massa',
          'Periode menjadi dua kali lipat',
          'Periode berkurang menjadi setengahnya',
          'Periode meningkat sebesar √2',
        ],
        explanation:
          'Dari T = 2π√(L/g), massa m saling meniadakan antara gaya pemulih dan inersia sehingga periode tidak berubah.',
      },
      {
        question:
          'Di titik manakah tegangan batang/tali bandul mencapai nilai maksimum selama berayun?',
        options: [
          'Di titik terendah lintasan (θ = 0°)',
          'Di titik balik tertinggi (θ = θ_max)',
          'Tegangan konstan sepanjang ayunan',
          'Saat kecepatan sudut bernilai nol',
        ],
        explanation:
          'Di titik terendah, cos θ = 1 (maksimum) dan laju v maksimum sehingga gaya sentripetal mv²/L juga maksimum.',
      },
      {
        question:
          'Apa yang terjadi pada selongsong (sleeve) dan katup uap pada governor sentrifugal Watt ketika beban mesin turun dan RPM poros meningkat?',
        options: [
          'Bola terbang melebar keluar, mengangkat selongsong dan menutup sebagian katup uap untuk menurunkan RPM kembali',
          'Bola terbang turun ke dalam dan membuka katup penuh',
          'Tinggi governor h bertambah besar seiring kenaikan RPM',
          'Gaya sentrifugal menurun drastis',
        ],
        explanation:
          'Kenaikan ω memperbesar F_c sehingga lengan melebar (h = g/ω² mengecil), mengangkat selongsong, dan mengurangi suplai uap (umpan balik negatif).',
      },
      {
        question:
          'Jika kecepatan putar (RPM) sebuah roda gila digandakan, berapa kali lipat energi kinetik rotasi yang tersimpan?',
        options: [
          '4 kali lipat',
          '2 kali lipat',
          'Tetap sama',
          '8 kali lipat',
        ],
        explanation:
          'Karena E_k = ½ I ω², energi sebanding dengan kuadrat kecepatan sudut (2² = 4 kali lipat).',
      },
      {
        question:
          'Mengapa massa roda gila terkonsentrasi pada pelek luar (rim) berjari-jari besar daripada di dekat pusat poros?',
        options: [
          'Untuk memaksimalkan momen inersia I = M·R² dengan massa total seminimal mungkin',
          'Untuk memperkecil momen inersia agar mudah dihentikan',
          'Agar kecepatan linier tepi roda menjadi nol',
          'Untuk menghilangkan kebutuhan bantalan poros',
        ],
        explanation:
          'Momen inersia sebanding dengan kuadrat jari-jari (R²), sehingga menempatkan massa di pelek luar jauh lebih efektif menyimpan energi per kg.',
      },
    ],
  },
  ja: {
    title: '振り子・遠心調速機・フライホイール シミュレーター',
    shortTitle: '振り子・ガバナ',
    description:
      '重力振り子の単振動とエネルギー変換、ワット／ポーター遠心調速機の回転数制御、フライホイールの回転運動エネルギー貯蔵を学びます。',
    explore: [
      {
        title: '重力振り子とエネルギー変換 (KE ↔ PE)',
        summary:
          '単振り子は接線復元力 mg·sin(θ) によって振動します。微小角では周期 T は長さ L と重力加速度 g のみで決まり、おもりの質量には依存しません。',
        equations: [
          {
            label: '振り子の周期',
            formula: 'T = 2π · √(L / g)',
            note: '大振幅時は T ≈ T₀(1 + θ₀²/16) で補正',
          },
          {
            label: '力学的エネルギー保存',
            formula: 'PE = m·g·L·(1 − cos θ)   |   KE = ½·m·v²',
            note: '最高点の位置エネルギーが最下点で運動エネルギーへ変換される',
          },
          {
            label: 'ロッド張力',
            formula: 'F_T = m·g·cos θ + m·v² / L',
            note: '最下点 (θ = 0°) で向心力 m·v²/L が最大となり張力も最大',
          },
        ],
        workedExample: {
          title: '振り子の周期と最大張力の計算',
          given: ['長さ L = 1.50 m、質量 m = 4.0 kg、最大振れ角 θ₀ = 30°'],
          steps: [
            '周期: T ≈ 2π × √(1.50 / 9.81) = 2.46 s',
            '最下点速度: v = √(2·g·L·(1 − cos 30°)) = 1.99 m/s',
            '最大張力: F_T = m·g + m·v²/L = 49.7 N',
          ],
          answer: '周期 T = 2.46 s、最大張力 F_T = 49.7 N',
        },
      },
      {
        title: 'ワット／ポーター遠心調速機 (Governor)',
        summary:
          'フライボールの遠心力 F_c = m·ω²·r によりスリーブを押し上げ、回転数上昇時に蒸気・燃料バルブを自動で絞る負帰還機構です。',
        equations: [
          {
            label: 'ワット調速機の高さ',
            formula: 'h = g / ω²',
            note: 'スリーブ質量を無視した場合、高さ h は角速度 ω のみで決まる',
          },
          {
            label: 'ポーター調速機の高さ',
            formula: 'h = ((m + M) / m) · (g / ω²)',
            note: '中央スリーブ質量 M により高速回転域での調速が可能',
          },
          {
            label: '遠心力',
            formula: 'F_c = m · ω² · r   (r = L · sin α)',
            note: '回転半径 r に比例して外向き遠心力が発生',
          },
        ],
        workedExample: {
          title: '90 RPM におけるワット調速機の高さと開き角',
          given: ['回転数 N = 90 RPM (ω = 9.425 rad/s)、アーム長 L = 0.30 m、M = 0 kg'],
          steps: [
            '高さ: h = 9.81 / (9.425)² = 0.1104 m',
            '開き角: cos α = 0.1104 / 0.30 = 0.368 → α = 68.4°',
          ],
          answer: '高さ h = 0.110 m、開き角 α = 68.4°',
        },
      },
      {
        title: 'フライホイール（はずみ車）のエネルギー貯蔵',
        summary:
          '外周リムに質量を集中させたフライホイールは大きな慣性モーメント I を持ち、トルク変動の平滑化と回転運動エネルギーの蓄積を行います。',
        equations: [
          {
            label: 'リム型慣性モーメント',
            formula: 'I = M · R²',
            note: 'M = 質量 (kg)、R = リム有効半径 (m)',
          },
          {
            label: '回転運動エネルギー',
            formula: 'E_k = ½ · I · ω²',
            note: '回転数が2倍になると蓄積エネルギーは4倍になる',
          },
          {
            label: '角加速度',
            formula: 'α = τ / I',
            note: 'トルク τ に対する角速度変化率',
          },
        ],
        workedExample: {
          title: '120 kg フライホイールの蓄積エネルギー計算',
          given: ['M = 120 kg、R = 0.50 m、N = 600 RPM、τ = 90 N·m'],
          steps: [
            'I = 120 × 0.50² = 30.0 kg·m²',
            'ω = 2π × 600 / 60 = 62.83 rad/s',
            'E_k = 0.5 × 30 × 62.83² = 59.2 kJ、α = 90 / 30 = 3.0 rad/s²',
          ],
          answer: '蓄積エネルギー 59.2 kJ、角加速度 3.0 rad/s²',
        },
      },
    ],
    practice: [
      {
        prompt:
          '長さ L = 2.45 m の単振り子の微小角周期 T（秒）を求めてください (g = 9.81 m/s²)。',
        hint: 'T = 2π × √(L / 9.81) を使います。',
        solutionSteps: ['T = 2π × √(2.45 / 9.81) ≈ 3.14 s'],
      },
      {
        prompt:
          '角速度 ω = 10 rad/s で回転する純粋ワット調速機 (M = 0) の高さ h (m) はいくつですか？',
        hint: 'h = g / ω² を使います。',
        solutionSteps: ['h = 9.81 / 10² = 0.098 m'],
      },
      {
        prompt:
          '質量 M = 80 kg、リム半径 R = 0.50 m のリム型フライホイールの慣性モーメント I (kg·m²) は？',
        hint: 'I = M × R² で計算します。',
        solutionSteps: ['I = 80 × 0.50² = 20 kg·m²'],
      },
      {
        prompt:
          '慣性モーメント I = 20 kg·m² のフライホイールが ω = 50 rad/s で回転しているとき、蓄積エネルギー E_k (kJ) は？',
        hint: 'E_k = 0.5 × I × ω² を計算し 1000 で割ります。',
        solutionSteps: ['E_k = 0.5 × 20 × 50² = 25,000 J = 25.0 kJ'],
      },
    ],
    quiz: [
      {
        question: '単振り子のおもり質量を2倍にし、長さ L を一定にした場合、微小角周期はどうなりますか？',
        options: [
          '質量に依存しないため周期は変わらない',
          '周期が2倍になる',
          '周期が半分になる',
          '周期が √2 倍になる',
        ],
        explanation: 'T = 2π√(L/g) より、単振り子の周期は質量 m によらず一定です。',
      },
      {
        question: '振り子の運動中、ロッド（糸）の張力が最大になる位置はどこですか？',
        options: [
          '最下点 (θ = 0°)',
          '最高点 (θ = θ_max)',
          '常に一定',
          '速度がゼロの瞬間',
        ],
        explanation: '最下点では cos θ = 1 かつ速度 v が最大となるため、F_T = mg + mv²/L が最大になります。',
      },
      {
        question: 'ワット遠心調速機で機関の負荷が減り回転数 (RPM) が上昇するとどうなりますか？',
        options: [
          'フライボールが外へ広がりスリーブを持ち上げ、蒸気弁を絞って回転数を下げる',
          'フライボールが下がり蒸気弁を全開にする',
          '調速機高さ h が増加する',
          '遠心力がゼロになる',
        ],
        explanation: 'ω が増えると遠心力が増して h = g/ω² が減少し、スリーブ上昇により燃料・蒸気を絞ります。',
      },
      {
        question: 'フライホイールの回転数 (RPM) を2倍にすると、蓄積される回転運動エネルギーは何倍になりますか？',
        options: ['4倍', '2倍', '変わらない', '8倍'],
        explanation: 'E_k = ½ I ω² より、角速度の2乗に比例するため 2² = 4倍になります。',
      },
      {
        question: 'フライホイールの質量を軸付近ではなく外周リムに集中させる主な理由は？',
        options: [
          '同じ質量で慣性モーメント I = M·R² を最大化するため',
          '慣性モーメントを最小化するため',
          '外周速度をゼロにするため',
          '軸受を不要にするため',
        ],
        explanation: '慣性モーメントは半径 R の2乗に比例するため、外周部に質量を配置すると効率よくエネルギーを蓄えられます。',
      },
    ],
  },
});
