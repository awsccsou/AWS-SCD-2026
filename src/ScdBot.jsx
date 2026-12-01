import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';

const BOT_MESSAGES = [
  '12 Dec 2026 · AWS Student Community Day at Silver Oak University! ☁️',
  '6 Technical Tracks: Behind AWS, DevSecOps, Quantum, AI Agents, Robotics & IoT TwinMaker! 🚀',
  'Visit the Student Builder Zone from 03:45 PM to see live projects! 🛠️',
  'Venue: Aryabhata Auditorium, 5th Floor, EB-Block, Silver Oak University. 📍',
  'Morning starts at 08:00 AM IST with Registration & Breakfast! ☕',
  'Don’t miss the Quiz at 12:00 PM and Swags & High Tea at 05:15 PM! 🎁',
  'Click me for more event tips! ⚡',
];

const TRICKS = ['spin', 'jump', 'dance', 'dash', 'wave'];

export function ScdBot({ enabled }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [trick, setTrick] = useState('walk');

  useEffect(() => {
    if (!enabled) return;

    let trickTimer;
    let resetTimer;
    const scheduleTrick = () => {
      trickTimer = window.setTimeout(() => {
        const nextTrick = TRICKS[Math.floor(Math.random() * TRICKS.length)];
        setTrick(nextTrick);
        resetTimer = window.setTimeout(() => {
          setTrick('walk');
          scheduleTrick();
        }, nextTrick === 'dash' ? 950 : 1250);
      }, 2200 + Math.random() * 2000);
    };

    scheduleTrick();
    return () => {
      window.clearTimeout(trickTimer);
      window.clearTimeout(resetTimer);
    };
  }, [enabled]);

  function handleClick() {
    if (!open) {
      setOpen(true);
    } else {
      setIndex((prev) => (prev + 1) % BOT_MESSAGES.length);
    }
  }

  return (
    <div
      className={`scd-bot-root trick-${trick}`}
    >
      {/*
      <AnimatePresence mode="wait">
        {open && (
          <motion.div
            key="bubble"
            className="scd-bot-bubble is-above is-right"
            role="status"
            aria-live="polite"
            initial={enabled ? { opacity: 0, scale: 0.92, y: 6 } : false}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={enabled ? { opacity: 0, scale: 0.92, y: 6 } : undefined}
            transition={{ duration: enabled ? 0.2 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="scd-bot-bubble-head">
              <span className="scd-bot-badge">
                <Sparkles size={13} aria-hidden="true" />
                SCD BOT
              </span>
              <button
                type="button"
                className="scd-bot-close"
                aria-label="Close bot message"
                onClick={() => setOpen(false)}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
            <motion.p
              key={index}
              className="scd-bot-message"
              initial={enabled ? { opacity: 0, y: 4 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: enabled ? 0.18 : 0 }}
            >
              {BOT_MESSAGES[index]}
            </motion.p>
            <div className="scd-bot-bubble-foot">
              <span>Click bot for next tip</span>
              <span>{index + 1} / {BOT_MESSAGES.length}</span>
            </div>
            <span className="scd-bot-tail" aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>
      */}

      <button
        type="button"
        className="scd-bot-avatar"
        aria-label="SCD Bot mascot."
      >
        <span className="scd-bot-shadow" aria-hidden="true" />
        <span className="scd-bot-sparks" aria-hidden="true">
          <i /><i /><i />
        </span>
        <svg
          className="scd-bot-svg"
          viewBox="0 0 96 96"
          fill="none"
          aria-hidden="true"
        >
          {/* Antenna */}
          <path d="M48 11V18" stroke="#0b2c43" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="48" cy="9" r="4.5" fill="#f7941d" stroke="#0b2c43" strokeWidth="2.5" />

          {/* Ear pods */}
          <rect x="13" y="30" width="9" height="18" rx="4.5" fill="#f7941d" stroke="#0b2c43" strokeWidth="2.8" />
          <rect x="74" y="30" width="9" height="18" rx="4.5" fill="#f7941d" stroke="#0b2c43" strokeWidth="2.8" />

          {/* Head */}
          <rect x="20" y="18" width="56" height="40" rx="18" fill="#fff8e7" stroke="#0b2c43" strokeWidth="3" />
          {/* Visor */}
          <rect x="26" y="24" width="44" height="27" rx="12" fill="#0b2c43" />
          {/* Happy glowing eyes */}
          <path d="M35 37C36.5 33.5 40.5 33.5 42 37" stroke="#ffbe5c" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M54 37C55.5 33.5 59.5 33.5 61 37" stroke="#ffbe5c" strokeWidth="3.2" strokeLinecap="round" />
          {/* Cute smile */}
          <path d="M44 43C46.5 45.5 49.5 45.5 52 43" stroke="#f7941d" strokeWidth="2.6" strokeLinecap="round" />
          {/* Visor highlight */}
          <path d="M32 28H42" stroke="#ffffff38" strokeWidth="2.2" strokeLinecap="round" />

          {/* Left waving arm */}
          <g className="scd-bot-arm-left">
            <path d="M25 63L14 53" stroke="#fff8e7" strokeWidth="8" strokeLinecap="round" />
            <path d="M25 63L14 53" stroke="#0b2c43" strokeWidth="3" strokeLinecap="round" />
            <circle cx="13" cy="52" r="4.5" fill="#f7941d" stroke="#0b2c43" strokeWidth="2.5" />
          </g>

          {/* Right arm */}
          <g className="scd-bot-arm-right">
            <path d="M71 63L79 71" stroke="#fff8e7" strokeWidth="8" strokeLinecap="round" />
            <path d="M71 63L79 71" stroke="#0b2c43" strokeWidth="3" strokeLinecap="round" />
            <circle cx="80" cy="72" r="4.2" fill="#f7941d" stroke="#0b2c43" strokeWidth="2.5" />
          </g>

          {/* Body */}
          <rect x="29" y="59" width="38" height="24" rx="11" fill="#fff8e7" stroke="#0b2c43" strokeWidth="3" />
          {/* Chest core */}
          <rect x="40" y="64" width="16" height="13" rx="4" fill="#0b2c43" />
          <rect x="44" y="67.5" width="8" height="6" rx="2" fill="#f7941d" />

          {/* Boots */}
          <rect className="scd-bot-foot-left" x="31" y="81" width="13" height="8" rx="4" fill="#f7941d" stroke="#0b2c43" strokeWidth="2.8" />
          <rect className="scd-bot-foot-right" x="52" y="81" width="13" height="8" rx="4" fill="#f7941d" stroke="#0b2c43" strokeWidth="2.8" />
        </svg>
      </button>
    </div>
  );
}
