'use client';
import { useState, useEffect, useRef } from 'react';
import styles from './NewsEvents.module.css';
import NewsCard from './NewsCard';
import Link from 'next/link';

// News Data
const newsData = [
  {
    date: { month: 'MAR', day: '3' },
    image: '/images/Kahe/home/news1.jpg',
    title:
      'Karpagam Academy of Higher Education is conferred with Deemed to be University status under Section 3 of UGC Act, 1956 in 2008.',
  },
  {
    date: { month: 'MAR', day: '2' },
    image: '/images/Kahe/home/news2.jpg',
    title: 'Member of Association of Indian Universities.',
  },
  {
    date: { month: 'APRIL', day: '6' },
    image: '/images/Kahe/home/news3.jpg',
    title: 'Accredited with A+ Grade by NAAC in the Second cycle.',
  },
  {
    date: { month: 'DEC', day: '4' },
    image: '/images/Kahe/home/news4.jpg',
    title:
      'India Rankings 2025: University (Rank-band: 101-150), by the NIRF, Ministry of Education, Government of India.',
  },
  {
    date: { month: 'APRIL', day: '29' },
    image: '/images/Kahe/home/news1.jpg',
    title:
      'NIRF for Innovation Ranking, our institution is ranked as Four-star rank by the Ministry of Education, Government of India.',
  },
  {
    date: { month: 'DEC', day: '6' },
    image: '/images/Kahe/home/news2.jpg',
    title: 'ISO 9001 - 2015 Certified (Quality Management System).',
  },
  {
    date: { month: 'MAY', day: '6' },
    image: '/images/Kahe/home/news3.jpg',
    title: 'ISO 14001 - 2015 Certified (Environment Management System).',
  },
  {
    date: { month: 'DEC', day: '8' },
    image: '/images/Kahe/home/news4.jpg',
    title:
      'Arts, Science, Commerce and Performing Arts programmes approved by UGC.',
  },
  {
    date: { month: 'DEC', day: '9' },
    image: '/images/Kahe/home/news1.jpg',
    title: 'Architecture programmes approved by Council of Architecture.',
  },
  {
    date: { month: 'MAY', day: '10' },
    image: '/images/Kahe/home/news2.jpg',
    title: 'Pharmacy Programmes approved by Pharmacy Council of India.',
  },
  {
    date: { month: 'DEC', day: '11' },
    image: '/images/Kahe/home/news3.jpg',
    title:
      'Engineering, Design, Planning, BCA, BBA, MCA & MBA programmes approved by AICTE.',
  },
  {
    date: { month: 'JUNE', day: '12' },
    image: '/images/Kahe/home/news4.jpg',
    title: 'DSIR recognized Research Institution (SIRO).',
  },
  {
    date: { month: 'AUG', day: '13' },
    image: '/images/Kahe/home/news1.jpg',
    title: 'MHRD approved Institution Innovation Council (IIC).',
  },
  {
    date: { month: 'JULY', day: '14' },
    image: '/images/Kahe/home/news2.jpg',
    title: 'CPCSEA – Government of India approved Animal House.',
  },
  {
    date: { month: 'SEP', day: '15' },
    image: '/images/Kahe/home/news3.jpg',
    title:
      'Drug Testing Laboratory approved by the Drug Controller of Tamil Nadu.',
  },
  {
    date: { month: 'OCT', day: '16' },
    image: '/images/Kahe/home/news4.jpg',
    title:
      'DST-FIST status awarded to the Departments of Biotechnology & Electrical Sciences.',
  },
  {
    date: { month: 'DEC', day: '17' },
    image: '/images/Kahe/home/news1.jpg',
    title: 'NSS approved by Ministry of Youth Affairs, Government of India.',
  },
  {
    date: { month: 'DEC', day: '18' },
    image: '/images/Kahe/home/news2.jpg',
    title: 'NCC approved by Ministry of Defence, Government of India.',
  },
];

// Events Data
const eventsData = [
  
  {
    "title": "Navaratri festivals and Saraswathi Pooja celebrations with 2000+ students from our Institution (Engineering, Arts, Science, Commerce & Management and Pharmacy) at Sekkizhar Hall",
    "date": "15.10.2026"
  },
  {
    "title": "One-day skill development workshop on “VARNAM: exploring the art of water colors”",
    "date": "07.10.2026"
  },
  {
    "title": "“Cyber Safety Awareness Quiz Competition” on behalf of the Cyber Nexus Club for the students of FASCM",
    "date": "07.10.2026"
  },
  {
    "title": "One-Day Road Safety & Responsible Riding Awareness Programme in association with Insight India Network Pvt.Ltd. and Bajaj Chetak and the programme will be jointly organized by the Women Empowerment Cell, Road Safety Club, National Services Scheme (NSS), and Youth Red Cross (YRC) of Karpagam Academy of Higher Education at Sekkizhar Auditorium for 200 Final-Year Girl students.",
    "date": "07.10.2026"
  },
  {
    "title": "Extension Activity on “Tree Plantation and Awareness Programme on Plant Conservation” at Othakalmandapam, Coimbatore for I B.Sc. Biotechnology students.",
    "date": "30.09.2026"
  },
  {
    "title": "Guest Lecture on “Overview of Quantum Chemistry” for the M.Sc., Chemistry Students (FN & AN Sessions) as a part of the activity covering under M.Sc. Curriculum.",
    "date": "30.09.2026"
  },
  {
    "title": "“ வாசிப்பை நேசிப்போம் “இலக்கிய திறனாய்வு இரண்டாவது கூட்டம்",
    "date": "29.09.2026"
  },
  {
    "title": "Higher Education Awareness Visit for Government School XII Standard students at Karpagam Academy of Higher Education at Malumichampatti at our campus",
    "date": "29.09.2026"
  },
  {
    "title": "“One day Career Guidance Programme for German Language”, for the First and Second year students in collaboration with M/S Goethe Zentrum, Coimbatore.",
    "date": "28.09.2026"
  },
  {
    "title": "Guest Lecture on “Nano Nutri Cosmetics: The Interdisciplinary Pharmacy Frontiers” for IV B.Pharm (104), III Pharm.D (30) , IV Pharm.D (30) Students at Faculty of Pharmacy.",
    "date": "26.09.2026"
  },
  {
    "title": "Guest Lecture on “AI Powered HR Analytics”",
    "date": "25.09.2026"
  },
  {
    "title": "World Pharmacist Day-2026 on the theme of “Swastha Bharat: Combating Antimicrobial Resistance” for B.Pharm (408), M Pharm (47) & Pharm.D (178) Students at Faculty of Pharmacy KAHE in association with NSS KAHE and conduct Awareness Rally and Pamphlet Distribution in Seerapalayam with 200 students.",
    "date": "25.09.2026"
  },
  {
    "title": "Two-Day Skill Training programme on “Rapid Prototyping and 3D Printing Technologies” for the First-Year students of the Faculty of Pharmacy.",
    "date": "24.09.2026"
  },
  {
    "title": "Three-Hours, level 1 activities of Quarter 1 on “Awareness Talk on Software Copyrights and Technology Transfer” for the faculty members and I M.Sc. Computer Science students of Karpagam Academy of Higher Education",
    "date": "23.09.2026"
  },
  {
    "title": "Three-Day Hands-on Ideation Workshop on “PCB Design and Prototype Development” for Up to 25 UG students at AICTE IDEA Lab, Faculty of Engineering.",
    "date": "21.09.2026"
  },
  {
    "title": "Level 2 Entrepreneurship & Startup Programme – Hands -on Workshop on Commercialising Green Building Solutions under Quarter 1 for the students of Department of Civil Engineering",
    "date": "21.09.2026"
  },
  {
    "title": "Our 04 cadets (02SD & 02SW) to attend for RDC Training – I Camp at Kumaraguru School of Business KG Chavadi, Coimbatore from 15.09.2026 to 24.09.2026.",
    "date": "15.09.2026"
  },
  {
    "title": "Celebrate National Pharmacovigilance Week Celebration with the theme of “Promoting Rational use of Medicines through Pharmacovigilance: A Step Towards Safer Healthcare” from 17.09.2026 to 23.09.2026 at Faculty of Pharmacy KAHE.",
    "date": "17.09.2026"
  },
  {
    "title": "Extension Event for Community Engagement Programme on Rural Development Programs, under the auspices of the National Service Scheme (NSS) and the Department of Computer Applications at Arisipalayam Village along with 60 students Volunteers from II BCA B and 2 faculty members to participate in this Program.",
    "date": "18.09.2026"
  },
  {
    "title": "Guest Lecture on Skill Development Programme on “Employability Skill in Banking Sector” at 11.am for the students of I B. Com IT, I.B. Com BPS and I B. Com IAF",
    "date": "18.09.2026"
  },
  {
    "title": "E-Quiz on “Microworld-Macro Impact” for KAHE and outside Life Science students on the occasion of “International Microorganisms Day”",
    "date": "17.09.2026"
  },
  {
    "title": "Extension Event for Community Engagement Programme on Social Media Usage and Safety, under the auspices of the National Service Scheme (NSS) and the Department of Computer Applications at Nachipalayam Village along with 59 students Volunteers from II BCA C and 2 faculty members to participate in this Program.",
    "date": "17.09.2026"
  },
  {
    "title": "Plantation Drive at Anaimalai under the theme #EkPedMaaKeNaam Plantation 2026-27 along with NSS Programme Officers and 30 NSS Students.",
    "date": "17.09.2026"
  },
  {
    "title": "Guest Lecture on “Advancement of CRISPR-Cas9 Technology in Crop Improvement” for the Biotechnology students",
    "date": "17.09.2026"
  },
  {
    "title": "Guest Lecture on Skill Development Programme on “Microsoft Advanced in Excel” at 11.am for the students of I B. Com IT, I.B. Com BPS and I B. Com IAF",
    "date": "17.09.2026"
  },
  {
    "title": "Students Interaction Programme for IAF students at 10 am in MBA Seminar Hall for the students of I and II year B.Com IAF.",
    "date": "17.09.2026"
  },
  {
    "title": "Career Counselling Program on “Future Trends and Emerging Careers in Computer Science”",
    "date": "12.09.2026"
  },
  {
    "title": "Extension Activity on “Promoting Clean Energy and Environmental Sustainability” at Seerapalayam Village along with I M.Sc. and II M.Sc. Physics Students.",
    "date": "11.09.2026"
  },

  {
    title:
      '12th National Conference on “Recent Trends and Advances in the Field of Information Technology (NCIT 2026)”',
    date: '30.09.2026',
  },
  {
    title:
      'Department Association “Microinnovata” in Association with Microbiologists Society, India (MSI) in the Department of Microbiology',
    date: '30.09.2026',
  },
  {
    title:
      'One-day Skill Development Workshop at FADP through Skill Development Cell on “CLAY STORY: Exploring the Art of Ceramics”',
    date: '25.09.2026',
  },
  {
    title:
      'Panel Discussion on Women Entrepreneurship & Financial Empowerment for the girl students from Karpagam Academy of Higher Education',
    date: '21.09.2026',
  },
  {
    title: '24 Hours National Level Hackathon “HackSpora-2.0”',
    date: '19.09.2026 - 20.09.2026',
  },
  {
    title:
      'Hands-on-Training Programme on “Design Thinking Using Adobe Illustrator” for I UG and I PG students',
    date: '18.09.2026',
  },
  {
    title:
      'Auditor Conclave for second year B. Com PA and First year B. Com PA students',
    date: '17.09.2026 - 18.09.2026',
  },
  {
    title:
      'Extension Programme on Awareness on Central/State Government Scheme at Malumichampatti along with 61 students Volunteers from II BCA A and 2 faculty members',
    date: '16.09.2026',
  },
  {
    title:
      '“RRB Exams Training Programme” for our UG and PG Students (15 Days)',
    date: '16.09.2026 - 07.10.2026',
  },
  {
    title:
      'Career Guidance Program on “Career Opportunities in Civil Engineering”',
    date: '15.09.2026',
  },
  {
    title:
      'Participation of 100 NSS Student Volunteers in Plantation Drive at Othakkalmandapam',
    date: '15.09.2026 - 18.09.2026',
  },
  {
    title:
      'One-day Career guidance program on “Career Opportunities in Government and Foreign Sectors”',
    date: '15.09.2026',
  },
  {
    title:
      'Our four cadets to attend CATC cum RD Trg II Camp at Kumaraguru School of Business, KG Chavadi, Coimbatore',
    date: '15.09.2026 - 24.09.2026',
  },
  {
    title:
      'Workshop on “Beyond the Byline: The Art of Writing” for the students of research scholars',
    date: '12.09.2026',
  },
  {
    title:
      'Alumni Talk on “Campus to Career: Navigating the Pharmaceutical Profession” for the IV Year B.Pharm Students',
    date: '12.09.2026',
  },
  {
    title: 'Application Contest for the students of our Institutions',
    date: '12.09.2026',
  },
  {
    title:
      'Extension activity on “Tomato Processing and Value Addition” at Nachipalayam Village, Madukkarai Taluk, Coimbatore',
    date: '12.09.2026',
  },
  {
    title: 'மகாகவி பாரதியார் நினைவுநாள் விழா – 2026',
    date: '11.09.2026',
  },
  {
    title:
      'Extension Activity on “Municipal Waste Management: Mass Cleaning Campaign and Community Awareness for Sustainable Waste Disposal” at Seerapalayam Village, Coimbatore',
    date: '11.09.2026',
  },
  {
    title:
      'Seminar on “Global Finance and Career Opportunities in a Connected Economy” for Third Year B. Com Students',
    date: '11.09.2026',
  },
  {
    title:
      'Career Readiness and Skill Enhancement Programme on “Navo Nordisk Campus Connect-Fit for the Future” for the students of the Faculty of Pharmacy and MBA',
    date: '11.09.2026',
  },
  {
    title: 'Guest Lecture on “Leadership Skills for Career Success”',
    date: '11.09.2026',
  },
  {
    title: 'Workshop on “DevOps Automation with Jenkins-Hands-on Workshop”',
    date: '09.09.2026',
  },
  {
    title:
      'Guest Lecture on “Carnatic Vocal Techniques: From Concert to Studio” in Hybrid Mode',
    date: '09.09.2026',
  },
  {
    title:
      'Alumni Talk on “Essential Skill Sets for Enhancing Employability of Commerce Graduates” for Third Year B. Com PA Students',
    date: '09.09.2026',
  },
  {
    title:
      'Smart India Hackathon 2026-Internal Hackathon for the students of KAHE',
    date: '08.09.2026',
  },
  {
    title:
      'One Day Seminar on “Creative Thinking and Innovation through a Design Thinking Approach”',
    date: '08.09.2026',
  },
  {
    title: 'Seminar on “AI-Enabled Wireless Sensor Networks for 6G”',
    date: '08.09.2026',
  },
  {
    title:
      'Skill training program on “Industrial Automation with Embedded and IoT Sensors” for 40 students from II-year ECE',
    date: '08.09.2026 - 12.09.2026',
  },
  {
    title:
      '“Just a Minute” competition for the first year KAHE students in connection with World Literacy Day',
    date: '08.09.2026',
  },
  {
    title:
      'Guest Lecture on “Next Generation Computer Architecture using Emerging Memory Technologies” for the students II B.E. Computer Science and Engineering',
    date: '08.09.2026',
  },
  {
    title:
      'Two-day Workshop on “Design Thinking in the Generative AI Era: Mastering Prompt Engineering for Creative Problem Solving” for the students of II B.E Computer Science and Engineering',
    date: '07.09.2026 - 08.09.2026',
  },
  {
    title: '“Math Rangoli & Art” for the first year UG students of FASCM, KAHE',
    date: '07.09.2026',
  },
  {
    title:
      'Skill training program on “AI Tools & Prompt Engineering” for the students of KAHE',
    date: '07.09.2026 - 11.09.2026',
  },
  {
    title:
      'One-day workshop on “Intellectual Property Rights and Patent Management for Emerging Innovators” for BME students',
    date: '07.09.2026',
  },
  {
    title:
      'Two days workshop on “AI Frontiers – Generative AI and Agentic AI for Innovative Real World Solutions” for the students of Computer Science and Engineering',
    date: '07.09.2026 - 08.09.2026',
  },
  {
    title: 'Club Inauguration on “AI SPARK”',
    date: '07.09.2026',
  },
  {
    title:
      'KAHE Kabaddi players to participate in the State Level Kabaddi Tournament at Karadisithur, Kallakurichi',
    date: '04.09.2026 - 07.09.2026',
  },
  {
    title:
      'Teacher’s Day celebration for the teaching faculties of FASCM, FOE and Faculty of Pharmacy',
    date: '03.09.2026',
  },
  {
    title:
      'Seminar on “RAG-Driven Generative AI in Entrepreneurship” for the students of Computer Science and Engineering',
    date: '03.09.2026',
  },
  {
    title:
      'Seminar on “AI Fundamentals through 3D Visualisation and Mathematical Models” for the students of II B.Tech Computer Science and Business Systems',
    date: '03.09.2026',
  },
  {
    title:
      'Extension Activity on “Road Safety Awareness Programme” for the public and students at L&T Bypass Signal, near our campus',
    date: '03.09.2026',
  },
  {
    title:
      'Seminar on “Biocontrol and Regulation of Human Physiological Systems” for the students of Biomedical Engineering',
    date: '03.09.2026',
  },
  {
    title:
      'Career Counselling Programme on “Career Success through TNPSC & Banking Exams”',
    date: '03.09.2026',
  },
  {
    title:
      'Extension Activity on “Environmental Protection and Waste Management” at Arisipalayam',
    date: '03.09.2026',
  },
  {
    title: 'Krishna Janmashtami Pooja',
    date: '03.09.2026',
  },
  {
    title:
      'Our cadets to attend RDC Training Camp-I at KG College of Arts and Science',
    date: '03.09.2026 - 12.09.2026',
  },
  {
    title:
      'Workshop on “Hands on No-Code Data Science and Machine Learning Using KNIME”',
    date: '02.09.2026',
  },
  {
    title:
      'One-Day Hands-on Workshop on “Building and Scaling Cyber Security Software” for II year and III-year Cyber Security students',
    date: '02.09.2026',
  },
  {
    title:
      'Expert Talk on “Role of IPR in Innovation and Entrepreneurship” for ECE students',
    date: '02.09.2026',
  },
  {
    title:
      'Seminar on “Biosensing and Measurement Techniques in Biomedical Engineering” for Biomedical Engineering students',
    date: '02.09.2026',
  },
  {
    title:
      'Guest Lecture on “Heat Capacities of Solids” for the M.Sc. Chemistry students (FN & AN Sessions)',
    date: '02.09.2026',
  },
  {
    title:
      'Seminar on “Smart Preparation Strategies for RRB Examinations and Career Opportunities in Indian Railways”',
    date: '02.09.2026',
  },
  {
    title:
      'Guest Lecture on “How Futures Markets Work: From Contract to Settlement”',
    date: '01.09.2026',
  },
  {
    title: 'Alumni Talk on “IT Technologies for Shaping the Future”',
    date: '01.09.2026',
  },
  {
    title:
      'Guest Lecture on “HEALTHY MINDS, HEALTHY WORKPLACES: THE STRATEGIC ROLE OF HR” for the management students',
    date: '31.08.2026',
  },
  {
    title:
      'Skill Development Programme on “Build Smarter Structures Through BIM” for KAHE students',
    date: '31.08.2026 - 04.09.2026',
  },
  {
    title: 'Seminar on “Time Management” for 1st B. Com CA Students',
    date: '31.08.2026',
  },
  {
    title:
      'One-day Career Guidance Program on “TNPSC, Banking, SSC, RRB” for the I Year and II-year B.Sc. CS (AI&DS) students',
    date: '31.08.2026',
  },
  {
    title:
      'Guest Lecture on “From Script to Sound: The Art and Science of Creating Effective Radio Advertisements”',
    date: '31.08.2026',
  },
  {
    title:
      'Guest Lecture on “Career Opportunities on Government sectors for Commerce Students” for the students of I B. Com IT and I B. Com BPS',
    date: '31.08.2026',
  },
  {
    title:
      'One-day workshop on “Emerging Innovations in Computer Networks” for II B. Sc IT Students',
    date: '31.08.2026',
  },
  {
    title: 'Career guidance lecture on “Career Horizons in Microbiology”',
    date: '31.08.2026',
  },
  {
    title:
      'Extension Activity on “Powering Homes with Solar Energy: Awareness on Rooftop Solar Systems” at Eachanari Temple area',
    date: '28.08.2026',
  },
  {
    title:
      'Extension activity on “Awareness on Mobile Addiction and Risk Factors on Digital Gaming” at Seerapalayam',
    date: '28.08.2026',
  },
  {
    title:
      'One Day Skill Training Program on “Hands-on Training Programme on Optimization Techniques Using Excel Solver” for II B.Sc., Computer Science stream students',
    date: '28.08.2026',
  },
  {
    title:
      'Seminar on “ESG Investing and Sustainable Finance” for 2nd B. Com FA Students',
    date: '28.08.2026',
  },
  {
    title:
      'Alumni Talk on “Career Guidance and Opportunities in the IT Industry”',
    date: '28.08.2026',
  },
  {
    title:
      'Alumni Talk on “Life in the IT Industry: Opportunities, Challenges and Growth”',
    date: '28.08.2026',
  },
  {
    title:
      'Career Counselling Programme on “Mastering the CAT: Insights into Structure, Syllabus, Scoring & Career Guidance” for 2nd B. Com CA students',
    date: '28.08.2026',
  },
  {
    title:
      'Event on “BioStart 2026: Three-Day Mentoring Workshop on Developing and Presenting Innovative Biotechnology Start-up Ideas” for the students of Biotechnology',
    date: '27.08.2026 - 29.08.2026',
  },
  {
    title: 'Guest Lecture on “Career Opportunities in the Capital Market”',
    date: '27.08.2026',
  },
  {
    title: 'One-day workshop on “Exploring Github Repository”',
    date: '27.08.2026',
  },
  {
    title:
      'Skill Training Programme on “Idea to Impact: Bioentrepreneurs and Innovation Journey” for 30 students from III-and IV-year B. Pharm of Fop, KAHE',
    date: '27.08.2026 - 01.09.2026',
  },
  {
    title:
      'Extension Programme on Technology and Higher Education Awareness Programme for Govt.Higher Secondary School Children at Othakkalmandapam',
    date: '27.08.2026',
  },
  {
    title:
      'Seminar on “Phases of Penetration Testing in Cyber Security” for the II B.Sc. Computer Science students',
    date: '25.08.2026',
  },
  {
    title:
      'Workshop on “AI-Driven Network Detection and Response (NDR) & User and Entity Behavior Analytics (UEBA) for the II B.Sc Computer Science students',
    date: '21.08.2026 - 22.08.2026',
  },
  {
    title:
      'Seminar on “AI-Powered Entrepreneurship: Turning Ideas into Innovative Startups”',
    date: '20.08.2026',
  },
  {
    title:
      'Two days soft skill training program on “Leading with Influence: Building Soft Skills for Career Success” for the students of II B.Sc. CS (Cyber Security)',
    date: '19.08.2026 - 20.08.2026',
  },
  {
    title:
      'Engineering Confluence 2026 – A National-Level Engineer’s Day Celebration under the theme “Connecting Minds, Celebrating Innovation, Creating Impact”',
    date: '18.09.2026',
  },
  {
    title:
      'Five-Day Hands-on Training Programme on “Digital Manufacturing: CNC Wood Carving and Laser Engraving” for the third year Mechanical Engineering students',
    date: '07.09.2026 - 11.09.2026',
  },
  {
    title:
      'National Nutrition Week Celebration on “Nutrition for a Better Tomorrow: Promoting Healthy Choices and Sustainable Living”',
    date: '07.09.2026',
  },
  {
    title: 'Technical Symposium on “TECHNOBUZZ” (Intra Collegiate Level)',
    date: '09.09.2026',
  },
  {
    title:
      'Guest Lecture (MoU Activity) on “Civil Engineering 2035: How AI, Sustainable Materials & Smart Construction are Changing the Industry”',
    date: '28.08.2026',
  },
  {
    title:
      'IBM Skills Build Training Program for final-year students of the Computer Science stream',
    date: '24.08.2026 - 29.08.2026',
  },
  {
    title:
      'One-day workshop on “Next-Gen Analog & Digital Electronics: From Fundamentals to Smart Systems” for the students of BME',
    date: '24.08.2026',
  },
  {
    title: 'Entrepreneurship week for Management students',
    date: '24.08.2026, 25.08.2026 & 27.08.2026',
  },
  {
    title: 'Seminar on “FPGA-Based AI and Machine Learning Accelerators”',
    date: '27.08.2026',
  },
  {
    title:
      'Extension activity on “Digital Literacy for Self-Help Groups and Women Empowerment” at Pollachi',
    date: '22.08.2026',
  },
  {
    title:
      'Bootcamp Training for Startups for IV and III-Year Microbiology students',
    date: '22.08.2026',
  },
  {
    title:
      'Two days Skill Development Program on “From Machines to Intelligence: How AI and Smart Sensors Are Redefining Mechanical Engineering” for B.E students',
    date: '21.08.2026 - 22.08.2026',
  },
  {
    title:
      'Seminar on “AI Driven IoMT: Intelligent Technologies for Next-Generation Healthcare”',
    date: '21.08.2026',
  },
  {
    title: 'Guest Lecture on “Think Act Automate The Agentic AI Revolution”',
    date: '21.08.2026',
  },
  {
    title: 'Celebrate “Varalakshmi Pooja Sangeetha Utsav – 2026”',
    date: '21.08.2026',
  },
  {
    title:
      'Workshop on “Ideation-A walk through on various TRL” for IV- and III -year Microbiology students',
    date: '21.08.2026',
  },
  {
    title: 'Skill Development Training Program on “மேடைப் பேச்சுக்கலை”',
    date: '20.08.2026 - 21.08.2026',
  },
  {
    title:
      'Two Days Skill Training Program on “Numerical Methods and Scientific Computing using Python” for I B.Sc. AI&ML & I B.Sc.,CS (Cognitive Systems) students of KAHE',
    date: '20.08.2026 - 21.08.2026',
  },
  {
    title:
      'Guest Lecture on “Plant Tissue Culture for Sustainable Development: Innovation, Entrepreneurship and Market Opportunities”',
    date: '20.08.2026',
  },
  {
    title:
      'One-day workshop on “Advanced Diathermy Systems: Concepts and Applications” for the students of BME',
    date: '20.08.2026',
  },
  {
    title:
      'Guest Lecture on “From Biology to Enterprise Innovation, Research, and Entrepreneurial Pathways”',
    date: '19.08.2026',
  },
  {
    title:
      'Poster Presentation Competition for the I B.Sc. IT and I B.Sc. CS (AI & ML) students',
    date: '19.08.2026 - 20.08.2026',
  },
  {
    title:
      'Association inauguration for the Department of Cyber Security and Cognitive Systems',
    date: '18.08.2026',
  },
  {
    title:
      'Extension activity on “Digital Literacy Awareness Programme” in Nachipalayam, Coimbatore',
    date: '18.08.2026',
  },
  {
    title: 'Seminar on “Know Your Rights: Your Voice, Your Power”',
    date: '18.08.2026',
  },
  {
    title:
      'Seminar on “Body Area Networks: Emerging Technologies and Biomedical Applications” for Biomedical Engineering students',
    date: '18.08.2026',
  },
  {
    title:
      'One-day Seminar on “Emerging Technologies and Innovations in Web Application Development” for the I B.Sc. Computer Science students',
    date: '18.08.2026',
  },
  {
    title:
      'Association inauguration for the Department of Information Technology',
    date: '17.08.2026',
  },
  {
    title:
      'Seminar on “Digital Entrepreneurship” for Second year B. Com and B.Com PA students',
    date: '17.08.2026',
  },
  {
    title:
      '“SSC Exams training Programme” for our UG and PG students (21 Days)',
    date: '20.07.2026 - 17.08.2026',
  },
  {
    title: 'Mass Cleaning Programme at Arulmigu Patteeswarar temple, Perur',
    date: '13.08.2026',
  },
  {
    title:
      'Two-day Workshop on “Modern Mushroom Cultivation and Enterprise Development”',
    date: '13.08.2026 - 14.08.2026',
  },
  {
    title:
      'Alumni Talk on “Future-Ready Biotechnology Graduates: Skills for Career Success” for the second year B. Tech.Biotechnology students',
    date: '13.08.2026',
  },
  {
    title:
      'Skill Development program on “Transforming Data into Insights Using Tableau” for the students of II B.Sc (Cyber Security)-C',
    date: '13.08.2026 - 14.08.2026',
  },
  {
    title:
      'Career counselling session on “Success Stories and Strategies to Crack Government Competitive Examinations for ECE graduates” for II-year students',
    date: '13.08.2026',
  },
  {
    title:
      'Association Inauguration on “TECHIGNITE-2K26” for the Department of Artificial Intelligence and Data Science',
    date: '12.08.2026',
  },
  {
    title:
      'One Day Workshop on “Innovation Through AI Coding” for the Students of II B.Sc. Computer Science (Cognitive Systems) and II B.Sc. Computer Science (Cyber Security)',
    date: '12.08.2026',
  },
  {
    title:
      'Seminar on “Industry 5.0: Opportunities for young Innovators” for the students of II B.E Computer Science and Engineering',
    date: '12.08.2026',
  },
  {
    title:
      'Seminar on “Career Navigation Through Innovative Project Based Learning” for the students of III BCA',
    date: '12.08.2026',
  },
  {
    title:
      'IIC Guest Lecture on “Business Plan Development: Components and Stages on Business Plan Development” for 2nd B. Com IT A & B Section students',
    date: '11.08.2026',
  },
  {
    title:
      'Guest Lecture on “Business Analytics for Decision Making” for 2nd B. Com FA students',
    date: '10.08.2026',
  },
  {
    title:
      'Awareness program on “Secure Families and Strong Communities” at Arisipalayam village, Coimbatore',
    date: '10.08.2026',
  },
  {
    title:
      'One-day awareness program on “Digital Safety: Protect Yourself from Online Scams and Cyber Crime” for village people in Seerapalayam',
    date: '10.08.2026',
  },
  {
    title:
      'Six Days Hands-on Training Programme on Computer-Aided CNC Wood Carving and Laser Engraving at the IDEA Lab, Faculty of Engineering',
    date: '03.08.2026 - 09.08.2026',
  },
  {
    title:
      'Alumni Guest Lecture on “Soar High: From Campus to Career- Lessons for Future Biotechnologists”',
    date: '08.08.2026',
  },
  {
    title:
      'Career Counselling Programme on “Career opportunities for Commerce Graduates” for 2nd B. Com CA students',
    date: '08.08.2026',
  },
  {
    title:
      'One-day Hands-on-Training on “Embedded Linux System Integration and Performance Optimization” for BME students',
    date: '08.08.2026',
  },
  {
    title:
      'National Seminar on “Recent Advances of AI in Biotechnology for disease diagnosis and Treatment”',
    date: '05.08.2026',
  },
  {
    title:
      'One-Day Workshop on “Stagecraft and Media”, open to all students of KAHE',
    date: '04.08.2026',
  },
  {
    title: 'Skill training program on “Generative AI” for the students of KAHE',
    date: '03.08.2026 - 07.08.2026',
  },
  {
    title:
      'One Day Awareness Programme in Civil Services Examination for our final year Engineering students',
    date: '03.08.2026',
  },
  {
    title:
      'National level “Swathi Tirunal Maharaja” songs will be organized in Online Mode for college students',
    date: '03.08.2026 - 06.08.2026',
  },
  {
    title: 'Coding Contest using ANTIGRAVITY TOOL',
    date: '03.08.2026',
  },
];

export default function NewsEvents() {
  const [startIndex, setStartIndex] = useState(0);
  const [cardsToShow, setCardsToShow] = useState(2);
  const eventsRef = useRef(null);

  // Adjust cardsToShow based on screen width
  useEffect(() => {
    const handleResize = () => {
      setCardsToShow(window.innerWidth <= 900 ? 1 : 2);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-slide
  useEffect(() => {
    const interval = setInterval(() => {
      setStartIndex((prev) => (prev + cardsToShow) % newsData.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [cardsToShow]);

  const prev = () => {
    setStartIndex(
      (startIndex - cardsToShow + newsData.length) % newsData.length
    );
  };

  const next = () => {
    setStartIndex((startIndex + cardsToShow) % newsData.length);
  };

  // Determine visible news cards
  const visibleNews = [];
  for (let i = 0; i < cardsToShow; i++) {
    visibleNews.push(newsData[(startIndex + i) % newsData.length]);
  }

  // Auto-scroll events
  useEffect(() => {
    const list = eventsRef.current;
    let scrollHeight = list.scrollHeight / 2;
    let current = 0;

    const step = () => {
      current += 1;
      if (current >= scrollHeight) current = 0;
      list.scrollTop = current;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, []);

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>NEWS & EVENTS</h2>

      <div className={styles.wrapper}>
        {/* News Slider */}
        <div className={styles.newsSlider}>
          <button onClick={prev} className={styles.arrow}>
            ‹
          </button>
          <div className={styles.cardsContainer}>
            {visibleNews.map((item, idx) => (
              <NewsCard key={idx} data={item} />
            ))}
          </div>
          <button onClick={next} className={styles.arrow}>
            ›
          </button>
        </div>

        {/* Events scrolling */}
        <div className={styles.eventsList} ref={eventsRef}>
          <ul className={styles.eventsScrolling}>
            {eventsData.concat(eventsData).map((event, idx) => (
              <li key={idx}>
                <p>{event.title}</p>
                <span>{event.date}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={styles.centerBtn}>
        <Link href={'/news-events-archives'}>
          <button className={styles.knowMore}>News & Events Archives</button>
        </Link>
      </div>
    </section>
  );
}
