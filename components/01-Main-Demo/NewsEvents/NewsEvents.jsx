"use client";
import { useState, useEffect, useRef } from "react";
import styles from "./NewsEvents.module.css";
import NewsCard from "./NewsCard";
import Link from "next/link";

// News Data
const newsData = [
  { date: { month: "MAR", day: "3" }, image: "/images/Kahe/home/news1.jpg", title: "Karpagam Academy of Higher Education is conferred with Deemed to be University status under Section 3 of UGC Act, 1956 in 2008." },
  { date: { month: "MAR", day: "2" }, image: "/images/Kahe/home/news2.jpg", title: "Member of Association of Indian Universities." },
  { date: { month: "APRIL", day: "6" }, image: "/images/Kahe/home/news3.jpg", title: "Accredited with A+ Grade by NAAC in the Second cycle." },
  { date: { month: "DEC", day: "4" }, image: "/images/Kahe/home/news4.jpg", title: "India Rankings 2025: University (Rank-band: 101-150), by the NIRF, Ministry of Education, Government of India." },
  { date: { month: "APRIL", day: "29" }, image: "/images/Kahe/home/news1.jpg", title: "NIRF for Innovation Ranking, our institution is ranked as Four-star rank by the Ministry of Education, Government of India." },
  { date: { month: "DEC", day: "6" }, image: "/images/Kahe/home/news2.jpg", title: "ISO 9001 - 2015 Certified (Quality Management System)." },
  { date: { month: "MAY", day: "6" }, image: "/images/Kahe/home/news3.jpg", title: "ISO 14001 - 2015 Certified (Environment Management System)." },
  { date: { month: "DEC", day: "8" }, image: "/images/Kahe/home/news4.jpg", title: "Arts, Science, Commerce and Performing Arts programmes approved by UGC." },
  { date: { month: "DEC", day: "9" }, image: "/images/Kahe/home/news1.jpg", title: "Architecture programmes approved by Council of Architecture." },
  { date: { month: "MAY", day: "10" }, image: "/images/Kahe/home/news2.jpg", title: "Pharmacy Programmes approved by Pharmacy Council of India." },
  { date: { month: "DEC", day: "11" }, image: "/images/Kahe/home/news3.jpg", title: "Engineering, Design, Planning, BCA, BBA, MCA & MBA programmes approved by AICTE." },
  { date: { month: "JUNE", day: "12" }, image: "/images/Kahe/home/news4.jpg", title: "DSIR recognized Research Institution (SIRO)." },
  { date: { month: "AUG", day: "13" }, image: "/images/Kahe/home/news1.jpg", title: "MHRD approved Institution Innovation Council (IIC)." },
  { date: { month: "JULY", day: "14" }, image: "/images/Kahe/home/news2.jpg", title: "CPCSEA – Government of India approved Animal House." },
  { date: { month: "SEP", day: "15" }, image: "/images/Kahe/home/news3.jpg", title: "Drug Testing Laboratory approved by the Drug Controller of Tamil Nadu." },
  { date: { month: "OCT", day: "16" }, image: "/images/Kahe/home/news4.jpg", title: "DST-FIST status awarded to the Departments of Biotechnology & Electrical Sciences." },
  { date: { month: "DEC", day: "17" }, image: "/images/Kahe/home/news1.jpg", title: "NSS approved by Ministry of Youth Affairs, Government of India." },
  { date: { month: "DEC", day: "18" }, image: "/images/Kahe/home/news2.jpg", title: "NCC approved by Ministry of Defence, Government of India." },
];

// Events Data
const eventsData = [
  { title: "National level Conference on National conference on Advanced Technologies and Sustainable Materials in Electronics, Signal Processing and Circuit Design", date: "13.03.2026" },
  { title: "One-day National level Conference on Integrating Life Sciences and Engineering: Innovations in Biotechnology for Sustainable Development (ILE 2026)", date: "05.03.2026" },
  { title: "National level Hackathon and Pharma Anveshan -2026 (Pharma Expo) at Faculty of Pharmacy, Karpagam Academy of Higher Education", date: "06.03.2026" },
  { title: "2nd National Level Conference on Innovations in Cyber Security and Information Engineering (ICSIE’26) (Hybrid Mode)", date: "06.03.2026" },
  { title: "One-day National Level Technical Fest- 2026", date: "13.02.2026" },
  { title: "Career counselling session on Higher Studies vs Industry Pathways for Electronics and Communication Engineering Graduates in South Korea for II-year students", date: "07.02.2026" },
  { title: "One day National Level Technical Fest (MEDICNIK-2026) cum Biomedical project Expo for both Internal and External participants", date: "06.02.2026" },
  { title: "Skill Development Program on Sericulture with 10 hours contact period including 5 hours theory and 5 hours practical at Sarvodaya Sangam, Vadavalli along with one faculty Member and 62 Students", date: "05.02.2026 to 06.02.2026" },
  { title: "Commerce Exhibition, in which commerce based financial products will be displayed by the students", date: "04.02.2026" },
  { title: "Inter-Collegiate Meet MENALTICS 2026 for management students", date: "31.01.2026" },
  { title: "One-day Workshop on Java Full Stack Power-Up: From Servlets to Microservices", date: "31.01.2026" },
  { title: "Workshop on Autonomous Network Algorithms to reduce energy footprint for a Sustainable Green Networking for II Year Cyber Security students", date: "29.01.2026 to 30.01.2026" },
  { title: "One-day National Conference on Role of Technology in Environmental Sustainability (RTES’26) through Hybrid mode", date: "30.01.2026" },
  { title: "Three days Hands on Training Program on Embedded Automation using Arduino for 66 students from II-Electronics and Communication Engineering", date: "28.01.2026 to 30.01.2026" },
  { title: "Career Counselling Program on AI powered Mobile Apps and AI agents for career growth", date: "30.01.2026" },
  { title: "Workshop on Python with AI for the students of II B.E Computer Science", date: "29.01.2026 to 30.01.2026" },
  { title: "Two-days Faculty Development Programme on Impact of AI Tools in Teaching Methodologies", date: "29.01.2026 to 30.01.2026" },
  { title: "11th National Conference on Recent Trends and Advances in the Field of Information Technology (NCIT 2026)", date: "29.01.2026" },
  { title: "Hands-on-Training Program on PCB Layout and Designing for the Physics students", date: "29.01.2026" },
  { title: "Seminar on Transforming Challenges in to Opportunities: A Growth Journey for Engineers", date: "28.01.2026" },
  { title: "Guest Lecture on Responsible AI; Building Fair and Transparent Machine Learning Models for the students III B.E. Computer Science and Engineering students", date: "28.01.2026" },
  { title: "Three-Day Program on Emerging Challenges in Data Science and Analytics: From Data to Decisions", date: "28.01.2026 to 30.01.2026" },
  { title: "State level Technical Symposium STRINGZ 2026", date: "27.02.2026" },
  { title: "Alumni Meet", date: "26.01.2026" },
  { title: "CSIR-NET Coaching classes for M.SC Biotechnology and Microbiology students for 21 days", date: "21.01.2026 to 26.02.2026" },
  { title: "Sports players to participate in the KICS-26 Kumaraguru Inter College Sports Volleyball and Kabaddi Tournament at Coimbatore", date: "23.01.2026 to 26.01.2026" },
  { title: "Road Safety Awareness Programme at KAHE", date: "23.01.2026" },
  { title: "Higher Education is Our Mission programme for Government Higher Secondary School students under the Naan Mudhalvan Scheme along with two faculty members at Othakkalmandapam", date: "23.01.2026" },
  { title: "Seminar on Exploration of Entrepreneurship in Chemical Sciences for M.SC., Chemistry students", date: "23.01.2026" },
  { title: "One-day Guest Lecture on Advanced Biotechnological Techniques in Clinical Applications as MOU activity for B.Sc & M.SC students", date: "23.01.2026" },
  { title: "An extension activity on Awareness Program on plant Conservation and Tree Plantation at Valukkuparai, Coimbatore along with 4 Faculty Members and 24 Students", date: "23.01.2026" },
  { title: "National Girl Child Day Celebration for the girl students from Faculty of Arts Science Commerce and Management, Faculty of Engineering and Faculty of Architecture", date: "23.01.2026" },
  { title: "Career counselling session on IELTS and Overseas Education Opportunities for ECE Students", date: "23.01.2026" },
  { title: "National Conference on Technological Advancements for Future Foods (NCTAFF’26) tentatively", date: "23.01.2026" },
  { title: "Workshop on Future Trends: AI, IoT & Embedded Systems Integration for II Year students of Electronics and Communication Engineering Department", date: "22.01.2026" },
  { title: "Seminar on Research Methodology in Chemistry for M.SC., Chemistry students", date: "22.01.2026" },
  { title: "One-day Orientation classes on IELTS International English Language Testing System", date: "22.01.2026" },
  { title: "Distinguished Lecture Series on Next-Generation Intelligent IoT Systems for Smart Applications for Electronics and Communication Engineering faculty", date: "22.01.2026" },
  { title: "One-day Orientation Program on Opportunities in Biotechnology as skill development program to our B.Sc., and M.Sc., Biotechnology students", date: "22.01.2026" },
  { title: "Kabaddi men team players to participate in the South India level Kabaddi Tournament at Kerala", date: "19.01.2026 to 22.01.2026" },
  { title: "Dr.V.Johnpaul, Assistant Professor, Department of Civil Engineering to attend the Three-day Advanced Course on Recent Advances in Concrete Technology & Durability of Concrete Structures at Chennai", date: "21.01.2026 to 23.01.2026" },
  { title: "36 Hours National Level Hacksprint2.0", date: "21.01.2026 to 22.01.2026" },
  { title: "Celebrate Thiruvalluvar Day on வள்ளுவமே வழித்துணை", date: "21.01.2026" },
  { title: "Seminar on The Role of Government Initiatives in Supporting Startups (Startup India & Beyond) for III BBA students (Half Day-FN)", date: "21.01.2026" },
  { title: "One-day seminar on Digital Product Development Using SOLIDWORKS: Assembly and Simulation", date: "21.01.2026" },
  { title: "Workshop on Meta-Analysis and Systematic Review Writing for IV & V Pharm.D, I M.Pharm Students and 15 Staff members", date: "21.01.2026" },
  { title: "Half yearly Newsletter Releasing Ceremony on Management Chronicle", date: "19.01.2026" },
  { title: "Awareness program on LEGAL AND SOCIAL STATUS OF WOMEN IN INDIA for the female staff and students", date: "19.01.2026" },
  { title: "GPAT Coaching classes for the B.Pharm Final Years and pre final year students for 21 days", date: "19.01.2026 to 17.02.2026" },
  { title: "Our volleyball players to participate in the Pon Volley-26 Seethaiammal Memorial Volleyball Tournament at Theni", date: "13.01.2026 to 17.01.2026" },
  { title: "National Energy Audit Competition at VIT, Vellore along with faculty mentor and 5 Students", date: "09.01.2026 to 10.01.2026" },
  { title: "National Youth Day Awareness Campaign at Madukkarai Village in commemoration of the birth anniversary of Swami Vivekananda", date: "08.01.2026 and 12.01.2026" },
  { title: "Five-Days workshop on Translational Research in Medical Textiles for Healthcare Management", date: "05.01.2026 to 09.01.2026" },
  { title: "Essay Writing and Poster Presentation Competition on Intellectual Property Rights (IPR) & Technology Transfer for BBA and MBA students", date: "07.01.2026 to 09.01.2026" },
  { title: "Skill training program on AI For Data Analysis and Automation for II-year B.E. Computer Science and Engineering students of KAHE", date: "06.01.2026 to 08.01.2026" },
  { title: "Skill development training program on Fundamentals of Computer-Aided Engineering Using ANSYS for III-year B.E. Mechanical Engineering students of KAHE", date: "06.01.2026 to 09.01.2026" },
  { title: "Half-day seminar on Career Opportunities in Medical Coding: Scope, Skills, and Future Prospects", date: "08.01.2026" },
  { title: "Guest lecture on Industrial exposure to the students and to enhance their skills and career prospects for Engineering students", date: "08.01.2026" },
  { title: "Career counselling on Career Opportunities in Government Sectors", date: "08.01.2026" },
  { title: "Skill Development Program on Building a Chatbot Using Generative AI for undergraduate students", date: "08.01.2026" },
  { title: "Workshop on Hands-On UI/UX Design: From User Needs to Interactive Interfaces", date: "07.01.2026" },
  { title: "Skill Training Program on Beyond Degrees: Building a Future-Ready Minds for II B.Sc., Computer Science stream students at Bharathi Hall", date: "07.01.2026" },
  { title: "Vedic Mathematics Through the Centre for Indian Knowledge Systems", date: "06.01.2026" },
  { title: "Two-day Workshop on Getting Started with Java: A Hands-On Workshop", date: "05.01.2026 to 06.01.2026" },
  { title: "One Week Faculty Development Programme on Advanced Composite Manufacturing and Characterization Technologies", date: "05.01.2026 to 10.01.2026" },
  { title: "Four Days Skill Training Programme on Fundamentals of Robotics System Design", date: "05.01.2026 to 08.01.2026" },
  { title: "Practical sessions at Madukkarai Hill, near the CRPF area along with 50 senior cadets", date: "08.01.2026" },
  { title: "Three days Skill Training Program on Digital Forensics and Cyber Investigation", date: "05.01.2026 to 07.01.2026" },
  { title: "Hands-on-Training Programme on Internet of Things Sensor to Cloud Connect", date: "07.01.2026" },
  { title: "Two-day Workshop on Artificial Intelligence and Machine Learning for Modern Microbiology", date: "05.01.2026 to 06.01.2026" },
  { title: "One-day Workshop on Trend Analysis for Entrepreneurs: Using SPSS for Decision-Making for I-year MBA students", date: "05.01.2026" },
  { title: "Alumni Interaction on Latest advancements in telecommunications technology and the role of software in network services for ECE students by Ms. Sulfiya Parveen Bathrutheen, Network Software Specialist, Telstra, Perth, Australia", date: "05.01.2026" }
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
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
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
          <button onClick={prev} className={styles.arrow}>‹</button>
          <div className={styles.cardsContainer}>
            {visibleNews.map((item, idx) => (
              <NewsCard key={idx} data={item} />
            ))}
          </div>
          <button onClick={next} className={styles.arrow}>›</button>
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
       <Link href={"/kahe/news-events-archives"}><button className={styles.knowMore}>News & Events Archives</button></Link> 
      </div>

      
    </section>
  );
}
