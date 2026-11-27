'use client';

import React, { useEffect, useRef, useState } from 'react';

const CONTACT_EMAIL = 'm87@bld.co.ke';

type CalcClassKey = 'van' | 'coaster' | 'coach';
type IntakeTab = 'client' | 'fleet';

const YIELD_RATES: Record<CalcClassKey, { label: string; min: number; max: number }> = {
  van: { label: '14-Seater Executive Van', min: 8500, max: 12000 },
  coaster: { label: '29-33 Seater Coaster', min: 14000, max: 19000 },
  coach: { label: '45-51 Seater Coach', min: 22000, max: 30000 },
};

interface ClientSubmission {
  ref: string;
  emailNotified: boolean;
  contactName: string;
  organization: string;
  phone: string;
  email: string;
  vehicleClass: string;
  tripType: string;
  pickup: string;
  destination: string;
  tripDate: string;
  timeWindow: string;
  notes: string;
}

interface FleetSubmission {
  ref: string;
  emailNotified: boolean;
  ownerName: string;
  companyName: string;
  phone: string;
  email: string;
  vehicleClass: string;
  fleetCount: string;
  licenseType: string;
  baseLocation: string;
  idleWindows: string;
  notes: string;
}

function formatNum(val: number): string {
  return Math.round(val).toLocaleString('en-KE');
}

function formatMillions(val: number): string {
  if (val >= 1_000_000) {
    return `${(val / 1_000_000).toFixed(2)}M`;
  }
  return formatNum(val);
}

export default function M87Landing() {
  // Navigation & Hero Video State
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [reelPaused, setReelPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Calculator State
  const [calcClass, setCalcClass] = useState<CalcClassKey>('coaster');
  const [calcVehicles, setCalcVehicles] = useState(2);
  const [calcDays, setCalcDays] = useState(3);
  const [displayMin, setDisplayMin] = useState(336_000);
  const [displayMax, setDisplayMax] = useState(456_000);
  const displayRef = useRef({ min: 336_000, max: 456_000 });

  // Intake Studio State
  const [activeTab, setActiveTab] = useState<IntakeTab>('client');
  const [highlightedFields, setHighlightedFields] = useState<Record<string, boolean>>({});
  const [minDate, setMinDate] = useState('');
  const intakeRef = useRef<HTMLElement | null>(null);

  // Client Form State
  const [cForm, setCForm] = useState({
    contactName: '',
    organization: '',
    phone: '',
    email: '',
    vehicleClass: '',
    tripType: '',
    pickup: '',
    destination: '',
    tripDate: '',
    timeWindow: 'Off-Peak Mid-Day (09:30-15:30 EAT)',
    notes: '',
  });
  const [cErrors, setCErrors] = useState<Record<string, boolean>>({});
  const [cErrorMsg, setCErrorMsg] = useState('');
  const [cSubmitting, setCSubmitting] = useState(false);
  const [cConfirmed, setCConfirmed] = useState<ClientSubmission | null>(null);

  // Fleet Form State
  const [fForm, setFForm] = useState({
    ownerName: '',
    companyName: '',
    phone: '',
    email: '',
    vehicleClass: '',
    fleetCount: '',
    licenseType: '',
    baseLocation: '',
    idleWindows: 'Weekday Off-Peak (09:30-15:30 EAT)',
    notes: '',
  });
  const [fErrors, setFErrors] = useState<Record<string, boolean>>({});
  const [fErrorMsg, setFErrorMsg] = useState('');
  const [fSubmitting, setFSubmitting] = useState(false);
  const [fConfirmed, setFConfirmed] = useState<FleetSubmission | null>(null);

  // Sticky frosted topbar
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Today's date floor for trip start input
  useEffect(() => {
    setMinDate(new Date().toISOString().split('T')[0]);
  }, []);

  // Reduced-motion video handling & choreographed scroll reveals
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced && videoRef.current) {
      videoRef.current.pause();
      setReelPaused(true);
    }

    if (reduced || !('IntersectionObserver' in window)) return;

    document.documentElement.classList.add('js-motion');
    const nodes = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    nodes.forEach((el) => observer.observe(el));

    const rafId = requestAnimationFrame(() => {
      nodes.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.98) {
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      });
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  // Smooth animated KES counter
  useEffect(() => {
    const rate = YIELD_RATES[calcClass];
    const monthlyDays = calcDays * 4;
    const targetMin = calcVehicles * monthlyDays * rate.min;
    const targetMax = calcVehicles * monthlyDays * rate.max;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      displayRef.current = { min: targetMin, max: targetMax };
      setDisplayMin(targetMin);
      setDisplayMax(targetMax);
      return;
    }

    const startMin = displayRef.current.min;
    const startMax = displayRef.current.max;
    const startTime = performance.now();
    const duration = 300;
    let frameId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const curMin = startMin + (targetMin - startMin) * eased;
      const curMax = startMax + (targetMax - startMax) * eased;
      displayRef.current = { min: curMin, max: curMax };
      setDisplayMin(curMin);
      setDisplayMax(curMax);
      if (t < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        displayRef.current = { min: targetMin, max: targetMax };
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [calcClass, calcVehicles, calcDays]);

  const flashFields = (keys: string[]) => {
    const next: Record<string, boolean> = {};
    keys.forEach((k) => {
      next[k] = true;
    });
    setHighlightedFields(next);
    setTimeout(() => setHighlightedFields({}), 1800);
  };

  const openIntakeTab = (tab: IntakeTab, shouldScroll = true) => {
    setActiveTab(tab);
    setMobileOpen(false);
    if (shouldScroll && intakeRef.current) {
      intakeRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectVehicle = (vehicleClass: string) => {
    setCForm((prev) => ({ ...prev, vehicleClass }));
    setCConfirmed(null);
    openIntakeTab('client', true);
    flashFields(['cVehicle']);
  };

  const handleCalcPrefill = () => {
    const idleWindows =
      calcDays >= 5
        ? 'Weekday Off-Peak + Weekends'
        : 'Weekday Off-Peak (09:30-15:30 EAT)';
    setFForm((prev) => ({
      ...prev,
      vehicleClass: YIELD_RATES[calcClass].label,
      fleetCount: String(calcVehicles),
      idleWindows,
    }));
    setFConfirmed(null);
    openIntakeTab('fleet', true);
    flashFields(['fClass', 'fCount', 'fAvailability']);
  };

  const toggleReel = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setReelPaused(false);
    } else {
      video.pause();
      setReelPaused(true);
    }
  };

  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const requiredKeys: Array<keyof typeof cForm> = [
      'contactName',
      'organization',
      'phone',
      'email',
      'vehicleClass',
      'tripType',
      'pickup',
      'destination',
      'tripDate',
      'timeWindow',
    ];

    const errs: Record<string, boolean> = {};
    requiredKeys.forEach((k) => {
      const val = cForm[k].trim();
      if (!val) errs[k] = true;
      if (k === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        errs[k] = true;
      }
    });

    if (Object.keys(errs).length > 0) {
      setCErrors(errs);
      setCErrorMsg('Please complete all highlighted required fields.');
      return;
    }

    setCErrors({});
    setCErrorMsg('');
    setCSubmitting(true);

    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'client_charter', ...cForm }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not submit charter request.');
      }
      setCConfirmed({ ref: json.ref, emailNotified: Boolean(json.emailNotified), ...cForm });
    } catch (err) {
      setCErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit right now. Please try again.'
      );
    } finally {
      setCSubmitting(false);
    }
  };

  const handleFleetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const requiredKeys: Array<keyof typeof fForm> = [
      'ownerName',
      'companyName',
      'phone',
      'vehicleClass',
      'fleetCount',
      'licenseType',
      'baseLocation',
      'idleWindows',
    ];

    const errs: Record<string, boolean> = {};
    requiredKeys.forEach((k) => {
      if (!fForm[k].trim()) errs[k] = true;
    });
    if (fForm.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fForm.email.trim())) {
      errs.email = true;
    }

    if (Object.keys(errs).length > 0) {
      setFErrors(errs);
      setFErrorMsg('Please complete all highlighted required fields.');
      return;
    }

    setFErrors({});
    setFErrorMsg('');
    setFSubmitting(true);

    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'fleet_partner', ...fForm }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not register fleet profile.');
      }
      setFConfirmed({ ref: json.ref, emailNotified: Boolean(json.emailNotified), ...fForm });
    } catch (err) {
      setFErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit right now. Please try again.'
      );
    } finally {
      setFSubmitting(false);
    }
  };

  const buildClientMailto = (sub: ClientSubmission) => {
    const subject = encodeURIComponent(`[${sub.ref}] Charter Request — ${sub.organization}`);
    const body = encodeURIComponent(
      [
        `Reference: ${sub.ref}`,
        `Name: ${sub.contactName}`,
        `Organization: ${sub.organization}`,
        `Phone: ${sub.phone}`,
        `Vehicle Class: ${sub.vehicleClass}`,
        `Trip Type: ${sub.tripType}`,
        `Route: ${sub.pickup} -> ${sub.destination}`,
        `Schedule: ${sub.tripDate} | ${sub.timeWindow}`,
        sub.notes ? `Notes: ${sub.notes}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );
    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const buildFleetMailto = (sub: FleetSubmission) => {
    const subject = encodeURIComponent(`[${sub.ref}] Fleet Partner — ${sub.companyName}`);
    const body = encodeURIComponent(
      [
        `Reference: ${sub.ref}`,
        `Owner/Manager: ${sub.ownerName}`,
        `Company/SACCO: ${sub.companyName}`,
        `Phone: ${sub.phone}`,
        `Fleet: ${sub.fleetCount}x ${sub.vehicleClass}`,
        `License: ${sub.licenseType}`,
        `Base: ${sub.baseLocation}`,
        `Windows: ${sub.idleWindows}`,
        sub.notes ? `Notes: ${sub.notes}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );
    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      <div className="m87-app" id="top">
        {/* FLOATING CINEMA TOPBAR */}
        <header className={`topbar ${scrolled ? 'is-scrolled' : ''}`} id="topbar">
          <div className="wrap topbar__inner">
            <a href="#top" className="brand" aria-label="M87 Charters by Messier 87">
              <img
                className="brand__logo"
                src="/assets/m87-logo.svg"
                alt="M87 Charters"
                width={126}
                height={32}
              />
              <span className="brand__divider" aria-hidden="true" />
              <span className="brand__tag">CHARTERS &middot; NBO</span>
            </a>

            <nav className="nav" aria-label="Primary Navigation">
              <a href="#network">Network</a>
              <a href="#fleet">Fleet</a>
              <a href="#yield">Off-Peak Yield</a>
              <a href="#protocol">Protocol</a>
            </nav>

            <div className="topbar__actions">
              <button type="button" className="link-btn" onClick={() => openIntakeTab('fleet')}>
                List Your Fleet
              </button>
              <button
                type="button"
                className="pill-btn pill-btn--amber pill-btn--sm"
                onClick={() => openIntakeTab('client')}
              >
                Request a Bus
              </button>
            </div>

            <button
              type="button"
              className="menu-btn"
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              <span />
              <span />
            </button>
          </div>

          <div className="mobile-nav" hidden={!mobileOpen}>
            <a href="#network" onClick={() => setMobileOpen(false)}>
              Network
            </a>
            <a href="#fleet" onClick={() => setMobileOpen(false)}>
              Fleet
            </a>
            <a href="#yield" onClick={() => setMobileOpen(false)}>
              Off-Peak Yield
            </a>
            <a href="#protocol" onClick={() => setMobileOpen(false)}>
              Protocol
            </a>
            <div className="mobile-nav__actions">
              <button
                type="button"
                className="pill-btn pill-btn--amber"
                onClick={() => openIntakeTab('client')}
              >
                Request a Bus
              </button>
              <button
                type="button"
                className="pill-btn pill-btn--glass"
                onClick={() => openIntakeTab('fleet')}
              >
                List Your Fleet
              </button>
            </div>
          </div>
        </header>

        {/* CHAPTER 01: FULL-BLEED CINEMA HERO */}
        <section className="hero" aria-label="M87 Charters Nairobi">
          <div className="hero__media">
            <video
              ref={videoRef}
              className="hero__video"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/assets/hero-coach.jpg"
              aria-hidden="true"
            >
              <source src="/assets/hero-reel.mp4" type="video/mp4" />
            </video>
            <img className="hero__fallback" src="/assets/hero-coach.jpg" alt="" aria-hidden="true" />
          </div>

          <div className="hero__scrim" aria-hidden="true" />

          <div className="wrap hero__content">
            <div className="hero__eyebrow hero-stagger">
              <span className="status-dot" aria-hidden="true" />
              <span>NAIROBI DISPATCH NETWORK &middot; BY MESSIER 87</span>
            </div>

            <h1 className="hero__title hero-stagger">
              Executive coaches.
              <br />
              Zero <em>idle</em> hours.
            </h1>

            <p className="hero__sub hero-stagger">
              Private charter dispatch for Nairobi organizations&mdash;and off-peak yield for
              quality fleet owners.
            </p>

            <div className="hero__actions hero-stagger">
              <button
                type="button"
                className="pill-btn pill-btn--amber pill-btn--lg"
                onClick={() => openIntakeTab('client')}
              >
                <span>Request a Bus</span>
                <svg viewBox="0 0 20 20" width="17" height="17" fill="none" aria-hidden="true">
                  <path
                    d="M4.5 10h11m0 0-4.2-4.2M15.5 10l-4.2 4.2"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                className="pill-btn pill-btn--glass pill-btn--lg"
                onClick={() => openIntakeTab('fleet')}
              >
                <span>List Your Fleet</span>
              </button>
            </div>
          </div>

          {/* BOTTOM PINNED GLASS TELEMETRY STRIP */}
          <div className="hero__bar">
            <div className="wrap hero__bar-inner">
              <div className="telemetry-grid">
                <div className="telemetry-cell">
                  <span className="telemetry-cell__k">OFF-PEAK WINDOW</span>
                  <span className="telemetry-cell__v">09:30 &ndash; 15:30 EAT</span>
                </div>
                <div className="telemetry-cell">
                  <span className="telemetry-cell__k">FLEET CLASSES</span>
                  <span className="telemetry-cell__v">14 / 33 / 49 PAX</span>
                </div>
                <div className="telemetry-cell">
                  <span className="telemetry-cell__k">COMPLIANCE</span>
                  <span className="telemetry-cell__v">NTSA Contract Hire</span>
                </div>
              </div>

              <button
                type="button"
                className={`reel-toggle ${reelPaused ? 'is-paused' : ''}`}
                aria-label="Pause or play background reel"
                onClick={toggleReel}
              >
                <span className="reel-toggle__dot" />
                <span>{reelPaused ? 'PAUSED' : 'LIVE REEL'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* CHAPTER 02: DUAL-AUDIENCE FULL-BLEED PHOTOGRAPHIC STAGE */}
        <section className="stage-split" id="network" aria-label="For Clients and Fleet Owners">
          <article className="stage-panel reveal">
            <figure className="stage-panel__media">
              <img
                src="/assets/cabin-interior.jpg"
                alt="Quiet executive charter coach cabin at sunset"
                loading="lazy"
              />
            </figure>
            <div className="stage-panel__scrim" aria-hidden="true" />
            <div className="stage-panel__body">
              <span className="micro-tag">01 / FOR ORGANIZATIONS</span>
              <h2 className="stage-panel__title">Certainty for every group manifest.</h2>
              <p className="stage-panel__line">
                Vetted vehicles, arrival buffers, and one invoice&mdash;zero brokerage chaos.
              </p>
              <div className="chip-row">
                <span>Corporate Shuttles</span>
                <span>JKIA &amp; SGR</span>
                <span>Colleges &amp; NGOs</span>
                <span>Events</span>
              </div>
              <button
                type="button"
                className="pill-btn pill-btn--light"
                onClick={() => openIntakeTab('client')}
              >
                Request a Bus &rarr;
              </button>
            </div>
          </article>

          <article
            className="stage-panel reveal"
            style={{ '--delay': '120ms' } as React.CSSProperties}
          >
            <figure className="stage-panel__media">
              <img
                src="/assets/fleet-aerial.jpg"
                alt="Executive buses and coasters aligned at a lit Nairobi fleet yard at dusk"
                loading="lazy"
              />
            </figure>
            <div className="stage-panel__scrim" aria-hidden="true" />
            <div className="stage-panel__body">
              <span className="micro-tag micro-tag--amber">02 / FOR FLEET PARTNERS</span>
              <h2 className="stage-panel__title">Turn parked capacity into yield.</h2>
              <p className="stage-panel__line">
                Keep your peak shifts. Let M87 dispatch your quiet mid-day and weekend hours.
              </p>
              <div className="chip-row">
                <span>09:30&ndash;15:30 Fill</span>
                <span>Peak-Return Buffer</span>
                <span>0% Listing Fee</span>
                <span>Your Floor Rate</span>
              </div>
              <button
                type="button"
                className="pill-btn pill-btn--amber"
                onClick={() => openIntakeTab('fleet')}
              >
                List Your Fleet &rarr;
              </button>
            </div>
          </article>
        </section>

        {/* CHAPTER 03: THE FLEET GALLERY */}
        <section className="gallery-section" id="fleet">
          <div className="wrap">
            <div className="section-intro reveal">
              <div>
                <span className="kicker">THE FLEET</span>
                <h2 className="display-title">Three vetted tiers.</h2>
              </div>
              <p className="section-intro__note">
                NTSA-inspected, insured, chauffeured. Select a tier to pre-fill your quote.
              </p>
            </div>

            <div className="fleet-gallery">
              <article
                className="vehicle-card reveal"
                tabIndex={0}
                role="button"
                aria-label="Request 14-Seater Executive Van"
                onClick={() => handleSelectVehicle('14-Seater Executive Van')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectVehicle('14-Seater Executive Van');
                  }
                }}
              >
                <div className="vehicle-card__frame curtain-reveal">
                  <img
                    src="/assets/fleet-van.jpg"
                    alt="14-Seater Executive Tour Van outside a Nairobi hotel at dusk"
                    loading="lazy"
                  />
                  <span className="vehicle-card__pax">10&ndash;14 PAX</span>
                </div>
                <div className="vehicle-card__meta">
                  <div>
                    <h3>Executive Van</h3>
                    <p>Leadership teams, JKIA VIP &amp; agile city runs.</p>
                  </div>
                  <span className="vehicle-card__cta">Select &rarr;</span>
                </div>
              </article>

              <article
                className="vehicle-card reveal"
                style={{ '--delay': '90ms' } as React.CSSProperties}
                tabIndex={0}
                role="button"
                aria-label="Request 29 to 33 Seater Coaster"
                onClick={() => handleSelectVehicle('29-33 Seater Coaster')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectVehicle('29-33 Seater Coaster');
                  }
                }}
              >
                <div className="vehicle-card__frame curtain-reveal">
                  <img
                    src="/assets/fleet-coaster.jpg"
                    alt="33-Seater Executive Coaster moving along a sunlit Nairobi business boulevard"
                    loading="lazy"
                  />
                  <span className="vehicle-card__pax vehicle-card__pax--amber">29&ndash;33 PAX</span>
                </div>
                <div className="vehicle-card__meta">
                  <div>
                    <h3>Executive Coaster</h3>
                    <p>Corporate shifts, campuses &amp; conference loops.</p>
                  </div>
                  <span className="vehicle-card__cta">Select &rarr;</span>
                </div>
              </article>

              <article
                className="vehicle-card reveal"
                style={{ '--delay': '180ms' } as React.CSSProperties}
                tabIndex={0}
                role="button"
                aria-label="Request 45 to 51 Seater Highway Coach"
                onClick={() => handleSelectVehicle('45-51 Seater Coach')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectVehicle('45-51 Seater Coach');
                  }
                }}
              >
                <div className="vehicle-card__frame curtain-reveal">
                  <img
                    src="/assets/fleet-coach.jpg"
                    alt="51-Seater Luxury Highway Coach overlooking the Rift Valley escarpment at golden hour"
                    loading="lazy"
                  />
                  <span className="vehicle-card__pax">45&ndash;51 PAX</span>
                </div>
                <div className="vehicle-card__meta">
                  <div>
                    <h3>Highway Coach</h3>
                    <p>Delegations, SGR luggage bays &amp; county day-trips.</p>
                  </div>
                  <span className="vehicle-card__cta">Select &rarr;</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* CHAPTER 04: OFF-PEAK FLEET ECONOMICS */}
        <section className="yield-section" id="yield">
          <div className="wrap">
            <div className="section-intro section-intro--dark reveal">
              <div>
                <span className="kicker kicker--amber">OFF-PEAK ECONOMICS</span>
                <h2 className="display-title display-title--light">Recover the six quiet hours.</h2>
              </div>
              <p className="section-intro__note section-intro__note--light">
                Every dispatch enforces a 45&ndash;60 min traffic buffer before evening peak.
              </p>
            </div>

            <div className="ribbon reveal" aria-label="Daily bus utilization schedule">
              <div
                className="ribbon__seg ribbon__seg--muted"
                style={{ '--w': '24%' } as React.CSSProperties}
              >
                <span className="ribbon__time">06:00&ndash;09:00</span>
                <span className="ribbon__name">Morning Peak</span>
              </div>
              <div
                className="ribbon__seg ribbon__seg--active"
                style={{ '--w': '48%' } as React.CSSProperties}
              >
                <span className="ribbon__time">09:30&ndash;15:30 EAT &middot; M87 DISPATCH</span>
                <span className="ribbon__name">Idle Yard Hours &rarr; Contract Yield</span>
              </div>
              <div
                className="ribbon__seg ribbon__seg--muted"
                style={{ '--w': '28%' } as React.CSSProperties}
              >
                <span className="ribbon__time">16:30&ndash;19:30</span>
                <span className="ribbon__name">Evening Peak Protected</span>
              </div>
            </div>

            <div className="calc-stage reveal">
              <div className="calc-readout">
                <span className="micro-tag micro-tag--amber">
                  ESTIMATED MONTHLY INCREMENTAL GROSS
                </span>
                <div className="calc-readout__figure">
                  KES&nbsp;{formatNum(displayMin)} &ndash; {formatNum(displayMax)}
                </div>
                <div className="calc-readout__sub">
                  Annualized idle recovery:{' '}
                  <strong>
                    KES&nbsp;{formatMillions(displayMin * 12)} &ndash;{' '}
                    {formatMillions(displayMax * 12)}
                  </strong>
                </div>
                <p className="calc-readout__note">
                  Illustrative Nairobi off-peak charter benchmarks. Zero listing fee; you approve
                  every rate.
                </p>
              </div>

              <div className="calc-controls">
                <div className="calc-row">
                  <span className="calc-label">Vehicle Class</span>
                  <div className="tier-pills" role="radiogroup" aria-label="Vehicle class">
                    {(
                      [
                        ['van', '14-Seat Van'],
                        ['coaster', '33-Seat Coaster'],
                        ['coach', '49-Seat Coach'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        className={`tier-pill ${calcClass === key ? 'is-active' : ''}`}
                        aria-pressed={calcClass === key}
                        onClick={() => setCalcClass(key)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="calc-row">
                  <div className="calc-row__head">
                    <label className="calc-label" htmlFor="calcVehicles">
                      Vehicles Available
                    </label>
                    <output className="calc-val">
                      {calcVehicles} {calcVehicles === 1 ? 'vehicle' : 'vehicles'}
                    </output>
                  </div>
                  <input
                    type="range"
                    id="calcVehicles"
                    className="slider"
                    min={1}
                    max={15}
                    value={calcVehicles}
                    onChange={(e) => setCalcVehicles(Number(e.target.value))}
                  />
                </div>

                <div className="calc-row">
                  <div className="calc-row__head">
                    <label className="calc-label" htmlFor="calcDays">
                      Off-Peak / Weekend Days per Week
                    </label>
                    <output className="calc-val">
                      {calcDays} {calcDays === 1 ? 'day' : 'days'} / wk
                    </output>
                  </div>
                  <input
                    type="range"
                    id="calcDays"
                    className="slider"
                    min={1}
                    max={6}
                    value={calcDays}
                    onChange={(e) => setCalcDays(Number(e.target.value))}
                  />
                </div>

                <button
                  type="button"
                  className="pill-btn pill-btn--amber pill-btn--full"
                  onClick={handleCalcPrefill}
                >
                  List This Fleet Configuration &rarr;
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* CHAPTER 05: PROTOCOL RAIL + CORRIDOR MARQUEE */}
        <section className="protocol-section" id="protocol">
          <div className="wrap">
            <div className="protocol-rail reveal">
              <div className="protocol-step">
                <span className="protocol-step__num">01</span>
                <h3>Window Match</h3>
                <p>Manifests pair directly with vetted coaches already positioned nearby.</p>
              </div>
              <div className="protocol-step">
                <span className="protocol-step__num">02</span>
                <h3>NTSA &amp; Buffer Lock</h3>
                <p>Licensing, insurance, and Nairobi return buffers verified before fixed quote.</p>
              </div>
              <div className="protocol-step">
                <span className="protocol-step__num">03</span>
                <h3>Tracked Settlement</h3>
                <p>Live dispatch check-ins for clients; clean post-trip payout for owners.</p>
              </div>
            </div>
          </div>

          <div className="marquee" aria-hidden="true">
            <div className="marquee__track">
              {[0, 1].map((dup) => (
                <React.Fragment key={dup}>
                  <span>UPPER HILL</span>
                  <span>&middot;</span>
                  <span>WESTLANDS</span>
                  <span>&middot;</span>
                  <span>JKIA TRANSFERS</span>
                  <span>&middot;</span>
                  <span>SYOKIMAU SGR</span>
                  <span>&middot;</span>
                  <span>KAREN</span>
                  <span>&middot;</span>
                  <span>NAIVASHA</span>
                  <span>&middot;</span>
                  <span>NTSA INSPECTED</span>
                  <span>&middot;</span>
                  <span>PRIVATE CONTRACT HIRE</span>
                  <span>&middot;</span>
                  <span>COMMERCIAL INSURED</span>
                  <span>&middot;</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </section>

        {/* CHAPTER 06: DUAL INTAKE STUDIO */}
        <section className="intake-section" id="intake-hub" ref={intakeRef}>
          <div className="wrap">
            <div className="intake-studio reveal">
              <aside className="intake-aside">
                <div className="intake-brand">
                  <img
                    className="intake-brand__logo"
                    src="/assets/m87-logo.svg"
                    alt="M87 Charters"
                    width={150}
                    height={38}
                  />
                  <span className="orbital-badge__coords">-1.2921&deg; S &middot; 36.8219&deg; E</span>
                </div>

                <span className="kicker kicker--amber">DISPATCH DESK</span>
                <h2 className="intake-aside__title">Move a group or list an idle bus.</h2>
                <p className="intake-aside__copy">
                  Direct Nairobi coordination. Written quotes and rapid fleet vetting.
                </p>

                <a className="intake-contact" href={`mailto:${CONTACT_EMAIL}`}>
                  <span>{CONTACT_EMAIL}</span>
                  <span>&rarr;</span>
                </a>

                <div className="intake-switcher" role="tablist" aria-label="Select intake form">
                  <button
                    type="button"
                    className={`switch-card ${activeTab === 'client' ? 'is-active' : ''}`}
                    role="tab"
                    aria-selected={activeTab === 'client'}
                    onClick={() => setActiveTab('client')}
                  >
                    <span className="switch-card__num">01</span>
                    <span>
                      <strong>Request a Bus</strong>
                      <small>Organizations &amp; Events</small>
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`switch-card ${activeTab === 'fleet' ? 'is-active' : ''}`}
                    role="tab"
                    aria-selected={activeTab === 'fleet'}
                    onClick={() => setActiveTab('fleet')}
                  >
                    <span className="switch-card__num">02</span>
                    <span>
                      <strong>List Your Fleet</strong>
                      <small>Bus &amp; Coach Owners</small>
                    </span>
                  </button>
                </div>
              </aside>

              <div className="intake-surface">
                {/* CLIENT FORM */}
                {activeTab === 'client' && (
                  <div className="form-panel" role="tabpanel">
                    {!cConfirmed ? (
                      <form onSubmit={handleClientSubmit} noValidate>
                        <div className="form-grid">
                          <div className={`field ${cErrors.contactName ? 'has-error' : ''}`}>
                            <label htmlFor="cName">
                              Full Name <span className="req">*</span>
                            </label>
                            <input
                              type="text"
                              id="cName"
                              placeholder="Grace Wanjiku"
                              value={cForm.contactName}
                              onChange={(e) => setCForm({ ...cForm, contactName: e.target.value })}
                              required
                            />
                          </div>

                          <div className={`field ${cErrors.organization ? 'has-error' : ''}`}>
                            <label htmlFor="cOrg">
                              Organization / Group <span className="req">*</span>
                            </label>
                            <input
                              type="text"
                              id="cOrg"
                              placeholder="Horizon Advisory"
                              value={cForm.organization}
                              onChange={(e) => setCForm({ ...cForm, organization: e.target.value })}
                              required
                            />
                          </div>

                          <div className={`field ${cErrors.phone ? 'has-error' : ''}`}>
                            <label htmlFor="cPhone">
                              Phone / WhatsApp <span className="req">*</span>
                            </label>
                            <input
                              type="tel"
                              id="cPhone"
                              placeholder="+254 7XX XXX XXX"
                              value={cForm.phone}
                              onChange={(e) => setCForm({ ...cForm, phone: e.target.value })}
                              required
                            />
                          </div>

                          <div className={`field ${cErrors.email ? 'has-error' : ''}`}>
                            <label htmlFor="cEmail">
                              Work Email <span className="req">*</span>
                            </label>
                            <input
                              type="email"
                              id="cEmail"
                              placeholder="ops@organization.co.ke"
                              value={cForm.email}
                              onChange={(e) => setCForm({ ...cForm, email: e.target.value })}
                              required
                            />
                          </div>

                          <div
                            className={`field ${cErrors.vehicleClass ? 'has-error' : ''} ${
                              highlightedFields.cVehicle ? 'is-highlighted' : ''
                            }`}
                          >
                            <label htmlFor="cVehicle">
                              Vehicle Class <span className="req">*</span>
                            </label>
                            <select
                              id="cVehicle"
                              value={cForm.vehicleClass}
                              onChange={(e) => setCForm({ ...cForm, vehicleClass: e.target.value })}
                              required
                            >
                              <option value="">Select tier...</option>
                              <option value="14-Seater Executive Van">14-Seater Executive Van</option>
                              <option value="29-33 Seater Coaster">29&ndash;33 Seater Coaster</option>
                              <option value="45-51 Seater Coach">45&ndash;51 Seater Highway Coach</option>
                              <option value="Multiple Vehicles">Multiple Vehicles (52+ PAX)</option>
                            </select>
                          </div>

                          <div className={`field ${cErrors.tripType ? 'has-error' : ''}`}>
                            <label htmlFor="cTripType">
                              Charter Type <span className="req">*</span>
                            </label>
                            <select
                              id="cTripType"
                              value={cForm.tripType}
                              onChange={(e) => setCForm({ ...cForm, tripType: e.target.value })}
                              required
                            >
                              <option value="">Select category...</option>
                              <option value="Corporate Staff Shuttle">
                                Corporate Shuttle / Recurring
                              </option>
                              <option value="Conference / NGO Delegation">
                                Conference / NGO Delegation
                              </option>
                              <option value="School / College Excursion">
                                School / College Field Trip
                              </option>
                              <option value="JKIA Airport / SGR Transfer">JKIA / SGR Transfer</option>
                              <option value="Church / Wedding / Event">
                                Church, Wedding or Event
                              </option>
                              <option value="County Day-Trip">County Day-Trip</option>
                            </select>
                          </div>

                          <div className={`field ${cErrors.pickup ? 'has-error' : ''}`}>
                            <label htmlFor="cPickup">
                              Pickup Zone <span className="req">*</span>
                            </label>
                            <input
                              type="text"
                              id="cPickup"
                              placeholder="Westlands / Upper Hill"
                              value={cForm.pickup}
                              onChange={(e) => setCForm({ ...cForm, pickup: e.target.value })}
                              required
                            />
                          </div>

                          <div className={`field ${cErrors.destination ? 'has-error' : ''}`}>
                            <label htmlFor="cDestination">
                              Destination <span className="req">*</span>
                            </label>
                            <input
                              type="text"
                              id="cDestination"
                              placeholder="JKIA / Naivasha"
                              value={cForm.destination}
                              onChange={(e) => setCForm({ ...cForm, destination: e.target.value })}
                              required
                            />
                          </div>

                          <div className={`field ${cErrors.tripDate ? 'has-error' : ''}`}>
                            <label htmlFor="cDate">
                              Start Date <span className="req">*</span>
                            </label>
                            <input
                              type="date"
                              id="cDate"
                              min={minDate}
                              value={cForm.tripDate}
                              onChange={(e) => setCForm({ ...cForm, tripDate: e.target.value })}
                              required
                            />
                          </div>

                          <div className={`field ${cErrors.timeWindow ? 'has-error' : ''}`}>
                            <label htmlFor="cWindow">
                              Time Window <span className="req">*</span>
                            </label>
                            <select
                              id="cWindow"
                              value={cForm.timeWindow}
                              onChange={(e) => setCForm({ ...cForm, timeWindow: e.target.value })}
                              required
                            >
                              <option value="Off-Peak Mid-Day (09:30-15:30 EAT)">
                                Off-Peak (09:30&ndash;15:30 EAT)
                              </option>
                              <option value="Full Day Charter">Full Day Charter</option>
                              <option value="Morning / Evening Corporate Shift">
                                Morning / Evening Shift
                              </option>
                              <option value="Recurring Contract">Recurring Weekly / Monthly</option>
                              <option value="Weekend Charter">Weekend Event</option>
                            </select>
                          </div>

                          <div className="field field--full">
                            <label htmlFor="cNotes">Manifest Notes</label>
                            <textarea
                              id="cNotes"
                              rows={2}
                              placeholder="Passenger count, luggage, or return deadline (optional)"
                              value={cForm.notes}
                              onChange={(e) => setCForm({ ...cForm, notes: e.target.value })}
                            />
                          </div>
                        </div>

                        {cErrorMsg && (
                          <div className="form-error" role="alert">
                            {cErrorMsg}
                          </div>
                        )}

                        <div className="form-submit-row">
                          <span className="form-hint">
                            No obligation until you approve the written quote.
                          </span>
                          <button
                            type="submit"
                            className="pill-btn pill-btn--amber pill-btn--lg"
                            disabled={cSubmitting}
                          >
                            {cSubmitting ? 'Submitting...' : 'Submit Charter Request →'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="confirm-box">
                        <span className="confirm-badge">
                          {cConfirmed.emailNotified ? 'SAVED & DISPATCH ALERTED' : 'REQUEST SAVED'}
                        </span>
                        <h3>Your manifest is in the M87 queue.</h3>
                        <p>
                          Thank you, {cConfirmed.contactName}. {cConfirmed.organization}&apos;s
                          request has been recorded and forwarded to our Nairobi dispatch desk (
                          {CONTACT_EMAIL}). We&apos;ll follow up on {cConfirmed.phone}.
                        </p>
                        <div className="confirm-meta">
                          <div>
                            <span>Reference</span>
                            <strong>{cConfirmed.ref}</strong>
                          </div>
                          <div>
                            <span>Vehicle</span>
                            <strong>{cConfirmed.vehicleClass}</strong>
                          </div>
                          <div>
                            <span>Route</span>
                            <strong>
                              {cConfirmed.pickup} &rarr; {cConfirmed.destination}
                            </strong>
                          </div>
                          <div>
                            <span>Schedule</span>
                            <strong>
                              {cConfirmed.tripDate} &middot; {cConfirmed.timeWindow}
                            </strong>
                          </div>
                        </div>
                        <div className="confirm-actions">
                          <a className="pill-btn pill-btn--amber" href={buildClientMailto(cConfirmed)}>
                            Email Copy to {CONTACT_EMAIL}
                          </a>
                          <button
                            type="button"
                            className="pill-btn pill-btn--outline-dark"
                            onClick={() => {
                              setCConfirmed(null);
                              setCForm({
                                contactName: '',
                                organization: '',
                                phone: '',
                                email: '',
                                vehicleClass: '',
                                tripType: '',
                                pickup: '',
                                destination: '',
                                tripDate: '',
                                timeWindow: 'Off-Peak Mid-Day (09:30-15:30 EAT)',
                                notes: '',
                              });
                            }}
                          >
                            Submit Another Request
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* FLEET OWNER FORM */}
                {activeTab === 'fleet' && (
                  <div className="form-panel" role="tabpanel">
                    {!fConfirmed ? (
                      <form onSubmit={handleFleetSubmit} noValidate>
                        <div className="form-grid">
                          <div className={`field ${fErrors.ownerName ? 'has-error' : ''}`}>
                            <label htmlFor="fName">
                              Owner / Manager Name <span className="req">*</span>
                            </label>
                            <input
                              type="text"
                              id="fName"
                              placeholder="David Kamau"
                              value={fForm.ownerName}
                              onChange={(e) => setFForm({ ...fForm, ownerName: e.target.value })}
                              required
                            />
                          </div>

                          <div className={`field ${fErrors.companyName ? 'has-error' : ''}`}>
                            <label htmlFor="fCompany">
                              Company / SACCO <span className="req">*</span>
                            </label>
                            <input
                              type="text"
                              id="fCompany"
                              placeholder="Riftline Coaches Ltd"
                              value={fForm.companyName}
                              onChange={(e) => setFForm({ ...fForm, companyName: e.target.value })}
                              required
                            />
                          </div>

                          <div className={`field ${fErrors.phone ? 'has-error' : ''}`}>
                            <label htmlFor="fPhone">
                              Direct Phone <span className="req">*</span>
                            </label>
                            <input
                              type="tel"
                              id="fPhone"
                              placeholder="+254 7XX XXX XXX"
                              value={fForm.phone}
                              onChange={(e) => setFForm({ ...fForm, phone: e.target.value })}
                              required
                            />
                          </div>

                          <div className={`field ${fErrors.email ? 'has-error' : ''}`}>
                            <label htmlFor="fEmail">Email Address</label>
                            <input
                              type="email"
                              id="fEmail"
                              placeholder="fleet@operator.co.ke (optional)"
                              value={fForm.email}
                              onChange={(e) => setFForm({ ...fForm, email: e.target.value })}
                            />
                          </div>

                          <div
                            className={`field ${fErrors.vehicleClass ? 'has-error' : ''} ${
                              highlightedFields.fClass ? 'is-highlighted' : ''
                            }`}
                          >
                            <label htmlFor="fClass">
                              Vehicle Class <span className="req">*</span>
                            </label>
                            <select
                              id="fClass"
                              value={fForm.vehicleClass}
                              onChange={(e) => setFForm({ ...fForm, vehicleClass: e.target.value })}
                              required
                            >
                              <option value="">Select primary tier...</option>
                              <option value="14-Seater Executive Van">14-Seater Executive Vans</option>
                              <option value="29-33 Seater Coaster">29&ndash;33 Seater Coasters</option>
                              <option value="45-51 Seater Coach">45&ndash;51 Seater Highway Coaches</option>
                              <option value="Mixed Fleet">Mixed Fleet</option>
                            </select>
                          </div>

                          <div
                            className={`field ${fErrors.fleetCount ? 'has-error' : ''} ${
                              highlightedFields.fCount ? 'is-highlighted' : ''
                            }`}
                          >
                            <label htmlFor="fCount">
                              Available Vehicles <span className="req">*</span>
                            </label>
                            <input
                              type="number"
                              id="fCount"
                              min={1}
                              max={200}
                              placeholder="3"
                              value={fForm.fleetCount}
                              onChange={(e) => setFForm({ ...fForm, fleetCount: e.target.value })}
                              required
                            />
                          </div>

                          <div className={`field ${fErrors.licenseType ? 'has-error' : ''}`}>
                            <label htmlFor="fLicense">
                              Licensing Category <span className="req">*</span>
                            </label>
                            <select
                              id="fLicense"
                              value={fForm.licenseType}
                              onChange={(e) => setFForm({ ...fForm, licenseType: e.target.value })}
                              required
                            >
                              <option value="">Select license...</option>
                              <option value="Tour Service License (TSL)">
                                Tour Service License (TSL)
                              </option>
                              <option value="Private / Institutional Contract Hire">
                                Private / Contract Hire
                              </option>
                              <option value="PSV / SACCO Licensed">PSV / SACCO Licensed</option>
                              <option value="Mixed Licenses">Mixed Licenses</option>
                            </select>
                          </div>

                          <div className={`field ${fErrors.baseLocation ? 'has-error' : ''}`}>
                            <label htmlFor="fBase">
                              Nairobi Yard / Base <span className="req">*</span>
                            </label>
                            <input
                              type="text"
                              id="fBase"
                              placeholder="Mombasa Rd / Ruiru / Karen"
                              value={fForm.baseLocation}
                              onChange={(e) => setFForm({ ...fForm, baseLocation: e.target.value })}
                              required
                            />
                          </div>

                          <div
                            className={`field field--full ${fErrors.idleWindows ? 'has-error' : ''} ${
                              highlightedFields.fAvailability ? 'is-highlighted' : ''
                            }`}
                          >
                            <label htmlFor="fAvailability">
                              Open Dispatch Windows <span className="req">*</span>
                            </label>
                            <select
                              id="fAvailability"
                              value={fForm.idleWindows}
                              onChange={(e) => setFForm({ ...fForm, idleWindows: e.target.value })}
                              required
                            >
                              <option value="Weekday Off-Peak (09:30-15:30 EAT)">
                                Weekday Off-Peak (09:30&ndash;15:30 EAT)
                              </option>
                              <option value="Weekday Off-Peak + Weekends">
                                Weekday Off-Peak + Weekends
                              </option>
                              <option value="Weekends Only">Weekends Only</option>
                              <option value="Full-Day & Multi-Day Availability">
                                Full-Day / Multi-Day
                              </option>
                              <option value="Dedicated Corporate Contracts">
                                Dedicated Corporate Contracts
                              </option>
                            </select>
                          </div>

                          <div className="field field--full">
                            <label htmlFor="fNotes">Vehicle &amp; Floor-Rate Notes</label>
                            <textarea
                              id="fNotes"
                              rows={2}
                              placeholder="Model years, AC, or minimum off-peak rate (optional)"
                              value={fForm.notes}
                              onChange={(e) => setFForm({ ...fForm, notes: e.target.value })}
                            />
                          </div>
                        </div>

                        {fErrorMsg && (
                          <div className="form-error" role="alert">
                            {fErrorMsg}
                          </div>
                        )}

                        <div className="form-submit-row">
                          <span className="form-hint">
                            0% listing fee. You confirm rates before every dispatch.
                          </span>
                          <button
                            type="submit"
                            className="pill-btn pill-btn--dark pill-btn--lg"
                            disabled={fSubmitting}
                          >
                            {fSubmitting ? 'Registering...' : 'Register Fleet →'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="confirm-box">
                        <span className="confirm-badge confirm-badge--amber">
                          {fConfirmed.emailNotified ? 'SAVED & DISPATCH ALERTED' : 'FLEET SAVED'}
                        </span>
                        <h3>Your fleet is queued for onboarding.</h3>
                        <p>
                          Thank you, {fConfirmed.ownerName}. {fConfirmed.companyName}&apos;s profile
                          has been recorded and forwarded to our desk ({CONTACT_EMAIL}). We&apos;ll
                          reach out on {fConfirmed.phone} to confirm licensing and floor rates.
                        </p>
                        <div className="confirm-meta">
                          <div>
                            <span>Partner Ref</span>
                            <strong>{fConfirmed.ref}</strong>
                          </div>
                          <div>
                            <span>Fleet</span>
                            <strong>
                              {fConfirmed.fleetCount}&times; {fConfirmed.vehicleClass}
                            </strong>
                          </div>
                          <div>
                            <span>License</span>
                            <strong>{fConfirmed.licenseType}</strong>
                          </div>
                          <div>
                            <span>Window</span>
                            <strong>
                              {fConfirmed.baseLocation} &middot; {fConfirmed.idleWindows}
                            </strong>
                          </div>
                        </div>
                        <div className="confirm-actions">
                          <a className="pill-btn pill-btn--amber" href={buildFleetMailto(fConfirmed)}>
                            Email Copy to {CONTACT_EMAIL}
                          </a>
                          <button
                            type="button"
                            className="pill-btn pill-btn--outline-dark"
                            onClick={() => {
                              setFConfirmed(null);
                              setFForm({
                                ownerName: '',
                                companyName: '',
                                phone: '',
                                email: '',
                                vehicleClass: '',
                                fleetCount: '',
                                licenseType: '',
                                baseLocation: '',
                                idleWindows: 'Weekday Off-Peak (09:30-15:30 EAT)',
                                notes: '',
                              });
                            }}
                          >
                            Register Another Fleet
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ARCHITECTURAL FOOTER */}
        <footer className="footer">
          <div className="wrap footer__top">
            <div className="footer__brand">
              <img
                className="footer__logo"
                src="/assets/m87-logo.svg"
                alt="M87 Charters by Messier 87"
                width={142}
                height={36}
              />
              <p>Nairobi fleet utilization &amp; executive private charter dispatch by Messier 87.</p>
            </div>

            <div className="footer__links">
              <a
                href="#intake-hub"
                onClick={(e) => {
                  e.preventDefault();
                  openIntakeTab('client');
                }}
              >
                Request a Bus
              </a>
              <a
                href="#intake-hub"
                onClick={(e) => {
                  e.preventDefault();
                  openIntakeTab('fleet');
                }}
              >
                List Your Fleet
              </a>
              <a href="#fleet">Fleet Tiers</a>
              <a href="#yield">Yield Estimator</a>
            </div>

            <div className="footer__meta">
              <a className="footer__email" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
              <span>Nairobi &middot; JKIA &middot; SGR &middot; Counties</span>
              <span>Mon&ndash;Sun &middot; 06:00&ndash;21:00 EAT</span>
              <span>&copy; 2026 Messier 87</span>
            </div>
          </div>

          <div className="footer__wordmark" aria-hidden="true">
            MESSIER 87
          </div>
        </footer>
      </div>
    </>
  );
}
