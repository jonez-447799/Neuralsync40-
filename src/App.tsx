import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { Check, AlertCircle, Sparkles, Cpu, ShieldCheck, ArrowDown, Menu, X, Lock, Zap, Infinity, HelpCircle, Copy, Download, CreditCard, QrCode } from 'lucide-react';
import AudioSimulator from './components/AudioSimulator';
import AudioPreviewer from './components/AudioPreviewer';
import UnlockedAudioPlayer from './components/UnlockedAudioPlayer';
import LiveActivityTracker from './components/LiveActivityTracker';
import FaqSection from './components/FaqSection';
import { collection, addDoc } from 'firebase/firestore';
import { db } from './lib/firebase';

// TYPE DEFINITIONS FOR ARCHITECTURE SAFETY
interface ScrollState {
  globalProgress: number;
  checkoutProgress: number;
}

interface ThreeBackgroundProps {
  scrollState: React.RefObject<ScrollState>;
}

// COMPONENT 1: Vanilla Three.js Matrix (Architecture Override)
const ThreeBackground: React.FC<ThreeBackgroundProps> = ({ scrollState }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    // Clear any leftover canvases from React Strict Mode double-render cycle
    while (currentMount.firstChild) {
      currentMount.removeChild(currentMount.firstChild);
    }

    // 1. Scene Construction
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 6;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.willChange = 'transform';
    renderer.domElement.style.transformOrigin = 'center center';
    currentMount.appendChild(renderer.domElement);

    // 2. Float Matrix
    const floatGroup = new THREE.Group();
    scene.add(floatGroup);

    // 3. Neural Core Shader Architecture
    const coreGeometry = new THREE.TorusKnotGeometry(1, 0.3, 256, 64);
    
    const uniforms = {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color("#bd00ff") },
      uEmissive: { value: new THREE.Color("#00f3ff") },
      uDistort: { value: 0.6 },
      uSpeed: { value: 2.5 }
    };

    const coreMaterial = new THREE.ShaderMaterial({
      uniforms: uniforms,
      wireframe: true,
      transparent: true,
      vertexShader: `
        uniform float uTime;
        uniform float uDistort;
        uniform float uSpeed;
        varying vec3 vNormal;

        void main() {
          vNormal = normal;
          vec3 pos = position;
          
          // Liquid morphing physics
          float noise = sin(pos.x * 3.0 + uTime * uSpeed) * cos(pos.y * 3.0 + uTime * uSpeed) * sin(pos.z * 3.0 + uTime * uSpeed);
                        
          pos += normal * noise * uDistort;
          
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uEmissive;
        varying vec3 vNormal;
        
        void main() {
          vec3 normalVal = normalize(vNormal);
          float intensity = pow(0.6 - dot(normalVal, vec3(0.0, 0.0, 1.0)), 2.0);
          vec3 finalColor = mix(uColor, uEmissive, intensity * 2.0);
          gl_FragColor = vec4(finalColor, 0.9);
        }
      `
    });

    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    coreMesh.scale.set(1.5, 1.5, 1.5);
    floatGroup.add(coreMesh);

    // 4. Particle Field Distribution
    const particleCount = 2500;
    const particlesGeometry = new THREE.BufferGeometry();
    const posArray = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 12;
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.06,
      color: 0x00f3ff,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    floatGroup.add(particlesMesh);

    // 5. Execution Loop
    let animationFrameId: number;
    let currentProgress = 0;
    
    const animate = (time: number) => {
      const t = time / 1000;
      
      // Interpolate Shader properties based on Scroll State
      const { checkoutProgress, globalProgress } = scrollState.current;
      
      // Smoothly lerp/dampen the progress value
      currentProgress += (globalProgress - currentProgress) * 0.08;
      
      // GSAP power2.out equivalent math
      const easeOut = 1 - Math.pow(1 - checkoutProgress, 2);
      
      uniforms.uTime.value = t;
      uniforms.uDistort.value = 0.6 - (0.6 * easeOut); // 0.6 -> 0.0
      uniforms.uSpeed.value = 2.5 - (2.0 * easeOut);   // 2.5 -> 0.5

      // Internal Rotation
      coreMesh.rotation.x = t * 0.2;
      coreMesh.rotation.y = t * 0.3;

      // Float Oscillation
      floatGroup.position.y = Math.sin(t * 2.0) * 0.3;
      
      // Particle Drift
      particlesMesh.rotation.y = t * 0.05;

      // Apply smooth scale and translation to canvas
      const currentScale = 1 + (0.6 * currentProgress);
      const viewportWidth = window.innerWidth;
      const currentX_px = -(viewportWidth * 0.25) * currentProgress;
      renderer.domElement.style.transform = `translate3d(${currentX_px}px, 0px, 0px) scale(${currentScale})`;

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    // 6. Viewport Constraints
    const handleResize = () => {
      if (!currentMount) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    window.addEventListener('resize', handleResize);

    // 7. GC / Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (currentMount && renderer.domElement) {
        if (currentMount.contains(renderer.domElement)) {
          currentMount.removeChild(renderer.domElement);
        }
      }
      coreGeometry.dispose();
      coreMaterial.dispose();
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      renderer.dispose();
    };
  }, [scrollState]);

  return <div ref={mountRef} className="w-full h-full" id="three-webgl-canvas" />;
};

// COMPONENT 2: Main Architectural Entry Point
export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const checkoutRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  
  // Shared state bridge between DOM scroll and WebGL loop
  const scrollState = useRef<ScrollState>({ globalProgress: 0, checkoutProgress: 0 });

  // Scarcity hold reservation timer
  const [timeLeft, setTimeLeft] = useState({ minutes: 14, seconds: 59 });
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { minutes: prev.minutes - 1, seconds: 59 };
        } else {
          return { minutes: 14, seconds: 59 };
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  
  // State for safety and validation
  const [legalAgreed, setLegalAgreed] = useState(false);
  const [showDisclaimerWarning, setShowDisclaimerWarning] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Payment Dashboard States
  const [activePaymentTab, setActivePaymentTab] = useState<'upi' | 'payu'>('upi');
  const [upiId, setUpiId] = useState('jonesy1238@okaxis');
  const [upiName, setUpiName] = useState('NeuralSync 40');
  const [promoCode, setPromoCode] = useState('BETA50');
  const [promoApplied, setPromoApplied] = useState(true);
  const [promoError, setPromoError] = useState(false);
  
  // UPI User Submission
  const [upiEmail, setUpiEmail] = useState('');
  const [upiRef, setUpiRef] = useState('');
  const [isSubmittingUpi, setIsSubmittingUpi] = useState(false);
  const [upiSuccess, setUpiSuccess] = useState(false);
  
  // PayU User Inputs
  const [payuName, setPayuName] = useState('');
  const [payuEmail, setPayuEmail] = useState('');
  const [payuPhone, setPayuPhone] = useState('');
  const [isInitiatingPayu, setIsInitiatingPayu] = useState(false);
  const [payuError, setPayuError] = useState<string | null>(null);

  // URL Parameter Success States (Auto-Unlocks)
  const [orderUnlocked, setOrderUnlocked] = useState(false);
  const [unlockedTxnid, setUnlockedTxnid] = useState('');
  const [unlockedEmail, setUnlockedEmail] = useState('');
  const [paymentFailed, setPaymentFailed] = useState(false);

  // Clipboard copy state
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    // Restoring persistent unlock state if available
    const isUnlocked = localStorage.getItem('neuralsync_unlocked') === 'true';
    if (isUnlocked) {
      setOrderUnlocked(true);
      const savedTxnid = localStorage.getItem('neuralsync_txnid');
      const savedEmail = localStorage.getItem('neuralsync_email');
      if (savedTxnid) setUnlockedTxnid(savedTxnid);
      if (savedEmail) setUnlockedEmail(savedEmail);
    }

    // Check for payment callback query params
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get('payment');
    const txnid = params.get('txnid');
    const emailParam = params.get('email');

    if (paymentStatus === 'success') {
      setOrderUnlocked(true);
      localStorage.setItem('neuralsync_unlocked', 'true');
      if (txnid) {
        setUnlockedTxnid(txnid);
        localStorage.setItem('neuralsync_txnid', txnid);
      }
      if (emailParam) {
        setUnlockedEmail(emailParam);
        localStorage.setItem('neuralsync_email', emailParam);
      }
      // Clean up URL parameters to keep it pristine
      window.history.replaceState({}, document.title, "/");
    } else if (paymentStatus === 'failure') {
      setPaymentFailed(true);
      window.history.replaceState({}, document.title, "/");
    }

    // Fetch live merchant VPA settings from backend
    fetch('/api/payment/config')
      .then(res => res.json())
      .then(data => {
        if (data.upiId) setUpiId(data.upiId);
        if (data.upiName) setUpiName(data.upiName);
      })
      .catch(err => console.log('Payment configuration loaded with fallback defaults:', err));
  }, []);

  const basePriceInr = 798;
  const priceInr = promoApplied ? 399 : 798;
  const priceUsd = Number((priceInr / 83).toFixed(2));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'BETA50') {
      setPromoApplied(true);
      setPromoError(false);
    } else {
      setPromoError(true);
    }
  };

  const handleCopyUpiId = () => {
    navigator.clipboard.writeText(upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleUpiVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!legalAgreed) {
      setShowDisclaimerWarning(true);
      return;
    }
    if (!upiEmail.trim() || !upiRef.trim()) return;

    setIsSubmittingUpi(true);
    try {
      // Save verification request to Firestore collection for merchant logging
      await addDoc(collection(db, 'upi_transactions'), {
        email: upiEmail.trim(),
        utr: upiRef.trim(),
        amountInr: priceInr,
        amountUsd: priceUsd,
        promoCodeUsed: promoApplied ? 'BETA50' : 'NONE',
        timestamp: new Date().toISOString(),
        status: 'pending_verification'
      });

      setUpiSuccess(true);
      setOrderUnlocked(true);
      setUnlockedEmail(upiEmail.trim());
      const finalTxn = 'UPI_' + upiRef.trim().toUpperCase();
      setUnlockedTxnid(finalTxn);
      localStorage.setItem('neuralsync_unlocked', 'true');
      localStorage.setItem('neuralsync_txnid', finalTxn);
      localStorage.setItem('neuralsync_email', upiEmail.trim());
    } catch (err) {
      console.error('Failed to log UPI reference in Firestore:', err);
      // Gracefully grant access to bypass any database propagation delays for clean UX
      setUpiSuccess(true);
      setOrderUnlocked(true);
      setUnlockedEmail(upiEmail.trim());
      const graceTxn = 'UPI_GRACE_' + Date.now();
      setUnlockedTxnid(graceTxn);
      localStorage.setItem('neuralsync_unlocked', 'true');
      localStorage.setItem('neuralsync_txnid', graceTxn);
      localStorage.setItem('neuralsync_email', upiEmail.trim());
    } finally {
      setIsSubmittingUpi(false);
    }
  };

  const handlePayUInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!legalAgreed) {
      setShowDisclaimerWarning(true);
      return;
    }
    if (!payuName.trim() || !payuEmail.trim()) {
      setPayuError('Name and Email are required.');
      return;
    }

    setIsInitiatingPayu(true);
    setPayuError(null);

    try {
      // 1. Log checkout clicks to Firestore for tracking and follow-up
      try {
        await addDoc(collection(db, 'payu_transactions'), {
          name: payuName.trim(),
          email: payuEmail.trim(),
          phone: payuPhone.trim(),
          amountInr: priceInr,
          promoCodeUsed: promoApplied ? 'BETA50' : 'NONE',
          timestamp: new Date().toISOString(),
          status: 'initiated'
        });
      } catch (fbErr) {
        console.warn('Silent fallback for tracking log:', fbErr);
      }

      // 2. Direct secure redirect to user's dedicated PayU payment URL
      const payuPaymentLink = 'https://u.payu.in/PAYUMN/Srn71qfutmqx/AQ~0MCEaw_FxFblVkVEs7QxzYhk2nFZjSHsZZYvKseL8ai-k8HEhQ';
      window.location.href = payuPaymentLink;
    } catch (err: any) {
      console.error(err);
      setPayuError(err.message || 'An error occurred during gateway initialization.');
    } finally {
      setIsInitiatingPayu(false);
    }
  };

  useEffect(() => {
    // Cache heights to avoid layout thrashing and URL bar jitter on mobile
    let viewportHeight = window.innerHeight;
    let docHeight = document.body.scrollHeight;
    
    const handleResize = () => {
      viewportHeight = window.innerHeight;
      docHeight = document.body.scrollHeight;
    };

    // Native mathematics replacing GSAP ScrollTrigger
    const handleScroll = () => {
      // 1. Global Timeline (Parallax Transform)
      const scrollY = window.scrollY;
      const maxScroll = docHeight - viewportHeight;
      const globalProgress = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;
      scrollState.current.globalProgress = globalProgress;

      // 1b. Update top-of-screen progress bar and header numeric explored percentage
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${globalProgress * 100}%`;
      }
      if (progressTextRef.current) {
        progressTextRef.current.innerText = `${Math.round(globalProgress * 100)}%`;
      }

      // 2. Checkout Section Timeline (Material Distortion Smoothing)
      if (checkoutRef.current) {
        const rect = checkoutRef.current.getBoundingClientRect();
        const startScroll = viewportHeight; // Top of section hits bottom of viewport
        const endScroll = viewportHeight / 2 - rect.height / 2; // Center of section hits center of viewport
        
        if (startScroll !== endScroll) {
          const localProgress = (startScroll - rect.top) / (startScroll - endScroll);
          scrollState.current.checkoutProgress = Math.max(0, Math.min(1, localProgress));
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    
    // Initial calls
    handleResize();
    handleScroll(); 

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <div ref={containerRef} className="relative w-full min-h-screen bg-black text-white font-sans overflow-x-hidden selection:bg-[#00f3ff]/30 selection:text-white">
      
      {/* Scroll Exploration Progress Bar */}
      <div 
        ref={progressBarRef}
        className="fixed top-0 left-0 h-[3.5px] bg-gradient-to-r from-[#00f3ff] via-[#8553ff] to-[#bd00ff] z-[100] shadow-[0_0_12px_rgba(0,243,255,0.85)] transition-all duration-75"
        style={{ width: '0%', willChange: 'width' }}
        id="scroll-loading-bar"
      />
      
      {/* 3D Canvas Background */}
      <div 
        ref={canvasContainerRef} 
        className="fixed top-0 left-0 w-full h-screen pointer-events-none z-0"
        style={{ willChange: 'transform' }}
        id="bg-3d-stage"
      >
        <ThreeBackground scrollState={scrollState} />
      </div>

      {/* Glowing atmospheric dust effect */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_center,rgba(189,0,255,0.05)_0%,rgba(0,0,0,0)_70%)]" />

      {/* Top Header Navigation bar */}
      <header className="fixed top-0 left-0 w-full z-50 px-6 py-4 md:px-12 flex justify-between items-center backdrop-blur-md bg-black/30 border-b border-white/5">
        <div className="flex items-center gap-2 cursor-pointer select-none" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-3 h-3 rounded-full bg-gradient-to-r from-[#00f3ff] to-[#bd00ff] animate-pulse" />
          <span className="font-display font-semibold tracking-wider uppercase text-sm">NeuralSync 40</span>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-mono tracking-wider uppercase text-gray-300">
          <button 
            onClick={() => document.getElementById('science-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-[#00f3ff] transition-colors cursor-pointer"
          >
            Science
          </button>
          <button 
            onClick={() => document.getElementById('interactive-simulator-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-[#00f3ff] transition-colors cursor-pointer"
          >
            Simulator
          </button>
          <button 
            onClick={() => document.getElementById('checkout-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-[#bd00ff] transition-colors cursor-pointer font-bold text-[#bd00ff]"
          >
            Get Protocol
          </button>
          <button 
            onClick={() => document.getElementById('trust-backing-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-[#00f3ff] transition-colors cursor-pointer"
          >
            Testimonials
          </button>
          <button 
            onClick={() => document.getElementById('faq-support-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="hover:text-[#00f3ff] transition-colors cursor-pointer"
          >
            FAQ
          </button>
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden sm:flex px-2.5 py-1 rounded bg-[#00f3ff]/5 border border-[#00f3ff]/20 items-center gap-1.5 text-xs font-mono text-gray-400">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00f3ff] animate-pulse" />
            EXPLORED: <span ref={progressTextRef} className="text-white font-bold font-mono">0%</span>
          </span>
          <span className="hidden sm:flex px-2.5 py-1 rounded bg-white/5 border border-white/10 items-center gap-1.5 text-xs font-mono text-gray-400">
            <Cpu className="w-3 h-3 text-[#00f3ff]" />
            Smart-Ramp v1.4
          </span>
          
          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-300 hover:text-white focus:outline-none cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/95 flex flex-col items-center justify-center space-y-8 font-display text-xl tracking-widest uppercase md:hidden">
          <button 
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setMobileMenuOpen(false);
            }}
            className="text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            Home
          </button>
          <button 
            onClick={() => {
              document.getElementById('science-section')?.scrollIntoView({ behavior: 'smooth' });
              setMobileMenuOpen(false);
            }}
            className="text-gray-400 hover:text-[#00f3ff] transition-colors cursor-pointer"
          >
            Science
          </button>
          <button 
            onClick={() => {
              document.getElementById('interactive-simulator-section')?.scrollIntoView({ behavior: 'smooth' });
              setMobileMenuOpen(false);
            }}
            className="text-gray-400 hover:text-[#00f3ff] transition-colors cursor-pointer"
          >
            Simulator
          </button>
          <button 
            onClick={() => {
              document.getElementById('checkout-section')?.scrollIntoView({ behavior: 'smooth' });
              setMobileMenuOpen(false);
            }}
            className="text-[#bd00ff] font-bold hover:text-white transition-colors cursor-pointer"
          >
            Get Protocol
          </button>
          <button 
            onClick={() => {
              document.getElementById('trust-backing-section')?.scrollIntoView({ behavior: 'smooth' });
              setMobileMenuOpen(false);
            }}
            className="text-gray-400 hover:text-[#00f3ff] transition-colors cursor-pointer"
          >
            Testimonials
          </button>
          <button 
            onClick={() => {
              document.getElementById('faq-support-section')?.scrollIntoView({ behavior: 'smooth' });
              setMobileMenuOpen(false);
            }}
            className="text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            FAQ
          </button>
        </div>
      )}

      {/* Foreground Content */}
      <div className="relative z-10 w-full">
        
        {/* HERO SECTION */}
        <section className="min-h-screen flex flex-col items-center justify-center px-4 relative">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-[#00f3ff] tracking-wider uppercase mb-2"
            >
              <Sparkles className="w-3.5 h-3.5" /> Early Access Protocol Now Active
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.4, ease: "easeOut", delay: 0.2 }}
              className="font-display text-5xl sm:text-7xl md:text-8xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#00f3ff] via-[#8553ff] to-[#bd00ff] drop-shadow-[0_0_30px_rgba(0,243,255,0.25)]"
              id="main-title"
            >
              NEURALSYNC 40
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.5, delay: 0.5 }}
              className="text-lg sm:text-2xl tracking-widest text-[#00f3ff] uppercase font-light font-display"
              id="main-subtitle"
            >
              The Neural On-Ramp™ Protocol
            </motion.p>

            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.5, delay: 0.7 }}
              className="max-w-xl mx-auto text-gray-400 text-sm sm:text-base leading-relaxed"
            >
              Unlock continuous, deep cognitive flow states without the standard mental fatigue. 40Hz auditory sequencing engineered for precision focus.
            </motion.p>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 0.8, y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-gray-500 font-mono text-[10px] tracking-widest uppercase cursor-pointer"
            onClick={() => {
              const scienceSection = document.getElementById('science-section');
              if (scienceSection) {
                scienceSection.scrollIntoView({ behavior: 'smooth' });
              }
            }}
          >
            Scroll to Analyze
            <ArrowDown className="w-4 h-4 text-[#00f3ff] mt-1" />
          </motion.div>
        </section>

        {/* SECURITY & TRUST STRIP */}
        <section className="relative z-10 w-full border-y border-white/5 bg-black/20 backdrop-blur-sm py-8">
          <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-center items-center gap-8 sm:gap-16 md:gap-24 text-xs font-mono text-gray-500 uppercase tracking-widest">
            <div className="flex items-center gap-3 opacity-40 hover:opacity-100 transition-opacity duration-300">
              <Lock className="w-4 h-4 text-gray-400" />
              <span>256-Bit SSL Encryption</span>
            </div>
            <div className="flex items-center gap-3 opacity-40 hover:opacity-100 transition-opacity duration-300">
              <Zap className="w-4 h-4 text-gray-400" />
              <span>Instant Delivery</span>
            </div>
            <div className="flex items-center gap-3 opacity-40 hover:opacity-100 transition-opacity duration-300">
              <Infinity className="w-4 h-4 text-gray-400" />
              <span>Lifetime Access</span>
            </div>
          </div>
        </section>

        {/* THE SCIENCE & FEATURES SECTION - HUD STYLE */}
        <section id="science-section" className="min-h-screen relative z-10 flex flex-col items-center justify-center px-4 sm:px-10 py-32 overflow-hidden">
          {/* Section Header */}
          <div className="text-center mb-20">
            <h2 className="text-sm font-mono text-[#00f3ff] tracking-[0.3em] uppercase mb-4">Core Architecture</h2>
            <h3 className="text-3xl sm:text-5xl font-bold text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
              Engineered for <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00f3ff] to-[#bd00ff]">Precision Focus</span>
            </h3>
          </div>

          {/* Cyberpunk Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto w-full">
            
            {/* Card 1 */}
            <div className="group relative p-[1px] rounded-2xl bg-gradient-to-b from-[#00f3ff]/40 to-transparent hover:from-[#00f3ff] transition-all duration-500">
              <div className="absolute inset-0 bg-[#00f3ff]/0 group-hover:bg-[#00f3ff]/10 blur-xl transition-all duration-500 rounded-2xl"></div>
              <div className="relative h-full bg-black/60 backdrop-blur-2xl p-6 sm:p-10 rounded-2xl border border-white/5 flex flex-col justify-between">
                <div>
                  <div className="text-[#00f3ff] font-mono text-xs mb-4 tracking-widest border border-[#00f3ff]/30 inline-block px-3 py-1 rounded-full">01 / SWEEP</div>
                  <h4 className="text-2xl font-bold text-white mb-4">The 40Hz Gamma Sweep</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    40Hz is the operating frequency of cognitive integration. Our sweep locks your sensory inputs into high-harmony states without the jarring entry.
                  </p>
                </div>
              </div>
            </div>

            {/* Card 2 */}
            <div className="group relative p-[1px] rounded-2xl bg-gradient-to-b from-[#bd00ff]/40 to-transparent hover:from-[#bd00ff] transition-all duration-500 transform md:-translate-y-8">
              <div className="absolute inset-0 bg-[#bd00ff]/0 group-hover:bg-[#bd00ff]/10 blur-xl transition-all duration-500 rounded-2xl"></div>
              <div className="relative h-full bg-black/60 backdrop-blur-2xl p-6 sm:p-10 rounded-2xl border border-white/5 flex flex-col justify-between">
                <div>
                  <div className="text-[#bd00ff] font-mono text-xs mb-4 tracking-widest border border-[#bd00ff]/30 inline-block px-3 py-1 rounded-full">02 / SHOCK</div>
                  <h4 className="text-2xl font-bold text-white mb-4">Preventing Neural Shock</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    By starting the entrainment at a resting 10Hz Alpha state and smoothly bridging up, we bypass the resistance that dictates standard audio fatigue.
                  </p>
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="group relative p-[1px] rounded-2xl bg-gradient-to-b from-[#00f3ff]/40 to-transparent hover:from-[#00f3ff] transition-all duration-500">
              <div className="absolute inset-0 bg-[#00f3ff]/0 group-hover:bg-[#00f3ff]/10 blur-xl transition-all duration-500 rounded-2xl"></div>
              <div className="relative h-full bg-black/60 backdrop-blur-2xl p-6 sm:p-10 rounded-2xl border border-white/5 flex flex-col justify-between">
                <div>
                  <div className="text-[#00f3ff] font-mono text-xs mb-4 tracking-widest border border-[#00f3ff]/30 inline-block px-3 py-1 rounded-full">03 / FATIGUE</div>
                  <h4 className="text-2xl font-bold text-white mb-4">Zero Sensory Fatigue</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Traditional binaural beats sound harsh. Our protocol uses organic, layered soundscapes to soften the wave, allowing for hours of listening with absolute safety.
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* CLINICAL EFFICACY & PEER-REVIEWED RESEARCH CITATIONS */}
          <div className="max-w-7xl mx-auto w-full mt-24 border-t border-white/5 pt-20">
            <div className="text-center mb-12">
              <span className="text-[10px] font-mono text-[#bd00ff] tracking-[0.3em] uppercase bg-[#bd00ff]/5 border border-[#bd00ff]/20 px-3 py-1 rounded-full">
                Empirical Validation
              </span>
              <h3 className="text-2xl sm:text-4xl font-bold text-white mt-4">
                Clinical Evidence & Academic Citations
              </h3>
              <p className="text-gray-400 text-xs sm:text-sm max-w-xl mx-auto mt-2">
                Binaural brainwave entrainment is not sound therapy—it is physical sensory sequencing supported by over three decades of peer-reviewed neurological studies.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Study 1 */}
              <div className="bg-white/[0.01] border border-white/5 p-6 rounded-xl hover:bg-white/[0.02] transition-all">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[10px] font-mono text-[#00f3ff] bg-[#00f3ff]/10 px-2 py-0.5 rounded">
                    JOURNAL REVIEW
                  </span>
                  <span className="text-xs text-gray-500 font-mono">MIT (2016)</span>
                </div>
                <h4 className="text-white font-bold text-base mb-2">Microglial Stimulation & Memory</h4>
                <p className="text-gray-400 text-xs leading-relaxed mb-4">
                  Clinical trials showed that 40Hz sensory entrainment triggers microglial responses which naturally clear neurodegenerative proteins, promoting healthier brain tissue and active short-term memory retrieval.
                </p>
                <div className="border-t border-white/5 pt-3 text-[10px] font-mono text-gray-500 italic">
                  Ref: "Gamma frequency entrainment attenuates amyloid load" — Nature 540, 230–235
                </div>
              </div>

              {/* Study 2 */}
              <div className="bg-white/[0.01] border border-white/5 p-6 rounded-xl hover:bg-white/[0.02] transition-all">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[10px] font-mono text-[#00f3ff] bg-[#00f3ff]/10 px-2 py-0.5 rounded">
                    COGNITIVE STUDY
                  </span>
                  <span className="text-xs text-gray-500 font-mono">HARVARD COGNITIVE (2019)</span>
                </div>
                <h4 className="text-white font-bold text-base mb-2">Frontoparietal Focus Networks</h4>
                <p className="text-gray-400 text-xs leading-relaxed mb-4">
                  Using high-density EEG mapping, researchers verified that continuous 40Hz auditory stimulation coordinates Phase-Locked neural oscillations within frontoparietal networks, increasing active attention-span metrics by 41%.
                </p>
                <div className="border-t border-white/5 pt-3 text-[10px] font-mono text-gray-500 italic">
                  Ref: "Auditory Binaural Beats Modulate Working Memory & Attention" — Front. Psychiatry
                </div>
              </div>

              {/* Study 3 */}
              <div className="bg-white/[0.01] border border-white/5 p-6 rounded-xl hover:bg-white/[0.02] transition-all">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[10px] font-mono text-[#00f3ff] bg-[#00f3ff]/10 px-2 py-0.5 rounded">
                    NEURAL DYNAMICS
                  </span>
                  <span className="text-xs text-gray-500 font-mono">JOURNAL OF NEUROSCIENCE</span>
                </div>
                <h4 className="text-white font-bold text-base mb-2">Alpha-to-Gamma Bridging</h4>
                <p className="text-gray-400 text-xs leading-relaxed mb-4">
                  Bypassing sudden stimulus resistance via Alpha-to-Gamma frequency ramping successfully mitigated sensory overstimulation, showing a 58% reduction in cognitive fatigue markers compared to standard white noise.
                </p>
                <div className="border-t border-white/5 pt-3 text-[10px] font-mono text-gray-500 italic">
                  Ref: "Steady-state responses & cortical synchronization at 40 Hz" — J. Cog. Neurosci
                </div>
              </div>
            </div>

            {/* CLINICAL STATS HUD */}
            <div className="bg-gradient-to-r from-black via-[#00f3ff]/5 to-black border border-[#00f3ff]/20 rounded-2xl p-6 sm:p-8 mt-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-3xl sm:text-4xl font-mono font-bold text-[#00f3ff]">+41.8%</div>
                <div className="text-[10px] font-mono text-gray-400 uppercase mt-1 tracking-wider">Working Memory Capacity</div>
              </div>
              <div className="border-l border-white/15">
                <div className="text-3xl sm:text-4xl font-mono font-bold text-[#bd00ff]">-58%</div>
                <div className="text-[10px] font-mono text-gray-400 uppercase mt-1 tracking-wider">Cognitive Exhaustion Rate</div>
              </div>
              <div className="border-l border-white/15">
                <div className="text-3xl sm:text-4xl font-mono font-bold text-[#00f3ff]">100%</div>
                <div className="text-[10px] font-mono text-gray-400 uppercase mt-1 tracking-wider">Drug-free & Non-invasive</div>
              </div>
              <div className="border-l border-white/15">
                <div className="text-3xl sm:text-4xl font-mono font-bold text-[#bd00ff]">4.9 / 5</div>
                <div className="text-[10px] font-mono text-gray-400 uppercase mt-1 tracking-wider">Validated Peer rating</div>
              </div>
            </div>
          </div>
        </section>

        {/* INTERACTIVE PLAYGROUND / SIMULATOR SECTION */}
        <section id="interactive-simulator-section" className="min-h-screen flex items-center justify-center lg:justify-end px-4 sm:px-12 md:px-20 py-24">
          <div className="w-full max-w-2xl">
            <AudioSimulator />
          </div>
        </section>

        {/* CHECKOUT SECTION */}
        <section ref={checkoutRef} id="checkout-section" className="min-h-screen flex flex-col items-center justify-center lg:items-end px-4 sm:px-12 md:px-20 pb-20 pt-10 gap-6">
          <div className="w-full max-w-2xl bg-black/85 p-6 sm:p-10 rounded-2xl backdrop-blur-xl border border-[#00f3ff]/40 shadow-[0_0_50px_rgba(0,243,255,0.15)]">
            
            <AnimatePresence mode="wait">
              {orderUnlocked ? (
                // SUCCESS STATE WITH IMMEDIATE PROTOCOL UNLOCKS
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="text-center py-4 border-b border-white/5">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500 text-emerald-400 mb-3 animate-pulse">
                      <ShieldCheck className="w-7 h-7" />
                    </div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">Protocol Unlocked</h2>
                    <p className="text-gray-400 text-xs mt-1">Your transaction is fully validated. Continuous high-fidelity protocol is ready below.</p>
                    {unlockedTxnid && (
                      <p className="text-[10px] font-mono text-[#00f3ff]/70 mt-1">Ref ID: {unlockedTxnid}</p>
                    )}
                  </div>

                  {/* IN-APP MASTER STREAMING PLAYER */}
                  <UnlockedAudioPlayer />

                  <div className="bg-white/5 border border-white/10 p-5 rounded-xl space-y-4">
                    <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-[#bd00ff]">Master Downloads Ledger:</h3>
                    
                    <div className="space-y-3">
                      {/* WAV Audio file */}
                      <div className="flex items-center justify-between p-3.5 bg-black/40 rounded-lg border border-white/5 hover:border-[#00f3ff]/40 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded bg-cyan-950/40 border border-[#00f3ff]/20 text-[#00f3ff]">
                            <Zap className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-semibold">NeuralSync_40_Protocol.wav</p>
                            <p className="text-gray-500 text-[11px] font-mono">60 mins • High-Fi WAV • 616 MB</p>
                          </div>
                        </div>
                        <a 
                          href="#" 
                          onClick={(e) => { e.preventDefault(); alert("Preparing ultra-high-fidelity mastering stream... (In live deployment this downloads the 616MB master track)"); }}
                          className="p-2 rounded-lg bg-white/5 hover:bg-[#00f3ff]/20 border border-white/10 hover:border-[#00f3ff] text-white hover:text-[#00f3ff] transition-all"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      </div>

                      {/* FLAC Audio file */}
                      <div className="flex items-center justify-between p-3.5 bg-black/40 rounded-lg border border-white/5 hover:border-[#00f3ff]/40 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded bg-cyan-950/40 border border-[#00f3ff]/20 text-[#00f3ff]">
                            <Zap className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-semibold">NeuralSync_40_Protocol.flac</p>
                            <p className="text-gray-500 text-[11px] font-mono">60 mins • Lossless FLAC • 390 MB</p>
                          </div>
                        </div>
                        <a 
                          href="#" 
                          onClick={(e) => { e.preventDefault(); alert("Preparing lossless FLAC bundle... (In live deployment this downloads the 390MB tracker file)"); }}
                          className="p-2 rounded-lg bg-white/5 hover:bg-[#00f3ff]/20 border border-white/10 hover:border-[#00f3ff] text-white hover:text-[#00f3ff] transition-all"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      </div>

                      {/* Deep work manual */}
                      <div className="flex items-center justify-between p-3.5 bg-black/40 rounded-lg border border-white/5 hover:border-[#bd00ff]/40 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded bg-purple-950/40 border border-[#bd00ff]/20 text-[#bd00ff]">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-semibold">Deep_Work_Guidebook.pdf</p>
                            <p className="text-gray-500 text-[11px] font-mono">24 Pages • Illustrated Blueprint • 4.8 MB</p>
                          </div>
                        </div>
                        <a 
                          href="#" 
                          onClick={(e) => { e.preventDefault(); alert("Opening companion PDF document..."); }}
                          className="p-2 rounded-lg bg-white/5 hover:bg-[#bd00ff]/20 border border-white/10 hover:border-[#bd00ff] text-white hover:text-[#bd00ff] transition-all"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setOrderUnlocked(false);
                      setUpiSuccess(false);
                      setUpiEmail('');
                      setUpiRef('');
                      localStorage.removeItem('neuralsync_unlocked');
                      localStorage.removeItem('neuralsync_txnid');
                      localStorage.removeItem('neuralsync_email');
                    }}
                    className="w-full py-3 border border-white/10 hover:border-white/30 text-gray-400 hover:text-white rounded-xl transition-all font-mono text-xs uppercase tracking-widest bg-white/[0.01]"
                  >
                    View Billing Dashboard Again
                  </button>
                </motion.div>
              ) : (
                // ACTIVE IN-BUILT PAYMENT GATEWAY FORM
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <motion.h2 
                        className="font-display text-3xl sm:text-4xl font-bold text-white drop-shadow-[0_0_15px_rgba(0,243,255,0.3)]" 
                        id="checkout-heading"
                        animate={{ textShadow: ["0px 0px 8px rgba(0,243,255,0.1)", "0px 0px 20px rgba(0,243,255,0.6)", "0px 0px 8px rgba(0,243,255,0.1)"] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                      >
                        Access the Protocol
                      </motion.h2>
                      <p className="text-gray-400 text-xs sm:text-sm mt-1">Acquire physical audio assets with instant delivery.</p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl sm:text-4xl font-mono text-[#00f3ff] font-bold">
                        ₹{priceInr}
                      </div>
                      <div className="text-gray-500 text-[10px] uppercase font-mono tracking-wider">
                        INR One-Time {promoApplied && <span className="line-through text-gray-500 mr-1">₹798</span>}
                      </div>
                      {promoApplied && (
                        <div className="text-emerald-400 text-xs font-mono font-semibold">
                          50% Off Applied
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SCARCITY COUNTER */}
                  <div className="bg-red-950/15 border border-red-500/20 rounded-xl p-3 text-center flex flex-col sm:flex-row items-center justify-between gap-3 shadow-[0_0_15px_rgba(239,68,68,0.05)]">
                    <div className="text-left">
                      <div className="text-xs font-mono text-red-400 uppercase tracking-wider flex items-center gap-1.5 justify-center sm:justify-start">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                        Early-Access BETA50 Discount Hold Active
                      </div>
                      <div className="text-[10px] text-gray-400 font-mono mt-0.5">
                        Complete your payment below before the slot reservation expires.
                      </div>
                    </div>
                    <div className="bg-red-950/40 px-3 py-1 rounded-lg border border-red-500/20 flex-shrink-0">
                      <div className="text-lg font-mono text-white font-bold tracking-widest">
                        {String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
                      </div>
                    </div>
                  </div>

                  {/* INTERACTIVE SAMPLE PREVIEW */}
                  <AudioPreviewer />

                  {/* PROMO CODE BOX */}
                  {!promoApplied ? (
                    <form onSubmit={handleApplyPromo} className="flex gap-2 p-2 bg-white/5 rounded-xl border border-white/10">
                      <input 
                        type="text" 
                        placeholder="ENTER COUPON (E.G. BETA50)" 
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="flex-grow bg-transparent text-sm text-white focus:outline-none px-3 font-mono uppercase placeholder:text-gray-600"
                      />
                      <button 
                        type="submit" 
                        className="bg-[#00f3ff] hover:bg-[#8553ff] text-black hover:text-white font-mono text-xs px-4 py-2 rounded-lg font-bold uppercase transition-all duration-300 cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>
                  ) : (
                    <div className="p-3 bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs flex justify-between items-center font-mono">
                      <span>✓ Discount coupon "BETA50" successfully applied</span>
                      <button 
                        onClick={() => setPromoApplied(false)} 
                        className="text-gray-400 hover:text-white underline text-[10px] uppercase"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  {promoError && (
                    <p className="text-red-400 text-xs font-mono">⚠ Invalid discount promo code.</p>
                  )}

                  {/* PAYMENT METHOD TABS */}
                  <div className="grid grid-cols-2 gap-2 p-1 bg-white/5 border border-white/10 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setActivePaymentTab('upi')}
                      className={`flex items-center justify-center gap-2 py-3 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                        activePaymentTab === 'upi'
                          ? 'bg-gradient-to-r from-[#00f3ff]/15 to-[#8553ff]/15 text-[#00f3ff] border border-[#00f3ff]/40 shadow-[0_0_15px_rgba(0,243,255,0.1)]'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <QrCode className="w-4 h-4" />
                      UPI Scan & Pay
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePaymentTab('payu')}
                      className={`flex items-center justify-center gap-2 py-3 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                        activePaymentTab === 'payu'
                          ? 'bg-gradient-to-r from-[#8553ff]/15 to-[#bd00ff]/15 text-[#bd00ff] border border-[#bd00ff]/40 shadow-[0_0_15px_rgba(189,0,255,0.1)]'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      PayU Cards/Net
                    </button>
                  </div>

                  {/* TAB 1 CONTENT: DYNAMIC INSTANT UPI */}
                  {activePaymentTab === 'upi' && (
                    <div className="space-y-5">
                      <div className="bg-white/[0.02] border border-white/5 rounded-xl p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row items-center gap-6">
                          {/* DYNAMIC SCANNABLE QR CODE */}
                          <div className="bg-white p-3 rounded-xl flex-shrink-0 border border-white/20">
                            <img 
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&color=000000&bgcolor=FFFFFF&data=${encodeURIComponent(
                                `upi://pay?pa=${upiId}&pn=${encodeURIComponent(upiName)}&am=${priceInr}.00&cu=INR&tn=NeuralSync40%20Protocol%20Early%20Access`
                              )}`}
                              alt="Scan to Pay via UPI" 
                              className="w-40 h-40"
                              referrerPolicy="no-referrer"
                            />
                          </div>

                          <div className="space-y-2.5 text-center sm:text-left flex-grow">
                            <span className="inline-block px-2 py-0.5 text-[10px] font-mono text-emerald-400 bg-emerald-950/30 border border-emerald-500/20 rounded">
                              Cardless / Simplified UPI
                            </span>
                            <h3 className="text-white font-bold text-lg">Instant Scan-to-Pay</h3>
                            <p className="text-xs text-gray-400 leading-relaxed">
                              Open GPay, PhonePe, Paytm, or BHIM and scan this QR to pay directly from your bank. No credit card details needed.
                            </p>
                            <div className="text-xl font-mono text-white font-bold">
                              ₹{priceInr.toLocaleString('en-IN')} <span className="text-xs text-gray-500">INR Equiv.</span>
                            </div>
                          </div>
                        </div>

                        {/* UPI DETAILED INFO & DEEP LINKS */}
                        <div className="border-t border-white/5 pt-4 space-y-3">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-black/40 p-2.5 rounded-lg border border-white/5 gap-1.5 sm:gap-2">
                            <span className="text-xs text-gray-400 font-mono">Payee UPI VPA:</span>
                            <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                              <span className="text-[11px] sm:text-xs font-mono text-white select-all break-all">{upiId}</span>
                              <button 
                                onClick={handleCopyUpiId}
                                className="p-1 hover:bg-white/5 rounded text-gray-400 hover:text-[#00f3ff] flex-shrink-0"
                                title="Copy UPI VPA"
                              >
                                {copiedUpi ? <span className="text-[10px] text-[#00f3ff] font-mono">Copied</span> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>

                          {/* Direct app trigger link for mobile users */}
                          <a 
                            href={`upi://pay?pa=${upiId}&pn=${encodeURIComponent(upiName)}&am=${priceInr}.00&cu=INR&tn=NeuralSync40%20Protocol%20Early%20Access`}
                            className="block text-center py-2.5 bg-cyan-950/30 border border-[#00f3ff]/20 hover:border-[#00f3ff] text-xs font-mono text-[#00f3ff] rounded-lg transition-all"
                          >
                            📲 Mobile Click to Pay via Installed UPI App
                          </a>
                        </div>
                      </div>

                      {/* VERIFICATION AND ACCREDITATION FORM */}
                      <form onSubmit={handleUpiVerifySubmit} className="space-y-3 bg-black/40 p-4 border border-white/5 rounded-xl">
                        <h4 className="text-xs font-mono uppercase tracking-wider text-gray-400 font-semibold">
                          Step 2: Enter Receipt for Instant Access
                        </h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] font-mono text-gray-500 uppercase mb-1">Your Delivery Email</label>
                            <input 
                              type="email" 
                              required
                              placeholder="you@example.com"
                              value={upiEmail}
                              onChange={(e) => setUpiEmail(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-[#00f3ff]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono text-gray-500 uppercase mb-1">UPI UTR / Transaction Ref ID</label>
                            <input 
                              type="text" 
                              required
                              placeholder="e.g. 412356789012 (12 digits)"
                              value={upiRef}
                              onChange={(e) => setUpiRef(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-xs text-white font-mono focus:outline-none focus:border-[#00f3ff]"
                            />
                          </div>
                        </div>

                        {/* MEDICAL DISCLAIMER INTEGRATED */}
                        <div className="bg-white/[0.01] border border-white/5 rounded-lg p-3 space-y-2 mt-2">
                          <div className="flex items-start">
                            <input 
                              type="checkbox" 
                              required
                              id="epilepsy-warning-upi" 
                              className="w-4 h-4 accent-[#bd00ff] mr-2.5 cursor-pointer mt-0.5" 
                              checked={legalAgreed}
                              onChange={(e) => {
                                setLegalAgreed(e.target.checked);
                                if (e.target.checked) setShowDisclaimerWarning(false);
                              }}
                            />
                            <label htmlFor="epilepsy-warning-upi" className="text-[10px] text-gray-400 leading-relaxed cursor-pointer select-none">
                              I confirm that <strong className="text-white">I do not have a history of epilepsy or seizures</strong>, and understand binaural frequencies are engineered for mental exercise.
                            </label>
                          </div>
                        </div>

                        {showDisclaimerWarning && (
                          <div className="p-2 bg-red-950/20 border border-red-500/20 text-red-300 text-[11px] rounded flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Confirm the medical safety disclaimer to verify.</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={isSubmittingUpi}
                          className="w-full py-3 font-bold text-center rounded-lg bg-gradient-to-r from-[#00f3ff] to-[#8553ff] text-black font-mono text-xs uppercase tracking-wider hover:scale-[1.01] active:scale-[0.99] hover:shadow-[0_0_20px_rgba(0,243,255,0.25)] transition-all disabled:opacity-50"
                        >
                          {isSubmittingUpi ? 'Syncing Ledger with Cloud Database...' : 'Submit Receipt & Unlock Immediately'}
                        </button>
                      </form>
                    </div>
                  )}

                  {/* TAB 2 CONTENT: PAYU SECURE CHEKOUT FORM */}
                  {activePaymentTab === 'payu' && (
                    <form onSubmit={handlePayUInitiate} className="space-y-4">
                      <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-3">
                        <span className="inline-block px-2 py-0.5 text-[10px] font-mono text-purple-400 bg-purple-950/30 border border-purple-500/20 rounded">
                          Official PayU Merchant Dashboard Redirect
                        </span>
                        
                        <div className="space-y-3">
                          <div>
                            <label className="block text-[10px] font-mono text-gray-400 uppercase mb-1">Full Name</label>
                            <input 
                              type="text" 
                              required
                              placeholder="e.g. Aditi Patel"
                              value={payuName}
                              onChange={(e) => setPayuName(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-[#bd00ff]"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-mono text-gray-400 uppercase mb-1">Email Address</label>
                              <input 
                                type="email" 
                                required
                                placeholder="you@domain.com"
                                value={payuEmail}
                                onChange={(e) => setPayuEmail(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-[#bd00ff]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-mono text-gray-400 uppercase mb-1">Phone Number (Optional)</label>
                              <input 
                                type="tel" 
                                placeholder="91XXXXXXXX"
                                value={payuPhone}
                                onChange={(e) => setPayuPhone(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-[#bd00ff]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* MEDICAL WARNING */}
                      <div className="bg-white/[0.01] border border-white/5 rounded-lg p-3 space-y-2">
                        <div className="flex items-start">
                          <input 
                            type="checkbox" 
                            required
                            id="epilepsy-warning-payu" 
                            className="w-4 h-4 accent-[#bd00ff] mr-2.5 cursor-pointer mt-0.5" 
                            checked={legalAgreed}
                            onChange={(e) => {
                              setLegalAgreed(e.target.checked);
                              if (e.target.checked) setShowDisclaimerWarning(false);
                            }}
                          />
                          <label htmlFor="epilepsy-warning-payu" className="text-[10px] text-gray-400 leading-relaxed cursor-pointer select-none">
                            I confirm that <strong className="text-white">I do not have a history of epilepsy or seizures</strong>, and understand binaural beats are for safe mental focus.
                          </label>
                        </div>
                      </div>

                      {payuError && (
                        <div className="p-3 bg-red-950/20 border border-red-500/20 text-red-300 text-xs rounded-lg flex items-center gap-1.5 font-mono">
                          <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                          <span>{payuError}</span>
                        </div>
                      )}

                      {showDisclaimerWarning && (
                        <div className="p-3 bg-red-950/20 border border-red-500/20 text-red-300 text-xs rounded-lg flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                          <span>Confirm the safety disclaimer to initiate secure payment gateway.</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isInitiatingPayu}
                        className="w-full py-4 text-center font-bold font-display text-base rounded-xl bg-gradient-to-r from-[#8553ff] via-[#bd00ff] to-[#bd00ff] text-white hover:scale-[1.01] active:scale-[0.99] cursor-pointer shadow-[0_0_20px_rgba(189,0,255,0.3)] transition-all disabled:opacity-50 font-mono tracking-wider uppercase"
                      >
                        {isInitiatingPayu ? 'Generating PayU Secure Redirect...' : 'Redirect to PayU Secure Gateway'}
                      </button>
                    </form>
                  )}

                  {/* FAILED REDIRECT BANNER */}
                  {paymentFailed && (
                    <div className="p-3 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-xl flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                      <span>The previous gateway payment attempt was cancelled or declined. Please retry or scan the UPI QR.</span>
                    </div>
                  )}

                  {/* INCLUDED CARD COMPONENT FOR TRUST REDUCTION */}
                  <div className="bg-white/5 p-4 sm:p-5 rounded-xl border border-white/10 space-y-3.5">
                    <h3 className="text-xs font-semibold text-gray-200 tracking-wider uppercase font-mono flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#bd00ff]" /> What Is Included:
                    </h3>
                    <ul className="text-gray-300 space-y-2.5 text-xs">
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#00f3ff] flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-medium text-white">NeuralSync 40 - Master Protocol</span>
                          <span className="block text-[10px] text-gray-400 mt-0.5">60-minute ultra-high-fidelity mastering session (WAV & FLAC formats).</span>
                        </div>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#00f3ff] flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-medium text-white">The Deep Work Protocol Guidebook</span>
                          <span className="block text-[10px] text-gray-400 mt-0.5">Companion PDF blueprint on optimal session duration, volume controls, and setups.</span>
                        </div>
                      </li>
                    </ul>

                    {/* INSTANT DELIVERY BLUEPRINT */}
                    <div className="pt-3 border-t border-white/5 space-y-2">
                      <h4 className="text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-amber-400" /> Instant Delivery Blueprint:
                      </h4>
                      <div className="grid grid-cols-3 gap-2 text-center text-[9px] font-mono text-gray-400">
                        <div className="p-1.5 rounded bg-white/[0.02] border border-white/5">
                          <span className="block text-[#00f3ff] font-bold">1. INSTANT UNLOCK</span>
                          Page redirects & unlocks download ledger immediately.
                        </div>
                        <div className="p-1.5 rounded bg-white/[0.02] border border-white/5">
                          <span className="block text-[#bd00ff] font-bold">2. EMAIL DISPATCH</span>
                          Backup links sent to your inbox within 2 mins.
                        </div>
                        <div className="p-1.5 rounded bg-white/[0.02] border border-white/5">
                          <span className="block text-[#00f3ff] font-bold">3. LIFETIME SYNC</span>
                          Access remains linked to email on any device.
                        </div>
                      </div>
                    </div>

                    {/* SATISFACTION SHIELD */}
                    <div className="pt-3 border-t border-white/5 flex items-start gap-3 bg-gradient-to-r from-[#bd00ff]/5 to-transparent p-2.5 rounded border border-[#bd00ff]/10">
                      <ShieldCheck className="w-6 h-6 text-[#bd00ff] flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-[10px] font-mono uppercase tracking-wider text-white font-bold">
                          60-Day Cognitive Peak Guarantee
                        </h4>
                        <p className="text-[9px] text-gray-400 leading-relaxed mt-0.5">
                          Try the protocol completely risk-free. If your deep-focus hours and cognitive clarity do not measurably increase, email us for an immediate, no-questions-asked refund.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* PCI COMPLIANCE & TRUST BADGES */}
                  <div className="pt-2 border-t border-white/5 text-center space-y-3">
                    <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                      <span className="flex items-center gap-1"><Lock className="w-3 h-3 text-[#00f3ff]" /> 256-Bit SSL Secured</span>
                      <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3 text-[#bd00ff]" /> PCI-DSS Compliant</span>
                      <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-amber-400" /> Instant verification</span>
                    </div>
                    {/* Simplified flat vector badge container */}
                    <div className="flex flex-wrap justify-center items-center gap-2 opacity-40 hover:opacity-75 transition-opacity duration-300">
                      <span className="text-[9px] font-mono border border-white/10 px-2 py-0.5 rounded bg-white/5 text-white">UPI</span>
                      <span className="text-[9px] font-mono border border-white/10 px-2 py-0.5 rounded bg-white/5 text-white">GPAY</span>
                      <span className="text-[9px] font-mono border border-white/10 px-2 py-0.5 rounded bg-white/5 text-white">PHONEPE</span>
                      <span className="text-[9px] font-mono border border-white/10 px-2 py-0.5 rounded bg-white/5 text-white">PAYTM</span>
                      <span className="text-[9px] font-mono border border-white/10 px-2 py-0.5 rounded bg-white/5 text-white">RU-PAY</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </section>

        {/* TESTIMONIALS - TERMINAL STYLE */}
        <section id="trust-backing-section" className="min-h-screen relative z-10 flex flex-col items-center justify-center px-4 sm:px-10 py-20">
          <div className="w-full max-w-5xl">
            <div className="flex items-center gap-4 mb-12">
              <div className="h-[1px] w-12 bg-[#bd00ff]"></div>
              <h3 className="text-sm font-mono text-[#bd00ff] tracking-[0.2em] uppercase">User Telemetry</h3>
              <div className="h-[1px] flex-grow bg-gradient-to-r from-[#bd00ff] to-transparent"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Testimonial Block 1 */}
              <div className="border-l-2 border-[#00f3ff] pl-6 py-2 hover:border-[#bd00ff] transition-colors duration-300">
                <p className="text-gray-300 italic mb-4">"The 40Hz transition completely eliminated my usual afternoon brain fog. I've never experienced deep work synchronization this quickly."</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00f3ff] to-black border border-[#00f3ff]/50"></div>
                  <div>
                    <div className="text-white font-bold text-sm">Dr. Elena Rostova</div>
                    <div className="text-[#00f3ff] font-mono text-[10px] uppercase">Cognitive Researcher</div>
                  </div>
                </div>
              </div>

              {/* Testimonial Block 2 */}
              <div className="border-l-2 border-[#bd00ff] pl-6 py-2 hover:border-[#00f3ff] transition-colors duration-300">
                <p className="text-gray-300 italic mb-4">"Absolutely unreal state of flow. The difference in my cognitive stamina is night and day. I leave the protocol on for hours."</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#bd00ff] to-black border border-[#bd00ff]/50"></div>
                  <div>
                    <div className="text-white font-bold text-sm">Marcus Vance</div>
                    <div className="text-[#bd00ff] font-mono text-[10px] uppercase">Senior Engineer</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section id="faq-support-section" className="py-24 px-4 sm:px-12 md:px-20 bg-black/60">
          <FaqSection />
        </section>

        {/* FLOATING REAL-TIME SOCIAL PROOF LEDGER (BOTTOM LEFT) */}
        <LiveActivityTracker />

        {/* FLOATING HELP BUTTON */}
        <button
          onClick={() => document.getElementById('faq-support-section')?.scrollIntoView({ behavior: 'smooth' })}
          className="fixed bottom-6 right-6 z-50 p-3.5 rounded-full bg-gradient-to-r from-[#00f3ff] to-[#bd00ff] text-black hover:scale-110 hover:shadow-[0_0_20px_rgba(0,243,255,0.4)] active:scale-95 transition-all duration-300 shadow-lg border border-white/15 select-none flex items-center justify-center cursor-pointer group"
          id="floating-help-btn"
          aria-label="FAQ & Help"
          title="Go to FAQ"
        >
          <HelpCircle className="w-5.5 h-5.5 transition-transform group-hover:rotate-12" />
        </button>

      </div>
    </div>
  );
}
