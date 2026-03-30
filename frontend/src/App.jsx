import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import { Heart, Stars, Mail, Sparkles, X, ChevronDown, Camera, ChevronLeft, ChevronRight, Volume2, VolumeX, Plus, Image as ImageIcon } from 'lucide-react';
import HeartTree from "./components/HeartTree";
// --- Custom Hooks ---

const useMousePosition = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const updateMousePosition = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", updateMousePosition);
    return () => window.removeEventListener("mousemove", updateMousePosition);
  }, []);
  return mousePosition;
};

// --- Components ---

const CustomCursor = () => {
  const { x, y } = useMousePosition();
  const springConfig = { damping: 25, stiffness: 700 };
  const cursorX = useSpring(x, springConfig);
  const cursorY = useSpring(y, springConfig);

  return (
    <motion.div
      className="fixed top-0 left-0 w-10 h-10 rounded-full border border-stone-300 pointer-events-none z-[9999] hidden md:block"
      style={{
        translateX: cursorX,
        translateY: cursorY,
        x: -20,
        y: -20,
      }}
    >
      <motion.div
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="w-full h-full rounded-full bg-stone-400/5 blur-[2px]"
      />
    </motion.div>
  );
};

const GlitterBackground = () => {
  const glitters = useMemo(() => [...Array(20)].map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    size: Math.random() * 3 + 1,
    duration: 2 + Math.random() * 3,
    delay: Math.random() * 5
  })), []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {glitters.map((g) => (
        <motion.div
          key={g.id}
          className="absolute bg-amber-200 rounded-full blur-[1px]"
          style={{
            left: `${g.left}%`,
            top: `${g.top}%`,
            width: g.size,
            height: g.size,
          }}
          animate={{
            opacity: [0, 0.4, 0],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: g.duration,
            repeat: Infinity,
            delay: g.delay,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
};

const MagicalBurst = () => {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0, opacity: 1, x: 0, y: 0 }}
          animate={{
            scale: [0, 1, 0.5],
            opacity: [1, 1, 0],
            x: Math.cos(i * (Math.PI / 6)) * 150,
            y: Math.sin(i * (Math.PI / 6)) * 150,
            rotate: 360
          }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute text-amber-400"
        >
          <Sparkles size={20} fill="currentColor" />
        </motion.div>
      ))}
    </div>
  );
};

const FallingEmojis = ({ type, onComplete }) => {
  // Use a unique key to force re-render when type changes
  const emojis = useMemo(() => {
    if (type === 'waffles') return ['🧇', '🍯', '🧈'];
    if (type === 'treats') return ['🍫', '🍬', '🍩', '🍪', '🍦'];
    if (type === 'love') return ['🤍', '🌸', '✨', '💖', '🌹'];
    return ['✨'];
  }, [type]);

  const items = useMemo(() => [...Array(25)].map((_, i) => ({
    id: `${type}-${i}`,
    emoji: emojis[Math.floor(Math.random() * emojis.length)],
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 3 + Math.random() * 3
  })), [type, emojis]);

  useEffect(() => {
    const timer = setTimeout(onComplete, 6000);
    return () => clearTimeout(timer);
  }, [type, onComplete]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
      {items.map((item) => (
        <motion.div
          key={item.id}
          className="absolute text-2xl md:text-4xl"
          initial={{ y: -100, x: `${item.left}vw`, rotate: 0, opacity: 0 }}
          animate={{
            y: '110vh',
            rotate: 360,
            opacity: [0, 1, 1, 0]
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            ease: "linear"
          }}
        >
          {item.emoji}
        </motion.div>
      ))}
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [stage, setStage] = useState('opening');
  const [showTree, setShowTree] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const [rainType, setRainType] = useState(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const [uploadedImages, setUploadedImages] = useState({});
  const [backendMessage, setBackendMessage] = useState("");
  const audioRef = useRef(null);
  const pauseTimerRef = useRef(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/message')
      .then(res => res.json())
      .then(data => setBackendMessage(data.message))
      .catch(err => console.error("Backend not connected:", err));
  }, []);

  useEffect(() => {
    let timeout;
    if (showTree) {
      timeout = setTimeout(() => setShowTree(false), 10000);
    }
    return () => clearTimeout(timeout);
  }, [showTree]);

  const { scrollYProgress } = useScroll();
  const titleOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const titleScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.98]);

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.play().catch(e => console.log("Audio play blocked"));
      } else {
        audioRef.current.pause();
      }
      setIsMuted(!isMuted);
    }
  };

  const noButtonTexts = [
    "No? ❤️",
    "Are you sure? 🥺",
    "Think again... 🌹",
    "Don't be like that! 💖",
    "But I love you! ✨",
    "Okay, last chance! 🙏",
    "Please say Yes! 😍"
  ];

  const memories = [
    { id: 1, image: "/images/1.jpeg", quote: "In all the world, there is no heart for me like yours." },
    { id: 2, image: "/images/2.jpeg", quote: "You are my today and all of my tomorrows." },
    { id: 3, image: "/images/3.jpeg", quote: "With you, everything feels right." },
    { id: 4, image: "/images/4.jpeg", quote: "You make my world beautiful." },
    { id: 5, image: "/images/5.jpeg", quote: "Love you more every single day." },
    { id: 6, image: "/images/6.jpeg", quote: "You are my favorite place to be." },
    { id: 7, image: "/images/7.jpeg", quote: "My heart is happiest with you." },
    { id: 8, image: "/images/8.jpeg", quote: "You are my forever and always." },
    { id: 9, image: "/images/9.jpeg", quote: "Every love story is beautiful, ours is my favorite." },
    { id: 10, image: "/images/10.jpeg", quote: "You complete me in every way." },
    { id: 11, image: "/images/11.jpeg", quote: "Life is better with you in it." },
    { id: 12, image: "/images/12.jpeg", quote: "You are my dream come true." },
    { id: 13, image: "/images/13.jpeg", quote: "Forever isn't long enough with you." },
    { id: 14, image: "/images/14.jpeg", quote: "You are my sunshine on cloudy days." },
    { id: 15, image: "/images/15.jpeg", quote: "I fall for you more every day." },
    { id: 16, image: "/images/16.jpeg", quote: "You are my happy place." },
    { id: 17, image: "/images/17.jpeg", quote: "Loving you is the best thing I ever did." }
  ];
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % memories.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + memories.length) % memories.length);

  useEffect(() => {
    if (stage !== 'wish' || isAutoPaused) return;
    const interval = setInterval(nextSlide, 4000);
    return () => clearInterval(interval);
  }, [stage, isAutoPaused]);

  const handleManualNav = (direction) => {
    if (direction === 'next') nextSlide();
    else prevSlide();
    setIsAutoPaused(true);
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = setTimeout(() => setIsAutoPaused(false), 15000);
  };

  const handleTriggerRain = (type) => {
    // Reset type first to ensure the effect re-triggers if clicked twice
    setRainType(null);
    setTimeout(() => setRainType(type), 10);
  };

  const handlePlaceholderClick = (index) => {
    // In a real app, this would open a file picker
    // For this prototype, we'll just show how easy it is to swap
    const dummyUrl = prompt("Enter an image URL to replace this placeholder (or leave blank to keep placeholder):");
    if (dummyUrl) {
      setUploadedImages(prev => ({ ...prev, [index]: dummyUrl }));
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-stone-800 font-sans selection:bg-stone-200 overflow-x-hidden">
      <CustomCursor />
      <GlitterBackground />

      <audio
        ref={audioRef}
        loop
        src="/music/music.mp3"
      />

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={toggleAudio}
        className="fixed bottom-6 right-6 z-[100] w-12 h-12 bg-white/80 backdrop-blur-md border border-stone-200 rounded-full flex items-center justify-center text-stone-600 shadow-sm hover:scale-110 transition-transform"
      >
        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </motion.button>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={() => setShowTree(prev => !prev)}
        className="fixed bottom-20 right-6 z-[100] w-12 h-12 bg-white/80 backdrop-blur-md border border-stone-200 rounded-full flex items-center justify-center text-rose-500 shadow-sm hover:scale-110 transition-transform"
      >
        <Heart size={18} fill={showTree ? "currentColor" : "none"} />
      </motion.button>

      <div className="fixed inset-0 z-[-1]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_#f5f5f5_0%,_#FDFCFB_50%)]" />
      </div>

      <AnimatePresence mode="wait">
        {stage === 'opening' && (
          <motion.div
            key="opening"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-white"
          >
            <div className="max-w-md w-full text-center px-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1 }}
                className="mb-8 md:mb-12"
              >
                <div className="w-12 h-[1px] bg-stone-300 mx-auto mb-6 md:mb-8" />
                <h1 className="text-xl md:text-3xl font-serif tracking-widest uppercase text-stone-500 mb-2">A Question for You</h1>
                <p className="text-stone-400 font-light italic text-sm">Before we proceed...</p>
              </motion.div>

              <h2 className="text-xl md:text-2xl font-serif mb-10 md:mb-12 text-stone-800 leading-relaxed">
                Will you be my Valentine forever and let me celebrate you today? ❤️
              </h2>

              <div className="flex flex-col gap-4">
                <motion.button
                  whileHover={{ backgroundColor: "#1c1917", color: "#ffffff", scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setStage('wish');
                    if (isMuted) toggleAudio();
                  }}
                  className="w-full py-4 border border-stone-800 bg-stone-900 text-white rounded-sm font-medium tracking-widest uppercase text-xs md:text-sm transition-all shadow-md"
                >
                  Yes, Always
                </motion.button>

                <button
                  onClick={() => setNoCount(noCount + 1)}
                  className="w-full py-3 text-stone-400 text-[10px] md:text-xs tracking-widest uppercase hover:text-stone-800 transition-colors border border-transparent hover:border-stone-100 rounded-sm"
                >
                  {noButtonTexts[Math.min(noCount, noButtonTexts.length - 1)]}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {stage === 'wish' && (
          <motion.div
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10"
          >
            <motion.section
              style={{ opacity: titleOpacity, scale: titleScale }}
              className="relative min-h-screen flex items-center justify-center px-6 py-20 overflow-hidden"
            >
              <AnimatePresence>
                {showTree && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    exit={{ opacity: 0, transition: { duration: 1.5, ease: "easeInOut" } }}
                    className="absolute left-1/2 -translate-x-1/2 bottom-[10%] w-[1070px] h-[680px] pointer-events-none z-0 origin-bottom scale-[0.55] md:scale-[0.8] mix-blend-multiply"
                  >
                    <HeartTree />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ✨ TEXT CONTENT (CENTER) */}
              <div className="relative z-10 text-center max-w-4xl w-full flex flex-col items-center">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 1.2 }}
                >
                  <span className="text-stone-400 uppercase tracking-[0.5em] text-xs mb-6 block font-medium">
                    18 MARCH 2007
                  </span>

                  <h1 className="text-4xl sm:text-6xl md:text-8xl font-serif font-light mb-8 text-stone-900 leading-tight">
                    Happy Birthday, <br />
                    <span className="italic bg-gradient-to-r from-[#b76e79] via-[#e5b2b2] to-[#b76e79] bg-clip-text text-transparent">
                      My Love.
                    </span>
                  </h1>

                  <p className="text-stone-500 font-light max-w-xl mx-auto leading-relaxed text-sm md:text-lg">
                    Refining the art of celebration through the lens of everything you are.
                  </p>
                </motion.div>

                {/* Buttons */}
                <div className="mt-12 flex flex-wrap justify-center gap-4">
                  {['Waffles', 'Treats', 'Love'].map((label) => (
                    <button
                      key={label}
                      onClick={() => handleTriggerRain(label.toLowerCase())}
                      className="px-4 py-2 border border-stone-100 rounded-full hover:border-stone-300 transition-all bg-white/40 backdrop-blur-sm text-xs tracking-widest uppercase text-stone-400 hover:text-stone-800"
                    >
                      {label} ?
                    </button>
                  ))}
                </div>
              </div>

            </motion.section>
            {/* Curated Moments Slideshow with Placeholders */}
            {/* Curated Moments Slideshow */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 py-20 md:py-40">
              <div className="flex flex-col items-center text-center mb-16 md:mb-24">
                <div className="inline-block px-4 py-1 border border-stone-200 rounded-full text-[10px] uppercase tracking-widest text-stone-400 mb-6">
                  The Collection
                </div>
                <h2 className="text-3xl md:text-5xl font-serif font-light">
                  Curated Moments
                </h2>
              </div>

              <div className="relative group max-w-4xl mx-auto">
                <div className="overflow-hidden relative shadow-2xl rounded-sm">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSlide}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1 }}
                    >
                      <div className="w-full aspect-[4/5] md:aspect-[16/9] overflow-hidden border border-stone-200">
                        <img
                          src={memories[currentSlide].image}
                          alt="memory"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Controls */}
                <div className="absolute top-1/2 -translate-y-1/2 -left-6 -right-6 md:-left-12 md:-right-12 flex justify-between pointer-events-none px-4">
                  <button
                    onClick={() => handleManualNav('prev')}
                    className="w-10 h-10 md:w-14 md:h-14 rounded-full bg-white/90 border border-stone-200 flex items-center justify-center pointer-events-auto shadow-md"
                  >
                    <ChevronLeft size={20} />
                  </button>

                  <button
                    onClick={() => handleManualNav('next')}
                    className="w-10 h-10 md:w-14 md:h-14 rounded-full bg-white/90 border border-stone-200 flex items-center justify-center pointer-events-auto shadow-md"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>

                {/* Indicators */}
                <div className="flex justify-center gap-3 mt-10">
                  {memories.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentSlide(i)}
                      className={`h-[2px] ${currentSlide === i ? 'w-16 bg-stone-800' : 'w-6 bg-stone-200'}`}
                    />
                  ))}
                </div>

                {/* Quote */}
                <div className="mt-12 text-center max-w-2xl mx-auto">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={currentSlide}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="font-serif italic text-xl md:text-3xl text-transparent bg-gradient-to-r from-[#b76e79] via-[#8c535d] to-[#b76e79] bg-clip-text"
                    >
                      "{memories[currentSlide].quote}"
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>
            </section>

            {/* Letter Reveal */}
            <section className="py-20 md:py-40 bg-stone-50/50">
              <div className="max-w-4xl mx-auto px-6 text-center">
                <AnimatePresence mode="wait">
                  {!letterOpen ? (
                    <motion.div
                      key="closed"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex flex-col items-center"
                    >
                      <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-stone-200 flex items-center justify-center mb-8 md:mb-10 text-stone-400">
                        <Mail size={18} strokeWidth={1.2} />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-serif font-light mb-10 md:mb-12 italic">A final correspondence.</h2>
                      <button
                        onClick={() => setLetterOpen(true)}
                        className="px-8 md:px-12 py-3 md:py-4 bg-stone-900 text-white text-[10px] md:text-xs tracking-[0.2em] md:tracking-[0.3em] uppercase hover:bg-stone-800 transition-all rounded-sm shadow-sm"
                      >
                        Read the Letter
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="open"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white p-8 md:p-20 lg:p-24 shadow-xl text-left border-t-4 border-stone-900 relative max-w-2xl mx-auto"
                    >
                      <MagicalBurst />

                      <button
                        onClick={() => setLetterOpen(false)}
                        className="absolute top-4 right-4 md:top-8 md:right-8 text-stone-300 hover:text-stone-800 transition-colors p-2"
                      >
                        <X size={20} />
                      </button>

                      <div className="font-serif italic text-stone-400 text-xs md:text-sm mb-8 md:mb-12">My Dearest,</div>

                      <div className="space-y-6 md:space-y-8 text-stone-700 font-light leading-relaxed text-base md:text-lg relative z-10">
                        <p>
                          You have a way of making everything in my life feel softer and more meaningful just by being in it. Your presence feels like peace, and your smile feels like home. Being with you turns even the simplest moments into something I’ll always cherish.
                        </p>
                        <p>
                          On your birthday, I don’t just celebrate the day you were born—I celebrate you, your heart, and everything that makes you so special. I hope your life is always filled with happiness, love, and the same warmth you give to me. I will always choose you ❤️
                        </p>
                        <p>
                          And you are the one I LOVE each and every day.Thanks for being in my life and making it so beatiful.
                        </p>
                      </div>

                      <div className="mt-12 md:mt-20 pt-8 md:pt-12 border-t border-stone-100 relative z-10">
                        <p className="font-serif italic text-base md:text-lg text-stone-800">With the highest regard and deepest love,</p>
                        <p className="mt-2 uppercase tracking-widest text-[9px] md:text-[10px] font-bold text-stone-400">Yours love</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>

            <footer className="py-20 md:py-32 border-t border-stone-100 text-center relative z-10 bg-[#FDFCFB]/80 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-6 px-6">
                <div className="text-stone-200">
                  <Heart size={20} />
                </div>
                <p className="text-stone-400 text-[9px] md:text-[10px] tracking-[0.3em] md:tracking-[0.5em] uppercase leading-loose">
                  Crafted for someone special • 20.03.2026 <br className="md:hidden" /> • Refined with Love
                </p>
                {backendMessage && (
                  <p className="text-stone-500 text-xs mt-4">
                    Backend connected: {backendMessage}
                  </p>
                )}
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Emoji Rain Overlay */}
      <AnimatePresence>
        {rainType && (
          <FallingEmojis
            key={rainType}
            type={rainType}
            onComplete={() => setRainType(null)}
          />
        )}
      </AnimatePresence>

      {/* Global CSS Styling */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Inter:wght@200;300;400;500&display=swap');
        
        :root {
          --font-serif: 'Cormorant Garamond', serif;
          --font-sans: 'Inter', sans-serif;
        }

        body {
          font-family: var(--font-sans);
          color: #292524;
          background-color: #FDFCFB;
          margin: 0;
          -webkit-font-smoothing: antialiased;
        }

        .font-serif {
          font-family: var(--font-serif);
        }

        @media (max-width: 640px) {
          h1 { font-size: 2.5rem !important; line-height: 1.2 !important; }
        }

        ::selection {
          background-color: #fce7f3;
          color: #be185d;
        }

        html {
          scroll-behavior: smooth;
        }

        ::-webkit-scrollbar {
          width: 5px;
        }
        ::-webkit-scrollbar-track {
          background: #FDFCFB;
        }
        ::-webkit-scrollbar-thumb {
          background: #e5e5e5;
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #d4d4d4;
        }
      `}} />
    </div>
  );
}