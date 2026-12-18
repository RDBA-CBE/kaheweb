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
  [
    {
      "title": "4th National Conference on Intelligent Biosystems for Healthcare Analytics",
      "date": "05.02.2027"
    },
    {
      "title": "Five-Day Online Faculty Development Programme (FDP) on “AI and Machine Learning Applications in Mechanical Engineering: From Intelligent Design and Smart Manufacturing”",
      "date": "24.12.2026 - 31.12.2026"
    },
    {
      "title": "Two-Day Hands-on Training Program on “Advanced Finite Element Modelling, Analysis and Design of Pile Foundations with Soil-Structure Interaction Using MIDAS GTS NX”, at the Alfred Lab, Faculty of Engineering (FoE)",
      "date": "10.12.2026 - 11.12.2026"
    },
    {
      "title": "Program on “Industry Connect: Exploring Career in computing and business CSBS Professionals” for the students of Department of Computer Science and Business Systems",
      "date": "10.12.2026"
    },
    {
      "title": "“TNPSC Group IV Examination training Programme 11th Phase” for our students, Classes Scheduled (21 Days)",
      "date": "07.12.2026 - 08.01.2027"
    },
    {
      "title": "3 Days Workshop on “Next-Generation Firewall Prototype” for the Cyber Security and AI-DS students",
      "date": "09.12.2026 - 11.12.2026"
    },
    {
      "title": "Hands-on Workshop on “Building Revenue Models for Enterprise Software Services” for the students of III year B.E Computer Science and Engineering",
      "date": "08.12.2026"
    },
    {
      "title": "Capacity Development Programme on “UI/UX Design with Figma: Prototyping a Business Application” for the students of the Department of Computer Science and Business Systems",
      "date": "11.12.2026"
    },
    {
      "title": "Workshop on “Product Design and Development for Mechanical Engineering Professionals” for the students of III-year B.E Mechanical Engineering",
      "date": "10.12.2026"
    },
    {
      "title": "Skill Training Program on “AI-Powered Full Stack Application Development” for the students of KAHE",
      "date": "07.12.2026 - 11.12.2026"
    },
    {
      "title": "Skill Development Training Program on “Hands-on Training on Product Development and Digital Fabrication Technologies” for 25 students from the Faculty of Arts, Science, Commerce and Management (FASCM) at the AICTE IDEA Lab, Karpagam Academy of Higher Education (KAHE), Coimbatore",
      "date": "07.12.2026 - 11.12.2026"
    },
    {
      "title": "Alumni Talk on “Emerging Career Trends and Opportunities in IT Industry” by our Alumni Mr.S. Aswath (B.Tech Artificial Intelligence and Data Science 2021–2025 batch), Founder and Managing Director, Huromata, Coimbatore",
      "date": "08.12.2026"
    },
    {
      "title": "One-day National Level Conference “AI-Driven 6G: Transforming Next-Generation Communication through Intelligent and Sustainable Technologies” in Hybrid Mode",
      "date": "21.01.2027"
    },
    {
      "title": "One Day National Level TECH FEST-2K27”",
      "date": "12.02.2027"
    },
    {
      "title": "Skill Training Program on “SolidWorks Essentials: Unlocking 3D Design Potential for Students” for the students of KAHE",
      "date": "09.12.2026 - 12.12.2026"
    },
    {
      "title": "Awareness programme as an extension activity under the Course Community Engagement and Social Responsibility (Field Visit) at Bodipalayam Village, Coimbatore",
      "date": "12.12.2026"
    },
    {
      "title": "Seminar on “Future of Digital Reality with AR/VR” for the students of III B.E Computer Science and Engineering",
      "date": "07.12.2026"
    },
    {
      "title": "Skill Training Program on “Smart Robotics and Edge AI Intensive: Industry-Oriented Hands-on Training” for 54 students from III-EEE and II -EEE",
      "date": "07.12.2026 - 11.12.2026"
    },
    {
      "title": "One-day IIC Programme on “Awareness Talk on Patenting Mechanical Designs & Novel Mechanisms” for our students",
      "date": "07.12.2026"
    },
    {
      "title": "HIV/AIDS Awareness Program for Young People at Karpagam Academy of higher Education at MBA Seminar Hall, in observance of World AIDS Day",
      "date": "04.12.2026"
    },
    {
      "title": "3rd National Level Conference on “Advancing Intelligence using Quantum for Boundless Innovations in Technology – NCAIQUBIT-2027” (Hybrid Mode)",
      "date": "19.02.2027"
    },
    {
      "title": "National Level Technical Symposium on “(MECTROTZ-2027)”",
      "date": "05.02.2027"
    },
    {
      "title": "One-day National Level Conference titled “Innovation in Civil Engineering” for the academic year 2026 -2027",
      "date": "22.01.2027"
    },
    {
      "title": "International Conference on “Innovative Strategies to Combat the Perils of Antimicrobial Resistance (ISCPAMR)”",
      "date": "11.02.2027 - 12.02.2027"
    },
    {
      "title": "Program on “Campus to Career, the changing landscape, Skills that make you employable” for the students of the Artificial Intelligence and Data Science",
      "date": "08.12.2026"
    },
    {
      "title": "Seminar on “Industry 5.0 and Human Centric Embedded Automation” for II Year ECE students",
      "date": "15.12.2026"
    },
    {
      "title": "Career counselling program on “Career Opportunities in Food Business” for the benefit of our 4th year and 3rd year B.Tech Food Technology students under Center for Career Counselling and Competitive Examinations",
      "date": "03.12.2026"
    },
    {
      "title": "Career Counselling Guidance on “CareerVerse: Navigate Skills, Innovation and Tomorrow’s Opportunities” for the students of III B.E. Computer Science and Engineering",
      "date": "09.12.2026"
    },
    {
      "title": "Skill Training Programme on “Applied Innovation Programme on Additive Manufacturing Prototype Design” for the II-year Mechanical Engineering students at the IDEA Lab Faculty of Engineering (FoE), KAHE",
      "date": "30.11.2026 - 04.12.2026"
    },
    {
      "title": "One-day workshop on “Biomedical Equipment Fault Diagnosis, Calibration and Maintenance” for BME students",
      "date": "03.12.2026"
    },
    {
      "title": "Alumni Guest Lecture on “Emerging Trends in Cancer Research and Professional Opportunities in Biotechnology” by our Alumna Dr.G.Gayathri (B.Sc. Biotechnology, 2014-2017 Batch), Project Associate, Department of Biochemistry, Bharathiar University, Coimbatore",
      "date": "30.11.2026"
    },
    {
      "title": "Alumni Talk on “Beyond the Classroom: Bridging the Gap Between Academics and the IT Indutry” by our Alumni Mr.Bharath K S (B.Tech Artificial Intelligence and Data Science Batch: 2020 – 2024), Customer Onboarding Engineer, Unite Care Software Solutions, Coimbatore",
      "date": "02.12.2026"
    },
    {
      "title": "One Day Hands on Activity under Quarter 1 – Level 2 IIC activity, under the theme “Pre-Incubation & Incubation Management “titled “Shelf-Life Validation and Consumer Sensory Testing” for B.Tech Food Technology students",
      "date": "30.11.2026"
    },
    {
      "title": "Guest Lecture on “Generative AI for Structural Design and Construction Planning” for the Civil Engineering Students",
      "date": "02.12.2026"
    },
    {
      "title": "Two-Day Skill Development Training Programme on “Hands-on Training on Computer Hardware Maintenance and Networking “ at Karpagam Academy of Higher Education",
      "date": "30.11.2026 - 01.12.2026"
    },
    {
      "title": "2-Day In-House Hackathon Training Programme titled “KAHE INNOVATE 2026-HACKATHON LAUNCHPAD” for the students of Karpagam Academy of higher Education at the KAHE campus",
      "date": "03.12.2026 - 04.12.2026"
    },
    {
      "title": "Program on “Practical Training on Testing Enterprise Cyber Security tools” for the students of the Department of Cyber Security",
      "date": "30.11.2026"
    },
    {
      "title": "Guest Lecture on “Emerging Trends in Business Management and Career Opportunities” for the II BBA -A & B Sections students",
      "date": "30.11.2026"
    },
    {
      "title": "Celebrations of Indian Mother Tongues Day",
      "date": "11.12.2026"
    },
    {
      "title": "Guest Lecture on “Next-Generation Web Application Development with AI: Concept, Tools and Deployment” for the students II B.E. Computer Science and Engineering",
      "date": "04.12.2026"
    },
    {
      "title": "Seminar on “Safe and Trusted A1: Grand Challenge on Trustworthy AI in Surgical Robotics & patient care” for the students of Biomedical Engineering",
      "date": "30.11.2026"
    },
    {
      "title": "One-week online Faculty Development Programme (FDP) on “AI-Powered Biomedical Innovations: From Intelligent Medical Devices to Precision Diagnostics”",
      "date": "30.11.2026 - 04.12.2026"
    },
    {
      "title": "Career Guidance Programme on “From Engineers to Administrators: Exploring Public Service Careers” for III-year students",
      "date": "04.12.2026"
    },
    {
      "title": "Celebration Programme on the occasion of “National Pollution Control Day” categorized under IIC Celebration-Quarter 2 activities, for the students of the Department of Computer Science, Karpagam Academy of Higher Education",
      "date": "02.12.2026"
    },
    {
      "title": "One-day Workshop (Entrepreneurship & Startup) Entitled “Hands-on workshop on Pharma & Nutraceuticals Startup Ventures” (Q1-Level 2) for 3rd year B.Pharm students (50 Nos) at Pharmacognosy Lab at Faculty of Pharmacy, Karpagam Academy of Higher Education",
      "date": "30.11.2026"
    },
    {
      "title": "Alumni Talk on “AI won’t take your job, someone who knows AI will” for the students of II B.E Computer Science and Engineering by our BME Alumni (2010 – 2014) batch, Nithya Priya A, Software Engineer, Exterro, Coimbatore",
      "date": "28.11.2026"
    },
    {
      "title": "“FOODNEXUS 2026 – Internal Hackathon on AI-Driven Food Safety and Contamination Tracking” an 18-hour programme categorized under Level 4 activities of Quarter 1, exclusively for the students of Karpagam Academy of Higher Education at our KAHE Campus",
      "date": "27.11.2026 - 28.11.2026"
    },
    {
      "title": "Two Days Hands-on-Training, categorized under Level 3 activities of Quarter 1, on the topic “Prototype Development Programme on Edge -AI Analytics Prototype” for the faculty members and II B.Sc.CS (AI&DS) students of Karpagam Academy of Higher Education",
      "date": "26.11.2026 - 27.11.2026"
    },
    {
      "title": "One-day hands -on workshop on “Building Security Software Startups”. The workshop will be conducted as an IIC Event under the theme of Entrepreneurship & Startup as a Level 2 Activity of Quarter 1 for II B.Sc. CS (Cyber Security) and II B.Sc. Computer Technology students",
      "date": "25.11.2026"
    },
    {
      "title": "Two Days seminar on “Innovations in Telecom Transmission Media and Telecom Domain Prototyping” for III Year ECE students",
      "date": "02.12.2026 - 03.12.2026"
    },
    {
      "title": "Alumni Programme on “Beyond the Classroom: Pathways to Professional Success” for III BBA students by our Alumni Dr.K.P. Balraj, Associate Professor, School of Business, VET Institute of Arts and Science (VET IAS), Erode, (Ph. D Research Scholar, 2013 Batch)",
      "date": "28.11.2026"
    },
    {
      "title": "Two-days skill training programme on “Hands on Training in Bioinformatics and Drug Designing” for the students of Biomedical Engineering",
      "date": "30.11.2026 - 01.12.2026"
    },
    {
      "title": "Seminar on “Trimble SketchUp and D5 Render Workflow” for the students of the Department of Civil Engineering",
      "date": "02.12.2026"
    },
    {
      "title": "One-Day Hands-on Workshop under Quarter 1-Level 2 IIC activity (more than 6 hours), titled “Commercialising Agri-Food and Functional Food Innovations” for III -year B.Tech Food Technology students",
      "date": "26.11.2026"
    },
    {
      "title": "Hands-on workshop for five days on “Payroll and Legal Compliance” for II MBA HR & Finance students",
      "date": "30.11.2026 - 04.12.2026"
    },
    {
      "title": "Guest Lecture on “Investment Pattern and Financial Performance” for the students of II B. Com IAF and II B. Com BPS",
      "date": "27.11.2026"
    },
    {
      "title": "Various Competitions are organized based on safe and trusted AI “Grand Challenge on AI safety in automated clinical trial analytics (Q1- Level 4) for II to V Pharm. D students at Umapathi Sivan Hall, KAHE",
      "date": "27.11.2026 - 28.11.2026"
    },
    {
      "title": "20-Hour Grand Challenge on “AI-Driven Drug Discovery & Bio-Safety Controls”, under IIC Calendar Activity, Level 4, Quarter 1, for II-Year B.Sc Biotechnology, III Year-B.Sc. Biotechnology, IV -Year B.Sc. Biotechnology and I-Year M.Sc. Students of the Department of Biotechnology, FASCM, KAHE",
      "date": "24.11.2026 - 26.11.2026"
    },
    {
      "title": "National Conference on “Advances in Materials, Manufacturing and Thermal Science (NCAMMT’27)” through hybrid mode (offline and online)",
      "date": "08.01.2027"
    },
    {
      "title": "Two-day symposium on “Insight into Goods and Services Tax (GST)” for the commerce students of Karpagam Academy of Higher Education",
      "date": "25.11.2026 - 26.11.2026"
    },
    {
      "title": "Community Engagement Activity on Tree Plantation at Kolarampathi Lake, Vedapatti, Coimbatore along with 69 students of I B.Sc. IT – B and two faculty members",
      "date": "20.11.2026"
    },
    {
      "title": "வாசிப்பை நேசிப்போம் – இலக்கிய திறனாய்வு கூட்டம்",
      "date": "30.11.2026"
    },
    {
      "title": "“Spot the News” Competition",
      "date": "24.11.2026"
    },
    {
      "title": "Skill Development Programme on “Beyond the Beaker: Skills for a Successful Chemistry Career” for the M.Sc. Chemistry students",
      "date": "20.11.2026"
    },
    {
      "title": "Workshop on “Prototype development Programme on Enterprise Full-Stack Cloud MVP” IIC activity for the students of III B.E. Computer Science and Engineering”",
      "date": "23.11.2026 - 25.11.2026"
    },
    {
      "title": "Seminar on “Pixels to Intelligence: Building Computer Vision Applications with Python and Open CV: Hands-on Approach” for the students of B.E Computer Science and Engineering",
      "date": "20.11.2026"
    },
    {
      "title": "Career Counselling Program on “Career Counselling Programme for SSC and RRB Aspirants”",
      "date": "25.11.2026"
    },
    {
      "title": "Alumni Talk on “Opportunities for Microbiologists in the Government Sectors” by our Alumni Mr.C.Logananthan, (M.Sc. Microbiology, 2012 batch),Health Inspector, Govt of Tamil Nadu for UG Microbiology students",
      "date": "17.11.2026"
    },
    {
      "title": "Level 2 activity under the program on “Practical Training on Customer Feedback Loops for Web Products” for the II BCA students of Karpagam Academy of Higher Education",
      "date": "25.11.2026"
    },
    {
      "title": "Skill Development Program on “AI Tools for Tamil Learning”",
      "date": "26.11.2026"
    },
    {
      "title": "“Hands on workshop on MedTech Startup Valuation and Investment” for the students of BME",
      "date": "20.11.2026"
    },
    {
      "title": "Three-hour Awareness Talk on “Design Patents, Industrial Design and Copyrights”",
      "date": "27.11.2026"
    },
    {
      "title": "Skill Training Programme on “Innovation in Industrial Automation with Embedded and IoT Sensors” for 40 students from II ECE",
      "date": "23.11.2026 - 27.11.2026"
    },
    {
      "title": "Three -Day Level 4 Innovation Hackathon for all -year students of Karpagam Academy of Higher Education.(more than 18 contact hours over three days)",
      "date": "26.11.2026 - 28.11.2026"
    },
    {
      "title": "“Faculty Innovation Boot Camp: From Idea to Innovation -Building the Future” for the faculty members to enhance their practical knowledge and skills in emerging technologies using the facilities available in the AICTE IDEA Lab, along with 10 Faculty members",
      "date": "01.12.2026 - 07.12.2026"
    },
    {
      "title": "Level 4 – Safe and Trusted AI-Grand Challenge on AI Safety in Structural Health Monitoring under Quarter 1 for the students of the Department of Civil Engineering",
      "date": "30.11.2026 - 01.12.2026"
    },
    {
      "title": "“Constitution Day” Celebrations",
      "date": "26.11.2026"
    },
    {
      "title": "Guest Lecture on “Development of Nonlinear Optical (NLO) Devices using Unidirectional & Bulk Organic Single Crystals”",
      "date": "27.11.2026"
    },
    {
      "title": "Guest Lecture on “Architecting Next-Gen Telecom: From Legacy Mobile Core Networks to Cloud -Native 5G and Beyond” for III Year ECE students",
      "date": "24.11.2026"
    },
    {
      "title": "Six-hour hands -on workshop on “Practical Training on Early-Stage Proof of Concept for Therapeutic Products” under Level 2 Activities of Quarter 1 for III B.Sc. and IV B.Sc. Biotechnology students",
      "date": "23.11.2026"
    },
    {
      "title": "An awareness-oriented Programme of 12 hours duration, categorized under Level 3 activities of Quarter 1, on the tropic “Prototype Development Programme on Smart AI Camera Prototype” for the students of Karpagam Academy of Higher Education",
      "date": "23.11.2026 - 24.11.2026"
    },
    {
      "title": "13 students from the Faculty of Pharmacy have been selected for the State-Level Finals of the National Pharmacy Week (NPW) 2026 competitions, scheduled to be held at Sri Ramachandra Institute of Higher Education and Research, Porur, Chennai",
      "date": "21.11.2026"
    },
    {
      "title": "IIC event “Grand Challenge on Self -Repairing Smart Security Systems” under the theme “Safe and Trusted AI” 3 Days Quiz Competition under Level 4 activity of Quarter 1, for the students of II B.Sc. CS (Cyber Security) and III B.Sc. CS (Cyber Security) for the students of FASCM",
      "date": "18.11.2026 - 20.11.2026"
    },
    {
      "title": "Seminar on “Digital Banking and Emerging Career Opportunities for Computer Science Graduates” for the students of I B.Sc. Computer Science",
      "date": "23.11.2026"
    },
    {
      "title": "Prototype Development Programme of 10 hours duration categorised under level 3 of Quarter 1 on the topic “Industrial Biofilter Protoype” for II, III and IV UG students",
      "date": "19.11.2026 - 20.11.2026"
    },
    {
      "title": "Awareness Talk on “IP Protection for Enterprise Cloud Solutions & Software” IIC activity for the students of II B.E. Computer Science and Engineering",
      "date": "18.11.2026"
    },
    {
      "title": "Alumni Interaction session on “Medical Coding: Career Opportunities and Growth Path” for BME students by our BME Alumni (2020 – 2024) batch, Ms.M. Sivaranjani, Medical Coding Trainer, Pumo Technovation, Coimbatore",
      "date": "18.11.2026"
    },
    {
      "title": "Seminar on “Practical Training on Clinical Proof-of-Concept and Validation” for the students of BME",
      "date": "17.11.2026"
    },
    {
      "title": "Expert Talk on “Human-Centred Design in Consumer Banking Services” under Level 1 activities of Quarter 1 for the II B.Com. CA students of Karpagam Academy of Higher Education",
      "date": "17.11.2026"
    },
    {
      "title": "Celebrations of National Pharmacy Week – 2026 with the theme of “Swastha Bharat: Combating Antimicrobial Resistance”",
      "date": "17.11.2026 - 23.11.2026"
    },
    {
      "title": "Ms.Inbakumari K, Assistant Professor, Department of Computer Science and Engineering (Cyber Security) have been nominated from Karpagam Academy of Higher Education to participate in the Wipro Certified Faculty (WCF) program on DotNet at Wipro Limited -SEZ, Gachibowli, Hyderabad, Telangana",
      "date": "16.11.2026 - 27.11.2026"
    },
    {
      "title": "1st International Conference on “Global Advances in Pharmaceutical and Therapeutic Sciences (ICGAPTS-2027)” at Faculty of Pharmacy, Karpagam Academy of Higher Education",
      "date": "04.02.2027 - 05.02.2027"
    },
    {
      "title": "Alumni Talk for second year UG students on “Network Engineering in the Era of Artificial Intelligence” by our Alumni (2016–2019 batch) Mr. S. Shabarinath, Tech Lead, Network Engineer, Cognizant Technology Solutions, Chennai",
      "date": "27.10.2026"
    },
    {
      "title": "Hands-on Training on “Network Pharmacology: An Emerging Approach for Contemporary Drug Discovery and Scientific Research” for the IV B.Pharm (104) I and II M.Pharm (52) students",
      "date": "12.11.2026"
    },
    {
      "title": "Extension Activity on Tuberculosis Awareness in Soolakkal Village, Coimbatore at 2 P.M. as KAHE has taken Initiative for TB-Free India-100 Day Campaign, along with 5 Faculty Members and 32 Students",
      "date": "28.10.2026"
    },
    {
      "title": "Expert Talk on “Sardar Vallabhbhai Patel: The Architect of National Unity”",
      "date": "31.10.2026"
    },
    {
      "title": "Awareness Programme on “EK Bharat, Shreshtha Bharat-Unity in Diversity” at Arulmigu Dharmalingheswarar Temple, Madukkarai, Coimbatore along with 50 students and faculty coordinators to participate in the programme",
      "date": "31.10.2026"
    },
    {
      "title": "Two Days workshop, categorized under Level 3 activities of Quarter 1 on “Applied Innovation Programme on Predictive Analytics Dashboard Design” for the faculty members and III B.Sc. Computer Science (AI&DS) students of KAHE",
      "date": "03.11.2026 - 04.11.2026"
    },
    {
      "title": "Educational Exposure Visit for Class XII Biology students (30 students) from GHSS, Othakkalmandapam to the Karpagam Academy of Higher Education",
      "date": "29.10.2026"
    },
    {
      "title": "One Day Hands-on-Training Session on Cybersecurity Tools for the students of III B.Sc. Computer Science Streams students",
      "date": "04.11.2026"
    },
    {
      "title": "Awareness-Oriented Programme of three hours duration, categorized under Level 1 activities of Quarter 1 on “Patent Protection for AI Models and Datasets” for the faculty members and III B.Sc. Computer Science (AI&DS) students of KAHE",
      "date": "02.11.2026"
    },
    {
      "title": "Guest Lecture on “Innovative Management Practices and NEP: Road Map for Viksith Bharath”",
      "date": "02.11.2026"
    },
    {
      "title": "Career Counselling Programme on “Emerging Technologies and Career Opportunities”",
      "date": "05.11.2026"
    },
    {
      "title": "Workshop on “Financial Education for Young Citizens” (NISM – Aditya Birla Capital Financial Literacy Project) for the II and III-year B.Com Financial Analytics students of Karpagam Academy of Higher Education",
      "date": "29.10.2026 - 30.10.2026"
    },
    {
      "title": "Ar. Alagu Aishwarya R M, Assistant Professor, FADP to attend the Vastuvidya 2026 conference at Gloria Gopi Kumar Hall, Government Engineering College, Thrissur, Kerala",
      "date": "12.11.2026 - 13.11.2026"
    },
    {
      "title": "Seminar on “Web Scraping: Techniques, Tools and Real-World Applications” for the students of III B.E Computer Science and Engineering",
      "date": "20.11.2026"
    },
    {
      "title": "Dr. Kamalraj Subramaniam, Professor and Head, Department of Biomedical Engineering to attend the National Workshop Series titled “The Strategy Behind Successful NBA Accreditation” at Fairfield Marriott, Coimbatore",
      "date": "31.10.2026"
    },
    {
      "title": "Career guidance program on “Professional Profile Development for Microbiology Students” for I M.Sc. Microbiology students",
      "date": "03.11.2026"
    },
    {
      "title": "Two-Day Skill Development Training programme on “Digital Marketing Skills and Strategies”",
      "date": "12.11.2026 - 13.11.2026"
    },
    {
      "title": "IIC activity Level-1 Quarter 1 “Workshop on AI Tools and Emerging Technologies for Innovators and Entrepreneurs” for III Year students of Electronics and Communication Engineering under the theme of “Safe and secured AI”",
      "date": "23.11.2026"
    },
    {
      "title": "Celebrate the National Education Day to highlight the importance of education in nation building and societal development on the theme “The Role of Education in Nation Building”",
      "date": "11.11.2026"
    },
    {
      "title": "Two-Day IIC Programme under the Level 3 activities of Quarter 1 on “Applied Innovation Programme on Waste-to-Value and Circular Bioeconomy Solutions” for the B.Tech. Biotechnology students of Karpagam Academy of Higher Education",
      "date": "19.11.2026 - 20.11.2026"
    },
    {
      "title": "Six Hours “Workshop on Problem Solving and Ideation”, under IIC Calendar Activity Level 2 of Quarter 1 for the II-Year B.Sc. Biotechnology, III-Year B.Sc. Biotechnology Students and IV Year B.Sc. Biotechnology students FASCM, KAHE",
      "date": "17.11.2026"
    },
    {
      "title": "One-Day National Conference on “Redefining Business: Environmental, Social and Governance (ESG), Green Innovation and Sustainable Growth”",
      "date": "21.12.2026"
    },
    {
      "title": "One-day programme under the Level 1 activities of IIC Quarter 1 titled “IPR and Patenting in Biotechnology and Bio-based Products” for the B.Tech. Biotechnology students of Karpagam Academy of Higher Education",
      "date": "16.11.2026"
    },
    {
      "title": "To Conduct a Level 2 activity under the program type “Entrepreneurship & Startup” titled “Hands-on Workshop on Building & Scaling Mobile App Startups” Under Quarter 1 for the III BCA Students of Karpagam Academy of Higher Education",
      "date": "18.11.2026"
    },
    {
      "title": "Online session on “IPR, R&D and NICHE Technology” for our final year UG and PG Biotechnology students",
      "date": "06.11.2026"
    },
    {
      "title": "“From Campus to Career: What it Takes to Succeed”",
      "date": "11.11.2026"
    },
    {
      "title": "Skill Development Program on “Excel with Power BI” for the students of II B.Com. IAF and III B.Com. IAF",
      "date": "11.11.2026 - 13.11.2026"
    },
    {
      "title": "To Celebrate “Institution Innovation Day and Inauguration of Entrepreneurship Club”",
      "date": "16.11.2026"
    },
    {
      "title": "6th National Level Conference on “Technical Innovation and Advancement in Computational Science” in Hybrid Mode",
      "date": "25.02.2027"
    },
    {
      "title": "36 Hours National Level “Hacksprint 3.0”",
      "date": "05.02.2027 - 06.02.2027"
    },
    {
      "title": "Program on “Grand Challenge on Trustworthy AI for Cyber Defence” for the 3rd year students of Cyber Security",
      "date": "14.11.2026"
    },
    {
      "title": "Two-day workshop under IIC Level 3 activities of Quarter 1, focusing on Pre-Incubation and Incubation Management titled “Prototype Development Programme on Biobased Product Development and MVP Creation” for the B.Tech. Biotechnology students of Karpagam Academy of Higher Education",
      "date": "27.11.2026 - 28.11.2026"
    },
    {
      "title": "To Conduct a Level 2–Pre-Incubation & Incubation Management – Practical Training on Site Testing and Proof-of-Concept Validation under Quarter 1 for the students of the Department of Civil Engineering",
      "date": "16.11.2026"
    },
    {
      "title": "One Day Career Guidance Program on “AI to Industry: From Classroom to Career” for the II Year and III-Year B.Sc. CS (AI & DS) students",
      "date": "13.11.2026"
    },
    {
      "title": "Workshop on “Awareness Talk on Smart Investing with Financial Planning” for the II-MBA students",
      "date": "18.11.2026"
    },
    {
      "title": "One Day National Level Technical Fest on “TECH FEST-2K27”",
      "date": "11.02.2027"
    },
    {
      "title": "Guest Lecture on “Green Logistics Revolution: Can Supply Chain Achieve Net Zero? – From Carbon Footprints to Competitive Advantage” for Management students",
      "date": "20.11.2026"
    },
    {
      "title": "Alumni Talk for the III B.Sc. IT (A & B Sections) students on “The Art of Managing People, Projects and Digital Solutions” by our Alumni Mr. Gowtham R, working as an Assistant Manager at TekStripes, USA",
      "date": "18.11.2026"
    },
    {
      "title": "3 hours duration programme, categorized under Level 1 activities of Quarter 1 – Awareness talk on “IP Protection for Fintech Software & Protocols” for the III B.Com IT students of Department of Commerce with Information Technology, Karpagam Academy of Higher Education (FN)",
      "date": "17.11.2026"
    },
    {
      "title": "Essay and Quiz Competitions on “Empowering Future Voters” at Thiruvalluvar Hall",
      "date": "14.11.2026"
    },
    {
      "title": "Alumni Talk on “Turning Engineering Skills into Entrepreneurial Success” by our alumni student (2011–2015 batch), Mr. K. Shiva, CEO, Sky Fabs, Coimbatore",
      "date": "17.11.2026"
    },
    {
      "title": "Three Days Level 4 Grand Challenge on “Explainable and Responsible AI for Business, Finance and IT Applications” under Quarter 1 for the I B.Sc. IT, II B.Sc. IT, III B.Sc. IT and I B.Sc. CS (AI & ML) students of Karpagam Academy of Higher Education",
      "date": "23.11.2026 - 25.11.2026"
    },
    {
      "title": "Five-Day Skill Development Training Programme on “3D Printing and Design for Rapid Prototyping” for 30 students at the AICTE IDEA Lab, Karpagam Academy of Higher Education",
      "date": "16.11.2026 - 20.11.2026"
    },
    {
      "title": "100 NSS Volunteers for servicing during the Kanda Sashti Thiruvizha at Arulmigu Subramaniyaswami Thirukovil, Maruthamalai",
      "date": "15.11.2026 - 16.11.2026"
    }
  ],

];
const allEvents = eventsData.flat();

export default function NewsEvents() {
  const [startIndex, setStartIndex] = useState(0);
  const [cardsToShow, setCardsToShow] = useState(4);
  const eventsRef = useRef(null);

  // Adjust cardsToShow based on screen width
  useEffect(() => {
    const handleResize = () => {
      setCardsToShow(window.innerWidth <= 900 ? 1 : 4);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-slide
  useEffect(() => {
    const interval = setInterval(() => {
      setStartIndex((prev) => (prev + 1) % newsData.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [cardsToShow]);

  const prev = () => {
    setStartIndex((startIndex - 1 + newsData.length) % newsData.length);
  };

  const next = () => {
    setStartIndex((startIndex + 1) % newsData.length);
  };

  // Determine visible news cards
  const visibleNews = [];
  for (let i = 0; i < cardsToShow; i++) {
    visibleNews.push(newsData[(startIndex + i) % newsData.length]);
  }

  // Auto-scroll events
  useEffect(() => {
    const list = eventsRef.current;
    if (!list) return;

    const scrollHeight = list.scrollHeight / 2;
    let current = 0;
    let animationFrame;
    let previousTime;

    const step = (time) => {
      if (previousTime === undefined) previousTime = time;

      current += ((time - previousTime) / 1000) * 60;
      previousTime = time;

      if (current >= scrollHeight) current = 0;
      list.scrollTop = current;
      animationFrame = requestAnimationFrame(step);
    };

    animationFrame = requestAnimationFrame(step);

    return () => cancelAnimationFrame(animationFrame);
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
        <div className={styles.eventsColumn}>
          <h3 className={styles.eventsHeading}>Upcoming Events</h3>
          <div className={styles.eventsList} ref={eventsRef}>
            <ul className={styles.eventsScrolling}>
              {allEvents.concat(allEvents).map((event, idx) => (
                <li key={idx}>
                  <p>{event.title}</p>
                  <span>{event.date}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className={styles.centerBtn}>
        <Link href={'/kahe/news-events-archives'}>
          <button className={styles.knowMore}>News & Events Archives</button>
        </Link>
      </div>
    </section>
  );
}
