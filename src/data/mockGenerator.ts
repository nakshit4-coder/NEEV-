import {
  AdmissionEnquiry,
  Announcement,
  Assignment,
  AssignmentSubmission,
  AttendanceRecord,
  AuditLogEntry,
  Batch,
  BlogPost,
  Classroom,
  Course,
  DemoResultShowcase,
  DoubtTicket,
  EnquiryStage,
  ExamAttempt,
  Examination,
  ExamQuestion,
  FacultyMember,
  FeeInstallment,
  InstituteSettings,
  LeaveRequest,
  MonthlyPerformancePoint,
  NeevDemoDatabase,
  NotificationItem,
  ParentAccount,
  PaymentTransaction,
  PTMRequest,
  ScholarshipApplication,
  ScholarshipConfig,
  Student,
  StudyMaterial,
  Subject,
  TestimonialItem,
  TimetableSlot,
} from '../types';
import { addDaysISO, todayISO } from '../utils/format';
import { buildErpSeedData } from './erpSeed';

// Deterministic pseudo-random helper so demo data is reproducible across resets
function seeded(i: number, mod: number): number {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return Math.floor((x - Math.floor(x)) * mod);
}

const FIRST_NAMES_MALE = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Reyansh', 'Muhammad', 'Sai', 'Arnav', 'Ayaan',
  'Krishna', 'Ishaan', 'Shaurya', 'Atharva', 'Advik', 'Pranav', 'Rohan', 'Kabir', 'Kunal', 'Harsh',
  'Yash', 'Manav', 'Devansh', 'Nikhil', 'Parth', 'Lakshay', 'Kartik', 'Tushar', 'Anirudh', 'Siddharth',
];

const FIRST_NAMES_FEMALE = [
  'Ananya', 'Diya', 'Myra', 'Aadhya', 'Pari', 'Anika', 'Navya', 'Riya', 'Saanvi', 'Ira',
  'Kavya', 'Meera', 'Nandini', 'Shruti', 'Tanvi', 'Ishita', 'Sneha', 'Pooja', 'Khushi', 'Vanshika',
  'Niharika', 'Gauri', 'Prachi', 'Bhavya', 'Muskan', 'Sakshi', 'Aditi', 'Kritika', 'simran', 'Divya',
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Hooda', 'Dahiya', 'Malik', 'Chaudhary', 'Deswal', 'Garg', 'Jindal', 'Bansal',
  'Mittal', 'Goyal', 'Khatri', 'Sangwan', 'Rathi', 'Punia', 'Ahlawat', 'Bhatia', 'Kapoor', 'Khanna',
];

const PARENT_FIRST_NAMES = [
  'Rajesh', 'Sandeep', 'Sunita', 'Vikram', 'Manoj', 'Kavita', 'Ramesh', 'Poonam', 'Deepak', 'Anju',
  'Pradeep', 'Rekha', 'Naresh', 'Seema', 'Amit', 'Meena', 'Ashok', 'Babita', 'Satish', 'Nirmala',
];

const ENQUIRY_STAGES: EnquiryStage[] = [
  'New Enquiry',
  'Contacted',
  'Counselling Scheduled',
  'Interested',
  'Application Submitted',
  'Enrolled',
  'Closed',
];

export function createInitialDemoDatabase(): NeevDemoDatabase {
  const settings: InstituteSettings = {
    instituteName: 'NEEV The Foundation',
    tagline: 'Strong Foundations. Extraordinary Futures.',
    address: '1st Floor, Bharat Hospital Complex, Sector-14, Sonipat, Haryana – 131001, India',
    phones: ['+91 83548 57000', '+91 95996 63606'],
    email: 'admissions@neevfoundation.in',
    hoursWeekdays: 'Monday–Saturday: 9:30 AM – 7:00 PM',
    hoursSunday: 'Sunday: 9:30 AM – 4:00 PM',
    topBannerText: 'Admissions Open for Academic Session 2026–27 · NEEV Talent Search Examination (Up to 100% Scholarship)',
    topBannerCtaLabel: 'Register Now',
    topBannerCtaLink: '/scholarships',
    heroBadgeText: 'Sector-14, Sonipat · Classroom + Digital Learning Platform',
    heroHeadline: 'Build Your Foundation. Achieve Your Dreams.',
    heroSubheadline:
      'Expert mentorship, structured classroom learning and personalized academic support for JEE, NEET and Foundation aspirants.',
    featureToggles: {
      aiAssistantEnabled: true,
      onlinePaymentsSimulated: true,
      parentPtmScheduling: true,
      publicScholarshipPortal: true,
    },
  };

  const scholarshipConfig: ScholarshipConfig = {
    examName: 'NEEV Talent Search Examination (NTSE-NEEV)',
    shortName: 'NEEV-TSE 2026',
    examDate: addDaysISO(28),
    registrationDeadline: addDaysISO(24),
    registrationFee: 250,
    maxScholarshipPercent: 100,
    eligibleClasses: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'],
    mode: 'Offline OMR at Sector-14 Sonipat Campus & Supervised CBT',
    syllabusSummary: 'NCERT Science, Mathematics & Mental Ability (MAT) aligned to current academic grade.',
  };

  const subjects: Subject[] = [
    {
      id: 'sub-phy',
      name: 'Physics',
      code: 'PHY',
      department: 'Science & Engineering',
      chapters: ['Kinematics', 'Laws of Motion', 'Work, Energy & Power', 'Rotational Dynamics', 'Electrostatics', 'Current Electricity', 'Optics', 'Modern Physics'],
    },
    {
      id: 'sub-che',
      name: 'Chemistry',
      code: 'CHE',
      department: 'Science & Medical',
      chapters: ['Atomic Structure', 'Chemical Bonding', 'Thermodynamics', 'Equilibrium', 'Electrochemistry', 'GOC & Hydrocarbons', 'Coordination Compounds'],
    },
    {
      id: 'sub-mat',
      name: 'Mathematics',
      code: 'MAT',
      department: 'Engineering & Foundation',
      chapters: ['Quadratic Equations', 'Sequences & Series', 'Trigonometry', 'Straight Lines & Circles', 'Differential Calculus', 'Integral Calculus', 'Vectors & 3D'],
    },
    {
      id: 'sub-bio',
      name: 'Biology',
      code: 'BIO',
      department: 'Medical (NEET UG)',
      chapters: ['Cell: The Unit of Life', 'Plant Physiology', 'Human Physiology', 'Genetics & Evolution', 'Biotechnology', 'Ecology & Environment'],
    },
    {
      id: 'sub-fsci',
      name: 'Foundation Science',
      code: 'FSCI',
      department: 'Foundation (Classes 6–10)',
      chapters: ['Force & Pressure', 'Light & Reflection', 'Acids, Bases & Salts', 'Life Processes', 'Electricity & Magnetism'],
    },
    {
      id: 'sub-fmat',
      name: 'Foundation Math & MAT',
      code: 'FMAT',
      department: 'Foundation & Olympiads',
      chapters: ['Number Systems', 'Linear Equations', 'Triangles & Congruence', 'Logical Reasoning', 'Olympiad Combinatorics'],
    },
    {
      id: 'sub-com',
      name: 'Accountancy & Commerce',
      code: 'COM',
      department: 'Commerce & CA Foundation',
      chapters: ['Accounting Principles', 'Partnership Accounts', 'Company Accounts', 'Microeconomics', 'Business Laws'],
    },
    {
      id: 'sub-apt',
      name: 'Quantitative & Legal Aptitude',
      code: 'APT',
      department: 'CUET, IPMAT & Law',
      chapters: ['Reading Comprehension', 'Logical Deduction', 'Legal Reasoning', 'Data Interpretation', 'Quantitative Ability'],
    },
  ];

  const classrooms: Classroom[] = [
    { id: 'room-101', name: 'Aryabhatta Hall 101', floor: '1st Floor', capacity: 45, hasSmartBoard: true },
    { id: 'room-102', name: 'Ramanujan Room 102', floor: '1st Floor', capacity: 40, hasSmartBoard: true },
    { id: 'room-103', name: 'Sushruta Bio Studio 103', floor: '1st Floor', capacity: 40, hasSmartBoard: true },
    { id: 'room-104', name: 'Bhabha Seminar 104', floor: '1st Floor', capacity: 35, hasSmartBoard: true },
    { id: 'room-105', name: 'Kalam Foundation 105', floor: '1st Floor', capacity: 35, hasSmartBoard: false },
    { id: 'room-lab', name: 'Digital CBT & Doubt Lab', floor: '1st Floor', capacity: 30, hasSmartBoard: true },
  ];

  const courses: Course[] = [
    {
      id: 'crs-jee-2y',
      slug: 'iit-jee-two-year-integrated',
      title: 'Sankalp IIT-JEE (Main & Advanced) 2-Year',
      shortCode: 'JEE-2Y',
      category: 'IIT-JEE',
      targetExam: 'JEE Main & Advanced 2028',
      eligibleClasses: ['Class 11'],
      duration: '24 Months (2 Academic Sessions)',
      batchType: 'Classroom Offline',
      feeTotal: 118000,
      installmentCount: 4,
      description: 'Comprehensive two-year classroom program building deep conceptual mastery in Physics, Chemistry, and Mathematics from Class 11 NCERT basics to JEE Advanced problem-solving.',
      highlights: ['600+ Hours Classroom Teaching', 'Daily Practice Problems (DPPs)', 'Bi-weekly JEE Pattern CBT Tests', '1-on-1 Doubt Clinics & Mentor Mapping'],
      subjects: ['Physics', 'Chemistry', 'Mathematics'],
      curriculum: [
        { module: 'Phase 1: Class 11 Core Mechanics, GOC & Algebra', topics: ['Vectors & Kinematics', 'Laws of Motion', 'Atomic Structure', 'Chemical Bonding', 'Quadratic & Sequences'], hours: 180 },
        { module: 'Phase 2: Thermodynamics, Conics & Equilibrium', topics: ['Rotational Motion', 'Thermodynamics', 'Ionic Equilibrium', 'Conic Sections', 'Trigonometry'], hours: 170 },
        { module: 'Phase 3: Class 12 Electromagnetism & Calculus', topics: ['Electrostatics & Current', 'Organic Mechanisms', 'Differential & Integral Calculus'], hours: 180 },
        { module: 'Phase 4: Rank Booster & Full-Length Mock Series', topics: ['All-India Pattern CBT Tests', 'Previous 15 Years JEE Advanced Analysis'], hours: 120 },
      ],
      examFrequency: 'Every alternate Sunday (Main + Advanced alternating pattern)',
      studyMaterialSummary: '18 printed NEEV conceptual modules, 240+ DPPs, and digital question bank access.',
      scheduleSummary: '4 days/week (4:00 PM – 7:00 PM) + Sunday Test/Doubt Session',
      faqs: [
        { q: 'Does this cover Class 11 & 12 CBSE Board exams as well?', a: 'Yes, NCERT theory and subjective board-writing workshops are integrated into the timetable.' },
        { q: 'What is the maximum batch size?', a: 'We cap each classroom batch at 35–40 students to ensure individual attention.' },
      ],
      published: true,
      archived: false,
      enrolledCount: 28,
    },
    {
      id: 'crs-jee-1y',
      slug: 'iit-jee-one-year-target',
      title: 'Prayas IIT-JEE (Main & Advanced) 1-Year',
      shortCode: 'JEE-1Y',
      category: 'IIT-JEE',
      targetExam: 'JEE Main & Advanced 2027',
      eligibleClasses: ['Class 12'],
      duration: '12 Months',
      batchType: 'Classroom Offline',
      feeTotal: 68000,
      installmentCount: 3,
      description: 'Fast-paced intensive program for Class 12 students covering complete Class 12 syllabus alongside systematic revision of Class 11 high-weightage chapters.',
      highlights: ['Class 12 + Parallel Class 11 Revision', '25 Full-Syllabus CBT Mock Exams', 'Board Practical & Viva Guidance'],
      subjects: ['Physics', 'Chemistry', 'Mathematics'],
      curriculum: [
        { module: 'Phase 1: Electrostatics, Solutions & Calculus', topics: ['Gauss Law', 'Electrochemistry', 'Continuity & Differentiability'], hours: 160 },
        { module: 'Phase 2: Magnetism, Coordination & Integration', topics: ['EMI & AC', 'Aldehydes & Ketones', 'Definite Integration & Vectors'], hours: 160 },
        { module: 'Phase 3: Class 11 Revision & Mock Drills', topics: ['Mechanics Sprint', 'Physical Chemistry Revision', 'Rankers Test Series'], hours: 140 },
      ],
      examFrequency: 'Weekly Part Tests + Monthly Cumulative Major Tests',
      studyMaterialSummary: '12 Class-12 Modules + Class-11 Revision Compendium + Formula Handbooks.',
      scheduleSummary: '5 days/week (3:45 PM – 6:45 PM)',
      faqs: [
        { q: 'Are missed lectures recorded for revision?', a: 'Yes, topic-wise recap recordings and annotated class notes are uploaded to the Student Portal.' },
      ],
      published: true,
      archived: false,
      enrolledCount: 22,
    },
    {
      id: 'crs-neet-2y',
      slug: 'neet-ug-two-year-medical',
      title: 'Arogya NEET UG 2-Year Classroom',
      shortCode: 'NEET-2Y',
      category: 'NEET UG',
      targetExam: 'NEET UG 2028',
      eligibleClasses: ['Class 11'],
      duration: '24 Months',
      batchType: 'Classroom Offline',
      feeTotal: 112000,
      installmentCount: 4,
      description: 'Line-by-line NCERT mastery combined with assertion-reason drills and speed-accuracy training in Biology, Chemistry, and Physics for aspiring doctors.',
      highlights: ['NCERT Line-by-Line Biology Mastery', '720-Mark OMR & Speed Drills', 'Physics Numerical Simplification', 'Regular Parent Progress Reviews'],
      subjects: ['Biology', 'Physics', 'Chemistry'],
      curriculum: [
        { module: 'Phase 1: Diversity, Cell Biology & Mechanics', topics: ['Plant & Animal Kingdom', 'Cell Cycle', 'GOC', 'Kinematics'], hours: 190 },
        { module: 'Phase 2: Human Physiology & Chemical Equilibrium', topics: ['Digestion, Circulation & Neural Control', 'Thermodynamics & Equilibrium'], hours: 190 },
        { module: 'Phase 3: Genetics, Biotech & Electrodynamics', topics: ['Molecular Inheritance', 'Biotechnology', 'Optics & Modern Physics'], hours: 210 },
      ],
      examFrequency: 'Weekly Sunday OMR Test (720 Marks NTA Pattern)',
      studyMaterialSummary: 'NCERT Diagram Workbooks, Bio-Flashcards, Physics & Chemistry Modules.',
      scheduleSummary: '4 days/week (4:00 PM – 7:00 PM)',
      faqs: [
        { q: 'Is special support given to Biology students who find Physics tough?', a: 'Yes, dedicated Basic Math & Vector bridge classes are conducted in the first 3 weeks.' },
      ],
      published: true,
      archived: false,
      enrolledCount: 24,
    },
    {
      id: 'crs-jee-drop',
      slug: 'jee-dropper-repeater-batch',
      title: 'Shikhar JEE Dropper / Repeater Intensive',
      shortCode: 'JEE-DRP',
      category: 'Dropper Batches',
      targetExam: 'JEE Main & Advanced 2027',
      eligibleClasses: ['12th Pass / Dropper'],
      duration: '10 Months',
      batchType: 'Classroom Offline',
      feeTotal: 74000,
      installmentCount: 3,
      description: 'Focused full-day academic ecosystem for 12th-passed aspirants targeting a major percentile jump in JEE Main Session 1 & 2 and JEE Advanced.',
      highlights: ['Morning Classes + Supervised Self-Study Library', 'Error-Log Personalized Mentorship', '30+ Full CBT Mock Examinations'],
      subjects: ['Physics', 'Chemistry', 'Mathematics'],
      curriculum: [
        { module: 'Phase 1: High-Yield Foundation & Speed', topics: ['Kinematics to Rotation', 'Mole Concept to Equilibrium', 'Algebra & Calculus Core'], hours: 220 },
        { module: 'Phase 2: Class 12 Mastery & Multi-Concept', topics: ['Electromagnetism', 'Organic Synthesis', 'Coordinate Geometry'], hours: 220 },
      ],
      examFrequency: 'Every Sunday Full-Length CBT + Mid-week Topic Quiz',
      studyMaterialSummary: 'Complete Dropper Ranker Kit + Error Analysis Tracker.',
      scheduleSummary: 'Mon–Sat (9:30 AM – 2:30 PM Classes + Library until 6:00 PM)',
      faqs: [
        { q: 'Can dropper students use the library after class?', a: 'Yes, dedicated supervised self-study seats are included in the dropper program.' },
      ],
      published: true,
      archived: false,
      enrolledCount: 16,
    },
    {
      id: 'crs-neet-drop',
      slug: 'neet-dropper-repeater-batch',
      title: 'Sanjeevani NEET Dropper Intensive',
      shortCode: 'NEET-DRP',
      category: 'Dropper Batches',
      targetExam: 'NEET UG 2027',
      eligibleClasses: ['12th Pass / Dropper'],
      duration: '10 Months',
      batchType: 'Classroom Offline',
      feeTotal: 72000,
      installmentCount: 3,
      description: 'High-discipline daytime dropper batch targeting 650+ scores through daily NCERT testing, mistake elimination, and faculty-guided practice.',
      highlights: ['Daily 45-Min NCERT Drill', '35 Full 720-Mark OMR Tests', 'Individual Score-Gap Diagnosis'],
      subjects: ['Biology', 'Physics', 'Chemistry'],
      curriculum: [
        { module: 'Phase 1: Complete Botany & Zoology Cycle 1', topics: ['Human Physiology', 'Genetics', 'Plant Kingdom', 'Physical Chemistry'], hours: 240 },
        { module: 'Phase 2: Physics & Organic Intensive + Grand Tests', topics: ['Electrostatics to Optics', 'Named Reactions', '35 Grand OMR Tests'], hours: 240 },
      ],
      examFrequency: 'Weekly 720-Mark OMR + Daily Bio/Chem Rapid Tests',
      studyMaterialSummary: 'NCERT Exemplar Compendium + 10,000+ Practice MCQ Bank.',
      scheduleSummary: 'Mon–Sat (9:30 AM – 2:30 PM)',
      faqs: [
        { q: 'Are scholarships available based on previous NEET score?', a: 'Yes, up to 60% fee waiver based on previous NEET score or NEEV-TSE merit.' },
      ],
      published: true,
      archived: false,
      enrolledCount: 18,
    },
    {
      id: 'crs-found-jr',
      slug: 'foundation-junior-classes-6-8',
      title: 'NEEV Ankur Foundation (Classes 6, 7 & 8)',
      shortCode: 'FND-JR',
      category: 'Foundation',
      targetExam: 'School Excellence, Olympiads (NSO/IMO)',
      eligibleClasses: ['Class 6', 'Class 7', 'Class 8'],
      duration: '12 Months',
      batchType: 'Classroom Offline',
      feeTotal: 34000,
      installmentCount: 2,
      description: 'Joyful, curiosity-driven foundation program building logical thinking, mathematical fluency, and scientific reasoning early without rote memorization.',
      highlights: ['School Syllabus + Olympiad Reasoning', 'Activity-Based Science Concepts', 'Mental Ability (MAT) Development'],
      subjects: ['Foundation Science', 'Foundation Math & MAT'],
      curriculum: [
        { module: 'Term 1: Core Concepts & Number Sense', topics: ['Algebraic Thinking', 'Motion & Measurement', 'Matter & Changes'], hours: 100 },
        { module: 'Term 2: Geometry, Reasoning & Olympiads', topics: ['Olympiad Puzzles', 'Light & Circuits', 'Annual Assessment'], hours: 100 },
      ],
      examFrequency: 'Monthly Unit Tests + Quarterly Olympiad Simulations',
      studyMaterialSummary: 'Illustrated Foundation Workbooks + Olympiad Practice Sheets.',
      scheduleSummary: '3 days/week (4:00 PM – 6:00 PM)',
      faqs: [
        { q: 'Will this align with CBSE/ICSE school exams?', a: 'Yes, we cover CBSE school chapters first and then layer Olympiad-level thinking.' },
      ],
      published: true,
      archived: false,
      enrolledCount: 14,
    },
    {
      id: 'crs-found-sr',
      slug: 'foundation-senior-classes-9-10',
      title: 'NEEV Udaan Foundation (Classes 9 & 10)',
      shortCode: 'FND-SR',
      category: 'Foundation',
      targetExam: 'Board Excellence, NTSE & Pre-JEE/NEET',
      eligibleClasses: ['Class 9', 'Class 10'],
      duration: '12 Months',
      batchType: 'Classroom Offline',
      feeTotal: 42000,
      installmentCount: 2,
      description: 'Bridges Class 9–10 CBSE Board excellence with early exposure to NTSE, Science Olympiads, and Class 11 JEE/NEET conceptual rigor.',
      highlights: ['100% CBSE Board Readiness', 'NTSE Stage-1 & 2 MAT Training', 'Pre-JEE/NEET Bridge Modules'],
      subjects: ['Foundation Science', 'Foundation Math & MAT'],
      curriculum: [
        { module: 'Term 1: Physics, Chemistry & Algebra Foundations', topics: ['Motion & Gravitation', 'Chemical Reactions', 'Quadratic & Triangles'], hours: 130 },
        { module: 'Term 2: Board Pre-Boards & Olympiad Prep', topics: ['Electricity & Optics', 'Carbon Compounds', 'Full Board Sample Papers'], hours: 130 },
      ],
      examFrequency: 'Bi-weekly Objective + Subjective Board Tests',
      studyMaterialSummary: 'Board Answer-Writing Guides + NTSE/Olympiad Question Banks.',
      scheduleSummary: '4 days/week (4:00 PM – 6:15 PM)',
      faqs: [
        { q: 'Does this help students choose PCM vs PCB after Class 10?', a: 'Yes, mid-year aptitude mapping helps students and parents make informed stream choices.' },
      ],
      published: true,
      archived: false,
      enrolledCount: 19,
    },
    {
      id: 'crs-school-11-12',
      slug: 'class-11-12-board-plus-cuet',
      title: 'Classes 11–12 Science & CUET Integrated',
      shortCode: 'BRD-CUET',
      category: 'School Academics',
      targetExam: 'CBSE Class 12 Boards & CUET UG',
      eligibleClasses: ['Class 11', 'Class 12'],
      duration: '12 Months',
      batchType: 'Hybrid Classroom',
      feeTotal: 46000,
      installmentCount: 2,
      description: 'Focused academic program designed for high Board percentages alongside CUET Domain & General Test preparation for central universities like DU.',
      highlights: ['Subjective Board Answer Writing', 'CUET MCQ Speed Drills', 'Case-Study & Assertion Questions'],
      subjects: ['Physics', 'Chemistry', 'Mathematics', 'Quantitative & Legal Aptitude'],
      curriculum: [
        { module: 'Board Core Mastery', topics: ['Complete NCERT Exercises & Exemplar', 'Sample Paper Workshops'], hours: 160 },
        { module: 'CUET Domain & General Test', topics: ['Timed CBT Drills', 'General Knowledge & Reasoning'], hours: 80 },
      ],
      examFrequency: 'Bi-weekly Subjective + CUET Objective Tests',
      studyMaterialSummary: 'Board Chapter Summaries + CUET Practice Booklet.',
      scheduleSummary: '4 days/week (3:30 PM – 5:30 PM)',
      faqs: [
        { q: 'Can Commerce students join CUET General Test only?', a: 'Yes, modular CUET Language + General Test enrollment is supported.' },
      ],
      published: true,
      archived: false,
      enrolledCount: 12,
    },
    {
      id: 'crs-ipmat-law',
      slug: 'ipmat-clat-law-entrance',
      title: 'IPMAT & CLAT / Law Entrance Accelerator',
      shortCode: 'IPM-LAW',
      category: 'Other Entrance Exams',
      targetExam: 'IPMAT (IIM Indore/Rohtak), CLAT & AILET',
      eligibleClasses: ['Class 11', 'Class 12', '12th Pass / Dropper'],
      duration: '10 Months',
      batchType: 'Weekend + Test Series',
      feeTotal: 44000,
      installmentCount: 2,
      description: 'Specialized aptitude coaching covering Legal Reasoning, Critical Reading, Quantitative Ability, and Personal Interview readiness for premier management and law universities.',
      highlights: ['Weekly Current Affairs & Legal Compendiums', 'Mock Personal Interview Panels', '25 Full-Length IPMAT/CLAT Mocks'],
      subjects: ['Quantitative & Legal Aptitude'],
      curriculum: [
        { module: 'Verbal, Legal & Logical Core', topics: ['Constitutional & Tort Law Passages', 'Critical Reasoning', 'Data Interpretation'], hours: 110 },
        { module: 'Quant & Interview Prep', topics: ['Modern Math', 'Arithmetic & Geometry', 'WAT & PI Practice'], hours: 90 },
      ],
      examFrequency: 'Weekly Sectional + Bi-weekly Full Mock',
      studyMaterialSummary: 'Monthly Legal & GK Digest + Quant Practice Sets.',
      scheduleSummary: 'Sat & Sun (10:00 AM – 1:30 PM) + Wednesday Evening GK Clinic',
      faqs: [
        { q: 'Is prior knowledge of law required for CLAT?', a: 'No, CLAT tests reading comprehension and principle-based legal reasoning.' },
      ],
      published: true,
      archived: false,
      enrolledCount: 8,
    },
    {
      id: 'crs-ca-comm',
      slug: 'ca-foundation-commerce-excellence',
      title: 'CA Foundation & Class 11–12 Commerce',
      shortCode: 'CA-COM',
      category: 'Other Entrance Exams',
      targetExam: 'ICAI CA Foundation & Class 12 Commerce Boards',
      eligibleClasses: ['Class 11', 'Class 12', '12th Pass / Dropper'],
      duration: '10 Months',
      batchType: 'Classroom Offline',
      feeTotal: 38000,
      installmentCount: 2,
      description: 'Structured coaching for Accounting, Business Laws, Quantitative Aptitude, and Business Economics tailored for Commerce students aiming at Chartered Accountancy.',
      highlights: ['ICAI Pattern Subjective & Objective Mocks', 'Case-Law Writing Workshops', 'Business Math Shortcut Drills'],
      subjects: ['Accountancy & Commerce', 'Quantitative & Legal Aptitude'],
      curriculum: [
        { module: 'Paper 1 & 2: Accounting & Business Laws', topics: ['Journal to Final Accounts', 'Indian Contract Act', 'Sale of Goods Act'], hours: 140 },
        { module: 'Paper 3 & 4: Quant Aptitude & Economics', topics: ['Time Value of Money', 'Statistics', 'Demand, Supply & Macro'], hours: 120 },
      ],
      examFrequency: 'Weekly ICAI-Format Chapter Tests',
      studyMaterialSummary: 'ICAI-Aligned Concept Books + Case Law Digest.',
      scheduleSummary: 'Mon–Fri (4:00 PM – 6:30 PM)',
      faqs: [
        { q: 'Can Class 12 students start CA Foundation preparation early?', a: 'Yes, our integrated batch prepares students smoothly right alongside Class 12 Commerce.' },
      ],
      published: true,
      archived: false,
      enrolledCount: 10,
    },
  ];

  const faculty: FacultyMember[] = [
    {
      id: 'fac-001',
      name: 'Dr. Vikramaditya Verma',
      department: 'Physics',
      subject: 'Physics',
      qualifications: 'Ph.D., M.Tech (IIT Delhi)',
      experienceYears: 14,
      specialization: 'Mechanics, Electrodynamics & JEE Advanced Problem Solving',
      bio: 'Former senior JEE mentor specializing in visual mechanics and multi-concept numerical derivation without formula memorization.',
      email: 'vikram.verma@demo.neevfoundation.in',
      phone: '+91 98120 33001',
      assignedBatchIds: ['bat-01', 'bat-02', 'bat-04', 'bat-07'],
      employmentStatus: 'Full-Time',
      attendancePercent: 98,
      isDemoProfile: true,
    },
    {
      id: 'fac-002',
      name: 'Prof. Anjali Kulkarni',
      department: 'Chemistry',
      subject: 'Chemistry',
      qualifications: 'M.Sc. Chemistry (University of Delhi), CSIR-NET',
      experienceYears: 11,
      specialization: 'Organic Reaction Mechanisms & Stereochemistry',
      bio: 'Known for intuitive mechanism mapping and high-scoring NCERT organic/inorganic retention frameworks.',
      email: 'anjali.kulkarni@demo.neevfoundation.in',
      phone: '+91 98120 33002',
      assignedBatchIds: ['bat-01', 'bat-03', 'bat-05', 'bat-08'],
      employmentStatus: 'Full-Time',
      attendancePercent: 96,
      isDemoProfile: true,
    },
    {
      id: 'fac-003',
      name: 'Er. Raghavendra Nair',
      department: 'Mathematics',
      subject: 'Mathematics',
      qualifications: 'B.Tech (NIT Kurukshetra)',
      experienceYears: 12,
      specialization: 'Calculus, Coordinate Geometry & Olympiad Math',
      bio: 'Focuses on graphical intuition and multiple-approach problem solving for JEE Main and Advanced.',
      email: 'raghav.nair@demo.neevfoundation.in',
      phone: '+91 98120 33003',
      assignedBatchIds: ['bat-01', 'bat-02', 'bat-04', 'bat-12'],
      employmentStatus: 'Full-Time',
      attendancePercent: 97,
      isDemoProfile: true,
    },
    {
      id: 'fac-004',
      name: 'Dr. Sakshi Malhotra',
      department: 'Biology',
      subject: 'Biology',
      qualifications: 'M.Sc., Ph.D. Life Sciences (Panjab University)',
      experienceYears: 10,
      specialization: 'Human Physiology, Genetics & NCERT Line Mastery',
      bio: 'Specializes in diagram-first NEET Biology teaching and assertion-reason accuracy drills.',
      email: 'sakshi.malhotra@demo.neevfoundation.in',
      phone: '+91 98120 33004',
      assignedBatchIds: ['bat-03', 'bat-06', 'bat-09'],
      employmentStatus: 'Full-Time',
      attendancePercent: 99,
      isDemoProfile: true,
    },
    {
      id: 'fac-005',
      name: 'Prof. Harshvardhan Singh',
      department: 'Physics',
      subject: 'Physics',
      qualifications: 'M.Sc. Physics (IIT Roorkee)',
      experienceYears: 9,
      specialization: 'NEET Physics Simplification, Optics & Modern Physics',
      bio: 'Helps medical aspirants overcome Physics numerical anxiety through structured dimensional and ratio techniques.',
      email: 'harsh.singh@demo.neevfoundation.in',
      phone: '+91 98120 33005',
      assignedBatchIds: ['bat-03', 'bat-06', 'bat-09', 'bat-12'],
      employmentStatus: 'Full-Time',
      attendancePercent: 95,
      isDemoProfile: true,
    },
    {
      id: 'fac-006',
      name: 'Dr. Nitin Aggarwal',
      department: 'Chemistry',
      subject: 'Chemistry',
      qualifications: 'Ph.D. Physical Chemistry (IIT Kanpur)',
      experienceYears: 13,
      specialization: 'Thermodynamics, Electrochemistry & Ionic Equilibrium',
      bio: 'Breaks complex physical chemistry numericals into clear 3-step algorithmic templates.',
      email: 'nitin.aggarwal@demo.neevfoundation.in',
      phone: '+91 98120 33006',
      assignedBatchIds: ['bat-02', 'bat-04', 'bat-07', 'bat-09'],
      employmentStatus: 'Full-Time',
      attendancePercent: 97,
      isDemoProfile: true,
    },
    {
      id: 'fac-007',
      name: 'Prof. Kavita Deshmukh',
      department: 'Biology',
      subject: 'Biology',
      qualifications: 'M.Sc. Botany (BHU)',
      experienceYears: 8,
      specialization: 'Plant Physiology, Ecology & Biotechnology',
      bio: 'Builds rock-solid retention in Botany using comparative tables and active recall quizzes.',
      email: 'kavita.deshmukh@demo.neevfoundation.in',
      phone: '+91 98120 33007',
      assignedBatchIds: ['bat-05', 'bat-06', 'bat-08'],
      employmentStatus: 'Full-Time',
      attendancePercent: 94,
      isDemoProfile: true,
    },
    {
      id: 'fac-008',
      name: 'Er. Devendra Chouhan',
      department: 'Mathematics',
      subject: 'Mathematics',
      qualifications: 'B.Tech, M.Tech (DTU Delhi)',
      experienceYears: 9,
      specialization: 'Algebra, Probability & Vectors-3D',
      bio: 'Dedicated mentor for JEE Dropper and Class 12 Board + JEE integrated cohorts.',
      email: 'devendra.chouhan@demo.neevfoundation.in',
      phone: '+91 98120 33008',
      assignedBatchIds: ['bat-05', 'bat-07', 'bat-08'],
      employmentStatus: 'Full-Time',
      attendancePercent: 96,
      isDemoProfile: true,
    },
    {
      id: 'fac-009',
      name: 'Mrs. Priya Tanwar',
      department: 'Foundation',
      subject: 'Foundation Science',
      qualifications: 'M.Sc., B.Ed. (MDU Rohtak)',
      experienceYears: 10,
      specialization: 'Classes 6–10 Foundation Science & NTSE Prep',
      bio: 'Creates engaging demonstration-led science classrooms for middle and high school foundation learners.',
      email: 'priya.tanwar@demo.neevfoundation.in',
      phone: '+91 98120 33009',
      assignedBatchIds: ['bat-10', 'bat-11'],
      employmentStatus: 'Full-Time',
      attendancePercent: 98,
      isDemoProfile: true,
    },
    {
      id: 'fac-010',
      name: 'Mr. Rohitashv Garg',
      department: 'Foundation',
      subject: 'Foundation Math & MAT',
      qualifications: 'M.Sc. Mathematics, Gold Medalist',
      experienceYears: 8,
      specialization: 'IMO Olympiads, NTSE MAT & Class 9–10 Geometry',
      bio: 'Guides young students in logical puzzles, proof writing, and competitive math confidence.',
      email: 'rohit.garg@demo.neevfoundation.in',
      phone: '+91 98120 33010',
      assignedBatchIds: ['bat-10', 'bat-11'],
      employmentStatus: 'Full-Time',
      attendancePercent: 95,
      isDemoProfile: true,
    },
    {
      id: 'fac-011',
      name: 'CA Aditya Bansal',
      department: 'Commerce & CA',
      subject: 'Accountancy & Commerce',
      qualifications: 'Chartered Accountant (ICAI), B.Com (Hons) SRCC',
      experienceYears: 7,
      specialization: 'Financial Accounting, Corporate Laws & Taxation',
      bio: 'Mentors CA Foundation and Class 11–12 Commerce students with practical balance-sheet workshops.',
      email: 'aditya.bansal@demo.neevfoundation.in',
      phone: '+91 98120 33011',
      assignedBatchIds: ['bat-14', 'bat-15'],
      employmentStatus: 'Senior Visiting',
      attendancePercent: 93,
      isDemoProfile: true,
    },
    {
      id: 'fac-012',
      name: 'Adv. Meera Vashisht',
      department: 'Law & Aptitude',
      subject: 'Quantitative & Legal Aptitude',
      qualifications: 'LL.M. (NLU Delhi), NET Qualified',
      experienceYears: 6,
      specialization: 'CLAT Legal Reasoning, IPMAT Verbal & Critical Thinking',
      bio: 'Trains law and management entrance aspirants in passage-based legal deduction and interview articulation.',
      email: 'meera.vashisht@demo.neevfoundation.in',
      phone: '+91 98120 33012',
      assignedBatchIds: ['bat-13', 'bat-15'],
      employmentStatus: 'Senior Visiting',
      attendancePercent: 94,
      isDemoProfile: true,
    },
  ];

  const batches: Batch[] = [
    { id: 'bat-01', name: 'Sankalp JEE-12 Alpha', code: 'SJP-12A', courseId: 'crs-jee-1y', academicSession: '2026–27', capacity: 40, enrolledCount: 12, leadFacultyId: 'fac-001', classroomId: 'room-101', schedule: 'Mon–Fri', timing: '3:45 PM – 6:45 PM', status: 'Active' },
    { id: 'bat-02', name: 'Sankalp JEE-11 Morning', code: 'SJP-11M', courseId: 'crs-jee-2y', academicSession: '2026–27', capacity: 40, enrolledCount: 10, leadFacultyId: 'fac-003', classroomId: 'room-102', schedule: 'Mon, Tue, Thu, Fri', timing: '4:00 PM – 7:00 PM', status: 'Active' },
    { id: 'bat-03', name: 'Arogya NEET-12 Alpha', code: 'ANP-12A', courseId: 'crs-neet-2y', academicSession: '2026–27', capacity: 40, enrolledCount: 10, leadFacultyId: 'fac-004', classroomId: 'room-103', schedule: 'Mon, Wed, Thu, Sat', timing: '4:00 PM – 7:00 PM', status: 'Active' },
    { id: 'bat-04', name: 'Shikhar JEE Dropper A', code: 'SJD-01', courseId: 'crs-jee-drop', academicSession: '2026–27', capacity: 35, enrolledCount: 8, leadFacultyId: 'fac-006', classroomId: 'room-101', schedule: 'Mon–Sat', timing: '9:30 AM – 2:30 PM', status: 'Active' },
    { id: 'bat-05', name: 'Sankalp JEE-11 Evening', code: 'SJP-11E', courseId: 'crs-jee-2y', academicSession: '2026–27', capacity: 40, enrolledCount: 8, leadFacultyId: 'fac-002', classroomId: 'room-104', schedule: 'Tue, Wed, Fri, Sat', timing: '4:00 PM – 7:00 PM', status: 'Active' },
    { id: 'bat-06', name: 'Arogya NEET-11 Beta', code: 'ANP-11B', courseId: 'crs-neet-2y', academicSession: '2026–27', capacity: 40, enrolledCount: 8, leadFacultyId: 'fac-005', classroomId: 'room-103', schedule: 'Mon, Tue, Thu, Fri', timing: '4:00 PM – 7:00 PM', status: 'Active' },
    { id: 'bat-07', name: 'Prayas JEE-12 Beta', code: 'PJP-12B', courseId: 'crs-jee-1y', academicSession: '2026–27', capacity: 35, enrolledCount: 8, leadFacultyId: 'fac-008', classroomId: 'room-102', schedule: 'Mon–Fri', timing: '3:45 PM – 6:45 PM', status: 'Active' },
    { id: 'bat-08', name: 'Shikhar JEE Dropper B', code: 'SJD-02', courseId: 'crs-jee-drop', academicSession: '2026–27', capacity: 35, enrolledCount: 7, leadFacultyId: 'fac-002', classroomId: 'room-104', schedule: 'Mon–Sat', timing: '9:30 AM – 2:30 PM', status: 'Active' },
    { id: 'bat-09', name: 'Sanjeevani NEET Dropper', code: 'SND-01', courseId: 'crs-neet-drop', academicSession: '2026–27', capacity: 40, enrolledCount: 9, leadFacultyId: 'fac-004', classroomId: 'room-103', schedule: 'Mon–Sat', timing: '9:30 AM – 2:30 PM', status: 'Active' },
    { id: 'bat-10', name: 'Ankur Foundation 6–8', code: 'FND-68', courseId: 'crs-found-jr', academicSession: '2026–27', capacity: 35, enrolledCount: 8, leadFacultyId: 'fac-009', classroomId: 'room-105', schedule: 'Mon, Wed, Fri', timing: '4:00 PM – 6:00 PM', status: 'Active' },
    { id: 'bat-11', name: 'Udaan Foundation 9–10', code: 'FND-910', courseId: 'crs-found-sr', academicSession: '2026–27', capacity: 35, enrolledCount: 8, leadFacultyId: 'fac-010', classroomId: 'room-105', schedule: 'Tue, Thu, Fri, Sat', timing: '4:00 PM – 6:15 PM', status: 'Active' },
    { id: 'bat-12', name: 'Board + CUET Science', code: 'BRD-12S', courseId: 'crs-school-11-12', academicSession: '2026–27', capacity: 35, enrolledCount: 7, leadFacultyId: 'fac-005', classroomId: 'room-104', schedule: 'Mon, Tue, Thu, Sat', timing: '3:30 PM – 5:30 PM', status: 'Active' },
    { id: 'bat-13', name: 'IPMAT & CLAT Weekend', code: 'LAW-WK', courseId: 'crs-ipmat-law', academicSession: '2026–27', capacity: 30, enrolledCount: 6, leadFacultyId: 'fac-012', classroomId: 'room-lab', schedule: 'Sat & Sun', timing: '10:00 AM – 1:30 PM', status: 'Active' },
    { id: 'bat-14', name: 'CA Foundation Prime', code: 'CAF-01', courseId: 'crs-ca-comm', academicSession: '2026–27', capacity: 35, enrolledCount: 6, leadFacultyId: 'fac-011', classroomId: 'room-102', schedule: 'Mon–Fri', timing: '4:00 PM – 6:30 PM', status: 'Active' },
    { id: 'bat-15', name: 'Commerce + CUET Integrated', code: 'COM-12', courseId: 'crs-ca-comm', academicSession: '2026–27', capacity: 35, enrolledCount: 5, leadFacultyId: 'fac-011', classroomId: 'room-lab', schedule: 'Mon, Wed, Fri', timing: '4:00 PM – 6:00 PM', status: 'Upcoming' },
  ];

  // Generate 120 Students and 80 Parents with relational linkage
  const students: Student[] = [];
  const parents: ParentAccount[] = [];

  for (let i = 0; i < 80; i++) {
    const lastName = LAST_NAMES[i % LAST_NAMES.length];
    const pFirst = PARENT_FIRST_NAMES[i % PARENT_FIRST_NAMES.length];
    const isMother = i % 3 === 2;
    const parId = `par-${String(i + 1).padStart(3, '0')}`;
    const occupations = ['Business Owner', 'Govt. Officer', 'Doctor', 'Engineer', 'Bank Manager', 'Educator', 'Advocate'];
    parents.push({
      id: parId,
      name: i === 0 ? 'Rajesh Sharma' : `${pFirst} ${lastName}`,
      relation: isMother ? 'Mother' : 'Father',
      email: i === 0 ? 'rajesh.sharma@demo.neevfoundation.in' : `parent.${i + 1}@demo.neevfoundation.in`,
      phone: `+91 9812${String(100000 + i * 713).slice(0, 6)}`,
      occupation: occupations[i % occupations.length],
      studentIds: [],
      activated: i < 72,
    });
  }

  for (let i = 0; i < 120; i++) {
    const isFemale = i % 2 === 1;
    const firstName = i === 0
      ? 'Aarav'
      : i === 1
      ? 'Ananya'
      : isFemale
      ? FIRST_NAMES_FEMALE[i % FIRST_NAMES_FEMALE.length]
      : FIRST_NAMES_MALE[i % FIRST_NAMES_MALE.length];
    const parentIndex = i < 40 ? i : (i - 40) % 80; // First 40 parents get 2 children (including par-001 having Aarav & Ananya!)
    const parent = parents[parentIndex];
    const parentLastName = parent.name.split(' ').slice(-1)[0];
    const batch = i === 0 ? batches[0] : i === 1 ? batches[10] : batches[i % batches.length];
    const course = courses.find((c) => c.id === batch.courseId)!;

    const stuId = `stu-${String(i + 1).padStart(3, '0')}`;
    parent.studentIds.push(stuId);

    const scholarshipPct = i % 7 === 0 ? 25 : i % 11 === 0 ? 50 : 0;
    const discountAmount = Math.round((course.feeTotal * scholarshipPct) / 100);
    const netFee = course.feeTotal - discountAmount;
    const paidRatio = i === 0 ? 0.75 : i === 1 ? 0.5 : (50 + seeded(i, 51)) / 100;
    const paidFee = Math.round((netFee * paidRatio) / 500) * 500;

    const currentClass =
      course.eligibleClasses[0] === '12th Pass / Dropper'
        ? '12th Pass'
        : course.eligibleClasses[seeded(i, course.eligibleClasses.length)];

    students.push({
      id: stuId,
      studentCode: `NEEV-26-${String(1001 + i)}`,
      name: i === 0 ? 'Aarav Sharma' : i === 1 ? 'Ananya Sharma' : `${firstName} ${parentLastName}`,
      gender: isFemale ? 'Female' : 'Male',
      currentClass,
      courseId: course.id,
      batchId: batch.id,
      parentId: parent.id,
      email: i === 0 ? 'aarav.sharma@demo.neevfoundation.in' : `student.${i + 1}@demo.neevfoundation.in`,
      phone: `+91 9896${String(100000 + i * 521).slice(0, 6)}`,
      enrollmentDate: `2026-04-${String(1 + (i % 25)).padStart(2, '0')}`,
      status: i > 116 ? 'Archived' : 'Active',
      attendancePercent: i === 0 ? 92 : 74 + seeded(i + 3, 25),
      latestScorePercent: i === 0 ? 84 : 52 + seeded(i + 9, 44),
      batchRank: (i % 12) + 1,
      totalFee: course.feeTotal,
      paidFee: Math.min(paidFee, netFee),
      discountAmount,
      scholarshipPercent: scholarshipPct,
    });
  }

  // Recompute actual batch enrolled counts from generated students
  batches.forEach((b) => {
    b.enrolledCount = students.filter((s) => s.batchId === b.id && s.status === 'Active').length;
  });

  // Generate Timetable Slots
  const timetable: TimetableSlot[] = [
    { id: 'tt-01', batchId: 'bat-01', dayOfWeek: 'Mon', startTime: '15:45', endTime: '17:15', subjectName: 'Physics', facultyId: 'fac-001', classroomId: 'room-101', status: 'Scheduled' },
    { id: 'tt-02', batchId: 'bat-01', dayOfWeek: 'Mon', startTime: '17:25', endTime: '18:55', subjectName: 'Mathematics', facultyId: 'fac-003', classroomId: 'room-101', status: 'Scheduled' },
    { id: 'tt-03', batchId: 'bat-01', dayOfWeek: 'Tue', startTime: '15:45', endTime: '17:15', subjectName: 'Chemistry', facultyId: 'fac-002', classroomId: 'room-101', status: 'Scheduled' },
    { id: 'tt-04', batchId: 'bat-01', dayOfWeek: 'Tue', startTime: '17:25', endTime: '18:55', subjectName: 'Physics', facultyId: 'fac-001', classroomId: 'room-101', status: 'Scheduled' },
    { id: 'tt-05', batchId: 'bat-01', dayOfWeek: 'Wed', startTime: '15:45', endTime: '17:15', subjectName: 'Mathematics', facultyId: 'fac-003', classroomId: 'room-101', status: 'Scheduled' },
    { id: 'tt-06', batchId: 'bat-01', dayOfWeek: 'Wed', startTime: '17:25', endTime: '18:55', subjectName: 'Chemistry', facultyId: 'fac-002', classroomId: 'room-101', status: 'Rescheduled', note: 'Shifted to Room 102 for Smart Lab demo' },
    { id: 'tt-07', batchId: 'bat-01', dayOfWeek: 'Thu', startTime: '15:45', endTime: '17:15', subjectName: 'Physics', facultyId: 'fac-001', classroomId: 'room-101', status: 'Scheduled' },
    { id: 'tt-08', batchId: 'bat-01', dayOfWeek: 'Fri', startTime: '15:45', endTime: '17:15', subjectName: 'Mathematics', facultyId: 'fac-003', classroomId: 'room-101', status: 'Scheduled' },
    { id: 'tt-09', batchId: 'bat-01', dayOfWeek: 'Sat', startTime: '10:00', endTime: '11:30', subjectName: 'Doubt Clinic (PCM)', facultyId: 'fac-001', classroomId: 'room-lab', status: 'Scheduled' },
    { id: 'tt-10', batchId: 'bat-03', dayOfWeek: 'Mon', startTime: '16:00', endTime: '17:30', subjectName: 'Biology', facultyId: 'fac-004', classroomId: 'room-103', status: 'Scheduled' },
    { id: 'tt-11', batchId: 'bat-03', dayOfWeek: 'Wed', startTime: '16:00', endTime: '17:30', subjectName: 'Physics', facultyId: 'fac-005', classroomId: 'room-103', status: 'Scheduled' },
    { id: 'tt-12', batchId: 'bat-11', dayOfWeek: 'Tue', startTime: '16:00', endTime: '17:15', subjectName: 'Foundation Math & MAT', facultyId: 'fac-010', classroomId: 'room-105', status: 'Scheduled' },
    { id: 'tt-13', batchId: 'bat-11', dayOfWeek: 'Thu', startTime: '16:00', endTime: '17:15', subjectName: 'Foundation Science', facultyId: 'fac-009', classroomId: 'room-105', status: 'Scheduled' },
  ];

  // Generate 6 months of attendance records for key batches + sampled records
  const attendance: AttendanceRecord[] = [];
  const today = new Date();
  for (let d = 1; d <= 90; d++) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - d);
    if (dt.getDay() === 0) continue; // skip Sundays
    const dateStr = dt.toISOString().slice(0, 10);
    // Record attendance for first 25 students across past 90 days (covering stu-001, stu-002, and bat-01)
    for (let s = 0; s < 24; s++) {
      const st = students[s];
      const roll = seeded(d * 31 + s, 100);
      const status: 'Present' | 'Absent' | 'Late' = roll < 86 ? 'Present' : roll < 94 ? 'Late' : 'Absent';
      attendance.push({
        id: `att-${dateStr}-${st.id}`,
        date: dateStr,
        batchId: st.batchId,
        studentId: st.id,
        subjectName: d % 3 === 0 ? 'Physics' : d % 3 === 1 ? 'Chemistry' : 'Mathematics',
        status,
        markedByFacultyId: 'fac-001',
      });
    }
  }

  // Monthly Performance (6 months)
  const months = ['Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026'];
  const monthlyPerformance: Record<string, MonthlyPerformancePoint[]> = {};
  students.slice(0, 30).forEach((st, idx) => {
    monthlyPerformance[st.id] = months.map((m, mi) => ({
      month: m,
      avgScorePercent: Math.min(98, Math.max(45, (idx === 0 ? 74 : 58 + (idx % 20)) + mi * 2 + seeded(idx + mi, 5))),
      attendancePercent: Math.min(100, Math.max(68, st.attendancePercent - 3 + mi)),
      targetPercent: idx === 0 ? 88 : 80,
      batchAveragePercent: 68 + mi * 1.5,
    }));
  });

  // Generate 50 Assignments
  const assignments: Assignment[] = [];
  const sampleTopics = [
    'Electrostatics & Gauss Law Problem Sheet',
    'Rotational Dynamics Advanced DPP',
    'GOC & Isomerism Worksheet',
    'Definite Integration Practice Set',
    'Human Physiology NCERT Revision',
    'Chemical Kinetics Rate Law Numericals',
    'Ray Optics Lens Maker Exercises',
    'Quadratic & Complex Numbers Drill',
    'Plant Physiology Diagram Labeling',
    'Thermodynamics First & Second Law Sheet',
  ];
  for (let i = 0; i < 50; i++) {
    const batch = i < 12 ? batches[0] : batches[i % batches.length];
    const course = courses.find((c) => c.id === batch.courseId)!;
    const subj = course.subjects[i % course.subjects.length];
    const offsetDays = i < 4 ? 4 + i : i < 8 ? -2 : 7 - (i % 15);
    assignments.push({
      id: `asg-${String(i + 1).padStart(3, '0')}`,
      title: `${sampleTopics[i % sampleTopics.length]} #${Math.floor(i / 10) + 1}`,
      subjectName: subj,
      courseId: course.id,
      batchId: batch.id,
      facultyId: batch.leadFacultyId,
      dueDate: addDaysISO(offsetDays),
      maxMarks: i % 2 === 0 ? 40 : 50,
      description: `Solve all questions neatly showing intermediate steps. Upload a scanned PDF or clear notebook photos before ${addDaysISO(offsetDays)}.`,
      publishedAt: addDaysISO(offsetDays - 7),
      status: offsetDays < -5 ? 'Closed' : 'Active',
    });
  }

  const submissions: AssignmentSubmission[] = [
    {
      id: 'subm-001',
      assignmentId: 'asg-005',
      studentId: 'stu-001',
      submittedAt: addDaysISO(-3),
      fileName: 'Aarav_Sharma_Optics_Solutions.pdf',
      notes: 'Completed all 20 problems including bonus HOTS.',
      status: 'Evaluated',
      marksObtained: 37,
      feedback: 'Clear ray diagrams. Watch sign convention in Q14.',
    },
    {
      id: 'subm-002',
      assignmentId: 'asg-006',
      studentId: 'stu-001',
      submittedAt: addDaysISO(-1),
      fileName: 'Aarav_Chem_Kinetics.pdf',
      notes: 'Submitted before deadline.',
      status: 'Submitted',
    },
  ];

  // Interactive JEE Mock Exam Questions (Single MCQ, Multi MCQ, Numerical)
  const jeeQuestions: ExamQuestion[] = [
    {
      id: 'q-jee-1',
      section: 'Physics',
      subjectName: 'Physics',
      chapter: 'Kinematics',
      type: 'single_mcq',
      prompt: 'A particle is projected with velocity 20 m/s at an angle of 60° with the horizontal. What is the radius of curvature of its trajectory at the highest point? (Take g = 10 m/s²)',
      options: ['5 m', '10 m', '20 m', '40 m'],
      correctAnswer: '1',
      positiveMarks: 4,
      negativeMarks: 1,
      solution: 'At the highest point, speed v = u cos(60°) = 20 × 0.5 = 10 m/s, and normal acceleration a_n = g = 10 m/s². Radius of curvature R = v² / g = 100 / 10 = 10 m.',
      difficulty: 'Moderate',
    },
    {
      id: 'q-jee-2',
      section: 'Physics',
      subjectName: 'Physics',
      chapter: 'Electrostatics',
      type: 'multi_mcq',
      prompt: 'Which of the following statements are true regarding an isolated charged spherical conductor of radius R? (Select all that apply)',
      options: [
        'Electric field inside the conductor is zero in electrostatic equilibrium',
        'Electric potential is constant throughout the volume of the conductor',
        'Surface charge density is non-uniform on a symmetric isolated sphere',
        'Electrostatic field lines are always perpendicular to the surface',
      ],
      correctAnswer: '0,1,3',
      positiveMarks: 4,
      negativeMarks: 2,
      solution: 'Inside an isolated spherical conductor, E = 0, potential V is constant everywhere inside and on the surface, and field lines meet the surface perpendicularly. Charge density on a symmetric sphere is uniform.',
      difficulty: 'Moderate',
    },
    {
      id: 'q-jee-3',
      section: 'Physics',
      subjectName: 'Physics',
      chapter: 'Current Electricity',
      type: 'numerical',
      prompt: 'Two resistors of 6 Ω and 3 Ω are connected in parallel across a 12 V ideal battery. Calculate the total current (in Amperes) drawn from the battery.',
      correctAnswer: '6',
      positiveMarks: 4,
      negativeMarks: 0,
      solution: 'Equivalent resistance R_eq = (6 × 3) / (6 + 3) = 18 / 9 = 2 Ω. Total current I = V / R_eq = 12 / 2 = 6 A.',
      difficulty: 'Easy',
    },
    {
      id: 'q-jee-4',
      section: 'Chemistry',
      subjectName: 'Chemistry',
      chapter: 'Chemical Bonding',
      type: 'single_mcq',
      prompt: 'According to VSEPR theory, what is the hybridization and molecular geometry of XeF₄?',
      options: ['sp³d, See-saw', 'sp³d², Square planar', 'sp³d², Octahedral', 'sp³, Tetrahedral'],
      correctAnswer: '1',
      positiveMarks: 4,
      negativeMarks: 1,
      solution: 'XeF₄ has 4 bond pairs and 2 lone pairs on Xe (steric number 6 → sp³d²). The two lone pairs occupy axial positions, resulting in a square planar geometry.',
      difficulty: 'Easy',
    },
    {
      id: 'q-jee-5',
      section: 'Chemistry',
      subjectName: 'Chemistry',
      chapter: 'Thermodynamics',
      type: 'numerical',
      prompt: 'For a reaction at 300 K, ΔH = -30 kJ/mol and ΔS = -100 J/(mol·K). At what temperature (in Kelvin) does ΔG become zero?',
      correctAnswer: '300',
      positiveMarks: 4,
      negativeMarks: 0,
      solution: 'ΔG = ΔH - TΔS = 0 ⇒ T = ΔH / ΔS = (-30,000 J/mol) / (-100 J/mol·K) = 300 K.',
      difficulty: 'Easy',
    },
    {
      id: 'q-jee-6',
      section: 'Chemistry',
      subjectName: 'Chemistry',
      chapter: 'GOC & Hydrocarbons',
      type: 'single_mcq',
      prompt: 'Which carbocation among the following has the highest stability in aqueous solution?',
      options: ['CH₃⁺', 'CH₃CH₂⁺', '(CH₃)₃C⁺', 'CH₂=CH⁺'],
      correctAnswer: '2',
      positiveMarks: 4,
      negativeMarks: 1,
      solution: 'Tertiary butyl carbocation (CH₃)₃C⁺ is stabilized by 9 α-hydrogens (hyperconjugation) and +I effect of three methyl groups.',
      difficulty: 'Easy',
    },
    {
      id: 'q-jee-7',
      section: 'Mathematics',
      subjectName: 'Mathematics',
      chapter: 'Differential Calculus',
      type: 'single_mcq',
      prompt: 'If f(x) = x³ - 3x² + 4, what is the local minimum value of f(x) for x > 0?',
      options: ['0', '2', '4', '-2'],
      correctAnswer: '0',
      positiveMarks: 4,
      negativeMarks: 1,
      solution: "f'(x) = 3x² - 6x = 3x(x - 2) = 0 ⇒ x = 0 or x = 2. f''(2) = 6 > 0, so x = 2 is a local minimum. f(2) = 8 - 12 + 4 = 0.",
      difficulty: 'Moderate',
    },
    {
      id: 'q-jee-8',
      section: 'Mathematics',
      subjectName: 'Mathematics',
      chapter: 'Quadratic Equations',
      type: 'multi_mcq',
      prompt: 'For the quadratic equation x² - 5x + 6 = 0, which of the following statements hold true?',
      options: [
        'Sum of roots is 5',
        'Product of roots is 6',
        'Discriminant is negative',
        'Both roots are prime numbers',
      ],
      correctAnswer: '0,1,3',
      positiveMarks: 4,
      negativeMarks: 2,
      solution: 'Roots are 2 and 3 (both prime). Sum = 2 + 3 = 5, Product = 6, Discriminant = 25 - 24 = 1 > 0.',
      difficulty: 'Easy',
    },
    {
      id: 'q-jee-9',
      section: 'Mathematics',
      subjectName: 'Mathematics',
      chapter: 'Integral Calculus',
      type: 'numerical',
      prompt: 'Evaluate the definite integral ∫₀² (3x² + 2x) dx.',
      correctAnswer: '12',
      positiveMarks: 4,
      negativeMarks: 0,
      solution: 'Antiderivative is x³ + x². Evaluated from 0 to 2: (2³ + 2²) - 0 = 8 + 4 = 12.',
      difficulty: 'Easy',
    },
  ];

  const neetQuestions: ExamQuestion[] = [
    {
      id: 'q-neet-1',
      section: 'Biology',
      subjectName: 'Biology',
      chapter: 'Cell: The Unit of Life',
      type: 'single_mcq',
      prompt: 'Which cell organelle is primarily responsible for packaging and modification of glycoproteins and glycolipids?',
      options: ['Rough Endoplasmic Reticulum', 'Golgi Apparatus', 'Lysosome', 'Peroxisome'],
      correctAnswer: '1',
      positiveMarks: 4,
      negativeMarks: 1,
      solution: 'Per NCERT Class 11 Biology, the Golgi apparatus is the important site of formation of glycoproteins and glycolipids.',
      difficulty: 'Easy',
    },
    {
      id: 'q-neet-2',
      section: 'Biology',
      subjectName: 'Biology',
      chapter: 'Human Physiology',
      type: 'single_mcq',
      prompt: 'In human blood clotting, prothrombin is converted into active thrombin by which enzyme complex?',
      options: ['Fibrinogenase', 'Thrombokinase', 'Plasmin', 'Heparin'],
      correctAnswer: '1',
      positiveMarks: 4,
      negativeMarks: 1,
      solution: 'Thrombokinase (prothrombin activator) in the presence of Ca²⁺ ions converts inactive prothrombin into active thrombin.',
      difficulty: 'Moderate',
    },
    {
      id: 'q-neet-3',
      section: 'Physics',
      subjectName: 'Physics',
      chapter: 'Optics',
      type: 'single_mcq',
      prompt: 'A convex lens of focal length 20 cm is placed in contact with a concave lens of focal length 40 cm. What is the power of the combination?',
      options: ['+2.5 D', '-2.5 D', '+5.0 D', '+1.5 D'],
      correctAnswer: '0',
      positiveMarks: 4,
      negativeMarks: 1,
      solution: 'P₁ = +100/20 = +5 D; P₂ = -100/40 = -2.5 D. Net Power P = P₁ + P₂ = +2.5 D.',
      difficulty: 'Easy',
    },
    {
      id: 'q-neet-4',
      section: 'Chemistry',
      subjectName: 'Chemistry',
      chapter: 'Equilibrium',
      type: 'single_mcq',
      prompt: 'What is the pH of a 0.001 M HCl aqueous solution at 298 K?',
      options: ['1', '2', '3', '4'],
      correctAnswer: '2',
      positiveMarks: 4,
      negativeMarks: 1,
      solution: 'HCl is a strong acid: [H⁺] = 10⁻³ M ⇒ pH = -log₁₀(10⁻³) = 3.',
      difficulty: 'Easy',
    },
  ];

  // Generate 30 Examinations
  const examinations: Examination[] = [
    {
      id: 'exm-001',
      title: 'NEEV All-India Pattern JEE Main Mock Test #04',
      examType: 'Mock Test',
      targetTrack: 'IIT-JEE',
      courseId: 'crs-jee-1y',
      batchId: 'bat-01',
      scheduledDate: todayISO(),
      durationMinutes: 25,
      totalMarks: 36,
      negativeMarking: true,
      mode: 'Online',
      status: 'Published',
      instructions: [
        'Total 9 questions divided equally across Physics, Chemistry, and Mathematics (36 Marks).',
        'Single-Correct MCQs carry +4 marks for correct and -1 mark for incorrect response.',
        'Multiple-Correct MCQs carry +4 marks for all correct options and -2 marks for any wrong selection.',
        'Numerical questions carry +4 marks with zero negative marking.',
        'Your answers auto-save continuously. Test auto-submits when the timer reaches 00:00.',
      ],
      questions: jeeQuestions,
      isInteractiveSample: true,
    },
    {
      id: 'exm-002',
      title: 'NEEV NEET UG Rapid Diagnostic Test #02',
      examType: 'Mock Test',
      targetTrack: 'NEET UG',
      courseId: 'crs-neet-2y',
      batchId: 'bat-03',
      scheduledDate: addDaysISO(2),
      durationMinutes: 15,
      totalMarks: 16,
      negativeMarking: true,
      mode: 'Online',
      status: 'Published',
      instructions: [
        'NCERT-aligned diagnostic test across Biology, Physics, and Chemistry.',
        '+4 marks for correct answer, -1 mark for wrong answer.',
      ],
      questions: neetQuestions,
      isInteractiveSample: true,
    },
  ];

  for (let i = 2; i < 30; i++) {
    const batch = batches[i % batches.length];
    const course = courses.find((c) => c.id === batch.courseId)!;
    const isPast = i > 10;
    examinations.push({
      id: `exm-${String(i + 1).padStart(3, '0')}`,
      title: `${course.shortCode} ${i % 3 === 0 ? 'Major Cumulative Test' : 'Fortnightly Unit Test'} #${i + 1}`,
      examType: i % 3 === 0 ? 'Major Test' : 'Unit Test',
      targetTrack: course.category === 'NEET UG' ? 'NEET UG' : course.category === 'Foundation' ? 'Foundation' : 'IIT-JEE',
      courseId: course.id,
      batchId: batch.id,
      scheduledDate: addDaysISO(isPast ? -(i * 4) : i * 2),
      durationMinutes: course.category === 'Foundation' ? 90 : 180,
      totalMarks: course.category === 'NEET UG' ? 720 : course.category === 'Foundation' ? 120 : 300,
      negativeMarking: course.category !== 'Foundation',
      mode: i % 2 === 0 ? 'Online' : 'Offline OMR',
      status: isPast ? 'Completed' : 'Published',
      instructions: ['Read every question carefully before marking your response.'],
      questions: jeeQuestions.slice(0, 3),
      isInteractiveSample: false,
    });
  }

  const examAttempts: ExamAttempt[] = [
    {
      id: 'attm-001',
      examId: 'exm-012',
      studentId: 'stu-001',
      submittedAt: addDaysISO(-12),
      timeSpentSeconds: 9420,
      answers: {},
      markedForReview: [],
      totalMarks: 300,
      obtainedMarks: 246,
      correctCount: 64,
      incorrectCount: 10,
      unattemptedCount: 16,
      accuracyPercent: 86,
      subjectBreakdown: [
        { subject: 'Physics', obtained: 84, max: 100, correct: 22, incorrect: 4, unattempted: 4 },
        { subject: 'Chemistry', obtained: 88, max: 100, correct: 23, incorrect: 4, unattempted: 3 },
        { subject: 'Mathematics', obtained: 74, max: 100, correct: 19, incorrect: 2, unattempted: 9 },
      ],
      illustrativeRank: 2,
      illustrativePercentile: 97.4,
    },
    {
      id: 'attm-002',
      examId: 'exm-015',
      studentId: 'stu-001',
      submittedAt: addDaysISO(-26),
      timeSpentSeconds: 9100,
      answers: {},
      markedForReview: [],
      totalMarks: 300,
      obtainedMarks: 228,
      correctCount: 60,
      incorrectCount: 12,
      unattemptedCount: 18,
      accuracyPercent: 83,
      subjectBreakdown: [
        { subject: 'Physics', obtained: 76, max: 100, correct: 20, incorrect: 4, unattempted: 6 },
        { subject: 'Chemistry', obtained: 82, max: 100, correct: 22, incorrect: 6, unattempted: 2 },
        { subject: 'Mathematics', obtained: 70, max: 100, correct: 18, incorrect: 2, unattempted: 10 },
      ],
      illustrativeRank: 3,
      illustrativePercentile: 95.8,
    },
  ];

  // Fee Installments & 100 Payment Transactions
  const installments: FeeInstallment[] = [];
  const payments: PaymentTransaction[] = [];

  students.slice(0, 50).forEach((st, idx) => {
    const netFee = st.totalFee - st.discountAmount;
    const partAmount = Math.round(netFee / 3);
    const p1Paid = st.paidFee >= partAmount;
    const p2Paid = st.paidFee >= partAmount * 2;
    const p3Paid = st.paidFee >= netFee - 500;

    installments.push(
      {
        id: `inst-${st.id}-1`,
        studentId: st.id,
        installmentNumber: 1,
        title: 'Admission & Term 1 Fee',
        amount: partAmount,
        dueDate: '2026-04-15',
        status: p1Paid ? 'Paid' : 'Overdue',
        paidDate: p1Paid ? '2026-04-10' : undefined,
      },
      {
        id: `inst-${st.id}-2`,
        studentId: st.id,
        installmentNumber: 2,
        title: 'Term 2 Tuition Installment',
        amount: partAmount,
        dueDate: '2026-08-15',
        status: p2Paid ? 'Paid' : 'Pending',
        paidDate: p2Paid ? '2026-08-12' : undefined,
      },
      {
        id: `inst-${st.id}-3`,
        studentId: st.id,
        installmentNumber: 3,
        title: 'Final Term & Test Series',
        amount: Math.max(0, netFee - partAmount * 2),
        dueDate: addDaysISO(18 + (idx % 12)),
        status: p3Paid ? 'Paid' : 'Pending',
        paidDate: p3Paid ? '2026-11-05' : undefined,
      }
    );
  });

  const modes: PaymentTransaction['mode'][] = ['UPI', 'Bank Transfer', 'Cash', 'Card (Simulated)', 'NetBanking (Simulated)'];
  for (let i = 0; i < 100; i++) {
    const st = students[i % 50];
    const mode = modes[i % modes.length];
    payments.push({
      id: `pay-${String(i + 1).padStart(3, '0')}`,
      receiptNumber: `NEEV-RCP-26-${String(2001 + i)}`,
      studentId: st.id,
      amount: 14000 + seeded(i, 12) * 2000,
      mode,
      purpose: i % 10 === 0 ? 'Test Series' : 'Installment',
      status: i === 18 ? 'Pending' : i === 33 ? 'Failed' : i === 49 ? 'Refunded' : 'Success',
      date: addDaysISO(-(i % 90)),
      recordedBy: mode === 'Cash' ? 'Suresh Jindal (Accountant)' : 'Online Checkout (Demo)',
      referenceId: `TXN${1048290 + i * 17}`,
    });
  }

  // 40 Admission Enquiries across all 7 CRM stages
  const enquiries: AdmissionEnquiry[] = [];
  const enquirySources: AdmissionEnquiry['source'][] = [
    'Website Counselling Form',
    'Walk-in Sonipat',
    'Scholarship Reg',
    'Phone Call',
    'Referral',
  ];
  for (let i = 0; i < 40; i++) {
    const fName = i % 2 === 0 ? FIRST_NAMES_MALE[i % FIRST_NAMES_MALE.length] : FIRST_NAMES_FEMALE[i % FIRST_NAMES_FEMALE.length];
    const lName = LAST_NAMES[(i + 5) % LAST_NAMES.length];
    const course = courses[i % courses.length];
    const stage = ENQUIRY_STAGES[i % ENQUIRY_STAGES.length];
    enquiries.push({
      id: `enq-${String(i + 1).padStart(3, '0')}`,
      studentName: `${fName} ${lName}`,
      parentName: `${PARENT_FIRST_NAMES[i % PARENT_FIRST_NAMES.length]} ${lName}`,
      phone: `+91 9813${String(200000 + i * 819).slice(0, 6)}`,
      email: `enquiry.${i + 1}@example.in`,
      currentClass: course.eligibleClasses[0],
      interestedCourse: course.title,
      preferredTime: i % 2 === 0 ? 'Evening (4:00 PM – 6:30 PM)' : 'Morning (10:30 AM – 1:00 PM)',
      message: `Looking for structured offline ${course.category} coaching in Sector-14 Sonipat with regular parent updates.`,
      source: enquirySources[i % enquirySources.length],
      stage,
      assignedCounsellorId: 'usr-counsellor-1',
      followUpDate: addDaysISO((i % 7) - 1),
      notes: [
        {
          date: addDaysISO(-(i % 10)),
          author: 'Priya Hooda',
          text: 'Initial telephonic briefing completed. Shared Sector-14 campus brochure.',
        },
      ],
      createdAt: addDaysISO(-(i % 20)),
    });
  }

  // 20 Announcements
  const announcements: Announcement[] = [
    {
      id: 'ann-001',
      title: 'NEEV Talent Search Examination (NTSE-NEEV) Registrations Open',
      content: 'Students of Classes 6 to 12 can register for the upcoming scholarship exam and win up to 100% tuition fee waiver for the 2026–27 academic session.',
      category: 'Scholarship',
      targetAudience: 'All',
      publishedAt: addDaysISO(-1),
      authorName: 'Meenakshi Deswal (Center Director)',
      pinned: true,
    },
    {
      id: 'ann-002',
      title: 'Sunday JEE Main & NEET OMR Diagnostic Test Schedule',
      content: 'Reporting time for all Sankalp & Arogya batches is 9:15 AM sharp at Sector-14 Campus. Carry your NEEV Student ID card.',
      category: 'Exam Schedule',
      targetAudience: 'Students',
      publishedAt: addDaysISO(-2),
      authorName: 'Dr. Vikramaditya Verma',
      pinned: true,
    },
    {
      id: 'ann-003',
      title: 'Monthly Parent-Teacher Interaction (PTM) Window Open',
      content: 'Parents can book 15-minute individual slots with batch mentors via the Parent Portal for mid-term progress review.',
      category: 'Academic',
      targetAudience: 'Parents',
      publishedAt: addDaysISO(-3),
      authorName: 'Academic Coordination Office',
      pinned: false,
    },
  ];
  for (let i = 3; i < 20; i++) {
    announcements.push({
      id: `ann-${String(i + 1).padStart(3, '0')}`,
      title: `${i % 2 === 0 ? 'Doubt Clinic Extension' : 'New Batch Orientation'} — Update #${i + 1}`,
      content: `Scheduled academic support update for Sector-14 Sonipat classroom students. Contact the helpdesk for batch-specific timings.`,
      category: i % 3 === 0 ? 'Admissions' : i % 3 === 1 ? 'Academic' : 'General',
      targetAudience: i % 4 === 0 ? 'Public' : 'All',
      publishedAt: addDaysISO(-i * 2),
      authorName: 'NEEV Academic Desk',
      pinned: false,
    });
  }

  // Study Materials
  const studyMaterials: StudyMaterial[] = [
    { id: 'mat-01', title: 'Rotational Dynamics Complete Formula Compendium', category: 'Formula Sheet', subjectName: 'Physics', courseId: 'crs-jee-1y', uploadedBy: 'Dr. Vikramaditya Verma', uploadedAt: addDaysISO(-4), fileSize: '2.4 MB PDF', isPublicResource: true, summary: 'Concise moment of inertia tables, rolling constraints, and angular momentum conservation cases.' },
    { id: 'mat-02', title: 'Organic Named Reactions & Reagents Mindmap', category: 'Revision Material', subjectName: 'Chemistry', courseId: 'crs-jee-1y', uploadedBy: 'Prof. Anjali Kulkarni', uploadedAt: addDaysISO(-6), fileSize: '3.1 MB PDF', isPublicResource: true, summary: 'High-yield reagent selectivity charts for JEE Main & NEET UG.' },
    { id: 'mat-03', title: 'NCERT Human Physiology Annotated Diagrams', category: 'Class Notes', subjectName: 'Biology', courseId: 'crs-neet-2y', uploadedBy: 'Dr. Sakshi Malhotra', uploadedAt: addDaysISO(-5), fileSize: '4.8 MB PDF', isPublicResource: true, summary: 'Labeled physiological cycles and high-probability NCERT exam lines.' },
    { id: 'mat-04', title: 'JEE Main Last 5 Years Calculus PYQ Archive', category: 'Previous Year Questions', subjectName: 'Mathematics', courseId: 'crs-jee-1y', uploadedBy: 'Er. Raghavendra Nair', uploadedAt: addDaysISO(-8), fileSize: '5.2 MB PDF', isPublicResource: true, summary: 'Chapter-wise solved JEE Main 2021–2025 calculus questions with time-saving tips.' },
    { id: 'mat-05', title: 'Electrostatics DPP #07 (Gauss Law & Potential)', category: 'DPP', subjectName: 'Physics', courseId: 'crs-jee-1y', batchId: 'bat-01', uploadedBy: 'Dr. Vikramaditya Verma', uploadedAt: addDaysISO(-2), fileSize: '1.2 MB PDF', isPublicResource: false, summary: '15 graded conceptual and numerical problems for Sankalp JEE-12 Alpha.' },
    { id: 'mat-06', title: 'Class 10 Light & Electricity Board + NTSE Module', category: 'Study Module', subjectName: 'Foundation Science', courseId: 'crs-found-sr', uploadedBy: 'Mrs. Priya Tanwar', uploadedAt: addDaysISO(-10), fileSize: '3.6 MB PDF', isPublicResource: true, summary: 'Complete NCERT derivations plus Olympiad extension problems.' },
    { id: 'mat-07', title: 'Projectile & Relative Motion Lecture Recap (42 mins)', category: 'Lecture Recording', subjectName: 'Physics', courseId: 'crs-jee-2y', batchId: 'bat-01', uploadedBy: 'Dr. Vikramaditya Verma', uploadedAt: addDaysISO(-3), fileSize: 'HD Video Stream', isPublicResource: false, summary: 'Classroom board capture covering river-boat and rain-man problems.' },
    { id: 'mat-08', title: 'Definite Integration Properties Worksheet', category: 'Worksheet', subjectName: 'Mathematics', courseId: 'crs-jee-1y', batchId: 'bat-01', uploadedBy: 'Er. Raghavendra Nair', uploadedAt: addDaysISO(-1), fileSize: '1.5 MB PDF', isPublicResource: false, summary: 'King property, Leibniz rule, and wallis integral practice.' },
  ];

  // Doubts
  const doubts: DoubtTicket[] = [
    {
      id: 'dbt-001',
      studentId: 'stu-001',
      subjectName: 'Physics',
      chapter: 'Rotational Dynamics',
      question: 'When a solid sphere rolls without slipping on an accelerated plank, how do we determine the direction of static friction?',
      attachmentName: 'sphere_fbd_sketch.jpg',
      status: 'Resolved',
      createdAt: addDaysISO(-4),
      response: {
        facultyName: 'Dr. Vikramaditya Verma',
        respondedAt: addDaysISO(-3),
        answer: 'Assume friction in any direction first, write a_cm = αR + a_plank (in the plank frame or ground frame carefully), and solve for f. If f comes out positive, your assumed direction is correct!',
      },
    },
    {
      id: 'dbt-002',
      studentId: 'stu-001',
      subjectName: 'Chemistry',
      chapter: 'Equilibrium',
      question: 'Why does adding an inert gas at constant volume not shift the equilibrium of N₂ + 3H₂ ⇌ 2NH₃?',
      status: 'Open',
      createdAt: addDaysISO(-1),
    },
  ];

  // Demo Results Showcase (clearly marked illustrative demo)
  const resultsShowcase: DemoResultShowcase[] = [
    { id: 'res-1', studentName: 'Rohan Chaudhary (Sample)', exam: 'IIT-JEE', year: '2026', scoreText: '99.42 %ile', rankText: 'Illustrative Top Cohort', program: 'Sankalp JEE 2-Year', isIllustrativeDemo: true },
    { id: 'res-2', studentName: 'Ishita Bansal (Sample)', exam: 'NEET UG', year: '2026', scoreText: '665 / 720', rankText: 'Illustrative Merit', program: 'Arogya NEET 2-Year', isIllustrativeDemo: true },
    { id: 'res-3', studentName: 'Kartik Dahiya (Sample)', exam: 'IIT-JEE', year: '2025', scoreText: '98.85 %ile', rankText: 'Illustrative Dropper', program: 'Shikhar JEE Dropper', isIllustrativeDemo: true },
    { id: 'res-4', studentName: 'Tanvi Hooda (Sample)', exam: 'NEET UG', year: '2025', scoreText: '650 / 720', rankText: 'Illustrative Merit', program: 'Sanjeevani Dropper', isIllustrativeDemo: true },
    { id: 'res-5', studentName: 'Pranav Malik (Sample)', exam: 'Foundation', year: '2026', scoreText: '97.8% Boards', rankText: 'NTSE Stage-1 Qualifier', program: 'NEEV Udaan Class 10', isIllustrativeDemo: true },
    { id: 'res-6', studentName: 'Bhavya Garg (Sample)', exam: 'Foundation', year: '2025', scoreText: 'Gold Medal', rankText: 'SOF NSO Zonal Merit', program: 'NEEV Ankur Class 8', isIllustrativeDemo: true },
  ];

  const testimonials: TestimonialItem[] = [
    {
      id: 'tes-1',
      name: 'Rajesh Sharma (Sample Parent)',
      role: 'Parent of Class 12 JEE Student, Sonipat',
      program: 'Sankalp IIT-JEE',
      quote: 'Before joining NEEV, my son struggled to connect Class 11 concepts with timed MCQ tests. Weekly OMR/CBT reports and direct mentor follow-ups brought consistency to his daily study schedule.',
      outcome: 'Attendance steady at 92% · Test accuracy improved from 64% to 86% (Demo)',
      isSampleDemo: true,
    },
    {
      id: 'tes-2',
      name: 'Ananya Deswal (Sample Student)',
      role: 'NEET UG Aspirant, Sector-14 Batch',
      program: 'Arogya NEET UG',
      quote: 'Physics numericals used to hold back my total score. The doubt clinics after class helped me build speed without memorizing disconnected tricks.',
      outcome: 'Consistent 620+ mock score progression across 6 monthly tests (Demo)',
      isSampleDemo: true,
    },
    {
      id: 'tes-3',
      name: 'Sunita Hooda (Sample Parent)',
      role: 'Parent of Class 9 Foundation Student',
      program: 'NEEV Udaan Foundation',
      quote: 'What stands out is the calm classroom discipline and transparent communication. We receive timely absence alerts and clear fee schedules without chasing anyone.',
      outcome: 'Strong conceptual jump in school Math & Science Olympiads (Demo)',
      isSampleDemo: true,
    },
  ];

  const blogPosts: BlogPost[] = [
    {
      id: 'blog-1',
      slug: 'how-to-balance-cbse-boards-and-jee-in-class-12',
      title: 'How Class 12 Students Can Balance CBSE Boards and IIT-JEE Preparation',
      category: 'JEE Strategy',
      author: 'Dr. Vikramaditya Verma',
      publishedAt: '2026-11-18',
      readTime: '5 min read',
      excerpt: 'A practical weekly timetable framework that aligns NCERT board derivations with JEE Main & Advanced problem-solving.',
      content: [
        'Many Class 12 aspirants treat Board examinations and JEE preparation as two separate worlds. In reality, nearly 85% of the syllabus overlaps directly in Physics and Chemistry.',
        'Begin by mastering NCERT derivations and examples during weekday classroom sessions, then dedicate 90 minutes each evening to timed objective DPPs.',
        'Maintain a single Error Notebook where you record conceptual slips from fortnightly mock tests—reviewing this notebook every Sunday prevents repeated mistakes.',
      ],
    },
    {
      id: 'blog-2',
      slug: 'ncert-line-by-line-approach-for-neet-biology',
      title: 'Mastering NCERT Line-by-Line for a 340+ Score in NEET Biology',
      category: 'NEET Preparation',
      author: 'Dr. Sakshi Malhotra',
      publishedAt: '2026-11-04',
      readTime: '4 min read',
      excerpt: 'Why active diagram recall and assertion-reason practice matter more than reading extra reference volumes.',
      content: [
        'In recent NEET UG examinations, over 95% of Biology questions trace directly to NCERT text, tables, summary boxes, and diagram captions.',
        'Instead of passive re-reading, convert every paragraph into 3–4 short trigger questions and test yourself weekly with OMR sheets.',
      ],
    },
    {
      id: 'blog-3',
      slug: 'why-early-foundation-classes-6-to-10-matter',
      title: 'Why Conceptual Foundations in Classes 6–10 Reduce Exam Stress Later',
      category: 'Foundation & Olympiads',
      author: 'Mrs. Priya Tanwar',
      publishedAt: '2026-10-20',
      readTime: '4 min read',
      excerpt: 'Building curiosity, mental ability, and mathematical reasoning early without rushing into Class 11 syllabus prematurely.',
      content: [
        'True foundation coaching does not mean dumping Class 11 formulas onto an eighth grader. It means strengthening algebraic logic, proportional reasoning, and experimental thinking.',
        'Students who develop strong reading comprehension and analytical habits in Classes 8–10 transition smoothly into senior secondary competitive tracks.',
      ],
    },
  ];

  const faqs = [
    { id: 'faq-1', category: 'Admissions', q: 'Where is NEEV The Foundation campus located?', a: 'Our campus is at 1st Floor, Bharat Hospital Complex, Sector-14, Sonipat, Haryana – 131001.' },
    { id: 'faq-2', category: 'Admissions', q: 'What are the institute office and counselling hours?', a: 'Monday to Saturday: 9:30 AM – 7:00 PM, and Sunday: 9:30 AM – 4:00 PM.' },
    { id: 'faq-3', category: 'Scholarships', q: 'How can students avail scholarships up to 100%?', a: 'Students can appear in the NEEV Talent Search Examination (NTSE-NEEV) or apply with verified board/competitive scores for merit evaluation.' },
    { id: 'faq-4', category: 'Academics', q: 'Are study materials and test series included in classroom programs?', a: 'Yes, printed NEEV study modules, DPPs, regular OMR/CBT tests, and portal access are part of classroom courses.' },
    { id: 'faq-5', category: 'Parents', q: 'How do parents monitor attendance and test marks?', a: 'Parents receive dedicated Parent Portal credentials showing real-time attendance, exam scores, fee installments, and PTM scheduling.' },
  ];

  const scholarshipApplications: ScholarshipApplication[] = [
    {
      id: 'sch-app-01',
      rollNumber: 'NTSE-NEEV-2601',
      studentName: 'Aarav Sharma',
      parentName: 'Rajesh Sharma',
      phone: '+91 98120 11001',
      email: 'aarav.sharma@demo.neevfoundation.in',
      currentClass: 'Class 12',
      targetTrack: 'IIT-JEE',
      paymentStatus: 'Paid',
      admitCardReady: true,
      score: 214,
      maxScore: 240,
      scholarshipPercent: 50,
      createdAt: addDaysISO(-10),
    },
    {
      id: 'sch-app-02',
      rollNumber: 'NTSE-NEEV-2602',
      studentName: 'Ananya Sharma',
      parentName: 'Rajesh Sharma',
      phone: '+91 98120 22001',
      email: 'rajesh.sharma@demo.neevfoundation.in',
      currentClass: 'Class 10',
      targetTrack: 'Foundation',
      paymentStatus: 'Paid',
      admitCardReady: true,
      score: 192,
      maxScore: 240,
      scholarshipPercent: 35,
      createdAt: addDaysISO(-8),
    },
  ];

  const notifications: NotificationItem[] = [
    { id: 'not-01', title: 'Mock Test Live Today', message: 'NEEV All-India Pattern JEE Main Mock Test #04 is open in your Online Exams tab.', roleTargets: ['student'], createdAt: todayISO(), read: false, link: '/portal/student/exams' },
    { id: 'not-02', title: 'Upcoming Fee Installment Reminder', message: 'Final Term installment for Aarav Sharma is due soon. View receipt & payment options.', roleTargets: ['parent', 'student'], createdAt: addDaysISO(-1), read: false, link: '/portal/parent' },
    { id: 'not-03', title: 'New Website Counselling Enquiry', message: '3 new enquiries assigned in Admission CRM pipeline.', roleTargets: ['counsellor', 'institute_admin'], createdAt: todayISO(), read: false, link: '/portal/counsellor' },
    { id: 'not-04', title: 'Doubt Ticket Assigned', message: 'Aarav Sharma posted a Chemistry Equilibrium doubt.', roleTargets: ['faculty'], createdAt: addDaysISO(-1), read: false, link: '/portal/faculty' },
  ];

  const ptmRequests: PTMRequest[] = [
    {
      id: 'ptm-01',
      parentId: 'par-001',
      studentId: 'stu-001',
      facultyId: 'fac-001',
      requestedDate: addDaysISO(5),
      slot: '11:30 AM – 11:45 AM',
      topic: 'Physics Rotational Mechanics accuracy & JEE Main Session 1 readiness',
      status: 'Scheduled',
    },
  ];

  const leaveRequests: LeaveRequest[] = [
    {
      id: 'lv-01',
      facultyId: 'fac-002',
      fromDate: addDaysISO(6),
      toDate: addDaysISO(7),
      reason: 'Attending NCERT Chemistry Curriculum Seminar in Delhi',
      status: 'Pending',
    },
  ];

  const auditLogs: AuditLogEntry[] = [
    { id: 'aud-01', timestamp: new Date().toISOString(), actorName: 'Meenakshi Deswal', actorRole: 'institute_admin', action: 'PUBLISHED_ANNOUNCEMENT', entity: 'announcements', details: 'Published NEEV-TSE 2026 Scholarship Notice' },
    { id: 'aud-02', timestamp: new Date(Date.now() - 3600000).toISOString(), actorName: 'Suresh Jindal', actorRole: 'accountant', action: 'VERIFIED_PAYMENT', entity: 'payments', details: 'Verified UPI Receipt NEEV-RCP-26-2001' },
    { id: 'aud-03', timestamp: new Date(Date.now() - 7200000).toISOString(), actorName: 'Dr. Vikramaditya Verma', actorRole: 'faculty', action: 'MARKED_ATTENDANCE', entity: 'attendance', details: 'Marked Sankalp JEE-12 Alpha batch attendance' },
  ];

  const erpSeed = buildErpSeedData({
    courses,
    batches,
    faculty,
    students,
    payments,
    enquiries,
    classrooms,
    examinations,
    leaveRequests,
    scholarshipApplications,
  });

  return {
    version: 2,
    settings,
    scholarshipConfig,
    subjects,
    classrooms,
    courses,
    faculty,
    batches,
    students: erpSeed.enrichedStudents,
    parents,
    timetable,
    attendance,
    assignments,
    submissions,
    studyMaterials,
    examinations,
    examAttempts,
    monthlyPerformance,
    installments,
    payments,
    enquiries: erpSeed.enrichedEnquiries,
    applications: [
      {
        id: 'adm-app-01',
        applicationCode: 'NEEV-ADM-2601',
        studentName: 'Kabir Sangwan',
        parentName: 'Deepak Sangwan',
        phone: '+91 98121 44012',
        email: 'deepak.sangwan@example.in',
        currentClass: 'Class 11',
        courseId: 'crs-jee-2y',
        previousSchool: 'Delhi Public School, Sonipat',
        percentageLastClass: 91.4,
        status: 'Under Review',
        submittedAt: addDaysISO(-3),
      },
    ],
    scholarshipApplications,
    doubts,
    announcements,
    notifications,
    resultsShowcase,
    testimonials,
    blogPosts,
    faqs,
    auditLogs,
    ptmRequests,
    leaveRequests,
    bookmarkedMaterialIds: ['mat-01', 'mat-05'],

    branches: erpSeed.branches,
    academicSessions: erpSeed.academicSessions,
    financialYears: erpSeed.financialYears,
    financialPeriods: erpSeed.financialPeriods,
    permissions: erpSeed.permissions,
    tasks: erpSeed.tasks,
    lifecycleEvents: erpSeed.lifecycleEvents,
    accounts: erpSeed.accounts,
    journalEntries: erpSeed.journalEntries,
    bankAccounts: erpSeed.bankAccounts,
    bankReconciliations: erpSeed.bankReconciliations,
    feeStructures: erpSeed.feeStructures,
    invoices: erpSeed.invoices,
    expenseCategories: erpSeed.expenseCategories,
    expenses: erpSeed.expenses,
    departments: erpSeed.departments,
    designations: erpSeed.designations,
    employees: erpSeed.employees,
    employeeAttendance: erpSeed.employeeAttendance,
    holidays: erpSeed.holidays,
    jobOpenings: erpSeed.jobOpenings,
    payrollRuns: erpSeed.payrollRuns,
    salaryAdvances: erpSeed.salaryAdvances,
    vendors: erpSeed.vendors,
    purchaseOrders: erpSeed.purchaseOrders,
    inventoryItems: erpSeed.inventoryItems,
    stockMovements: erpSeed.stockMovements,
    materialIssues: erpSeed.materialIssues,
    assets: erpSeed.assets,
    maintenanceRequests: erpSeed.maintenanceRequests,
    libraryBooks: erpSeed.libraryBooks,
    libraryTransactions: erpSeed.libraryTransactions,
    visitors: erpSeed.visitors,
    campaigns: erpSeed.campaigns,
    referrals: erpSeed.referrals,
    approvals: erpSeed.approvals,
    commTemplates: erpSeed.commTemplates,
    commLogs: erpSeed.commLogs,
    documents: erpSeed.documents,
    lessonPlans: erpSeed.lessonPlans,
    examHallPlans: erpSeed.examHallPlans,
  };
}
