export const conversionTable = [
    { name: 'Kangkung', weight: 5.9, price: 15000, reportedTotal: 87750 },
    { name: 'Kacang Panjang', weight: 4.0, price: 18000, reportedTotal: 74750 },
    { name: 'Kemangi', weight: 0.5, price: 60000, reportedTotal: 29760 },
    { name: 'Jahe', weight: 0.6, price: 35000, reportedTotal: 19600 },
    { name: 'Kunyit', weight: 0.6, price: 12000, reportedTotal: 7080 },
    { name: 'Kencur', weight: 0.6, price: 45000, reportedTotal: 24750 },
    { name: 'Tomat', weight: 1.0, price: 20000, reportedTotal: 20000 },
    { name: 'Gumitir', weight: 2.5, price: 10000, reportedTotal: 25000 },
    { name: 'Pokcay', weight: 0.7, price: 12000, reportedTotal: 8400 },
    { name: 'Terong', weight: 0.8, price: 18000, reportedTotal: 14400 }
].map(item => ({
    ...item,
    total: Math.round(item.weight * item.price)
}));

export const aprilHarvestData = {
    labels: ['Water Spinach', 'Long Bean', 'Basil', 'Ginger', 'Turmeric', 'Scented Ginger', 'Tomato', 'Marigold', 'Bok Choy', 'Eggplant'],
    volumesGrams: [5450, 4000, 350, 450, 450, 450, 1000, 2500, 500, 700]
};

export const studentGames = [
    { name: 'Stone Dodger', student: 'Dian', url: 'https://gemini.google.com/share/cc3b66ccd401', color: 'bg-indigo-50 border-indigo-100 text-indigo-700 hover:bg-indigo-100' },
    { name: 'Jalur Beku', student: 'Jia', url: 'https://gemini.google.com/share/ba36167e0f47', color: 'bg-sky-50 border-sky-100 text-sky-700 hover:bg-sky-100' },
    { name: 'Tarik Tambang Matematik', student: 'Reza', url: 'https://gemini.google.com/share/be30a8767529', color: 'bg-violet-50 border-violet-100 text-violet-700 hover:bg-violet-100' },
    { name: 'Petik Buah', student: 'Jeima', url: 'https://gemini.google.com/share/a1bcd1e21aac', color: 'bg-rose-50 border-rose-100 text-rose-700 hover:bg-rose-100' },
    { name: 'Zombie Crown Hunter', student: 'Indah', url: 'https://gemini.google.com/share/fa02cc6e90fb', color: 'bg-emerald-50 border-emerald-100 text-emerald-700 hover:bg-emerald-100' },
    { name: 'Menebak Kartu', student: 'Hendra', url: 'https://gemini.google.com/share/5d490396936a', color: 'bg-amber-50 border-amber-100 text-amber-700 hover:bg-amber-100' },
    { name: 'Lava Shape Run', student: 'Apriyanti', url: 'https://gemini.google.com/share/924104ee100a', color: 'bg-orange-50 border-orange-100 text-orange-700 hover:bg-orange-100' },
    { name: 'Jembatan Tali', student: 'Dika', url: 'https://gemini.google.com/share/35aa6bd972bc', color: 'bg-teal-50 border-teal-100 text-teal-700 hover:bg-teal-100' }
];

export const semester1Reports = {
    January: {
        enAttendance: 93.21, comAttendance: 92.71, studentsCount: 26, seedlings: 717,
        seedlingsDesc: '717 Seedlings. Hopefully, it thrives and becomes a valuable resource for Kaura.',
        englishHighlights: [
            { title: 'Animal Kingdom Vocabulary', desc: 'Lower elementary (Class 1-3) learned animal kingdom vocabulary.' },
            { title: 'Simple Present Tense Introduction', desc: 'Upper elementary (Class 4-6) and Junior High introduced to basic grammar rules.' }
        ],
        computerHighlights: [
            { title: 'Canva Design Fundamentals', desc: 'Upper elementary kids practiced creating basic digital layouts.' },
            { title: 'Introduction to Excel Formulas', desc: 'Junior High students explored tables and basic formulas.' }
        ],
        agriActivities: [
            'Land clearing and garden preparation.',
            'Quality local seed selection.',
            'Planting lemongrass, ginger, cassava, etc.'
        ],
        agriPlants: ['Lemongrass', 'Ginger', 'Cassava', 'Turmeric', 'Kencur']
    },
    February: {
        enAttendance: 95.0, comAttendance: 97.0, studentsCount: 35, seedlings: 810,
        seedlingsDesc: '810 seedlings. Growth of 93 seedlings from the previous month.',
        englishHighlights: [
            { title: 'Forest Habitats Exploration', desc: 'Class 1-3 expanded their vocabulary by exploring forest environments and descriptive adjectives.' },
            { title: 'Bilingual Story Translation', desc: 'Class 4-9 focused on the simple present tense and bilingual story translation.' },
            { title: 'Outstanding Skill Growth', desc: 'Recent assessments show that pre- and post-test scores improved by an average of 18%.' },
            { title: 'Daily Conversational Modules', desc: 'High school students concentrated on talking about various daily activities.' }
        ],
        computerHighlights: [
            { title: 'Typing Exercises', desc: 'Implemented structured typing exercises to increase 10-finger speed.' }
        ],
        agriActivities: [
            'Revitalized the damaged land left by fallen trees by planting Bali Sweet Potato (Ubi Jalar Bali).',
            'Cared for existing seedlings and prepared empty plots for planting new crops.',
            'Prepared tools and schedules for the upcoming March rice harvest.'
        ],
        agriPlants: ['Ubi Jalar Bali', 'Watermelon', 'Melon', 'Spinach', 'Lettuce']
    },
    March: {
        enAttendance: 91.0, comAttendance: 90.0, studentsCount: 35, seedlings: 834,
        seedlingsDesc: '834 active seedlings in stock. This is the semester’s nursery stock peak.',
        englishHighlights: [
            { title: 'Compass & Directional Words', desc: 'Grades 1-3 explored directional words using a physical chessboard and interactive boardgames.' },
            { title: 'Simple Continuous Tense', desc: 'Grades 4-6 transitioned to learning about continuous active sentences.' },
            { title: 'Hobbies & Interest Discussions', desc: 'High school group practiced speaking freely about their individual hobbies.' }
        ],
        computerHighlights: [
            { title: 'Game Development Basics', desc: 'Emphasized developing logical thinking skills through the creation of computer games.' }
        ],
        agriActivities: [
            'Began gathering various herbs, vegetables, fruits, and leaves for the cooking class.',
            'Successfully harvested a section of the rice paddy, yielding 12 sacks of rice for milling.',
            'Replanted failing vegetation with water spinach, beans, basil, moringa, and base genetic herbs.'
        ],
        agriPlants: ['Water Spinach', 'Beans', 'Basil', 'Moringa', 'Paddy Rice']
    },
    April: {
        enAttendance: 92.0, comAttendance: 93.0, studentsCount: 35, seedlings: 600,
        seedlingsDesc: '600± active seedlings. Some seedlings have been harvested and transplanted.',
        englishHighlights: [
            { title: 'Concept of Critical Thinking', desc: 'Dedicated classroom time to understanding critical analysis and forming structured opinions.' },
            { title: 'Opinion & Interaction Games', desc: 'Engaged in guessing games, Werewolf, and a stranded-on-a-deserted-island roleplay.' }
        ],
        computerHighlights: [
            { title: 'Iterative Game Optimization', desc: 'Concentrated on improving and modifying developed digital games after peer gameplay sessions.' }
        ],
        agriActivities: [
            'Conducted peak harvesting of fast-growing green vegetables.',
            'Cultivated and harvested certain main crops, followed by replanting.',
            'Established continuous harvest routines for selected herbal species.'
        ],
        agriPlants: ['Water Spinach', 'Long Bean', 'Basil', 'Ginger', 'Turmeric', 'Cherry Tomato']
    },
    May: {
        enAttendance: 91.0, comAttendance: 92.0, studentsCount: 35, seedlings: 580,
        seedlingsDesc: 'Steady stock of active seedlings maintained in preparation for planting cycles.',
        englishHighlights: [
            { title: 'Review & Vocabulary Recall', desc: 'First two weeks of May focused heavily on recalling verbs, vocabulary, and active tenses.' },
            { title: 'School Final Exams Break', desc: 'Classes paused from May 18 to May 24 for school-wide final exam periods.' },
            { title: 'Post-Exam Confidence', desc: 'Students expressed high confidence in their performance during their English exams.' }
        ],
        computerHighlights: [
            { title: 'Digital Game Reviews', desc: 'Turned attention to reviewing digital games and sharing constructive peer feedback.' }
        ],
        agriActivities: [
            'Conducted intensive manual weeding and care for vulnerable fruit trees.',
            'Cleared empty plots to get them ready for planting a fresh batch of seedlings next month.',
            'Evaluated the yields from the first-stage harvest alongside the farming groups.'
        ],
        agriPlants: ['Potato', 'Carrot', 'Long Bean', 'Bok Choy', 'Big Chili', 'Cherry Tomato']
    },
    June: {
        enAttendance: 96.0, comAttendance: 93.0, studentsCount: 35, seedlings: 720,
        seedlingsDesc: '720 seedlings. New crops successfully planted throughout the month of June.',
        englishHighlights: [
            { title: 'Random Verb Sentences', desc: 'Encouraged students to construct creative sentences using random verbs to stimulate speaking.' },
            { title: 'Semester Break Prep', desc: 'Concluded classes with summary reviews before the summer break.' }
        ],
        computerHighlights: [
            { title: 'Peer Review Showcases', desc: 'Reviewed a variety of games where students articulated their design opinions.' }
        ],
        agriActivities: [
            'Structured agricultural output weight metrics and converted cumulative results into potential monetary equivalents.',
            'Planted new seedlings including ginger, turmeric, pumpkin, chili, and watermelon.',
            'Strengthened communications among Kaura Kitchen, local farmers, and the women’s farming group.'
        ],
        agriPlants: ['Ginger', 'Turmeric', 'Pumpkin', 'Chili', 'Watermelon']
    }
};

export const semester1Summary = {
    totalUniqueStudents: 42,
    inactiveStudentsCount: 16,
    activeStudentsCount: 26,
    // 26 nama siswa aktif Semester 1 (tanpa highlight kuning & tanpa baris legenda)
    activeStudentNames: [
        'DEWA GEDE SUKARTA',
        'DEWA GEDE SUKRATA',
        'I GEDE SUNARTA',
        'I KOMANG CANDRA YOGA',
        'I KOMANG EDI SAPUTRA',
        'I KOMANG HENDRA ADIANTARA',
        'I KOMANG MERTA YASA DI PUTRA',
        'I KOMANG REZA DWI PRADNYANA',
        'I MADE ANDREYANA',
        'I MADE DIKA SUDARYANA',
        'I MADE YOGA PRADANA PUTRA',
        'I PUTU AGUS MARTINLANDIANA',
        'I PUTU IMA CHANDRA DEVI',
        'I PUTU YASA AGASTYA',
        'NI KADEK AYU INDAH TIRTA YANI',
        'NI KADEK DIAN PRADNYANDARI',
        'NI KADEK ENJIANA AGUERA PARDEWI',
        'NI KADEK MELIYANI',
        'NI KOMANG AYU DEWI ADNYANI',
        'NI KOMANG JEIMA ISHANA PARDEWI',
        'NI KOMANG TRI RADMILA PRADNYASWARI',
        'NI LUH APRIYANTI',
        'NI PUTU AYU DEVI WIDYANTARI',
        'NI PUTU SUGIANTARI',
        'PUTU ANDHIKA YASA',
        'PUTU NGURAH DANANJAYA'
    ],
    totalSessions: 112,
    sessionsByClass: {
        english: {
            sdKecil: 19,
            sdBesar1: 18,
            sdBesar2: 16,
            smp: 11,
            sma: 14,
            total: 78
        },
        computer: {
            sdBesar1: 9,
            sdBesar2: 7,
            sdKecilOther: 5,
            smp: 13,
            total: 34
        }
    }
};
