import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, useReducedMotion, MotionConfig, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, CalendarDays, CheckCircle2, ChevronDown, Cloud, Code2, Cpu, Download, ImagePlus, Mail, MapPin, Maximize, Menu, MessageSquarePlus, Mic, Minimize, Phone, Radio, RotateCcw, RotateCw, Send, Shield, Sparkles, Upload, Users, X, ZoomIn, ZoomOut } from 'lucide-react';
import { callForRoles, photos } from './event-data';
import { getPublishedItems, loadSiteContent, subscribeSiteContent } from './contentStore';
import { submitQaQuestion } from './qaSheet';
import { CloudBackdrop, resetTrackTilt, ScrollKite, tiltTrack, TrackAnimation, TrackNetwork } from './event-motion';
import CardSwap, { Card } from './CardSwap';
import FlipCard from './FlipCard';
import { ScdBot } from './ScdBot';
import './styles.css';

const AdminPanel = lazy(() => import('./AdminPanel').then((mod) => ({ default: mod.AdminPanel })));
const adminRoutePath = ('/' + (import.meta.env.VITE_ADMIN_PATH || 'adscd')).replace(/\/+/g, '/').replace(/\/+$/, '').toLowerCase();
const isAdminPath = () => window.location.pathname.replace(/\/+$/, '').toLowerCase() === adminRoutePath;

const navigation = [['the-day', 'The Experience'], ['tracks', 'Tracks'], ['lineup', 'Schedule'], ['speakers', 'Speakers'], ['sponsors', 'Sponsors'], ['community', 'Community Partners'], ['glimpses', 'Glimpses'], ['create-badge', 'Get Badge'], ['call-for', 'Get Involved'], ['venue', 'Venue']];
const headerNavigation = navigation;
const asset = name => '/assets/' + name;
const mapUrl = 'https://www.google.com/maps/search/?api=1&query=Silver+Oak+University+Ahmedabad+Gujarat';
const registrationUrl = 'https://konfhub.com/aws-student-community-day-ahmedabad-2026';
const eventStart = Date.parse('2026-12-12T08:00:00+05:30');
const ease = [.22, 1, .36, 1];
const heroFrom = { y: 0 }, heroTo = { y: 80 };
const trackIcons = { behind: Cloud, devsecops: Shield, quantum: Cpu, agents: Sparkles, robotics: Code2, twinmaker: Radio };

function Reveal({ children, className = '', enabled, delay = 0, hero = false }) {
  return <motion.div className={className}
    initial={enabled ? { opacity: 0, y: hero ? 24 : 34 } : false}
    animate={hero || !enabled ? { opacity: 1, y: 0 } : undefined}
    whileInView={hero || !enabled ? undefined : { opacity: 1, y: 0 }}
    viewport={{ once: true, amount: .12 }}
    transition={enabled ? { duration: .7, delay, ease } : { duration: 0 }}>
    {children}
  </motion.div>;
}

function SectionHeading({ eyebrow, title, accent, description, enabled }) {
  return <Reveal className="section-heading" enabled={enabled}>
    <div><p className="eyebrow section-label"><span />{eyebrow}</p><h2>{title} <em>{accent}</em></h2><motion.span className="heading-rule" aria-hidden="true" initial={enabled ? { scaleX: 0 } : false} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: enabled ? .9 : 0, delay: .12, ease }} /></div>
    {description && <p className="section-description">{description}</p>}
  </Reveal>;
}

function Header({ enabled }) {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('');
  const button = useRef(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 29 });
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const id = [...headerNavigation].reverse().find(([id]) => document.getElementById(id)?.getBoundingClientRect().top <= 150)?.[0];
      setActive(id || '');
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', request, { passive: true });
    update();
    return () => { window.removeEventListener('scroll', request); cancelAnimationFrame(frame); };
  }, []);
  useEffect(() => {
    if (!menu) return;
    const close = event => {
      if (event.key === 'Escape') { setMenu(false); button.current?.focus(); }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menu]);
  return <header className="site-header">
    <div className="site-wrap nav-inner flex items-center justify-between">
      <a className="brand flex items-center" href="/#top" aria-label="Event home" onClick={() => setMenu(false)}>
        <img className="university-logo" src={asset('silver-oak-logo.png')} alt="Silver Oak University" />
        <span className="brand-divider" />
        <img className="builder-logo" src={asset('aws-builder-logo-2026.png')} alt="AWS Student Builder Group at Silver Oak University" />
      </a>
      <nav className="desktop-navigation" aria-label="Main navigation">
        {headerNavigation.map(([id, label]) => <a key={id} href={'/#' + id} aria-current={active === id ? 'location' : undefined}>{label}</a>)}
      </nav>
      <div className="header-actions flex items-center gap-2">
        <a className="cta small desktop-save" href={registrationUrl} target="_blank" rel="noreferrer">Get Ticket <ArrowUpRight size={16} /></a>
        <button type="button" ref={button} className="menu-button scene-button" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="mobile-navigation" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
      </div>
    </div>
    <AnimatePresence initial={false}>
      {menu && <motion.nav id="mobile-navigation" className="mobile-navigation" aria-label="Mobile navigation"
        initial={enabled ? { opacity: 0, y: -12 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: enabled ? .2 : 0 }}>
        {headerNavigation.map(([id, label]) => <a key={id} href={'/#' + id} onClick={() => setMenu(false)} aria-current={active === id ? 'location' : undefined}>{label}<ArrowRight size={17} /></a>)}
        <a className="cta registration-link" href={registrationUrl} target="_blank" rel="noreferrer" onClick={() => setMenu(false)}>Get Ticket <ArrowUpRight size={17} /></a>
      </motion.nav>}
    </AnimatePresence>
    <motion.div className="reading-progress" style={{ scaleX: enabled ? progress : scrollYProgress }} aria-hidden="true" />
  </header>;
}

const titleArtwork = asset('event-title-2026.png');
const titleWidth = 803;
const titleHeight = 302;
const tileHeight = titleHeight / 2;
const tileWidth = tileHeight * 2 / 3;
const tileOrder = [
  [4, 0], [3, 0], [5, 0], [2, 0], [6, 0], [1, 0], [7, 0], [0, 0],
  [1, 1], [0, 1], [2, 1], [6, 1], [7, 1], [5, 1], [3, 1], [4, 1],
];

function EventTitle({ enabled }) {
  const [assembling, setAssembling] = useState(false);
  useLayoutEffect(() => {
    if (!enabled) return;
    setAssembling(true);
    const timer = setTimeout(() => setAssembling(false), 1200);
    return () => clearTimeout(timer);
  }, [enabled]);

  return <h1 id="event-title" className={enabled && assembling ? 'title-assembling' : undefined}>
    <img className="title-original" src={titleArtwork} width={titleWidth} height={titleHeight}
      fetchPriority="high" alt="AWS Student Community Day Ahmedabad 2026" />
    {enabled && assembling && <span className="title-tiles" aria-hidden="true">
      {tileOrder.map(([column, row], index) => {
        const x = column * tileWidth;
        const y = row * tileHeight;
        const width = Math.min(tileWidth, titleWidth - x);
        const height = tileHeight;
        const bridge = row === 1 && column < 3;
        const right = column >= 6;
        return <span className="title-tile" key={index} style={{
          left: `${100 * x / titleWidth}%`,
          top: `${100 * y / titleHeight}%`,
          width: `${100 * width / titleWidth}%`,
          height: `${100 * height / titleHeight}%`,
          '--tile-delay': `${index * 50}ms`,
          '--tile-x': bridge ? '-22px' : right ? '23px' : '0px',
          '--tile-y': bridge ? '18px' : row === 0 ? '-21px' : '13px',
          '--tile-angle': bridge ? '-5deg' : right ? '5deg' : '-3deg',
        }}>
          <img src={titleArtwork} alt="" style={{
            width: `${100 * titleWidth / width}%`,
            left: `${-100 * x / width}%`,
            top: `${-100 * y / height}%`,
          }} />
        </span>;
      })}
    </span>}
  </h1>;
}

function FlipDigit({ digit, enabled }) {
  const [current, setCurrent] = useState(digit);
  const [previous, setPrevious] = useState(digit);
  if (current !== digit) {
    setPrevious(current);
    setCurrent(digit);
  }

  const flipping = enabled && previous !== digit;
  return <span className="flip-digit" aria-hidden="true">
    <span className="flip-half flip-top"><span>{digit}</span></span>
    <span className="flip-half flip-bottom"><span>{flipping ? previous : digit}</span></span>
    {flipping && <React.Fragment key={digit}>
      <span className="flip-half flip-top flip-out"><span>{previous}</span></span>
      <span className="flip-half flip-bottom flip-in"><span>{digit}</span></span>
    </React.Fragment>}
  </span>;
}

function secondsToEvent() {
  return Math.max(0, Math.ceil((eventStart - Date.now()) / 1000));
}

function Countdown({ enabled }) {
  const section = useRef(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState('');
  const [remaining, setRemaining] = useState(secondsToEvent);
  useEffect(() => {
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === section.current);
      setFullscreenError('');
    }
    function reportFullscreenError() {
      setFullscreenError('Fullscreen could not be opened. Check your browser permissions and try again.');
    }
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('fullscreenerror', reportFullscreenError);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('fullscreenerror', reportFullscreenError);
    };
  }, []);
  useEffect(() => {
    let timer;
    const tick = () => {
      const seconds = secondsToEvent();
      setRemaining(seconds);
      if (seconds > 0) {
        const untilNextSecond = (eventStart - Date.now()) % 1000 || 1000;
        timer = setTimeout(tick, Math.max(0, untilNextSecond));
      }
    };
    tick();
    return () => clearTimeout(timer);
  }, []);
  async function toggleFullscreen() {
    setFullscreenError('');
    try {
      if (document.fullscreenElement === section.current) {
        await document.exitFullscreen();
      } else if (section.current?.requestFullscreen) {
        await section.current.requestFullscreen();
      } else {
        setFullscreenError('Fullscreen is not supported by this browser.');
      }
    } catch {
      setFullscreenError('Fullscreen could not be opened. Check your browser permissions and try again.');
    }
  }
  const values = [['Days', Math.floor(remaining / 86400)], ['Hours', Math.floor(remaining / 3600) % 24], ['Minutes', Math.floor(remaining / 60) % 60], ['Seconds', remaining % 60]];
  const FullscreenIcon = fullscreen ? Minimize : Maximize;
  return <section ref={section} className="countdown" aria-label="Countdown to AWS Student Community Day">
    <div className="site-wrap countdown-inner">
      <div className="countdown-label"><div><strong>AWS Student Community Day</strong><span>Ahmedabad 2026 · 12 December </span></div></div>
      <div className="countdown-values" role="timer" aria-live="off">
        {values.map(([label, value]) => {
          const digits = String(value).padStart(2, '0');
          return <div className="countdown-cell" key={label}>
            <strong className="flip-value"><span className="sr-only">{digits}</span>
              {[...digits].map((digit, index) => <FlipDigit key={index - digits.length} digit={digit} enabled={enabled} />)}
            </strong>
            <span className="countdown-unit">{label}</span>
          </div>;
        })}
      </div>
      <div className="countdown-actions">
        <a href="#venue" className="countdown-venue">Meet us at Silver Oak <ArrowUpRight size={17} /></a>
        <button type="button" className="countdown-fullscreen" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit fullscreen countdown' : 'Show countdown fullscreen'} title={fullscreen ? 'Exit fullscreen' : 'Show countdown fullscreen'}>
          <FullscreenIcon size={18} aria-hidden="true" />
          <span>{fullscreen ? 'Exit fullscreen' : 'Fullscreen'}</span>
        </button>
      </div>
    </div>
    <p className="countdown-error" role="status" aria-live="polite">{fullscreenError}</p>
  </section>;
}

function useParallax(container, selector, from, to, start, end, enabled) {
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let context;
    import('./parallax').then(({ createParallax }) => {
      if (active) context = createParallax(container.current, selector, from, to, start, end);
    }).catch(() => { /* The scene remains visible without the scroll effect. */ });
    return () => { active = false; context?.revert(); };
  }, [container, selector, from, to, start, end, enabled]);
}

function Hero({ enabled, saveDate }) {
  const section = useRef(null);
  useParallax(section, '.hero-gridlight', heroFrom, heroTo, 'top top', 'bottom top', enabled);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 42]);
  const skyY = useTransform(scrollYProgress, [0, 1], [0, 100]);
  return <>
    <section ref={section} className="hero" aria-labelledby="event-title">
      <div className="hero-gridlight" aria-hidden="true" />
      <div className="hero-sunlight" aria-hidden="true" />
      <CloudBackdrop enabled={enabled} />
      <ScrollKite progress={scrollYProgress} enabled={enabled} />
      <motion.div className="hero-sky" style={{ y: enabled ? skyY : 0 }} aria-hidden="true">
        <span className="sky-wisp sky-wisp-left" />
        <span className="sky-wisp sky-wisp-right" />
        <span className="sky-bird sky-bird-one" />
        <span className="sky-bird sky-bird-two" />
        <span className="sky-bird sky-bird-three" />
      </motion.div>
      <div className="hero-kite kite-one" aria-hidden="true" /><div className="hero-kite kite-two" aria-hidden="true" />
      <div className="site-wrap hero-layout">
        <motion.div className="hero-copy" style={{ y: enabled ? copyY : 0 }}>
          <Reveal enabled={enabled} hero delay={.07}><p className="eyebrow event-date"><span /> AWS STUDENT COMMUNITY DAY · 2026</p></Reveal>
          <EventTitle enabled={enabled} />
          <Reveal enabled={enabled} hero delay={.23}>
            <div className="hero-venue flex items-start gap-3"><MapPin size={19} /><div><strong>Aryabhata Auditorium · Silver Oak University</strong><span>5th floor, EB-Block · Ahmedabad</span></div></div>
            <p className="hero-description">A day to explore cloud technology, meet fellow student builders, and share what you’re creating.</p>
          </Reveal>
          <Reveal enabled={enabled} hero delay={.31} className="hero-actions flex flex-wrap items-center gap-3">
            <a className="cta" href="#the-day">Explore the day <ArrowRight size={17} /></a>
            <button className="cta secondary" type="button" onClick={saveDate}><CalendarDays size={17} /> Save the date</button>
          </Reveal>
        </motion.div>
        <a className="scroll-cue" href="#the-day">Scroll to discover <ChevronDown size={16} /></a>
      </div>
    </section>
    <Countdown enabled={enabled} />
  </>;
}


function ScrollAccent({ enabled, dark = false }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-28, 38]);
  const y = useTransform(scrollYProgress, [0, 1], [35, -35]);
  return <div ref={ref} className={'scroll-atmosphere' + (dark ? ' on-dark' : '')} aria-hidden="true">
    <motion.svg viewBox="0 0 420 420" style={{ rotate: enabled ? rotate : 0, y: enabled ? y : 0 }}>
      <circle cx="210" cy="210" r="150" /><circle cx="210" cy="210" r="193" strokeDasharray="3 14" />
      <ellipse cx="210" cy="210" rx="193" ry="76" transform="rotate(-35 210 210)" />
      <path d="M60 210H360M210 60V360" strokeDasharray="5 12" />
      <circle className="orbit-node" cx="210" cy="60" r="8" /><circle className="orbit-node" cx="360" cy="210" r="6" />
    </motion.svg>
  </div>;
}

function Experience({ enabled }) {
  const features = [
    [Cloud, 'Explore the cloud', 'Hear new perspectives on AWS, cloud architecture, and emerging technology.'],
    [Code2, 'Build something', 'Find practical ideas in six technical tracks and see projects in the Student Builder Zone.'],
    [Users, 'Meet other builders', 'Connect with student builders and cloud enthusiasts from the community.']
  ];
  return <section id="the-day" className="site-wrap content-section">
    <SectionHeading eyebrow="THE EXPERIENCE" title="Come curious." accent="Leave inspired." description="A full day of sessions, technical tracks, and student projects at Silver Oak University." enabled={enabled} />
    <div className="experience-grid grid gap-4 md:grid-cols-3">
      {features.map(([Icon, title, copy], i) => <Reveal enabled={enabled} key={title} delay={i * .07}>
        <motion.article className="experience-card" whileHover={enabled ? { y: -7 } : undefined} transition={{ duration: .24, ease }}>
          <div className="experience-icon"><Icon size={23} /></div><h3>{title}</h3><p>{copy}</p>
        </motion.article>
      </Reveal>)}
    </div>
  </section>;
}

function Tracks({ enabled, section }) {
  const publishedTracks = getPublishedItems(section);
  const [selectedId, setSelectedId] = useState(publishedTracks[0]?.id || '');
  const tabs = useRef([]);
  const activeTrack = publishedTracks.find(item => item.id === selectedId) || publishedTracks[0];
  const activeIndex = activeTrack ? publishedTracks.indexOf(activeTrack) : 0;

  function onTabKey(event, index) {
    let next;
    if (['ArrowRight', 'ArrowDown'].includes(event.key)) next = (index + 1) % publishedTracks.length;
    if (['ArrowLeft', 'ArrowUp'].includes(event.key)) next = (index + publishedTracks.length - 1) % publishedTracks.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = publishedTracks.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    setSelectedId(publishedTracks[next].id);
    tabs.current[next]?.focus();
  }

  const iconKey = activeTrack && trackIcons[activeTrack.icon] ? activeTrack.icon : 'behind';
  const Icon = trackIcons[iconKey] || Cloud;
  const activeTopics = activeTrack
    ? Array.isArray(activeTrack.topics)
      ? activeTrack.topics
      : String(activeTrack.topics || '').split(',').map(t => t.trim()).filter(Boolean)
    : [];

  return <section id="tracks" className="track-section"><TrackNetwork />
    <div className="site-wrap content-section">
      <SectionHeading
        eyebrow="TECHNICAL TRACKS"
        title={publishedTracks.length === 0 ? 'Explore our' : publishedTracks.length === 6 ? 'Six ways to' : 'Discover ways to'}
        accent={publishedTracks.length === 0 ? 'technical tracks.' : "build what's next."}
        description={publishedTracks.length === 0 ? 'Technical tracks, deep-dive sessions, and focus areas are coming soon.' : 'Choose a track to preview its focus areas. Detailed sessions and speakers will be announced soon.'}
        enabled={enabled}
      />
      {publishedTracks.length === 0 ? (
        <div className="community-grid">
          <Reveal enabled={enabled}>
            <article className="community-card">
              <span className="community-icon"><Sparkles size={23} aria-hidden="true" /></span>
              <div className="community-card-copy">
                <h3>Technical Tracks</h3>
                <span className="community-status"><span aria-hidden="true" /> Revealing soon</span>
              </div>
            </article>
          </Reveal>
        </div>
      ) : (
        <Reveal enabled={enabled} className="tracks-layout">
          <div className="track-tablist" role="tablist" aria-label="Explore technical tracks" aria-orientation="vertical">
            {publishedTracks.map((item, i) => {
              const itemIconKey = trackIcons[item.icon] ? item.icon : 'behind';
              const TabIcon = trackIcons[itemIconKey] || Cloud;
              const isSelected = activeIndex === i;
              return <motion.button key={item.id} type="button" role="tab" initial={enabled ? { opacity: .65 } : false} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: enabled ? .35 : 0, delay: enabled ? i * .045 : 0 }} onPointerMove={tiltTrack} onPointerLeave={resetTrackTilt} id={'tab-' + item.id} aria-selected={isSelected} aria-controls="track-panel" tabIndex={isSelected ? 0 : -1} ref={element => { tabs.current[i] = element; }} onClick={() => setSelectedId(item.id)} onKeyDown={event => onTabKey(event, i)}><TabIcon size={19} /><span>{item.title}</span><ArrowRight size={16} /></motion.button>;
            })}
          </div>
          <div id="track-panel" className="track-panel" role="tabpanel" aria-labelledby={'tab-' + activeTrack.id} tabIndex={0}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div className="track-panel-content" key={activeTrack.id} initial={enabled ? { opacity: 0, x: 12 } : false} animate={{ opacity: 1, x: 0 }} exit={enabled ? { opacity: 0, x: -10 } : undefined} transition={{ duration: enabled ? .22 : 0, ease }}>
                <div className="track-emblem"><Icon size={42} /></div>
                <TrackAnimation id={iconKey} enabled={enabled} />
                {activeTrack.eyebrow && <p className="eyebrow">{activeTrack.eyebrow}</p>}
                <h3>{activeTrack.title}</h3>
                <p className="track-description">{activeTrack.description}</p>
                {activeTopics.length > 0 && <div className="topic-list flex flex-wrap gap-2" aria-label="Focus areas">{activeTopics.map(topic => <span key={topic}>{topic}</span>)}</div>}
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      )}
    </div>
  </section>;
}

function TimelineRow({ title, items, enabled }) {
  const rail = useRef(null);
  const group = useRef(null);
  const { scrollYProgress } = useScroll({ target: group, offset: ["start .9", "end .45"] });
  const label = title.toLowerCase();
  const [limits, setLimits] = useState({ prev: false, next: false });
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = rail.current;
    const update = () => setLimits({ prev: node.scrollLeft > 3, next: node.scrollLeft + node.clientWidth < node.scrollWidth - 3 });
    const resize = new ResizeObserver(update);
    resize.observe(node);
    node.addEventListener('scroll', update, { passive: true });
    update();
    return () => { resize.disconnect(); node.removeEventListener('scroll', update); };
  }, [items]);
  useEffect(() => {
    const container = group.current;
    const visibility = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '100px 0px' });
    visibility.observe(container);
    let resumeTimer;
    const pauseForInteraction = () => {
      setPaused(true);
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => setPaused(false), 7000);
    };

    container.addEventListener('pointerdown', pauseForInteraction, { passive: true });
    container.addEventListener('touchstart', pauseForInteraction, { passive: true });
    container.addEventListener('wheel', pauseForInteraction, { passive: true });
    container.addEventListener('keydown', pauseForInteraction);
    return () => {
      window.clearTimeout(resumeTimer);
      visibility.disconnect();
      container.removeEventListener('pointerdown', pauseForInteraction);
      container.removeEventListener('touchstart', pauseForInteraction);
      container.removeEventListener('wheel', pauseForInteraction);
      container.removeEventListener('keydown', pauseForInteraction);
    };
  }, []);
  function shift(direction) {
    const node = rail.current;
    const card = node.querySelector('.timeline-card');
    if (!card) return;
    const width = card.getBoundingClientRect().width + 16;
    node.scrollBy({ left: direction * width, behavior: enabled ? 'smooth' : 'instant' });
  }
  return <section ref={group} className={'timeline-group' + (paused ? ' is-paused' : '') + (inView ? ' is-visible' : '')} aria-labelledby={label + '-title'}>
    <div className="agenda-progress" aria-hidden="true"><motion.span style={{ scaleX: enabled ? scrollYProgress : 1 }} /></div>
    <div className="timeline-heading flex items-center justify-between gap-3">
      <h3 id={label + '-title'}>{title}</h3>
      {(limits.prev || limits.next) && <div className="flex gap-2">
        <button type="button" className="scene-button" disabled={!limits.prev} aria-label={'Previous ' + label + ' activities'} onClick={() => shift(-1)}><ArrowLeft size={16} /></button>
        <button type="button" className="scene-button" disabled={!limits.next} aria-label={'Next ' + label + ' activities'} onClick={() => shift(1)}><ArrowRight size={16} /></button>
      </div>}
    </div>
    <div ref={rail} className="timeline-rail" tabIndex={0} aria-label={title + ' schedule'} onKeyDown={event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); shift(event.key === 'ArrowRight' ? 1 : -1); }
    }}>
      <div className="timeline-track">
        {[false, true].map(duplicate => <ol className={'timeline-sequence' + (duplicate ? ' timeline-sequence-duplicate' : '')} key={duplicate ? 'duplicate' : 'original'} aria-hidden={duplicate || undefined}>
          {items.map((item, i) => <motion.li className={'timeline-card tone-' + (i % 5)} key={(item.id || item.title) + '-' + i} initial={enabled ? { opacity: 0, y: 22 } : false}
            whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: enabled ? .55 : 0, delay: enabled ? i * .06 : 0, ease }}>
            <div className="timeline-time">{item.start} <span>–</span> {item.end}</div>
            <div className="timeline-copy"><h4>{item.title}</h4><p>{item.description}</p></div><motion.span className="timeline-dot" aria-hidden="true" initial={enabled ? { scale: .55, opacity: .4 } : false} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true, amount: .8 }} transition={{ duration: enabled ? .38 : 0 }} />
          </motion.li>)}
        </ol>)}
      </div>
    </div>
  </section>;
}

function Schedule({ enabled, section }) {
  const publishedSessions = getPublishedItems(section);
  const scheduleParts = [
    ['Morning', publishedSessions.filter(item => item.part !== 'afternoon' && item.part !== 'evening')],
    ['Afternoon', publishedSessions.filter(item => item.part === 'afternoon' || item.part === 'evening')],
  ].filter(([, items]) => items.length > 0);

  return <section className="schedule-section" id="lineup"><ScrollAccent enabled={enabled} dark />
    <div className="site-wrap content-section">
      <SectionHeading eyebrow="EVENT SCHEDULE" title="Plan your" accent="community day." description="Saturday, 12 December 2026 · 08:00 AM–05:30 PM IST" enabled={enabled} />
      {publishedSessions.length === 0 ? (
        <div className="community-grid">
          <Reveal enabled={enabled}>
            <article className="community-card schedule-revealing-card">
              <span className="community-icon"><CalendarDays size={23} aria-hidden="true" /></span>
              <div className="community-card-copy">
                <h3>Event Schedule</h3>
                <span className="community-status"><span aria-hidden="true" /> Revealing soon</span>
              </div>
            </article>
          </Reveal>
        </div>
      ) : (
        <>
          {scheduleParts.map(([partTitle, partItems]) => (
            <TimelineRow key={partTitle} title={partTitle} items={partItems} enabled={enabled} />
          ))}
          <p className="schedule-note">All times are in IST. Some afternoon activities overlap.</p>
        </>
      )}
    </div>
  </section>;
}

function Speakers({ enabled, section }) {
  const publishedSpeakers = getPublishedItems(section);
  return <section id="speakers" className="community-section speakers-section">
    <div className="site-wrap content-section">
      <SectionHeading
        eyebrow="OUR SPEAKERS"
        title="Meet our"
        accent="speakers."
        description="Meet the voices sharing cloud insights and builder stories at AWS Student Community Day Ahmedabad 2026."
        enabled={enabled}
      />
      {publishedSpeakers.length === 0 ? (
        <div className="community-grid">
          <Reveal enabled={enabled}>
            <article className="community-card">
              <span className="community-icon"><Mic size={23} aria-hidden="true" /></span>
              <div className="community-card-copy">
                <h3>Speakers</h3>
                <span className="community-status"><span aria-hidden="true" /> Revealing soon</span>
              </div>
            </article>
          </Reveal>
        </div>
      ) : (
        <div className="revealed-speakers-grid">
          {publishedSpeakers.map((speaker, i) => {
            const subtitle = [speaker.role, speaker.company].filter(Boolean).join(' · ');
            const initials = (speaker.name || '?')
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0].toUpperCase())
              .join('');

            const frontFace = (
              <div className="speaker-flip-front">
                {speaker.avatarUrl ? (
                  <img className="speaker-flip-photo" src={speaker.avatarUrl} alt={speaker.name} loading="lazy" />
                ) : (
                  <div className="speaker-flip-monogram" aria-hidden="true">
                    <span>{initials}</span>
                  </div>
                )}
                <div className="speaker-flip-scrim" aria-hidden="true" />
                <div className="speaker-flip-top">
                  <span className="speaker-flip-badge">{speaker.track || 'Speaker'}</span>
                  <span className="speaker-flip-cue">
                    <RotateCw size={12} aria-hidden="true" /> Flip
                  </span>
                </div>
                <div className="speaker-flip-front-copy">
                  <h4>{speaker.name}</h4>
                  {subtitle && <p>{subtitle}</p>}
                </div>
              </div>
            );

            const backFace = (
              <div className="speaker-flip-back">
                {speaker.avatarUrl && (
                  <img className="speaker-flip-ghost" src={speaker.avatarUrl} alt="" aria-hidden="true" loading="lazy" />
                )}
                <div className="speaker-flip-back-inner">
                  <div className="speaker-flip-top">
                    <span className="speaker-flip-badge">{speaker.track || 'Session'}</span>
                    <span className="speaker-flip-cue">
                      <RotateCw size={12} aria-hidden="true" /> Back
                    </span>
                  </div>
                  <div className="speaker-flip-back-head">
                    <h4>{speaker.name}</h4>
                    {subtitle && <p className="speaker-flip-back-role">{subtitle}</p>}
                  </div>
                  {speaker.topic && (
                    <div className="speaker-flip-topic-box">
                      <span>SESSION TOPIC</span>
                      <strong>{speaker.topic}</strong>
                    </div>
                  )}
                  {speaker.bio && <p className="speaker-flip-bio">{speaker.bio}</p>}
                  <div className="speaker-flip-back-foot">
                    <span>AWS SCD · 2026</span>
                    {speaker.linkedinUrl && (
                      <a
                        className="revealed-link dark-link"
                        href={speaker.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Connect <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );

            return (
              <Reveal key={speaker.id || speaker.name + i} enabled={enabled} delay={(i % 3) * 0.06} className="speaker-flip-slot">
                <FlipCard
                  front={frontFace}
                  back={backFace}
                  axis="y"
                  flipOnClick
                  draggable
                  tilt
                  tiltMax={10}
                  glare
                  glareOpacity={0.2}
                  hoverScale={1.025}
                  perspective={1100}
                  stiffness={170}
                  damping={20}
                  width="100%"
                  height={390}
                  radius={18}
                  background="#082235"
                  color="#fff1cf"
                  shadow
                  shadowColor="#0b2c43"
                  shadowOpacity={0.35}
                  ariaLabel={`Speaker card for ${speaker.name}. Click or press Enter to flip for talk details.`}
                />
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  </section>;
}

function Community({ enabled, section }) {
  const items = getPublishedItems(section);
  return <section id="community" className="community-section">
    <div className="site-wrap content-section">
      <SectionHeading eyebrow="COMMUNITY PARTNERS" title="Meet our" accent="community partners." description="Meet the people and organizations helping make this community day happen." enabled={enabled} />
      {items.length === 0 ? (
        <div className="community-grid">
          <Reveal enabled={enabled}>
            <article className="community-card">
              <span className="community-icon"><Users size={23} aria-hidden="true" /></span>
              <div className="community-card-copy">
                <h3>Community partners</h3>
                <span className="community-status"><span aria-hidden="true" /> Revealing soon</span>
              </div>
            </article>
          </Reveal>
        </div>
      ) : (
        <div className="revealed-speakers-grid">
          {items.map((partner, i) => {
            const subtitle = [partner.type, partner.city].filter(Boolean).join(' · ');
            const initials = (partner.name || '?')
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0].toUpperCase())
              .join('');

            const frontFace = (
              <div className="call-flip-front community-flip-front">
                <div className="call-flip-poster community-flip-poster">
                  {partner.logoUrl ? (
                    <img src={partner.logoUrl} alt={partner.name} loading="lazy" />
                  ) : (
                    <div className="speaker-flip-monogram" aria-hidden="true">
                      <span>{initials}</span>
                    </div>
                  )}
                </div>
                <div className="call-flip-front-foot community-flip-foot">
                  <div className="call-flip-title-row">
                    <h4>{partner.name}</h4>
                    <span className="speaker-flip-cue">
                      <RotateCw size={12} aria-hidden="true" /> Flip
                    </span>
                  </div>
                  {subtitle && <p className="community-flip-subtitle">{subtitle}</p>}
                </div>
              </div>
            );

            const backFace = (
              <div className="speaker-flip-back">
                {partner.logoUrl && (
                  <img className="speaker-flip-ghost" src={partner.logoUrl} alt="" aria-hidden="true" loading="lazy" />
                )}
                <div className="speaker-flip-back-inner">
                  <div className="speaker-flip-top">
                    <span className="speaker-flip-badge">{partner.type || 'Partner'}</span>
                    <span className="speaker-flip-cue">
                      <RotateCw size={12} aria-hidden="true" /> Back
                    </span>
                  </div>
                  <div className="speaker-flip-back-head">
                    <h4>{partner.name}</h4>
                    {partner.city && <p className="speaker-flip-back-role">{partner.city}</p>}
                  </div>
                  <div className="speaker-flip-topic-box">
                    <span>COMMUNITY PARTNER</span>
                    <strong>{subtitle || 'AWS Student Community Partner'}</strong>
                  </div>
                  <p className="speaker-flip-bio">
                    Collaborating with student builders and cloud enthusiasts for AWS Student Community Day Ahmedabad 2026.
                  </p>
                  <div className="speaker-flip-back-foot">
                    <span>AWS SCD · 2026</span>
                    {partner.websiteUrl && (
                      <a
                        className="revealed-link dark-link"
                        href={partner.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        onPointerDown={(e) => e.stopPropagation()}
                      >
                        Visit community <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );

            return (
              <Reveal key={partner.id || partner.name + i} enabled={enabled} delay={(i % 3) * 0.06} className="speaker-flip-slot">
                <FlipCard
                  front={frontFace}
                  back={backFace}
                  axis="y"
                  flipOnClick
                  draggable
                  tilt
                  tiltMax={10}
                  glare
                  glareOpacity={0.2}
                  hoverScale={1.025}
                  perspective={1100}
                  stiffness={170}
                  damping={20}
                  width="100%"
                  height={390}
                  radius={18}
                  background="#082235"
                  color="#fff1cf"
                  shadow
                  shadowColor="#0b2c43"
                  shadowOpacity={0.35}
                  ariaLabel={`Community partner card for ${partner.name}. Click or press Enter to flip for details.`}
                />
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  </section>;
}

function Sponsors({ enabled, section }) {
  const items = getPublishedItems(section);
  return <section id="sponsors" className="community-section sponsor-section">
    <div className="site-wrap content-section">
      <SectionHeading
        eyebrow="OUR SPONSORS"
        title="Powered by"
        accent="our sponsors."
        description={items.length > 0 ? 'Click the card behind each sponsor (or drag) to swap between their logo and details.' : 'Meet the organizations supporting AWS Student Community Day Ahmedabad 2026.'}
        enabled={enabled}
      />
      {items.length === 0 ? (
        <div className="community-grid">
          <Reveal enabled={enabled}>
            <article className="community-card">
              <span className="community-icon"><Cloud size={23} aria-hidden="true" /></span>
              <div className="community-card-copy">
                <h3>Sponsors</h3>
                <span className="community-status"><span aria-hidden="true" /> Revealing soon</span>
              </div>
            </article>
          </Reveal>
        </div>
      ) : (
        <div className="revealed-sponsors-grid">
          {items.map((sponsor, i) => (
            <Reveal key={sponsor.id || sponsor.name + i} enabled={enabled} delay={(i % 3) * 0.06} className="sponsor-swap-slot">
              <CardSwap
                width={440}
                height={320}
                cardDistance={40}
                verticalDistance={58}
                depth={80}
                skewAmount={-3.5}
                visibleCards={2}
                cardRadius={18}
                speed={1.1}
                bounce={0.28}
                parallax={0.35}
                hoverSpread={0.12}
                dim={0.3}
                autoplay={false
          
                }
                draggable
                theme="scd"
                ariaLabel={`${sponsor.name} sponsor card stack. Click the back card to swap between logo and details.`}
              >
                <Card customClass="sponsor-swap-logo-card">
                  <div className="card-swap-item">
                    <div className="card-swap-head">
                      <div className="card-swap-head-left">
                        <span className="card-swap-icon" aria-hidden="true"><Cloud size={14} /></span>
                        <span className="card-swap-title">{sponsor.name}</span>
                      </div>
                      <button type="button" className="sponsor-swap-chip" data-swap-next>
                        Details <ArrowRight size={12} />
                      </button>
                    </div>
                    <div className="card-swap-media">
                      {sponsor.logoUrl ? (
                        <img src={sponsor.logoUrl} alt={sponsor.name} draggable={false} loading="lazy" />
                      ) : (
                        <div className="sponsor-swap-fallback">
                          <span>{(sponsor.name || '?').slice(0, 2).toUpperCase()}</span>
                          <strong>{sponsor.name}</strong>
                          {sponsor.tier && <em>{sponsor.tier}</em>}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>

                <Card customClass="sponsor-swap-detail-card">
                  <div className="card-swap-item sponsor-swap-detail-item">
                    <div className="card-swap-head">
                      <div className="card-swap-head-left">
                        <span className="card-swap-icon" aria-hidden="true"><Sparkles size={14} /></span>
                        <span className="card-swap-title">
                          {sponsor.tier ? `Details · ${sponsor.tier}` : 'Sponsor Details'}
                        </span>
                      </div>
                      <span className="sponsor-swap-tier-dot" aria-hidden="true" />
                    </div>
                    <div className="sponsor-swap-detail-body">
                      {sponsor.tier && <span className="sponsor-swap-pill">{sponsor.tier}</span>}
                      <h4>{sponsor.name}</h4>
                      <p>{sponsor.description || 'Supporting student cloud builders at AWS Student Community Day Ahmedabad 2026.'}</p>
                      <div className="sponsor-swap-detail-foot">
                        <button type="button" className="sponsor-swap-back-btn" data-swap-next>
                          <ArrowLeft size={12} /> Logo
                        </button>
                        {sponsor.websiteUrl && (
                          <a
                            className="revealed-link dark-link"
                            href={sponsor.websiteUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Visit sponsor <ArrowUpRight size={14} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </CardSwap>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  </section>;
}

const DEFAULT_BADGE_CROP = { zoom: 1, x: 0, y: 0 };

function getBadgeCoverMetrics(natural, zoom) {
  const ratio = natural.w > 0 && natural.h > 0 ? natural.w / natural.h : 1;
  const basePctW = ratio >= 1 ? ratio * 100 : 100;
  const basePctH = ratio >= 1 ? 100 : (1 / ratio) * 100;
  const maxX = Math.max(0, (basePctW * zoom - 100) / 2);
  const maxY = Math.max(0, (basePctH * zoom - 100) / 2);
  return { basePctW, basePctH, maxX, maxY };
}

function clampCrop(crop, natural) {
  const zoom = Math.min(2.5, Math.max(1, Number(crop.zoom) || 1));
  const { maxX, maxY } = getBadgeCoverMetrics(natural, zoom);
  return {
    zoom,
    x: Math.min(maxX, Math.max(-maxX, Number(crop.x) || 0)),
    y: Math.min(maxY, Math.max(-maxY, Number(crop.y) || 0)),
  };
}

function BadgeCreator({ enabled }) {
  const [badgeType, setBadgeType] = useState('attendee');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoNatural, setPhotoNatural] = useState({ w: 1, h: 1 });
  const [photoCrop, setPhotoCrop] = useState(DEFAULT_BADGE_CROP);
  const [draggingPhoto, setDraggingPhoto] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [downloaded, setDownloaded] = useState(false);
  const [shareMessage, setShareMessage] = useState('');
  const photoUrlRef = useRef('');
  const downloadedKeyRef = useRef('');
  const photoFrameRef = useRef(null);
  const dragStateRef = useRef(null);
  useEffect(() => () => { if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current); }, []);

  function updateCrop(updater) {
    setDownloaded(false);
    setShareMessage('');
    setPhotoCrop((prev) => {
      const nextRaw = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      return clampCrop(nextRaw, photoNatural);
    });
  }

  function choosePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setDownloaded(false);
    setShareMessage('');
    downloadedKeyRef.current = '';
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file for your badge.');
      event.target.value = '';
      return;
    }
    if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
    const url = URL.createObjectURL(file);
    photoUrlRef.current = url;
    setPhotoNatural({ w: 1, h: 1 });
    setPhotoCrop(DEFAULT_BADGE_CROP);
    setPhotoUrl(url);
    event.target.value = '';
  }

  function handlePhotoPointerDown(event) {
    if (!photoUrl || event.button > 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const frameWidth = photoFrameRef.current?.getBoundingClientRect().width || 120;
    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: photoCrop.x,
      originY: photoCrop.y,
      frameWidth,
    };
    setDraggingPhoto(true);
  }

  function handlePhotoPointerMove(event) {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dxPct = ((event.clientX - drag.startX) / drag.frameWidth) * 100;
    const dyPct = ((event.clientY - drag.startY) / drag.frameWidth) * 100;
    updateCrop((prev) => ({
      zoom: prev.zoom,
      x: drag.originX + dxPct,
      y: drag.originY + dyPct,
    }));
  }

  function handlePhotoPointerEnd(event) {
    if (dragStateRef.current?.pointerId === event.pointerId) {
      dragStateRef.current = null;
      setDraggingPhoto(false);
    }
  }

  async function renderBadgeBlob() {
    const userImage = new Image();
    userImage.src = photoUrl;
    const bgImage = new Image();
    bgImage.src = '/assets/badge-bg-2026.jpg';
    await Promise.all([userImage.decode(), bgImage.decode()]);
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1500;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable.');

    context.drawImage(bgImage, 0, 0, canvas.width, canvas.height);

    const sx = canvas.width / 761;
    const sy = canvas.height / 952;
    const isVolunteer = badgeType === 'volunteer';
    const ringColor = '#f7941d';

    const cx = 600;
    const cy = 615;
    const radius = 180;

    context.save();
    context.shadowColor = 'rgba(15, 55, 84, 0.2)';
    context.shadowBlur = 28;
    context.shadowOffsetY = 10;
    context.beginPath();
    context.arc(cx, cy, radius + 10, 0, Math.PI * 2);
    context.fillStyle = '#ffffff';
    context.fill();
    context.restore();

    context.save();
    context.beginPath();
    context.arc(cx, cy, radius, 0, Math.PI * 2);
    context.clip();
    const frameDiameter = radius * 2;
    const baseScale = Math.max(frameDiameter / userImage.width, frameDiameter / userImage.height);
    const appliedCrop = clampCrop(photoCrop, { w: userImage.width, h: userImage.height });
    const drawW = userImage.width * baseScale * appliedCrop.zoom;
    const drawH = userImage.height * baseScale * appliedCrop.zoom;
    const offsetX = (appliedCrop.x / 100) * frameDiameter;
    const offsetY = (appliedCrop.y / 100) * frameDiameter;
    context.drawImage(userImage, cx + offsetX - drawW / 2, cy + offsetY - drawH / 2, drawW, drawH);
    context.restore();

    context.beginPath();
    context.arc(cx, cy, radius + 6, 0, Math.PI * 2);
    context.lineWidth = 6;
    context.strokeStyle = ringColor;
    context.stroke();

    const trimmedName = name.trim();
    let nameSize = 54;
    context.font = `800 ${nameSize}px Manrope, sans-serif`;
    while (context.measureText(trimmedName).width > 960 && nameSize > 28) {
      nameSize -= 2;
      context.font = `800 ${nameSize}px Manrope, sans-serif`;
    }
    context.save();
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.shadowColor = 'rgba(255, 255, 255, 0.92)';
    context.shadowBlur = 14;
    context.fillStyle = '#0f3754';
    context.fillText(trimmedName, cx, 874);
    context.restore();

    if (isVolunteer) {
      context.fillStyle = '#fa9b03';
      context.fillRect(206 * sx, 612 * sy, 349 * sx, 54 * sy);

      context.save();
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = '#fffdf8';
      context.font = `600 ${Math.round(31 * sy)}px Georgia, "Times New Roman", serif`;
      context.fillText('I am Volunteering', 380.5 * sx, 639.5 * sy);
      context.restore();
    }

    return new Promise((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error('Badge image export failed.')), 'image/png'));
  }

  function triggerBadgeDownload(blob) {
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `aws-student-community-day-${badgeType}-badge.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    downloadedKeyRef.current = `${badgeType}|${photoUrl}|${name.trim()}|${photoCrop.zoom.toFixed(2)}|${photoCrop.x.toFixed(1)}|${photoCrop.y.toFixed(1)}`;
    setDownloaded(true);
  }

  async function downloadBadge() {
    if (!photoUrl || !name.trim()) {
      setError('Upload a photo and add your name before downloading.');
      return;
    }
    setError('');
    setShareMessage('');
    try {
      const blob = await renderBadgeBlob();
      triggerBadgeDownload(blob);
    } catch {
      setError('Your badge could not be created. Please try a different photo.');
    }
  }

  async function shareBadge(platform) {
    if (!photoUrl || !name.trim()) {
      setError('Upload a photo and add your name before sharing.');
      return;
    }
    setError('');
    const roleLabel = badgeType === 'volunteer' ? 'volunteering at' : 'attending';
    const caption = `Excited to share that I am ${roleLabel} AWS Student Community Day Ahmedabad 2026 on 12 December 2026 at Silver Oak University! #AWSStudentCommunityDay #AWSSCD #Ahmedabad #AWS`;
    const eventUrl = window.location.origin;

    const shareUrls = {
      linkedin: `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(`${caption}\n${eventUrl}`)}`,
      x: `https://x.com/intent/tweet?text=${encodeURIComponent(caption)}&url=${encodeURIComponent(eventUrl)}`,
      instagram: 'https://www.instagram.com/',
    };

    try { navigator.clipboard?.writeText(caption); } catch {}

    const badgeKey = `${badgeType}|${photoUrl}|${name.trim()}|${photoCrop.zoom.toFixed(2)}|${photoCrop.x.toFixed(1)}|${photoCrop.y.toFixed(1)}`;
    const isAlreadyDownloaded = downloadedKeyRef.current === badgeKey;

    if (platform === 'instagram' && typeof navigator !== 'undefined' && navigator.canShare) {
      try {
        const blob = await renderBadgeBlob();
        const file = new File([blob], `aws-student-community-day-${badgeType}-badge.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'AWS Student Community Day Ahmedabad 2026 Badge', text: caption });
          setShareMessage('Shared badge via device share sheet.');
          return;
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    // Open target platform synchronously in the user click gesture so browsers don't block the tab
    window.open(shareUrls[platform], '_blank', 'noopener,noreferrer');

    if (!isAlreadyDownloaded) {
      try {
        const blob = await renderBadgeBlob();
        triggerBadgeDownload(blob);
      } catch {
        setError('Your badge could not be created. Please try a different photo.');
        return;
      }
    }

    const platformNames = { linkedin: 'LinkedIn', x: 'X', instagram: 'Instagram' };
    setShareMessage(`Badge PNG ready & caption copied — attach your badge image on ${platformNames[platform]}.`);
  }

  const cropMetrics = getBadgeCoverMetrics(photoNatural, photoCrop.zoom);

  return <section id="create-badge" className="badge-section">
    <div className="site-wrap content-section">
      <SectionHeading eyebrow="MAKE IT YOURS" title="Create your" accent="badge." description="Make a badge for AWS Student Community Day Ahmedabad 2026 in three simple steps." enabled={enabled} />
      <div className="badge-creator-layout">
        <div className="badge-steps">
          <fieldset className="badge-type-picker">
            <legend>Choose your badge</legend>
            <div className="badge-type-options" role="radiogroup" aria-label="Badge type">
              {['attendee', 'volunteer'].map(type => <label key={type} className={'badge-type-option' + (badgeType === type ? ' is-selected' : '')}>
                <input type="radio" name="badge-type" value={type} checked={badgeType === type} onChange={() => { setBadgeType(type); setDownloaded(false); setShareMessage(''); }} />
                <span>{type === 'attendee' ? 'Attendee' : 'Volunteer'}</span>
              </label>)}
            </div>
          </fieldset>
          <div className="badge-step">
            <span className="badge-step-number">01</span>
            <div className="badge-step-content">
              <h3>Upload your photo</h3>
              <p>Choose a photo and adjust zoom or position inside the circle.</p>
              <label className="badge-upload cta secondary">
                <Upload size={17} />{photoUrl ? 'Change photo' : 'Upload photo'}
                <input type="file" accept="image/*" onChange={choosePhoto} aria-label="Upload your photo" />
              </label>
              {photoUrl && (
                <div className="badge-adjust-panel">
                  <div className="badge-adjust-head">
                    <span>Adjust photo in frame</span>
                    <button
                      type="button"
                      className="badge-adjust-reset"
                      onClick={() => updateCrop(DEFAULT_BADGE_CROP)}
                    >
                      <RotateCcw size={13} /> Reset
                    </button>
                  </div>
                  <div className="badge-adjust-row">
                    <label htmlFor="badge-zoom">Zoom</label>
                    <div className="badge-zoom-control">
                      <button
                        type="button"
                        className="badge-zoom-step"
                        aria-label="Zoom out"
                        disabled={photoCrop.zoom <= 1}
                        onClick={() => updateCrop((prev) => ({ ...prev, zoom: prev.zoom - 0.15 }))}
                      >
                        <ZoomOut size={14} />
                      </button>
                      <input
                        id="badge-zoom"
                        type="range"
                        min="1"
                        max="2.5"
                        step="0.02"
                        value={photoCrop.zoom}
                        onChange={(e) => updateCrop((prev) => ({ ...prev, zoom: Number(e.target.value) }))}
                      />
                      <button
                        type="button"
                        className="badge-zoom-step"
                        aria-label="Zoom in"
                        disabled={photoCrop.zoom >= 2.5}
                        onClick={() => updateCrop((prev) => ({ ...prev, zoom: prev.zoom + 0.15 }))}
                      >
                        <ZoomIn size={14} />
                      </button>
                      <span className="badge-adjust-val">{photoCrop.zoom.toFixed(1)}x</span>
                    </div>
                  </div>
                  {(cropMetrics.maxX > 0.5 || cropMetrics.maxY > 0.5) && (
                    <div className="badge-adjust-axes">
                      {cropMetrics.maxX > 0.5 && (
                        <label className="badge-adjust-axis">
                          <span>Left / Right</span>
                          <input
                            type="range"
                            min={-cropMetrics.maxX}
                            max={cropMetrics.maxX}
                            step="0.5"
                            value={photoCrop.x}
                            aria-label="Adjust horizontal position"
                            onChange={(e) => updateCrop((prev) => ({ ...prev, x: Number(e.target.value) }))}
                          />
                        </label>
                      )}
                      {cropMetrics.maxY > 0.5 && (
                        <label className="badge-adjust-axis">
                          <span>Up / Down</span>
                          <input
                            type="range"
                            min={-cropMetrics.maxY}
                            max={cropMetrics.maxY}
                            step="0.5"
                            value={photoCrop.y}
                            aria-label="Adjust vertical position"
                            onChange={(e) => updateCrop((prev) => ({ ...prev, y: Number(e.target.value) }))}
                          />
                        </label>
                      )}
                    </div>
                  )}
                  <p className="badge-adjust-hint">Tip: Drag directly inside the circle on the preview to position your photo.</p>
                </div>
              )}
            </div>
          </div>
          <div className="badge-step">
            <span className="badge-step-number">02</span>
            <div className="badge-step-content">
              <label htmlFor="badge-name">Add your name</label>
              <p>It will appear on your event badge.</p>
              <input id="badge-name" className="badge-name-input" type="text" value={name} onChange={event => { setName(event.target.value); setError(''); setDownloaded(false); setShareMessage(''); }} placeholder="Your name" maxLength={40} autoComplete="name" />
            </div>
          </div>
          <div className="badge-step">
            <span className="badge-step-number">03</span>
            <div className="badge-step-content">
              <h3>Download your badge</h3>
              <p>Save your personalized {badgeType} badge as a high-res PNG or share it on social media.</p>
              <div className="badge-actions">
                <button type="button" className="cta" onClick={downloadBadge}><Download size={17} />Download badge</button>
                <div className="badge-share-group" role="group" aria-label="Share badge on social media">
                  <button type="button" className="badge-share-btn badge-share-linkedin" onClick={() => shareBadge('linkedin')} aria-label="Share badge on LinkedIn" title="Share on LinkedIn">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" /></svg>
                  </button>
                  <button type="button" className="badge-share-btn badge-share-x" onClick={() => shareBadge('x')} aria-label="Share badge on X" title="Share on X">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
                  </button>
                  <button type="button" className="badge-share-btn badge-share-instagram" onClick={() => shareBadge('instagram')} aria-label="Share badge on Instagram" title="Share on Instagram">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
                  </button>
                </div>
              </div>
              {(shareMessage || downloaded) && <p className="badge-message">{shareMessage || 'Badge downloaded.'}</p>}
              {error && <p className="badge-message badge-error" role="alert">{error}</p>}
            </div>
          </div>
        </div>
        <Reveal enabled={enabled} className="badge-preview-wrap">
          <div className={'badge-preview badge-preview-' + badgeType} aria-label={'Live ' + badgeType + ' badge preview'}>
            <img className="badge-preview-bg" src="/assets/badge-bg-2026.jpg" alt="" aria-hidden="true" />
            <div
              ref={photoFrameRef}
              className={
                'badge-preview-photo' +
                (photoUrl ? ' is-editable' : '') +
                (draggingPhoto ? ' is-dragging' : '')
              }
              onPointerDown={handlePhotoPointerDown}
              onPointerMove={handlePhotoPointerMove}
              onPointerUp={handlePhotoPointerEnd}
              onPointerCancel={handlePhotoPointerEnd}
              title={photoUrl ? 'Drag to position your photo' : undefined}
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Badge photo preview"
                  draggable={false}
                  onLoad={(e) => {
                    const { naturalWidth, naturalHeight } = e.currentTarget;
                    if (naturalWidth && naturalHeight) {
                      const nextNatural = { w: naturalWidth, h: naturalHeight };
                      setPhotoNatural(nextNatural);
                      setPhotoCrop((prev) => clampCrop(prev, nextNatural));
                    }
                  }}
                  style={{
                    width: `${cropMetrics.basePctW * photoCrop.zoom}%`,
                    height: `${cropMetrics.basePctH * photoCrop.zoom}%`,
                    transform: `translate(calc(-50% + ${photoCrop.x}%), calc(-50% + ${photoCrop.y}%))`,
                  }}
                />
              ) : (
                <ImagePlus size={36} aria-hidden="true" />
              )}
            </div>
            <p className="badge-preview-name">{name.trim() || 'Your name here'}</p>
            {badgeType === 'volunteer' && (
              <svg className="badge-preview-ribbon-svg" viewBox="0 0 761 952" aria-hidden="true">
                <rect x="206" y="612" width="349" height="54" rx="2" fill="#fa9b03" />
                <text x="380.5" y="648" textAnchor="middle" fill="#fffdf8" fontFamily="Georgia, 'Times New Roman', serif" fontSize="31" fontWeight="600">I am Volunteering</text>
              </svg>
            )}
          </div>
          <p className="badge-preview-caption">Your {badgeType} badge preview</p>
        </Reveal>
      </div>
    </div>
  </section>;
}

function Gallery({ enabled }) {
  const [filter, setFilter] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const [index, setIndex] = useState(null);
  const dialog = useRef(null);
  const touch = useRef(null);
  const thumbnail = useRef(null);
  const photoFrame = useRef(null);
  const [direction, setDirection] = useState(1);
  const filtered = filter === 'all' ? photos : photos.filter(photo => photo.category === filter);
  const shown = filter === 'all' && !showAll ? filtered.slice(0, 6) : filtered;
  const selected = index === null ? null : shown[index];
  const filters = [['all', 'All moments'], ['sessions', 'Sessions'], ['hands-on', 'Hands-on'], ['community', 'Community'], ['culture', 'Culture'], ['tech-booth', 'Tech booth']];
  useEffect(() => {
    const node = dialog.current;
    if (index !== null && !node.open) {
      node.showModal();
      if (enabled && thumbnail.current && photoFrame.current) {
        const frame = photoFrame.current;
        const to = frame.getBoundingClientRect();
        const from = thumbnail.current;
        frame.animate([
          { transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width},${from.height / to.height})`, opacity: .6 },
          { transform: 'none', opacity: 1 }
        ], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
    }
    if (index === null && node.open) node.close();
  }, [index, enabled]);
  function step(direction) {
    if (shown.length < 2) return;
    setDirection(direction);
    setIndex(value => (value + direction + shown.length) % shown.length);
  }
  return <section id="glimpses" className="site-wrap content-section">
    <SectionHeading eyebrow="GLIMPSES FROM 2025" title="The community" accent="in motion." description="Scenes from AWS Student Community Day Ahmedabad 2025 at Silver Oak University." enabled={enabled} />
    <div className="gallery-filters flex flex-wrap gap-2" role="group" aria-label="Filter past event photos">
      {filters.map(([id, name]) => <button key={id} type="button" className="filter" aria-pressed={filter === id} onClick={() => { setFilter(id); setShowAll(false); setIndex(null); }}>{name}</button>)}
    </div>
    <motion.div className="gallery-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-3" key={filter}>
      {shown.map((photo, i) => <Reveal key={photo.src} enabled={enabled} delay={i % 3 * .065}>
        <button type="button" className="gallery-card" onClick={event => { thumbnail.current = event.currentTarget.querySelector("img").getBoundingClientRect(); setIndex(i); }} aria-label={'View ' + photo.title}>
          <span className="gallery-image"><img src={photo.src} alt={photo.alt} loading="lazy" /><span className="gallery-open"><ArrowUpRight size={20} /></span></span>
          <span className="gallery-copy"><strong>{photo.title}</strong><span>{photo.label}</span></span>
        </button>
      </Reveal>)}
    </motion.div>
    {filter === 'all' && filtered.length > 6 && (
      <div className="mt-6 flex justify-center">
        <button type="button" className="cta secondary" onClick={() => setShowAll(v => !v)}>
          {showAll ? 'Show less' : `View more (${filtered.length - 6} more)`}
          <ChevronDown size={17} style={{ transform: showAll ? 'rotate(180deg)' : undefined, transition: 'transform .22s' }} />
        </button>
      </div>
    )}
    <dialog className="lightbox" ref={dialog} aria-label="Event photo viewer" onClose={() => setIndex(null)} onClick={event => { if (event.target === dialog.current) setIndex(null); }} onKeyDown={event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); step(event.key === 'ArrowLeft' ? -1 : 1); }
    }}>
      {selected && <div className="lightbox-shell">
        <div className="lightbox-top flex justify-between items-center"><span>{index + 1} / {shown.length}</span><button type="button" className="scene-button" aria-label="Close photo viewer" onClick={() => setIndex(null)}><X size={21} /></button></div>
        <div ref={photoFrame} className="lightbox-photo" onTouchCancel={() => { touch.current = null; }} onTouchStart={e => { touch.current = e.touches[0].clientX; }} onTouchEnd={e => { if (touch.current !== null) { const delta = e.changedTouches[0].clientX - touch.current; if (Math.abs(delta) > 45) step(delta < 0 ? 1 : -1); touch.current = null; } }}>
          <AnimatePresence initial={false} custom={direction}>
            <motion.img key={selected.src} src={selected.src} alt={selected.alt}
              variants={{ enter: side => ({ x: side * 44, opacity: 0 }), visible: { x: 0, opacity: 1 }, exit: side => ({ x: -side * 44, opacity: 0 }) }}
              initial={enabled ? 'enter' : false} animate="visible" exit={enabled ? 'exit' : undefined}
              custom={direction} transition={{ duration: enabled ? .25 : 0 }} />
          </AnimatePresence>
        </div>
        <div className="lightbox-bottom flex justify-between items-center gap-4"><div><strong>{selected.title}</strong><p>{selected.caption}</p></div><div className="flex gap-2">
          <button type="button" className="scene-button" aria-label="Previous photo" disabled={shown.length < 2} onClick={() => step(-1)}><ArrowLeft size={16} /></button>
          <button type="button" className="scene-button" aria-label="Next photo" disabled={shown.length < 2} onClick={() => step(1)}><ArrowRight size={16} /></button>
        </div></div>
      </div>}
    </dialog>
  </section>;
}

function CallFor({ enabled }) {
  return (
    <section id="call-for" className="call-section">
      <div className="site-wrap content-section">
        <SectionHeading
          eyebrow="GET INVOLVED"
          title="Be part of the"
          accent="community."
          description="Apply to contribute to AWS Student Community Day Ahmedabad 2026 as a volunteer, speaker, sponsor, campus ambassador, or community partner."
          enabled={enabled}
        />
        <div className="call-grid">
          {callForRoles.map((role, i) => {
            const stopCardFlip = (event) => {
              event.stopPropagation();
            };

            const frontFace = (
              <div className="call-flip-front">
                <div className="call-flip-poster">
                  <img src={role.image} alt={role.title + ' poster'} loading="lazy" />
                </div>
                <div className="call-flip-front-foot">
                  <div className="call-flip-title-row">
                    <h4>{role.title}</h4>
                    <span className="speaker-flip-cue">
                      <RotateCw size={12} aria-hidden="true" /> Flip
                    </span>
                  </div>
                  <a
                    className="cta small call-flip-cta"
                    href={role.href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={stopCardFlip}
                    onPointerDown={stopCardFlip}
                  >
                    {role.cta} <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            );

            const backFace = (
              <div className="speaker-flip-back">
                <img className="speaker-flip-ghost" src={role.image} alt="" aria-hidden="true" loading="lazy" />
                <div className="speaker-flip-back-inner">
                  <div className="speaker-flip-top">
                    <span className="speaker-flip-badge">Open Call</span>
                    <span className="speaker-flip-cue">
                      <RotateCw size={12} aria-hidden="true" /> Back
                    </span>
                  </div>
                  <div className="speaker-flip-back-head">
                    <h4>{role.title}</h4>
                    <p className="speaker-flip-back-role">AWS SCD Ahmedabad 2026</p>
                  </div>
                  <div className="speaker-flip-topic-box">
                    <span>ABOUT THIS ROLE</span>
                    <p className="call-flip-desc">{role.description}</p>
                  </div>
                  <div className="speaker-flip-back-foot call-flip-back-actions">
                    <a
                      className="cta small call-flip-cta"
                      href={role.href}
                      target="_blank"
                      rel="noreferrer"
                      onClick={stopCardFlip}
                      onPointerDown={stopCardFlip}
                    >
                      {role.cta} <ArrowUpRight size={15} />
                    </a>
                  </div>
                </div>
              </div>
            );

            return (
              <Reveal key={role.id} enabled={enabled} delay={(i % 3) * 0.06} className="call-flip-slot">
                <FlipCard
                  front={frontFace}
                  back={backFace}
                  axis="y"
                  flipOnClick
                  draggable
                  tilt
                  tiltMax={10}
                  glare
                  glareOpacity={0.2}
                  hoverScale={1.025}
                  perspective={1100}
                  stiffness={170}
                  damping={20}
                  width="100%"
                  height={390}
                  radius={18}
                  background="#082235"
                  color="#fff1cf"
                  shadow
                  shadowColor="#0b2c43"
                  shadowOpacity={0.35}
                  ariaLabel={`${role.title}. Click or press Enter to flip for details, or open the application form.`}
                />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function QuestionFormSection({ enabled }) {
  const [form, setForm] = useState({ name: '', contact: '', email: '', question: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function updateField(field, value) {
    setError('');
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      await submitQaQuestion(form);
      setSubmitted(true);
      setForm({ name: '', contact: '', email: '', question: '' });
    } catch (err) {
      setError(err?.message || 'Could not submit your question. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="qa" className="qa-section">
      <div className="site-wrap content-section">
        <SectionHeading
          eyebrow="ASK A QUESTION"
          title="Still curious?"
          accent="Ask us directly."
          description="Have a question or something you want to share? Send it here and our team will get back to you."
          enabled={enabled}
        />
        <Reveal enabled={enabled}>
          <div className="qa-form-shell">
            <div className="qa-form-aside">
              <span className="qa-mark" aria-hidden="true">
                <MessageSquarePlus size={24} />
              </span>
              <div>
                <h3>Share your question</h3>
                <p>
                  Ask about sessions, tracks, venue logistics, or participation at AWS Student Community Day Ahmedabad 2026.
                </p>
              </div>
              <div className="qa-form-highlights">
                <span>12 December 2026 · Silver Oak University</span>
                <span>Responses handled by the organizing team</span>
              </div>
            </div>

            {submitted ? (
              <div className="qa-form-success" role="status">
                <CheckCircle2 size={32} aria-hidden="true" />
                <h4>Question received!</h4>
                <p>Thank you for reaching out. Our team has recorded your inquiry.</p>
                <button type="button" className="cta secondary" onClick={() => setSubmitted(false)}>
                  Ask another question
                </button>
              </div>
            ) : (
              <form className="qa-form" onSubmit={handleSubmit} noValidate>
                <div className="qa-form-row">
                  <div className="qa-form-field">
                    <label htmlFor="qa-name">Full Name *</label>
                    <input
                      id="qa-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="Your full name"
                      autoComplete="name"
                      required
                    />
                  </div>
                  <div className="qa-form-field">
                    <label htmlFor="qa-contact">Contact Number *</label>
                    <input
                      id="qa-contact"
                      type="tel"
                      value={form.contact}
                      onChange={(e) => updateField('contact', e.target.value)}
                      placeholder="+91 98765 43210"
                      autoComplete="tel"
                      required
                    />
                  </div>
                </div>

                <div className="qa-form-field">
                  <label htmlFor="qa-email">Email Address *</label>
                  <input
                    id="qa-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="qa-form-field">
                  <label htmlFor="qa-question-input">Question or Message *</label>
                  <textarea
                    id="qa-question-input"
                    rows={4}
                    value={form.question}
                    onChange={(e) => updateField('question', e.target.value)}
                    placeholder="Write what you want to ask or share..."
                    required
                  />
                </div>

                {error && (
                  <p className="qa-form-error" role="alert">
                    {error}
                  </p>
                )}

                <button type="submit" className="cta" disabled={submitting}>
                  <Send size={16} />
                  {submitting ? 'Submitting...' : 'Submit Question'}
                </button>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Venue({ enabled, saveDate }) {
  const questions = [
    ['When and where is the event?', 'Saturday, 12 December 2026, from 08:00 AM to 05:30 PM IST at Aryabhata Auditorium, 5th floor, EB-Block, Silver Oak University, Ahmedabad.'],
    ['Is the schedule available?', 'Yes. The schedule section has all ten activities and their timings.'],
    ['How can I register?', 'Registrations are open on KonfHub. Select Get Ticket in the navigation to open the registration page.'],
    ['What topics will be covered?', 'Explore Behind AWS Scenes, DevSecOps, Quantum, AI Agents, Robotics, and IoT TwinMaker in the technical tracks section.']
  ];
  return <>
    <section id="venue" className="venue-section">
      <div className="site-wrap content-section venue-layout grid items-center gap-8 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="THE VENUE" title="See you at" accent="Silver Oak." enabled={enabled} />
          <Reveal enabled={enabled} delay={.08} className="venue-info">
            <address><MapPin size={21} /><div><strong>Aryabhata Auditorium</strong><br />5th floor, EB-Block<br />Silver Oak University, Ahmedabad, Gujarat</div></address>
            <p className="venue-time flex items-center gap-3"><CalendarDays size={20} />Saturday, 12 December 2026 · 08:00 AM IST</p>
            <div className="flex flex-wrap gap-3"><a href={mapUrl} target="_blank" rel="noreferrer" className="cta">Get directions <ArrowUpRight size={17} /></a><button type="button" className="cta secondary" onClick={saveDate}>Save the date <CalendarDays size={17} /></button></div>
          </Reveal>
        </div>
        <Reveal enabled={enabled} className="campus"><img src={asset('silver-oak-campus.jpg')} alt="Silver Oak University campus in Ahmedabad" loading="lazy" /><span>Silver Oak University</span></Reveal>
      </div>
    </section>
    <section className="site-wrap content-section faq">
      <SectionHeading eyebrow="EVENT FAQ" title="Good to" accent="know." enabled={enabled} />
      <div className="faq-list">{questions.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={19} /></summary><p>{answer}</p></details>)}</div>
    </section>
    <QuestionFormSection enabled={enabled} />
  </>;
}

function PublicSite({ enabled }) {
  const [toast, setToast] = useState(false);
  const [siteContent, setSiteContent] = useState(() => loadSiteContent());
  const toastTimer = useRef(null);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  useEffect(() => subscribeSiteContent(setSiteContent), []);
  function saveDate() {
    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SCD Ahmedabad//Event Calendar//EN', 'BEGIN:VEVENT', 'UID:aws-scd-ahmedabad-2026@silveroak', 'DTSTAMP:' + stamp, 'DTSTART:20261212T023000Z', 'DTEND:20261212T120000Z', 'SUMMARY:AWS Student Community Day Ahmedabad 2026', 'LOCATION:Aryabhata Auditorium\\, 5th floor\\, EB-Block\\, Silver Oak University\\, Ahmedabad', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'AWS-SCD-Ahmedabad-2026.ics';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(false), 3200);
  }
  useEffect(() => {
    const id = location.hash.slice(1);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }));
  }, []);
  return <div id="top"><a className="skip-link" href="#main">Skip to content</a>
    <Header enabled={enabled} />
    <main id="main">
      <Hero enabled={enabled} saveDate={saveDate} />
      <Experience enabled={enabled} />
      <Tracks enabled={enabled} section={siteContent.tracks} />
      <Schedule enabled={enabled} section={siteContent.schedule} />
      <Speakers enabled={enabled} section={siteContent.speakers} />
      <Sponsors enabled={enabled} section={siteContent.sponsors} />
      <Community enabled={enabled} section={siteContent.community} />
      <BadgeCreator enabled={enabled} />
      <Gallery enabled={enabled} />
      <CallFor enabled={enabled} />
      <Venue enabled={enabled} saveDate={saveDate} />
    </main>
    <footer className="site-footer" id="contact">
      <div className="site-wrap footer-shell">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <a className="footer-brand" href="/#top" aria-label="AWS Student Community Day Ahmedabad 2026 home">
              <img className="university-logo" src={asset('silver-oak-logo.png')} alt="Silver Oak University" />
              <span className="brand-divider" />
              <img className="builder-logo" src={asset('aws-builder-logo-2026.png')} alt="AWS Student Builder Group at Silver Oak University" />
            </a>
            <address className="footer-address">
              352/353, Silver Oak University, 370/371, near Bhavik Publication, Gota, Ahmedabad, Gujarat 382481
            </address>
          </div>

          <div className="footer-links-col">
            <h3 className="footer-heading">Quick Links</h3>
            <ul className="footer-links">
              {navigation.map(([id, label]) => (
                <li key={id}><a href={'/#' + id}>{label}</a></li>
              ))}
              <li><a href={registrationUrl} target="_blank" rel="noreferrer">Get Ticket <ArrowUpRight size={14} /></a></li>
            </ul>
          </div>

          <div className="footer-contact-col">
            <h3 className="footer-heading">Contact Team</h3>
            <div className="footer-contact-card">
              <div className="footer-contact-item">
                <strong>Rishi Amrutiya</strong>
                <a href="tel:+916352474784"><Phone size={15} aria-hidden="true" /> +91 63524 74784</a>
              </div>
              <div className="footer-contact-divider" aria-hidden="true" />
              <div className="footer-contact-item">
                <strong>Prince Sabalpara</strong>
                <a href="tel:+918780197250"><Phone size={15} aria-hidden="true" /> +91 87801 97250</a>
              </div>
            </div>
            <a className="footer-email-card" href="mailto:awssbg@silveroakuni.ac.in">
              <Mail size={16} aria-hidden="true" />
              <span>awssbg@silveroakuni.ac.in</span>
            </a>
          </div>

          <div className="footer-social-col">
            <h3 className="footer-heading">Follow Us</h3>
            <div className="footer-socials" aria-label="Social media">
              <a href="https://www.linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" /></svg>
              </a>
              <a href="https://www.instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
              </a>
              <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </a>
            </div>
            <p className="footer-social-copy">Stay connected with us on social media for the latest updates, events, and cloud computing insights!</p>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-legal">
            <span>© 2026 AWS Student Community Day Ahmedabad. All rights reserved.</span>
            <em>Organized by AWS Student Builder Group · Silver Oak University</em>
          </div>
          <a href="#top" className="back-top">Back to top <ArrowUp size={17} /></a>
        </div>
      </div>
    </footer>
    <div className="toast-holder" role="status" aria-live="polite"><AnimatePresence>{toast && <motion.div className="toast" initial={enabled ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: enabled ? .2 : 0 }}>Calendar file downloaded</motion.div>}</AnimatePresence></div>
    <ScdBot enabled={enabled} />
  </div>;
}

function App() {
  const enabled = !useReducedMotion();
  const [adminView, setAdminView] = useState(isAdminPath);
  useEffect(() => {
    document.documentElement.dataset.motion = enabled ? 'on' : 'off';
  }, [enabled]);
  useEffect(() => {
    const syncRoute = () => {
      const isAdscd = isAdminPath();
      if (!isAdscd && window.location.pathname !== '/') {
        window.history.replaceState(null, '', '/' + window.location.search + window.location.hash);
      }
      setAdminView(isAdscd);
    };
    syncRoute();
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);
  return <MotionConfig reducedMotion={enabled ? 'never' : 'always'}>
    {adminView ? (
      <Suspense fallback={<div className="admin-loading">Loading admin console...</div>}>
        <AdminPanel enabled={enabled} />
      </Suspense>
    ) : (
      <PublicSite enabled={enabled} />
    )}
  </MotionConfig>;
}

createRoot(document.getElementById('root')).render(<App />);
