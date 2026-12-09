import React, { useEffect, useRef } from 'react';

const CountdownTimer = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    
    // Set event date to January 2, 2027 at 11:00 a.m.
    const eventDate = new Date(2027, 0, 2, 11, 0, 0);
    const elDays = containerRef.current.querySelector('#days');
    const elHours = containerRef.current.querySelector('#hours');
    const elMins = containerRef.current.querySelector('#minutes');
    const elSecs = containerRef.current.querySelector('#seconds');
    let prev = { days: null, hours: null, minutes: null, seconds: null };
    let revealed = false;
    let timerId;

    function flip(el, newVal) {
      if (el.textContent === newVal) return;
      el.classList.add('flip-out');
      setTimeout(function() {
        el.classList.remove('flip-out');
        el.classList.add('flip-in');
        el.textContent = newVal;
        // trigger reflow
        void el.offsetHeight;
        el.classList.remove('flip-in');
      }, 520);
    }

    function tick() {
      const now = new Date();
      const dist = eventDate - now;
      if (dist < 0) {
        const container = containerRef.current.querySelector('#countdownContainer');
        if (container) {
            container.innerHTML = '<div style="font-family: Ovo, serif; font-size: 24px; color: #7B1E26; padding: 20px;">See you there!</div>';
        }
        return;
      }

      const d = String(Math.floor(dist / 86400000));
      const h = String(Math.floor((dist % 86400000) / 3600000)).padStart(2, '0');
      const m = String(Math.floor((dist % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((dist % 60000) / 1000)).padStart(2, '0');
      
      const updateEl = (el, val, prevValKey) => {
        if (prev[prevValKey] === null) {
           el.textContent = val;
           prev[prevValKey] = val;
        } else if (val !== prev[prevValKey]) {
           flip(el, val);
           prev[prevValKey] = val;
        }
      };

      updateEl(elDays, d, 'days');
      updateEl(elHours, h, 'hours');
      updateEl(elMins, m, 'minutes');
      updateEl(elSecs, s, 'seconds');
    }

    tick();
    timerId = setInterval(tick, 1000);

    function doReveal() {
      if (revealed) return;
      revealed = true;
      containerRef.current.querySelectorAll('.number').forEach(function(el) {
        el.classList.add('revealed');
      });
      containerRef.current.querySelectorAll('.label').forEach(function(el) {
        el.classList.add('revealed');
      });
      containerRef.current.querySelectorAll('.separator').forEach(function(el) {
        el.classList.add('revealed');
      });
    }

    const observer = new IntersectionObserver(function(entries) {
      if (entries[0].isIntersecting) {
        doReveal();
        observer.disconnect();
      }
    }, { threshold: 0.4 });
    
    const countContainer = containerRef.current.querySelector('#countdownContainer');
    if (countContainer) {
        observer.observe(countContainer);
    }

    setTimeout(function() {
      if (countContainer) {
        const r = countContainer.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) doReveal();
      }
    }, 200);

    return () => {
      clearInterval(timerId);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="tn-atom tn-atom__html w-full relative z-20 top-[50px]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Ovo&display=swap');
        #countdownContainer { display: flex; justify-content: center; align-items: center; gap: 6px; margin: 40px 20px; }
        .time-block { text-align: center; }
        .number-wrap { overflow: hidden; height: 56px; display: flex; align-items: center; justify-content: center; }
        .number { font-size: 45px; font-family: 'Ovo', serif; line-height: 1.2; display: block; white-space: nowrap; background: linear-gradient(105deg, #7B1E26 0%, #7B1E26 25%, #9E2A35 46%, #B83B48 52%, #9E2A35 58%, #7B1E26 75%, #7B1E26 100%); background-size: 300% 100%; -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; clip-path: inset(0 100% 0 0); transition: transform 0.55s cubic-bezier(0.25, 0.1, 0.25, 1), opacity 0.55s ease; }
        .number.revealed { animation: inkReveal 1.1s cubic-bezier(0.4, 0, 0.2, 1) forwards, candleShimmer 4.5s ease-in-out 1.1s infinite; }
        #tb-days .number.revealed { animation-delay: 0s, 1.1s; }
        #tb-hours .number.revealed { animation-delay: 0.18s, 1.28s; }
        #tb-mins .number.revealed { animation-delay: 0.36s, 1.46s; }
        #tb-secs .number.revealed { animation-delay: 0.54s, 1.64s; }
        @keyframes inkReveal { 0% { clip-path: inset(0 100% 0 0); } 100% { clip-path: inset(0 0% 0 0); } }
        @keyframes candleShimmer { 0% { background-position: 100% 0; } 50% { background-position: 0% 0; } 100% { background-position: 100% 0; } }
        .number.flip-out { transform: translateY(-60%); opacity: 0; }
        .number.flip-in { transform: translateY(60%); opacity: 0; transition: none; }
        .label { font-size: 19px; margin-top: 8px; font-weight: 400; color: #7B1E26; font-family: 'Ovo', serif; opacity: 0; transition: opacity 0.8s ease; }
        .label.revealed { opacity: 0.85; }
        #tb-days .label.revealed { transition-delay: 0.9s; }
        #tb-hours .label.revealed { transition-delay: 1.08s; }
        #tb-mins .label.revealed { transition-delay: 1.26s; }
        #tb-secs .label.revealed { transition-delay: 1.44s; }
        .separator { font-size: 52px; margin-top: -40px; color: #7B1E26; line-height: 1; font-family: 'Ovo', serif; opacity: 0; transition: opacity 0.6s ease; }
        .separator.revealed { opacity: 0.9; }
        .sep1.revealed { transition-delay: 0.25s; }
        .sep2.revealed { transition-delay: 0.43s; }
        .sep3.revealed { transition-delay: 0.61s; }
      `}</style>
      <div className="text-center text-3xl md:text-4xl text-[#7B1E26] mb-[-10px] mt-8" style={{ fontFamily: "var(--t-headline-font, 'Rochester', cursive)" }}>
        The Celebration Begins In
      </div>
      <div id="countdownContainer">
        <div className="time-block" id="tb-days">
          <div className="number-wrap"><div className="number" id="days"></div></div>
          <div className="label">Days</div>
        </div>
        <div className="separator sep1">:</div>
        <div className="time-block" id="tb-hours">
          <div className="number-wrap"><div className="number" id="hours"></div></div>
          <div className="label">Hours</div>
        </div>
        <div className="separator sep2">:</div>
        <div className="time-block" id="tb-mins">
          <div className="number-wrap"><div className="number" id="minutes"></div></div>
          <div className="label">Minutes</div>
        </div>
        <div className="separator sep3">:</div>
        <div className="time-block" id="tb-secs">
          <div className="number-wrap"><div className="number" id="seconds"></div></div>
          <div className="label">Seconds</div>
        </div>
      </div>
    </div>
  );
};

export default CountdownTimer;
