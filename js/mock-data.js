/* ==========================================================
   mock-data.js — fictional seed data (all names/numbers are invented)
   Collections are keyed by name; keys starting with "@" are singletons.
   ========================================================== */
(function () {
  const RF = (window.RF = window.RF || {});

  RF.COUNTRIES = [
    { name: 'Saudi Arabia', code: 'SA', cur: 'SAR' }, { name: 'UAE', code: 'AE', cur: 'AED' },
    { name: 'Qatar', code: 'QA', cur: 'QAR' }, { name: 'Kuwait', code: 'KW', cur: 'KWD' },
    { name: 'Japan', code: 'JP', cur: 'JPY' }, { name: 'South Korea', code: 'KR', cur: 'KRW' },
    { name: 'Romania', code: 'RO', cur: 'EUR' }
  ];
  RF.STAGES = ['Registered', 'Documents Pending', 'Under Verification', 'Submitted to Employer', 'Interview', 'Selected', 'Medical', 'Visa Processing', 'Ready for Deployment', 'Completed'];
  RF.SOURCES = ['Walk-in', 'Facebook Ad', 'Referral', 'Sub-agent', 'Website', 'Job Fair'];
  RF.EDUCATION = ['G.C.E. O/L', 'G.C.E. A/L', 'NVQ Level 3', 'NVQ Level 4', 'Diploma', 'Bachelor\'s Degree'];
  RF.DOC_TYPES = ['Passport Copy', 'NIC Copy', 'Birth Certificate', 'Police Clearance', 'Medical Report', 'Educational Certificates', 'Photograph', 'Experience Letter', 'NVQ Certificate'];
  RF.ROLES = [
    { id: 'owner', name: 'Agency Owner', desc: 'Full control of the agency account, billing and staff.' },
    { id: 'admin', name: 'Agency Admin', desc: 'Manages operations, staff and settings.' },
    { id: 'manager', name: 'Recruitment Manager', desc: 'Oversees recruitment pipeline and officers.' },
    { id: 'officer', name: 'Recruitment Officer', desc: 'Handles candidates and applications day-to-day.' },
    { id: 'docs', name: 'Document Officer', desc: 'Verifies documents, medical and visa paperwork.' },
    { id: 'finance', name: 'Finance Officer', desc: 'Manages payments, receipts and financial reports.' },
    { id: 'viewer', name: 'Viewer', desc: 'Read-only access to selected modules.' }
  ];
  RF.PERM_MODULES = ['Candidates', 'Applications', 'Vacancies & Employers', 'Documents', 'Medical & Visa', 'Deployments', 'Finance', 'Reports', 'Staff & Roles', 'Settings & Billing'];

  // ---- date helpers (local time) ----
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const off = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return ymd(d); };
  const dt = (n, h, m) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, m || 0, 0, 0); return d.toISOString(); };
  RF.dateOffset = off;
  let seedState = 42;
  const rnd = () => { seedState |= 0; seedState = seedState + 0x6D2B79F5 | 0; let t = Math.imul(seedState ^ seedState >>> 15, 1 | seedState); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));

  RF.seed = function () {
    seedState = 42;
    const staff = [
      ['Nimal Perera', 'owner', 'B-01', 'Active', 'nimal@ceylonhorizon.lk', '077 321 4455'],
      ['Dilani Fernando', 'admin', 'B-01', 'Active', 'dilani@ceylonhorizon.lk', '071 245 8890'],
      ['Kasun Wijesinghe', 'manager', 'B-01', 'Active', 'kasun@ceylonhorizon.lk', '076 118 3346'],
      ['Ishara Jayawardena', 'officer', 'B-01', 'Active', 'ishara@ceylonhorizon.lk', '070 552 1987'],
      ['Tharindu Silva', 'officer', 'B-02', 'Active', 'tharindu@ceylonhorizon.lk', '075 667 2014'],
      ['Sanduni Rajapaksha', 'docs', 'B-01', 'Active', 'sanduni@ceylonhorizon.lk', '077 904 3321'],
      ['Chamara Gunasekara', 'finance', 'B-01', 'Active', 'chamara@ceylonhorizon.lk', '071 778 5502'],
      ['Nadeesha Herath', 'viewer', 'B-03', 'Invited', 'nadeesha@ceylonhorizon.lk', '072 450 6613']
    ].map((s, i) => ({ id: 'S-' + pad(i + 1), name: s[0], role: s[1], branchId: s[2], status: s[3], email: s[4], phone: s[5], joined: off(-700 + i * 60), lastLogin: dt(-i, 9 + i, 12) }));

    const branches = [
      { id: 'B-01', name: 'Colombo Head Office', city: 'Colombo 07', address: '48/2, Flower Road, Colombo 07', phone: '011 234 5670', managerId: 'S-03', status: 'Active' },
      { id: 'B-02', name: 'Kurunegala Branch', city: 'Kurunegala', address: '112, Dambulla Road, Kurunegala', phone: '037 222 1840', managerId: 'S-05', status: 'Active' },
      { id: 'B-03', name: 'Kandy Branch', city: 'Kandy', address: '23, Peradeniya Road, Kandy', phone: '081 223 4410', managerId: 'S-02', status: 'Active' }
    ];

    const categories = [
      ['Housekeeping', 'Hotel, hospital and residential housekeeping staff'], ['Driver', 'Light and heavy vehicle drivers'],
      ['Hospitality', 'Waiters, chefs, bell staff and kitchen assistants'], ['Construction', 'Masons, carpenters, steel fixers and labourers'],
      ['Electrician', 'Wiremen, technicians and maintenance electricians'], ['Caregiver', 'Elderly care, nursing aides and domestic care'],
      ['Manufacturing', 'Factory machine operators and assemblers'], ['Welding & Fabrication', 'Arc/TIG welders, fitters and fabricators'],
      ['Logistics', 'Warehouse operators, forklift drivers, packers'], ['Security', 'Security guards and supervisors']
    ].map((c, i) => ({ id: 'CAT-' + pad(i + 1), name: c[0], desc: c[1] }));

    const employers = [
      ['Al Noor Facilities Management', 'Saudi Arabia', 'Facilities & Cleaning', 'Faisal Al-Harbi', 'Active', 'Riyadh'],
      ['Gulfstream Hospitality Group', 'UAE', 'Hotels & Resorts', 'Omar Haddad', 'Active', 'Dubai'],
      ['Doha Build Contractors', 'Qatar', 'Construction', 'Khalid Al-Mansoori', 'Active', 'Doha'],
      ['Kuwait Care Services', 'Kuwait', 'Healthcare & Elder Care', 'Mariam Al-Sabah', 'Active', 'Kuwait City'],
      ['Sakura Manufacturing Co.', 'Japan', 'Manufacturing', 'Hiroshi Tanabe', 'Active', 'Nagoya'],
      ['Hanbit Industries', 'South Korea', 'Heavy Industry', 'Min-jun Park', 'On Hold', 'Busan'],
      ['Carpathian Logistics SRL', 'Romania', 'Logistics & Warehousing', 'Andrei Popescu', 'Active', 'Bucharest'],
      ['Riyadh Security Solutions', 'Saudi Arabia', 'Security Services', 'Nasser Al-Qahtani', 'Pending Approval', 'Riyadh']
    ].map((e, i) => ({
      id: 'E-' + pad(i + 1), name: e[0], country: e[1], industry: e[2], city: e[5], status: e[4],
      licenseNo: 'FRN-' + (4410 + i * 17), website: 'www.' + e[0].toLowerCase().replace(/[^a-z]+/g, '').slice(0, 14) + '.example', since: off(-900 + i * 80),
      contacts: [
        { id: 'ct1', name: e[3], title: 'HR Director', email: e[3].split(' ')[0].toLowerCase() + '@' + e[0].toLowerCase().replace(/[^a-z]+/g, '').slice(0, 10) + '.example', phone: '+' + (966 + i) + ' 5' + int(10, 99) + ' ' + int(100, 999) + ' ' + int(1000, 9999) },
        { id: 'ct2', name: ['Sara Al-Amin', 'Yusuf Rahman', 'Layla Hassan', 'Noor Saleh', 'Kenji Ito', 'Ji-woo Han', 'Elena Ionescu', 'Tariq Aziz'][i], title: 'Recruitment Coordinator', email: 'recruit' + (i + 1) + '@' + e[0].toLowerCase().replace(/[^a-z]+/g, '').slice(0, 10) + '.example', phone: '+' + (966 + i) + ' 5' + int(10, 99) + ' ' + int(100, 999) + ' ' + int(1000, 9999) }
      ]
    }));

    // [title, employer idx, category, currency salary, positions, experience, qualifications, skills, languages, deadline offset, status]
    const vacancies = [
      ['Housekeeping Attendant', 0, 'Housekeeping', 1400, 25, '1 year', 'G.C.E. O/L', ['Cleaning', 'Laundry', 'Time management'], 'Arabic (Basic)', 18, 'Open'],
      ['Heavy Vehicle Driver', 0, 'Driver', 1800, 10, '3 years', 'Valid heavy licence', ['Heavy driving', 'Route planning', 'Vehicle checks'], 'Arabic (Basic), English', 9, 'Open'],
      ['Hotel Waiter / Steward', 1, 'Hospitality', 1500, 15, '1 year', 'G.C.E. O/L', ['Food service', 'Customer care', 'Teamwork'], 'English', 25, 'Open'],
      ['Commis Chef', 1, 'Hospitality', 2200, 6, '2 years', 'NVQ Level 3 – Cookery', ['Cooking', 'Food safety', 'Kitchen hygiene'], 'English', 14, 'Open'],
      ['Mason', 2, 'Construction', 1600, 30, '3 years', 'NVQ Level 3', ['Bricklaying', 'Plastering', 'Blueprint reading'], 'Hindi/Arabic (Basic)', 30, 'Open'],
      ['Electrician (Wireman)', 2, 'Electrician', 2100, 12, '3 years', 'NVQ Level 4 – Electrical', ['Wiring', 'Panel installation', 'Fault finding'], 'English', 20, 'Open'],
      ['Caregiver (Elderly)', 3, 'Caregiver', 140, 20, '2 years', 'Caregiver certificate', ['Patient care', 'First aid', 'Medication assist'], 'English, Arabic (Basic)', 12, 'Open'],
      ['Factory Machine Operator', 4, 'Manufacturing', 210000, 8, '1 year', 'G.C.E. A/L', ['Machine operation', 'Quality checks', 'Assembly'], 'Japanese N5', 40, 'Open'],
      ['Welder (Arc / TIG)', 5, 'Welding & Fabrication', 2300000, 5, '3 years', 'NVQ Level 4 – Welding', ['Arc welding', 'TIG welding', 'Blueprint reading'], 'Korean (EPS-TOPIK)', -3, 'On Hold'],
      ['Warehouse Operator', 6, 'Logistics', 900, 18, '1 year', 'G.C.E. O/L', ['Forklift', 'Inventory', 'Packing'], 'English', 33, 'Open'],
      ['Security Guard', 7, 'Security', 1600, 40, '2 years', 'G.C.E. O/L', ['Patrolling', 'CCTV monitoring', 'Report writing'], 'Arabic (Basic)', 6, 'Open'],
      ['Commercial Cleaner', 1, 'Housekeeping', 1100, 20, 'None', 'Literate', ['Cleaning', 'Equipment use'], 'English (Basic)', -10, 'Closed']
    ].map((v, i) => ({
      id: 'V-' + (101 + i), title: v[0], employerId: employers[v[1]].id, country: employers[v[1]].country, category: v[2],
      salary: v[3], currency: RF.COUNTRIES.find(c => c.name === employers[v[1]].country).cur, positions: v[4], experience: v[5],
      qualifications: v[6], skills: v[7], languages: v[8], deadline: off(v[9]), status: v[10], posted: off(-40 + i * 3)
    }));

    const names = [
      ['Kumari Weerasinghe', 'F'], ['Sunil Bandara', 'M'], ['Ruwan Pathirana', 'M'], ['Dinesh Rathnayake', 'M'], ['Pradeep Kumara', 'M'],
      ['Gayan Samarasinghe', 'M'], ['Nirmala Dissanayake', 'F'], ['Chathurika Senanayake', 'F'], ['Mohamed Rizwan', 'M'], ['Sivakumar Rajan', 'M'],
      ['Thushara Madushanka', 'M'], ['Fathima Nusrath', 'F'], ['Amali Jayasuriya', 'F'], ['Roshan Abeysekara', 'M'], ['Janaka Ekanayake', 'M'],
      ['Hasitha Gamage', 'M'], ['Anura Kulatunga', 'M'], ['Buddhika Hettiarachchi', 'M'], ['Sachini Liyanage', 'F'], ['Priyanka Kodikara', 'F'],
      ['Manjula Ratnayake', 'M'], ['Nilanthi Wickramasinghe', 'F'], ['Ajith Nanayakkara', 'M'], ['Rasika Amarasinghe', 'M'], ['Shanika Peiris', 'F']
    ];
    const vacOf = i => i < 20 ? i % 12 : [4, 2, 10, 1, 6][i - 20];
    const towns = ['Kurunegala', 'Kandy', 'Matara', 'Galle', 'Gampaha', 'Anuradhapura', 'Jaffna', 'Batticaloa', 'Ratnapura', 'Badulla', 'Negombo', 'Kalutara', 'Matale', 'Puttalam'];
    const officers = ['S-03', 'S-04', 'S-05'];
    const candidates = names.map((n, i) => {
      const v = vacancies[vacOf(i)];
      const dobY = int(1984, 2002), dobM = int(1, 12), dobD = int(1, 28);
      const dob = `${dobY}-${pad(dobM)}-${pad(dobD)}`;
      const regOff = i < 20 ? -(25 + i * 9) : [-300, -250, -210, -120, -3][i - 20];
      const status = i === 24 ? 'Registered' : i === 23 ? 'On Hold' : i >= 18 ? 'Deployed' : i >= 10 ? 'Selected' : i >= 4 ? 'Active' : 'Registered';
      const pIssue = off(-int(200, 1500));
      return {
        id: 'C-' + (1001 + i), name: n[0], gender: n[1] === 'F' ? 'Female' : 'Male', dob,
        nic: dobY + String(int(100, 366)).padStart(3, '0') + String(int(10000, 99999)),
        phone: '07' + pick([1, 2, 4, 5, 6, 7, 8]) + ' ' + int(100, 999) + ' ' + int(1000, 9999),
        email: n[0].toLowerCase().replace(/[^a-z ]/g, '').split(' ').join('.') + '@mail.example',
        address: `${int(3, 240)}, ${pick(['Temple Road', 'Main Street', 'Lake Road', 'Station Road', 'Church Lane', 'Hill Street'])}, ${towns[i % towns.length]}`,
        passportNo: 'N' + String(int(1000000, 9999999)), passIssue: pIssue, passExpiry: i === 8 ? off(120) : i === 11 ? off(-30) : off(int(900, 3000)),
        education: RF.EDUCATION[i % 5], experience: v.experience === 'None' ? '6 months general work' : v.experience + ' as ' + v.title.toLowerCase().split(' /')[0] + ' (local)',
        skills: v.skills.slice(0, 2 + (i % 2)), languages: ['Sinhala'].concat(v.languages.split(',').map(s => s.trim()).filter(s => !/Hindi/.test(s)).slice(0, 2)),
        country: v.country, category: v.category, expectedSalary: int(4, 9) * 100,
        officerId: officers[i % 3], source: RF.SOURCES[i % 6], notes: '', regDate: off(regOff), status, avatarSeed: i
      };
    });
    // a few intentional "extra" candidates with more variety in preferences
    candidates[1].country = 'Qatar'; candidates[13].country = 'UAE';

    const apps = [];
    for (let i = 0; i < 20; i++) {
      const stage = Math.floor(i / 2);
      const base = -(15 + (stage + 1) * 4 + (i % 2) * 3);
      const history = [];
      for (let s = 0; s <= stage; s++) history.push({ ts: dt(base + s * 3 + 1, 10 + (s % 6), 15), text: s === 0 ? 'Application created' : `Moved to “${RF.STAGES[s]}”`, by: officers[i % 3] });
      apps.push({ id: 'A-' + (2001 + i), candidateId: candidates[i].id, vacancyId: vacancies[vacOf(i)].id, stage: RF.STAGES[stage], officerId: officers[i % 3], appliedDate: off(base), history: history.reverse() });
    }

    const mkInt = (appIdx, dayOff, time, mode, status, result, feedback) => {
      const a = apps[appIdx], v = vacancies.find(x => x.id === a.vacancyId);
      return { applicationId: a.id, candidateId: a.candidateId, vacancyId: v.id, employerId: v.employerId, date: off(dayOff), time, mode, interviewer: employers.find(e => e.id === v.employerId).contacts[1].name, status, result, feedback: feedback || '' };
    };
    const interviews = [
      mkInt(8, 0, '10:30', 'Video Call', 'Scheduled', 'Pending'), mkInt(9, 1, '14:00', 'Video Call', 'Scheduled', 'Pending'),
      mkInt(6, 2, '09:30', 'On-site', 'Scheduled', 'Pending'), mkInt(7, 4, '11:00', 'Phone', 'Scheduled', 'Pending'),
      mkInt(10, -6, '10:00', 'Video Call', 'Completed', 'Selected', 'Strong practical knowledge, good attitude. Recommended for selection.'),
      mkInt(11, -8, '15:30', 'On-site', 'Completed', 'Selected', 'Confident and clear communication. Meets all criteria.'),
      mkInt(12, -12, '09:00', 'Video Call', 'Completed', 'Selected', 'Excellent trade test score (88%).'),
      mkInt(13, -14, '13:00', 'Phone', 'Completed', 'Selected', 'Good experience; salary expectation matches budget.'),
      mkInt(14, -20, '10:30', 'Video Call', 'Completed', 'Selected', 'Passed technical round with distinction.'),
      { applicationId: null, candidateId: candidates[23].id, vacancyId: vacancies[1].id, employerId: vacancies[1].employerId, date: off(-25), time: '16:00', mode: 'Video Call', interviewer: 'Yusuf Rahman', status: 'Completed', result: 'On Hold', feedback: 'Licence renewal pending. Re-interview once the new heavy licence is issued.' }
    ].map((x, i) => Object.assign({ id: 'I-' + (501 + i) }, x));

    const docDefs = [
      [0, 'Passport Copy', 'Verified'], [0, 'NIC Copy', 'Verified'], [1, 'Passport Copy', 'Pending'], [2, 'Police Clearance', 'Pending'],
      [3, 'Educational Certificates', 'Verified'], [4, 'Birth Certificate', 'Rejected'], [5, 'NVQ Certificate', 'Verified'], [6, 'Medical Report', 'Pending'],
      [7, 'Photograph', 'Verified'], [8, 'Passport Copy', 'Expired'], [9, 'Experience Letter', 'Pending'], [10, 'NIC Copy', 'Verified'],
      [11, 'Police Clearance', 'Expired'], [12, 'Passport Copy', 'Pending'], [2, 'Photograph', 'Rejected']
    ];
    const documents = docDefs.map((d, i) => ({
      id: 'D-' + (3001 + i), candidateId: candidates[d[0]].id, type: d[1], status: d[2], uploadDate: off(-60 + i * 3),
      expiryDate: d[2] === 'Expired' ? off(-20 - i) : /Passport|Police|Medical/.test(d[1]) ? off(120 + i * 25) : '',
      fileName: candidates[d[0]].name.split(' ')[0].toLowerCase() + '_' + d[1].toLowerCase().replace(/[^a-z]+/g, '_') + '.pdf', size: int(180, 2400) + ' KB',
      remarks: d[2] === 'Rejected' ? (d[1] === 'Photograph' ? 'Background not white; please re-take.' : 'Image is blurred; name not readable.') : ''
    }));

    const providers = ['Lanka Hospitals Diagnostics, Colombo', 'GAMCA Approved – Ceylon Medical Centre, Colombo', 'Central Medical Services, Kurunegala', 'Hill Country Health Lab, Kandy'];
    const medicals = [];
    for (let i = 12; i < 20; i++) {
      const a = apps[i];
      const st = i === 12 ? 'Scheduled' : i === 13 ? 'In Progress' : 'Fit';
      medicals.push({ id: 'M-' + (801 + medicals.length), candidateId: a.candidateId, applicationId: a.id, provider: providers[i % 4], date: off(i === 12 ? 3 : -(20 - i) * 2), status: st, report: st === 'Fit' ? 'Received' : 'Pending' });
    }

    const visaTypes = { 'Saudi Arabia': 'Work Visa (Iqama)', UAE: 'Employment Visa', Qatar: 'Work Visa', Kuwait: 'Domestic/Care Work Visa', Japan: 'Specified Skilled Worker', 'South Korea': 'E-9 Work Permit', Romania: 'Work Permit (Type D)' };
    const visaStat = ['Submitted', 'In Review', 'Approved', 'Approved', 'Stamped', 'Stamped'];
    const visas = [];
    for (let i = 14; i < 20; i++) {
      const a = apps[i], v = vacancies.find(x => x.id === a.vacancyId), k = i - 14, st = visaStat[k];
      visas.push({
        id: 'VS-' + (901 + k), candidateId: a.candidateId, applicationId: a.id, country: v.country, type: visaTypes[v.country], ref: 'VR-' + (v.country.slice(0, 2).toUpperCase()) + '-' + (260000 + int(1000, 9999)),
        submitted: off(-30 + k * 2), approved: st === 'Submitted' || st === 'In Review' ? '' : off(-12 + k), expiry: st === 'Submitted' || st === 'In Review' ? '' : off(150 + k * 10), status: st
      });
    }

    const airlines = ['UL 265', 'EK 649', 'QR 665', 'SV 781', 'KU 351', 'UL 454'];
    const depDefs = [
      [16, 6, 'Ticketed'], [17, 11, 'Ticket Pending'], [18, -9, 'Departed'], [19, -17, 'Arrived'],
      [20, -75, 'Arrived'], [21, -128, 'Arrived'], [22, -190, 'Arrived']
    ];
    const deployments = depDefs.map((d, i) => {
      const c = candidates[d[0]], v = vacancies[vacOf(d[0])];
      return { id: 'DP-' + (601 + i), candidateId: c.id, applicationId: d[0] < 20 ? apps[d[0]].id : null, employerId: v.employerId, country: v.country, position: v.title, travelDate: off(d[1]), flight: airlines[i % 6] + ' CMB', status: d[2] };
    });

    const taskDefs = [
      ['Collect missing police clearance', 'S-06', 'High', -2, 3, 'To Do'], ['Follow up with Al Noor on interview slots', 'S-04', 'High', 0, 8, 'In Progress'],
      ['Verify passport copies – batch 12', 'S-06', 'Medium', 1, 1, 'To Do'], ['Book medical appointments for Qatar batch', 'S-05', 'Medium', 2, 12, 'To Do'],
      ['Send visa documents to Doha Build', 'S-03', 'High', 3, 15, 'In Progress'], ['Confirm flight tickets for March departures', 'S-04', 'Medium', 5, 16, 'To Do'],
      ['Call candidate regarding salary expectation', 'S-05', 'Low', -1, 5, 'To Do'], ['Reconcile pending service-fee payments', 'S-07', 'Medium', 4, 9, 'To Do'],
      ['Pre-departure briefing for Kuwait batch', 'S-03', 'Low', 7, 18, 'To Do'], ['Update employer demand letter file', 'S-02', 'Low', -6, 0, 'Done']
    ];
    const tasks = taskDefs.map((t, i) => ({
      id: 'T-' + (401 + i), title: t[0], assignedTo: t[1], priority: t[2], dueDate: off(t[3]), candidateId: candidates[t[4]].id,
      applicationId: t[4] < 20 ? apps[t[4]].id : '', status: t[5], description: ''
    }));

    const payDefs = [
      [0, 'Registration Fee', 5000, -60, 'Cash', 'Paid'], [1, 'Registration Fee', 5000, -55, 'Bank Transfer', 'Paid'], [6, 'Service Charge', 25000, -40, 'Bank Transfer', 'Paid'],
      [12, 'Medical Fee', 12500, -22, 'Cash', 'Paid'], [14, 'Visa Processing Fee', 45000, -18, 'Bank Transfer', 'Paid'], [16, 'Service Charge', 60000, -10, 'Online', 'Paid'],
      [17, 'Training Fee', 18000, -7, 'Card', 'Paid'], [8, 'Service Charge', 35000, 3, 'Bank Transfer', 'Pending'], [10, 'Registration Fee', 5000, -1, 'Cash', 'Pending'], [4, 'Medical Fee', 12500, -14, 'Cash', 'Overdue']
    ];
    let rc = 0;
    const payments = payDefs.map((p, i) => ({
      id: 'P-' + (7001 + i), candidateId: candidates[p[0]].id, type: p[1], amount: p[2], date: off(p[3]), method: p[4], status: p[5],
      receiptNo: p[5] === 'Paid' ? 'RC-2026-' + String(++rc).padStart(4, '0') : '', receivedBy: 'S-07'
    }));

    const activities = [
      [-0.2, 'S-04', 'moved Sunil Bandara to “Interview”', 'move', 'C-1002'], [-0.9, 'S-06', 'verified Passport Copy for Kumari Weerasinghe', 'doc', 'C-1001'],
      [-2, 'S-07', 'recorded a payment of LKR 60,000 from Anura Kulatunga', 'pay', 'C-1017'], [-3, 'S-03', 'created vacancy “Warehouse Operator”', 'vac', ''],
      [-5, 'S-05', 'scheduled an interview for Mohamed Rizwan', 'int', 'C-1009'], [-7, 'S-02', 'added employer “Riyadh Security Solutions”', 'emp', ''],
      [-9, 'S-06', 'rejected Photograph for Ruwan Pathirana (background)', 'doc', 'C-1003'], [-12, 'S-04', 'registered a new candidate Shanika Peiris', 'cand', 'C-1025'],
      [-20, 'S-03', 'marked Sachini Liyanage as Ready for Deployment', 'move', 'C-1019'], [-26, 'S-01', 'upgraded the subscription to Business plan', 'sub', '']
    ].map((a, i) => ({ id: 'AC-' + pad(i + 1), ts: new Date(Date.now() - [0.2, 0.9, 5, 27, 52, 74, 98, 140, 200, 340][i] * 3600e3).toISOString(), userId: a[1], text: a[2], type: a[3], candidateId: a[4] }));

    const notifications = [
      { id: 'n1', type: 'interview', text: 'Interview with Gulfstream Hospitality for Mohamed Rizwan starts today at 10:30.', ts: dt(0, 7, 0), read: false, link: '#/interviews' },
      { id: 'n2', type: 'doc', text: '2 documents have expired and need replacement.', ts: dt(-1, 16, 20), read: false, link: '#/documents' },
      { id: 'n3', type: 'task', text: 'Task “Collect missing police clearance” is overdue.', ts: dt(-1, 9, 0), read: false, link: '#/tasks' },
      { id: 'n4', type: 'pay', text: 'Payment P-7008 (LKR 35,000) is due in 3 days.', ts: dt(-2, 12, 0), read: true, link: '#/payments' },
      { id: 'n5', type: 'visa', text: 'Visa approved for Priyanka Kodikara (Japan).', ts: dt(-3, 14, 40), read: true, link: '#/visa' },
      { id: 'n6', type: 'sub', text: 'Your Business plan renews in 18 days.', ts: dt(-4, 8, 0), read: true, link: '#/subscription' }
    ];

    const plans = [
      { id: 'starter', name: 'Starter', price: 4990, staff: 3, candidates: 200, storage: 5, blurb: 'For new and small agencies', features: ['Up to 3 staff users', '200 active candidates', '5 GB document storage', 'Candidate & application tracking', 'Basic reports', 'Email support'] },
      { id: 'business', name: 'Business', price: 7990, staff: 10, candidates: 1000, storage: 20, blurb: 'For growing agencies', popular: true, features: ['Up to 10 staff users', '1,000 active candidates', '20 GB document storage', 'Interviews & job matching', 'Payments & receipts', 'Standard reports', 'Priority email support'] },
      { id: 'professional', name: 'Professional', price: 12990, staff: 25, candidates: 5000, storage: 100, blurb: 'For established agencies', features: ['Up to 25 staff users', '5,000 active candidates', '100 GB document storage', 'Multi-branch support', 'Advanced analytics & exports', 'Roles & permissions', 'Phone & chat support'] },
      { id: 'enterprise', name: 'Enterprise', price: null, staff: null, candidates: null, storage: null, blurb: 'For large agency groups', features: ['Unlimited staff users', 'Unlimited candidates', 'Custom storage', 'Dedicated account manager', 'Custom integrations', 'On-boarding & training', 'SLA-backed support'] }
    ];
    const invoices = [0, 1, 2, 3, 4, 5].map(i => ({ id: 'INV-2026-' + (1100 - i * 7), date: off(-12 - i * 30), plan: 'Business', amount: 7990, status: 'Paid', method: i % 2 ? 'Card ••4821' : 'Bank Transfer' }));

    const agNames = [
      ['Ceylon Horizon Overseas (Pvt) Ltd', 'Nimal Perera', 'Colombo', 'business', 'Active', 8, 25], ['Island Manpower Services', 'Rohan De Mel', 'Colombo', 'professional', 'Active', 19, 2140],
      ['Golden Gate Recruiters', 'Anushka Fonseka', 'Negombo', 'business', 'Active', 9, 612], ['Lanka Pearl Placements', 'Mahesh Gunawardena', 'Galle', 'starter', 'Active', 3, 148],
      ['Serendib Global Workforce', 'Chandana Weerakoon', 'Kandy', 'enterprise', 'Active', 54, 9320], ['Blue Ocean Employment', 'Farhana Cassim', 'Colombo', 'professional', 'Active', 22, 3410],
      ['Kandy Hills Overseas', 'Lalith Ranasinghe', 'Kandy', 'starter', 'Trial', 2, 41], ['Galle Fort Manpower', 'Dulani Samaranayake', 'Galle', 'business', 'Suspended', 7, 390],
      ['Rajarata Foreign Employment', 'Sampath Dissanayake', 'Anuradhapura', 'starter', 'Active', 3, 187], ['Jaffna Star Recruiters', 'Thiru Selvarajah', 'Jaffna', 'business', 'Trial', 4, 76]
    ];
    const agencies = agNames.map((a, i) => ({
      id: 'AG-' + String(i + 1).padStart(3, '0'), name: a[0], owner: a[1], city: a[2], planId: a[3], status: a[4], staff: a[5], candidates: a[6],
      joined: off(-[420, 380, 300, 260, 600, 340, 12, 200, 150, 6][i]), renewal: off(a[4] === 'Trial' ? 9 : 5 + i * 3), licence: 'SLBFE/' + (2210 + i * 31), customPrice: a[3] === 'enterprise' ? 39990 : null
    }));

    const perms = {};
    const matrix = {
      owner: 'FFFFFFFFFF', admin: 'FFFFFFFFFE', manager: 'FFFEEFVFVN', officer: 'EEVEVVNVNN', docs: 'VVVFEVNVNN', finance: 'VVNNNVFFNN', viewer: 'VVVVVVNVNN'
    };
    const lv = { F: 'Full', E: 'Edit', V: 'View', N: 'None' };
    RF.ROLES.forEach(r => { perms[r.id] = {}; RF.PERM_MODULES.forEach((m, i) => { perms[r.id][m] = lv[matrix[r.id][i]]; }); });

    return {
      staff, branches, categories, employers, vacancies, candidates, applications: apps, interviews, documents, medicals, visas, deployments,
      tasks, payments, activities, notes: [
        { id: 'N-001', candidateId: 'C-1001', text: 'Candidate prefers placements in Riyadh; family concerns about relocation resolved.', userId: 'S-04', ts: dt(-6, 11, 0) },
        { id: 'N-002', candidateId: 'C-1002', text: 'Heavy licence valid until 2028. Willing to travel immediately.', userId: 'S-03', ts: dt(-10, 15, 30) }
      ],
      agencies,
      '@notifications': notifications, '@plans': plans, '@invoices': invoices, '@perms': perms,
      '@agency': { name: 'Ceylon Horizon Overseas (Pvt) Ltd', licence: 'SLBFE/2210', email: 'info@ceylonhorizon.lk', phone: '011 234 5670', address: '48/2, Flower Road, Colombo 07', website: 'www.ceylonhorizon.lk', currency: 'LKR', timezone: 'Asia/Colombo (UTC+5:30)', fiscalStart: 'January', receiptPrefix: 'RC-2026-', reg: 'PV 00214587' },
      '@subscription': { planId: 'business', cycle: 'Monthly', renewal: off(18), startedOn: off(-345), storageUsed: 6.4, status: 'Active', card: 'Visa ••4821' }
    };
  };
})();
