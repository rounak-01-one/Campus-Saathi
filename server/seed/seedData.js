/**
 * CampusSaathi — Idempotent Database Seeder
 * Run with: node seed/seedData.js
 * Safe to run multiple times — will not create duplicates.
 */

require('dotenv').config();
const mongoose = require('mongoose');

// Models
const User = require('../models/User');
const Student = require('../models/Student');
const Subject = require('../models/Subject');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const Timetable = require('../models/Timetable');
const Assignment = require('../models/Assignment');
const AssignmentSubmission = require('../models/AssignmentSubmission');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const Resource = require('../models/Resource');
const FAQ = require('../models/FAQ');
const BusRoute = require('../models/BusRoute');
const Holiday = require('../models/Holiday');
const AdminSetting = require('../models/AdminSetting');
const SeniorTip = require('../models/SeniorTip');

// ─── Helpers ─────────────────────────────────────────────────────────────────
const rand = (min, max) => Math.round((Math.random() * (max - min) + min) * 10) / 10;
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const future = (daysFromNow) => { const d = new Date(); d.setDate(d.getDate() + daysFromNow); return d; };
const past = (daysAgo) => { const d = new Date(); d.setDate(d.getDate() - daysAgo); return d; };

// ─── Raw Data ─────────────────────────────────────────────────────────────────

const SUBJECTS_DATA = [
  // CSE Semester 5
  { subjectCode: 'CS501', subjectName: 'Database Management Systems', branch: 'CSE', semester: 5, credits: 4, facultyName: 'Dr. Neha Sharma' },
  { subjectCode: 'CS502', subjectName: 'Operating Systems', branch: 'CSE', semester: 5, credits: 4, facultyName: 'Prof. Rajesh Kumar' },
  { subjectCode: 'CS503', subjectName: 'Computer Networks', branch: 'CSE', semester: 5, credits: 3, facultyName: 'Dr. Priya Mehta' },
  { subjectCode: 'CS504', subjectName: 'Software Engineering', branch: 'CSE', semester: 5, credits: 3, facultyName: 'Prof. Amit Verma' },
  { subjectCode: 'CS505', subjectName: 'Theory of Computation', branch: 'CSE', semester: 5, credits: 3, facultyName: 'Dr. Suresh Patel' },
  // CSE Semester 3
  { subjectCode: 'CS301', subjectName: 'Data Structures & Algorithms', branch: 'CSE', semester: 3, credits: 4, facultyName: 'Dr. Anjali Singh' },
  { subjectCode: 'CS302', subjectName: 'Digital Logic Design', branch: 'CSE', semester: 3, credits: 3, facultyName: 'Prof. Vikram Rao' },
  { subjectCode: 'CS303', subjectName: 'Discrete Mathematics', branch: 'CSE', semester: 3, credits: 3, facultyName: 'Dr. Kavita Joshi' },
  // ECE Semester 5
  { subjectCode: 'EC501', subjectName: 'Digital Signal Processing', branch: 'ECE', semester: 5, credits: 4, facultyName: 'Dr. Ramesh Nair' },
  { subjectCode: 'EC502', subjectName: 'VLSI Design', branch: 'ECE', semester: 5, credits: 3, facultyName: 'Prof. Sunita Gupta' },
  { subjectCode: 'EC503', subjectName: 'Microprocessors & Microcontrollers', branch: 'ECE', semester: 5, credits: 3, facultyName: 'Dr. Deepak Jain' },
  // ME Semester 5
  { subjectCode: 'ME501', subjectName: 'Heat Transfer', branch: 'ME', semester: 5, credits: 4, facultyName: 'Dr. Sunil Desai' },
  { subjectCode: 'ME502', subjectName: 'Machine Design', branch: 'ME', semester: 5, credits: 4, facultyName: 'Prof. Ravi Kulkarni' },
  // IT Semester 5
  { subjectCode: 'IT501', subjectName: 'Web Technologies', branch: 'IT', semester: 5, credits: 3, facultyName: 'Dr. Pooja Agarwal' },
  { subjectCode: 'IT502', subjectName: 'Cloud Computing', branch: 'IT', semester: 5, credits: 3, facultyName: 'Prof. Nitin Saxena' },
];

const STUDENTS_RAW = [
  { studentId: 'CS2021001', name: 'Arjun Sharma', email: 'arjun.sharma@campussaathi.edu', branch: 'CSE', year: 3, semester: 5, section: 'A', cgpa: 8.9, sgpa: 9.1, hostelName: 'Vivekananda Hostel' },
  { studentId: 'CS2021002', name: 'Priya Verma', email: 'priya.verma@campussaathi.edu', branch: 'CSE', year: 3, semester: 5, section: 'A', cgpa: 9.2, sgpa: 9.4, hostelName: '' },
  { studentId: 'CS2021003', name: 'Rohit Gupta', email: 'rohit.gupta@campussaathi.edu', branch: 'CSE', year: 3, semester: 5, section: 'B', cgpa: 7.8, sgpa: 8.0, hostelName: 'Tagore Hostel' },
  { studentId: 'CS2021004', name: 'Sneha Patel', email: 'sneha.patel@campussaathi.edu', branch: 'CSE', year: 3, semester: 5, section: 'B', cgpa: 8.5, sgpa: 8.7, hostelName: '' },
  { studentId: 'CS2021005', name: 'Karan Mehta', email: 'karan.mehta@campussaathi.edu', branch: 'CSE', year: 3, semester: 5, section: 'A', cgpa: 7.2, sgpa: 7.5, hostelName: 'Vivekananda Hostel' },
  { studentId: 'EC2021001', name: 'Ananya Singh', email: 'ananya.singh@campussaathi.edu', branch: 'ECE', year: 3, semester: 5, section: 'A', cgpa: 8.1, sgpa: 8.3, hostelName: 'Saraswati Hostel' },
  { studentId: 'EC2021002', name: 'Vikram Yadav', email: 'vikram.yadav@campussaathi.edu', branch: 'ECE', year: 3, semester: 5, section: 'A', cgpa: 7.6, sgpa: 7.9, hostelName: '' },
  { studentId: 'ME2021001', name: 'Rahul Joshi', email: 'rahul.joshi@campussaathi.edu', branch: 'ME', year: 3, semester: 5, section: 'A', cgpa: 7.4, sgpa: 7.6, hostelName: 'Tagore Hostel' },
  { studentId: 'IT2021001', name: 'Divya Nair', email: 'divya.nair@campussaathi.edu', branch: 'IT', year: 3, semester: 5, section: 'A', cgpa: 8.8, sgpa: 9.0, hostelName: 'Saraswati Hostel' },
  { studentId: 'CS2021010', name: 'Aditya Kumar', email: 'aditya.kumar@campussaathi.edu', branch: 'CSE', year: 3, semester: 5, section: 'B', cgpa: 6.9, sgpa: 7.1, hostelName: '' },
  // Demo student — always login with this
  { studentId: 'CS2021099', name: 'Demo Student', email: 'student@campussaathi.edu', branch: 'CSE', year: 3, semester: 5, section: 'A', cgpa: 8.4, sgpa: 8.6, hostelName: 'Vivekananda Hostel' },
];

const BUS_ROUTES_DATA = [
  {
    routeName: 'City Centre Route',
    routeNumber: 'B01',
    startTime: '07:30',
    returnTime: '17:30',
    driverName: 'Ramesh Babu',
    vehicleNumber: 'MH-12-AB-1234',
    stops: [
      { stopName: 'Main Gate — College', time: '07:30', order: 1 },
      { stopName: 'Railway Station', time: '07:45', order: 2 },
      { stopName: 'Central Mall', time: '07:55', order: 3 },
      { stopName: 'City Bus Stand', time: '08:10', order: 4 },
    ],
  },
  {
    routeName: 'North Zone Route',
    routeNumber: 'B02',
    startTime: '07:15',
    returnTime: '17:45',
    driverName: 'Suresh Nair',
    vehicleNumber: 'MH-12-CD-5678',
    stops: [
      { stopName: 'Main Gate — College', time: '07:15', order: 1 },
      { stopName: 'Sector 7', time: '07:30', order: 2 },
      { stopName: 'Green Park Colony', time: '07:40', order: 3 },
      { stopName: 'North Bus Terminus', time: '07:55', order: 4 },
    ],
  },
  {
    routeName: 'Highway Express',
    routeNumber: 'B03',
    startTime: '07:00',
    returnTime: '18:00',
    driverName: 'Mahesh Patil',
    vehicleNumber: 'MH-12-EF-9012',
    stops: [
      { stopName: 'Main Gate — College', time: '07:00', order: 1 },
      { stopName: 'Highway Junction', time: '07:20', order: 2 },
      { stopName: 'Industrial Estate', time: '07:35', order: 3 },
      { stopName: 'Airport Road', time: '07:50', order: 4 },
    ],
  },
];

const HOLIDAYS_DATA = [
  { date: new Date('2024-01-26'), name: 'Republic Day', holidayType: 'National' },
  { date: new Date('2024-03-25'), name: 'Holi', holidayType: 'Gazetted' },
  { date: new Date('2024-04-14'), name: 'Dr. Ambedkar Jayanti', holidayType: 'National' },
  { date: new Date('2024-04-17'), name: 'Ram Navami', holidayType: 'Gazetted' },
  { date: new Date('2024-05-01'), name: 'Maharashtra Day', holidayType: 'Gazetted' },
  { date: new Date('2024-08-15'), name: 'Independence Day', holidayType: 'National' },
  { date: new Date('2024-10-02'), name: 'Gandhi Jayanti', holidayType: 'National' },
  { date: new Date('2024-10-13'), name: 'Dussehra', holidayType: 'Gazetted' },
  { date: new Date('2024-11-01'), name: 'Diwali', holidayType: 'Gazetted' },
  { date: new Date('2024-12-25'), name: 'Christmas', holidayType: 'Gazetted' },
  { date: future(10), name: 'Mid-Semester Break', holidayType: 'Academic' },
  { date: future(25), name: 'Annual College Fest (Holiday)', holidayType: 'College' },
];

const EVENTS_DATA = [
  { title: 'TechFest 2024 — Code Sprint', description: 'Annual coding competition for all branches. Cash prizes worth ₹50,000.', category: 'Technical', date: future(5), time: '09:00 AM', venue: 'Computer Lab Block A', organizer: 'CSE Department', isActive: true },
  { title: 'Campus Cultural Nite', description: 'Annual cultural evening with performances, music, and dance by students.', category: 'Cultural', date: future(12), time: '06:00 PM', venue: 'College Amphitheater', organizer: 'Cultural Committee', isActive: true },
  { title: 'Inter-College Cricket Tournament', description: 'Participate in the inter-college cricket league. Register your team now!', category: 'Sports', date: future(8), time: '08:00 AM', venue: 'College Ground', organizer: 'Sports Committee', isActive: true },
  { title: 'AI & ML Workshop', description: 'Hands-on workshop on Machine Learning basics and Python for Data Science. Certificates provided.', category: 'Workshop', date: future(3), time: '10:00 AM', venue: 'Seminar Hall 1', organizer: 'AI Club', isActive: true },
  { title: 'Industry Expert Seminar — Placements 2025', description: 'HR managers from top companies share insights on campus placement preparation.', category: 'Seminar', date: future(15), time: '11:00 AM', venue: 'Main Auditorium', organizer: 'Training & Placement Cell', isActive: true },
  { title: 'Internal Exam — Semester 5', description: 'Second internal examinations for all Semester 5 subjects. Admit cards mandatory.', category: 'Academic', date: future(20), time: '10:00 AM', venue: 'All Classrooms', organizer: 'Examination Cell', isActive: true },
  { title: 'Blood Donation Camp', description: 'NSS organized blood donation camp. All students are encouraged to participate.', category: 'Cultural', date: past(5), time: '09:00 AM', venue: 'College Ground', organizer: 'NSS Unit', isActive: false },
];

const NOTIFICATIONS_DATA = [
  { title: 'Internal Exam Schedule Released', message: 'Semester 5 Internal II exam schedule has been published. Check the Academic section for your subject-wise schedule.', type: 'Academic', targetRole: 'student', priority: 'high' },
  { title: 'Fee Payment Deadline — December 15', message: 'Last date for Semester 5 fee payment is December 15, 2024. Late payment will attract a fine of ₹500 per day.', type: 'Deadline', targetRole: 'student', priority: 'high' },
  { title: 'TechFest 2024 Registrations Open', message: 'Register for TechFest 2024 events before the deadline. Limited seats available for Code Sprint, Hackathon, and Robotics events.', type: 'Event', targetRole: 'all', priority: 'medium' },
  { title: 'Library Holiday Hours', message: 'The college library will operate from 9 AM to 5 PM on Saturdays during the exam period.', type: 'General', targetRole: 'student', priority: 'low' },
  { title: 'Campus Maintenance — Water Supply', message: 'Water supply will be disrupted in hostels on November 28 from 10 AM to 2 PM due to maintenance work.', type: 'Alert', targetRole: 'student', priority: 'medium' },
  { title: 'Placement Drive — Infosys & TCS', message: 'Infosys and TCS will be conducting on-campus placement drives in December. Eligible students (CGPA ≥ 7.0) must register with the T&P Cell by November 30.', type: 'General', targetRole: 'student', priority: 'high' },
];

const FAQS_DATA = [
  { question: 'How do I apply for a scholarship?', answer: 'To apply for a scholarship, visit the Scholarship Cell on the ground floor of the Admin Block. Bring your marksheets, income certificate, and college ID. Applications open every June and December. You can also check the official college website for online applications.', category: 'Finance', keywords: ['scholarship', 'financial aid', 'apply', 'fee waiver'] },
  { question: 'What are the library timings?', answer: 'The college library is open Monday to Saturday, 8:00 AM to 8:00 PM. On Sundays and public holidays it is closed. During examination periods, special extended hours (8:00 AM to 10:00 PM) may apply.', category: 'General', keywords: ['library', 'timings', 'hours', 'books', 'reading room'] },
  { question: 'How do I get a duplicate student ID card?', answer: 'To get a duplicate ID card, submit a written application with an FIR copy (if lost) or a declaration form to the Student Affairs section in the Admin Block. The fee is ₹200. Processing takes 3-5 working days.', category: 'Academic', keywords: ['id card', 'student id', 'duplicate', 'lost card'] },
  { question: 'What is the examination form submission process?', answer: 'Examination forms are submitted online through the student portal. Log in with your college credentials, navigate to the Examinations section, verify your enrolled subjects, pay the exam fee online, and submit. The form must be submitted before the deadline announced by the Examination Cell.', category: 'Examination', keywords: ['exam form', 'examination', 'submit', 'fees', 'registration'] },
  { question: 'How do I apply for a bonafide certificate?', answer: 'Bonafide certificates can be requested from the Student Affairs section. Submit a request letter stating the purpose (bank loan, scholarship, etc.). It is processed within 2 working days. You can also apply through the online portal.', category: 'Academic', keywords: ['bonafide', 'certificate', 'letter', 'student affairs'] },
  { question: 'What are the hostel timings and rules?', answer: 'Hostel gates close at 10:00 PM on weekdays and 10:30 PM on weekends. Students must carry their hostel ID at all times. Outings require prior written permission from the Warden. Guests are not allowed inside hostel rooms.', category: 'Hostel', keywords: ['hostel', 'timings', 'rules', 'warden', 'gate closing'] },
  { question: 'How can I change my elective subject?', answer: 'Elective changes are allowed only within the first two weeks of the semester. Submit a subject change request form to the Academic Section with your HOD signature. Availability depends on seat capacity in the requested elective.', category: 'Academic', keywords: ['elective', 'subject change', 'course change', 'HOD'] },
  { question: 'What is the minimum attendance required?', answer: 'A minimum of 75% attendance is mandatory in each subject to be eligible for the semester examination. Students falling below 75% will be detained and cannot appear in the examinations. Medical leave with valid documents may be considered separately.', category: 'Academic', keywords: ['attendance', 'minimum', '75%', 'detained', 'requirement'] },
  { question: 'How do I contact the placement cell?', answer: 'The Training & Placement Cell is located in the Admin Block, Room 204. Email: placements@campussaathi.edu, Phone: 020-12345678 (Ext. 204). Office hours: 9:00 AM to 5:00 PM on weekdays. Register on the placement portal for company notifications.', category: 'General', keywords: ['placement', 'training', 'job', 'recruitment', 'campus placement'] },
  { question: 'How do I apply for a TC (Transfer Certificate)?', answer: 'To apply for a Transfer Certificate, submit an application to the Registrar\'s Office along with a no-dues clearance from the library, hostel (if applicable), and fee section. The process takes 7-10 working days. All dues must be cleared before applying.', category: 'Academic', keywords: ['TC', 'transfer certificate', 'leaving', 'migration'] },
  { question: 'What documents are needed for admission?', answer: 'For admission, you need: 10th and 12th marksheets, school leaving certificate, migration certificate (if applicable), 4 passport-size photos, caste certificate (if applicable), domicile certificate, and JEE/MHT-CET scorecard. Originals and 2 sets of photocopies are required.', category: 'Admissions', keywords: ['admission', 'documents', 'required', 'marksheet', 'certificates'] },
  { question: 'Is there a college canteen and what are its hours?', answer: 'Yes, the college has a main canteen and two smaller cafeterias. Main Canteen: 8:00 AM to 7:00 PM. Mini Cafeteria (Library Block): 9:00 AM to 5:00 PM. Mini Cafeteria (Sports Block): 10:00 AM to 4:00 PM. It offers vegetarian and non-vegetarian options.', category: 'General', keywords: ['canteen', 'food', 'cafeteria', 'mess', 'timings'] },
  { question: 'How do I report a grievance or complaint?', answer: 'Students can report grievances through three channels: (1) Online: college student portal → Grievance section. (2) Physical: Drop a written complaint in the Grievance Box outside the Principal\'s office. (3) Email: grievance@campussaathi.edu. All complaints are reviewed within 5 working days.', category: 'General', keywords: ['grievance', 'complaint', 'report', 'issue', 'problem'] },
  { question: 'What are the bus route timings?', answer: 'The college operates 3 bus routes. Route B01 (City Centre) departs at 7:30 AM and returns at 5:30 PM. Route B02 (North Zone) departs at 7:15 AM and returns at 5:45 PM. Route B03 (Highway Express) departs at 7:00 AM and returns at 6:00 PM. Check the Bus Routes section for stop details.', category: 'Transport', keywords: ['bus', 'transport', 'route', 'timing', 'pick up', 'drop'] },
];

const RESOURCES_DATA = [
  { title: 'DBMS Complete Notes — Unit 1 to 5', description: 'Comprehensive notes covering ER diagrams, normalization, SQL, transactions, and concurrency control.', resourceType: 'Notes', url: 'https://drive.google.com/file/d/example-dbms-notes', branch: 'CSE', semester: 5, tags: ['DBMS', 'SQL', 'normalization', 'notes'] },
  { title: 'Operating Systems — Silberschatz 10th Edition', description: 'Standard textbook for OS covering processes, memory management, file systems, and I/O.', resourceType: 'Book', url: 'https://www.os-book.com', branch: 'CSE', semester: 5, tags: ['OS', 'textbook', 'processes', 'memory'] },
  { title: 'Computer Networks — Tanenbaum Summary', description: 'Chapter-wise summary of Computer Networks by Tanenbaum with important diagrams.', resourceType: 'Notes', url: 'https://drive.google.com/file/d/example-cn-notes', branch: 'CSE', semester: 5, tags: ['networks', 'TCP/IP', 'protocols', 'summary'] },
  { title: 'CS501 Previous Year Question Papers (2019-2023)', description: 'DBMS previous year university exam papers with answers for exam preparation.', resourceType: 'Question Paper', url: 'https://drive.google.com/file/d/example-dbms-pyq', branch: 'CSE', semester: 5, tags: ['DBMS', 'PYQ', 'exam prep', 'question paper'] },
  { title: 'CS502 OS Lab Manual', description: 'Complete lab manual for OS practicals including shell scripting, process scheduling, and memory allocation.', resourceType: 'Notes', url: 'https://drive.google.com/file/d/example-os-lab', branch: 'CSE', semester: 5, tags: ['OS', 'lab', 'practical', 'shell'] },
  { title: 'Web Development Full Course — The Odin Project', description: 'Free full-stack web development curriculum covering HTML, CSS, JavaScript, React, and Node.js.', resourceType: 'Video', url: 'https://www.theodinproject.com', branch: 'IT', semester: 5, tags: ['web development', 'HTML', 'CSS', 'JavaScript', 'React'] },
  { title: 'DSP Notes — EC501 Unit Wise', description: 'Digital Signal Processing notes with solved examples and formula sheets.', resourceType: 'Notes', url: 'https://drive.google.com/file/d/example-dsp-notes', branch: 'ECE', semester: 5, tags: ['DSP', 'signal processing', 'ECE', 'notes'] },
  { title: 'CS501-CS505 Syllabus — University 2024', description: 'Official university syllabus for all Semester 5 CSE subjects.', resourceType: 'Syllabus', url: 'https://drive.google.com/file/d/example-syllabus', branch: 'CSE', semester: 5, tags: ['syllabus', 'university', 'CSE', 'semester 5'] },
  { title: 'GitHub — Learning Git & Version Control', description: 'Interactive Git learning resource with hands-on exercises for beginners.', resourceType: 'Video', url: 'https://learngitbranching.js.org', branch: 'CSE', semester: 3, tags: ['git', 'version control', 'github', 'beginner'] },
  { title: 'LeetCode Problem Set — Array & Strings', description: 'Curated list of LeetCode array and string problems for placement preparation.', resourceType: 'Code', url: 'https://leetcode.com/problemset/', branch: 'CSE', semester: 5, tags: ['leetcode', 'DSA', 'placement', 'arrays', 'coding'] },
];

const SENIOR_TIPS_DATA = [
  { studentName: 'Rohit Sharma (CSE 2020 Batch)', branch: 'CSE', year: 4, tipText: 'Start DSA practice from second year itself — don\'t wait for placements. 150 LeetCode problems done consistently is better than rushing 500 in the last month. Focus on Arrays, Trees, Graphs, and Dynamic Programming.', category: 'Placements', isApproved: true },
  { studentName: 'Priya Desai (CSE 2020 Batch)', branch: 'CSE', year: 4, tipText: 'Build at least 2-3 projects that you can explain confidently in interviews. Personal projects on GitHub matter more than certificates from random courses. Quality > Quantity.', category: 'Placements', isApproved: true },
  { studentName: 'Suresh Nair (ECE 2020 Batch)', branch: 'ECE', year: 4, tipText: 'For ECE students — do not neglect core subjects like DSP, Microprocessors, and VLSI if you want to work in hardware/embedded roles. Many students ignore core and then struggle in core company drives.', category: 'Academics', isApproved: true },
  { studentName: 'Anjali Patel (IT 2020 Batch)', branch: 'IT', year: 4, tipText: 'Join college technical clubs early. The projects and networks you build there are invaluable. I got my first internship through a senior I met in the AI Club.', category: 'Extracurricular', isApproved: true },
  { studentName: 'Kiran Mehta (CSE 2019 Batch)', branch: 'CSE', year: 4, tipText: 'During exam season — revise your class notes first rather than jumping to books. Professors usually set papers close to what was discussed in class. Do not underestimate internal exams — they affect your CGPA a lot.', category: 'Exam Prep', isApproved: true },
  { studentName: 'Deepak Singh (ME 2020 Batch)', branch: 'ME', year: 4, tipText: 'For ME students in hostels — manage your time wisely. I wasted my first year. Use study groups to cover theoretical subjects and labs together. Much more efficient than studying alone.', category: 'Hostel Life', isApproved: true },
];

const ADMIN_SETTINGS_DATA = [
  { settingKey: 'maintenanceMode', settingValue: false, description: 'Enable or disable site maintenance mode' },
  { settingKey: 'maintenanceMessage', settingValue: 'CampusSaathi is temporarily under maintenance. We will be back soon!', description: 'Message displayed during maintenance' },
  { settingKey: 'chatbotEnabled', settingValue: true, description: 'Enable or disable the AI chatbot globally' },
  { settingKey: 'registrationEnabled', settingValue: true, description: 'Allow new student registrations' },
  { settingKey: 'appName', settingValue: 'CampusSaathi', description: 'Application display name' },
  { settingKey: 'supportEmail', settingValue: 'support@campussaathi.edu', description: 'Support contact email' },
];

// ─── Main Seed Function ───────────────────────────────────────────────────────

const seed = async () => {
  try {
    console.log('\n🌱 CampusSaathi Database Seeder Starting...\n');
    const connectDB = require('../config/db');
    await connectDB();
    console.log('✅ Connected to MongoDB\n');

    // ── 1. Admin Settings ──────────────────────────────────────────────────────
    console.log('⚙️  Seeding Admin Settings...');
    for (const s of ADMIN_SETTINGS_DATA) {
      await AdminSetting.findOneAndUpdate({ settingKey: s.settingKey }, s, { upsert: true, new: true });
    }
    console.log('   ✓ Admin Settings done');

    // ── 2. Bus Routes ─────────────────────────────────────────────────────────
    console.log('🚌 Seeding Bus Routes...');
    const busMap = {};
    for (const r of BUS_ROUTES_DATA) {
      const doc = await BusRoute.findOneAndUpdate({ routeNumber: r.routeNumber }, r, { upsert: true, new: true });
      busMap[r.routeNumber] = doc._id;
    }
    console.log('   ✓ Bus Routes done');

    // ── 3. Holidays ───────────────────────────────────────────────────────────
    console.log('📅 Seeding Holidays...');
    for (const h of HOLIDAYS_DATA) {
      await Holiday.findOneAndUpdate(
        { date: h.date },
        h,
        { upsert: true, new: true }
      );
    }
    console.log('   ✓ Holidays done');

    // ── 4. Subjects ───────────────────────────────────────────────────────────
    console.log('📚 Seeding Subjects...');
    const subjectMap = {}; // subjectCode → _id
    for (const s of SUBJECTS_DATA) {
      const doc = await Subject.findOneAndUpdate({ subjectCode: s.subjectCode }, s, { upsert: true, new: true });
      subjectMap[s.subjectCode] = doc._id;
    }
    console.log('   ✓ Subjects done');

    // ── 5. Admin User ─────────────────────────────────────────────────────────
    console.log('👑 Seeding Admin User...');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@campussaathi.edu';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword123!';
    let adminUser = await User.findOne({ email: adminEmail });
    if (!adminUser) {
      adminUser = await User.create({ name: 'Admin', email: adminEmail, passwordHash: adminPassword, role: 'admin' });
      console.log(`   ✓ Admin created: ${adminEmail}`);
    } else {
      console.log(`   ✓ Admin already exists: ${adminEmail}`);
    }

    // ── 6. Student Users & Profiles ───────────────────────────────────────────
    console.log('👥 Seeding Students...');
    const studentDocs = []; // array of { studentDoc, userId }
    const busRouteIds = Object.values(busMap);

    for (const s of STUDENTS_RAW) {
      let userDoc = await User.findOne({ email: s.email });
      let studentDoc = await Student.findOne({ studentId: s.studentId });

      if (!userDoc) {
        userDoc = await User.create({ name: s.name, email: s.email, passwordHash: 'StudentPassword123!', role: 'student' });
      }
      if (!studentDoc) {
        studentDoc = await Student.create({
          ...s,
          userId: userDoc._id,
          busRoute: busRouteIds[randInt(0, busRouteIds.length - 1)],
          phone: `98${randInt(10000000, 99999999)}`,
        });
        // Link user → student
        await User.findByIdAndUpdate(userDoc._id, { studentId: studentDoc._id });
      }
      studentDocs.push({ studentDoc, userId: userDoc._id });
    }
    console.log(`   ✓ ${studentDocs.length} students seeded`);

    // ── 7. Attendance ─────────────────────────────────────────────────────────
    console.log('📊 Seeding Attendance...');
    const cseSubjects = Object.entries(subjectMap)
      .filter(([code]) => code.startsWith('CS') && code.includes('5'))
      .map(([, id]) => id);

    for (const { studentDoc } of studentDocs) {
      let relevantSubjects;
      if (studentDoc.branch === 'CSE') relevantSubjects = Object.entries(subjectMap).filter(([c]) => c.startsWith('CS')).map(([, id]) => id);
      else if (studentDoc.branch === 'ECE') relevantSubjects = Object.entries(subjectMap).filter(([c]) => c.startsWith('EC')).map(([, id]) => id);
      else if (studentDoc.branch === 'ME') relevantSubjects = Object.entries(subjectMap).filter(([c]) => c.startsWith('ME')).map(([, id]) => id);
      else relevantSubjects = Object.entries(subjectMap).filter(([c]) => c.startsWith('IT') || c.startsWith('CS5')).map(([, id]) => id);

      for (const subjectId of relevantSubjects) {
        const totalClasses = randInt(28, 40);
        const attendedClasses = Math.round(totalClasses * (rand(0.72, 0.98) / 10) * 10);
        await Attendance.findOneAndUpdate(
          { studentId: studentDoc._id, subjectId },
          { studentId: studentDoc._id, subjectId, attendedClasses, totalClasses },
          { upsert: true }
        );
      }
    }
    console.log('   ✓ Attendance done');

    // ── 8. Marks ──────────────────────────────────────────────────────────────
    console.log('📝 Seeding Marks...');
    const examTypes = ['Internal 1', 'Internal 2', 'Assignment'];
    for (const { studentDoc } of studentDocs) {
      let relevantSubjects;
      if (studentDoc.branch === 'CSE') relevantSubjects = Object.entries(subjectMap).filter(([c]) => c.startsWith('CS')).map(([, id]) => id);
      else if (studentDoc.branch === 'ECE') relevantSubjects = Object.entries(subjectMap).filter(([c]) => c.startsWith('EC')).map(([, id]) => id);
      else if (studentDoc.branch === 'ME') relevantSubjects = Object.entries(subjectMap).filter(([c]) => c.startsWith('ME')).map(([, id]) => id);
      else relevantSubjects = Object.entries(subjectMap).filter(([c]) => c.startsWith('IT') || c.startsWith('CS5')).map(([, id]) => id);

      for (const subjectId of relevantSubjects) {
        for (const examType of examTypes) {
          const max = examType === 'Assignment' ? 10 : 30;
          const obtained = randInt(Math.round(max * 0.55), max);
          await Marks.findOneAndUpdate(
            { studentId: studentDoc._id, subjectId, examType },
            { studentId: studentDoc._id, subjectId, examType, marksObtained: obtained, maximumMarks: max, semester: studentDoc.semester },
            { upsert: true }
          );
        }
      }
    }
    console.log('   ✓ Marks done');

    // ── 9. Timetable ──────────────────────────────────────────────────────────
    console.log('🗓️  Seeding Timetable...');
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const slots = [
      { start: '09:00', end: '10:00' },
      { start: '10:00', end: '11:00' },
      { start: '11:30', end: '12:30' },
      { start: '13:30', end: '14:30' },
      { start: '14:30', end: '15:30' },
    ];
    const cseSubjectList = SUBJECTS_DATA.filter(s => s.subjectCode.startsWith('CS') && s.semester === 5);
    const sections = ['A', 'B'];
    for (const section of sections) {
      for (const day of days) {
        for (let i = 0; i < slots.length; i++) {
          const sub = cseSubjectList[i % cseSubjectList.length];
          if (!subjectMap[sub.subjectCode]) continue;
          await Timetable.findOneAndUpdate(
            { branch: 'CSE', section, semester: 5, dayOfWeek: day, startTime: slots[i].start },
            {
              dayOfWeek: day, startTime: slots[i].start, endTime: slots[i].end,
              subjectId: subjectMap[sub.subjectCode], facultyName: sub.facultyName,
              room: `Block-${section === 'A' ? 'A' : 'B'} Room ${randInt(101, 115)}`,
              branch: 'CSE', section, semester: 5,
            },
            { upsert: true }
          );
        }
      }
    }
    console.log('   ✓ Timetable done');

    // ── 10. Assignments ───────────────────────────────────────────────────────
    console.log('📋 Seeding Assignments...');
    const assignmentsRaw = [
      { subjectCode: 'CS501', title: 'ER Diagram for Online Shopping System', description: 'Design a complete ER diagram and convert it to relational schema for an e-commerce application. Include at least 8 entities with appropriate relationships and cardinalities.', dueDate: future(7), targetBranch: 'CSE', targetSection: 'A', targetSemester: 5 },
      { subjectCode: 'CS501', title: 'SQL Query Practice Set', description: 'Complete the given 25 SQL queries involving joins, subqueries, aggregate functions, and views. Submit as a .sql file on the portal.', dueDate: future(7), targetBranch: 'CSE', targetSection: 'B', targetSemester: 5 },
      { subjectCode: 'CS502', title: 'CPU Scheduling Algorithm Simulation', description: 'Implement FCFS, SJF, Round Robin, and Priority scheduling algorithms in C/C++ and compare their performance metrics (turnaround time, waiting time).', dueDate: future(10), targetBranch: 'CSE', targetSection: 'A', targetSemester: 5 },
      { subjectCode: 'CS502', title: 'OS Concepts Write-Up — Memory Management', description: 'Write a 1500-word technical report comparing paging and segmentation memory management techniques with real-world examples.', dueDate: future(10), targetBranch: 'CSE', targetSection: 'B', targetSemester: 5 },
      { subjectCode: 'CS503', title: 'Socket Programming Mini Project', description: 'Build a simple TCP client-server chat application using socket programming in C or Python. Include error handling and documentation.', dueDate: future(14), targetBranch: 'CSE', targetSection: 'A', targetSemester: 5 },
      { subjectCode: 'CS504', title: 'SRS Document for Library Management System', description: 'Prepare a complete Software Requirements Specification (SRS) document following IEEE 830 standard for a library management system.', dueDate: future(5), targetBranch: 'CSE', targetSection: 'A', targetSemester: 5 },
      { subjectCode: 'EC501', title: 'DSP Filter Design Report', description: 'Design and analyze a low-pass FIR filter using windowing method (Hamming window). Submit MATLAB code, frequency response plots, and analysis.', dueDate: future(8), targetBranch: 'ECE', targetSection: 'A', targetSemester: 5 },
      { subjectCode: 'IT501', title: 'Responsive Web Portfolio', description: 'Build a personal portfolio website using HTML5, CSS3, and vanilla JavaScript. Must be responsive, include an About, Projects, and Contact section.', dueDate: future(12), targetBranch: 'IT', targetSection: 'A', targetSemester: 5 },
    ];
    const assignmentDocs = [];
    for (const a of assignmentsRaw) {
      if (!subjectMap[a.subjectCode]) continue;
      const doc = await Assignment.findOneAndUpdate(
        { title: a.title, targetBranch: a.targetBranch, targetSection: a.targetSection },
        { ...a, subjectId: subjectMap[a.subjectCode] },
        { upsert: true, new: true }
      );
      assignmentDocs.push(doc);
    }
    console.log('   ✓ Assignments done');

    // ── 11. Assignment Submissions ─────────────────────────────────────────────
    console.log('✅ Seeding Assignment Submissions...');
    const statuses = ['Pending', 'Submitted', 'Late', 'Graded'];
    for (const { studentDoc } of studentDocs) {
      const relevantAssignments = assignmentDocs.filter(
        a => a.targetBranch === studentDoc.branch && (a.targetSection === studentDoc.section || a.targetSection === 'all')
      );
      for (const assign of relevantAssignments) {
        const status = statuses[randInt(0, statuses.length - 1)];
        await AssignmentSubmission.findOneAndUpdate(
          { assignmentId: assign._id, studentId: studentDoc._id },
          {
            assignmentId: assign._id,
            studentId: studentDoc._id,
            status,
            submittedAt: status === 'Submitted' || status === 'Graded' ? past(randInt(1, 5)) : undefined,
            grade: status === 'Graded' ? randInt(6, 10) : null,
          },
          { upsert: true }
        );
      }
    }
    console.log('   ✓ Submissions done');

    // ── 12. Events ────────────────────────────────────────────────────────────
    console.log('🎉 Seeding Events...');
    for (const e of EVENTS_DATA) {
      await Event.findOneAndUpdate({ title: e.title }, e, { upsert: true });
    }
    console.log('   ✓ Events done');

    // ── 13. Notifications ──────────────────────────────────────────────────────
    console.log('🔔 Seeding Notifications...');
    for (const n of NOTIFICATIONS_DATA) {
      await Notification.findOneAndUpdate({ title: n.title }, n, { upsert: true });
    }
    console.log('   ✓ Notifications done');

    // ── 14. FAQs ───────────────────────────────────────────────────────────────
    console.log('❓ Seeding FAQs...');
    for (const f of FAQS_DATA) {
      await FAQ.findOneAndUpdate({ question: f.question }, f, { upsert: true });
    }
    console.log('   ✓ FAQs done');

    // ── 15. Resources ──────────────────────────────────────────────────────────
    console.log('📖 Seeding Resources...');
    for (const r of RESOURCES_DATA) {
      const subjectEntry = SUBJECTS_DATA.find(s =>
        r.tags.some(t => s.subjectName.toLowerCase().includes(t.toLowerCase()) || s.subjectCode.toLowerCase().includes(t.toLowerCase()))
      );
      await Resource.findOneAndUpdate(
        { title: r.title },
        { ...r, subjectId: subjectEntry ? subjectMap[subjectEntry.subjectCode] : null },
        { upsert: true }
      );
    }
    console.log('   ✓ Resources done');

    // ── 16. Senior Tips ───────────────────────────────────────────────────────
    console.log('💡 Seeding Senior Tips...');
    const adminUserForTips = adminUser;
    for (const tip of SENIOR_TIPS_DATA) {
      await SeniorTip.findOneAndUpdate(
        { tipText: tip.tipText },
        { ...tip, userId: adminUserForTips._id },
        { upsert: true }
      );
    }
    console.log('   ✓ Senior Tips done');

    // ─── Summary ──────────────────────────────────────────────────────────────
    console.log('\n✨ Seeding Complete! Database Summary:');
    console.log(`   Users:          ${await User.countDocuments()}`);
    console.log(`   Students:       ${await Student.countDocuments()}`);
    console.log(`   Subjects:       ${await Subject.countDocuments()}`);
    console.log(`   Attendance:     ${await Attendance.countDocuments()}`);
    console.log(`   Marks:          ${await Marks.countDocuments()}`);
    console.log(`   Timetable:      ${await Timetable.countDocuments()}`);
    console.log(`   Assignments:    ${await Assignment.countDocuments()}`);
    console.log(`   Events:         ${await Event.countDocuments()}`);
    console.log(`   Notifications:  ${await Notification.countDocuments()}`);
    console.log(`   FAQs:           ${await FAQ.countDocuments()}`);
    console.log(`   Resources:      ${await Resource.countDocuments()}`);
    console.log(`   Bus Routes:     ${await BusRoute.countDocuments()}`);
    console.log(`   Holidays:       ${await Holiday.countDocuments()}`);
    console.log(`   Senior Tips:    ${await SeniorTip.countDocuments()}`);
    console.log('\n🔑 Demo Credentials:');
    console.log(`   Admin   → ${process.env.ADMIN_EMAIL || 'admin@campussaathi.edu'} / AdminPassword123!`);
    console.log(`   Student → student@campussaathi.edu / StudentPassword123!\n`);

    if (require.main === module) {
      await mongoose.disconnect();
      process.exit(0);
    }
    return {
      success: true,
      message: 'Database seeded successfully',
      summary: {
        users: await User.countDocuments(),
        students: await Student.countDocuments(),
        subjects: await Subject.countDocuments(),
        attendance: await Attendance.countDocuments(),
      },
    };
  } catch (err) {
    console.error('\n❌ Seeder Error:', err.message);
    if (require.main === module) {
      await mongoose.disconnect();
      process.exit(1);
    }
    throw err;
  }
};

if (require.main === module) {
  seed();
}

module.exports = seed;
