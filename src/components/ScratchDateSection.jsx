import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const ScratchCard = ({ value, label, index, onReveal }) => {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const strokeStepsRef = useRef(0);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const size = canvas.offsetWidth || 112;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    // Metallic champagne-gold foil coating
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#f3e5cb');
    grad.addColorStop(0.35, '#dfC496');
    grad.addColorStop(0.55, '#ebd8b3');
    grad.addColorStop(1, '#d3b27c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle sheen streaks
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    for (let i = -size; i < size * 2; i += 10) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size * 0.5, size);
      ctx.stroke();
    }
    ctx.restore();

    // Subtle inner highlight border
    ctx.strokeStyle = 'rgba(255, 252, 245, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, size - 4, size - 4);
  }, []);

  const getLocalPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const scratchAt = (from, to) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = canvas.width / (canvas.offsetWidth || 112);
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 24;

    ctx.beginPath();
    if (from) {
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } else {
      ctx.arc(to.x, to.y, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const checkRevealProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let sampled = 0;

    // Sample every 4th pixel along both axes for fast progress estimation
    for (let y = 0; y < height; y += 4) {
      for (let x = 0; x < width; x += 4) {
        const alpha = data[(y * width + x) * 4 + 3];
        sampled++;
        if (alpha < 128) cleared++;
      }
    }

    if (sampled > 0 && cleared / sampled >= 0.42) {
      setIsRevealed(true);
      if (onReveal) onReveal();
    }
  };

  const handlePointerDown = (e) => {
    if (isRevealed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getLocalPoint(e);
    lastPointRef.current = pt;
    scratchAt(null, pt);
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || isRevealed) return;
    const pt = getLocalPoint(e);
    scratchAt(lastPointRef.current, pt);
    lastPointRef.current = pt;

    strokeStepsRef.current += 1;
    if (strokeStepsRef.current % 6 === 0) {
      checkRevealProgress();
    }
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    checkRevealProgress();
  };

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 26,
        scale: 0.92,
        rotateX: 28,
        rotateY: index === 0 ? -14 : index === 2 ? 14 : 0,
      }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotateX: 0, rotateY: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.75, delay: index * 0.14, ease: 'easeOut' }}
      whileHover={
        !isRevealed
          ? { y: -6, rotateX: 8, rotateY: index === 0 ? 6 : index === 2 ? -6 : 0 }
          : undefined
      }
      style={{ transformStyle: 'preserve-3d' }}
      className="flex flex-col items-center"
    >
      <motion.div
        animate={isRevealed ? { scale: [1, 1.08, 1.03] } : { scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className={`relative w-[92px] h-[92px] sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-xl border border-[#d6be96] overflow-hidden select-none transition-shadow duration-500 ${
          isRevealed
            ? 'shadow-[0_6px_22px_rgba(180,140,61,0.28)] ring-1 ring-[#dab970]/60'
            : 'shadow-[0_4px_14px_rgba(180,140,61,0.12)]'
        }`}
      >
        {/* Revealed Date Face */}
        <div
          className="absolute inset-0 flex items-center justify-center px-2 text-center"
          style={{
            background: 'radial-gradient(circle at center, #fffdf9 35%, #f5ebd8 78%, #e8d4b0 100%)',
            fontFamily: "'Ovo', serif",
          }}
        >
          <span
            className={`${
              value.length > 4 ? 'text-lg sm:text-2xl' : 'text-2xl sm:text-3xl'
            } text-[#7a5c2e] tracking-wide`}
          >
            {value}
          </span>
        </div>

        {/* Subtle Shimmer Sweep Hint before reveal */}
        {!isRevealed && (
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-10"
            style={{
              background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.42) 50%, transparent 70%)',
            }}
            animate={{ x: ['-120%', '140%'] }}
            transition={{ duration: 2.6, delay: index * 0.4, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
          />
        )}

        {/* Scratchable Foil Layer */}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative z-20 w-full h-full cursor-pointer touch-none transition-opacity duration-500 ${
            isRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        />
      </motion.div>

      <span
        className="mt-2.5 text-[10px] sm:text-xs tracking-[0.28em] uppercase text-[#8a7050]"
        style={{ fontFamily: "'Ovo', serif" }}
      >
        {label}
      </span>
    </motion.div>
  );
};

const ScratchDateSection = () => {
  const [revealedCount, setRevealedCount] = useState(0);

  const cards = [
    { value: '02', label: 'DAY' },
    { value: 'January', label: 'MONTH' },
    { value: '2027', label: 'YEAR' },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8 }}
      className="relative z-20 w-full pt-16 pb-28 md:pt-20 md:pb-40 lg:pb-48 px-4 flex flex-col items-center text-center"
    >
      <h2
        className="text-4xl md:text-5xl text-[#7a5c2e] mb-2"
        style={{ fontFamily: "'Pinyon Script', cursive" }}
      >
        The Date
      </h2>

      <p
        className="text-sm sm:text-base text-[#7a6242] mb-8 flex items-center justify-center gap-2"
        style={{ fontFamily: "'Ovo', serif" }}
      >
        <motion.span
          animate={{ rotate: [0, 180, 360], scale: [1, 1.25, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="text-[#c59b43] text-xs inline-block"
        >
          &#10022;
        </motion.span>
        <span>
          {revealedCount === cards.length ? 'Save the date — 2 January 2027' : 'Scratch to reveal the date'}
        </span>
        <motion.span
          animate={{ rotate: [0, -180, -360], scale: [1, 1.25, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="text-[#c59b43] text-xs inline-block"
        >
          &#10022;
        </motion.span>
      </p>

      <div
        className="flex items-center justify-center gap-3 sm:gap-5 md:gap-7"
        style={{ perspective: '1000px' }}
      >
        {cards.map((card, index) => (
          <ScratchCard
            key={card.label}
            index={index}
            value={card.value}
            label={card.label}
            onReveal={() => setRevealedCount((c) => c + 1)}
          />
        ))}
      </div>
    </motion.section>
  );
};

export default ScratchDateSection;
