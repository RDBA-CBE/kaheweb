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
