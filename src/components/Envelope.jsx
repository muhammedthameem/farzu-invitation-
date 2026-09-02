import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Envelope = ({ onOpenComplete, children }) => {
  const [envelopeState, setEnvelopeState] = useState('sealed'); // sealed, glowing, opening, opened

  const handleSealClick = () => {
    if (envelopeState !== 'sealed') return;
    
    setEnvelopeState('glowing');
    
    // After glowing finishes, start opening
    setTimeout(() => {
      setEnvelopeState('opening');
      
      // Notify parent when open sequence is done so card can come up
      setTimeout(() => {
        setEnvelopeState('opened');
        if (onOpenComplete) onOpenComplete();
      }, 2000); // 2 seconds for flaps to open and light burst
    }, 2500); // 2.5 seconds for glow effect
  };

  const isGlowing = envelopeState === 'glowing' || envelopeState === 'opening';
  const isOpening = envelopeState === 'opening' || envelopeState === 'opened';
  const isOpened = envelopeState === 'opened';

  return (
    <div className="relative w-full max-w-2xl aspect-square mx-auto perspective-1000 flex items-center justify-center">
      
      {/* Back of Envelope */}
      <div className={`absolute inset-0 envelope-flap shadow-2xl transition-opacity duration-1000 ${isOpened ? 'opacity-0 delay-1000' : 'opacity-100'}`}>
        <div className="absolute inset-0 bg-black/5"></div> {/* slight shading inside */}
      </div>

      {/* The actual Card Content */}
      <motion.div 
        className="absolute z-10 w-[95%] h-[95%]"
        initial={{ y: 0, opacity: 0 }}
        animate={isOpened ? { y: -100, opacity: 1, zIndex: 50 } : { y: 0, opacity: 0 }}
        transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
      >
        {children}
      </motion.div>

      {/* The Light Burst Effect (z-index 15, between card and front flaps) */}
      <AnimatePresence>
        {envelopeState === 'opening' && (
          <motion.div 
            className="absolute z-15 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full light-burst-effect pointer-events-none mix-blend-screen"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 3.5 }}
            exit={{ opacity: 0, scale: 4 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          ></motion.div>
        )}
      </AnimatePresence>

      {/* Front Flaps Container */}
      {/* Left Flap */}
      <div 
        className={`absolute inset-0 envelope-flap left-flap flap-edge-shadow z-20 transition-opacity duration-1000 ${isOpened ? 'opacity-0 delay-1000 pointer-events-none' : 'opacity-100'}`} 
        style={{ clipPath: 'polygon(0 0, 50% 50%, 0 100%)' }}
      ></div>
      
      {/* Right Flap */}
      <div 
        className={`absolute inset-0 envelope-flap right-flap flap-edge-shadow z-20 transition-opacity duration-1000 ${isOpened ? 'opacity-0 delay-1000 pointer-events-none' : 'opacity-100'}`} 
        style={{ clipPath: 'polygon(100% 0, 50% 50%, 100% 100%)' }}
      ></div>
      
      {/* Bottom Flap */}
      <motion.div 
        className={`absolute inset-0 envelope-flap bottom-flap origin-bottom flap-edge-shadow z-25 transition-opacity duration-1000 ${isOpened ? 'opacity-0 delay-1000 pointer-events-none' : 'opacity-100'}`} 
        style={{ clipPath: 'polygon(0 100%, 50% 50%, 100% 100%)' }}
        animate={isOpening ? { rotateX: -160 } : { rotateX: 0 }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      ></motion.div>

      {/* Top Flap */}
      <motion.div 
        className={`absolute inset-0 envelope-flap top-flap origin-top flap-edge-shadow z-30 transition-opacity duration-1000 ${isOpened ? 'opacity-0 delay-1000 pointer-events-none' : 'opacity-100'}`} 
        style={{ clipPath: 'polygon(0 0, 100% 0, 50% 50%)' }}
        animate={isOpening ? { rotateX: 160 } : { rotateX: 0 }}
        transition={{ duration: 1.5, ease: "easeInOut", delay: 0.2 }}
      ></motion.div>

      {/* Wax Seal */}
      <AnimatePresence>
        {!isOpening && (
          <motion.div 
            className="absolute z-40 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            initial={{ scale: 1 }}
            exit={{ scale: 0, opacity: 0, transition: { duration: 0.5 } }}
            onClick={handleSealClick}
            whileHover={envelopeState === 'sealed' ? { scale: 1.05 } : {}}
          >
            {/* The Wax Seal Body */}
            <div className={`relative w-[120px] h-[120px] wax-seal wax-seal-irregular flex items-center justify-center transition-all duration-1000 ${isGlowing ? 'glowing-seal scale-110' : ''}`}>
              
              {/* Inner glowing ring */}
              <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none overflow-visible" viewBox="0 0 100 100">
                <circle 
                  cx="50" cy="50" r="44" 
                  fill="none" 
                  stroke={isGlowing ? '#F1C40F' : 'transparent'} 
                  strokeWidth="3"
                  strokeDasharray="276"
                  strokeDashoffset={isGlowing ? "0" : "276"}
                  className="transition-all duration-[2000ms] ease-out drop-shadow-glow"
                />
              </svg>
              
              {/* Initials */}
              <span className={`font-[Pinyon_Script] font-script text-[3.5rem] leading-none transition-all duration-[2000ms] ${isGlowing ? 'gold-glow-text drop-shadow-glow' : 'gold-text'}`} style={{fontFamily: "'Pinyon Script', cursive"}}>
                B<span className="text-[2rem] opacity-90 mx-1 font-serif">&amp;</span>H
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Envelope;
