import { registerSimulatorTranslations } from '../../i18n/simulatorRegistry';

registerSimulatorTranslations('pulley-system', {
  id: {
    title: 'Sistem Katrol & Hoist Crane',
    shortTitle: 'Katrol & Hoist',
    description:
      'Simulasikan katrol tetap (MA = 1), katrol bergerak (MA = 2), serta sistem takel majemuk / block & tackle crane (2–6 jalur tali) dengan efisiensi puli, gaya tarik aktual, jarak tarikan tali, usaha mekanik, dan daya angkat.',
    explore: [
      {
        title: 'Keuntungan Mekanis Ideal (IMA) & Rasio Kecepatan',
        summary:
          'Sistem katrol menukar gaya tarik (effort) dengan jarak tarikan tali. Katrol tetap (Fixed Pulley) hanya mengubah arah gaya sehingga IMA = 1. Katrol bergerak (Movable Pulley) menopang beban dengan 2 segmen tali sehingga IMA = 2. Pada sistem Block & Tackle (takel crane) dengan n segmen tali penopang, beban terbagi merata ke n jalur sehingga gaya ideal berkurang menjadi W / n, namun tali harus ditarik n kali lebih jauh.',
        equations: [
          {
            label: 'Keuntungan Mekanis Ideal (IMA)',
            formula: 'IMA = n = d_in / h_out',
            note: 'n = jumlah segmen tali penopang beban bergerak (Fixed: 1, Movable: 2, Block & Tackle: 2, 3, 4, 6)',
          },
          {
            label: 'Gaya Berat Beban',
            formula: 'W = m · g',
            note: 'm = massa beban (kg), g = 9.81 m/s²',
          },
          {
            label: 'Jarak Tarikan Tali vs. Tinggi Angkat',
            formula: 'd_in = IMA · h_out = n · h_out',
            note: 'Mengangkat beban setinggi 1.5 m dengan takel 4-jalur membutuhkan tarikan tali sepanjang 6.0 m',
          },
        ],
        workedExample: {
          title: 'Mengangkat Motor Listrik 240 kg dengan Takel Crane 4-Jalur (Ideal)',
          given: [
            'Massa beban m = 240 kg (W = 240 × 9.81 = 2354.4 N)',
            'Sistem Block & Tackle 4-jalur tali (IMA = 4), tinggi angkat h = 1.5 m',
          ],
          steps: [
            'Hitung gaya tarik ideal: F_ideal = W / IMA = 2354.4 / 4 = 588.6 N.',
            'Hitung panjang tali yang harus ditarik: d_in = 4 × 1.5 m = 6.0 m.',
            'Verifikasi kekekalan usaha: W_out = 2354.4 × 1.5 = 3531.6 J; W_in = 588.6 × 6.0 = 3531.6 J.',
          ],
          answer: 'F_ideal = 588.6 N  |  Jarak tarikan tali d_in = 6.0 m',
        },
      },
      {
        title: 'Efisiensi Puli (η), Keuntungan Mekanis Aktual (AMA) & Tegangan Tali',
        summary:
          'Pada hoist industri nyata, gesekan bantalan puli (sheave bearing) dan kekakuan pembengkokan tali baja menyebabkan efisiensi sistem η < 100%. Akibatnya, Keuntungan Mekanis Aktual (AMA) lebih kecil daripada IMA, dan gaya tarik aktual F_in harus ditingkatkan untuk mengatasi rugi-rugi gesekan.',
        equations: [
          {
            label: 'Keuntungan Mekanis Aktual (AMA)',
            formula: 'AMA = η · IMA = W / F_in',
            note: 'η = efisiensi sistem katrol (0.65 – 1.00); bantalan rol umumnya 92%–97%',
          },
          {
            label: 'Gaya Tarik Aktual (Effort Force)',
            formula: 'F_in = W / (IMA · η) = W / AMA',
            note: 'Rugi gesekan puli: F_loss = F_in − F_ideal',
          },
          {
            label: 'Tegangan per Segmen Tali Penopang',
            formula: 'T_seg = W / (n · η)',
            note: 'Digunakan untuk menentukan kapasitas tarik minimum tali atau wire rope',
          },
        ],
        workedExample: {
          title: 'Menghitung Gaya Tarik Aktual pada Hoist 6-Jalur dengan Efisiensi 88%',
          given: [
            'Beban m = 600 kg → W = 600 × 9.81 = 5886 N',
            'Block & Tackle n = 6 jalur (IMA = 6), efisiensi total η = 88% (0.88)',
          ],
          steps: [
            'Hitung AMA: AMA = 6 × 0.88 = 5.28.',
            'Hitung gaya tarik aktual: F_in = 5886 / 5.28 = 1114.8 N (1.11 kN).',
            'Bandingkan dengan gaya ideal (5886 / 6 = 981.0 N): rugi gesekan sebesar 133.8 N.',
          ],
          answer: 'AMA = 5.28  |  F_in = 1114.8 N (1.11 kN)',
        },
      },
      {
        title: 'Usaha Mekanik, Konservasi Energi & Daya Angkat Hoist',
        summary:
          'Usaha berguna (W_out) hanya bergantung pada berat beban dan tinggi angkat vertikal. Usaha masukan (W_in) selalu lebih besar atau sama dengan W_out karena gesekan puli mengubah sebagian energi menjadi panas. Daya mekanik hoist ditentukan oleh kecepatan tarik tali dikalikan gaya tarik aktual.',
        equations: [
          {
            label: 'Usaha Berguna (Output Work)',
            formula: 'W_out = W · h_out = m · g · h_out',
            note: 'Satuan dalam Joule (J) atau kilojoule (kJ)',
          },
          {
            label: 'Usaha Masukan (Input Work)',
            formula: 'W_in = F_in · d_in = W_out / η',
            note: 'Selisih W_loss = W_in − W_out terbuang sebagai panas gesekan pada bantalan puli',
          },
          {
            label: 'Daya Mekanik Hoist',
            formula: 'P_in = F_in · v_rope = (W · v_load) / η',
            note: 'v_rope = n · v_load; kecepatan tali selalu n kali kecepatan naik beban',
          },
        ],
      },
    ],
    practice: [
      {
        prompt:
          'Sebuah beban bermassa 150 kg (g = 9.81 m/s²) diangkat menggunakan katrol bergerak (Movable Pulley, IMA = 2) dengan efisiensi 90%. Berapa gaya tarik aktual F_in (dalam Newton) yang dibutuhkan?',
        hint: 'Hitung berat W = m × 9.81, lalu gunakan F_in = W / (IMA × η).',
        solutionSteps: [
          'Berat beban W = 150 × 9.81 = 1471.5 N',
          'AMA = IMA × η = 2 × 0.90 = 1.80',
          'Gaya tarik aktual F_in = 1471.5 / 1.80 = 817.5 N',
        ],
      },
      {
        prompt:
          'Sistem Block & Tackle crane memiliki 4 jalur tali penopang (IMA = 4). Jika beban diangkat setinggi 1.8 m, berapa meter panjang tali yang harus ditarik?',
        hint: 'Gunakan rumus jarak tarikan tali d_in = IMA × h_out.',
        solutionSteps: [
          'IMA = jumlah jalur tali = 4',
          'd_in = 4 × 1.8 m = 7.2 m',
        ],
      },
      {
        prompt:
          'Sebuah hoist 6-jalur mengangkat pompa 500 kg (g = 9.81 m/s²) dengan efisiensi 85%. Berapa Keuntungan Mekanis Aktual (AMA) sistem tersebut?',
        hint: 'AMA = IMA × η (tanpa satuan).',
        solutionSteps: [
          'IMA = 6',
          'AMA = 6 × 0.85 = 5.10',
        ],
      },
      {
        prompt:
          'Berapa usaha berguna W_out (dalam Joule) untuk mengangkat beban 200 kg (g = 9.81 m/s²) setinggi 2.0 m?',
        hint: 'Gunakan W_out = m × g × h_out.',
        solutionSteps: [
          'W = 200 × 9.81 = 1962 N',
          'W_out = 1962 × 2.0 = 3924 J',
        ],
      },
    ],
    quiz: [
      {
        question: 'Apa fungsi utama katrol tetap tunggal (Fixed Pulley, IMA = 1)?',
        options: [
          'Menggandakan gaya tarik hingga 2 kali lipat',
          'Mengubah arah gaya tarik tanpa memperkecil besarnya gaya ideal',
          'Mengurangi panjang tali yang harus ditarik',
          'Menghilangkan gesekan bantalan secara total',
        ],
        explanation:
          'Katrol tetap tunggal memiliki IMA = 1 sehingga gaya tarik ideal sama dengan berat beban, namun memungkinkan operator menarik ke bawah untuk mengangkat beban ke atas.',
      },
      {
        question:
          'Pada sistem Block & Tackle dengan 4 segmen tali penopang (IMA = 4), jika tali ditarik sejauh 8 m, berapa tinggi kenaikan beban?',
        options: ['32 m', '4 m', '2 m', '1 m'],
        explanation:
          'Karena d_in = n × h_out, maka h_out = d_in / n = 8 m / 4 = 2 m.',
      },
      {
        question:
          'Bagaimana pengaruh penurunan efisiensi puli (η) terhadap Keuntungan Mekanis Aktual (AMA)?',
        options: [
          'AMA menurun karena AMA = η × IMA',
          'AMA meningkat untuk mengkompensasi gesekan',
          'AMA tidak berubah karena hanya bergantung pada jumlah tali',
          'IMA ikut menurun bersama η',
        ],
        explanation:
          'IMA hanya ditentukan oleh geometri tali (n), sedangkan AMA = η × IMA akan turun bila gesekan meningkat (η turun).',
      },
      {
        question:
          'Jika kecepatan naik beban pada crane 6-jalur adalah 0.2 m/s, berapakah kecepatan gerak tali pada drum hoist?',
        options: ['0.2 m/s', '0.6 m/s', '1.2 m/s', '3.0 m/s'],
        explanation:
          'Rasio kecepatan sama dengan IMA: v_rope = n × v_load = 6 × 0.2 m/s = 1.2 m/s.',
      },
      {
        question:
          'Manakah pernyataan yang benar mengenai usaha masukan (W_in) dan usaha keluaran (W_out) pada katrol nyata (η < 100%)?',
        options: [
          'W_in selalu lebih kecil dari W_out',
          'W_in sama persis dengan W_out',
          'W_in lebih besar dari W_out karena rugi-rugi gesekan puli',
          'W_out bergantung pada jumlah puli yang digunakan',
        ],
        explanation:
          'Sesuai konservasi energi, W_in = W_out + W_loss. Gesekan pada bantalan puli menyebabkan W_in > W_out.',
      },
    ],
  },
});
