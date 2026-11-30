import { registerSimulatorTranslations } from '../../i18n/simulatorRegistry';

registerSimulatorTranslations('inclined-plane', {
  id: {
    title: 'Bidang Miring & Baji (Inclined Plane & Wedge)',
    shortTitle: 'Bidang Miring & Baji',
    description:
      'Analisis penguraian gaya gravitasi, gaya normal, gesekan statis/kinetis, keuntungan mekanis ideal (IMA), keuntungan mekanis aktual (AMA), dan efisiensi pada bidang miring serta baji pemisah.',
    explore: [
      {
        title: 'Uraian Gaya pada Bidang Miring',
        summary:
          'Bidang miring mengurangi gaya yang diperlukan untuk menaikkan beban dengan menambah jarak tempuh sepanjang kemiringan. Gaya berat mg diuraikan menjadi komponen sejajar bidang miring (F_∥) yang menarik benda ke bawah dan komponen tegak lurus bidang yang diimbangi gaya normal (N).',
        equations: [
          {
            label: 'Komponen Gravitasi Sejajar Bidang',
            formula: 'F_∥ = m · g · sin(θ)  [N]',
            note: 'Menarik benda menuruni bidang miring; m = massa (kg), g = 9,81 m/s²',
          },
          {
            label: 'Gaya Normal Permukaan',
            formula: 'N = m · g · cos(θ)  [N]',
            note: 'Tegak lurus terhadap permukaan bidang miring',
          },
          {
            label: 'Gaya Gesek Maksimum / Kinetis',
            formula: 'f = μ · N = μ · m · g · cos(θ)  [N]',
            note: 'Melawan arah gerak atau kecenderungan gerak sepanjang bidang miring',
          },
          {
            label: 'Resultan Gaya & Percepatan',
            formula: 'F_net = F_app − F_∥ ± f,   a = F_net / m  [m/s²]',
            note: 'Benda diam jika |F_app − F_∥| ≤ μ·N (terkunci gesekan statis)',
          },
        ],
        workedExample: {
          title: 'Menghitung Gaya Dorong ke Atas pada Bidang Miring Berfriksi',
          given: [
            'Massa balok m = 20 kg, sudut kemiringan θ = 30°',
            'Koefisien gesek μ = 0,20, percepatan gravitasi g = 9,81 m/s²',
          ],
          steps: [
            'Hitung berat benda: W = m·g = 20 × 9,81 = 196,2 N',
            'Komponen sejajar bidang: F_∥ = 196,2 × sin(30°) = 98,1 N',
            'Gaya normal: N = 196,2 × cos(30°) = 169,9 N',
            'Gaya gesek kinetis: f = 0,20 × 169,9 = 34,0 N (menahan ke bawah)',
            'Gaya dorong minimum ke atas (kecepatan konstan): F_app = 98,1 + 34,0 = 132,1 N',
          ],
          answer: 'F_∥ = 98,1 N, N = 169,9 N, f = 34,0 N, gaya dorong konstan = 132,1 N',
        },
      },
      {
        title: 'Keuntungan Mekanis (IMA, AMA), Efisiensi & Baji Pemisah',
        summary:
          'Keuntungan Mekanis Ideal (IMA) membandingkan jarak perpindahan input terhadap output tanpa gesekan, sedangkan Keuntungan Mekanis Aktual (AMA) memperhitungkan gesekan. Baji (wedge) bekerja sebagai bidang miring bergerak ganda yang mengubah gaya tekan vertikal menjadi gaya belah lateral yang besar.',
        equations: [
          {
            label: 'Keuntungan Mekanis Ideal (Bidang Miring)',
            formula: 'IMA = L / h = 1 / sin(θ)',
            note: 'L = panjang lintasan miring, h = tinggi vertikal',
          },
          {
            label: 'Keuntungan Mekanis Aktual (Bidang Miring)',
            formula: 'AMA = 1 / (sin(θ) + μ · cos(θ))',
            note: 'Menurun saat koefisien gesek μ meningkat',
          },
          {
            label: 'Efisiensi Mekanis',
            formula: 'η = (AMA / IMA) × 100% = sin(θ) / (sin(θ) + μ · cos(θ)) × 100%',
            note: 'Mencapai 100% hanya pada permukaan tanpa gesekan (μ = 0)',
          },
          {
            label: 'Baji Simetris (Sudut Total θ, Setengah Sudut α = θ/2)',
            formula: 'IMA_baji = 1 / tan(α),   F_belah = F_in · cos(α) / (sin(α) + μ · cos(α))',
            note: 'Sudut baji yang lebih lancip menghasilkan gaya belah lebih besar',
          },
        ],
        workedExample: {
          title: 'Efisiensi Bidang Miring pada θ = 30° dan μ = 0,20',
          given: [
            'Sudut kemiringan θ = 30°, koefisien gesek μ = 0,20',
          ],
          steps: [
            'IMA = 1 / sin(30°) = 2,00',
            'AMA = 1 / (sin(30°) + 0,20 × cos(30°)) = 1 / (0,500 + 0,1732) = 1,485',
            'Efisiensi η = (1,485 / 2,00) × 100% = 74,3%',
          ],
          answer: 'IMA = 2,00, AMA = 1,49, Efisiensi η = 74,3%',
        },
      },
    ],
    practice: [
      {
        id: 'ip-prac-1',
        prompt:
          'Sebuah peti bermassa 25 kg berada di atas bidang miring bersudut 30° (g = 9,81 m/s²). Hitung komponen gaya gravitasi yang sejajar bidang miring F_∥ (dalam N).',
        hint: 'Gunakan F_∥ = m · g · sin(30°).',
        targetValue: 122.6,
        unit: 'N',
        tolerance: 0.5,
        solutionSteps: [
          'W = 25 × 9,81 = 245,25 N',
          'F_∥ = 245,25 × sin(30°) = 245,25 × 0,5 = 122,63 N',
        ],
      },
      {
        id: 'ip-prac-2',
        prompt:
          'Sebuah balok 40 kg diletakkan di bidang miring 20° dengan koefisien gesek μ = 0,30 (g = 9,81 m/s²). Hitung gaya gesek maksimum f_max = μ · m · g · cos(θ) (dalam N).',
        hint: 'Hitung N = 40 × 9,81 × cos(20°), lalu kalikan dengan 0,30.',
        targetValue: 110.6,
        unit: 'N',
        tolerance: 0.8,
        solutionSteps: [
          'N = 40 × 9,81 × cos(20°) = 392,4 × 0,9397 = 368,7 N',
          'f_max = 0,30 × 368,7 = 110,6 N',
        ],
      },
      {
        id: 'ip-prac-3',
        prompt:
          'Sebuah bidang miring memiliki panjang lintasan L = 6,0 m dan tinggi h = 1,5 m. Hitung Keuntungan Mekanis Ideal (IMA) bidang miring tersebut.',
        hint: 'IMA = L / h = 1 / sin(θ).',
        targetValue: 4.0,
        unit: '',
        tolerance: 0.05,
        solutionSteps: [
          'IMA = L / h = 6,0 / 1,5 = 4,00',
        ],
      },
    ],
    quiz: [
      {
        id: 'ip-quiz-1',
        question:
          'Ketika sudut kemiringan bidang miring θ diperbesar (dari 15° ke 45°), bagaimana perubahan gaya normal N dan gaya sejajar bidang F_∥?',
        options: [
          'N bertambah dan F_∥ bertambah',
          'N berkurang dan F_∥ bertambah',
          'N berkurang dan F_∥ berkurang',
          'N tetap sama dan F_∥ bertambah',
        ],
        correctIndex: 1,
        explanation:
          'Karena N = mg cos(θ) dan F_∥ = mg sin(θ), memperbesar θ dari 15° ke 45° menurunkan cos(θ) (N berkurang) dan menaikkan sin(θ) (F_∥ bertambah).',
      },
      {
        id: 'ip-quiz-2',
        question:
          'Pada sudut berapakah sebuah balok tanpa gaya luar mulai meluncur turun pada bidang miring dengan koefisien gesek statis μ_s?',
        options: [
          'Saat sin(θ) = μ_s',
          'Saat cos(θ) = μ_s',
          'Saat tan(θ) = μ_s',
          'Saat θ = 45° selalu',
        ],
        correctIndex: 2,
        explanation:
          'Balok mulai meluncur saat F_∥ = f_max, yaitu mg sin(θ) = μ_s mg cos(θ), yang menghasilkan tan(θ) = μ_s.',
      },
      {
        id: 'ip-quiz-3',
        question:
          'Jika panjang bidang miring L = 5 m untuk mengangkat beban setinggi h = 1 m dan koefisien gesek μ = 0, berapakah IMA dan efisiensinya?',
        options: [
          'IMA = 5, Efisiensi = 100%',
          'IMA = 0,2, Efisiensi = 100%',
          'IMA = 5, Efisiensi = 50%',
          'IMA = 4, Efisiensi = 80%',
        ],
        correctIndex: 0,
        explanation:
          'IMA = L / h = 5 / 1 = 5. Tanpa gesekan (μ = 0), AMA = IMA sehingga efisiensi mekanisnya 100%.',
      },
      {
        id: 'ip-quiz-4',
        question:
          'Mengapa baji (wedge) dengan sudut total θ yang lebih kecil (lebih lancip) menghasilkan gaya belah lebih besar untuk gaya pukul F_in yang sama?',
        options: [
          'Karena massa baji berkurang drastis',
          'Karena jarak dorong ke bawah lebih besar dibanding pemisahan lateral sehingga IMA meningkat',
          'Karena gaya gravitasi bekerja ke arah horizontal',
          'Karena koefisien gesek menjadi nol saat sudut kecil',
        ],
        correctIndex: 1,
        explanation:
          'Untuk baji simetris, IMA = 1 / tan(θ/2). Sudut θ yang lebih kecil memperbesar rasio perpindahan input terhadap output sehingga melipatgandakan gaya belah.',
      },
    ],
  },
});
