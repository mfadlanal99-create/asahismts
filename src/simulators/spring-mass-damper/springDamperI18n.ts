import { registerSimulatorTranslations } from '../../i18n/simulatorRegistry';

registerSimulatorTranslations('spring-mass-damper', {
  id: {
    title: 'Pegas, Hukum Hooke & Osilator Peredam',
    shortTitle: 'Pegas & Peredam',
    description:
      'Analisis Hukum Hooke (F = -kx), pegas paralel & seri (k_eq), energi potensial elastis, frekuensi alami (ω_n), rasio redaman (ζ), serta respons getaran teredam (Underdamped, Critically Damped, Overdamped).',
    explore: [
      {
        title: 'Hukum Hooke & Energi Potensial Elastis',
        summary:
          'Pegas heliks linear menghasilkan gaya pemulih yang berbanding lurus dengan simpangan dari posisi setimbang dan berlawanan arah dengan perpindahan. Usaha yang dilakukan untuk meregangkan atau menekan pegas tersimpan sebagai energi potensial elastis.',
        equations: [
          {
            label: 'Hukum Hooke (Gaya Pemulih)',
            formula: 'F_s = -k · x',
            note: 'k = konstanta kekakuan pegas (N/m); x = simpangan dari titik setimbang (m)',
          },
          {
            label: 'Lendutan Statis Akibat Massa',
            formula: 'Δx_stat = m · g / k',
            note: 'Simpangan ke bawah saat beban diam pada kesetimbangan statis',
          },
          {
            label: 'Energi Potensial Elastis',
            formula: 'U_e = ½ · k · x²',
            note: 'Energi tersimpan dalam Joule (J) yang berubah menjadi energi kinetik saat berosilasi',
          },
        ],
        workedExample: {
          title: 'Menghitung Gaya & Energi pada Pegas Suspensi 400 N/m',
          given: [
            'Konstanta pegas k = 400 N/m, simpangan x = 0.15 m',
          ],
          steps: [
            'Hitung besar gaya pemulih: |F_s| = k · x = 400 × 0.15 = 60.0 N.',
            'Hitung energi potensial elastis: U_e = 0.5 × 400 × (0.15)² = 4.50 J.',
          ],
          answer: '|F_s| = 60.0 N  |  U_e = 4.50 J',
        },
      },
      {
        title: 'Kombinasi Pegas Paralel & Seri (k_eq)',
        summary:
          'Pegas yang dipasang paralel memikul beban secara bersama sehingga kekakuan total bertambah (k_eq = k1 + k2). Pegas yang dirangkai seri memikul gaya yang sama namun simpangannya dijumlahkan, sehingga kekakuan ekuivalen lebih kecil daripada pegas terlemah.',
        equations: [
          {
            label: 'Kekakuan Ekuivalen Paralel',
            formula: 'k_eq = k₁ + k₂',
            note: 'Simpangan sama pada kedua pegas; gaya total adalah jumlah gaya masing-masing pegas',
          },
          {
            label: 'Kekakuan Ekuivalen Seri',
            formula: '1 / k_eq = 1 / k₁ + 1 / k₂   ⇒   k_eq = (k₁ · k₂) / (k₁ + k₂)',
            note: 'Gaya sama pada kedua pegas; simpangan total adalah jumlah masing-masing simpangan',
          },
        ],
        workedExample: {
          title: 'Membandingkan Pegas 300 N/m dan 600 N/m secara Paralel vs. Seri',
          given: ['k₁ = 300 N/m, k₂ = 600 N/m'],
          steps: [
            'Paralel: k_eq = 300 + 600 = 900 N/m (lebih kaku).',
            'Seri: k_eq = (300 × 600) / (300 + 600) = 180000 / 900 = 200 N/m (lebih lentur).',
          ],
          answer: 'k_paralel = 900 N/m  |  k_seri = 200 N/m',
        },
      },
      {
        title: 'Osilator Massa-Pegas-Peredam & Rasio Redaman (ζ)',
        summary:
          'Menambahkan peredam hidrolik (dashpot) menghasilkan gaya redam F_d = -c·v yang mendisipasikan energi getaran. Rasio redaman ζ menentukan apakah sistem berosilasi (Underdamped, ζ < 1), kembali secepat mungkin tanpa osilasi (Critically Damped, ζ = 1), atau kembali lambat (Overdamped, ζ > 1).',
        equations: [
          {
            label: 'Frekuensi Alami (ω_n)',
            formula: 'ω_n = √(k / m)   |   f_n = ω_n / (2π)',
            note: 'Frekuensi sudut dalam rad/s dan frekuensi siklus dalam Hz',
          },
          {
            label: 'Rasio Redaman (ζ)',
            formula: 'ζ = c / (2 · √(k · m)) = c / c_crit',
            note: 'ζ < 1: Underdamped | ζ = 1: Critically Damped | ζ > 1: Overdamped',
          },
          {
            label: 'Gaya Peredam Viskos',
            formula: 'F_d = -c · v',
            note: 'c = koefisien redaman (N·s/m), v = kecepatan massa (m/s)',
          },
        ],
      },
    ],
    practice: [
      {
        prompt:
          'Sebuah pegas dengan konstanta k = 500 N/m ditekan sejauh 0.12 m. Berapa besar gaya pemulih pegas (dalam Newton)?',
        hint: 'Gunakan Hukum Hooke |F_s| = k × x.',
        solutionSteps: ['|F_s| = 500 N/m × 0.12 m = 60 N'],
      },
      {
        prompt:
          'Dua pegas dengan k₁ = 300 N/m dan k₂ = 600 N/m dirangkai secara SERI. Berapa konstanta pegas ekuivalen k_eq (dalam N/m)?',
        hint: 'Gunakan k_eq = (k₁ × k₂) / (k₁ + k₂).',
        solutionSteps: ['k_eq = (300 × 600) / (300 + 600) = 180000 / 900 = 200 N/m'],
      },
      {
        prompt:
          'Sebuah sistem massa-pegas memiliki k = 400 N/m dan massa m = 4 kg. Berapa frekuensi alami sudut ω_n (dalam rad/s)?',
        hint: 'Gunakan ω_n = √(k / m).',
        solutionSteps: ['ω_n = √(400 / 4) = √100 = 10 rad/s'],
      },
      {
        prompt:
          'Untuk sistem dengan k = 400 N/m, m = 4 kg, dan redaman c = 80 N·s/m, hitung rasio redaman ζ.',
        hint: 'Gunakan ζ = c / (2√(k·m)).',
        solutionSteps: [
          'c_crit = 2 × √(400 × 4) = 2 × 40 = 80 N·s/m',
          'ζ = 80 / 80 = 1.00 (Critically Damped)',
        ],
      },
    ],
    quiz: [
      {
        question: 'Apa arti tanda negatif pada Hukum Hooke F_s = -k·x?',
        options: [
          'Gaya pegas selalu bekerja ke bawah',
          'Gaya pemulih selalu berlawanan arah dengan simpangan x',
          'Konstanta pegas bernilai negatif',
          'Energi potensial berkurang saat pegas diregangkan',
        ],
        explanation:
          'Tanda negatif menunjukkan gaya pemulih pegas selalu mengarah kembali ke posisi kesetimbangan, berlawanan dengan arah simpangan x.',
      },
      {
        question: 'Dua pegas identik (masing-masing k) dipasang PARALEL. Berapa kekakuan ekuivalennya?',
        options: ['0.5 k', 'k', '2 k', '4 k'],
        explanation: 'Pada susunan paralel, kekakuan dijumlahkan: k_eq = k + k = 2k.',
      },
      {
        question: 'Regime redaman manakah yang menghasilkan osilasi tercepat kembali ke nol tanpa overshoot?',
        options: [
          'Underdamped (ζ < 1)',
          'Critically Damped (ζ = 1)',
          'Overdamped (ζ > 1)',
          'Undamped (ζ = 0)',
        ],
        explanation:
          'Redaman kritis (ζ = 1) mengembalikan sistem ke titik setimbang dalam waktu tersingkat tanpa berosilasi melewati titik nol.',
      },
      {
        question: 'Jika massa m dinaikkan 4 kali lipat pada pegas yang sama, bagaimana perubahan frekuensi alami ω_n?',
        options: [
          'Naik 2 kali lipat',
          'Turun menjadi setengahnya (0.5×)',
          'Turun menjadi seperempatnya (0.25×)',
          'Tidak berubah',
        ],
        explanation: 'Karena ω_n = √(k/m), menaikkan m sebesar 4× membuat ω_n menjadi √(1/4) = 0.5×.',
      },
      {
        question: 'Jika simpangan pegas digandakan (2×), berapa kali lipat energi potensial elastis U_e meningkat?',
        options: ['2×', '3×', '4×', '8×'],
        explanation: 'Karena U_e = ½ k x², menggandakan x meningkatkan energi sebesar 2² = 4×.',
      },
    ],
  },
});
