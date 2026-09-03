import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { Heart, Calendar, MapPin, Music, Navigation, ChevronDown } from 'lucide-react';
import { useWindowSize } from 'react-use';
import CountdownTimer from './components/CountdownTimer';
import ScheduleOfEvents from './components/ScheduleOfEvents';

function App() {
  const [attendingStatus, setAttendingStatus] = useState(null); // 'yes', 'no', or null
  const [showConfetti, setShowConfetti] = useState(false);
  const [guestCount, setGuestCount] = useState(1);
  const [currentView, setCurrentView] = useState('form'); // 'form', 'seal', 'video', 'card'
  const [name, setName] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [glowStage, setGlowStage] = useState('none'); // 'none', 'in', 'out'
  const [showTopText, setShowTopText] = useState(false);
  const [rsvpError, setRsvpError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { width, height } = useWindowSize();
  const audioRef = useRef(null);

  useEffect(() => {
    if (currentView === 'card') {
      const timer = setTimeout(() => {
        setShowConfetti(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [currentView]);
  const videoRef = useRef(null);

  const handleRSVP = async (status) => {
    if (!name.trim()) return;
    setIsSubmitting(true);
    setRsvpError('');

    try {
      // 1. Check if the name is already registered via the Netlify Function
      const checkResponse = await fetch(`/.netlify/functions/check-rsvp?name=${encodeURIComponent(name.trim())}`);
      const checkData = await checkResponse.json();

      if (checkData.isDuplicate) {
        setRsvpError("This name has already RSVP'd!");
        setIsSubmitting(false);
        return;
      }
    } catch (err) {
      console.warn("Could not verify duplicate name, proceeding anyway...", err);
    }

    setAttendingStatus(status);

    const formData = new FormData();
    formData.append("form-name", "rsvp-v2");
    formData.append("name", name || "Guest");
    formData.append("attending", status);
    formData.append("guests", guestCount);

    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(formData).toString(),
    })
      .then(() => console.log("RSVP submitted successfully!"))
      .catch((error) => console.log("Form submission error", error));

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

      <form name="rsvp" data-netlify="true" hidden>
        <input type="text" name="name" />
        <input type="text" name="attending" />
      </form>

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
              <img src="/flower-1.webp" alt="Flower Top Right" className="absolute right-0 md:right-8 w-[40%] max-w-[150px] md:max-w-[220px] object-contain drop-shadow-md" style={{ top: "-135px" }} />
              <img src="/flower-2.webp" alt="Flower Bottom Left" className="absolute left-0 md:left-8 w-[40%] max-w-[150px] md:max-w-[220px] object-contain drop-shadow-md" style={{ bottom: "-72px" }} />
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
              <button
                onClick={() => handleRSVP('yes')}
                disabled={!name.trim() || isSubmitting}
                className="px-6 py-3 bg-gradient-to-r from-[#dab970] to-[#B48C3D] text-white font-semibold rounded-xl hover:shadow-lg hover:scale-105 transition duration-300 disabled:opacity-50 disabled:hover:scale-100 min-w-[120px]"
              >
                {isSubmitting ? 'Checking...' : 'Yes, I will!'}
              </button>
              <button
                onClick={() => handleRSVP('no')}
                disabled={!name.trim() || isSubmitting}
                className="px-6 py-3 bg-white text-[#B48C3D] border border-[#B48C3D]/30 font-semibold rounded-xl hover:bg-[#F9F0E0] transition duration-300 disabled:opacity-50 min-w-[120px]"
              >
                {isSubmitting ? 'Checking...' : "Sorry, I can't"}
              </button>
            </div>
            {rsvpError && (
              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 text-red-500 font-semibold text-sm">
                {rsvpError}
              </motion.p>
            )}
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
              <img src="/flower-1.webp" alt="Flower Top Right" className="absolute right-0 md:right-8 w-[40%] max-w-[150px] md:max-w-[220px] object-contain drop-shadow-md" style={{ top: "-135px" }} />
              <img src="/flower-2.webp" alt="Flower Bottom Left" className="absolute left-0 md:left-8 w-[40%] max-w-[150px] md:max-w-[220px] object-contain drop-shadow-md" style={{ bottom: "-72px" }} />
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
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="absolute top-0 left-0 w-full h-[85vh] -z-10"
            >
              <video
                autoPlay
                loop
                muted
                playsInline
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[100vw] h-full object-cover -z-10 pointer-events-none"

              >
                <source src="/bg-top-video.mp4" type="video/mp4" />
              </video>

              {/* Gradient overlay to blend video with the background */}
              <div className="absolute bottom-[-3px] left-1/2 -translate-x-1/2 w-[100vw] h-30 bg-gradient-to-t from-[#F9F0E0] via-[#F9F0E0]/80 to-transparent z-0 pointer-events-none"></div>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="relative p-4 md:p-12 text-center z-40"
            >

              <motion.div
                className="flex flex-col items-center justify-center min-h-[85vh] w-full relative z-40 text-[#5b3904] pt-[80px]"
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1, transition: { duration: 1, delay: 2.5 } }
                }}
              >
                <div className="text-center mb-12">
                  <div className="text-[34px] pb-1" style={{
                    fontFamily: "var(--t-headline-font, Arial, sans-serif)",
                    background: "linear-gradient(105deg, #322204 0%, #6a4a0c 25%, #dab970 46%, #f6c54e 52%, #cda95a 58%, #B48C3D 75%, #B48C3D 100%)",
                    backgroundSize: "300% 100%",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    animation: "candleShimmer 4.5s ease-in-out infinite"
                  }}>Wedding Day</div>
                  <div className="text-[20px] tracking-[0.1em] pb-1" style={{
                    fontFamily: "'Fraunces', serif",
                    background: "linear-gradient(105deg, #322204 0%, #6a4a0c 25%, #dab970 46%, #f6c54e 52%, #cda95a 58%, #B48C3D 75%, #B48C3D 100%)",
                    backgroundSize: "300% 100%",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    animation: "candleShimmer 4.5s ease-in-out infinite"
                  }}>04.10.2026</div>
                </div>

                <div className="text-center mb-20 leading-tight" style={{ fontFamily: "var(--t-headline-font, Arial, sans-serif)" }}>
                  <div className="text-5xl md:text-[58px] pb-1" style={{
                    background: "linear-gradient(105deg, #322204 0%, #6a4a0c 25%, #dab970 46%, #f6c54e 52%, #cda95a 58%, #B48C3D 75%, #B48C3D 100%)",
                    backgroundSize: "300% 100%",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    animation: "candleShimmer 4.5s ease-in-out infinite"
                  }}>Bismitha Kassim</div>
                  <div className="text-3xl md:text-[34px] my-1 font-serif">&amp;</div>
                  <div className="text-5xl md:text-[58px] pb-1" style={{
                    background: "linear-gradient(105deg, #322204 0%, #6a4a0c 25%, #dab970 46%, #f6c54e 52%, #cda95a 58%, #B48C3D 75%, #B48C3D 100%)",
                    backgroundSize: "300% 100%",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    animation: "candleShimmer 4.5s ease-in-out infinite"
                  }}>Muhammed Hijas</div>
                </div>

                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="flex flex-col items-center justify-center mt-8 absolute bottom-[-52px] pb-8"
                >
                  <span className="text-2xl md:text-3xl mb-1" style={{ fontFamily: "var(--t-headline-font, Arial, sans-serif)" }}>Scroll down</span>
                  <ChevronDown size={40} strokeWidth={1} />
                </motion.div>
              </motion.div>
            </motion.div>

            {/* The torn paper background section */}
            <div className="relative w-full z-30">
              {/* Gradient to blend the hard top edge of the background image */}
              <div className="absolute top-0 left-0 w-full  bg-gradient-to-b from-[#F9F0E0] to-transparent z-20 pointer-events-none"></div>
              {/* Flowers placed at the top corners of the background */}
              <motion.img
                variants={itemVariants}
                src="/flower-2.webp"
                alt="Flower Deco"
                className="absolute -top-16 md:-top-32 lg:-top-48 left-0 w-[45%] max-w-[160px] md:max-w-[250px] lg:max-w-[350px] z-10 pointer-events-none drop-shadow-md object-contain"
              />
              <motion.img
                variants={itemVariants}
                src="/flower-1.webp"
                alt="Flower Deco"
                className="absolute -top-16 md:-top-32 lg:-top-48 right-0 w-[45%] max-w-[160px] md:max-w-[250px] lg:max-w-[350px] z-10 pointer-events-none drop-shadow-md object-contain"
              />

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


                <motion.div variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="relative z-20 text-gray-700 tracking-wide text-center max-w-2xl mx-auto" style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}>
                  <p className="italic text-lg text-[#b08d57]">We</p>
                  <p className="text-lg md:text-xl mb-2">Mr. Kassim V A &amp; Mrs. Fathima Beevi</p>
                  <p className="text-lg leading-relaxed opacity-80 mb-2">
                    Bismitha Manzil<br />Kunnunpuram Dharga line<br />Bazar PO Alappuzha
                  </p>
                  <motion.p variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="text-sm font-medium text-[#b08d57]">Ph: 80-78894648, 7306669784</motion.p>
                </motion.div>

                <motion.div variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="relative z-20 my-10 max-w-lg mx-auto text-center" style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}>
                  <p className="italic text-lg md:text-xl text-gray-600 leading-relaxed px-4">
                    Request the honour of your presence with family on the auspicious wedding of our beloved daughter
                  </p>
                </motion.div>

                <motion.div variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} className="flex flex-col items-center justify-center gap-4 mb-12 text-gray-800 text-center relative z-20">
                  <motion.h2
                    whileHover={{ scale: 1.05 }}
                    className="text-5xl md:text-7xl pb-1"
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
                    Bismitha Kassim
                  </motion.h2>

                  <motion.div className="text-4xl font-serif italic text-gray-400 my-2">
                    &amp;
                  </motion.div>

                  <motion.h2
                    whileHover={{ scale: 1.05 }}
                    className="text-5xl md:text-7xl pb-1"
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
                    Muhammed Hijas
                  </motion.h2>

                  <div className="mt-8 text-gray-700 tracking-wide" style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}>
                    <p className="text-base md:text-lg italic font-medium mb-2">S/O Mr O Kalam &amp; Mrs. Haseena Kalam</p>
                    <p className="text-lg leading-relaxed opacity-80">
                      Bismi Manzil<br />Dewaswam Purayidam<br />Bazar P O Alappuzha
                    </p>
                  </div>
                </motion.div>

                <CountdownTimer />
                <ScheduleOfEvents />

                {/* Location Section */}
                <motion.div variants={itemVariants} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} className="w-full">
                  <h2 className="text-4xl md:text-5xl text-[#B48C3D] text-center mb-10" style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}>
                    Location
                  </h2>
                  <div className="grid md:grid-cols-2 gap-8 md:gap-12 text-left max-w-4xl mx-auto text-gray-800">

                    {/* Mehndi Location */}
                    <div className="flex flex-col items-center text-center">
                      <h3 className="text-2xl font-bold mb-4 text-[#B48C3D]" style={{ fontFamily: "'Ovo', serif" }}>Mehndi</h3>
                      <div className="flex flex-col items-center gap-1 mb-6" style={{ fontFamily: "'Ovo', serif" }}>
                        <span className="font-semibold text-lg tracking-wide">03.10.2026</span>
                        <span className="text-gray-600">22 Rabi' al-Akhir 1448</span>
                      </div>

                      <a href="https://maps.app.goo.gl/Wwyxrh5LoZ4HvSLZ7" target="_blank" rel="noreferrer" className="w-full max-w-[300px] mb-4 overflow-hidden rounded-xl border border-gray-200 relative group block cursor-pointer">
                        <img src="/img-csi.png" alt="CSI Church, Alappuzha" className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <MapPin size={36} className="text-white drop-shadow-md" />
                        </div>
                      </a>

                      <a href="https://maps.app.goo.gl/Wwyxrh5LoZ4HvSLZ7" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:opacity-75 transition-opacity">
                        <MapPin size={18} className="text-[#B48C3D]" />
                        <span className="text-sm" style={{ fontFamily: "'Ovo', serif" }}>CSI Church, Alappuzha</span>
                      </a>
                    </div>

                    {/* Wedding Location */}
                    <div className="flex flex-col items-center text-center">
                      <h3 className="text-2xl font-bold mb-4 text-[#B48C3D]" style={{ fontFamily: "'Ovo', serif" }}>Wedding</h3>
                      <div className="flex flex-col items-center gap-1 mb-6" style={{ fontFamily: "'Ovo', serif" }}>
                        <span className="font-semibold text-lg tracking-wide">04.10.2026</span>
                        <span className="text-gray-600">23 Rabi' al-Akhir 1448</span>
                      </div>

                      <a href="https://maps.app.goo.gl/m7E1jHFWsq2Cb9hu7" target="_blank" rel="noreferrer" className="w-full max-w-[300px] mb-4 overflow-hidden rounded-xl border border-gray-200 relative group block cursor-pointer">
                        <img src="/img-greg.png" alt="Gregorian Convention Centre, Punnapra" className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <MapPin size={36} className="text-white drop-shadow-md" />
                        </div>
                      </a>

                      <a href="https://maps.app.goo.gl/m7E1jHFWsq2Cb9hu7" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:opacity-75 transition-opacity">
                        <MapPin size={18} className="text-[#B48C3D]" />
                        <span className="text-sm" style={{ fontFamily: "'Ovo', serif" }}>Gregorian Convention Centre, Punnapra</span>
                      </a>
                    </div>
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} className="mt-14 mb-10">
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
