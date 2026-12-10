import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import Confetti from 'react-confetti';
import { Heart, MapPin, Music, Navigation, ChevronDown } from 'lucide-react';
import { useWindowSize } from 'react-use';
import CountdownTimer from './components/CountdownTimer';
import ScheduleOfEvents from './components/ScheduleOfEvents';
import ScratchDateSection from './components/ScratchDateSection';
import FloatingSparkles from './components/FloatingSparkles';
import FloralScroll3D from './components/FloralScroll3D';
import SkyDovesOverlay from './components/SkyDovesOverlay';

const PaperCornerFlowers3D = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 65, damping: 20, restDelta: 0.001 });

  const leftY = useTransform(smooth, [0, 1], [-28, 36]);
  const leftRY = useTransform(smooth, [0, 1], [-22, 14]);
  const leftRX = useTransform(smooth, [0, 1], [12, -8]);

  const rightY = useTransform(smooth, [0, 1], [-36, 28]);
  const rightRY = useTransform(smooth, [0, 1], [22, -14]);
  const rightRX = useTransform(smooth, [0, 1], [10, -10]);

  return (
    <div ref={ref} className="absolute inset-x-0 top-0 pointer-events-none z-10" style={{ perspective: '1200px' }}>
      <motion.img
        style={{ y: leftY, rotateY: leftRY, rotateX: leftRX, transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
        src="/flower-2.webp"
        alt="Flower Deco"
        className="absolute -top-16 md:-top-32 lg:-top-48 left-0 w-[45%] max-w-[160px] md:max-w-[250px] lg:max-w-[350px] pointer-events-none drop-shadow-md object-contain"
      />
      <motion.img
        style={{ y: rightY, rotateY: rightRY, rotateX: rightRX, transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
        src="/flower-1.webp"
        alt="Flower Deco"
        className="absolute -top-16 md:-top-32 lg:-top-48 right-0 w-[45%] max-w-[160px] md:max-w-[250px] lg:max-w-[350px] pointer-events-none drop-shadow-md object-contain"
      />
    </div>
  );
};

function App() {
  const [attendingStatus, setAttendingStatus] = useState(null); // 'yes', 'no', or null
  const [showConfetti, setShowConfetti] = useState(false);
  const [guestCount, setGuestCount] = useState(1);
  const [currentView, setCurrentView] = useState('form'); // 'form', 'seal', 'video', 'card'
  const [name, setName] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [glowStage, setGlowStage] = useState('none'); // 'none', 'in', 'out'
  const [showTopText, setShowTopText] = useState(false);
  const [heroVideoReady, setHeroVideoReady] = useState(false);
  const [skyContinuing, setSkyContinuing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { width, height } = useWindowSize();
  const audioRef = useRef(null);
  const skyBackdropCanvasRef = useRef(null);

  const videoRef = useRef(null);

  const activateSkyContinuation = (video) => {
    if (skyContinuing) return;
    const canvas = skyBackdropCanvasRef.current;
    if (canvas && video && video.videoWidth && video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      }
    }
    setSkyContinuing(true);
  };

  const handleRSVP = async (status) => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    setIsSubmitting(true);

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          "form-name": "rsvp-v2",
          "bot-field": "",
          name: trimmedName,
          attending: status,
          guests: String(guestCount || 1),
        }).toString(),
      });

      if (!response.ok) {
        console.error("RSVP submission failed with status:", response.status);
      }
    } catch (error) {
      console.error("Form submission error", error);
    }

    setAttendingStatus(status);

    if (status === 'yes') {
      setTimeout(() => {
        setCurrentView('seal');
      }, 1000);
    }

    setIsSubmitting(false);
  };

  const handleSealClick = () => {
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.log("Audio play failed:", e));
      setIsPlaying(true);
    }

    if (videoRef.current) {
      videoRef.current.play().catch(e => console.log("Video play failed:", e));
    }

    // Switch to video view instantly
    setCurrentView('video');
  };

  const handleVideoEnded = () => {
    setGlowStage('in');

    // Wait for the white glow to fully cover the screen
    setTimeout(() => {
      setCurrentView('card'); // Hide video, show card (it happens behind the solid white glow)
      setGlowStage('out');    // Start fading out the white glow

      // Cleanup after the fade out completes
      setTimeout(() => {
        setGlowStage('none');
      }, 2000);
    }, 800);
  };

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.3,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8 } }
  };

  return (
    <div className={`min-h-screen bg-[#F9F0E0] text-gray-800 flex justify-center relative overflow-x-hidden font-sans transition-colors duration-1000 ${currentView === 'card' ? 'items-start' : 'items-center'}`}>

      <audio ref={audioRef} loop>
        <source src="https://pub-4dc8201144ca418fb604349c73e8c724.r2.dev/Einaudi_%20Divenire%20(1)%20(1).mp3" type="audio/mpeg" />
      </audio>

      {/* Intro Video - Acts as both the static seal and the animated transition */}
      <div
        id="weiVideoWrap"
        className="fixed inset-0 z-[100000] bg-[#F9F0E0] flex flex-col items-center justify-center cursor-pointer select-none"
        style={{
          WebkitTapHighlightColor: 'transparent',
          opacity: (currentView === 'video' || currentView === 'seal') ? 1 : 0,
          pointerEvents: (currentView === 'video' || currentView === 'seal') ? 'auto' : 'none',
          display: (currentView === 'form' || currentView === 'card') ? 'none' : 'flex'
        }}
        onClick={() => {
          if (currentView === 'seal') {
            handleSealClick();
          }
        }}
      >
        <video
          ref={videoRef}
          id="weiVideo"
          playsInline
          muted
          preload="auto"
          onEnded={handleVideoEnded}
        >
          <source src="/bg-video.mp4#t=0.001" type="video/mp4" />
        </video>

        {/* Tap to open overlay */}
        <div
          id="weiTapWrap"
          style={{
            display: currentView === 'seal' ? 'flex' : 'none'
          }}
        >
          <div className="wei-chevron"></div>
          <div id="weiTapLabel">Tap to open</div>
        </div>
      </div>

      {currentView !== 'form' && currentView !== 'seal' && currentView !== 'video' && (
        <button
          onClick={toggleAudio}
          className="fixed top-4 right-4 z-50 p-3 bg-[#F9F0E0]/80 backdrop-blur-md rounded-full shadow-lg border border-[#B48C3D]/30 hover:bg-[#F9F0E0] transition duration-300"
        >
          <Music className={`text-[#B48C3D] ${isPlaying ? 'animate-pulse' : ''}`} size={24} />
        </button>
      )}

      {currentView === 'card' && (
        <>
          <FloatingSparkles />
          <FloralScroll3D />
        </>
      )}

      {currentView === 'card' && showConfetti && (
        <div className="fixed inset-0 z-[100] pointer-events-none">
          <Confetti width={width} height={height} recycle={false} numberOfPieces={500} colors={['#B48C3D', '#dab970', '#f6c54e', '#cda95a', '#6a4a0c', '#322204']} />
        </div>
      )}

      {/* Full Page Glow Transition */}
      <AnimatePresence>
        {glowStage === 'in' && (
          <motion.div
            key="glow-in"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 z-[999999] bg-white pointer-events-none"
          />
        )}
        {glowStage === 'out' && (
          <motion.div
            key="glow-out"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="fixed inset-0 z-[999999] bg-white pointer-events-none"
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {currentView === 'form' && attendingStatus !== 'no' ? (
          <motion.div
            key="rsvp-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-md p-8 rounded-3xl text-center z-10 relative"
          >
            <div className="absolute left-[50%] -translate-x-[50%] w-[100vw] h-full top-0 -z-10 pointer-events-none" style={{ minHeight: "462px" }}>
              <img alt="Background" className="absolute inset-0 w-full h-full object-cover object-top" src="/bg-in.png" />
              <motion.img
                src="/flower-1.webp"
                alt="Flower Top Right"
                animate={{ rotate: [0, 2, 0], y: [0, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute right-0 md:right-8 w-[40%] max-w-[150px] md:max-w-[220px] object-contain drop-shadow-md"
                style={{ top: "-135px" }}
              />
              <motion.img
                src="/flower-2.webp"
                alt="Flower Bottom Left"
                animate={{ rotate: [0, -2, 0], y: [0, 5, 0] }}
                transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute left-0 md:left-8 w-[40%] max-w-[150px] md:max-w-[220px] object-contain drop-shadow-md"
                style={{ bottom: "-72px" }}
              />
            </div>
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
              <Heart className="mx-auto text-[#B48C3D] mb-6" size={48} />
            </motion.div>
            <h1 className="text-4xl md:text-5xl mb-4 text-[#B48C3D]" style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}>You're Invited!</h1>
            <p className="text-gray-600 mb-8 text-xl" style={{ fontFamily: "'Ovo', serif" }}>We are thrilled to invite you to the wedding of our beloved daughter.</p>

            <div className="mb-6">
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#B48C3D]/30 focus:outline-none focus:ring-2 focus:ring-[#B48C3D]/50 bg-white/50 text-center text-lg mb-6"
              />
              <div className="flex flex-col items-center">
                <label className="text-gray-700 font-medium mb-2" style={{ fontFamily: "'Ovo', serif" }}>Number of people</label>
                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 2"
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#B48C3D]/30 focus:outline-none focus:ring-2 focus:ring-[#B48C3D]/50 bg-white/50 text-center text-lg"
                />
              </div>
            </div>

            <p className="text-lg font-medium text-gray-700 mb-4" style={{ fontFamily: "'Ovo', serif" }}>Will you be attending?</p>

            <div className="flex gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleRSVP('yes')}
                disabled={!name.trim() || isSubmitting}
                className="px-6 py-3 bg-gradient-to-r from-[#dab970] to-[#B48C3D] text-white font-semibold rounded-xl hover:shadow-lg transition duration-300 disabled:opacity-50 min-w-[120px]"
              >
                {isSubmitting ? 'Submitting...' : 'Yes, I will!'}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleRSVP('no')}
                disabled={!name.trim() || isSubmitting}
                className="px-6 py-3 bg-white text-[#B48C3D] border border-[#B48C3D]/30 font-semibold rounded-xl hover:bg-[#F9F0E0] transition duration-300 disabled:opacity-50 min-w-[120px]"
              >
                {isSubmitting ? 'Submitting...' : "Sorry, I can't"}
              </motion.button>
            </div>
          </motion.div>
        ) : attendingStatus === 'no' ? (
          <motion.div
            key="sorry-message"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md p-8 rounded-3xl text-center z-10 relative"
          >
            <div className="absolute left-[50%] -translate-x-[50%] w-[100vw] h-full top-0 -z-10 pointer-events-none" style={{ minHeight: "462px" }}>
              <img alt="Background" className="absolute inset-0 w-full h-full object-cover object-top" src="/bg-in.png" />
              <motion.img
                src="/flower-1.webp"
                alt="Flower Top Right"
                animate={{ rotate: [0, 2, 0], y: [0, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute right-0 md:right-8 w-[40%] max-w-[150px] md:max-w-[220px] object-contain drop-shadow-md"
                style={{ top: "-135px" }}
              />
              <motion.img
                src="/flower-2.webp"
                alt="Flower Bottom Left"
                animate={{ rotate: [0, -2, 0], y: [0, 5, 0] }}
                transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute left-0 md:left-8 w-[40%] max-w-[150px] md:max-w-[220px] object-contain drop-shadow-md"
                style={{ bottom: "-72px" }}
              />
            </div>
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 2 }}>
              <Heart className="mx-auto text-[#B48C3D] mb-6" size={48} />
            </motion.div>
            <h2 className="text-4xl md:text-5xl mb-4 text-[#B48C3D]" style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}>Thank You!</h2>
            <p className="text-gray-700 text-xl" style={{ fontFamily: "'Ovo', serif" }}>Thank you for your feedback, {name}.<br /><br />We'll miss you, but we will keep you in our hearts on this special day.</p>
          </motion.div>
        ) : currentView === 'card' ? (
          <motion.div
            key="card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            className="w-full max-w-4xl z-10 relative"
          >
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-[100vw] h-[94vh] -z-10 overflow-hidden pointer-events-none"
              style={{
                WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 58%, rgba(0,0,0,0.55) 78%, transparent 97%)",
                maskImage: "linear-gradient(to bottom, #000 0%, #000 58%, rgba(0,0,0,0.55) 78%, transparent 97%)",
              }}
            >
              {/* Soft blurred sky backdrop captured from the video's sky shot (oversized -inset-6 so motion never reveals an edge) */}
              <motion.div
                className="absolute -inset-6 pointer-events-none"
                animate={skyContinuing ? { scale: [1.06, 1.12, 1.08] } : { scale: 1.06 }}
                transition={skyContinuing ? { duration: 22, repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }}
              >
                <canvas
                  ref={skyBackdropCanvasRef}
                  aria-hidden="true"
                  className="w-full h-full object-cover pointer-events-none"
                  style={{
                    filter: "blur(10px) saturate(1.08)",
                    background: "linear-gradient(180deg, #c2d5e6 0%, #dde4ea 42%, #f9f0e0 100%)",
                  }}
                />
              </motion.div>

              <motion.video
                autoPlay
                muted
                playsInline
                preload="auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: skyContinuing ? 0 : (heroVideoReady ? 1 : 0) }}
                transition={{ duration: 1.4, ease: "easeInOut" }}
                onLoadedData={() => setHeroVideoReady(true)}
                onPlaying={() => setHeroVideoReady(true)}
                onTimeUpdate={(e) => {
                  const video = e.currentTarget;
                  if (!heroVideoReady) {
                    setHeroVideoReady(true);
                  }
                  if (!showTopText && video.currentTime >= 10) {
                    setShowTopText(true);
                    setShowConfetti(true);
                  }
                  if (!skyContinuing && video.currentTime >= 12.7) {
                    activateSkyContinuation(video);
                  }
                }}
                onEnded={(e) => {
                  const video = e.currentTarget;
                  video.pause();
                  if (!showTopText) {
                    setShowTopText(true);
                    setShowConfetti(true);
                  }
                  activateSkyContinuation(video);
                }}
                onError={() => {
                  setHeroVideoReady(true);
                  setShowTopText(true);
                  setShowConfetti(true);
                  setSkyContinuing(true);
                }}
                className="relative w-full h-full object-cover pointer-events-none"
              >
                <source src="/bg-top-video.mp4#t=0.001" type="video/mp4" />
              </motion.video>

              {/* Continuous sky clouds & flying pigeons after the video fades into the sky backdrop */}
              <SkyDovesOverlay active={skyContinuing} />

              {/* Tall, seamless multi-stop fade so the sky melts smoothly into #F9F0E0 with zero partition */}
              <div
                className="absolute bottom-0 left-0 w-full h-56 md:h-72 z-20 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to top, #F9F0E0 0%, rgba(249, 240, 224, 0.94) 24%, rgba(249, 240, 224, 0.58) 56%, rgba(249, 240, 224, 0) 100%)",
                }}
              />
            </div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="relative p-4 md:p-12 text-center z-40"
            >

              <motion.div
                className="flex flex-col items-center justify-center min-h-[85vh] w-full relative z-40 text-[#5b3904] pt-[80px]"
                initial="hidden"
                animate={showTopText ? "visible" : "hidden"}
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: { duration: 0.6, staggerChildren: 0.2 }
                  }
                }}
              >
                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 18 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
                  }}
                  className="text-center mb-8"
                >
                  <div
                    className="text-base md:text-lg tracking-wide text-[#5b3904] mb-1"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    Welcome to the
                  </div>
                  <div
                    className="text-[30px] md:text-[36px] px-3 pb-1"
                    style={{
                      fontFamily: "var(--t-headline-font, Arial, sans-serif)",
                      background: "linear-gradient(105deg, #322204 0%, #6a4a0c 25%, #dab970 46%, #f6c54e 52%, #cda95a 58%, #B48C3D 75%, #B48C3D 100%)",
                      backgroundSize: "300% 100%",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                      animation: "candleShimmer 4.5s ease-in-out infinite"
                    }}
                  >
                    Nikkah Ceremony
                  </div>
                  <div className="flex items-center justify-center gap-3 mt-1">
                    <motion.span
                      variants={{
                        hidden: { scaleX: 0, opacity: 0 },
                        visible: { scaleX: 1, opacity: 1, transition: { duration: 0.7, ease: "easeOut" } }
                      }}
                      className="w-10 md:w-14 h-[1px] bg-gradient-to-r from-transparent to-[#B48C3D]/70 origin-right"
                    />
                    <span className="text-base md:text-lg text-[#5b3904]" style={{ fontFamily: "'Fraunces', serif" }}>
                      of
                    </span>
                    <motion.span
                      variants={{
                        hidden: { scaleX: 0, opacity: 0 },
                        visible: { scaleX: 1, opacity: 1, transition: { duration: 0.7, ease: "easeOut" } }
                      }}
                      className="w-10 md:w-14 h-[1px] bg-gradient-to-l from-transparent to-[#B48C3D]/70 origin-left"
                    />
                  </div>
                </motion.div>

                <motion.div
                  variants={{
                    hidden: { opacity: 0, y: 20, scale: 0.96 },
                    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.9, ease: "easeOut" } }
                  }}
                  className="text-center mb-20 leading-tight"
                  style={{ fontFamily: "var(--t-headline-font, Arial, sans-serif)" }}
                >
                  <div
                    className="text-4xl md:text-[46px] px-3 pb-1"
                    style={{
                      background: "linear-gradient(105deg, #322204 0%, #6a4a0c 25%, #dab970 46%, #f6c54e 52%, #cda95a 58%, #B48C3D 75%, #B48C3D 100%)",
                      backgroundSize: "300% 100%",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                      animation: "candleShimmer 4.5s ease-in-out infinite"
                    }}
                  >
                    Dr. Farzana Nazar
                  </div>
                  <motion.div
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="text-2xl md:text-[28px] my-1 font-serif text-[#5b3904]"
                  >
                    &amp;
                  </motion.div>
                  <div
                    className="text-4xl md:text-[46px] px-3 pb-1"
                    style={{
                      background: "linear-gradient(105deg, #322204 0%, #6a4a0c 25%, #dab970 46%, #f6c54e 52%, #cda95a 58%, #B48C3D 75%, #B48C3D 100%)",
                      backgroundSize: "300% 100%",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                      animation: "candleShimmer 4.5s ease-in-out infinite"
                    }}
                  >
                    Muhammed Hussain
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="flex flex-col items-center justify-center mt-8 absolute bottom-[-52px] pb-8 text-[#5b3904]"
                >
                  <span className="text-2xl md:text-3xl mb-1" style={{ fontFamily: "var(--t-headline-font, Arial, sans-serif)" }}>Scroll down</span>
                  <ChevronDown size={40} strokeWidth={1} />
                </motion.div>
              </motion.div>
            </motion.div>

            <ScratchDateSection />

            {/* The torn paper background section */}
            <div className="relative w-full z-30">
              {/* Gradient to blend the hard top edge of the background image */}
              <div className="absolute top-0 left-0 w-full  bg-gradient-to-b from-[#F9F0E0] to-transparent z-20 pointer-events-none"></div>
              {/* 3D Scroll-Driven Flowers placed at the top corners of the background */}
              <PaperCornerFlowers3D />

              <div
                className="w-full pt-32 md:pt-48 pb-10 md:px-12 relative z-0 flex flex-col items-center text-center"
              >
                <img src="/bg-in.png" alt="Background" className="absolute top-0 left-0 w-full z-10 pointer-events-none min-h-[970px] object-cover object-top" />
                {/* Bismillah Image */}
                <motion.img
                  variants={itemVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  src="/noroot.png.webp"
                  alt="Bismillah"
                  className="w-64 md:w-80 lg:w-96 mx-auto object-contain relative z-10"
                />


                <motion.div variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="relative z-20 text-gray-700 tracking-wide text-center max-w-2xl mx-auto px-4" style={{ fontFamily: "'Ovo', serif" }}>
                  <p className="italic text-sm md:text-base text-[#b08d57] mb-5 leading-relaxed">
                    &ldquo;In the name of Allah,<br />the most Beneficent and Merciful&rdquo;
                  </p>
                  <p className="text-lg md:text-xl font-normal text-gray-800 mb-2">Mr. Nazar Y. H. &amp; Mrs. Fathima Beevi</p>
                  <p className="text-sm md:text-base leading-relaxed text-gray-600 mb-2">
                    Darul Arhama, Kunnumpuram, Zachariya Ward, Alappuzha.
                  </p>
                  <motion.p variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="text-sm text-[#b08d57]">Ph: 9747396026, 9447678300</motion.p>
                </motion.div>

                <motion.div variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="relative z-20 my-8 max-w-xl mx-auto text-center px-4" style={{ fontFamily: "'Ovo', serif" }}>
                  <p className="italic text-base text-[#b08d57] mb-2">We,</p>
                  <p className="italic text-base md:text-lg text-gray-600 leading-relaxed">
                    Cordially invite your esteemed presence with family<br />
                    on the auspicious occasion of the marriage of our beloved daughter
                  </p>
                </motion.div>

                <motion.div variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="flex flex-col items-center justify-center gap-2 mb-12 text-gray-800 text-center relative z-20 px-4">
                  <motion.h2
                    whileHover={{ scale: 1.03 }}
                    className="text-4xl md:text-5xl font-normal pb-1"
                    style={{
                      fontFamily: "var(--t-headline-font, 'Rochester', cursive)",
                      background: "linear-gradient(105deg, #322204 0%, #6a4a0c 25%, #dab970 46%, #f6c54e 52%, #cda95a 58%, #B48C3D 75%, #B48C3D 100%)",
                      backgroundSize: "300% 100%",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                      clipPath: "inset(0 100% 0 0)",
                      animation: "inkReveal 1.1s cubic-bezier(0.4, 0, 0.2, 1) forwards, candleShimmer 4.5s ease-in-out 1.1s infinite"
                    }}
                  >
                    Dr. Farzana Nazar
                  </motion.h2>

                  <p className="text-xs md:text-sm text-gray-600 max-w-md leading-relaxed" style={{ fontFamily: "'Ovo', serif" }}>
                    (Granddaughter of Late. Yoosuf Haji &amp; Haji Saidu Muhammed (Ziya))
                  </p>

                  <motion.div className="text-xl md:text-2xl font-serif italic text-[#b08d57] my-2" style={{ fontFamily: "'Ovo', serif" }}>
                    with
                  </motion.div>

                  <motion.h2
                    whileHover={{ scale: 1.03 }}
                    className="text-4xl md:text-5xl font-normal pb-1"
                    style={{
                      fontFamily: "var(--t-headline-font, 'Rochester', cursive)",
                      background: "linear-gradient(105deg, #322204 0%, #6a4a0c 25%, #dab970 46%, #f6c54e 52%, #cda95a 58%, #B48C3D 75%, #B48C3D 100%)",
                      backgroundSize: "300% 100%",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      backgroundClip: "text",
                      clipPath: "inset(0 100% 0 0)",
                      animation: "inkReveal 1.1s cubic-bezier(0.4, 0, 0.2, 1) forwards, candleShimmer 4.5s ease-in-out 1.1s infinite"
                    }}
                  >
                    Muhammed Hussain
                  </motion.h2>

                  <div className="mt-3 text-gray-600 tracking-wide max-w-md" style={{ fontFamily: "'Ovo', serif" }}>
                    <p className="text-sm md:text-base mb-1">(S/o. Mr. Najeeb A. &amp; Mrs. Raseena S.</p>
                    <p className="text-xs md:text-sm text-gray-600 mb-1">
                      (Grandson of Late. Abdul Khader &amp; T. A. Sharaf)
                    </p>
                    <p className="text-sm md:text-base leading-relaxed">
                      Chinchu Manzil, Alissery Ward, Alappuzha.)
                    </p>
                  </div>
                </motion.div>

                <CountdownTimer />
                <ScheduleOfEvents />

                {/* Location Section */}
                <motion.div variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} className="w-full relative z-20 px-4">
                  <h2 className="text-3xl md:text-4xl font-normal text-[#B48C3D] text-center mb-6" style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}>
                    Location
                  </h2>
                  <div className="flex flex-col items-center text-center max-w-md mx-auto text-gray-700" style={{ perspective: '1000px' }}>
                    <h3 className="text-xl md:text-2xl font-normal mb-1 text-gray-800" style={{ fontFamily: "'Ovo', serif" }}>
                      Gregorian Convention Centre
                    </h3>
                    <p className="text-base text-gray-600 mb-6" style={{ fontFamily: "'Ovo', serif" }}>
                      Punnapra, Alappuzha
                    </p>

                    <motion.a
                      initial={{ opacity: 0, rotateX: 18, y: 24 }}
                      whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      whileHover={{ y: -6, rotateX: 4, rotateY: -4, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      style={{ transformStyle: 'preserve-3d' }}
                      href="https://maps.app.goo.gl/m7E1jHFWsq2Cb9hu7"
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Open Gregorian Convention Centre in Google Maps"
                      className="w-full max-w-[320px] mb-4 overflow-hidden rounded-xl border border-[#B48C3D]/40 shadow-md hover:shadow-lg relative group block cursor-pointer"
                    >
                      <img src="/img-greg.png" alt="Gregorian Convention Centre, Punnapra, Alappuzha" className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500" />

                      {/* Subtle light sweep so mobile users notice the card is interactive */}
                      <motion.div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: "linear-gradient(115deg, transparent 35%, rgba(255, 250, 235, 0.28) 50%, transparent 65%)"
                        }}
                        animate={{ x: ["-120%", "140%"] }}
                        transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2.8, ease: "easeInOut" }}
                      />

                      {/* Always-visible mobile-friendly tap cue */}
                      <div className="absolute inset-x-0 bottom-0 pt-8 pb-3 px-3 bg-gradient-to-t from-black/65 via-black/25 to-transparent flex items-center justify-center">
                        <motion.div
                          animate={{ y: [0, -3, 0] }}
                          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F9F0E0]/95 text-[#5b3904] border border-[#B48C3D]/45 shadow-md backdrop-blur-sm"
                          style={{ fontFamily: "'Ovo', serif" }}
                        >
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#B48C3D] opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#B48C3D]"></span>
                          </span>
                          <Navigation size={13} className="text-[#B48C3D] shrink-0" />
                          <span className="text-xs tracking-wide font-medium">Tap for Location</span>
                        </motion.div>
                      </div>

                      {/* Desktop hover tint */}
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                        <MapPin size={34} className="text-white drop-shadow-md -translate-y-4" />
                      </div>
                    </motion.a>

                    <a href="https://maps.app.goo.gl/m7E1jHFWsq2Cb9hu7" target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-1.5 max-w-[320px] hover:opacity-75 transition-opacity">
                      <motion.span animate={{ y: [0, -2, 0] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} className="inline-flex shrink-0">
                        <MapPin size={16} className="text-[#B48C3D]" />
                      </motion.span>
                      <span className="text-xs sm:text-sm leading-snug" style={{ fontFamily: "'Ovo', serif" }}>Gregorian Convention Centre, Punnapra, Alappuzha</span>
                    </a>
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="mt-12 relative z-20 px-4 text-center">
                  <p className="text-base italic text-[#b08d57] mb-1" style={{ fontFamily: "'Ovo', serif" }}>
                    Sharing the happiness:
                  </p>
                  <p className="text-lg md:text-xl font-normal text-gray-800" style={{ fontFamily: "'Ovo', serif" }}>
                    Ashfaque Nazar &amp; Ahmed Yaseen Nazar
                  </p>
                </motion.div>

                <motion.div variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="mt-12 mb-10 relative z-20 px-4">
                  <p className="text-2xl md:text-3xl text-[#B48C3D]" style={{ fontFamily: "var(--t-headline-font)" }}>We look forward to celebrating with you, <br /> {name}!</p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div >
  );
}

export default App;
