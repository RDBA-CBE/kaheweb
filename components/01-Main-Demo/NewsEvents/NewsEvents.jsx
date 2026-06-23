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
    title:
      '“Business Analytics and Data Visualization” for the students of KAHE from 01.07.2026 to 03.07.2026.',
    date: '03.07.2026',
  },
  {
    title:
      'JAM (Just A Minute), Debate, Best Manager, Leadership Challenge, Entrepreneurship Pitch on from 03.07.2026 onwards, during the 3pm to 4pm on Fridays for individual event.',
    date: '03.07.2026',
  },
  {
    title:
      'Yoga sessions for female faculty members from 29.06.2026 to 03.07.2026, sessions will be coordinated by Dr.S.Suthakar, Director, School of Physical Education and Sports, KAHE, Coimbatore – 21.',
    date: '03.07.2026',
  },
  {
    title:
      'IIC seminar on “Lean start up and MVP” on 23.06.2026 for the students of II B. Com IT, II B. Com BPS and II B. Com IAF.',
    date: '23.06.2026',
  },
  {
    title:
      'Awareness Exhibition on 23.06.2026 from 10.00 a.m. at Sekkizhar Auditorium.',
    date: '23.06.2026',
  },
  {
    title: '“Emoji Story Challenge in Writing” Competition on 23.06.2026.',
    date: '23.06.2026',
  },
  {
    title:
      'Tree Plantation Drive theme on #EkPedMaaKeNaam” Plantation 2026- 27 at Thongu Pala Thottam, Sulur from 15.06.2026 to 24.06.2026 along with 10 volunteers in connection with World Environment Day observed on 05.06.2026.',
    date: '24.06.2026',
  },
  {
    title:
      'Alumni Talk on “Modern IAM Technology: Securing Digital Identity” for III B.Sc. IT ‘C’ & ‘D’ Section on 22.06.2026 by our Alumni (2022 – 2025 passed out) Mr. R. Sivaganesh is working as a Security Analyst at EY GDS, Trivandrum.',
    date: '22.06.2026',
  },
  {
    title:
      'Yoga sessions for male faculty members from 22.06.2026 to 25.06.2026, sessions will be coordinated by Dr.S.Suthakar, Director, School of Physical Education and Sports, KAHE, Coimbatore – 21.',
    date: '22.06.2026',
  },
  {
    title:
      'Organize various Yoga Asana competitions on 19.06.2026 (Friday) and the International Day of Yoga Celebration and Prize Distribution on 21.06.2026 at our campus Sekkizhar Auditorium from 7.00 a.m. to 8.00 a.m, to invite around 1000 students to participate in the mega yoga event.',
    date: '21.06.2026',
  },
  {
    title:
      'Academic Leadership Development Programme on “Content to Connection – Reimagining Student Engagement in a High-Tech, High-Touch World” on 20.06.2026.',
    date: '20.06.2026',
  },
  {
    title:
      'One Day Workshop on “AI for Fundraising & Investor Pitch Preparation” for II B.Sc. CS (AI&DS) students on 19.06.2026.',
    date: '19.06.2026',
  },
  {
    title:
      'Career Counselling Program on “Career Horizons in Electrical Engineering” on 19.06.2026.',
    date: '19.06.2026',
  },
  {
    title:
      'Event on “Dragon Boat Festival” on 19.06.2026 in I-304, Faculty of Engineering block from 11 am to 1 pm for the Faculty of Engineering – Second year students (2025 Batch).',
    date: '19.06.2026',
  },
  {
    title:
      'Seminar on “Latest Innovations in Cloud Computing” for III B.Sc Information Technology Students on 18.06.2026.',
    date: '18.06.2026',
  },
  {
    title:
      'Career Counselling Program on “The Raise of AI Agents: Collaborating for Excellence in SSC, TNPSC, Banking, RRB” for the III Year B.Sc. Computer Science (AI&DS) students on 18.06.2026.',
    date: '18.06.2026',
  },
  {
    title:
      'One Day Seminar on “Latest Innovation in Generative AI and Data-Centric Learning for Real-World Applications” for II B.Sc CS (AI&DS) Students on 17.06.2026.',
    date: '17.06.2026',
  },
  {
    title:
      'Online training session on “A Data-Driven Approach to Business Growth” on 15.06.2026.',
    date: '15.06.2026',
  },
  {
    title:
      'Poetry Workshop on “எண்ணமும் கவிதை வண்ணமும்”, “எழுச்சி கொள்! இளங்கவியே !”',
    date: '',
  },
  {
    title:
      'Celebrate Aadi Velli Sangeetha Utsav-2026 in the Department of Music on 17.07.2026, 24.07.2026, 31.07.2026, 07.08.2026 and 14.08.2026.',
    date: '17.07.2026, 24.07.2026, 31.07.2026, 07.08.2026, 14.08.2026',
  },
  {
    title:
      'Guest Lecture on “Emotional Intelligence for Professional Excellence” on 06.07.2026.',
    date: '06.07.2026',
  },
  {
    title:
      'Session on “Accelerators/Incubation Opportunities” for Second Year B.Com PA students on 30.06.2026.',
    date: '30.06.2026',
  },
  {
    title:
      'Poster Presentation and Paper Presentation Competition for the male students of KAHE on 23.06.2026.',
    date: '23.06.2026',
  },
  {
    title:
      'Guest Lecture on “Drug Discoveries: Building Careers in the Era of AI and Genome Mining” on 22.06.2026.',
    date: '22.06.2026',
  },
  {
    title:
      'Guest Lecture on “Innovation in Software Deployment Through DevOps Automation” for the students of II B.E. Computer Science and Engineering on 22.06.2026.',
    date: '22.06.2026',
  },
  {
    title:
      'TNPSC Group Exams Training Programme – 9th Phase for UG Final Year students (Commerce Stream) from 18.06.2026 to 16.07.2026.',
    date: '18.06.2026 - 16.07.2026',
  },
  {
    title:
      'Seminar on “Transforming Ideas into Impact through Innovation, Entrepreneurship and Industry Readiness” for the II B.Com and II M.Com students on 18.06.2026.',
    date: '18.06.2026',
  },
  {
    title:
      'Guest Lecture on “Innovations in Mobile Application Development” for the III BCA students on 17.06.2026.',
    date: '17.06.2026',
  },
  {
    title:
      'Skill Training Programme on “SolidWorks Essentials: Unlocking 3D Design Potential” for the III Year B.E. Mechanical Engineering students from 16.06.2026 to 20.06.2026.',
    date: '16.06.2026 - 20.06.2026',
  },
  {
    title:
      'Two-day Workshop on “Creative Web Design and Modern Content Management” for the II B.Sc. Computer Science students from 16.06.2026 to 17.06.2026.',
    date: '16.06.2026 - 17.06.2026',
  },
  {
    title:
      'Five-days Faculty Development Programme on “Cyber Security (Open Source)” in association with ICT Academy from 15.06.2026 to 19.06.2026.',
    date: '15.06.2026 - 19.06.2026',
  },
  {
    title: 'தமிழ் மன்றத் தொடக்க விழா on “வாசிப்பை நேசிப்போம்” on 15.06.2026.',
    date: '15.06.2026',
  },
  {
    title:
      'One-day Hands-on Training on “Embedded Linux for Smart and Innovative Systems” for IV Year students on 13.06.2026.',
    date: '13.06.2026',
  },
  {
    title:
      'Faculty Capacity Building Programme on “Artificial Intelligence Tools” on 13.06.2026.',
    date: '13.06.2026',
  },
  {
    title:
      'Extension Activity on World Blood Donor Day with the theme “One Drop of Humanity. Give Blood. Save Lives” on 13.06.2026 (10.00 AM to 12.00 PM) at Karpagam Faculty of Medical Sciences and Research, Coimbatore.',
    date: '13.06.2026',
  },
  {
    title:
      'Alumni Talk on “Career Path for Cloud Engineer” on 12.06.2026 by our Alumni Ms. M. Anuruthi (2020–2023 Batch), Cloud Engineer, LTM, Coimbatore.',
    date: '12.06.2026',
  },
  {
    title:
      'Career Counselling Programme on “Career Roadmap to Government Jobs” on 11.06.2026.',
    date: '11.06.2026',
  },
  {
    title:
      'Career Counselling Programme on “Opportunities for Graduates Through TNEB: A Career Development Perspective” on 11.06.2026.',
    date: '11.06.2026',
  },
  {
    title:
      'Seminar on “Pathway to Success: UPSC, TNPSC & Banking Careers Program” for the students of II B.Sc. Computer Science on 11.06.2026.',
    date: '11.06.2026',
  },
  {
    title:
      'Alumni Series Programme for the students from 11.06.2026 to 16.06.2026 through online mode.',
    date: '11.06.2026 - 16.06.2026',
  },
  {
    title:
      'Two days seminar on “Next Generation Communication” under AICTE VAANI (Vibrant Advocacy for Advancement and Nurturing of Indian Language) Scheme on 20.08.2026 to 21.08.2026.',
    date: '20.08.2026 - 21.08.2026',
  },
  {
    title:
      'National Conference on “Menstrual Hygiene: Breaking Barriers, Building Awareness” on the occasion of Menstrual Hygiene Day on 10.07.2026.',
    date: '10.07.2026',
  },
  {
    title:
      'One Day National Symposium on “Drug Metabolism and Pharmacokinetics (DMPK) in Drug Discovery and Development” on 03.07.2026.',
    date: '03.07.2026',
  },
  {
    title:
      'Faculty Innovation Bootcamp on Digital Manufacturing and Industry-Oriented Product Design for faculty members from 15.06.2026 to 29.06.2026 at IDEA Lab, Faculty of Engineering.',
    date: '15.06.2026 - 29.06.2026',
  },
  {
    title:
      'TNPSC Group Exams training Programme for our UG Final Year students from 20.05.2026 to 10.06.2026.',
    date: '20.05.2026 - 10.06.2026',
  },
  {
    title:
      'One-day seminar on “Design Thinking to Advanced Applications: Exploring Courses, Software, and AI Tools” on 18.06.2026.',
    date: '18.06.2026',
  },
  {
    title:
      'Six Days Professional Skilling Programme on Rapid Prototyping, IoT and Product Development for the UG students from 08.06.2026 to 13.06.2026 at IDEA Lab, Faculty of Engineering.',
    date: '08.06.2026 - 13.06.2026',
  },
  {
    title:
      'Seminar on “Diverse Career Opportunities in Biotechnology: Academia, Industry & Innovation” on 10.06.2026.',
    date: '10.06.2026',
  },
  {
    title:
      'The Director of Extension Programme to participate in the preliminary meeting for 12th International Day of Yoga celebrations at Bharathiar Mandapam, Lok Bhavan, Chennai on 10.06.2026.',
    date: '10.06.2026',
  },
  {
    title:
      'Career counselling program on “Career Orientation on Higher Study opportunities and GATE for Food Technologists” for our 2nd year B.Tech., Food Technology students on 09.06.2026.',
    date: '09.06.2026',
  },
  {
    title:
      'One-day Seminar on “Emerging Trends in Operating Systems” on 09.06.2026.',
    date: '09.06.2026',
  },
  {
    title:
      'Our 05 NCC cadets to attend the Drill and Best Cadet Selection for Republic Day Camp (RDC)-2027 at PSG College of Arts and Science College, Coimbatore on 08.06.2026 and 09.06.2026.',
    date: '08.06.2026 - 09.06.2026',
  },
  {
    title:
      'Pathways to Success GPAT Examination for the B.Pharm Final Years and pre-final year students on 05.06.2026.',
    date: '05.06.2026',
  },
  {
    title:
      'Our cadet Nandhan to attend the CATC I Cum Pre-IGC Shooting at Kongu Arts and Science College, Erode, from 25.05.2026 to 03.06.2026.',
    date: '25.05.2026 - 03.06.2026',
  },
  {
    title:
      'Fit India Cycling Drive in connection with the observance of World Bicycle Day 2026 on 03.06.2026.',
    date: '03.06.2026',
  },
  {
    title:
      'English Language Training Classes for IELTS attendees for Ten Days from 18.05.2026 to 01.06.2026.',
    date: '18.05.2026 - 01.06.2026',
  },
  {
    title:
      'Online seminar on World No Tobacco Day on 31.05.2026 for NCC Cadets and NSS volunteers.',
    date: '31.05.2026',
  },
  {
    title:
      '02 cadets to participate in the TSC Selection Camp at Sri Seshaas International Public School from 22.05.2026 to 31.05.2026.',
    date: '22.05.2026 - 31.05.2026',
  },
  {
    title:
      'One-day Hands on Training on “Embedded Linux for Internet of Things Application” for BME students on 30.05.2026.',
    date: '30.05.2026',
  },
  {
    title:
      'Five-Day Short Term Training Program on “Group Theory and Real Analysis for CSIR NET & SLET Aspirants” from 25.05.2026 to 29.05.2026.',
    date: '25.05.2026 - 29.05.2026',
  },
  {
    title:
      '3 Girl cadets to attend the All India Girls Trekking Expedition at Ooty for the Second Trek from 16.05.2026 to 23.05.2026.',
    date: '16.05.2026 - 23.05.2026',
  },
  {
    title:
      'Summer Camp 2026 at Ravathur, Sulur Block, Coimbatore District from 05.05.2026 to 14.05.2026, 3.00 p.m to 6.00 p.m along with 50 rural government school children.',
    date: '05.05.2026 - 14.05.2026',
  },
  {
    title:
      'To celebrate the National Technology Day on 11.05.2026 for the students of Karpagam Academy of Higher Education.',
    date: '11.05.2026',
  },
  {
    title:
      'Two-days Faculty Development Programme on “Digital Skills for Effective Institutional Administration” on 11.05.2026 and 12.05.2026 for the support staff members.',
    date: '11.05.2026 - 12.05.2026',
  },
  {
    title:
      'Five-days Faculty Development Programme on “Design Thinking and Innovation” from 11.05.2026 to 15.05.2026 for the faculty members.',
    date: '11.05.2026 - 15.05.2026',
  },
  {
    title:
      'To organize a Bharatanatyam Workshop at KAHE in the month of May 2026.',
    date: '05.2026',
  },
  {
    title:
      'Carnatic Vocal Workshop at KAHE in online mode during the month of May 2026.',
    date: '05.2026',
  },
  {
    title:
      '46th Faculty Development Programme (FDP) in Pedagogy and Research Methods at the Indian Institute of Management Ahmedabad (IIM-A), scheduled from April 07 to May 21, 2026.',
    date: '07.04.2026 - 21.05.2026',
  },
  {
    title:
      'Expert talk on for the students Life Sciences on “When Society Meets Sequence: The New Era of Disease Understanding” on 09.04.2026',
    date: '09.04.2026',
  },
  {
    title:
      'Career guidance program on “Career Opportunities in Biopharmaceutical Production and Fermentation Technology” on 07.04.2026.',
    date: '07.04.2026',
  },
  {
    title:
      'Guest Lecture on Intellectual property rights (IPR) for B.Sc., & M.Sc., Biotechnology students on 06.04.2026.',
    date: '06.04.2026',
  },
  {
    title:
      'Alumni Talk on “Transforming Civil Engineering Challenges into Digital Solutions” for II and III-year B.E. Civil Engineering students on 06.04.2026 in Online mode by our Alumni student Ms. D. Madhu Mithra, M.E. Structural Engineering (2023 – 2025 batch)',
    date: '06.04.2026',
  },
  {
    title:
      'Program on “From Classroom to Career: GATE Your Way Forward” for the students of the Department of Artificial Intelligence and Data Science on 06.04.2026.',
    date: '06.04.2026',
  },
  {
    title:
      'Career counselling Programme on “Pathway to Success: Career Empowerment Program” on 30.03.2026.',
    date: '30.03.2026',
  },
  {
    title:
      'Extension Activity on “Awareness about the importance of testing of drinking water for its quality” at Malumichampatti on 28.03.2026.',
    date: '28.03.2026',
  },
  {
    title:
      'One-day workshop on “Design Thinking for Developing AI-Enabled Applications” on 27.03.2026.',
    date: '27.03.2026',
  },
  {
    title: 'Slogan Writing Competition on “Rise for Equality” on 27.03.2026.',
    date: '27.03.2026',
  },
  {
    title:
      'Seminar on “The Art of AI Exploring Generative Models” for the students of II B.E Computer Science and Engineering on 25.03.2026.',
    date: '25.03.2026',
  },
  {
    title: 'Workshop on “Glam and Drapes” on 24.03.2026 and 25.03.2026.',
    date: '24.03.2026 - 25.03.2026',
  },
  {
    title:
      'Career Guidance Program on “Career Opportunities in Abroad” in Collaboration with SPM Study Abroad, Madurai on 25.03.2026.',
    date: '25.03.2026',
  },
  {
    title:
      'Session on “Accelerators and Incubation Opportunities for Startups” on 24.03.2026.',
    date: '24.03.2026',
  },
  {
    title:
      'IIC event on “Phage Therapy in Food Safety: An Innovative Strategy to Control Foodborne Bacteria” on 23.03.2026',
    date: '23.03.2026',
  },
  {
    title:
      'Panel Discussion on “Regional startup Ecosystem on 23.03.2026 for I B. Com CA students.',
    date: '23.03.2026',
  },
  {
    title:
      'Guest Lecture on “24BEME442/Thermal Engineering -Industrial Boiler Manufacturing Process and Advancements” on 23.03.2026.',
    date: '23.03.2026',
  },
  {
    title:
      'Workshop on “Full Stack Web Application Development” for the students of II B.E Computer Science and Engineering on 23.03.2026.',
    date: '23.03.2026',
  },
  {
    title:
      'Skill Development Program on “Basic Electrical Wiring” at Government ITI Coimbatore from 16.03.2026 to 21.03.2026.',
    date: '16.03.2026 - 21.03.2026',
  },
  {
    title: 'Seminar on “Kinetics of Biomechanics” on 20.03.2026.',
    date: '20.03.2026',
  },
  {
    title:
      'Guest Lecture on “Design Thinking for AI-Driven Compiler Optimization Using Reinforcement Learning” for the students III B.E. Computer Science and Engineering students on 20.03.2026.',
    date: '20.03.2026',
  },
  {
    title:
      'Extension Programme on Digital Literacy for Rural Communities at Malumichampatti Village on 20.03.2026 along with 50 students and 2 faculty members.',
    date: '20.03.2026',
  },
  {
    title:
      '“One Day Orientation Training Programme for Government Examinations” in collaboration with Shankar IAS Academy, Coimbatore on 18.03.2026 for our PG students.',
    date: '18.03.2026',
  },
  {
    title:
      'Mr.T.Balamurugesan, Assistant Professor to attend the two-day ACRL Training Programme on “Advanced Concrete Practices” on 17.04.2026 to 18.04.2026 at PSG College of Technology, Coimbatore.',
    date: '17.04.2026 - 18.04.2026',
  },
  {
    title:
      'Guest Lecture on “Digital Twin Integration with BIM” on 18.03.2026.',
    date: '18.03.2026',
  },
  {
    title:
      'Seminar on “3D Graphics and Rendering Technology: Hands-on Approach” for the students of B.E Computer Science and Engineering on 18.03.2026.',
    date: '18.03.2026',
  },
  {
    title:
      'Seminar on “Neuroprosthetic Rehabilitation” for the students of Biomedical Engineering on 18.03.2026.',
    date: '18.03.2026',
  },
  {
    title:
      'Skill Development Program on “Design of PCR Assays for Molecular Biology and Diagnostic Applications” from 17.03.2026 to 18.03.2026 for third year B.Tech Biotechnology students.',
    date: '17.03.2026 - 18.03.2026',
  },
  {
    title:
      'International Level Conference on “செவ்வியல் இலக்கியங்களில் தமிழரின் கலை, பண்பாட்டுப் பதிவுகள்” on 18.03.2026.',
    date: '18.03.2026',
  },
  {
    title: 'Coding Contest using Google AI Studio on 17.03.2026.',
    date: '17.03.2026',
  },
  {
    title:
      'P.Nagaveni, Assistant Professor to attend the Swayam Plus 2–Year Celebration Event and MOU Exchange at IIT Madras on 17.03.2026.',
    date: '17.03.2026',
  },
  {
    title:
      'Guest Lecture on “Innovative Design Strategies for Cancer Diagnostics and Therapeutics” on 16.03.2026.',
    date: '16.03.2026',
  },
  {
    title:
      'Career Counselling Program on “Career Advancements in Food Technology” on 16.03.2026.',
    date: '16.03.2026',
  },
  {
    title:
      'One Day Workshop on “Design Thinking Boot Camp for Biomedical Engineers” on 16.03.2026.',
    date: '16.03.2026',
  },
  {
    title:
      'Extension activity on “Electrical Safety and E-Waste Eradication” at Perur, Kinathukadavu and Thenserimalai on 14.03.2026.',
    date: '14.03.2026',
  },
  {
    title:
      'National level Conference on “National conference on Advanced Technologies and Sustainable Materials in Electronics, Signal Processing and Circuit Design” on 13.03.2026.',
    date: '13.03.2026',
  },
  {
    title:
      'Alumni Talk on “Role of PLC in Modern Core Engineering Industries” on 13.03.2026 from 10.00 AM to 12.00 PM by our Alumni Mr.Ramvikesh V, (BE Electrical and Electronics Engineering – 2024) Electrical Engineer in Ausweg info Controls Pvt., Ltd., Coimbatore.',
    date: '13.03.2026',
  },
  {
    title:
      'Three-days workshop on “Grow Green, Live Clean – Practical Paths to Sustainable Farming” from 13.03.2026 to 16.03.2026 (excluding Sunday).',
    date: '13.03.2026 - 16.03.2026',
  },
  {
    title:
      'Our volleyball players to participate in the Padmashri Dr.B. Sivanthi adityan All India Inter University Championship – 2026 at Mayor Radhakrishnan Stadium, Chennai from 06.03.2026 to 13.03.2026.',
    date: '06.03.2026 - 13.03.2026',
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
