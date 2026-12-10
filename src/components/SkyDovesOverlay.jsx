import React from 'react';
import { motion } from 'framer-motion';

const Pigeon = ({ sizeClass = 'w-9 h-9', flapDuration = 0.55, opacity = 0.85 }) => (
  <svg
    viewBox="0 0 80 60"
    className={sizeClass}
    style={{ opacity, filter: 'drop-shadow(0 3px 6px rgba(91, 57, 4, 0.16))' }}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Back / far wing */}
    <motion.path
      d="M39 31C32 18 22 10 13 8C18 16 24 24 34 32Z"
      fill="#e8d8c4"
      style={{ transformOrigin: '37px 31px' }}
      animate={{ scaleY: [1, -0.55, 1], rotate: [-4, 14, -4] }}
      transition={{ duration: flapDuration, repeat: Infinity, ease: 'easeInOut' }}
    />
    {/* Tail */}
    <path d="M26 35L11 39L16 33L27 32Z" fill="#efe3d3" />
    {/* Body & head */}
    <path
      d="M25 34C31 30 41 29 48 31C52 32 55 30 58 29C60 28 63 29 64 31C62 32 60 33 58 34C54 37 45 40 35 38C30 37 27 36 25 34Z"
      fill="#fffaf2"
    />
    {/* Front / near wing */}
    <motion.path
      d="M42 32C37 16 27 6 16 4C21 14 27 24 36 33Z"
      fill="#fffdf8"
      style={{ transformOrigin: '39px 32px' }}
      animate={{ scaleY: [1, -0.7, 1], rotate: [2, -16, 2] }}
      transition={{ duration: flapDuration, repeat: Infinity, ease: 'easeInOut' }}
    />
  </svg>
);

const FLOCK = [
  {
    id: 'p1',
    sizeClass: 'w-8 h-6 md:w-10 md:h-8',
    flapDuration: 0.48,
    opacity: 0.88,
    startX: '-12vw',
    midX: '48vw',
    endX: '112vw',
    startY: '42%',
    midY: '26%',
    endY: '14%',
    duration: 13,
    delay: 0,
    scale: [0.9, 1.05, 0.72],
  },
  {
    id: 'p2',
    sizeClass: 'w-7 h-5 md:w-9 md:h-7',
    flapDuration: 0.54,
    opacity: 0.8,
    startX: '-16vw',
    midX: '42vw',
    endX: '110vw',
    startY: '48%',
    midY: '32%',
    endY: '18%',
    duration: 15,
    delay: 2.8,
    scale: [0.85, 0.96, 0.68],
  },
  {
    id: 'p3',
    sizeClass: 'w-6 h-5 md:w-8 md:h-6',
    flapDuration: 0.44,
    opacity: 0.74,
    startX: '-10vw',
    midX: '52vw',
    endX: '114vw',
    startY: '34%',
    midY: '21%',
    endY: '10%',
    duration: 14,
    delay: 6.2,
    scale: [0.78, 0.88, 0.6],
  },
  {
    id: 'p4',
    sizeClass: 'w-7 h-5 md:w-9 md:h-7',
    flapDuration: 0.52,
    opacity: 0.82,
    startX: '-14vw',
    midX: '46vw',
    endX: '112vw',
    startY: '52%',
    midY: '36%',
    endY: '22%',
    duration: 16,
    delay: 9.4,
    scale: [0.82, 0.95, 0.66],
  },
];

const CLOUDS = [
  {
    id: 'c1',
    top: '6%',
    widthClass: 'w-[75vw] md:w-[46vw] h-32 md:h-44',
    xRange: ['-20%', '18%', '-20%'],
    duration: 28,
    opacity: 0.72,
  },
  {
    id: 'c2',
    top: '18%',
    widthClass: 'w-[85vw] md:w-[54vw] h-36 md:h-52',
    xRange: ['35%', '-12%', '35%'],
    duration: 34,
    opacity: 0.65,
  },
  {
    id: 'c3',
    top: '34%',
    widthClass: 'w-[70vw] md:w-[44vw] h-28 md:h-40',
    xRange: ['-10%', '30%', '-10%'],
    duration: 26,
    opacity: 0.58,
  },
  {
    id: 'c4',
    top: '46%',
    widthClass: 'w-[80vw] md:w-[50vw] h-28 md:h-44',
    xRange: ['40%', '-5%', '40%'],
    duration: 32,
    opacity: 0.52,
  },
];

const CloudBank = ({ cloud }) => (
  <motion.div
    className={`absolute left-0 pointer-events-none ${cloud.widthClass}`}
    style={{ top: cloud.top, opacity: cloud.opacity }}
    animate={{ x: cloud.xRange }}
    transition={{ duration: cloud.duration, repeat: Infinity, ease: 'easeInOut' }}
  >
    <div
      className="relative w-full h-full"
      style={{ filter: 'blur(18px)' }}
    >
      <div
        className="absolute left-[10%] bottom-[10%] w-[52%] h-[68%] rounded-full"
        style={{ background: 'radial-gradient(circle at 45% 45%, rgba(255,253,249,0.92) 0%, rgba(247,242,235,0.5) 60%, transparent 100%)' }}
      />
      <div
        className="absolute left-[32%] top-[4%] w-[46%] h-[78%] rounded-full"
        style={{ background: 'radial-gradient(circle at 50% 40%, rgba(255,255,255,0.95) 0%, rgba(244,240,234,0.55) 62%, transparent 100%)' }}
      />
      <div
        className="absolute right-[8%] bottom-[14%] w-[48%] h-[64%] rounded-full"
        style={{ background: 'radial-gradient(circle at 55% 50%, rgba(255,252,246,0.88) 0%, rgba(242,237,230,0.45) 62%, transparent 100%)' }}
      />
    </div>
  </motion.div>
);

const SkyDovesOverlay = ({ active }) => {
  if (!active) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.4, ease: 'easeInOut' }}
      className="absolute inset-0 overflow-hidden pointer-events-none z-10"
      aria-hidden="true"
    >
      {/* Subtle sky tint to keep depth & cloud contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(196, 216, 234, 0.34) 0%, rgba(226, 232, 238, 0.22) 45%, rgba(249, 240, 224, 0) 100%)',
        }}
      />

      {/* Multi-layered drifting sunlit clouds */}
      {CLOUDS.map((cloud) => (
        <CloudBank key={cloud.id} cloud={cloud} />
      ))}

      {/* Continuously gliding pigeons */}
      {FLOCK.map((bird) => (
        <motion.div
          key={bird.id}
          className="absolute"
          style={{ top: bird.startY }}
          initial={{ x: bird.startX, y: 0, scale: bird.scale[0] }}
          animate={{
            x: [bird.startX, bird.midX, bird.endX],
            y: ['0vh', '-10vh', '-20vh'],
            scale: bird.scale,
          }}
          transition={{
            duration: bird.duration,
            delay: bird.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <Pigeon
            sizeClass={bird.sizeClass}
            flapDuration={bird.flapDuration}
            opacity={bird.opacity}
          />
        </motion.div>
      ))}
    </motion.div>
  );
};

export default SkyDovesOverlay;
