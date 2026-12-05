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
      title:
        'National level Conference on “National conference on Advanced Technologies and Sustainable Materials in Electronics, Signal Processing and Circuit Design”',
      date: '13.03.2026',
    },
    {
      title:
        'One day Career Counselling Guidance Program on “Design Your Future and Discover High Demand Careers” for the students of final Year B.E. Computer Science and Engineering',
      date: '09.03.2026',
    },
    {
      title:
        'One-day National level Conference on “Integrating Life Sciences and Engineering: Innovations in Biotechnology for Sustainable Development (ILE 2026)”',
      date: '05.03.2026',
    },
    {
      title:
        'National level Hackathon and Pharma Anveshan -2026 (Pharma Expo) at Faculty of Pharmacy, Karpagam Academy of Higher Education',
      date: '06.03.2026',
    },
    {
      title: 'Bank Expo',
      date: '05.03.2026',
    },
    {
      title:
        '2nd National Level Conference on “Innovations in Cyber Security and Information Engineering (ICSIE’26)” (Hybrid Mode)',
      date: '06.03.2026',
    },
    {
      title:
        'One day National Conference on “Reimagining Economic Growth: Innovation and Inclusion for achieving SDGs”',
      date: '04.03.2026',
    },
    {
      title: 'Hackathon on AI and Cyber Security',
      date: '04.03.2026',
    },
    {
      title: 'Advision 2K26 Intra Department Meet',
      date: '03.03.2026',
    },
    {
      title:
        'Seminar on “From Equations to Innovations: Mathematics in Engineering Design”',
      date: '02.03.2026',
    },
    {
      title: 'Speech competition on “Voices of Equality to Face the World”',
      date: '02.03.2026',
    },
    {
      title:
        'Endowment lecture on “Science-Driven Innovation: Pathways to Entrepreneurship” for the academic year 2025-2026',
      date: '28.02.2026',
    },
    {
      title:
        'Three days Poster Presentation Competition – Pitch your ideas and Innovations in Cyber Security for Second and Third-year Engineering students',
      date: '26.02.2026 - 28.02.2026',
    },
    {
      title:
        'Orientation Programme on “TNPSC, Banking, SSC, RRB” for UG students',
      date: '27.02.2026',
    },
    {
      title:
        'Hands-on Training Programme on “3D Printing and Galvo Laser Engraving” at IDEA Lab, Faculty of Engineering for UG students',
      date: '25.02.2026 - 27.02.2026',
    },
    {
      title:
        'Two-days Skill Training Programme on “Medical Coding” for Biomedical Engineering students',
      date: '26.02.2026 - 27.02.2026',
    },
    {
      title:
        'Pre-Conference Workshop on “Guidelines and Best Practices for writing a Research Paper”',
      date: '27.02.2026',
    },
    {
      title:
        'Faculty Development Programme on “Application of AI Tools for Teaching, Research and Academic Productivity across various Disciplines”',
      date: '27.02.2026',
    },
    {
      title: 'Two Days AI – Powered Solution Expo-2K26',
      date: '26.02.2026 - 27.02.2026',
    },
    {
      title:
        'Guest Lecture on “Banking Career Opportunities” for I MBA students',
      date: '26.02.2026',
    },
    {
      title:
        'CSIR-NET Coaching Classes for M.Sc Biotechnology and Microbiology students',
      date: '21.01.2026 - 26.02.2026',
    },
    {
      title:
        'Skill Training Program on “Industrial Automation Using PLC” for II EEE students',
      date: '23.02.2026 - 26.02.2026',
    },
    {
      title:
        'Two-day Skill Development Program on “Power Up with Calculator Pro Skills” for B.E./B.Tech students',
      date: '25.02.2026 - 26.02.2026',
    },
    {
      title:
        'Career Counselling Program on “Awareness of IELTS and International Internship Program” for Cyber Security students',
      date: '26.02.2026',
    },
    {
      title:
        'Two days Skill Training Program on “Next-Gen Business Decision Making Using Python & AI” for I MBA students',
      date: '24.02.2026 - 25.02.2026',
    },
    {
      title: 'International Mother Languages Day Celebration',
      date: '25.02.2026',
    },
    {
      title:
        'Alumni Talk on “Role of a Material Planner Engineer in Modern Manufacturing Industries”',
      date: '25.02.2026',
    },
    {
      title: 'Union Budget 2026 Discussion Forum for BBA and MBA students',
      date: '25.02.2026',
    },
    {
      title: 'Product Launch Program by I MBA students',
      date: '25.02.2026',
    },
    {
      title:
        'Young Learner’s English Skill Development Programme at Government Higher Secondary School, Othakkalmandapam',
      date: '25.02.2026 - 26.02.2026',
    },
    {
      title:
        'Demo Day on “The Ethics of AI & Data Privacy” for Engineering students',
      date: '23.02.2026 - 25.02.2026',
    },
    {
      title:
        'Online Alumni Talk on “From Feed to Fit: Leveraging Social Media for Talent Acquisition”',
      date: '25.02.2026',
    },
    {
      title:
        'Skill Training Program on “Edge to Cloud Data Transfer using ESP32/Arduino with Firebase Server for Robotic Application” for II-year ECE students',
      date: '24.02.2026 - 26.02.2026',
    },
    {
      title:
        'One-day Hands-on Workshop on “Intensive Care Mechanical Ventilation Systems” for BME students',
      date: '24.02.2026',
    },
  ],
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
        <Link href={'/kahe/news-events-archives'}>
          <button className={styles.knowMore}>News & Events Archives</button>
        </Link>
      </div>
    </section>
  );
}
