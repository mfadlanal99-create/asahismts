import { registerSimulatorTranslations } from '../../i18n/simulatorRegistry';

registerSimulatorTranslations('wheel-axle-screw', {
  id: {
    title: 'Simulator Roda, Poros & Ulir Daya',
    shortTitle: 'Roda, Poros & Ulir',
    description:
      'Pelajari keuntungan mekanis (IMA & AMA), torsi input, putaran per meter, dan kondisi penguncian mandiri (self-locking) pada derek roda-poros dan dongkrak ulir.',
    explore: [
      {
        title: 'Keuntungan Mekanis Roda & Poros (Winch)',
        summary:
          'Roda dan poros adalah dua silinder sepusat dengan jari-jari berbeda yang berputar bersama. Gaya kecil pada roda besar (R) menghasilkan gaya tarik besar pada poros kecil (r) untuk mengangkat beban berat.',
        equations: [
          {
            label: 'Keuntungan Mekanis Ideal (IMA)',
            formula: 'IMA = R_wheel / r_axle',
            note: 'Rasio jari-jari roda penggerak terhadap jari-jari drum poros',
          },
          {
            label: 'Putaran per Meter Angkat',
            formula: 'N = 1000 / (2π · r_axle)',
            note: 'Dengan r_axle dalam mm; satu putaran menggulung tali sepanjang keliling poros',
          },
          {
            label: 'Keuntungan Mekanis Aktual (AMA) & Gaya Usaha',
            formula: 'AMA = η · IMA   |   F_effort = F_load / AMA',
            note: 'η = efisiensi mekanis (0–1) akibat gesekan bantalan dan kekakuan tali',
          },
        ],
        workedExample: {
          title: 'Menghitung Gaya Usaha Derek Roda & Poros',
          given: [
            'Jari-jari roda tangan R = 300 mm, jari-jari poros r = 50 mm',
            'Beban massa m = 120 kg (F_load = 120 × 9.81 = 1177.2 N)',
            'Efisiensi mekanis η = 85%',
          ],
          steps: [
            'Hitung IMA = R / r = 300 / 50 = 6.0',
            'Hitung AMA = η × IMA = 0.85 × 6.0 = 5.10',
            'Hitung gaya usaha: F_effort = 1177.2 / 5.10 = 230.8 N',
            'Hitung torsi input: T = F_effort × R = 230.8 × 0.30 = 69.2 N·m',
          ],
          answer: 'F_effort = 230.8 N dengan torsi input 69.2 N·m',
        },
      },
      {
        title: 'Dongkrak Ulir Daya (Power Screw) & Penguncian Mandiri',
        summary:
          'Ulir daya mengubah gerak putar tuas (jari-jari R) menjadi gerak lurus sejauh satu kisar/pitch (p) per putaran. Karena jarak tempuh tuas sangat besar dibanding pitch, dongkrak ulir menghasilkan keuntungan mekanis yang sangat tinggi.',
        equations: [
          {
            label: 'Keuntungan Mekanis Ideal Dongkrak Ulir',
            formula: 'IMA = (2 · π · R) / p',
            note: 'R = panjang lengan tuas (mm), p = pitch/lead ulir per putaran (mm)',
          },
          {
            label: 'Putaran per Meter Angkat',
            formula: 'N = 1000 / p',
            note: 'Satu putaran penuh menaikkan beban tepat sebesar p mm',
          },
          {
            label: 'Syarat Penguncian Mandiri (Self-Locking)',
            formula: 'η < 50%  (f ≥ tan λ)',
            note: 'Jika efisiensi ulir di bawah 50%, gesekan menahan beban agar tidak turun sendiri saat tuas dilepas',
          },
        ],
        workedExample: {
          title: 'Analisis Dongkrak Ulir dengan Efisiensi 35%',
          given: [
            'Panjang tuas R = 250 mm, pitch ulir p = 8 mm',
            'Beban massa m = 500 kg (F_load = 4905 N), efisiensi η = 35%',
          ],
          steps: [
            'Hitung IMA = (2 × π × 250) / 8 = 196.35',
            'Hitung AMA = 0.35 × 196.35 = 68.72',
            'Hitung gaya usaha: F_effort = 4905 / 68.72 = 71.4 N',
            'Cek self-locking: Karena η = 35% < 50%, ulir bersifat self-locking (aman menahan beban)',
          ],
          answer: 'F_effort = 71.4 N, AMA = 68.7, dan status Self-Locking aktif.',
        },
      },
    ],
    practice: [
      {
        prompt:
          'Sebuah derek roda-poros memiliki jari-jari roda R = 360 mm dan jari-jari poros r = 45 mm. Jika efisiensi 80%, berapakah Keuntungan Mekanis Aktual (AMA)?',
        hint: 'Hitung IMA = R / r terlebih dahulu, lalu kalikan dengan efisiensi 0.80.',
        solutionSteps: [
          'IMA = R / r = 360 / 45 = 8.0',
          'AMA = η × IMA = 0.80 × 8.0 = 6.4',
        ],
      },
      {
        prompt:
          'Sebuah dongkrak ulir memiliki panjang lengan tuas R = 200 mm dan pitch p = 5 mm. Berapakah Keuntungan Mekanis Ideal (IMA) dongkrak tersebut?',
        hint: 'Gunakan rumus IMA = (2 × π × R) / p.',
        solutionSteps: [
          'IMA = (2 × π × 200) / 5 = 400π / 5 ≈ 251.33',
        ],
      },
      {
        prompt:
          'Berapa banyak putaran penuh yang diperlukan dongkrak ulir dengan pitch p = 8 mm untuk mengangkat beban setinggi 1 meter (1000 mm)?',
        hint: 'Setiap 1 putaran menaikkan beban sejauh p mm.',
        solutionSteps: [
          'Putaran per meter = 1000 mm / 8 mm = 125 putaran',
        ],
      },
      {
        prompt:
          'Sebuah roda-poros dengan IMA = 10 dan efisiensi 75% digunakan untuk mengangkat beban 150 kg (g = 9.81 m/s²). Berapakah gaya usaha (N) yang dibutuhkan?',
        hint: 'Hitung F_load = 150 × 9.81, lalu bagi dengan AMA = 0.75 × 10.',
        solutionSteps: [
          'F_load = 150 × 9.81 = 1471.5 N',
          'AMA = 0.75 × 10 = 7.5',
          'F_effort = 1471.5 / 7.5 = 196.2 N',
        ],
      },
    ],
    quiz: [
      {
        question:
          'Mengapa dongkrak ulir dengan efisiensi di bawah 50% disebut bersifat self-locking?',
        options: [
          'Karena gesekan pada ulir lebih besar daripada komponen gaya berat yang mencoba memutar balik ulir',
          'Karena panjang tuas menjadi nol saat beban berhenti',
          'Karena pitch ulir otomatis berubah menjadi nol',
          'Karena gaya gravitasi tidak bekerja pada ulir trapesium',
        ],
        explanation:
          'Secara mekanika, syarat self-locking terpenuhi saat koefisien gesek f ≥ tan(λ), yang ekuivalen dengan efisiensi mekanis η < 50%.',
      },
      {
        question:
          'Pada derek roda & poros, jika jari-jari roda digandakan dan jari-jari poros tetap sama, apa yang terjadi pada IMA?',
        options: [
          'IMA menjadi dua kali lipat',
          'IMA menjadi setengahnya',
          'IMA tetap sama',
          'IMA menjadi empat kali lipat',
        ],
        explanation:
          'Karena IMA = R_wheel / r_axle, menggandakan R_wheel secara langsung menggandakan IMA.',
      },
      {
        question:
          'Sebuah dongkrak ulir memiliki pitch p = 4 mm. Jika tuas diputar 25 putaran penuh, seberapa tinggi beban terangkat?',
        options: ['100 mm', '25 mm', '160 mm', '6.25 mm'],
        explanation:
          'Setiap putaran memindahkan beban sejauh pitch (4 mm). Jadi 25 × 4 mm = 100 mm.',
      },
      {
        question:
          'Manakah pernyataan yang benar mengenai hubungan IMA, AMA, dan efisiensi (η)?',
        options: [
          'AMA selalu lebih kecil atau sama dengan IMA karena η ≤ 100%',
          'AMA selalu lebih besar daripada IMA pada mesin nyata',
          'Efisiensi tidak memengaruhi gaya usaha yang dibutuhkan',
          'AMA = IMA / η',
        ],
        explanation:
          'Dalam sistem nyata ada gesekan sehingga η < 100% dan AMA = η × IMA ≤ IMA.',
      },
      {
        question:
          'Jika torsi input pada tuas sepanjang 0.25 m adalah 50 N·m, berapakah gaya usaha yang bekerja tegak lurus di ujung tuas?',
        options: ['200 N', '12.5 N', '50 N', '100 N'],
        explanation:
          'T = F_effort × R, sehingga F_effort = T / R = 50 / 0.25 = 200 N.',
      },
    ],
  },
});
