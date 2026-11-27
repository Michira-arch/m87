(() => {
  /**
   * Production Configuration
   * Paste a live Formspree / Web3Forms / Google Apps Script POST endpoint below when deploying.
   * While empty, M87 runs in local Prototype Mode and stores test leads in localStorage.
   */
  const M87_CONFIG = {
    formEndpoint: '', // e.g. 'https://formspree.io/f/your_form_id'
    storageKey: 'm87_charters_prototype_leads_v1',
  };

  const YIELD_RATES = {
    van: { label: '14-Seater Executive Van', min: 8500, max: 12000 },
    coaster: { label: '29-33 Seater Coaster', min: 14000, max: 19000 },
    coach: { label: '45-51 Seater Coach', min: 22000, max: 30000 },
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // -----------------------------------------
  // Sticky Topbar Frosted Glass State
  // -----------------------------------------
  const topbar = document.getElementById('topbar');
  function syncTopbar() {
    if (!topbar) return;
    topbar.classList.toggle('is-scrolled', window.scrollY > 36);
  }
  window.addEventListener('scroll', syncTopbar, { passive: true });
  syncTopbar();

  // -----------------------------------------
  // Mobile Navigation Drawer
  // -----------------------------------------
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const open = !mobileDrawer.hidden;
      mobileDrawer.hidden = open;
      menuToggle.setAttribute('aria-expanded', String(!open));
    });

    mobileDrawer.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        mobileDrawer.hidden = true;
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // -----------------------------------------
  // Ambient Hero Video & Play/Pause Control
  // -----------------------------------------
  const heroVideo = document.getElementById('heroVideo');
  const reelToggle = document.getElementById('reelToggle');
  const reelToggleText = document.getElementById('reelToggleText');

  if (heroVideo && prefersReducedMotion) {
    heroVideo.pause();
    if (reelToggle) reelToggle.classList.add('is-paused');
    if (reelToggleText) reelToggleText.textContent = 'STILL FRAME';
  }

  if (heroVideo && reelToggle) {
    reelToggle.addEventListener('click', () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
        reelToggle.classList.remove('is-paused');
        if (reelToggleText) reelToggleText.textContent = 'LIVE REEL';
      } else {
        heroVideo.pause();
        reelToggle.classList.add('is-paused');
        if (reelToggleText) reelToggleText.textContent = 'PAUSED';
      }
    });
  }

  // -----------------------------------------
  // Choreographed Scroll Reveals
  // -----------------------------------------
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-motion');
    const reveals = document.querySelectorAll('.reveal');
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

    reveals.forEach((el) => observer.observe(el));

    // Guarantee visibility for elements already in viewport on load
    requestAnimationFrame(() => {
      reveals.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.98) {
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      });
    });
  }

  // -----------------------------------------
  // Dual Intake Tab Switcher & Deep Links
  // -----------------------------------------
  const tabClient = document.getElementById('tabClient');
  const tabFleet = document.getElementById('tabFleet');
  const panelClient = document.getElementById('panelClient');
  const panelFleet = document.getElementById('panelFleet');
  const intakeHub = document.getElementById('intake-hub');

  function activateIntakeTab(tab, shouldScroll = false) {
    const isClient = tab === 'client';
    if (tabClient && tabFleet && panelClient && panelFleet) {
      tabClient.classList.toggle('is-active', isClient);
      tabClient.setAttribute('aria-selected', String(isClient));
      tabFleet.classList.toggle('is-active', !isClient);
      tabFleet.setAttribute('aria-selected', String(!isClient));
      panelClient.hidden = !isClient;
      panelFleet.hidden = isClient;
    }
    if (shouldScroll && intakeHub) {
      intakeHub.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  document.querySelectorAll('[data-form-tab]').forEach((btn) => {
    btn.addEventListener('click', () => activateIntakeTab(btn.dataset.formTab, false));
  });

  document.querySelectorAll('[data-open-tab]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      activateIntakeTab(el.dataset.openTab, true);
    });
  });

  function highlightField(inputEl) {
    const field = inputEl && inputEl.closest('.field');
    if (!field) return;
    field.classList.add('is-highlighted');
    setTimeout(() => field.classList.remove('is-highlighted'), 1800);
  }

  // Fleet Gallery Cards -> Pre-fill Client Form (supports click & keyboard)
  const cVehicle = document.getElementById('cVehicle');
  document.querySelectorAll('[data-select-vehicle]').forEach((card) => {
    const handleSelect = () => {
      const chosen = card.dataset.selectVehicle;
      activateIntakeTab('client', true);
      if (cVehicle) {
        cVehicle.value = chosen;
        highlightField(cVehicle);
      }
    };
    card.addEventListener('click', handleSelect);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSelect();
      }
    });
  });

  // -----------------------------------------
  // Interactive Off-Peak Yield Estimator (Smooth Rolling Counter)
  // -----------------------------------------
  let activeCalcClass = 'coaster';
  let currentMin = 336000;
  let currentMax = 456000;
  let animFrame = null;

  const calcVehicles = document.getElementById('calcVehicles');
  const calcDays = document.getElementById('calcDays');
  const calcVehiclesOut = document.getElementById('calcVehiclesOut');
  const calcDaysOut = document.getElementById('calcDaysOut');
  const calcMonthly = document.getElementById('calcMonthly');
  const calcAnnual = document.getElementById('calcAnnual');
  const calcPrefillBtn = document.getElementById('calcPrefillBtn');

  function formatNum(val) {
    return Math.round(val).toLocaleString('en-KE');
  }

  function formatKes(val) {
    return 'KES\u00a0' + formatNum(val);
  }

  function formatMillions(val) {
    if (val >= 1000000) {
      return (val / 1000000).toFixed(2) + 'M';
    }
    return formatNum(val);
  }

  function renderAmounts(minVal, maxVal) {
    if (calcMonthly) {
      calcMonthly.textContent = `${formatKes(minVal)} \u2013 ${formatNum(maxVal)}`;
    }
    if (calcAnnual) {
      calcAnnual.textContent = `KES\u00a0${formatMillions(minVal * 12)} \u2013 ${formatMillions(maxVal * 12)}`;
    }
  }

  function animateAmounts(targetMin, targetMax) {
    if (prefersReducedMotion) {
      currentMin = targetMin;
      currentMax = targetMax;
      renderAmounts(currentMin, currentMax);
      return;
    }
    if (animFrame) cancelAnimationFrame(animFrame);
    const startMin = currentMin;
    const startMax = currentMax;
    const startTime = performance.now();
    const duration = 320;

    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      currentMin = startMin + (targetMin - startMin) * eased;
      currentMax = startMax + (targetMax - startMax) * eased;
      renderAmounts(currentMin, currentMax);
      if (t < 1) {
        animFrame = requestAnimationFrame(step);
      } else {
        currentMin = targetMin;
        currentMax = targetMax;
      }
    }
    animFrame = requestAnimationFrame(step);
  }

  function updateCalculator(instant = false) {
    if (!calcVehicles || !calcDays) return;
    const rate = YIELD_RATES[activeCalcClass];
    const vehicles = Number(calcVehicles.value);
    const daysPerWeek = Number(calcDays.value);
    const monthlyDays = daysPerWeek * 4;

    if (calcVehiclesOut) {
      calcVehiclesOut.textContent = `${vehicles} ${vehicles === 1 ? 'vehicle' : 'vehicles'}`;
    }
    if (calcDaysOut) {
      calcDaysOut.textContent = `${daysPerWeek} ${daysPerWeek === 1 ? 'day' : 'days'} / wk`;
    }

    const targetMin = vehicles * monthlyDays * rate.min;
    const targetMax = vehicles * monthlyDays * rate.max;
    if (instant) {
      currentMin = targetMin;
      currentMax = targetMax;
      renderAmounts(targetMin, targetMax);
    } else {
      animateAmounts(targetMin, targetMax);
    }
  }

  document.querySelectorAll('[data-calc-class]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCalcClass = btn.dataset.calcClass;
      document.querySelectorAll('[data-calc-class]').forEach((b) => {
        const active = b.dataset.calcClass === activeCalcClass;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      updateCalculator(false);
    });
  });

  if (calcVehicles) calcVehicles.addEventListener('input', () => updateCalculator(false));
  if (calcDays) calcDays.addEventListener('input', () => updateCalculator(false));
  updateCalculator(true);

  if (calcPrefillBtn) {
    calcPrefillBtn.addEventListener('click', () => {
      const fClass = document.getElementById('fClass');
      const fCount = document.getElementById('fCount');
      const fAvailability = document.getElementById('fAvailability');
      activateIntakeTab('fleet', true);
      if (fClass) {
        fClass.value = YIELD_RATES[activeCalcClass].label;
        highlightField(fClass);
      }
      if (fCount && calcVehicles) {
        fCount.value = calcVehicles.value;
        highlightField(fCount);
      }
      if (fAvailability && calcDays) {
        const d = Number(calcDays.value);
        fAvailability.value =
          d >= 5
            ? 'Weekday Off-Peak + Weekends'
            : 'Weekday Off-Peak (09:30-15:30 EAT)';
        highlightField(fAvailability);
      }
    });
  }

  // Minimum trip date = today
  const cDate = document.getElementById('cDate');
  if (cDate) {
    cDate.min = new Date().toISOString().split('T')[0];
  }

  // -----------------------------------------
  // Lead Storage & Prototype Drawer
  // -----------------------------------------
  const protoDrawer = document.getElementById('protoDrawer');
  const protoToggle = document.getElementById('protoToggle');
  const protoPanel = document.getElementById('protoPanel');
  const protoCount = document.getElementById('protoCount');
  const protoList = document.getElementById('protoList');
  const protoCopyBtn = document.getElementById('protoCopyBtn');
  const protoClearBtn = document.getElementById('protoClearBtn');

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function readLeads() {
    try {
      return JSON.parse(localStorage.getItem(M87_CONFIG.storageKey) || '[]');
    } catch {
      return [];
    }
  }

  function saveLead(lead) {
    const leads = readLeads();
    leads.unshift(lead);
    try {
      localStorage.setItem(M87_CONFIG.storageKey, JSON.stringify(leads));
    } catch {
      // Ignore quota errors
    }
    renderProtoDrawer(leads);
  }

  function renderProtoDrawer(leads = readLeads()) {
    if (!protoDrawer || M87_CONFIG.formEndpoint) return;
    protoDrawer.hidden = leads.length === 0;
    if (protoCount) protoCount.textContent = String(leads.length);
    if (!protoList) return;

    protoList.innerHTML = '';
    leads.forEach((item) => {
      const div = document.createElement('div');
      div.className = 'proto-item';
      const title =
        item.type === 'client_charter'
          ? `${item.organization} \u00b7 ${item.vehicleClass}`
          : `${item.companyName} \u00b7 ${item.fleetCount}\u00d7 ${item.vehicleClass}`;
      div.innerHTML = `
        <div class="proto-item__head">
          <span>${escapeHtml(item.ref)}</span>
          <span>${item.type === 'client_charter' ? 'CLIENT' : 'FLEET'}</span>
        </div>
        <div>${escapeHtml(title)}</div>
        <div style="color:#98a2b3;margin-top:2px;">${escapeHtml(item.phone)}</div>
      `;
      protoList.appendChild(div);
    });
  }

  if (protoToggle && protoPanel) {
    protoToggle.addEventListener('click', () => {
      const open = !protoPanel.hidden;
      protoPanel.hidden = open;
      protoToggle.setAttribute('aria-expanded', String(!open));
    });
  }

  if (protoCopyBtn) {
    protoCopyBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(JSON.stringify(readLeads(), null, 2));
      protoCopyBtn.textContent = 'Copied!';
      setTimeout(() => (protoCopyBtn.textContent = 'Copy JSON'), 1400);
    });
  }

  if (protoClearBtn) {
    protoClearBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem(M87_CONFIG.storageKey);
      } catch {
        // ignore
      }
      renderProtoDrawer([]);
      if (protoPanel) protoPanel.hidden = true;
    });
  }

  renderProtoDrawer();

  // -----------------------------------------
  // Form Validation & Submission Pipeline
  // -----------------------------------------
  function makeRef(prefix) {
    return `M87-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  function validateForm(form, errorEl) {
    let firstInvalid = null;
    form.querySelectorAll('.field').forEach((f) => f.classList.remove('has-error'));

    form.querySelectorAll('[required]').forEach((ctrl) => {
      const val = ctrl.value.trim();
      let valid = val.length > 0;
      if (valid && ctrl.type === 'email') {
        valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      }
      if (!valid) {
        ctrl.closest('.field')?.classList.add('has-error');
        if (!firstInvalid) firstInvalid = ctrl;
      }
    });

    if (firstInvalid) {
      if (errorEl) {
        errorEl.textContent = 'Please complete all highlighted required fields.';
        errorEl.hidden = false;
      }
      firstInvalid.focus();
      return false;
    }

    if (errorEl) errorEl.hidden = true;
    return true;
  }

  async function dispatchPayload(payload) {
    if (!M87_CONFIG.formEndpoint) {
      saveLead(payload);
      return { mode: 'prototype' };
    }
    const res = await fetch(M87_CONFIG.formEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Unable to send request right now. Please try again.');
    return { mode: 'live' };
  }

  const clientForm = document.getElementById('clientForm');
  const clientError = document.getElementById('clientError');
  const clientConfirm = document.getElementById('clientConfirm');
  const clientConfirmMsg = document.getElementById('clientConfirmMsg');
  const clientConfirmMeta = document.getElementById('clientConfirmMeta');

  if (clientForm) {
    clientForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateForm(clientForm, clientError)) return;

      const data = Object.fromEntries(new FormData(clientForm).entries());
      const ref = makeRef('REQ');
      const payload = { ref, type: 'client_charter', submittedAt: new Date().toISOString(), ...data };

      const btn = clientForm.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;

      try {
        await dispatchPayload(payload);
        clientForm.hidden = true;
        if (clientConfirm) clientConfirm.hidden = false;
        if (clientConfirmMsg) {
          clientConfirmMsg.textContent = `Thank you, ${data.contactName}. Our Nairobi desk has logged ${data.organization}'s charter request and will follow up on ${data.phone}.`;
        }
        if (clientConfirmMeta) {
          clientConfirmMeta.innerHTML = `
            <div><span>Reference</span><strong>${escapeHtml(ref)}</strong></div>
            <div><span>Vehicle</span><strong>${escapeHtml(data.vehicleClass)}</strong></div>
            <div><span>Route</span><strong>${escapeHtml(data.pickup)} \u2192 ${escapeHtml(data.destination)}</strong></div>
            <div><span>Schedule</span><strong>${escapeHtml(data.tripDate)} \u00b7 ${escapeHtml(data.timeWindow)}</strong></div>
          `;
        }
      } catch (err) {
        if (clientError) {
          clientError.textContent = err.message;
          clientError.hidden = false;
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  const fleetForm = document.getElementById('fleetForm');
  const fleetError = document.getElementById('fleetError');
  const fleetConfirm = document.getElementById('fleetConfirm');
  const fleetConfirmMsg = document.getElementById('fleetConfirmMsg');
  const fleetConfirmMeta = document.getElementById('fleetConfirmMeta');

  if (fleetForm) {
    fleetForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateForm(fleetForm, fleetError)) return;

      const data = Object.fromEntries(new FormData(fleetForm).entries());
      const ref = makeRef('FLT');
      const payload = { ref, type: 'fleet_partner', submittedAt: new Date().toISOString(), ...data };

      const btn = fleetForm.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;

      try {
        await dispatchPayload(payload);
        fleetForm.hidden = true;
        if (fleetConfirm) fleetConfirm.hidden = false;
        if (fleetConfirmMsg) {
          fleetConfirmMsg.textContent = `Thank you, ${data.ownerName}. ${data.companyName}'s fleet profile is logged. We'll reach out on ${data.phone} to confirm licensing and floor rates.`;
        }
        if (fleetConfirmMeta) {
          fleetConfirmMeta.innerHTML = `
            <div><span>Partner Ref</span><strong>${escapeHtml(ref)}</strong></div>
            <div><span>Fleet</span><strong>${escapeHtml(data.fleetCount)}\u00d7 ${escapeHtml(data.vehicleClass)}</strong></div>
            <div><span>License</span><strong>${escapeHtml(data.licenseType)}</strong></div>
            <div><span>Window</span><strong>${escapeHtml(data.baseLocation)} \u00b7 ${escapeHtml(data.idleWindows)}</strong></div>
          `;
        }
      } catch (err) {
        if (fleetError) {
          fleetError.textContent = err.message;
          fleetError.hidden = false;
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  document.querySelectorAll('[data-reset-form]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.resetForm;
      if (target === 'client' && clientForm && clientConfirm) {
        clientForm.reset();
        clientForm.hidden = false;
        clientConfirm.hidden = true;
      }
      if (target === 'fleet' && fleetForm && fleetConfirm) {
        fleetForm.reset();
        fleetForm.hidden = false;
        fleetConfirm.hidden = true;
      }
    });
  });
})();
