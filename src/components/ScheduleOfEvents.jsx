import React from 'react';
import { motion } from 'framer-motion';

const ScheduleOfEvents = () => {
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div
      className="relative z-40 w-full flex flex-col items-center my-16 px-4"
      style={{ paddingTop: '34px', paddingBottom: '24px' }}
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

      {/* Flower Decorations (unclipped) */}
      <img
        src="/flower-1.webp"
        alt="Flower Deco"
        className="absolute -top-[110px] right-0 w-32 md:w-48 lg:w-56 z-10 pointer-events-none drop-shadow-md object-contain opacity-90 translate-x-4"
      />
      <img
        src="/flower-2.webp"
        alt="Flower Deco"
        className="absolute -bottom-[54px] left-0 w-32 md:w-48 lg:w-56 z-10 pointer-events-none drop-shadow-md object-contain opacity-90 -translate-x-4 translate-y-4"
      />

      <motion.div
        variants={itemVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7 }}
        className="relative z-20 flex flex-col items-center text-center max-w-lg mx-auto py-6"
      >
        <p
          className="text-2xl md:text-3xl font-normal text-[#7B1E26] mb-6"
          style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}
        >
          &ldquo;Insha Allah&rdquo;
        </p>

        <div className="mb-8" style={{ fontFamily: "'Ovo', serif" }}>
          <p className="text-lg md:text-xl font-normal text-[#4A1C1F]">Saturday</p>
          <p className="text-2xl md:text-3xl font-normal text-[#7B1E26] mt-1">2 January 2027</p>
          <p className="text-sm md:text-base text-[#5C3A3D] mt-1">(24 Rajab 1448)</p>
        </div>

        <div className="w-24 h-px bg-[#7B1E26]/35 mb-8" />

        <div>
          <h2
            className="text-3xl md:text-4xl font-normal text-[#7B1E26] mb-2"
            style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}
          >
            Nikkah
          </h2>
          <p className="text-base text-[#8C3B42] italic" style={{ fontFamily: "'Ovo', serif" }}>
            between
          </p>
          <p className="text-lg md:text-xl font-normal text-[#4A1C1F] mt-1" style={{ fontFamily: "'Ovo', serif" }}>
            11.00 a.m. - 12.00 p.m.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default ScheduleOfEvents;
