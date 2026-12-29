export const fallbackKlcClasses = [
    { id: 'ENG-SD', name: 'English Elementary (SD)', category: 'English', schedule: 'Mon & Wed 15:00' },
    { id: 'ENG-SMP', name: 'English Junior High (SMP)', category: 'English', schedule: 'Tue & Thu 15:30' },
    { id: 'ENG-SMA', name: 'English Senior High (SMA)', category: 'English', schedule: 'Sat 10:00' },
    { id: 'COMP-SMP', name: 'Computer Junior High (SMP)', category: 'Computer', schedule: 'Fri 15:00' }
];

export const fallbackStudents = [
    { id: 'KLC-001', name: 'Ni Putu Ayu Lestari', classId: 'ENG-SD', className: 'English Elementary (SD)', status: 'Active' },
    { id: 'KLC-002', name: 'I Made Bagus Pratama', classId: 'ENG-SD', className: 'English Elementary (SD)', status: 'Active' },
    { id: 'KLC-003', name: 'Komang Sari Dewi', classId: 'ENG-SD', className: 'English Elementary (SD)', status: 'Active' },
    { id: 'KLC-004', name: 'I Wayan Gede Putra', classId: 'ENG-SMP', className: 'English Junior High (SMP)', status: 'Active' },
    { id: 'KLC-005', name: 'Ni Luh Putu Indah', classId: 'COMP-SMP', className: 'Computer Junior High (SMP)', status: 'Active' },
    { id: 'KLC-006', name: 'Ketut Adi Saputra', classId: 'COMP-SMP', className: 'Computer Junior High (SMP)', status: 'Active' }
];

export function buildFallbackLogs() {
    const baseLogs = [
        { tanggal: '2026-06-10', idSiswa: 'KLC-001', namaSiswa: 'Ni Putu Ayu Lestari', kodeKelas: 'ENG-SD', namaKelas: 'English Elementary (SD)', status: 'Present', materi: 'Nature Vocabulary Walk', modulLink: 'https://docs.google.com/document/d/klc-eng-sd', remarks: 'Active participation' },
        { tanggal: '2026-06-10', idSiswa: 'KLC-002', namaSiswa: 'I Made Bagus Pratama', kodeKelas: 'ENG-SD', namaKelas: 'English Elementary (SD)', status: 'Present', materi: 'Nature Vocabulary Walk', modulLink: 'https://docs.google.com/document/d/klc-eng-sd', remarks: 'Great speaking' },
        { tanggal: '2026-06-10', idSiswa: 'KLC-003', namaSiswa: 'Komang Sari Dewi', kodeKelas: 'ENG-SD', namaKelas: 'English Elementary (SD)', status: 'Absent', materi: 'Nature Vocabulary Walk', modulLink: 'https://docs.google.com/document/d/klc-eng-sd', remarks: 'Family event' },
        { tanggal: '2026-06-12', idSiswa: 'KLC-004', namaSiswa: 'I Wayan Gede Putra', kodeKelas: 'ENG-SMP', namaKelas: 'English Junior High (SMP)', status: 'Present', materi: 'Kaura Festival Storytelling', modulLink: 'https://docs.google.com/presentation/d/klc-eng-smp', remarks: 'Draft completed' }
    ];

    const smpStudents = fallbackStudents.slice(3);
    const julyDates = ['2026-07-07', '2026-07-14', '2026-07-21'];
    julyDates.forEach((dt, jIdx) => {
        smpStudents.forEach((stu, sIdx) => {
            const isAbs = (jIdx === 1 && sIdx === 2);
            baseLogs.push({
                tanggal: dt,
                idSiswa: stu.id,
                namaSiswa: stu.name,
                kodeKelas: 'COMP-SMP',
                namaKelas: 'Computer Junior High (SMP)',
                status: isAbs ? 'Absent' : 'Present',
                materi: 'July Digital Literacy & Spreadsheet Lab',
                modulLink: 'https://docs.google.com/spreadsheets/d/klc-comp-july',
                remarks: isAbs ? 'Excused' : 'Completed July lab'
            });
        });
    });

    return baseLogs;
}

export const fallbackMasterPlants = [
    { no: 1, name: 'Water Spinach', location: 'Wing 1 - Bed A', price: 15000 },
    { no: 2, name: 'Green Amaranth', location: 'Wing 1 - Bed B', price: 14000 },
    { no: 3, name: 'Bird’s Eye Chili', location: 'Wing 2 - Terrace', price: 45000 },
    { no: 4, name: 'Purple Eggplant', location: 'Wing 2 - Bed C', price: 18000 }
];

export const fallbackPlantsState = [
    { no: 1, name: 'Water Spinach', location: 'Wing 1 - Bed A', price: 15000, stage: 'Harvested', notes: 'Healthy foliage, harvested batch 1' },
    { no: 2, name: 'Green Amaranth', location: 'Wing 1 - Bed B', price: 14000, stage: 'Harvested', notes: 'Good soil moisture' },
    { no: 3, name: 'Bird’s Eye Chili', location: 'Wing 2 - Terrace', price: 45000, stage: 'Ripening', notes: 'Fruiting well' },
    { no: 4, name: 'Purple Eggplant', location: 'Wing 2 - Bed C', price: 18000, stage: 'Peak Growth', notes: 'Organic compost applied' }
];

export const fallbackYieldLogs = [
    { id: 101, date: '2026-07-10', no: 1, name: 'Water Spinach', location: 'Wing 1 - Bed A', weight: 12.5, notes: 'Morning harvest', harvester: 'Agri Team' },
    { id: 102, date: '2026-07-15', no: 2, name: 'Green Amaranth', location: 'Wing 1 - Bed B', weight: 9.0, notes: 'Fresh leaves', harvester: 'Agri Team' },
    { id: 103, date: '2026-07-22', no: 3, name: 'Bird’s Eye Chili', location: 'Wing 2 - Terrace', weight: 4.2, notes: 'First picking', harvester: 'Agri Team' }
];
