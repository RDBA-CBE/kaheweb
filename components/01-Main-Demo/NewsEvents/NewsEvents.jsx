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
    "title": "One-day National Entrepreneurship Day Celebration on the theme” Dom’s One-Hour Flash Sale” on 04.11.2026 at Pathway opposite to Sekkizhar Auditorium – KAHE.",
    "date": "04.11.2026"
  },
  {
    "title": "6 hours Hands on workshop on “Pitching Bio-Tech and Pharma Startups” on 30.10.2026, under Level 2 Activities of Quarter 1 for the II & III B.Sc. Biotechnology, I M.Sc. students, Department of Biotechnology, FASCM, KAHE",
    "date": "30.10.2026"
  },
  {
    "title": "Two-day programme, categorized under Level 3 activities of Quarter 1, on the topic “Prototype Development programme on Full Stack Cloud Product MVP” for the II B.Sc. and III B.Sc. Computer Science students of KAHE from 28.10.2026 to 29.10.2026.",
    "date": "28.10.2026"
  },
  {
    "title": "Workshop on “Artificial Intelligence in Healthcare Significance, Scope and Career Opportunities” on 31.10.2026 for the I M.Pharm (32), IV to VI Pharm.D (86) students",
    "date": "31.10.2026"
  },
  {
    "title": "Seminar on “IPR in the Modern Era: Securing Creativity, Innovation and Competitive Adavantages” for Second year B.Com PA Students on 29.10.2026.",
    "date": "29.10.2026"
  },
  {
    "title": "Two- Days Skill Development Programme on “Building Smart Applications Using Generative AI and Machine Learning” for the III B.Sc Information Technology students from 26.10.2026 to 27.10.2026.",
    "date": "26.10.2026"
  },
  {
    "title": "Pre – Incubation and Incubation Management Workshop on “Practical Training on Pre-Clinical Assay Validation for New Formulation” (Q1-Level 2) on 31.10.2026 for I & II M. Pharm (49) Students",
    "date": "31.10.2026"
  },
  {
    "title": "Awareness Talk on “IP Strategy in Enterprise Digital Transformations” on 30.10.2026 for the students of First year B.Tech. Computer Science and Business Systems. The programme is proposed as a Q1-Level 1 (4 hrs) activity under the IIC theme “IPR & Technology Transfer”.",
    "date": "30.10.2026"
  },
  {
    "title": "Applied innovation programme of 6 hours duration, categorized under level 2 activities of Quarter 1, on the topic “Rapid Point of Care Diagnostic Kits” for the III B.Sc. and I M.Sc. Microbiology students on 26.10.2026.",
    "date": "26.10.2026"
  },
  {
    "title": "Two-Day Hands-on-Training Programme on “3D Printing and Product Development” for the students of S.B.O.A. Matriculation Higher Secondary School under the AICTE-ATAL Mentoring Initiative at the AICTE IDEA Lab, Faculty of Engineering on 03.11.2026 and 04.11.2026 along with 25 students and 3 Teachers to Participate in this Programme.",
    "date": "03.11.2026"
  },
  {
    "title": "One-Day, Level 2 Seminar on “Practical Training on Business Idea Validation and Proof-of-Concept for Digital Innovations” under Quarter 1 for the III B.Sc IT Students of Karpagam Academy of Higher Education on 23.10.2026",
    "date": "23.10.2026"
  },
  {
    "title": " International Conference on “AI-Driven Sustainable Energy, Electric Mobility and Smart Grids (ICASEMSG 2027)” on 06.01.2027 through hybrid mode (offline and online).",
    "date": "06.01.2027"
  },
  {
    "title": "Distinguished Lecture Series on “AI-Powered Testing for Redefining Quality Engineering” for the faculty members of the Computer Science and Engineering Department on 24.10.2026.",
    "date": "24.10.2026"
  },
  {
    "title": " Two-day, Level 3 Self-Driven Activity under Quarter 1 on “Prototype Development Programme on Platform Economy Venture Pitching” on 28.10.2026 and 29.10.2026 at Karpagam Academy of Higher Education.",
    "date": "28.10.2026"
  },
  {
    "title": "Online Faculty Development Programme on “AI-DRIVEN DIGITAL TWINS AND IoT FOR NEXT-GENERATION SMART SYSTEMS” For the faculty members of Computer Science and Engineering from 26.10.2026 to 30.10.2026.",
    "date": "26.10.2026"
  },
  {
    "title": "Alumni Talk on “Career Opportunities in the Finance Sector” on 24.10.2026 by our Alumni (2009 – 2011 batch)   Mr. Srivinayak K G, Manager, Yamaha Motor India.",
    "date": "24.10.2026"
  },
  {
    "title": "Skill Development Programme on “Brand TrekX 2026-Feel the Brand, Make a Stand” for the I MBA students on 28.10.2026",
    "date": "28.10.2026"
  },
  {
    "title": "Workshop on InsurTech Application Development of 12 hours duration, categorized under Level 3 activities of Quarter 1 on “Prototype Development Programme on InsurTech Application Developement” for the II B.Com CA students of Karpagam Academy of Higher Education from 28.10.2026 to 30.10.2026.",
    "date": "28.10.2026"
  },
  {
    "title": "Workshop on “Awareness Talk on Strategic IP Asset Management for Corporate Growth” for the I BBA Students on 15.10.2026",
    "date": "15.10.2026"
  },
  {
    "title": "“TNPSC Group IV Exams Training Programme 10th Phase” for our students scheduled from 22.10.2026 to 20.11.2026 (21 Days).",
    "date": "22.10.2026"
  },
  {
    "title": "Two-Day, Level 3 Programme on “Applied Innovation Programme of High-Performance Distributed System Prototype” under Quarter 1 for the III B. Sc and I M. Sc Computer Science students of Karpagam Academy of Higher Education from 15.10.2026 to 16.10.2026.",
    "date": "15.10.2026"
  },
  {
    "title": "One-Day, Level 2 Workshop on “Turning Business and Technology Problems into Startup Ideas” under Quarter 1 for the III B.Sc IT students of Karpagam Academy of Higher Education  on 15.10.2026.",
    "date": "15.10.2026"
  },
  {
    "title": "Map Reading Practical Class at Madukkarai Hill, near the CRPF area on 10.10.2026 and 31.10.2026 from 8.30 AM to 2.30 PM for 102 cadets in our Institution.",
    "date": "10.10.2026"
  },
  {
    "title": "Seminar on “Smart Investing and Financial Planning for a Secure Future” for III-BBA students on 09.10.2026.",
    "date": "09.10.2026"
  },
  {
    "title": "04 NCC cadets to attend the Inter Group Competition for RDC 2027 to be held at NCC Training Academy at Idayapatti, Madurai from 08.10.2026 to 17.10.2026.",
    "date": "08.10.2026"
  },
  {
    "title": "Guest Lecture on “Evaluation and Adulteration of Crude Drugs” on 07.10.2026 for I B.Pharm (103) & II Pharm.D (28) Students at Faculty of Pharmacy, Karpagam Academy of Higher Education.",
    "date": "07.10.2026"
  },
  {
    "title": "Six days Faculty Development Programme on “Emerging Technologies and Digital Fabrication for Smart Product Development” for Up to 20 Faculty Members from 07.10.2026 to 13.10.2026 at AICTE IDEA Lab, Faculty of Engineering.",
    "date": "07.10.2026"
  },
  {
    "title": "Guest Lecture on “From Laboratory Research to Life Saving Medicines: Opportunities for Young Pharmacologists” on 06.10.2026 for II B.Pharm (96) Students at Faculty of Pharmacy Karpagam Academy of Higher Education.",
    "date": "06.10.2026"
  },
  {
    "title": "15-Days Hands-on Internship on Innovation, Emerging Technologies and Rapid Prototyping for B.E / B.Tech, Diploma and Science students using the facilities of the AICTE IDEA Lab from 22.10.2026 to 06.11.2026",
    "date": "22.10.2026"
  },
  {
    "title": "Guest Lecture on “Pharmacy Pathways: From Education to Careers, Research and Entrepreneurship” on 05.10.2026 for I B.Pharm (103) Students at Faculty of Pharmacy.",
    "date": "05.10.2026"
  },
  {
    "title": "Online Programme on “AI Upskilling Programme on Google NotebookLM” for Teaching, Learning and Research for faculty members of Department of Computer Science, Computer Applications, Information Technology, Cyber Security and Cognitive Systems and Artificial Intelligence & Data Science in association with Be10x from 09.10.2026 to 10.10.2026",
    "date": "09.10.2026"
  },
  {
    "title": "Three days Skill Training Programme on “Grand Challenge on Secure & Privacy-Preserving Web Platforms” for the students of III BCA Students from 13.10.2026 to 15.10.2026",
    "date": "13.10.2026"
  },
  {
    "title": "Workshop on “Mycorrhizal Formulation for Sustainable Crop Production and Inauguration of Department Association Technostrand 2026” on 10.10.2026.",
    "date": "10.10.2026"
  },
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
  }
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
