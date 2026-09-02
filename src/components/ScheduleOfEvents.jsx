import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const ScheduleOfEvents = () => {
  const timelineRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 80%", "end 20%"]
  });
  // Use a function to output a valid calc string that Framer Motion can apply directly to top
  const roseTop = useTransform(scrollYProgress, pos => `calc(${pos * 100}% + ${24 - pos * 48}px)`);
  const events = [
    { time: '5 PM', title: 'Guest Arrival' },
    { time: '6 PM', title: 'Nikkah Ceremony' },
    { time: '7 PM', title: 'Mocktail Hour' },
    { time: '8 PM', title: 'Dinner' }
  ];

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div 
      className="relative z-40 w-full flex flex-col items-center my-16 px-4" 
      style={{ paddingTop: '34px', paddingBottom: '10px' }}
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

      {/* Decorative top elements */}
      <div className="relative z-20 flex justify-center items-center w-full max-w-lg gap-4">
        <h2 className="text-4xl md:text-5xl text-[#B48C3D] text-center" style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}>
          Schedule of Events
        </h2>
      </div>

      {/* Timeline */}
      <div ref={timelineRef} className="relative w-full max-w-md mx-auto mt-8">
        {/* Center Line */}
        <div className="absolute left-1/2 top-6 bottom-6 w-px bg-[#B48C3D] opacity-40 -translate-x-1/2"></div>
        
        {/* Animated Rose */}
        <motion.div 
          className="absolute left-1/2 z-10 w-[50px] origin-center"
          style={{ 
            top: roseTop, 
            x: "-50%",
            y: "-50%"
          }}
        >
          <img 
            src="https://optim.tildacdn.net/tild3363-3665-4330-a361-666466346532/-/resize/66x/-/format/webp/rose_-_Copy.png.webp" 
            alt="Rose" 
            className="t396 tn-atom__img drop-shadow-md" 
            style={{ width: '100%', display: 'block', transform: 'rotate(319deg)' }}
          />
        </motion.div>
        
        {events.map((event, index) => {
          let mbClass = 'mb-10';
          if (index === events.length - 1) mbClass = '';
          else if (index % 2 === 0) mbClass = 'mb-6';

          return (
            <motion.div 
              key={index}
              variants={itemVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className={`flex items-center w-full ${mbClass} ${index % 2 === 0 ? 'flex-row-reverse' : ''}`}
            >
              {/* Empty space for one side */}
              <div className="w-1/2"></div>

            {/* Center dot/icon */}
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center">
              <div className="w-3 h-3 rounded-full bg-[#B48C3D] relative z-0"></div>
            </div>

            {/* Content for the other side */}
            <div className={`w-1/2 flex flex-col justify-center ${index % 2 === 0 ? 'items-start pl-6 md:pl-10' : 'items-end pr-6 md:pr-10'}`}>
              <div className="text-2xl md:text-3xl text-[#B48C3D] mb-1" style={{ fontFamily: "'Ovo', serif" }}>
                {event.time}
              </div>
              <div className="text-gray-700 text-xl md:text-2xl tracking-wide" style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}>
                {event.title}
              </div>
            </div>
          </motion.div>
          );
        })}
      </div>
      
    </div>
  );
};

export default ScheduleOfEvents;
