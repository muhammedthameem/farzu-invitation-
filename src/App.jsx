import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { Heart, Calendar, MapPin, Music, Navigation } from 'lucide-react';
import { useWindowSize } from 'react-use';

function App() {
  const [attendingStatus, setAttendingStatus] = useState(null); // 'yes', 'no', or null
  const [showCard, setShowCard] = useState(false);
  const [name, setName] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  const { width, height } = useWindowSize();
  const audioRef = useRef(null);

  const handleRSVP = (status) => {
    setAttendingStatus(status);

    // Create a hidden form submission for Netlify
    const formData = new FormData();
    formData.append("form-name", "rsvp");
    formData.append("name", name || "Guest");
    formData.append("attending", status);

    fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(formData).toString(),
    })
      .then(() => console.log("RSVP submitted successfully!"))
      .catch((error) => console.log("Form submission error", error));

    if (status === 'yes') {
      setTimeout(() => {
        setShowCard(true);
        if (audioRef.current) {
          audioRef.current.play().catch(e => console.log("Audio play failed:", e));
          setIsPlaying(true);
        }
      }, 1000);
    }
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

  // Floral decorations (using public SVG assets)
  const floralCorner = "https://cdn.pixabay.com/photo/2020/03/12/12/35/flower-4924933_1280.png";

  return (
    <div className="min-h-screen bg-pink-50 text-gray-800 flex items-center justify-center p-4 relative overflow-hidden font-sans">

      {/* Hidden Netlify Form for bots to discover */}
      <form name="rsvp" data-netlify="true" hidden>
        <input type="text" name="name" />
        <input type="text" name="attending" />
      </form>

      {/* Audio element - placeholder music */}
      <audio ref={audioRef} loop>
        <source src="https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=romantic-piano-110058.mp3" type="audio/mpeg" />
      </audio>

      {showCard && (
        <button
          onClick={toggleAudio}
          className="fixed top-4 right-4 z-50 p-3 bg-white/80 rounded-full shadow-lg hover:bg-pink-100 transition duration-300"
        >
          <Music className={`text-pink-600 ${isPlaying ? 'animate-pulse' : ''}`} size={24} />
        </button>
      )}

      {attendingStatus === 'yes' && <Confetti width={width} height={height} recycle={false} numberOfPieces={500} colors={['#ec4899', '#fbcfe8', '#f9a8d4', '#db2777', '#f43f5e']} />}

      <AnimatePresence mode="wait">
        {!attendingStatus ? (
          <motion.div
            key="rsvp-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-md glass p-8 rounded-3xl shadow-2xl text-center z-10"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <Heart className="mx-auto text-pink-500 mb-6" size={48} />
            </motion.div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4 gradient-text font-serif">You're Invited!</h1>
            <p className="text-gray-600 mb-8 font-arabic text-xl">We are thrilled to invite you to the wedding of our beloved daughter.</p>

            <div className="mb-6">
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-pink-200 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/50 text-center text-lg"
              />
            </div>

            <p className="text-lg font-medium text-gray-700 mb-4 font-serif">Will you be attending?</p>

            <div className="flex gap-4 justify-center">
              <button
                onClick={() => handleRSVP('yes')}
                disabled={!name.trim()}
                className="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-105 transition duration-300 disabled:opacity-50 disabled:hover:scale-100"
              >
                Yes, I will!
              </button>
              <button
                onClick={() => handleRSVP('no')}
                disabled={!name.trim()}
                className="px-6 py-3 bg-white text-pink-600 border border-pink-200 font-semibold rounded-xl hover:bg-pink-50 transition duration-300 disabled:opacity-50"
              >
                Sorry, I can't
              </button>
            </div>
          </motion.div>
        ) : attendingStatus === 'no' ? (
          <motion.div
            key="sorry-message"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md glass p-8 rounded-3xl shadow-2xl text-center z-10"
          >
            <h2 className="text-3xl font-bold mb-4 text-gray-800 font-serif">We'll miss you!</h2>
            <p className="text-gray-600 font-arabic text-xl">Thank you for letting us know, {name}. We will keep you in our hearts on this special day.</p>
          </motion.div>
        ) : showCard ? (
          <motion.div
            key="wedding-card"
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="w-full max-w-2xl bg-gradient-to-br from-white via-pink-50 to-white animate-shimmer rounded-t-full rounded-b-3xl shadow-[0_20px_60px_-15px_rgba(236,72,153,0.3)] overflow-hidden z-10 border-4 border-pink-100 relative"
          >
            {/* Elegant Floral Corners with loop animation using Inline SVG */}
            {/* Top Left */}
            <motion.div
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="absolute top-0 left-0 w-32 md:w-48 text-pink-400 opacity-60 transform -scale-x-100 -scale-y-100 origin-center pointer-events-none"
            >
              <svg viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M100 0 C60 0 40 20 20 40 C0 60 0 100 0 100 C0 100 10 90 20 70 C30 50 40 40 60 30 C80 20 100 10 100 0 Z" opacity="0.3" />
                <path d="M100 0 C70 5 50 15 30 30 C15 50 5 70 0 100 C15 80 30 65 50 55 C70 45 85 40 100 35 Z" opacity="0.5" />
                <path d="M100 0 C80 15 65 30 55 50 C45 70 40 85 35 100 C40 85 45 70 55 50 C65 30 80 15 100 0 Z" />
                <circle cx="85" cy="15" r="5" />
                <circle cx="70" cy="25" r="3" />
                <circle cx="75" cy="5" r="4" />
              </svg>
            </motion.div>

            {/* Top Right */}
            <motion.div
              animate={{ rotate: [0, -5, 5, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 1 }}
              className="absolute top-0 right-0 w-32 md:w-48 text-pink-400 opacity-60 origin-center pointer-events-none"
            >
              <svg viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M100 0 C60 0 40 20 20 40 C0 60 0 100 0 100 C0 100 10 90 20 70 C30 50 40 40 60 30 C80 20 100 10 100 0 Z" opacity="0.3" />
                <path d="M100 0 C70 5 50 15 30 30 C15 50 5 70 0 100 C15 80 30 65 50 55 C70 45 85 40 100 35 Z" opacity="0.5" />
                <path d="M100 0 C80 15 65 30 55 50 C45 70 40 85 35 100 C40 85 45 70 55 50 C65 30 80 15 100 0 Z" />
                <circle cx="85" cy="15" r="5" />
                <circle cx="70" cy="25" r="3" />
                <circle cx="75" cy="5" r="4" />
              </svg>
            </motion.div>

            {/* Bottom Left */}
            <motion.div
              animate={{ rotate: [180, 185, 175, 180] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 2 }}
              className="absolute bottom-0 left-0 w-32 md:w-48 text-pink-400 opacity-60 origin-center pointer-events-none transform rotate-180"
            >
              <svg viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M100 0 C60 0 40 20 20 40 C0 60 0 100 0 100 C0 100 10 90 20 70 C30 50 40 40 60 30 C80 20 100 10 100 0 Z" opacity="0.3" />
                <path d="M100 0 C70 5 50 15 30 30 C15 50 5 70 0 100 C15 80 30 65 50 55 C70 45 85 40 100 35 Z" opacity="0.5" />
                <path d="M100 0 C80 15 65 30 55 50 C45 70 40 85 35 100 C40 85 45 70 55 50 C65 30 80 15 100 0 Z" />
                <circle cx="85" cy="15" r="5" />
                <circle cx="70" cy="25" r="3" />
                <circle cx="75" cy="5" r="4" />
              </svg>
            </motion.div>

            {/* Bottom Right */}
            <motion.div
              animate={{ rotate: [0, -5, 5, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 3 }}
              className="absolute bottom-0 right-0 w-32 md:w-48 text-pink-400 opacity-60 origin-center pointer-events-none transform scale-y-[-1]"
            >
              <svg viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                <path d="M100 0 C60 0 40 20 20 40 C0 60 0 100 0 100 C0 100 10 90 20 70 C30 50 40 40 60 30 C80 20 100 10 100 0 Z" opacity="0.3" />
                <path d="M100 0 C70 5 50 15 30 30 C15 50 5 70 0 100 C15 80 30 65 50 55 C70 45 85 40 100 35 Z" opacity="0.5" />
                <path d="M100 0 C80 15 65 30 55 50 C45 70 40 85 35 100 C40 85 45 70 55 50 C65 30 80 15 100 0 Z" />
                <circle cx="85" cy="15" r="5" />
                <circle cx="70" cy="25" r="3" />
                <circle cx="75" cy="5" r="4" />
              </svg>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="relative p-8 md:p-12 pt-32 text-center z-20"
            >
              <motion.p variants={itemVariants} className="text-3xl md:text-4xl text-pink-700 font-arabic mb-4">
                بسم الله الرحمن الرحيم
              </motion.p>
              <motion.p variants={itemVariants} className="text-sm md:text-base text-gray-700 font-serif font-medium tracking-wide mb-10">
                In the name of Allah the Most Beneficial and Merciful
              </motion.p>

              <motion.div variants={itemVariants} className="mb-10 text-gray-700 font-serif">
                <p className="mb-2 italic text-lg">We</p>
                <p className="font-bold text-xl text-gray-800">Mr. Kassim V A & Mrs. Fathima Beevi</p>
                <p className="text-sm mt-3 leading-relaxed">Bismitha Manzil<br />Kunnunpuram Dharga line<br />Bazar PO Alappuzha</p>
                <p className="text-sm mt-2 text-pink-600 font-medium">Ph: 80-78894648, 7306669784</p>
              </motion.div>

              <motion.div variants={itemVariants} className="my-10 relative">
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[200px] h-[1px] bg-gradient-to-r from-transparent via-pink-300 to-transparent"></div>
                <p className="text-pink-600 italic mb-6 font-arabic text-xl relative z-10 inline-block px-4">
                  Request the honour of your presence with family on the auspicious wedding of our beloved daughter
                </p>
              </motion.div>

              <motion.div variants={itemVariants} className="flex flex-col items-center justify-center gap-6 my-12">
                <motion.h2
                  whileHover={{ scale: 1.05 }}
                  className="text-4xl md:text-6xl font-bold gradient-text font-serif"
                >
                  Bismitha Kassim
                </motion.h2>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
                  className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center text-pink-500 shadow-sm border border-pink-100"
                >
                  <span className="text-3xl font-serif italic">&amp;</span>
                </motion.div>
                <motion.h2
                  whileHover={{ scale: 1.05 }}
                  className="text-4xl md:text-6xl font-bold gradient-text font-serif"
                >
                  Muhammed Hijas
                </motion.h2>
                <div className="font-serif mt-6">
                  <p className="text-sm md:text-base text-gray-600 italic">S/O Mr O Kalam & Mrs. Haseena Kalam</p>
                  <p className="text-sm text-gray-500 mt-2 leading-relaxed">Bismi Manzil<br />Dewaswam Purayidam<br />Bazar P O Alappuzha</p>
                </div>
              </motion.div>

              <motion.hr variants={itemVariants} className="border-pink-200 my-10 w-3/4 mx-auto" />

              <motion.div variants={itemVariants} className="grid md:grid-cols-2 gap-8 text-left max-w-xl mx-auto">
                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-pink-50/80 p-6 rounded-2xl border border-pink-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-16 h-16 bg-pink-100 rounded-bl-full opacity-50"></div>
                  <h3 className="text-2xl font-bold text-pink-700 mb-4 font-serif relative z-10">Mehndi</h3>
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar className="text-pink-500" size={18} />
                    <span className="font-semibold text-gray-800 font-sans">03/10/26</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-4 ml-7 font-arabic">22 Rabi' al-Akhir 1448</p>
                  <a
                    href="https://goo.gl/maps/search/CSI+Church+Alappuzha"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-start gap-3 group cursor-pointer"
                  >
                    <MapPin className="text-pink-500 mt-1 flex-shrink-0 group-hover:animate-bounce" size={18} />
                    <div>
                      <span className="text-sm text-gray-700 group-hover:text-pink-600 transition-colors font-medium">CSI Church</span>
                      <div className="flex items-center text-xs text-pink-500 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Navigation size={12} className="mr-1" /> Get Directions
                      </div>
                    </div>
                  </a>
                </motion.div>

                <motion.div
                  whileHover={{ y: -5 }}
                  className="bg-pink-50/80 p-6 rounded-2xl border border-pink-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-16 h-16 bg-pink-100 rounded-bl-full opacity-50"></div>
                  <h3 className="text-2xl font-bold text-pink-700 mb-4 font-serif relative z-10">Wedding</h3>
                  <div className="flex items-center gap-3 mb-2">
                    <Calendar className="text-pink-500" size={18} />
                    <span className="font-semibold text-gray-800 font-sans">04/10/26</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-4 ml-7 font-arabic">23 Rabi' al-Akhir 1448</p>
                  <a
                    href="https://goo.gl/maps/search/Gregorian+Convention+Centre,+Punnapra"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-start gap-3 group cursor-pointer"
                  >
                    <MapPin className="text-pink-500 mt-1 flex-shrink-0 group-hover:animate-bounce" size={18} />
                    <div>
                      <span className="text-sm text-gray-700 group-hover:text-pink-600 transition-colors font-medium">Gregorian Convention Centre, Punnapra</span>
                      <div className="flex items-center text-xs text-pink-500 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Navigation size={12} className="mr-1" /> Get Directions
                      </div>
                    </div>
                  </a>
                </motion.div>
              </motion.div>

              <motion.div variants={itemVariants} className="mt-14 mb-4">
                <p className="text-pink-600 font-arabic text-xl italic">We look forward to celebrating with you, {name}!</p>
              </motion.div>
            </motion.div>
          </motion.div>
        ) : (
          <div key="loading" className="w-full h-full flex items-center justify-center absolute inset-0 z-0">
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <Heart className="text-pink-300" size={100} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Background decoration */}
      <div className="fixed top-0 left-0 w-[40vw] h-[40vw] bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob pointer-events-none"></div>
      <div className="fixed top-0 right-0 w-[40vw] h-[40vw] bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000 pointer-events-none"></div>
      <div className="fixed -bottom-8 left-20 w-[40vw] h-[40vw] bg-rose-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000 pointer-events-none"></div>
    </div>
  );
}

export default App;
