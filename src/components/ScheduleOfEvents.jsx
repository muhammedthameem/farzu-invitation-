import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

const ScheduleOfEvents = () => {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 22,
    restDelta: 0.001,
  });

  const flowerTopY = useTransform(smoothProgress, [0, 1], [-20, 20]);
  const flowerTopRY = useTransform(smoothProgress, [0, 1], [14, -10]);
  const flowerTopRX = useTransform(smoothProgress, [0, 1], [-6, 8]);

  const flowerBottomY = useTransform(smoothProgress, [0, 1], [20, -20]);
  const flowerBottomRY = useTransform(smoothProgress, [0, 1], [-14, 10]);
  const flowerBottomRX = useTransform(smoothProgress, [0, 1], [8, -6]);

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div
      ref={sectionRef}
      className="relative z-40 w-full flex flex-col items-center my-16 px-4"
      style={{ paddingTop: '34px', paddingBottom: '24px', perspective: '1200px' }}
    >
      {/* Background Image Container (clipped) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          alt="Background"
          className="absolute left-[50%] -translate-x-[50%] w-[100vw] object-cover object-top"
          src="/bg-in.png"
          style={{ minHeight: '462px', top: '0' }}
        />
      </div>

      {/* 3D Scroll-Driven Edge-Anchored Flower Branches */}
      <motion.img
        src="/flower-1.webp"
        alt="Flower Deco"
        style={{
          y: flowerTopY,
          rotateY: flowerTopRY,
          rotateX: flowerTopRX,
          transformOrigin: 'right center',
          transformStyle: 'preserve-3d',
        }}
        className="absolute -top-[110px] right-0 w-32 md:w-48 lg:w-56 z-10 pointer-events-none drop-shadow-md object-contain opacity-90 translate-x-4"
      />
      <motion.img
        src="/flower-2.webp"
        alt="Flower Deco"
        style={{
          y: flowerBottomY,
          rotateY: flowerBottomRY,
          rotateX: flowerBottomRX,
          transformOrigin: 'left center',
          transformStyle: 'preserve-3d',
        }}
        className="absolute -bottom-[54px] left-0 w-32 md:w-48 lg:w-56 z-10 pointer-events-none drop-shadow-md object-contain opacity-90 -translate-x-4 translate-y-4"
      />

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        transition={{ staggerChildren: 0.18 }}
        className="relative z-20 flex flex-col items-center text-center max-w-lg mx-auto py-6"
      >
        <motion.p
          variants={itemVariants}
          transition={{ duration: 0.7 }}
          className="text-2xl md:text-3xl font-normal text-[#B48C3D] mb-6"
          style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}
        >
          &ldquo;Insha Allah&rdquo;
        </motion.p>

        <motion.div
          variants={itemVariants}
          transition={{ duration: 0.7 }}
          className="mb-8"
          style={{ fontFamily: "'Ovo', serif" }}
        >
          <p className="text-lg md:text-xl font-normal text-gray-700">Saturday</p>
          <p className="text-2xl md:text-3xl font-normal text-[#B48C3D] mt-1">2 January 2027</p>
          <p className="text-sm md:text-base text-gray-600 mt-1">(24 Rajab 1448)</p>
        </motion.div>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="w-24 h-px bg-[#B48C3D]/40 mb-8 origin-center"
        />

        <motion.div variants={itemVariants} transition={{ duration: 0.7 }}>
          <h2
            className="text-3xl md:text-4xl font-normal text-[#B48C3D] mb-2"
            style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}
          >
            Nikkah
          </h2>
          <p className="text-base text-gray-600 italic" style={{ fontFamily: "'Ovo', serif" }}>
            between
          </p>
          <p className="text-lg md:text-xl font-normal text-gray-700 mt-1" style={{ fontFamily: "'Ovo', serif" }}>
            11.00 a.m. - 12.00 p.m.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ScheduleOfEvents;
