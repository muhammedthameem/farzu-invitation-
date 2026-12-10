import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

const Branch3D = ({
  src,
  side,
  topClass,
  sizeClass,
  mirror = false,
  rotateRest = 0,
  yOffset = [-30, 30],
  ryRange = [16, -12],
}) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 65,
    damping: 22,
    restDelta: 0.001,
  });

  const y = useTransform(smooth, [0, 1], yOffset);
  const rotateY = useTransform(smooth, [0, 1], ryRange);
  const rotateX = useTransform(smooth, [0, 1], [-7, 7]);
  const rotateZ = useTransform(smooth, [0, 1], [rotateRest - 4, rotateRest + 4]);
  const opacity = useTransform(smooth, [0, 0.15, 0.85, 1], [0.35, 0.9, 0.9, 0.45]);

  const isLeft = side === 'left';

  return (
    <div
      ref={ref}
      className={`absolute ${isLeft ? 'left-0' : 'right-0'} ${topClass} pointer-events-none z-10`}
      style={{ perspective: '1200px' }}
      aria-hidden="true"
    >
      <motion.div
        style={{
          y,
          rotateY,
          rotateX,
          rotateZ,
          opacity,
          transformOrigin: isLeft ? 'left center' : 'right center',
          transformStyle: 'preserve-3d',
          willChange: 'transform, opacity',
        }}
      >
        <img
          src={src}
          alt=""
          className={`${sizeClass} object-contain drop-shadow-[0_10px_18px_rgba(91,57,4,0.14)] select-none`}
          style={mirror ? { transform: 'scaleX(-1)' } : undefined}
        />
      </motion.div>
    </div>
  );
};

const FloralScroll3D = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10" aria-hidden="true">
      {/* Upper branches flanking the date & invitation intro */}
      <Branch3D
        src="/flower-2.webp"
        side="left"
        topClass="top-[108vh]"
        sizeClass="w-28 sm:w-36 md:w-52 lg:w-64 opacity-85"
        rotateRest={-6}
        yOffset={[-24, 34]}
        ryRange={[-18, 12]}
      />
      <Branch3D
        src="/flower-1.webp"
        side="right"
        topClass="top-[116vh]"
        sizeClass="w-28 sm:w-36 md:w-52 lg:w-64 opacity-85"
        rotateRest={6}
        yOffset={[-34, 24]}
        ryRange={[18, -12]}
      />

      {/* Mid-page trailing floral branches flanking the countdown & couple */}
      <Branch3D
        src="/flower-1.webp"
        side="left"
        mirror
        topClass="top-[205vh]"
        sizeClass="w-24 sm:w-32 md:w-44 lg:w-56 opacity-80"
        rotateRest={8}
        yOffset={[28, -28]}
        ryRange={[-16, 14]}
      />
      <Branch3D
        src="/flower-2.webp"
        side="right"
        mirror
        topClass="top-[225vh]"
        sizeClass="w-24 sm:w-32 md:w-44 lg:w-56 opacity-80"
        rotateRest={-8}
        yOffset={[-28, 28]}
        ryRange={[16, -14]}
      />

      {/* Lower branches flanking the location & closing blessing */}
      <Branch3D
        src="/flower-2.webp"
        side="left"
        topClass="top-[325vh]"
        sizeClass="w-28 sm:w-36 md:w-48 lg:w-60 opacity-85"
        rotateRest={-4}
        yOffset={[26, -24]}
        ryRange={[-15, 12]}
      />
      <Branch3D
        src="/flower-1.webp"
        side="right"
        topClass="top-[340vh]"
        sizeClass="w-28 sm:w-36 md:w-48 lg:w-60 opacity-85"
        rotateRest={4}
        yOffset={[-24, 26]}
        ryRange={[15, -12]}
      />
    </div>
  );
};

export default FloralScroll3D;
