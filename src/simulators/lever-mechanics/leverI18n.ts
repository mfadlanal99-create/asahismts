import { registerSimulatorTranslations } from '../../i18n/simulatorRegistry';

registerSimulatorTranslations('lever-mechanics', {
  id: {
    title: 'Mekanika Tuas & Torsi (Kelas 1, 2, dan 3)',
    shortTitle: 'Tuas & Torsi',
    description:
      'Simulator fisika pesawat sederhana interaktif untuk menganalisis tuas Kelas 1, Kelas 2, dan Kelas 3. Eksplorasi torsi (τ = F·r), kesetimbangan rotasi, keuntungan mekanis (IMA), posisi titik tumpu, serta konservasi usaha secara real-time.',
    explore: [
      {
        title: 'Torsi & Kesetimbangan Rotasi (τ = F · r)',
        summary:
          'Torsi (momen gaya) mengukur kecenderungan suatu gaya untuk memutar benda tegar terhadap titik tumpu (fulkrum). Untuk gaya yang bekerja tegak lurus terhadap lengan tuas, torsi sama dengan hasil kali besar gaya dan jarak tegak lurus dari titik tumpu. Agar tuas berada dalam kesetimbangan statis, jumlah seluruh torsi terhadap titik tumpu harus sama dengan nol.',
        equations: [
          {
            label: 'Torsi (Momen Gaya)',
            formula: 'τ = F · r · sin(θ)   (τ = F · r saat θ = 90°)',
            note: 'F = gaya yang bekerja (N), r = lengan momen dari titik tumpu (m), τ = torsi (N·m).',
          },
          {
            label: 'Gaya Beban dari Massa',
            formula: 'F_l = m · g   (g = 9.81 m/s²)',
            note: 'm = massa beban (kg), g = percepatan gravitasi standar (m/s²).',
          },
          {
            label: 'Kondisi Kesetimbangan Statis',
            formula: 'Στ = 0  =>  F_e · L_e = F_l · L_l',
            note: 'Torsi kuasa (F_e · L_e) menyeimbangkan torsi beban (F_l · L_l).',
          },
        ],
        workedExample: {
          title: 'Menyeimbangkan Linggis Kelas 1',
          given: [
            'Massa beban m = 40 kg (F_l = 40 × 9.81 = 392.4 N)',
            'Lengan beban L_l = 0.8 m dari titik tumpu',
            'Lengan kuasa L_e = 1.6 m dari titik tumpu',
          ],
          steps: [
            'Hitung torsi beban: τ_l = F_l · L_l = 392.4 N × 0.8 m = 313.92 N·m.',
            'Terapkan kesetimbangan torsi: F_e · L_e = τ_l => F_e × 1.6 m = 313.92 N·m.',
            'Selesaikan untuk gaya kuasa yang dibutuhkan: F_e = 313.92 / 1.6 = 196.2 N.',
          ],
          answer: 'F_e = 196.2 N (setengah dari gaya beban karena L_e = 2 · L_l)',
        },
      },
      {
        title: 'Keuntungan Mekanis (IMA) & Konservasi Usaha',
        summary:
          'Keuntungan Mekanis Ideal (IMA) membandingkan panjang lengan kuasa terhadap lengan beban. Tuas dengan IMA > 1 melipatgandakan gaya dengan mengorbankan jarak tempuh yang lebih panjang pada sisi kuasa. Sesuai hukum kekekalan energi, pesawat sederhana yang ideal tidak menciptakan usaha ekstra: usaha masukan sama dengan usaha keluaran.',
        equations: [
          {
            label: 'Keuntungan Mekanis Ideal (IMA)',
            formula: 'IMA = L_e / L_l = F_l / F_e',
            note: 'L_e = lengan kuasa (m), L_l = lengan beban (m). Nilai > 1 berarti pengganda gaya.',
          },
          {
            label: 'Konservasi Usaha (Tuas Ideal)',
            formula: 'W_in = F_e · d_e = F_l · d_l = W_out',
            note: 'd_e = L_e · Δθ dan d_l = L_l · Δθ adalah perpindahan vertikal pada sudut ayun Δθ.',
          },
        ],
        workedExample: {
          title: 'Keuntungan Mekanis Gerobak Dorong (Kelas 2)',
          given: [
            'Beban berada pada L_l = 0.6 m dari roda (titik tumpu)',
            'Pegangan diangkat pada L_e = 1.8 m dari roda',
            'Massa beban m = 60 kg (F_l = 588.6 N)',
          ],
          steps: [
            'Hitung IMA: IMA = L_e / L_l = 1.8 m / 0.6 m = 3.0.',
            'Hitung gaya angkat yang dibutuhkan: F_e = F_l / IMA = 588.6 N / 3.0 = 196.2 N.',
            'Periksa perbandingan perpindahan: pegangan harus diangkat 3× lebih jauh daripada ketinggian angkat beban.',
          ],
          answer: 'IMA = 3.0, Gaya Angkat yang Dibutuhkan F_e = 196.2 N',
        },
      },
      {
        title: 'Tiga Kelas Tuas',
        summary:
          'Tuas diklasifikasikan berdasarkan posisi relatif titik tumpu (F), beban (L), dan gaya kuasa (E). Setiap kelas menukar antara pelipatgandaan gaya, pembalikan arah gaya, dan kecepatan atau jangkauan gerak.',
        equations: [
          {
            label: 'Tuas Kelas 1 (Titik Tumpu di Tengah: E — F — L)',
            formula: 'IMA = L_e / L_l  (bisa < 1, = 1, atau > 1)',
            note: 'Membalik arah gaya. Contoh: jungkat-jungkit, linggis, tang, gunting.',
          },
          {
            label: 'Tuas Kelas 2 (Beban di Tengah: F — L — E)',
            formula: 'L_e > L_l  =>  IMA > 1 (selalu pengganda gaya)',
            note: 'Kuasa dan beban searah (angkat ke atas). Contoh: gerobak dorong, pemecah kacang.',
          },
          {
            label: 'Tuas Kelas 3 (Kuasa di Tengah: F — E — L)',
            formula: 'L_e < L_l  =>  IMA < 1 (pengganda kecepatan & jarak)',
            note: 'Membutuhkan gaya lebih besar dari beban namun menghasilkan gerak ujung cepat. Contoh: pinset, pancing, lengan manusia.',
          },
        ],
      },
    ],
    practice: [
      {
        id: 'lever-p1',
        prompt:
          'Sebuah linggis Kelas 1 mengangkat batu bermassa 50 kg (g = 9.81 m/s²). Batu berada 0.4 m dari titik tumpu, dan Anda menekan ke bawah pada jarak 1.6 m dari titik tumpu. Berapakah gaya kuasa minimum (N) untuk menyeimbangkan beban?',
        hint: 'Hitung gaya beban F_l = m × 9.81, lalu gunakan F_e = (F_l × L_l) / L_e.',
        solutionSteps: [
          'Hitung gaya beban: F_l = 50 kg × 9.81 m/s² = 490.5 N.',
          'Hitung torsi beban: τ_l = 490.5 N × 0.4 m = 196.2 N·m.',
          'Bagi dengan lengan kuasa: F_e = 196.2 N·m / 1.6 m = 122.625 N ≈ 122.6 N.',
        ],
      },
      {
        id: 'lever-p2',
        prompt:
          'Anda memberikan gaya tegak lurus sebesar 180 N pada ujung tuas sepanjang 0.45 m dari titik tumpu. Berapakah torsi yang dihasilkan (N·m)?',
        hint: 'Gunakan τ = F × r.',
        solutionSteps: [
          'Kalikan gaya dengan jarak tegak lurus: τ = 180 N × 0.45 m = 81.0 N·m.',
        ],
      },
      {
        id: 'lever-p3',
        prompt:
          'Sebuah gerobak dorong Kelas 2 membawa beban pada jarak 0.5 m dari roda (titik tumpu), sedangkan pegangannya berada pada jarak 1.75 m dari roda. Berapakah Keuntungan Mekanis Ideal (IMA) nya?',
        hint: 'IMA = Lengan Kuasa / Lengan Beban.',
        solutionSteps: [
          'IMA = L_e / L_l = 1.75 m / 0.5 m = 3.5.',
        ],
      },
      {
        id: 'lever-p4',
        prompt:
          'Lengan bawah manusia (tuas Kelas 3) menahan beban 60 N di tangan pada jarak 0.35 m dari siku. Otot bisep menarik ke atas pada jarak 0.05 m dari siku. Berapakah gaya otot bisep (N) yang dibutuhkan untuk menahan beban tetap sejajar?',
        hint: 'Samakan torsi otot dengan torsi beban: F_e × 0.05 = 60 × 0.35.',
        solutionSteps: [
          'Torsi beban: τ_l = 60 N × 0.35 m = 21.0 N·m.',
          'Gaya bisep: F_e = 21.0 N·m / 0.05 m = 420 N.',
        ],
      },
    ],
    quiz: [
      {
        id: 'lever-q1',
        question:
          'Pada kelas tuas manakah BEBAN selalu berada di antara titik tumpu dan gaya kuasa?',
        options: [
          'Tuas Kelas 1',
          'Tuas Kelas 2',
          'Tuas Kelas 3',
          'Tidak ada kelas tuas yang demikian',
        ],
        explanation:
          'Pada tuas Kelas 2 (seperti gerobak dorong atau pemecah kacang), beban berada di antara titik tumpu dan gaya kuasa sehingga L_e > L_l dan IMA selalu lebih besar dari 1.',
      },
      {
        id: 'lever-q2',
        question:
          'Jika lengan kuasa dua kali lebih panjang dari lengan beban (L_e = 2·L_l) pada tuas ideal yang seimbang, pernyataan mana yang benar?',
        options: [
          'Gaya kuasa yang dibutuhkan dua kali gaya beban, dan jarak geraknya setengahnya',
          'Gaya kuasa yang dibutuhkan setengah gaya beban, dan jarak geraknya dua kali lipat',
          'Usaha masukan sama dengan setengah usaha keluaran',
          'Torsi neto sama dengan torsi beban',
        ],
        explanation:
          'Dengan IMA = L_e / L_l = 2, gaya yang dibutuhkan hanya setengahnya (F_e = F_l / 2), tetapi ujung kuasa harus bergerak dua kali lebih jauh agar usaha tetap kekal (W_in = W_out).',
      },
      {
        id: 'lever-q3',
        question:
          'Mengapa tuas Kelas 3 (seperti pinset atau lengan manusia) digunakan meskipun IMA-nya kurang dari 1?',
        options: [
          'Untuk menghasilkan usaha keluaran lebih besar dari usaha masukan',
          'Untuk melipatgandakan gaya pada beban berat',
          'Untuk meningkatkan kecepatan dan jangkauan gerak ujung beban',
          'Untuk membalik arah gaya yang diberikan',
        ],
        explanation:
          'Tuas Kelas 3 menukar gaya yang lebih besar dengan perpindahan dan kecepatan ujung beban yang jauh lebih besar (L_l > L_e).',
      },
      {
        id: 'lever-q4',
        question:
          'Kapan sebuah tuas berada dalam kesetimbangan rotasi statis?',
        options: [
          'Ketika gaya kuasa sama dengan gaya beban',
          'Ketika lengan kuasa sama dengan lengan beban',
          'Ketika torsi kuasa sama dengan torsi beban (Στ = 0)',
          'Ketika IMA lebih besar dari 1',
        ],
        explanation:
          'Kesetimbangan statis mensyaratkan torsi neto bernilai nol: F_e · L_e = F_l · L_l.',
      },
      {
        id: 'lever-q5',
        question:
          'Pada tuas Kelas 1, jika beban 100 N berada 1.2 m di kiri titik tumpu dan Anda mendorong ke bawah dengan gaya 150 N pada jarak 0.8 m di kanan titik tumpu, apa yang terjadi?',
        options: [
          'Sisi beban turun (torsi beban lebih besar)',
          'Sisi kuasa turun (torsi kuasa lebih besar)',
          'Tuas tetap seimbang sempurna (torsi neto = 0 N·m)',
          'IMA menjadi negatif',
        ],
        explanation:
          'Torsi beban = 100 × 1.2 = 120 N·m. Torsi kuasa = 150 × 0.8 = 120 N·m. Torsi neto adalah 0 N·m, sehingga tuas seimbang.',
      },
    ],
  },
  ja: {
    title: 'てこ・トルク力学シミュレーター（第1・2・3種）',
    shortTitle: 'てこ・トルク力学',
    description:
      '第1種・第2種・第3種のてこを解析するインタラクティブな単純機械物理シミュレーター。トルク（τ = F·r）、回転の釣り合い、理想機械的利益（IMA）、支点位置、仕事の保存をリアルタイムで検証できます。',
  },
});
