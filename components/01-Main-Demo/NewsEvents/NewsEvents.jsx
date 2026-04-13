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
        <Link href={'/news-events-archives'}>
          <button className={styles.knowMore}>News & Events Archives</button>
        </Link>
      </div>
    </section>
  );
}
