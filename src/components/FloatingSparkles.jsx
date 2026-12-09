import React from 'react';
import { motion } from 'framer-motion';

const SPARKLES = [
  { id: 1, left: '8%', top: '18%', size: 6, duration: 7.5, delay: 0 },
  { id: 2, left: '18%', top: '62%', size: 4, duration: 9, delay: 1.2 },
  { id: 3, left: '28%', top: '34%', size: 5, duration: 8, delay: 2.4 },
  { id: 4, left: '42%', top: '78%', size: 4, duration: 10, delay: 0.8 },
  { id: 5, left: '56%', top: '22%', size: 6, duration: 8.5, delay: 1.8 },
  { id: 6, left: '68%', top: '52%', size: 5, duration: 7.2, delay: 0.4 },
  { id: 7, left: '78%', top: '28%', size: 4, duration: 9.5, delay: 2.9 },
  { id: 8, left: '88%', top: '70%', size: 6, duration: 8.2, delay: 1.5 },
  { id: 9, left: '12%', top: '86%', size: 5, duration: 9.2, delay: 2.1 },
  { id: 10, left: '92%', top: '40%', size: 4, duration: 7.8, delay: 0.6 },
  { id: 11, left: '35%', top: '12%', size: 5, duration: 8.8, delay: 3.2 },
  { id: 12, left: '63%', top: '88%', size: 5, duration: 9.6, delay: 1.1 },
];

const FloatingSparkles = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-20 overflow-hidden" aria-hidden="true">
      {SPARKLES.map((s) => (
        <motion.span
          key={s.id}
          className="absolute rounded-full"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            background: 'radial-gradient(circle, #f6c54e 0%, #B48C3D 65%, transparent 100%)',
            boxShadow: '0 0 8px rgba(218, 185, 112, 0.55)',
          }}
          animate={{
            y: [0, -36, 0],
            x: [0, s.id % 2 === 0 ? 10 : -10, 0],
            opacity: [0.15, 0.65, 0.15],
            scale: [0.8, 1.25, 0.8],
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

export default FloatingSparkles;
