import { registerSimulatorTranslations } from '../../i18n/simulatorRegistry';

registerSimulatorTranslations('planetary-gear', {
  id: {
    title: 'Simulator Rangkaian Roda Gigi Planetari 3D (Epicyclic)',
    shortTitle: 'Roda Gigi Planetari 3D',
    description:
      'Simulator rangkaian roda gigi planetari (episiklik) 3D interaktif dengan gigi Sun, Planet, Carrier, dan Ring internal pada 8 mode kinematika (Reduksi, Overdrive, Pembalikan Arah, Penguncian Langsung, Diferensial 2-DOF), verifikasi koaksial/jarak/celah gigi, kesetimbangan torsi Willis, serta diagnostik frekuensi mesh (GMF).',
    explore: [
      {
        title: '1. Kinematika Episiklik & Persamaan Willis',
        summary:
          'Rangkaian roda gigi planetari sederhana terdiri atas roda gigi pusat Sun (S), beberapa roda gigi Planet (P) yang terpasang pada Carrier (C), serta roda gigi Ring internal (R). Dengan menahan salah satu komponen atau menggabungkan dua input, satu tingkat planetari dapat menghasilkan reduksi tinggi, overdrive, pembalikan arah putaran, atau penjumlahan diferensial sesuai persamaan Willis.',
        equations: [
          {
            label: 'Persamaan Dasar Willis',
            formula: '(Z_S + Z_R) · ω_C = Z_S · ω_S + Z_R · ω_R',
            note: 'ω_S, ω_C, ω_R adalah kecepatan sudut (RPM) masing-masing komponen.',
          },
          {
            label: 'Rasio Reduksi Standar (Ring Tetap, Input Sun → Output Carrier)',
            formula: 'i = ω_S / ω_C = 1 + (Z_R / Z_S) = (Z_S + Z_R) / Z_S',
            note: 'Jika Carrier ditahan (ω_C = 0), arah putaran berbalik dengan rasio i = −Z_R / Z_S.',
          },
        ],
        workedExample: {
          title: 'Menghitung Rasio Reduksi & Kecepatan Output (Ring Tetap)',
          given: [
            'Gigi Sun Z_S = 18, Gigi Planet Z_P = 12',
            'Ring ditahan diam (ω_R = 0), kecepatan input Sun ω_S = 120 RPM',
          ],
          steps: [
            'Syarat koaksial: Z_R = Z_S + 2·Z_P = 18 + 2(12) = 42 gigi.',
            'Rasio reduksi: i = 1 + (42 / 18) = 3,333 : 1.',
            'Kecepatan output Carrier: ω_C = 120 / 3,333 = 36,0 RPM (searah input).',
          ],
          answer: 'Z_R = 42 gigi, i = 3,333:1, ω_C = 36,0 RPM',
        },
      },
      {
        title: '2. Syarat Perakitan Koaksial, Jarak Sama & Celah Puncak Gigi',
        summary:
          'Gearbox planetari hanya dapat dirakit jika memenuhi tiga syarat sekaligus: diameter pitch Ring harus sama dengan Sun ditambah dua Planet, jumlah gigi (Z_S + Z_R) habis dibagi jumlah planet N agar pembagian sudut simetris, serta puncak gigi antar planet bersebelahan memiliki celah aman.',
        equations: [
          {
            label: 'Syarat Koaksial & Simetri Sudut',
            formula: 'Z_R = Z_S + 2·Z_P,     (Z_S + Z_R) mod N_P = 0',
            note: 'Contoh: Z_S=18, Z_R=42 menghasilkan 60 gigi total, valid untuk N = 2, 3, 4, 5, atau 6 planet jika celah terpenuhi.',
          },
          {
            label: 'Syarat Celah Ujung Gigi Antar Planet',
            formula: '(Z_S + Z_P) · sin(π / N_P) > Z_P + 2,05',
            note: 'Mencegah ujung gigi dua roda gigi planet bertumbukan.',
          },
        ],
      },
      {
        title: '3. Kesetimbangan Torsi Statis & Frekuensi Mesh (GMF)',
        summary:
          'Pada transmisi daya tunak, jumlah seluruh torsi eksternal pada Sun, Carrier, dan Ring sama dengan nol (T_S + T_C + T_R = 0). Pembagian beban ke N_P planet menurunkan gaya tangensial tiap gigi, sementara kerusakan bantalan atau spalling menaikkan faktor pembagian beban K_γ dan suhu pelumas.',
        equations: [
          {
            label: 'Kesetimbangan Torsi & Gaya Tangensial per Planet',
            formula: 'T_S + T_C + T_R = 0,     F_t = (2000 · |T_S| · K_γ) / (N_P · m · Z_S)',
            note: 'K_γ ≈ 1,05 kondisi normal; meningkat >1,25 saat bantalan planet tidak seimbang.',
          },
          {
            label: 'Gear Mesh Frequency (GMF)',
            formula: 'f_GMF = Z_S · |ω_S − ω_C| / 60  (Hz)',
            note: 'Dipantau pada spektrum getaran untuk mendeteksi spalling atau misalignment.',
          },
        ],
      },
    ],
    practice: [
      {
        id: 'pg-p1',
        prompt:
          'Sebuah rangkaian gigi planetari memiliki gigi Sun Z_S = 20 dan gigi Planet Z_P = 15 dengan modul standar sama. Hitung jumlah gigi Ring internal Z_R yang dibutuhkan.',
        hint: 'Gunakan persamaan syarat koaksial Z_R = Z_S + 2·Z_P.',
        targetValue: 50,
        unit: 'teeth',
        tolerance: 0.1,
        solutionSteps: ['Z_R = Z_S + 2·Z_P = 20 + 2(15) = 50 gigi.'],
      },
      {
        id: 'pg-p2',
        prompt:
          'Dengan Z_S = 18, Z_R = 42, dan Ring tetap (ω_R = 0), Sun berputar pada 180 RPM. Hitung kecepatan output Carrier ω_C (RPM).',
        hint: 'Gunakan ω_C = ω_S · Z_S / (Z_S + Z_R).',
        targetValue: 54,
        unit: 'RPM',
        tolerance: 0.5,
        solutionSteps: [
          'Rasio i = (18 + 42) / 18 = 3,333.',
          'ω_C = 180 / 3,333 = 54,0 RPM.',
        ],
      },
      {
        id: 'pg-p3',
        prompt:
          'Pada mode Carrier tetap (ω_C = 0) dengan Z_S = 20 dan Z_R = 60, Sun berputar +150 RPM. Berapa besar magnitudo kecepatan Ring |ω_R| (RPM) dalam arah berlawanan?',
        hint: 'Gunakan |ω_R| = ω_S · (Z_S / Z_R).',
        targetValue: 50,
        unit: 'RPM',
        tolerance: 0.5,
        solutionSteps: ['|ω_R| = 150 × (20 / 60) = 50,0 RPM.'],
      },
    ],
    quiz: [
      {
        id: 'pg-q1',
        question:
          'Konfigurasi planetari manakah yang menghasilkan rasio reduksi searah paling besar dalam satu tingkat?',
        options: [
          'Ring tetap, input Sun → output Carrier',
          'Ring tetap, input Carrier → output Sun',
          'Carrier tetap, input Sun → output Ring',
          'Sun tetap, input Carrier → output Ring',
        ],
        correctIndex: 0,
        explanation:
          'Dengan Ring tetap dan Sun sebagai input, i = 1 + Z_R / Z_S selalu > 2 dan putaran output searah input.',
      },
      {
        id: 'pg-q2',
        question:
          'Apa yang terjadi pada arah putaran output saat Planet Carrier ditahan diam (ω_C = 0) dan Sun memutar Ring?',
        options: [
          'Arah putaran berbalik terhadap Sun',
          'Arah putaran searah Sun dengan rasio 1:1',
          'Ring tidak dapat berputar sama sekali',
          'Efisiensi mekanis turun di bawah 50%',
        ],
        correctIndex: 0,
        explanation:
          'Saat ω_C = 0, persamaan Willis menjadi Z_S·ω_S + Z_R·ω_R = 0 sehingga ω_R = −(Z_S / Z_R)·ω_S (berbalik arah).',
      },
      {
        id: 'pg-q3',
        question:
          'Mengapa (Z_S + Z_R) harus habis dibagi jumlah roda gigi planet N_P agar pembagian sudut sama?',
        options: [
          'Agar setiap planet dapat berkaitan (mesh) serentak dengan Sun dan Ring pada sudut simetris 360°/N_P',
          'Untuk memperkecil ukuran modul roda gigi',
          'Untuk mencegah gearbox mengalami panas berlebih',
          'Agar Sun dan Ring selalu berputar 1:1',
        ],
        correctIndex: 0,
        explanation:
          'Jarak sudut planet yang simetris menuntut kelipatan fase gigi bulat di sekitar lingkaran pitch gabungan: (Z_S + Z_R) mod N_P = 0.',
      },
      {
        id: 'pg-q4',
        question:
          'Apa keuntungan utama membagi torsi ke N = 4 planet paralel dibanding satu jalur roda gigi lurus biasa?',
        options: [
          'Gaya tangensial tiap titik kontak gigi turun sekitar 1/N (dikalikan K_γ), menghasilkan kepadatan torsi jauh lebih tinggi',
          'Gearbox tidak lagi membutuhkan pelumas',
          'Frekuensi mesh (GMF) langsung naik 4 kali lipat',
          'Ring tidak perlu dibaut ke rumah gearbox',
        ],
        correctIndex: 0,
        explanation:
          'Pembagian beban paralel mengurangi F_t tiap planet sehingga ukuran gearbox menjadi ringkas untuk kapasitas torsi besar.',
      },
    ],
  },
  ja: {
    title: '3D 遊星歯車機構（プラネタリギア）シミュレータ',
    shortTitle: '3D 遊星歯車',
    description:
      'サン・プラネタリ・キャリア・内歯リングを備えたインタラクティブ3D遊星歯車シミュレータ。減速・増速・逆転・直結・2自由度差動の8動作モード、同軸/等配/歯先干渉チェック、ウィリス式のトルク釣り合い、噛み合い周波数（GMF）診断を収録。',
    explore: [
      {
        title: '1. 遊星歯車機構の運動学とウィリスの式',
        summary:
          '遊星歯車機構は中心のサンギア（S）、キャリア（C）に支持された複数のプラネタリギア（P）、外周の内歯リングギア（R）で構成されます。固定要素や入出力の組み合わせを変えることで、1段で高減速・増速・逆転・差動合成を実現できます。',
        equations: [
          {
            label: 'ウィリス（Willis）の基本関係式',
            formula: '(Z_S + Z_R) · ω_C = Z_S · ω_S + Z_R · ω_R',
            note: 'ω_S、ω_C、ω_R はそれぞれサン・キャリア・リングの回転速度（RPM）です。',
          },
          {
            label: '標準減速比（リング固定・サン入力 → キャリア出力）',
            formula: 'i = ω_S / ω_C = 1 + (Z_R / Z_S) = (Z_S + Z_R) / Z_S',
            note: 'キャリア固定（ω_C = 0）の場合は逆転減速比 i = −Z_R / Z_S となります。',
          },
        ],
        workedExample: {
          title: 'リング固定時の減速比とキャリア出力回転数の計算',
          given: [
            'サン歯数 Z_S = 18、プラネタリ歯数 Z_P = 12',
            'リング固定（ω_R = 0）、サン入力回転数 ω_S = 120 RPM',
          ],
          steps: [
            '同軸条件より：Z_R = Z_S + 2·Z_P = 18 + 2(12) = 42 歯。',
            '減速比：i = 1 + (42 / 18) = 3.333 : 1。',
            'キャリア出力速度：ω_C = 120 / 3.333 = 36.0 RPM（入力と同方向）。',
          ],
          answer: 'Z_R = 42 歯、i = 3.333:1、ω_C = 36.0 RPM',
        },
      },
      {
        title: '2. 組立条件（同軸・等配・隣接歯先干渉チェック）',
        summary:
          '遊星歯車を物理的に組立てるには、同軸条件（Z_R = Z_S + 2Z_P）、等配条件（(Z_S + Z_R) がプラネタリ数 N で割り切れること）、隣接プラネタリ同士が干渉しない歯先クリアランス条件の3つすべてを満たす必要があります。',
        equations: [
          {
            label: '同軸条件と等配条件',
            formula: 'Z_R = Z_S + 2·Z_P,     (Z_S + Z_R) mod N_P = 0',
            note: '例：Z_S=18、Z_R=42（合計60）は N=2, 3, 4, 5, 6 に対応（クリアランス内）。',
          },
          {
            label: '隣接プラネタリ歯先クリアランス条件',
            formula: '(Z_S + Z_P) · sin(π / N_P) > Z_P + 2.05',
            note: '隣り合うプラネタリギアの歯先同士の衝突を防ぎます。',
          },
        ],
      },
      {
        title: '3. 静的トルク釣り合いと噛み合い周波数（GMF）',
        summary:
          '定常運転時にはサン・キャリア・リングに作用する外部トルクの総和はゼロになります（T_S + T_C + T_R = 0）。N_P 個の噛み合いに負荷を分散することで小型高トルク密度を実現しますが、軸受偏心や歯面ピッチングにより荷重分担係数 K_γ と油温が上昇します。',
        equations: [
          {
            label: 'トルク釣り合いと1遊星あたり接線力',
            formula: 'T_S + T_C + T_R = 0,     F_t = (2000 · |T_S| · K_γ) / (N_P · m · Z_S)',
            note: '健全時は K_γ ≈ 1.05、軸受異常時は 1.25 以上へ上昇します。',
          },
          {
            label: '噛み合い周波数（GMF）',
            formula: 'f_GMF = Z_S · |ω_S − ω_C| / 60  (Hz)',
            note: '振動スペクトル監視により歯面損傷を早期診断します。',
          },
        ],
      },
    ],
    practice: [
      {
        id: 'pg-p1',
        prompt:
          '同一モジュールでサン歯数 Z_S = 20、プラネタリ歯数 Z_P = 15 の遊星歯車機構を組み立てるために必要な内歯リング歯数 Z_R を求めてください。',
        hint: '同軸条件 Z_R = Z_S + 2·Z_P を用います。',
        targetValue: 50,
        unit: 'teeth',
        tolerance: 0.1,
        solutionSteps: ['Z_R = 20 + 2(15) = 50 歯。'],
      },
      {
        id: 'pg-p2',
        prompt:
          'Z_S = 18、Z_R = 42、リング固定（ω_R = 0）でサンを 180 RPM で駆動するとき、キャリア出力回転数 ω_C（RPM）を求めてください。',
        hint: 'ω_C = ω_S · Z_S / (Z_S + Z_R) を計算します。',
        targetValue: 54,
        unit: 'RPM',
        tolerance: 0.5,
        solutionSteps: ['i = (18 + 42) / 18 = 3.333', 'ω_C = 180 / 3.333 = 54.0 RPM。'],
      },
      {
        id: 'pg-p3',
        prompt:
          'キャリア固定（ω_C = 0）、Z_S = 20、Z_R = 60 のとき、サンを +150 RPM で回すとリングは逆方向に何 RPM（大きさ |ω_R|）で回転しますか？',
        hint: '|ω_R| = ω_S · (Z_S / Z_R) を計算します。',
        targetValue: 50,
        unit: 'RPM',
        tolerance: 0.5,
        solutionSteps: ['|ω_R| = 150 × (20 / 60) = 50.0 RPM。'],
      },
    ],
    quiz: [
      {
        id: 'pg-q1',
        question:
          '1段構成で入力と同方向の最も大きい減速比を得られる遊星歯車モードはどれですか？',
        options: [
          'リング固定・サン入力 → キャリア出力',
          'リング固定・キャリア入力 → サン出力',
          'キャリア固定・サン入力 → リング出力',
          'サン固定・キャリア入力 → リング出力',
        ],
        correctIndex: 0,
        explanation:
          'リング固定・サン入力では減速比 i = 1 + Z_R / Z_S が常に 2 より大きくなり、入力と同方向に回転します。',
      },
      {
        id: 'pg-q2',
        question:
          'プラネタリキャリアを固定（ω_C = 0）してサンからリングへ動力を伝えると、リングの回転方向はどうなりますか？',
        options: [
          'サンとは逆方向に回転する',
          'サンと同方向に 1:1 で回転する',
          'リングは物理的に回転できない',
          '機械効率が必ず 50% 未満になる',
        ],
        correctIndex: 0,
        explanation:
          'ω_C = 0 のとき ω_R = −(Z_S / Z_R)·ω_S となり、出力は逆転します。',
      },
      {
        id: 'pg-q3',
        question:
          'プラネタリギアを等間隔に配置するために (Z_S + Z_R) をプラネタリ数 N_P で割り切る必要がある理由はどれですか？',
        options: [
          '360°/N_P ごとの対称位置でサンとリングの両方に全プラネタリが同時に噛み合うため',
          '歯車のモジュールを小さくするため',
          '潤滑油の温度上昇を抑えるため',
          'サンとリングを常に同速回転させるため',
        ],
        correctIndex: 0,
        explanation:
          '全プラネタリの噛み合い位相を合わせるには (Z_S + Z_R) mod N_P = 0 が必須条件です。',
      },
      {
        id: 'pg-q4',
        question:
          'N = 4 個のプラネタリで並列負荷分担を行う最大の機械的メリットは何ですか？',
        options: [
          '1噛み合いあたりの接線荷重が約 1/N に低減され、小型で非常に高いトルク密度が得られる',
          '潤滑油が不要になる',
          '噛み合い周波数が自動的に 4 倍になる',
          'リングギアの固定ボルトが不要になる',
        ],
        correctIndex: 0,
        explanation:
          '複数経路への負荷分担により各歯面荷重 F_t が抑えられ、コンパクトで高負荷容量な減速機を構成できます。',
      },
    ],
  },
});
