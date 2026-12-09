import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const ScratchCard = ({ value, label, onReveal }) => {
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

    // Metallic warm beige & rose-champagne foil coating
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#f5ebdc');
    grad.addColorStop(0.35, '#e8d4bc');
    grad.addColorStop(0.55, '#eedbc4');
    grad.addColorStop(1, '#d8b79b');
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
    <div className="flex flex-col items-center">
      <div
        className={`relative w-[92px] h-[92px] sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-xl border border-[#7B1E26]/25 shadow-[0_4px_14px_rgba(123,30,38,0.12)] overflow-hidden select-none transition-transform duration-300 ${
          isRevealed ? 'scale-[1.03]' : ''
        }`}
      >
        {/* Revealed Date Face */}
        <div
          className="absolute inset-0 flex items-center justify-center px-2 text-center"
          style={{
            background: 'radial-gradient(circle at center, #fffdf9 35%, #f6ebdc 78%, #ebd5bd 100%)',
            fontFamily: "'Ovo', serif",
          }}
        >
          <span
            className={`${
              value.length > 4 ? 'text-lg sm:text-2xl' : 'text-2xl sm:text-3xl'
            } text-[#7B1E26] tracking-wide`}
          >
            {value}
          </span>
        </div>

        {/* Scratchable Foil Layer */}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`absolute inset-0 w-full h-full cursor-pointer touch-none transition-opacity duration-500 ${
            isRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        />
      </div>

      <span
        className="mt-2.5 text-[10px] sm:text-xs tracking-[0.28em] uppercase text-[#7A4448]"
        style={{ fontFamily: "'Ovo', serif" }}
      >
        {label}
      </span>
    </div>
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
        className="text-4xl md:text-5xl text-[#7B1E26] mb-2"
        style={{ fontFamily: "'Pinyon Script', cursive" }}
      >
        The Date
      </h2>

      <p
        className="text-sm sm:text-base text-[#5C3A3D] mb-8 flex items-center justify-center gap-2"
        style={{ fontFamily: "'Ovo', serif" }}
      >
        <span className="text-[#9E2A35] text-xs">&#10022;</span>
        <span>
          {revealedCount === cards.length ? 'Save the date' : 'Scratch to reveal the date'}
        </span>
        <span className="text-[#9E2A35] text-xs">&#10022;</span>
      </p>

      <div className="flex items-center justify-center gap-3 sm:gap-5 md:gap-7">
        {cards.map((card) => (
          <ScratchCard
            key={card.label}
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
