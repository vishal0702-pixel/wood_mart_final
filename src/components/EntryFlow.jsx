import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  Building2,
  ShoppingBag,
  ShieldCheck,
  Clock3,
  AlertCircle,
  Upload,
  CheckCircle2,
  FileText,
  Scale,
  Compass,
  TrendingUp,
} from 'lucide-react';
import { useWoodMart } from '../store/useWoodMartStore.jsx';
import { BrandEmblem, BrandWordmark } from './BrandMark.jsx';
import { SELLER_TYPES, INDIAN_STATES } from '../data/seedData.js';
import { BottomSheet } from './UI.jsx';
import { Avatar, ProfilePicSheet } from './Avatar.jsx';

const SLIDES = [
  {
    icon: Compass,
    title: 'Discover Verified Timber & Mills',
    text: 'Browse CP Teak, Sal, Plywood, MDF, Veneers and logs from sawmills and wholesalers across India.',
    tex: 'wood-teak',
    tag: 'BUYER & SELLER NETWORK',
  },
  {
    icon: Scale,
    title: 'Enquiry-Based, Zero Hidden Checkout',
    text: 'Send one enquiry to multiple suppliers, compare GST-extra quotations side by side, negotiate via chat & finalize directly.',
    tex: 'wood-forest-panel',
    tag: 'TRANSPARENT QUOTATIONS',
  },
  {
    icon: TrendingUp,
    title: 'Grow B2B Leads With Confidence',
    text: 'Sellers manage catalogues, track inventory, answer buyer requirements, and issue versioned PDF quotations.',
    tex: 'wood-rosewood',
    tag: 'REAL-TIME LEAD PIPELINE',
  },
];

const BLANK_BUYER = {
  name: '',
  email: '',
  businessName: '',
  buyerType: 'Business',
  gstNumber: '',
  state: 'Madhya Pradesh',
  city: '',
  address: '',
  avatar: null,
  avatarPreset: 'forest',
};

const BLANK_SELLER = {
  name: '',
  email: '',
  companyName: '',
  sellerType: 'Timber Supplier',
  gstNumber: '',
  regDetails: '',
  state: 'Madhya Pradesh',
  city: '',
  address: '',
  avatar: null,
  avatarPreset: 'maroon',
};

export default function EntryFlow() {
  const {
    state,
    setScreen,
    setRole,
    enterBuyerAsGuest,
    updateBuyerProfile,
    updateSellerProfile,
    setSellerVerificationStatus,
    resubmitSellerDocs,
    completeEntry,
    toast,
  } = useWoodMart();

  const scrollRef = useRef(null);
  const [slideIdx, setSlideIdx] = useState(0);
  // Explicit mode so Register starts clean while Sign In uses saved demo account
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [mobile, setMobile] = useState(
    state.role === 'seller' ? state.sellerProfile.mobile : state.buyerProfile.mobile
  );
  const [mobileErr, setMobileErr] = useState('');
  const [showTerms, setShowTerms] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');

  const [otp, setOtp] = useState(['1', '2', '3', '4', '5', '6']);
  const [otpErr, setOtpErr] = useState('');
  const [timer, setTimer] = useState(30);
  const otpRefs = useRef([]);
  const docFileRefs = useRef({});

  const [buyerForm, setBuyerForm] = useState({ ...state.buyerProfile });
  const [sellerForm, setSellerForm] = useState({ ...state.sellerProfile });
  const [docs, setDocs] = useState(state.sellerProfile.documents);
  const [formErr, setFormErr] = useState({});
  const [showPicSheet, setShowPicSheet] = useState(false);
  const [pendingSubmit, setPendingSubmit] = useState(false);

  // Always reset scroll position when switching entry screens
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [state.screen, slideIdx]);

  // If routed directly to 'profile-setup' (e.g. from Guest "Register New Buyer"),
  // make sure Register mode starts with a clean editable form!
  useEffect(() => {
    if (state.screen === 'profile-setup' && !pendingSubmit) {
      setAuthMode('register');
    }
  }, [state.screen, pendingSubmit]);

  // Keep docs aligned when verification status is toggled in preview
  useEffect(() => {
    setDocs(state.sellerProfile.documents);
  }, [state.sellerProfile.documents]);

  useEffect(() => {
    if (state.screen !== 'otp' || timer <= 0) return undefined;
    const id = setInterval(() => setTimer((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [state.screen, timer]);

  const chooseRole = (nextRole, mode = 'login') => {
    setRole(nextRole);
    setAuthMode(mode);
    setPendingSubmit(false);
    setMobileErr('');
    setOtpErr('');
    setFormErr({});
    if (mode === 'register') {
      setMobile('');
      setBuyerForm({ ...BLANK_BUYER });
      setSellerForm({ ...BLANK_SELLER });
      setDocs([
        { id: 'doc-gst', label: 'GST Certificate', fileName: 'Not uploaded yet', status: 'Required' },
        { id: 'doc-reg', label: 'Business / Trade License', fileName: 'Not uploaded yet', status: 'Required' },
        { id: 'doc-pan', label: 'Authorized ID / PAN', fileName: 'Not uploaded yet', status: 'Required' },
        { id: 'doc-wh', label: 'Warehouse Yard Photo', fileName: 'Optional', status: 'Optional' },
      ]);
      setOtp(['1', '2', '3', '4', '5', '6']);
      // Open the full DOCX-compliant Registration Page directly!
      setScreen('profile-setup');
      return;
    }
    setMobile(nextRole === 'seller' ? state.sellerProfile.mobile : state.buyerProfile.mobile);
    setBuyerForm({ ...state.buyerProfile });
    setSellerForm({ ...state.sellerProfile });
    setOtp(['1', '2', '3', '4', '5', '6']);
    setScreen('phone');
  };

  const clearErr = (field) => {
    setFormErr((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSendOtp = (e) => {
    e?.preventDefault();
    const cleaned = mobile.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleaned)) {
      setMobileErr('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    setMobile(cleaned);
    setMobileErr('');
    setOtpErr('');
    setOtp(authMode === 'login' ? ['1', '2', '3', '4', '5', '6'] : ['', '', '', '', '', '']);
    setTimer(30);
    setScreen('otp');
    toast('Demo OTP sent: 123456');
  };

  const handleOtpPaste = (e) => {
    const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setOtp(next);
    setOtpErr('');
    otpRefs.current[Math.min(pasted.length - 1, 5)]?.focus();
  };

  const handleOtpChange = (idx, val) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    setOtpErr('');
    if (digit && idx < 5) otpRefs.current[idx + 1]?.focus();
  };

  const handleOtpKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleVerifyOtp = (e) => {
    e?.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      setOtpErr('Please enter all 6 digits (Demo OTP: 123456).');
      return;
    }
    setOtpErr('');
    if (authMode === 'register' && pendingSubmit) {
      // Save newly registered account right after OTP verification!
      if (state.role === 'buyer') {
        updateBuyerProfile({
          ...buyerForm,
          name: buyerForm.name.trim(),
          email: buyerForm.email.trim(),
          businessName: buyerForm.businessName.trim(),
          city: buyerForm.city.trim(),
          address: buyerForm.address.trim(),
          gstNumber: buyerForm.gstNumber.trim().toUpperCase(),
          mobile,
        });
        setPendingSubmit(false);
        completeEntry('buyer', true);
      } else {
        updateSellerProfile({
          ...sellerForm,
          name: sellerForm.name.trim(),
          companyName: sellerForm.companyName.trim(),
          email: sellerForm.email.trim(),
          city: sellerForm.city.trim(),
          address: sellerForm.address.trim(),
          regDetails: sellerForm.regDetails.trim(),
          gstNumber: sellerForm.gstNumber.trim().toUpperCase(),
          mobile,
          documents: docs.map((d) => ({
            ...d,
            status: d.fileName === 'Not uploaded yet' ? 'Pending Upload' : 'Under Review',
          })),
          verificationStatus: 'Pending',
        });
        setPendingSubmit(false);
        setScreen('seller-verify');
      }
      return;
    }

    // Existing Login skips straight to Dashboard
    if (state.role === 'buyer') {
      updateBuyerProfile({ mobile });
      completeEntry('buyer', false);
    } else {
      updateSellerProfile({ mobile });
      if (state.sellerProfile.verificationStatus === 'Approved') {
        completeEntry('seller', false);
      } else {
        setScreen('seller-verify');
      }
    }
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const errs = {};
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const cleanedMobile = mobile.replace(/\D/g, '');

    if (!/^[6-9]\d{9}$/.test(cleanedMobile)) {
      errs.mobile = 'Enter a valid 10-digit Indian mobile number (starts with 6–9)';
    }

    if (state.role === 'buyer') {
      if (!buyerForm.name.trim()) errs.name = 'Full name is required';
      if (!buyerForm.email.trim() || !emailRe.test(buyerForm.email.trim())) {
        errs.email = 'Valid email address is required';
      }
      if (!buyerForm.city.trim()) errs.city = 'City is required';
      if (!buyerForm.address.trim()) errs.address = 'Business / delivery address is required';
      if (buyerForm.gstNumber.trim() && !/^[0-9A-Z]{15}$/i.test(buyerForm.gstNumber.trim())) {
        errs.gstNumber = 'GSTIN must be 15 alphanumeric characters';
      }
      if (Object.keys(errs).length) {
        setFormErr(errs);
        toast('Please fill all required fields marked *', 'warning');
        return;
      }
      setMobile(cleanedMobile);
      setFormErr({});
      setPendingSubmit(true);
      setOtp(['1', '2', '3', '4', '5', '6']);
      setTimer(30);
      setScreen('otp');
      toast('Verify OTP (123456) to complete Buyer registration');
    } else {
      if (!sellerForm.name.trim()) errs.name = 'Contact person name is required';
      if (!sellerForm.companyName.trim()) errs.companyName = 'Company name is required';
      if (!sellerForm.email.trim() || !emailRe.test(sellerForm.email.trim())) {
        errs.email = 'Valid business email is required';
      }
      if (!sellerForm.gstNumber.trim() || !/^[0-9A-Z]{15}$/i.test(sellerForm.gstNumber.trim())) {
        errs.gstNumber = 'Valid 15-character GSTIN is required';
      }
      if (!sellerForm.regDetails.trim()) errs.regDetails = 'Registration / license details are required';
      if (!sellerForm.city.trim()) errs.city = 'City is required';
      if (!sellerForm.address.trim()) errs.address = 'Business address is required';
      if (Object.keys(errs).length) {
        setFormErr(errs);
        toast('Please fill all required Seller fields marked *', 'warning');
        return;
      }
      setMobile(cleanedMobile);
      setFormErr({});
      setPendingSubmit(true);
      setOtp(['1', '2', '3', '4', '5', '6']);
      setTimer(30);
      setScreen('otp');
      toast('Verify OTP (123456) to submit Seller verification');
    }
  };

  const handleRealDocUpload = (docId, file) => {
    if (!file) return;
    setDocs((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, fileName: file.name, status: 'Attached' } : d))
    );
    toast(`Attached ${file.name}`);
  };

  const handleMockUpload = (docId) => {
    setDocs((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              fileName: `${d.id.replace('doc-', '').toUpperCase()}_Updated_${Date.now().toString().slice(-3)}.pdf`,
              status: 'Attached',
            }
          : d
      )
    );
    toast('Document attached (Demo)');
  };

  // SCREEN: ONBOARDING
  if (state.screen === 'onboarding') {
    const slide = SLIDES[slideIdx];
    const SlideIcon = slide.icon;
    return (
      <div
        ref={scrollRef}
        className="wm-scroll"
        style={{ display: 'flex', flexDirection: 'column', padding: 18, background: 'var(--wm-card)' }}
      >
        <div className="wm-between mb-3">
          <div className="wm-row" style={{ gap: 8 }}>
            <BrandEmblem size={34} idPrefix="ob" />
            <BrandWordmark size="sm" />
          </div>
          <button type="button" className="wm-link-btn" onClick={() => setScreen('role')}>
            Skip
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={slideIdx}
            initial={{ opacity: 0, x: 26 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -26 }}
            transition={{ duration: 0.25 }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
          >
            <div
              className={`wood-tex ${slide.tex}`}
              style={{
                height: 244,
                borderRadius: 24,
                padding: 22,
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                color: '#fff',
              }}
            >
              <span
                className="wm-pill"
                style={{
                  background: 'rgba(201,154,91,0.28)',
                  color: '#f6e1bf',
                  border: '1px solid rgba(201,154,91,0.5)',
                }}
              >
                {slide.tag}
              </span>
              <div style={{ position: 'relative', zIndex: 2 }}>
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 15,
                    background: 'rgba(255,255,255,0.16)',
                    backdropFilter: 'blur(6px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 12,
                  }}
                >
                  <SlideIcon size={24} />
                </div>
                <div className="font-head fw-700" style={{ fontSize: 12.5, opacity: 0.9 }}>
                  Sample Highlight
                </div>
                <div className="font-head fw-700" style={{ fontSize: 19 }}>
                  500 CFT CP Teak · Bhopal
                </div>
              </div>
            </div>

            <h2 className="mt-3" style={{ fontSize: 23, fontWeight: 800, lineHeight: 1.15 }}>
              {slide.title}
            </h2>
            <p className="text-muted mt-2" style={{ fontSize: 13.5, lineHeight: 1.55 }}>
              {slide.text}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Dots */}
        <div className="wm-row mt-3 mb-3" style={{ justifyContent: 'center', gap: 6 }}>
          {SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSlideIdx(i)}
              aria-label={`Slide ${i + 1}`}
              style={{
                width: i === slideIdx ? 26 : 8,
                height: 8,
                borderRadius: 999,
                border: 'none',
                background: i === slideIdx ? 'var(--wm-primary)' : 'var(--wm-border-strong)',
                transition: 'all 0.22s ease',
              }}
            />
          ))}
        </div>

        <button
          type="button"
          className="wm-btn wm-btn-primary wm-btn-full"
          onClick={() => {
            if (slideIdx < SLIDES.length - 1) setSlideIdx(slideIdx + 1);
            else setScreen('role');
          }}
        >
          {slideIdx < SLIDES.length - 1 ? 'Next' : 'Get Started'} <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  // SCREEN: ROLE SELECTION (Polished Option Page right after Splash & Logout)
  if (state.screen === 'role') {
    const handleSelectSeller = () => {
      if (state.sellerLoggedIn) {
        completeEntry('seller', false);
        return;
      }
      if (state.sellerRegistered) {
        toast('Please sign in or register your Seller account.', 'info');
        chooseRole('seller', 'login');
      } else {
        toast('Register your business to start selling.', 'info');
        chooseRole('seller', 'register');
      }
    };

    return (
      <div
        ref={scrollRef}
        className="wm-scroll"
        style={{ padding: '16px 16px 26px', display: 'flex', flexDirection: 'column', gap: 0 }}
      >
        {/* Clean minimal top header */}
        <div className="wm-between mb-3">
          <div className="wm-row" style={{ gap: 9 }}>
            <BrandEmblem size={38} idPrefix="role" />
            <div style={{ lineHeight: 1.05 }}>
              <div className="font-head fw-700" style={{ fontSize: 16, letterSpacing: '0.08em' }}>
                <span style={{ color: 'var(--wm-brand-green)' }}>WOOD</span>{' '}
                <span style={{ color: 'var(--wm-maroon)' }}>MART</span>
              </div>
              <div className="text-xs text-subtle" style={{ fontSize: 9.5, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                Timber Marketplace
              </div>
            </div>
          </div>
          <button
            type="button"
            className="wm-chip"
            style={{ padding: '5px 11px', fontSize: 11.5 }}
            onClick={() => setScreen('onboarding')}
          >
            Overview
          </button>
        </div>

        {/* Hero Heading */}
        <div style={{ margin: '8px 0 16px', flexShrink: 0 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
            How would you like to continue?
          </h2>
          <p className="text-sm text-muted mt-2" style={{ lineHeight: 1.48 }}>
            Buyers explore freely and sign in only when enquiring. Sellers verify their account first.
          </p>
        </div>

        {/* Buyer Role Card (Green accent) */}
        <div className="wm-role-card mb-3">
          <div className="wm-role-card-bar buyer" />
          <div style={{ padding: 16 }}>
            <div className="wm-row" style={{ gap: 12, alignItems: 'flex-start' }}>
              <div className="wm-role-icon buyer">
                <ShoppingBag size={21} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="wm-between" style={{ gap: 6 }}>
                  <h3 style={{ fontSize: 16.5, fontWeight: 800 }}>Buyer</h3>
                  <span className={`wm-pill ${state.buyerLoggedIn ? 'success' : 'muted'}`}>
                    {state.buyerLoggedIn ? 'Signed In' : 'Guest Mode'}
                  </span>
                </div>
                <p className="text-xs text-muted mt-1" style={{ lineHeight: 1.45 }}>
                  Explore services, timber &amp; plywood, compare GST-extra quotes and calculate CFT.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="wm-btn wm-btn-primary wm-btn-full mt-3"
              onClick={() => enterBuyerAsGuest()}
            >
              {state.buyerLoggedIn ? 'Open Buyer Home' : 'Explore as Buyer'} <ArrowRight size={16} />
            </button>

            {!state.buyerLoggedIn && (
              <div className="wm-grid-2 mt-2">
                <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" onClick={() => chooseRole('buyer', 'login')}>
                  Sign In
                </button>
                <button type="button" className="wm-btn wm-btn-soft wm-btn-sm" onClick={() => chooseRole('buyer', 'register')}>
                  Register New
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Seller / Supplier Role Card (Maroon Red accent) */}
        <div className="wm-role-card">
          <div className="wm-role-card-bar seller" />
          <div style={{ padding: 16 }}>
            <div className="wm-row" style={{ gap: 12, alignItems: 'flex-start' }}>
              <div className="wm-role-icon seller">
                <Building2 size={21} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="wm-between" style={{ gap: 6 }}>
                  <h3 style={{ fontSize: 16.5, fontWeight: 800 }}>Seller / Supplier</h3>
                  <span className={`wm-pill ${state.sellerLoggedIn ? 'success' : state.sellerRegistered ? 'warning' : 'muted'}`}>
                    {state.sellerLoggedIn ? 'Signed In' : state.sellerRegistered ? 'Login Needed' : 'New Seller'}
                  </span>
                </div>
                <p className="text-xs text-muted mt-1" style={{ lineHeight: 1.45 }}>
                  List timber stock, answer buyer enquiries and issue versioned PDF quotations.
                </p>
              </div>
            </div>

            <button
              type="button"
              className="wm-btn wm-btn-maroon wm-btn-full mt-3"
              onClick={handleSelectSeller}
            >
              {state.sellerLoggedIn ? 'Open Seller Dashboard' : 'Continue as Seller'} <ArrowRight size={16} />
            </button>

            {!state.sellerLoggedIn && (
              <div className="wm-grid-2 mt-2">
                <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" onClick={() => chooseRole('seller', 'login')}>
                  Sign In
                </button>
                <button
                  type="button"
                  className="wm-btn wm-btn-sm"
                  style={{ background: 'var(--wm-maroon-soft)', color: 'var(--wm-maroon)' }}
                  onClick={() => chooseRole('seller', 'register')}
                >
                  Register Business
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-subtle mt-3" style={{ textAlign: 'center', lineHeight: 1.5, flexShrink: 0 }}>
          Enquiry-based B2B marketplace · Payment &amp; delivery arranged directly.
        </p>
      </div>
    );
  }

  // SCREEN: MOBILE NUMBER
  if (state.screen === 'phone') {
    const isBuyer = state.role === 'buyer';
    return (
      <div ref={scrollRef} className="wm-scroll" style={{ padding: 18 }}>
        <button type="button" className="wm-icon-btn mb-3" onClick={() => setScreen('role')} aria-label="Back">
          <ArrowLeft size={16} />
        </button>

        {/* Login vs Register switcher */}
        <div className="wm-grid-2 mb-3">
          <button
            type="button"
            className={`wm-chip ${authMode === 'login' ? 'active' : ''}`}
            style={{ justifyContent: 'center' }}
            onClick={() => {
              setAuthMode('login');
              setMobile(isBuyer ? state.buyerProfile.mobile : state.sellerProfile.mobile);
              setMobileErr('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`wm-chip ${authMode === 'register' ? 'active' : ''}`}
            style={{ justifyContent: 'center' }}
            onClick={() => {
              chooseRole(isBuyer ? 'buyer' : 'seller', 'register');
            }}
          >
            Register New
          </button>
        </div>

        <span className={`wm-pill ${isBuyer ? 'primary' : 'teak'}`}>
          {isBuyer ? 'Buyer' : 'Seller / Supplier'} · {authMode === 'login' ? 'Sign In' : 'Registration'}
        </span>
        <h2 className="mt-2" style={{ fontSize: 22, fontWeight: 800 }}>Enter mobile number</h2>
        <p className="text-sm text-muted mt-1 mb-3">
          {authMode === 'login'
            ? 'Demo number pre-filled. We will verify with OTP 123456.'
            : 'Enter a 10-digit Indian mobile number to create your account.'}
        </p>

        <form onSubmit={handleSendOtp}>
          <div className="wm-field">
            <label className="wm-label" htmlFor="wm-mobile">Mobile Number (India) *</label>
            <div className="wm-row">
              <div className="wm-input" style={{ width: 68, textAlign: 'center', fontWeight: 700, flexShrink: 0 }}>
                +91
              </div>
              <input
                id="wm-mobile"
                className={`wm-input tabular ${mobileErr ? 'error' : ''}`}
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value.replace(/\D/g, '').slice(0, 10));
                  setMobileErr('');
                }}
                placeholder="98260 XXXXX"
                autoFocus
              />
            </div>
            {mobileErr && <span className="wm-err-text">{mobileErr}</span>}
          </div>

          <button type="submit" className="wm-btn wm-btn-primary wm-btn-full mt-2">
            Send OTP <ArrowRight size={16} />
          </button>
        </form>

        <div className="wm-between mt-3">
          <button type="button" className="wm-link-btn text-xs" onClick={() => setShowRecovery(true)}>
            Account Recovery?
          </button>
          <button type="button" className="wm-link-btn text-xs" onClick={() => setShowTerms(true)}>
            Terms &amp; Privacy
          </button>
        </div>

        <BottomSheet open={showTerms} onClose={() => setShowTerms(false)} title="Terms & Privacy Policy" center>
          <p className="text-sm text-muted" style={{ lineHeight: 1.55 }}>
            WoodMart connects B2B timber buyers and sellers via an enquiry-based model. Payment, transport, GST invoicing and inspection are coordinated directly between parties. Business GST &amp; KYC documents are used solely for supplier verification (prototype demo — no real data transmitted).
          </p>
        </BottomSheet>

        <BottomSheet open={showRecovery} onClose={() => setShowRecovery(false)} title="Account Recovery" center>
          <p className="text-sm text-muted mb-2">
            Lost access to your registered number? Enter your business email to receive a demo recovery link.
          </p>
          <input
            className="wm-input mb-2"
            type="email"
            placeholder="business@example.in"
            value={recoveryEmail}
            onChange={(e) => setRecoveryEmail(e.target.value)}
          />
          <button
            type="button"
            className="wm-btn wm-btn-primary wm-btn-full"
            onClick={() => {
              if (!recoveryEmail.trim() || !recoveryEmail.includes('@')) {
                toast('Enter a valid email address', 'warning');
                return;
              }
              setRecoveryEmail('');
              setShowRecovery(false);
              toast('Recovery link sent (Sample demo)');
            }}
          >
            Send Recovery Link
          </button>
        </BottomSheet>
      </div>
    );
  }

  // SCREEN: OTP VERIFICATION (Redesigned clean, spacious & responsive)
  if (state.screen === 'otp') {
    const filledCount = otp.filter(Boolean).length;
    return (
      <div ref={scrollRef} className="wm-scroll" style={{ padding: 18 }}>
        {/* Header with back arrow + step indicator */}
        <div className="wm-between mb-3">
          <button
            type="button"
            className="wm-icon-btn"
            onClick={() => setScreen(authMode === 'register' && pendingSubmit ? 'profile-setup' : 'phone')}
            aria-label="Back"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="wm-row" style={{ gap: 5 }} aria-label="Step 2 of 3">
            <span style={{ width: 16, height: 4, borderRadius: 99, background: 'var(--wm-primary)' }} />
            <span style={{ width: 24, height: 4, borderRadius: 99, background: 'var(--wm-primary)' }} />
            <span style={{ width: 10, height: 4, borderRadius: 99, background: 'var(--wm-border-strong)' }} />
          </div>
          <span className="text-xs text-muted fw-600">Step 2/{authMode === 'login' ? '2' : '3'}</span>
        </div>

        <div className="wm-card" style={{ padding: 20 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 15,
              background: 'var(--wm-primary-soft)',
              color: 'var(--wm-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 14,
            }}
          >
            <ShieldCheck size={24} />
          </div>

          <h2 style={{ fontSize: 22, fontWeight: 800 }}>Verify your number</h2>
          <div className="wm-between mt-2" style={{ gap: 8 }}>
            <span className="text-sm text-muted tabular">
              Code sent to <strong style={{ color: 'var(--wm-text)' }}>+91 {mobile}</strong>
            </span>
            <button
              type="button"
              className="wm-link-btn text-xs"
              style={{ padding: 0, flexShrink: 0 }}
              onClick={() => setScreen('phone')}
            >
              Change
            </button>
          </div>

          <form onSubmit={handleVerifyOtp}>
            <div className="wm-otp-row" onPaste={handleOtpPaste}>
              {otp.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => (otpRefs.current[i] = el)}
                  className={`wm-otp-box ${d ? 'filled' : ''} ${otpErr ? 'error' : ''}`}
                  inputMode="numeric"
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  maxLength={1}
                  value={d}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  onFocus={(e) => e.target.select()}
                  aria-label={`OTP digit ${i + 1}`}
                />
              ))}
            </div>

            {otpErr && <div className="wm-err-text mb-2">{otpErr}</div>}

            <div className="wm-between mb-3" style={{ gap: 8 }}>
              <button
                type="button"
                className="wm-chip"
                style={{ padding: '5px 10px', fontSize: 11 }}
                onClick={() => {
                  setOtp(['1', '2', '3', '4', '5', '6']);
                  setOtpErr('');
                  otpRefs.current[5]?.focus();
                }}
              >
                Fill Demo OTP: 123456
              </button>
              <span className="text-xs text-subtle tabular">{filledCount}/6</span>
            </div>

            <button
              type="submit"
              className="wm-btn wm-btn-primary wm-btn-full"
              disabled={filledCount < 6}
            >
              {authMode === 'login' ? 'Verify & Sign In' : 'Verify & Continue'} <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-3" style={{ textAlign: 'center' }}>
            {timer > 0 ? (
              <span className="wm-pill muted tabular">
                <Clock3 size={11} /> Resend in 00:{String(timer).padStart(2, '0')}
              </span>
            ) : (
              <button
                type="button"
                className="wm-link-btn text-xs"
                onClick={() => {
                  setTimer(30);
                  setOtpErr('');
                  setOtp(['1', '2', '3', '4', '5', '6']);
                  toast('New OTP sent (123456)');
                }}
              >
                Resend OTP
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // SCREEN: FULL REGISTRATION PAGE (Matches DOCX §3 Buyer & §4 Seller)
  if (state.screen === 'profile-setup') {
    const isBuyer = state.role === 'buyer';
    return (
      <div ref={scrollRef} className="wm-scroll" style={{ padding: 18 }}>
        <div className="wm-between mb-3">
          <button type="button" className="wm-icon-btn" onClick={() => setScreen('role')} aria-label="Back to role selection">
            <ArrowLeft size={16} />
          </button>
          <button
            type="button"
            className="wm-link-btn text-xs"
            onClick={() => chooseRole(isBuyer ? 'buyer' : 'seller', 'login')}
          >
            Already registered? Sign In
          </button>
        </div>

        <span className={`wm-pill ${isBuyer ? 'primary' : 'teak'}`}>
          {isBuyer ? 'Buyer Registration' : 'Seller Registration & KYC'}
        </span>
        <h2 className="mt-2" style={{ fontSize: 22, fontWeight: 800 }}>
          {isBuyer ? 'Create Buyer Account' : 'Register Your Timber Business'}
        </h2>
        <p className="text-xs text-muted mt-1 mb-3">
          {isBuyer
            ? 'Fill your details as per WoodMart Buyer onboarding. You will verify mobile OTP next.'
            : 'Complete your business & KYC details. Full seller access unlocks after verification approval.'}
        </p>

        {/* Buyer vs Seller quick toggle inside Register page */}
        <div className="wm-grid-2 mb-3">
          <button
            type="button"
            className={`wm-chip ${isBuyer ? 'active' : ''}`}
            style={{ justifyContent: 'center' }}
            onClick={() => chooseRole('buyer', 'register')}
          >
            Buyer Form
          </button>
          <button
            type="button"
            className={`wm-chip ${!isBuyer ? 'active' : ''}`}
            style={{ justifyContent: 'center' }}
            onClick={() => chooseRole('seller', 'register')}
          >
            Seller Form
          </button>
        </div>

        {/* Profile Picture / Business Logo Picker */}
        <div className="wm-card-muted mb-3" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar
            src={isBuyer ? buyerForm.avatar : sellerForm.avatar}
            name={isBuyer ? buyerForm.name || 'Buyer' : sellerForm.companyName || sellerForm.name || 'Seller'}
            preset={isBuyer ? buyerForm.avatarPreset : sellerForm.avatarPreset}
            size={62}
            borderColor="var(--wm-amber)"
            showEdit
            onEdit={() => setShowPicSheet(true)}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="text-sm fw-700">{isBuyer ? 'Profile Picture' : 'Business Logo / Photo'}</div>
            <div className="text-xs text-muted mt-1">
              {isBuyer ? 'Upload photo or choose a WoodMart badge.' : 'Shown on catalogue, quotes & chats.'}
            </div>
            <button type="button" className="wm-link-btn text-xs mt-1" style={{ padding: 0 }} onClick={() => setShowPicSheet(true)}>
              {(isBuyer ? buyerForm.avatar : sellerForm.avatar) ? 'Change / Remove photo' : 'Upload photo'}
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveProfile} noValidate>
          {/* Shared Mobile Number field inside Register Form */}
          <div className="wm-field">
            <label className="wm-label" htmlFor="reg-mobile">Mobile Number (India) *</label>
            <div className="wm-row">
              <div className="wm-input" style={{ width: 64, textAlign: 'center', fontWeight: 700, flexShrink: 0 }}>+91</div>
              <input
                id="reg-mobile"
                className={`wm-input tabular ${formErr.mobile ? 'error' : ''}`}
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="98260 XXXXX"
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value.replace(/\D/g, '').slice(0, 10));
                  clearErr('mobile');
                }}
              />
            </div>
            {formErr.mobile && <span className="wm-err-text">{formErr.mobile}</span>}
          </div>

          {isBuyer ? (
            <>
              <div className="wm-field">
                <label className="wm-label" htmlFor="b-name">Full Name *</label>
                <input
                  id="b-name"
                  className={`wm-input ${formErr.name ? 'error' : ''}`}
                  placeholder="e.g. Rajesh Sharma"
                  value={buyerForm.name}
                  onChange={(e) => { setBuyerForm({ ...buyerForm, name: e.target.value }); clearErr('name'); }}
                />
                {formErr.name && <span className="wm-err-text">{formErr.name}</span>}
              </div>
              <div className="wm-field">
                <label className="wm-label" htmlFor="b-email">Email *</label>
                <input
                  id="b-email"
                  type="email"
                  className={`wm-input ${formErr.email ? 'error' : ''}`}
                  placeholder="name@company.in"
                  value={buyerForm.email}
                  onChange={(e) => { setBuyerForm({ ...buyerForm, email: e.target.value }); clearErr('email'); }}
                />
                {formErr.email && <span className="wm-err-text">{formErr.email}</span>}
              </div>
              <div className="wm-field">
                <label className="wm-label" htmlFor="b-biz">Business Name (Optional)</label>
                <input
                  id="b-biz"
                  className="wm-input"
                  placeholder="e.g. Sharma Furniture Works"
                  value={buyerForm.businessName}
                  onChange={(e) => setBuyerForm({ ...buyerForm, businessName: e.target.value })}
                />
              </div>
              <div className="wm-grid-2">
                <div className="wm-field">
                  <label className="wm-label" htmlFor="b-type">Buyer Type *</label>
                  <select
                    id="b-type"
                    className="wm-select"
                    value={buyerForm.buyerType}
                    onChange={(e) => setBuyerForm({ ...buyerForm, buyerType: e.target.value })}
                  >
                    <option value="Business">Business</option>
                    <option value="Individual">Individual</option>
                  </select>
                </div>
                <div className="wm-field">
                  <label className="wm-label" htmlFor="b-city">City *</label>
                  <input
                    id="b-city"
                    className={`wm-input ${formErr.city ? 'error' : ''}`}
                    placeholder="Bhopal"
                    value={buyerForm.city}
                    onChange={(e) => { setBuyerForm({ ...buyerForm, city: e.target.value }); clearErr('city'); }}
                  />
                  {formErr.city && <span className="wm-err-text">{formErr.city}</span>}
                </div>
              </div>
              <div className="wm-field">
                <label className="wm-label" htmlFor="b-gst">GST Number (Optional)</label>
                <input
                  id="b-gst"
                  className={`wm-input ${formErr.gstNumber ? 'error' : ''}`}
                  maxLength={15}
                  placeholder="23AABCS1429B1Z5"
                  value={buyerForm.gstNumber}
                  onChange={(e) => { setBuyerForm({ ...buyerForm, gstNumber: e.target.value.toUpperCase() }); clearErr('gstNumber'); }}
                />
                {formErr.gstNumber && <span className="wm-err-text">{formErr.gstNumber}</span>}
              </div>
              <div className="wm-field">
                <label className="wm-label" htmlFor="b-state">State *</label>
                <select
                  id="b-state"
                  className="wm-select"
                  value={buyerForm.state}
                  onChange={(e) => setBuyerForm({ ...buyerForm, state: e.target.value })}
                >
                  {INDIAN_STATES.map((st) => <option key={st}>{st}</option>)}
                </select>
              </div>
              <div className="wm-field">
                <label className="wm-label" htmlFor="b-addr">Business Address *</label>
                <textarea
                  id="b-addr"
                  className={`wm-textarea ${formErr.address ? 'error' : ''}`}
                  placeholder="Street, industrial area, pin code"
                  value={buyerForm.address}
                  onChange={(e) => { setBuyerForm({ ...buyerForm, address: e.target.value }); clearErr('address'); }}
                />
                {formErr.address && <span className="wm-err-text">{formErr.address}</span>}
              </div>
            </>
          ) : (
            <>
              <div className="wm-field">
                <label className="wm-label" htmlFor="s-name">Contact Name *</label>
                <input
                  id="s-name"
                  className={`wm-input ${formErr.name ? 'error' : ''}`}
                  placeholder="e.g. Ankit Verma"
                  value={sellerForm.name}
                  onChange={(e) => { setSellerForm({ ...sellerForm, name: e.target.value }); clearErr('name'); }}
                />
                {formErr.name && <span className="wm-err-text">{formErr.name}</span>}
              </div>
              <div className="wm-field">
                <label className="wm-label" htmlFor="s-email">Business Email *</label>
                <input
                  id="s-email"
                  type="email"
                  className={`wm-input ${formErr.email ? 'error' : ''}`}
                  placeholder="sales@company.in"
                  value={sellerForm.email}
                  onChange={(e) => { setSellerForm({ ...sellerForm, email: e.target.value }); clearErr('email'); }}
                />
                {formErr.email && <span className="wm-err-text">{formErr.email}</span>}
              </div>
              <div className="wm-field">
                <label className="wm-label" htmlFor="s-comp">Company Name *</label>
                <input
                  id="s-comp"
                  className={`wm-input ${formErr.companyName ? 'error' : ''}`}
                  placeholder="e.g. Bhopal Timber Corp"
                  value={sellerForm.companyName}
                  onChange={(e) => { setSellerForm({ ...sellerForm, companyName: e.target.value }); clearErr('companyName'); }}
                />
                {formErr.companyName && <span className="wm-err-text">{formErr.companyName}</span>}
              </div>
              <div className="wm-field">
                <label className="wm-label" htmlFor="s-type">Seller Type *</label>
                <select
                  id="s-type"
                  className="wm-select"
                  value={sellerForm.sellerType}
                  onChange={(e) => setSellerForm({ ...sellerForm, sellerType: e.target.value })}
                >
                  {SELLER_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="wm-field">
                <label className="wm-label" htmlFor="s-gst">GST Number *</label>
                <input
                  id="s-gst"
                  className={`wm-input ${formErr.gstNumber ? 'error' : ''}`}
                  maxLength={15}
                  placeholder="23BBFPT8842K1Z9"
                  value={sellerForm.gstNumber}
                  onChange={(e) => { setSellerForm({ ...sellerForm, gstNumber: e.target.value.toUpperCase() }); clearErr('gstNumber'); }}
                />
                {formErr.gstNumber && <span className="wm-err-text">{formErr.gstNumber}</span>}
              </div>
              <div className="wm-field">
                <label className="wm-label" htmlFor="s-reg">Registration Details / Timber License *</label>
                <input
                  id="s-reg"
                  className={`wm-input ${formErr.regDetails ? 'error' : ''}`}
                  placeholder="e.g. MP Timber License #TL-BPL-048"
                  value={sellerForm.regDetails}
                  onChange={(e) => { setSellerForm({ ...sellerForm, regDetails: e.target.value }); clearErr('regDetails'); }}
                />
                {formErr.regDetails && <span className="wm-err-text">{formErr.regDetails}</span>}
              </div>
              <div className="wm-grid-2">
                <div className="wm-field">
                  <label className="wm-label" htmlFor="s-state">State *</label>
                  <select
                    id="s-state"
                    className="wm-select"
                    value={sellerForm.state}
                    onChange={(e) => setSellerForm({ ...sellerForm, state: e.target.value })}
                  >
                    {INDIAN_STATES.map((st) => <option key={st}>{st}</option>)}
                  </select>
                </div>
                <div className="wm-field">
                  <label className="wm-label" htmlFor="s-city">City *</label>
                  <input
                    id="s-city"
                    className={`wm-input ${formErr.city ? 'error' : ''}`}
                    placeholder="Bhopal"
                    value={sellerForm.city}
                    onChange={(e) => { setSellerForm({ ...sellerForm, city: e.target.value }); clearErr('city'); }}
                  />
                  {formErr.city && <span className="wm-err-text">{formErr.city}</span>}
                </div>
              </div>
              <div className="wm-field">
                <label className="wm-label" htmlFor="s-addr">Business / Yard Address *</label>
                <textarea
                  id="s-addr"
                  className={`wm-textarea ${formErr.address ? 'error' : ''}`}
                  placeholder="Timber market sector, plot no., pin code"
                  value={sellerForm.address}
                  onChange={(e) => { setSellerForm({ ...sellerForm, address: e.target.value }); clearErr('address'); }}
                />
                {formErr.address && <span className="wm-err-text">{formErr.address}</span>}
              </div>

              <div className="wm-card-muted mb-3">
                <div className="wm-between mb-2">
                  <span className="text-xs fw-700">Business Documents (KYC)</span>
                  <span className="wm-sample-tag">Upload</span>
                </div>
                {docs.map((doc) => (
                  <div key={doc.id} className="wm-between mb-2" style={{ gap: 6 }}>
                    <div className="wm-row" style={{ minWidth: 0 }}>
                      <FileText size={14} color="var(--wm-primary)" />
                      <div style={{ minWidth: 0 }}>
                        <div className="text-xs fw-700 truncate">{doc.label}</div>
                        <div className="text-xs text-subtle truncate">{doc.fileName}</div>
                      </div>
                    </div>
                    <input
                      ref={(el) => (docFileRefs.current[doc.id] = el)}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      style={{ display: 'none' }}
                      onChange={(e) => handleRealDocUpload(doc.id, e.target.files?.[0])}
                    />
                    <button
                      type="button"
                      className="wm-btn wm-btn-outline wm-btn-sm"
                      style={{ minHeight: 30, padding: '4px 9px', fontSize: 11 }}
                      onClick={() => docFileRefs.current[doc.id]?.click()}
                    >
                      <Upload size={12} /> {doc.fileName === 'Not uploaded yet' || doc.fileName === 'Optional' ? 'Upload' : 'Replace'}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          <button type="submit" className="wm-btn wm-btn-primary wm-btn-full">
            {isBuyer ? 'Continue to OTP Verification' : 'Verify OTP & Submit for Approval'} <ArrowRight size={16} />
          </button>
        </form>

        <ProfilePicSheet
          open={showPicSheet}
          onClose={() => setShowPicSheet(false)}
          title={isBuyer ? 'Buyer Profile Picture' : 'Seller Business Logo'}
          name={isBuyer ? buyerForm.name || 'Buyer' : sellerForm.companyName || sellerForm.name || 'Seller'}
          avatar={isBuyer ? buyerForm.avatar : sellerForm.avatar}
          avatarPreset={isBuyer ? buyerForm.avatarPreset : sellerForm.avatarPreset}
          onSave={(patch) => {
            if (isBuyer) setBuyerForm((f) => ({ ...f, ...patch }));
            else setSellerForm((f) => ({ ...f, ...patch }));
          }}
        />
      </div>
    );
  }

  // SCREEN: SELLER VERIFICATION STATUS (Pending / Approved / Rejected + Resubmission)
  const vStatus = state.sellerProfile.verificationStatus;
  return (
    <div ref={scrollRef} className="wm-scroll" style={{ padding: 18 }}>
      <div className="wm-between mb-3">
        <button
          type="button"
          className="wm-icon-btn"
          onClick={() => setScreen(state.authDone ? 'app' : 'profile-setup')}
          aria-label="Back"
        >
          <ArrowLeft size={16} />
        </button>
        <span className="wm-sample-tag">KYC Preview Controls</span>
      </div>

      {/* Prototype demo switcher for all 3 statuses */}
      <div className="wm-grid-3 mb-3">
        {['Pending', 'Approved', 'Rejected'].map((st) => (
          <button
            key={st}
            type="button"
            className={`wm-chip ${vStatus === st ? 'active' : ''}`}
            style={{ justifyContent: 'center' }}
            onClick={() => setSellerVerificationStatus(st)}
          >
            {st}
          </button>
        ))}
      </div>

      <motion.div
        key={vStatus}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="wm-card"
        style={{ textAlign: 'center', padding: 22 }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 20,
            margin: '0 auto 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background:
              vStatus === 'Approved'
                ? 'var(--wm-success-bg)'
                : vStatus === 'Rejected'
                  ? 'var(--wm-danger-bg)'
                  : 'var(--wm-warning-bg)',
            color:
              vStatus === 'Approved'
                ? 'var(--wm-success)'
                : vStatus === 'Rejected'
                  ? 'var(--wm-danger)'
                  : 'var(--wm-warning)',
          }}
        >
          {vStatus === 'Approved' ? (
            <ShieldCheck size={32} />
          ) : vStatus === 'Rejected' ? (
            <AlertCircle size={32} />
          ) : (
            <Clock3 size={32} />
          )}
        </div>

        <span
          className={`wm-pill ${
            vStatus === 'Approved' ? 'success' : vStatus === 'Rejected' ? 'danger' : 'warning'
          }`}
        >
          Verification {vStatus}
        </span>

        <h2 className="mt-2" style={{ fontSize: 21, fontWeight: 800 }}>
          {vStatus === 'Approved' && 'Business Verified!'}
          {vStatus === 'Pending' && 'Verification Under Review'}
          {vStatus === 'Rejected' && 'Action Needed: Resubmit Docs'}
        </h2>

        <p className="text-sm text-muted mt-2" style={{ lineHeight: 1.5 }}>
          {vStatus === 'Approved' &&
            `${state.sellerProfile.companyName} is verified and ready to publish products, receive leads, and issue quotations.`}
          {vStatus === 'Pending' &&
            'Our verification team reviews GST and trade license documents within 24 hours. Full publishing unlocks once approved.'}
          {vStatus === 'Rejected' && state.sellerProfile.rejectionReason}
        </p>
      </motion.div>

      <div className="wm-card mt-3">
        <div className="text-xs fw-700 text-muted mb-2">Submitted Documents</div>
        {docs.map((doc) => (
          <div key={doc.id} className="wm-between mb-2">
            <div className="wm-row" style={{ minWidth: 0 }}>
              <FileText size={14} color="var(--wm-text-muted)" />
              <div style={{ minWidth: 0 }}>
                <div className="text-xs fw-700 truncate">{doc.label}</div>
                <div className="text-xs text-subtle truncate">{doc.fileName}</div>
              </div>
            </div>
            {vStatus === 'Rejected' ? (
              <button
                type="button"
                className="wm-btn wm-btn-outline wm-btn-sm"
                style={{ minHeight: 30, fontSize: 11, padding: '4px 9px' }}
                onClick={() => handleMockUpload(doc.id)}
              >
                <Upload size={11} /> Re-upload
              </button>
            ) : (
              <span className={`wm-pill ${vStatus === 'Approved' ? 'success' : 'warning'}`}>
                {vStatus === 'Approved' ? (
                  <>
                    <CheckCircle2 size={10} /> Verified
                  </>
                ) : (
                  'Pending'
                )}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {vStatus === 'Rejected' && (
          <button type="button" className="wm-btn wm-btn-teak wm-btn-full" onClick={() => resubmitSellerDocs(docs)}>
            Resubmit Documents for Review
          </button>
        )}
        <button
          type="button"
          className="wm-btn wm-btn-primary wm-btn-full"
          onClick={() => completeEntry('seller', authMode === 'register')}
        >
          {vStatus === 'Approved' ? 'Open Seller Dashboard' : 'Preview Seller Dashboard'} <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
