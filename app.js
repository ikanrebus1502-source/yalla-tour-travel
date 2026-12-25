/**
 * Yalla Tour & Travel — Unslopped Interface & PRD v1.0 Implementation
 * Design pass based on unslop by Damir Sokolovsky (@heydamir), CC BY 4.0
 */
(function (global) {
  const S = global.YallaStore;
  const BRAND = global.YALLA_BRAND;
  S.captureReferral();

  let state = S.loadState();
  let currentView = 'home'; // home | catalog | sosial | artikel | artikel-detail | tentang | faq | miles | kerjasama | portal | agen | ops
  let activeArticleSlug = null;
  let catalogFilter = { category: 'Semua', month: 'Semua', price: 'Semua', query: '' };
  let portalTab = 'progres'; // progres | pembayaran | dokumen | manasik | profil
  let opsTab = 'pembayaran'; // paket | galeri | pengaturan | pembayaran | dokumen | kloter | payout | users
  let galleryFilter = 'Semua';
  let nasheedPlaying = false;
  let nasheedCtx = null;
  let nasheedGain = null;
  let fomoDismissed = false;
  let lightboxIndex = 0;
  let selectedBookingId = state.bookings[0] ? state.bookings[0].id : null;

  const SITE_ORIGIN = (BRAND && BRAND.domain) || 'https://yallatourtrevel.my.id';
  const BASE_PATH = (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io') && window.location.pathname.startsWith('/yalla-tour-travel'))
    ? '/yalla-tour-travel'
    : '';

  const VIEW_PATHS = {
    home: '/',
    catalog: '/paket-umroh/',
    sosial: '/galeri/',
    artikel: '/artikel/',
    tentang: '/tentang-kami/',
    faq: '/faq/',
    miles: '/yalla-miles/',
    kerjasama: '/kerjasama/'
  };

  const VIEW_DESCRIPTIONS = {
    home: 'Travel umroh resmi Kemenag RI di Cilegon & Banten (PPIU PT.DPW : SK 912015012055). Paket Umroh Keluarga, Akhir Tahun & Ramadhan 2026–2027 mulai Rp 32,5 juta bersama Saudia & Oman Air.',
    catalog: 'Daftar harga & jadwal paket umroh 2026–2027 resmi Kemenag RI dari Cilegon & Banten. 9 kloter Umroh Keluarga, Ramadhan, dan Akhir Tahun mulai Rp 32,5 juta (DP Rp 5 juta).',
    sosial: 'Galeri foto keberangkatan, manasik, dan dokumentasi asli rombongan jemaah umroh Yalla Tour & Travel (Umrohnya Orang Banten) di Makkah, Madinah, dan Thaif.',
    artikel: 'Kumpulan panduan persiapan ibadah umroh, syarat paspor & dokumen visa, tips umroh Ramadhan, serta doa-doa manasik bersama Yalla Tour & Travel Cilegon.',
    tentang: 'Profil resmi & izin Kemenag RI Yalla Tour & Travel (PPIU PT.DPW : SK 912015012055). Kantor layanan langsung di Bagendung, Kota Cilegon, Banten.',
    faq: 'Pertanyaan umum seputar izin PPIU Kemenag, DP kunci seat Rp 5 juta, cicilan umroh bertahap, pengurusan paspor di Cilegon, jadwal manasik, dan perlengkapan.',
    miles: 'Program Yalla Miles & kemitraan alumni jemaah umroh Banten. Ajak keluarga atau kerabat berangkat umroh, dapatkan komisi tunai atau tabungan miles.',
    kerjasama: 'Informasi kerjasama B2B dan procurement vendor perlengkapan jemaah umroh (koper, kain ihram, batik, percetakan buku doa, dan operasional) Yalla Tour & Travel.'
  };

  function routeHref(view, slug) {
    if (view === 'artikel-detail' && slug) return `${BASE_PATH}/artikel/${slug}/`;
    const p = VIEW_PATHS[view];
    if (!p) return `${BASE_PATH}/`;
    return p === '/' ? `${BASE_PATH}/` : `${BASE_PATH}${p}`;
  }

  function isPlainLeftClick(e) {
    if (!e) return true;
    if (e.defaultPrevented) return false;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
    if (typeof e.button === 'number' && e.button !== 0) return false;
    return true;
  }

  const $ = (id) => document.getElementById(id);

  const TopProgress = {
    timer: null,
    start() {
      const bar = $('top-progress-bar');
      if (!bar) return;
      clearTimeout(this.timer);
      bar.style.opacity = '1';
      bar.style.width = '35%';
      this.timer = setTimeout(() => { bar.style.width = '78%'; }, 90);
    },
    done() {
      const bar = $('top-progress-bar');
      if (!bar) return;
      clearTimeout(this.timer);
      bar.style.width = '100%';
      this.timer = setTimeout(() => {
        bar.style.opacity = '0';
        setTimeout(() => { bar.style.width = '0%'; }, 220);
      }, 180);
    }
  };

  function runWithProgress(actionFn) {
    TopProgress.start();
    try {
      const res = actionFn();
      if (res && typeof res.then === 'function') {
        res.finally(() => TopProgress.done());
      } else {
        setTimeout(() => TopProgress.done(), 160);
      }
    } catch (err) {
      TopProgress.done();
      throw err;
    }
  }

  function runAuthTransition(label, fn) {
    const loader = $('auth-loader');
    const txt = $('auth-loader-text');
    if (txt) txt.textContent = label;
    if (loader) loader.classList.remove('hidden');
    setTimeout(() => {
      fn();
      if (loader) loader.classList.add('hidden');
    }, 320);
  }

  function save() {
    TopProgress.start();
    S.saveState(state);
    setTimeout(() => TopProgress.done(), 180);
  }

  function icon(name, cls = 'w-4 h-4') {
    const p = {
      wa: '<path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',
      ig: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
      tiktok: '<path fill="currentColor" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>',
      fb: '<path fill="currentColor" d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/>'
    }[name];
    return `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${p}</svg>`;
  }

  function waLink(text) {
    return `https://wa.me/${BRAND.wa}?text=${encodeURIComponent(text)}`;
  }

  function isOpen(pkg) {
    return pkg.status === 'aktif' && pkg.kuota_total - pkg.kuota_terisi > 0;
  }

  function statusDot(tone) {
    const c = tone === 'ok' ? 'bg-[#16A34A]' : tone === 'warn' ? 'bg-[#B45309]' : tone === 'err' ? 'bg-[#DC2626]' : 'bg-[#737373]';
    return `<span class="inline-block w-1.5 h-1.5 rounded-full ${c} shrink-0"></span>`;
  }

  function toast(msg, type = 'success') {
    const root = $('toast-root');
    const el = document.createElement('div');
    const dot = type === 'error' ? 'bg-[#E5484D]' : 'bg-[#4CC38A]';
    el.className = 'bg-[#171717] text-[#EDEDED] px-4 py-3 rounded-lg shadow-float border border-white/10 text-sm flex items-center gap-2.5 pointer-events-auto ui-transition';
    el.innerHTML = `<span class="w-1.5 h-1.5 rounded-full ${dot} shrink-0"></span><span>${msg}</span>`;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 180);
    }, 2800);
  }

  function closeModal() {
    const m = $('modal-root');
    m.classList.add('hidden');
    m.innerHTML = '';
  }

  function openModal(html) {
    const m = $('modal-root');
    m.innerHTML = html;
    m.classList.remove('hidden');
    m.onclick = (e) => {
      if (e.target === m) closeModal();
    };
  }

  function updateNavbar() {
    const isWorkspace = currentView === 'portal' || currentView === 'agen' || currentView === 'ops';
    document.body.classList.toggle('mode-workspace', isWorkspace);

    const nav = $('main-navbar');
    if (nav) {
      nav.className = isWorkspace
        ? 'fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-2 pointer-events-none'
        : 'fixed top-9 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none';
    }

    function moveNavPill(targetBtn) {
      const pill = $('nav-pill');
      const navWrap = $('desktop-nav');
      if (!pill || !navWrap) return;
      if (!targetBtn) {
        pill.style.opacity = '0';
        return;
      }
      const bRect = targetBtn.getBoundingClientRect();
      const wRect = navWrap.getBoundingClientRect();
      pill.style.width = `${bRect.width}px`;
      pill.style.transform = `translateX(${bRect.left - wRect.left}px)`;
      pill.style.opacity = '1';
    }

    let activeBtn = null;
    const navView = currentView === 'artikel-detail' ? 'artikel' : currentView;
    document.querySelectorAll('#desktop-nav [data-nav]').forEach((btn) => {
      const active = btn.dataset.nav === navView;
      if (active) activeBtn = btn;
      btn.setAttribute('aria-current', active ? 'page' : 'false');
      btn.className = active
        ? 'h-9 px-3 rounded-full text-[#F5D378] font-semibold ui-transition inline-flex items-center gap-1'
        : 'h-9 px-3 rounded-full text-white/80 hover:text-[#F5D378] ui-transition inline-flex items-center gap-1';
      if (!btn.dataset.pillBound) {
        btn.dataset.pillBound = '1';
        btn.addEventListener('mouseenter', () => moveNavPill(btn));
      }
    });
    const navWrap = $('desktop-nav');
    if (navWrap && !navWrap.dataset.pillLeaveBound) {
      navWrap.dataset.pillLeaveBound = '1';
      navWrap.addEventListener('mouseleave', () => {
        const cur = navWrap.querySelector('[aria-current="page"]');
        moveNavPill(cur);
      });
      window.addEventListener('resize', () => {
        const cur = navWrap.querySelector('[aria-current="page"]');
        moveNavPill(cur);
      });
    }
    requestAnimationFrame(() => moveNavPill(activeBtn));
    updateMobileBottomNav();

    const sel = $('role-switcher');
    if (sel) sel.value = state.currentRole;

    const ref = S.getActiveReferral();
    const banner = $('referral-banner');
    if (ref && banner) {
      banner.textContent = `Referral agen aktif: ${ref} — tersimpan 30 hari di browser ini`;
      banner.classList.remove('hidden');
    } else if (banner) {
      banner.classList.add('hidden');
    }

    const floatWa = document.querySelector('a[aria-label="Konsultasi WhatsApp Yalla Tour & Travel"]');
    if (floatWa && global.YALLA_BRAND) {
      floatWa.href = `https://wa.me/${global.YALLA_BRAND.wa}?text=${encodeURIComponent('Assalamualaikum Admin Yalla Tour & Travel, saya ingin konsultasi jadwal umroh 2026-2027')}`;
    }

    const lbl = $('nav-auth-label');
    if (!lbl) return;
    if (state.currentRole === 'public') lbl.textContent = 'Masuk';
    else if (state.currentRole === 'jemaah') lbl.textContent = 'Portal Jemaah';
    else if (state.currentRole === 'agen') lbl.textContent = 'Dashboard Agen';
    else if (state.currentRole === 'cs') lbl.textContent = 'Ruang Kerja CS';
    else if (state.currentRole === 'admin') lbl.textContent = 'Panel Admin';
  }

  function applyStaggerEntrance(container, panelOnly = false) {
    if (!container) return;
    let items = [];
    if (panelOnly) {
      const panel = container.querySelector('[data-workspace-panel]');
      if (panel) {
        // Stagger each individual card/block inside the workspace panel (including stat cards)
        panel.querySelectorAll(':scope > *').forEach((child) => {
          if (child.classList.contains('grid')) {
            Array.from(child.children).forEach((card) => items.push(card));
          } else {
            items.push(child);
          }
        });
      }
    }
    if (items.length === 0) {
      const targets = container.querySelectorAll(':scope > section, :scope > div > section > *');
      items = Array.from(targets.length > 0 ? targets : container.children);
    }
    items.forEach((el, idx) => {
      el.classList.remove('stagger-item');
      el.style.setProperty('--stagger-i', String(Math.min(idx, 10)));
      void el.offsetWidth;
      el.classList.add('stagger-item');
    });
  }

  let swapTimer = null;
  function smoothSwap(mutateFn, scrollTop = false, panelOnly = false) {
    const root = $('app-root');
    const targetEl = panelOnly ? root?.querySelector('[data-workspace-panel]') : root;
    if (swapTimer) clearTimeout(swapTimer);
    if (!targetEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      mutateFn();
      if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
      render(true, panelOnly);
      return;
    }
    TopProgress.start();
    targetEl.classList.add('sv-leaving');
    swapTimer = setTimeout(() => {
      mutateFn();
      if (scrollTop) window.scrollTo({ top: 0, behavior: 'instant' });
      targetEl.classList.remove('sv-leaving');
      render(true, panelOnly);
      TopProgress.done();
    }, 125);
  }

  const MNAV_ORB_ICONS = [
    // 0: Beranda (House duotone)
    '<svg viewBox="0 0 24 24" fill="none"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1v-9.5Z" fill="#DCEEE4" stroke="#094A34" stroke-width="1.9" stroke-linejoin="round"/></svg>',
    // 1: Paket (Card duotone)
    '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="#DCEEE4" stroke="#094A34" stroke-width="1.9"/><path d="M3 9.5h18" stroke="#094A34" stroke-width="1.9"/><path d="M7 14.8h4" stroke="#D9AA34" stroke-width="2.2" stroke-linecap="round"/></svg>',
    // 2: Galeri (Photo duotone)
    '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" fill="#DCEEE4" stroke="#094A34" stroke-width="1.9"/><circle cx="9" cy="9.5" r="2" fill="#D9AA34" stroke="#094A34" stroke-width="1.5"/><path d="m20.5 16.5-5-4.6a1.5 1.5 0 0 0-2.1.1L7 18.5" stroke="#094A34" stroke-width="1.8" stroke-linecap="round"/></svg>',
    // 3: Artikel (Book/Guide duotone)
    '<svg viewBox="0 0 24 24" fill="none"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z" fill="#DCEEE4" stroke="#094A34" stroke-width="1.9" stroke-linejoin="round"/><path d="M8.5 8.5h6.5M8.5 12.2h6.5M8.5 15.8h4" stroke="#094A34" stroke-width="1.8" stroke-linecap="round"/></svg>',
    // 4: Tentang (Profile/Identity duotone)
    '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8.5" r="3.6" fill="#DCEEE4" stroke="#094A34" stroke-width="1.9"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" fill="#DCEEE4" stroke="#094A34" stroke-width="1.9" stroke-linecap="round"/></svg>'
  ];
  let lastMnavIdx = -1;

  function updateMobileBottomNav(forceView = null) {
    const mnav = $('mobile-bottom-nav');
    if (!mnav) return;
    const v = forceView || currentView;
    const viewMap = { home: 0, catalog: 1, sosial: 2, artikel: 3, 'artikel-detail': 3, tentang: 4, faq: 4, miles: 1, kerjasama: 4 };
    const idx = viewMap[v] !== undefined ? viewMap[v] : 0;

    let targetBtn = null;
    mnav.querySelectorAll('.mnav__btn').forEach((btn) => {
      const bIdx = Number(btn.dataset.idx);
      const active = bIdx === idx;
      if (active) targetBtn = btn;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });

    if (targetBtn) {
      const x = targetBtn.offsetLeft + targetBtn.offsetWidth / 2;
      mnav.style.setProperty('--mnav-x', `${x}px`);
    }
    if (!mnav.dataset.resizeBound) {
      mnav.dataset.resizeBound = '1';
      window.addEventListener('resize', () => updateMobileBottomNav(), { passive: true });
    }

    const orb = $('mnav-orb');
    if (orb && lastMnavIdx !== idx) {
      orb.innerHTML = MNAV_ORB_ICONS[idx] || MNAV_ORB_ICONS[0];
      lastMnavIdx = idx;
    }
  }

  function syncBrowserUrl(replace = false) {
    if (typeof window === 'undefined' || window.location.protocol === 'file:') return;
    if (currentView === 'portal' || currentView === 'agen' || currentView === 'ops') return;
    const targetPath = routeHref(currentView, activeArticleSlug);
    const search = window.location.search || '';
    const nextUrl = `${targetPath}${search}`;
    const curUrl = `${window.location.pathname}${window.location.search}`;
    if (curUrl !== nextUrl) {
      try {
        if (replace) window.history.replaceState({ view: currentView, slug: activeArticleSlug }, '', nextUrl);
        else window.history.pushState({ view: currentView, slug: activeArticleSlug }, '', nextUrl);
      } catch (e) {}
    }
  }

  function mobileNavGo(target, e) {
    if (e && !isPlainLeftClick(e)) return true;
    if (e) e.preventDefault();
    const mm = $('mobile-menu');
    if (mm) mm.classList.add('hidden');
    // 0ms instant GPU glide on the exact millisecond of tap!
    updateMobileBottomNav(target);
    if (target === currentView) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return false;
    }
    TopProgress.start();
    activeArticleSlug = null;
    if (target === 'catalog') {
      catalogFilter = { category: 'Semua', month: 'Semua', price: 'Semua', query: '' };
      currentView = 'catalog';
    } else {
      currentView = target;
    }
    syncBrowserUrl(false);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      render(false);
      TopProgress.done();
    });
    return false;
  }

  function navigate(view) {
    if (view === currentView && view !== 'artikel-detail') return;
    if (view !== 'artikel-detail') activeArticleSlug = null;
    smoothSwap(() => {
      currentView = view;
      syncBrowserUrl(false);
    }, true);
  }

  function navLink(e, view) {
    if (!isPlainLeftClick(e)) return true;
    if (e) e.preventDefault();
    if (view === 'catalog') openCatalog('Semua');
    else navigate(view);
    return false;
  }

  function switchRole(role) {
    const roleNames = { public: 'Pengunjung', jemaah: 'Portal Jemaah', agen: 'Dashboard Agen', cs: 'Staf CS', admin: 'Panel Admin' };
    const msg = role === 'public' ? 'Keluar ke halaman publik...' : `Membuka ${roleNames[role] || role}...`;
    runAuthTransition(msg, () => {
      state.currentRole = role;
      if (role === 'admin') opsTab = 'paket';
      else if (role === 'cs' && ['paket', 'galeri', 'pengaturan', 'payout', 'users'].includes(opsTab)) opsTab = 'pembayaran';
      save();
      if (role === 'public') navigate('home');
      else if (role === 'jemaah') navigate('portal');
      else if (role === 'agen') navigate('agen');
      else if (role === 'cs' || role === 'admin') navigate('ops');
      toast(`Mode tampilan: ${roleNames[role] || role}`);
    });
  }

  function openAuthOrPortal() {
    if (state.currentRole === 'public') openAuthModal('login');
    else if (state.currentRole === 'jemaah') navigate('portal');
    else if (state.currentRole === 'agen') navigate('agen');
    else navigate('ops');
  }

  function openCatalog(category = 'Semua') {
    catalogFilter.category = category;
    navigate('catalog');
  }

  function submitHeroSearch(e) {
    e.preventDefault();
    catalogFilter.category = $('hero-cat').value;
    catalogFilter.month = $('hero-month').value;
    catalogFilter.price = $('hero-price').value;
    navigate('catalog');
  }

  function goSection(id, e) {
    if (e && !isPlainLeftClick(e)) return true;
    if (e) e.preventDefault();
    const doScroll = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (currentView !== 'home') {
      activeArticleSlug = null;
      currentView = 'home';
      syncBrowserUrl(false);
      render();
      setTimeout(doScroll, 60);
    } else {
      doScroll();
    }
    return false;
  }

  function galleryItems() {
    return state.gallery.filter((g) => galleryFilter === 'Semua' || g.kategori === galleryFilter);
  }

  // =========================================================================
  // 1. HOMEPAGE — 12-Section Storytelling Flow (Payung Madinah Concept × Yalla Emerald)
  // =========================================================================
  function renderHome() {
    const openPkgs = state.packages.filter(isOpen);
    const next = openPkgs.find((p) => p.unggulan) || openPkgs[0];
    const programCards = [
      { id: 'pkg-2703-keluarga', badge: 'Favorit Keluarga', title: 'Umroh Keluarga', durasi: '9 Hari', maskapai: 'Saudia & Oman Air', harga: 32500000, img: 'assets/galeri/madinah-masjid-nabawi.jpg', desc: 'Program reguler ramah orang tua dan anak dengan pilihan jadwal Juli, September, November, Desember, Januari, dan Maret.' },
      { id: 'pkg-2612a-akhir-tahun', badge: 'Libur Akhir Tahun', title: 'Umroh Akhir Tahun', durasi: '14 Hari', maskapai: 'Saudia Airlines', harga: 35000000, img: 'assets/galeri/makkah-kiswah-kabah.jpg', desc: 'Durasi lebih panjang untuk menutup tahun dengan iktikaf lebih tenang di Masjidil Haram dan Masjid Nabawi.' },
      { id: 'pkg-2702-ramadhan', badge: 'Spesial Ramadhan', title: 'Umroh Ramadhan', durasi: '12 Hari', maskapai: 'Saudia Airlines', harga: 33900000, img: 'assets/galeri/makkah-masjidil-haram.jpg', desc: 'Merasakan suasana berbuka puasa dan tarawih berjamaah langsung di pelataran Tanah Suci.' },
      { id: 'pkg-2702-akhir-ramadhan', badge: '10 Malam Terakhir', title: 'Umroh Akhir Ramadhan', durasi: '17 Hari', maskapai: 'Saudia Airlines', harga: 38500000, img: 'assets/galeri/makkah-thawaf.jpg', desc: 'Fokus meraih sepuluh malam terakhir Ramadhan dan Lailatul Qadar dengan bimbingan muthawif.' }
    ];
    const faqs = [
      { q: 'Apakah Yalla Tour & Travel memiliki izin resmi Kemenag RI?', a: `Ya, Yalla Tour & Travel beroperasi di bawah izin resmi ${BRAND.izin} dan terdaftar dalam sistem pengawasan SISKOPATUH Kementerian Agama RI.` },
      { q: 'Berapa DP minimal untuk mengunci seat keberangkatan?', a: 'Anda dapat mengunci kuota seat dengan DP mulai Rp 5.000.000 per jemaah. Setelah booking dibuat, seat terkunci selama 48 jam untuk unggah bukti transfer DP.' },
      { q: 'Bagaimana jika paspor saya belum ada atau hampir habis masa berlakunya?', a: 'Masa berlaku paspor minimal 6 bulan sebelum tanggal keberangkatan. Tim CS kami di Cilegon siap membantu panduan pembuatan atau perpanjangan paspor dan surat rekomendasi.' },
      { q: 'Apakah biaya paket bisa dicicil bertahap?', a: 'Bisa. Setelah DP terverifikasi, sisa biaya dapat dicicil bertahap melalui Portal Jemaah dan setiap pembayaran yang diverifikasi langsung menerbitkan kuitansi PDF resmi.' },
      { q: 'Di mana pelaksanaan manasik sebelum keberangkatan?', a: `Manasik dilaksanakan secara tatap muka di kantor kami (${BRAND.alamat}) serta tersedia sesi daring via Zoom bagi jemaah yang berada di luar kota.` },
      { q: 'Bagaimana cara memantau proses visa dan kelengkapan dokumen?', a: 'Seluruh jemaah terdaftar mendapatkan akses Portal Jemaah untuk mengunggah KTP, KK, dan paspor serta melihat status validasi berkas, pengajuan visa, dan perlengkapan secara langsung.' }
    ];

    return `
      <!-- 1. HERO — Full-Screen Real Video Background (Yalla Tour & Travel) -->
      <section id="hero" class="relative overflow-hidden bg-[#052017]">
        <div class="relative min-h-[92vh] sm:min-h-[90vh] flex items-center pt-28 pb-44 sm:pb-24">
          <!-- Real Autoplay Looping Hero Video (preload="metadata" protects mobile LCP) -->
          <div class="absolute inset-0 overflow-hidden bg-[#052017]">
            <video
              autoplay
              muted
              loop
              playsinline
              preload="metadata"
              poster="assets/galeri/hero-masjidil-haram.jpg"
              class="w-full h-full object-cover object-center"
            >
              <source src="assets/hero-video.mp4" type="video/mp4" />
            </video>
          </div>
          <!-- Cinematic Deep Emerald Vignette Overlay -->
          <div class="absolute inset-0 bg-gradient-to-r from-[#052017]/90 via-[#052017]/55 to-[#052017]/25"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-[#052017]/90 via-transparent to-[#052017]/40"></div>

          <!-- Left-Aligned Monumental Copy & Red/White CTA (Mobile-first crisp rhythm) -->
          <div class="relative z-10 max-w-[1380px] mx-auto w-full px-5 sm:px-8 lg:px-12">
            <div class="max-w-xl space-y-4 sm:space-y-5">
              <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-[#E5B03B]/35 text-[10px] sm:text-[11px] font-mono text-[#F5D378] max-w-full">
                <span class="w-1.5 h-1.5 rounded-full bg-[#E5B03B] animate-pulse shrink-0"></span>
                <span class="truncate">Umrohnya Orang Banten · ${BRAND.izin}</span>
              </div>

              <h1 class="font-display font-bold text-[38px] sm:text-6xl lg:text-[66px] text-white leading-[1.06] tracking-tight">
                Umroh<br />
                Terpercaya<br />
                <span class="text-[#E5B03B]">No #1</span><br />
                di Banten
              </h1>

              <p class="text-[13px] sm:text-base text-white/85 leading-relaxed max-w-md">
                Paket umroh resmi Kemenag mulai Rp 32,5 jutaan dengan pelayanan profesional, hotel strategis, dan konsultasi cepat untuk keberangkatan yang lebih tenang.
              </p>

              <!-- Exact 2-Button Hero CTA: Side-by-side on Mobile & Desktop -->
              <div class="flex items-center gap-2.5 sm:gap-3 pt-1">
                <a href="${waLink('Assalamualaikum Admin Yalla Tour & Travel, saya ingin konsultasi jadwal umroh 2026-2027')}" target="_blank" rel="noopener" class="btn-press h-11 sm:h-12 px-4 sm:px-6 rounded-xl bg-[#C81E1E] hover:bg-[#DC2626] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_10px_28px_rgba(200,30,30,0.42)] ui-transition whitespace-nowrap">
                  <span>Konsultasi Sekarang</span>
                </a>
                <button type="button" onclick="App.goSection('jadwal')" class="btn-press h-11 sm:h-12 px-4 sm:px-6 rounded-xl bg-white hover:bg-[#F5F7F4] text-[#0D241C] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 shadow-lg ui-transition whitespace-nowrap">
                  <span>Lihat Paket</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Bottom spacing inside hero (Music toggle is now fixed floating in index.html) -->
        </div>
      </section>

      <!-- 2. SEMUA LAYANAN UMROH DALAM SATU HALAMAN (Rahmah-inspired 6-Card Service Hub) -->
      <section class="bg-[#FAF7F0] py-16 lg:py-20 border-b hairline">
        <div class="max-w-[1380px] mx-auto px-5 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-10 space-y-2.5">
            <div class="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#094A34] font-semibold">
              <span class="w-1.5 h-1.5 rounded-full bg-[#D9AA34]"></span>
              <span>Jelajahi Layanan Yalla Tour</span>
            </div>
            <h2 class="font-display font-bold text-3xl sm:text-4xl text-paper-ink">Semua Layanan Umroh dalam Satu Halaman</h2>
            <p class="text-sm text-paper-sec">Dari paket reguler keluarga, jadwal 2026–2027, bimbingan paspor, hingga rombongan private — semua tersedia transparan.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            ${[
              { icon: 'mosque', title: 'Paket Umroh Reguler', desc: 'Semua paket keberangkatan, harga transparan, dan fasilitas lengkap dalam satu halaman.', action: "App.openCatalog('Semua')", dark: false },
              { icon: 'calendar_month', title: 'Harga Umroh 2026–2027', desc: 'Rincian biaya resmi brosur dan jadwal 9 kloter terbaru dari Cilegon & Banten.', action: "App.goSection('jadwal')", dark: false },
              { icon: 'auto_awesome', title: 'Umroh Ramadhan', desc: 'Program spesial 12 & 17 hari merasakan buka puasa dan iktikaf langsung di Tanah Suci.', action: "App.openDetailModal('pkg-2702-ramadhan')", dark: false },
              { icon: 'badge', title: 'Bantuan Paspor & Visa', desc: 'Pendampingan urus paspor baru/perpanjangan serta penerbitan visa resmi tanpa antre ribet.', action: "window.open('" + waLink('Assalamualaikum Admin Yalla, saya ingin konsultasi pengurusan paspor dan visa umroh') + "','_blank')", dark: false },
              { icon: 'star', title: 'Paket Umroh Private', desc: 'Berangkat privat bersama keluarga besar, instansi, atau majelis taklim sesuai jadwal sendiri.', action: "window.open('" + waLink('Assalamualaikum Admin Yalla, saya ingin konsultasi Paket Umroh Private keluarga/rombongan') + "','_blank')", dark: true },
              { icon: 'handshake', title: 'Kemitraan & Syiar Agen', desc: 'Program kerjasama syiar Baitullah untuk ustadz, koordinator majelis, dan mitra Banten.', action: "window.open('" + waLink('Assalamualaikum Admin Yalla, saya tertarik info kemitraan agen Yalla Tour & Travel') + "','_blank')", dark: false }
            ].map((srv) => `
              <button type="button" onclick="${srv.action}" class="group text-left rounded-2xl p-6 border transition-all duration-300 flex items-start justify-between gap-4 ${srv.dark ? 'bg-[#052017] text-white border-[#E5B03B]/40 shadow-[0_14px_34px_rgba(0,0,0,0.28)] hover:-translate-y-1' : 'bg-white text-paper-ink border-black/[0.06] shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:border-brand/40 hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)] hover:-translate-y-1'}">
                <div class="space-y-2.5">
                  <div class="w-11 h-11 rounded-xl flex items-center justify-center ${srv.dark ? 'bg-[#D9AA34] text-[#052319]' : 'bg-[#FDF6E3] text-[#094A34] border border-[#D9AA34]/25'}">
                    <span class="material-symbols-outlined text-[22px]">${srv.icon}</span>
                  </div>
                  <div class="font-display font-bold text-lg ${srv.dark ? 'text-white' : 'text-paper-ink group-hover:text-brand'}">${srv.title}</div>
                  <p class="text-xs leading-relaxed ${srv.dark ? 'text-white/75' : 'text-paper-sec'}">${srv.desc}</p>
                </div>
                <span class="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 ${srv.dark ? 'bg-white/10 text-[#F5D378]' : 'bg-paper-bg text-paper-muted group-hover:bg-brand group-hover:text-white'}">
                  <span class="material-symbols-outlined text-[17px]">chevron_right</span>
                </span>
              </button>
            `).join('')}
          </div>

          <div class="mt-8 text-center">
            <a href="${waLink('Assalamualaikum Admin Yalla, saya belum yakin paket mana yang cocok, mohon dibantu konsultasi')}" target="_blank" rel="noopener" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#FDF6E3] border border-[#D9AA34]/35 text-xs font-medium text-paper-ink shadow-xs ui-transition">
              <span class="text-paper-sec">Belum yakin paket mana yang cocok?</span>
              <strong class="text-brand">Konsultasi gratis lewat WhatsApp →</strong>
            </a>
          </div>
        </div>
      </section>

      <!-- 2B. PROFIL SINGKAT + PARTNER MASKAPAI & AKREDITASI (Rahmah-inspired Dark Obsidian Block) -->
      <section class="bg-[#052017] text-white py-16 border-b border-white/10">
        <div class="max-w-[1380px] mx-auto px-5 sm:px-6 lg:px-8 space-y-12">
          <!-- Top Split: Brand Story + 4 Gold-Accented Stat Cards -->
          <div class="grid lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-5 space-y-4">
              <div class="text-[11px] font-mono uppercase tracking-widest text-[#F5D378]">✦ Profil &amp; Legalitas</div>
              <h2 class="font-display font-bold text-3xl sm:text-4xl text-white leading-tight">Yalla Tour &amp; Travel <span class="text-[#F5D378]">Banten</span></h2>
              <p class="text-sm text-white/75 leading-relaxed">
                Penyelenggara Perjalanan Ibadah Umroh resmi yang berpusat di <strong class="text-white">Bagendung, Kota Cilegon, Banten</strong>. Beroperasi di bawah <span class="font-mono text-[#F5D378]">${BRAND.izin}</span> dengan komitmen harga transparan mulai <strong class="text-white">Rp 32,5 juta all-in</strong>.
              </p>
              <button type="button" onclick="App.navigate('tentang')" class="btn-press h-10 px-5 rounded-full bg-[#D9AA34] hover:bg-[#E5BA4A] text-[#052319] text-xs font-bold inline-flex items-center gap-1.5 ui-transition">
                <span>Detail Tentang Kami</span>
                <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
            <div class="lg:col-span-7 grid grid-cols-2 gap-3.5 sm:gap-4">
              ${[
                { val: '9 Kloter', lbl: 'Jadwal Resmi 2026–2027', sub: 'Juli 2026 s.d. Maret 2027' },
                { val: 'Rp 32,5 Jt', lbl: 'Biaya All-In Transparan', sub: 'Tanpa biaya tersembunyi' },
                { val: 'DP 5 Juta', lbl: 'Langsung Kunci Seat', sub: 'Kuitansi resmi & cicilan syariah' },
                { val: '100% Resmi', lbl: 'PPIU & SISKOPATUH', sub: 'Terdaftar Kemenag RI' }
              ].map((st) => `
                <div class="rounded-2xl bg-white/[0.06] border border-white/10 p-5 space-y-1">
                  <div class="font-display font-bold text-2xl sm:text-3xl text-[#F5D378] tabular-nums">${st.val}</div>
                  <div class="text-xs sm:text-sm font-semibold text-white">${st.lbl}</div>
                  <div class="text-[11px] text-white/55">${st.sub}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Partner Maskapai & Legalitas Resmi Grid -->
          <div class="pt-8 border-t border-white/10 space-y-6">
            <div class="text-center space-y-1.5">
              <div class="text-[11px] font-mono uppercase tracking-widest text-[#F5D378]">✦ Serikat &amp; Akreditasi</div>
              <h3 class="font-display font-bold text-2xl sm:text-3xl text-white">Partner Maskapai Kami &amp; Dipercaya Oleh</h3>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              ${[
                { name: 'Saudia Airlines', tag: 'Maskapai Direct Resmi', icon: 'flight' },
                { name: 'Oman Air', tag: 'Maskapai Internasional', icon: 'flight' },
                { name: 'Garuda Indonesia', tag: 'Flag Carrier RI', icon: 'flight' },
                { name: 'Qatar & Emirates', tag: '5-Star Airlines', icon: 'flight' },
                { name: 'Kemenag RI', tag: 'SK 912015012055', icon: 'verified_user' },
                { name: 'SISKOPATUH', tag: 'Sistem Pengawasan Resmi', icon: 'shield' },
                { name: 'IATA Accredited', tag: 'Standar Penerbangan', icon: 'public' },
                { name: 'Kantor Cilegon', tag: 'Bagendung, Banten', icon: 'location_on' }
              ].map((pt) => `
                <div class="rounded-xl bg-white text-paper-ink px-4 py-3.5 flex items-center gap-3 shadow-sm">
                  <span class="w-9 h-9 rounded-lg bg-[#E7F2EC] text-brand flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-[18px]">${pt.icon}</span>
                  </span>
                  <div class="min-w-0">
                    <div class="font-display font-bold text-sm text-paper-ink truncate">${pt.name}</div>
                    <div class="text-[10px] text-paper-muted truncate">${pt.tag}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- 2C. LEGALITAS RESMI & IZIN PPIU KEMENAG RI (3 Official Proof Cards) -->
      <section class="bg-[#FAF7F0] py-16 border-b hairline">
        <div class="max-w-[1380px] mx-auto px-5 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <div class="text-[11px] font-mono uppercase tracking-widest text-[#094A34] font-semibold">✦ Legalitas Terverifikasi</div>
            <h2 class="font-display font-bold text-3xl sm:text-4xl text-paper-ink">Legalitas Resmi &amp; Izin PPIU Kemenag RI</h2>
            <p class="text-xs sm:text-sm text-paper-sec">Pastikan ibadah Anda bersama penyelenggara berizin resmi, berbadan hukum jelas, dan memiliki kantor fisik di Kota Cilegon.</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            ${[
              { badge: 'IZIN PPIU KEMENAG RI', num: 'SK 912015012055', title: 'Penyelenggara Resmi PT.DPW', desc: 'Izin operasional resmi Penyelenggara Perjalanan Ibadah Umroh dari Kementerian Agama Republik Indonesia.', icon: 'workspace_premium' },
              { badge: 'PENGAWASAN SISKOPATUH', num: 'TERINTEGRASI 5 PASTI', title: 'Pasti Travel, Jadwal & Hotel', desc: 'Seluruh data keberangkatan jemaah terpantau dalam Sistem Komputerisasi Pengelolaan Terpadu Umroh.', icon: 'verified_user' },
              { badge: 'KANTOR FISIK RESMI', num: 'CILEGON · BANTEN', title: 'Link. Curug Sekolah, Bagendung', desc: 'Kantor pelayanan & ruang manasik tatap muka yang dapat dikunjungi langsung oleh keluarga jemaah.', icon: 'apartment' }
            ].map((leg) => `
              <div class="rounded-2xl bg-white border border-[#D9AA34]/30 p-6 shadow-[0_6px_22px_rgba(9,74,52,0.05)] flex flex-col justify-between gap-4">
                <div class="space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="px-2.5 py-1 rounded-md bg-[#FDF6E3] text-[#9A6F14] font-mono text-[10px] font-bold tracking-wider">${leg.badge}</span>
                    <span class="material-symbols-outlined text-brand text-[22px]">${leg.icon}</span>
                  </div>
                  <div class="font-mono text-sm font-bold text-brand">${leg.num}</div>
                  <h3 class="font-display font-bold text-lg text-paper-ink">${leg.title}</h3>
                  <p class="text-xs text-paper-sec leading-relaxed">${leg.desc}</p>
                </div>
                <div class="pt-3 border-t hairline flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  <span>Aktif &amp; dapat diverifikasi langsung</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- 3. #naungan — FASILITAS LENGKAP & PROFESIONAL -->
      <!-- 3. PENGALAMAN NYATA DARI ALUMNI UMROH (Exact rahmahtravel.id 00:16–00:22 2-Col Split) -->
      ${renderAlumniShowcase()}

      <!-- 4. DOKUMENTASI PERJALANAN — Dark Obsidian Expanding Strip Accordion (00:22–00:23) -->
      <div id="sosial">
        ${renderGallery()}
      </div>

      <!-- 5. MENGAPA HARUS MEMILIH YALLA TOUR & TRAVEL? (Exact rahmahtravel.id 00:23–00:25 6 Numbered Cards) -->
      <section id="naungan" class="bg-[#F5F7F4] py-20 border-b hairline">
        <div class="max-w-[1380px] mx-auto px-5 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <div class="text-[11px] font-mono uppercase tracking-widest text-[#094A34] font-semibold">✦ Keunggulan Kami</div>
            <h2 class="font-display font-bold text-3xl sm:text-4xl text-paper-ink">Mengapa harus memilih <span class="text-[#094A34]">Yalla Tour &amp; Travel</span>?</h2>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            ${[
              { n: '01', icon: 'verified_user', title: 'Terpercaya & Resmi', desc: 'Terdaftar resmi di Kementerian Agama RI (PPIU PT.DPW SK 912015012055) dan terintegrasi SISKOPATUH.' },
              { n: '02', icon: 'menu_book', title: 'Sesuai Syariat Islam', desc: 'Semua rangkaian ibadah, manasik, dan pembekalan ruhani dilaksanakan sesuai tuntunan Al-Qur’an dan Sunnah.' },
              { n: '03', icon: 'groups', title: 'Pembimbing Berpengalaman', desc: 'Dipandu muthawif dan tour leader amanah yang sabar mendampingi orang tua, anak, maupun rombongan keluarga.' },
              { n: '04', icon: 'hotel', title: 'Fasilitas Terbaik', desc: 'Nama hotel Makkah & Madinah tertulis jelas sejak awal (Maysan Maqom, Grand Almassa, Rua Grand) + Saudia & Oman Air.' },
              { n: '05', icon: 'calendar_month', title: 'Paket Beragam 2026–2027', desc: 'Tersedia 9 jadwal kloter pilihan: Umroh Keluarga 9H, Ramadhan 12H, Akhir Tahun 14H, dan Akhir Ramadhan 17H.' },
              { n: '06', icon: 'support_agent', title: 'Kantor & Tim Lokal Banten', desc: 'Kantor pelayanan resmi di Bagendung, Kota Cilegon — mudah dikunjungi untuk konsultasi, paspor, dan manasik.' }
            ].map((f) => `
              <div class="relative rounded-2xl bg-white border border-black/[0.06] p-6 shadow-[0_4px_18px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)] hover:border-[#E5B03B]/45 transition-all duration-300 space-y-3.5">
                <div class="flex items-start justify-between">
                  <div class="w-11 h-11 rounded-xl bg-[#FDF6E3] border border-[#E5B03B]/30 text-[#094A34] flex items-center justify-center">
                    <span class="material-symbols-outlined text-[22px]">${f.icon}</span>
                  </div>
                  <span class="font-mono text-sm font-bold text-black/15">${f.n}</span>
                </div>
                <h3 class="font-display font-bold text-lg text-paper-ink">${f.title}</h3>
                <p class="text-xs sm:text-sm text-paper-sec leading-relaxed">${f.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- 6. #jadwal — BIAYA & JADWAL KEBERANGKATAN UMROH 2026–2027 -->
      ${renderPriceTable()}

      <!-- 11. #faq — SEBELUM ANDA MENDAFTAR -->
      <section id="faq" class="bg-[#052017] py-20">
        <div class="max-w-[1440px] mx-auto px-6 lg:px-8">
          <div class="grid lg:grid-cols-12 gap-10">
            <div class="lg:col-span-4 space-y-3">
              <div class="text-xs text-[#E5B03B] font-semibold tracking-wide">Pertanyaan umum</div>
              <h2 class="font-display font-semibold text-3xl sm:text-4xl text-white leading-tight">FAQ layanan umroh Cilegon &amp; Banten</h2>
              <p class="text-sm text-[#D2E2DA] leading-relaxed">Masih ada pertanyaan lain mengenai jadwal keluarga atau rombongan? Hubungi Admin kami kapan saja.</p>
            </div>
            <div class="lg:col-span-8 space-y-2.5">
              ${faqs.map((f, i) => `
                <details ${i === 0 ? 'open' : ''} class="bg-white rounded-xl border border-white/10 px-5 py-4 shadow-sm">
                  <summary class="text-sm font-semibold text-[#0B2E1E] cursor-pointer flex items-center justify-between gap-4">
                    <span>${f.q}</span>
                    <span class="material-symbols-outlined text-[18px] text-[#4A5D54] shrink-0">expand_more</span>
                  </summary>
                  <p class="text-sm text-[#3F5249] mt-3 leading-relaxed">${f.a}</p>
                </details>
              `).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- 11B. ARTIKEL SEPUTAR UMROH (Rahmah-inspired 3-Card Editorial Grid) -->
      <section class="bg-[#F5F7F4] border-t hairline py-20">
        <div class="max-w-[1380px] mx-auto px-5 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <div class="text-[11px] font-mono uppercase tracking-widest text-[#094A34] font-semibold">✦ Informasi Terbaru</div>
            <h2 class="font-display font-bold text-3xl sm:text-4xl text-paper-ink">Artikel Seputar Umroh</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            ${(state.articles || []).slice(0, 3).map((art) => `
              <a href="${routeHref('artikel-detail', art.slug || art.id)}" onclick="return App.openArticle(event, '${art.id}')" class="group cursor-pointer rounded-2xl bg-white border border-black/[0.06] overflow-hidden shadow-[0_4px_18px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_32px_rgba(0,0,0,0.09)] hover:-translate-y-1 transition-all duration-300 flex flex-col">
                <div class="relative h-44 bg-[#052017] overflow-hidden">
                  <img src="${art.gambar}" alt="${art.judul}" loading="lazy" class="w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500" />
                  <div class="absolute inset-0 bg-gradient-to-t from-[#052017]/90 via-[#052017]/35 to-transparent"></div>
                  <span class="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#052017]/80 border border-[#E5B03B]/40 text-[#F5D378] text-[10px] font-bold uppercase tracking-wider">Umroh &amp; Ibadah</span>
                  <h3 class="absolute bottom-3 left-4 right-4 font-display font-bold text-base text-white leading-snug">${art.judul}</h3>
                </div>
                <div class="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div class="space-y-1.5">
                    <div class="text-[11px] font-mono text-paper-muted">${art.tanggal}</div>
                    <p class="text-xs text-paper-sec leading-relaxed">${art.ringkasan}</p>
                  </div>
                  <div class="text-xs font-bold text-[#094A34] inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                    <span>Baca Selengkapnya</span>
                    <span class="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </div>
                </div>
              </a>
            `).join('')}
          </div>
          <div class="text-center mt-8">
            <a href="${routeHref('artikel')}" onclick="return App.navLink(event, 'artikel')" class="btn-press h-10 px-6 rounded-full bg-[#D9AA34] hover:bg-[#E5BA4A] text-[#052017] text-xs font-bold shadow-xs ui-transition inline-flex items-center justify-center">
              Tampilkan Lagi
            </a>
          </div>
        </div>
      </section>

      <!-- 12. #konsultasi — SEAT TERUS TERISI, JAMAAH TERUS BERANGKAT (Exact Rahmah Pre-Footer Dark Banner) -->
      <section id="konsultasi" class="bg-[#052017] text-white py-20 border-t border-white/10">
        <div class="max-w-4xl mx-auto px-5 sm:px-6 text-center space-y-5">
          <div class="font-mono text-xs uppercase tracking-widest text-[#E5B03B]">✦ ${BRAND.izin}</div>
          <h2 class="font-display font-bold text-3xl sm:text-5xl text-white leading-tight">Seat Terus Terisi, Jamaah Terus Berangkat</h2>
          <p class="text-sm sm:text-base text-white/75 max-w-xl mx-auto leading-relaxed">Pastikan rencana ibadah Anda bersama Yalla Tour &amp; Travel di Banten. Dapatkan konsultasi pemilihan kloter 2026–2027 dan estimasi biaya keluarga gratis tanpa komitmen.</p>
          <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a href="${waLink('Assalamualaikum Admin Yalla Tour & Travel, saya ingin konsultasi pendaftaran umroh 2026-2027')}" target="_blank" rel="noopener" class="btn-press h-12 px-7 rounded-full bg-[#D9AA34] hover:bg-[#E5BA4A] text-[#052017] text-sm font-bold inline-flex items-center gap-2 shadow-[0_8px_24px_rgba(217,170,52,0.3)] ui-transition">
              ${icon('wa', 'w-4 h-4')}
              <span>Konsultasi Gratis</span>
            </a>
            <a href="${routeHref('catalog')}" onclick="return App.navLink(event, 'catalog')" class="btn-press h-12 px-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold ui-transition inline-flex items-center justify-center">
              Lihat Semua Paket
            </a>
          </div>
        </div>
      </section>
    `;
  }

  // ---- MOMENT 1: Papan Jadwal Keberangkatan 2026–2027 (Card-Row Departure Board + Filter Bulan) ----
  let priceMonthFilter = 'Semua';
  function setPriceMonthFilter(val) {
    priceMonthFilter = val;
    render();
  }

  function renderPriceTable() {
    const allRows = state.packages
      .filter((p) => p.status !== 'arsip')
      .slice()
      .sort((a, b) => (a.status === 'berangkat' ? 1 : 0) - (b.status === 'berangkat' ? 1 : 0));
    const rows = allRows.filter((p) => {
      if (priceMonthFilter === 'Semua') return true;
      if (priceMonthFilter === '2026') return (p.bulan || '').startsWith('2026');
      if (priceMonthFilter === '2027') return (p.bulan || '').startsWith('2027');
      if (priceMonthFilter === 'Ramadhan') return (p.program || '').toLowerCase().includes('ramadhan');
      return true;
    });
    const formatJt = (n) => {
      if (!n) return null;
      const jt = (n / 1000000).toFixed(1).replace(/\.0$/, '').replace('.', ',');
      return `Rp ${jt} jt`;
    };

    return `
      <section id="jadwal" class="bg-[#F5F7F4] border-y border-black/[0.08] py-20">
        <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">
            <div>
              <div class="inline-flex items-center gap-2 font-mono text-xs text-[#4A5D54] font-medium mb-2">
                ${statusDot('ok')}
                <span>Jadwal resmi brosur · ${BRAND.izin}</span>
              </div>
              <h2 class="font-display font-semibold text-3xl sm:text-4xl text-[#0B2E1E] leading-tight">Biaya &amp; jadwal keberangkatan umroh 2026–2027</h2>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <a href="assets/jadwal-2026-2027.jpg" download="Jadwal-Umroh-Yalla-2026-2027.jpg" class="btn-press h-9 px-3.5 rounded-full bg-paper-card hover:bg-white border hairline text-xs font-medium text-paper-ink inline-flex items-center gap-2 ui-transition">
                <span class="material-symbols-outlined text-[16px] text-paper-muted">download</span>
                <span>Unduh brosur asli</span>
              </a>
              <a href="${waLink('Assalamualaikum Admin Yalla, saya ingin menanyakan ketersediaan seat jadwal umroh 2026-2027')}" target="_blank" rel="noopener" class="btn-press h-9 px-3.5 rounded-full bg-brand hover:bg-brand-hover text-white text-xs font-medium inline-flex items-center gap-2 ui-transition">
                ${icon('wa', 'w-3.5 h-3.5')}
                <span>Tanya ketersediaan seat</span>
              </a>
            </div>
          </div>

          <!-- Month / Period Filter Tabs (Rahmah-inspired) -->
          <div class="flex flex-wrap items-center gap-2 mb-4">
            ${[
              { k: 'Semua', lbl: `Semua Jadwal (${allRows.length})` },
              { k: '2026', lbl: 'Keberangkatan 2026' },
              { k: '2027', lbl: 'Keberangkatan 2027' },
              { k: 'Ramadhan', lbl: 'Spesial Ramadhan' }
            ].map((t) => `
              <button type="button" onclick="App.setPriceMonthFilter('${t.k}')" class="h-9 px-4 rounded-full text-xs font-semibold ui-transition ${priceMonthFilter === t.k ? 'bg-[#052017] text-[#F5D378] shadow-xs' : 'bg-white text-paper-sec border hairline hover:border-brand/40'}">
                ${t.lbl}
              </button>
            `).join('')}
          </div>

          <!-- Top Legend Bar (matching reference) -->
          <div class="bg-white/85 rounded-2xl border border-black/[0.06] px-5 py-3 mb-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-paper-sec">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-emerald-600"></span>Confirmed date</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-amber-500"></span>Tersedia, segera pesan</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-rose-600"></span>Full seat, bisa daftar tunggu</span>
              <span class="inline-flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-slate-400"></span>Silver / Platinum · Kelas kamar &amp; hotel</span>
            </div>
            <div class="font-semibold text-paper-ink tabular-nums">${rows.length} keberangkatan 2026–2027</div>
          </div>

          <!-- Individual Departure Card Rows -->
          <div class="space-y-3">
            ${rows.map((p, idx) => {
              const done = p.status === 'berangkat';
              const sisa = Math.max(0, p.kuota_total - p.kuota_terisi);
              const full = !done && sisa === 0;
              const low = !done && !full && sisa <= 10;
              const durasiText = (p.durasi || '9 Hari').toLowerCase() + ' perjalanan';
              const priceQuad = formatJt(p.harga_quad);
              const priceVip = formatJt(p.harga_double || p.harga_triple || (p.harga_quad + 3500000));
              const vipLabel = p.harga_double ? 'PER JEMAAH · DOUBLE' : p.harga_triple ? 'PER JEMAAH · TRIPLE' : 'PER JEMAAH · VIP';

              const statusBadge = done
                ? `<span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wide uppercase bg-slate-200 text-slate-600">SELESAI</span>`
                : full
                  ? `<span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wide uppercase bg-rose-600 text-white shadow-xs">FULL SEAT</span>`
                  : low
                    ? `<span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wide uppercase bg-amber-500 text-white">SISA ${sisa} SEAT</span>`
                    : `<span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wide uppercase bg-emerald-700 text-white">TERSEDIA · ${sisa} SEAT</span>`;

              const actionBtn = done
                ? `<button type="button" onclick="App.openDetailModal('${p.id}')" class="btn-press w-full lg:w-auto h-10 px-5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium inline-flex items-center justify-center gap-1.5 ui-transition whitespace-nowrap">
                    <span class="material-symbols-outlined text-[15px]">history</span>
                    <span>Lihat arsip</span>
                  </button>`
                : full
                  ? `<a href="${waLink('Assalamualaikum Admin Yalla, saya ingin masuk daftar tunggu untuk ' + p.program + ' ' + p.bulan_label)}" target="_blank" rel="noopener" class="btn-press w-full lg:w-auto h-10 px-5 rounded-full bg-white hover:bg-paper-raised border border-black/15 text-paper-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 ui-transition whitespace-nowrap">
                      <span class="material-symbols-outlined text-[15px] text-paper-muted">schedule</span>
                      <span>Daftar tunggu</span>
                    </a>`
                  : `<button type="button" onclick="App.openBookingModal('${p.id}')" class="btn-press w-full lg:w-auto h-10 px-5 rounded-full bg-brand hover:bg-brand-hover text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 ui-transition shadow-xs whitespace-nowrap">
                      <span class="material-symbols-outlined text-[15px]">event_available</span>
                      <span>Pilih paket</span>
                    </button>`;

              return `
              <div class="group bg-white rounded-2xl border border-black/[0.06] shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(9,74,52,0.08)] hover:border-brand/25 px-5 py-4 lg:px-6 lg:py-5 ui-transition ${done ? 'opacity-65' : ''}">
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-center">

                  <!-- Col 1: Tanggal / Periode + Confirmed & Seat Badges -->
                  <div class="lg:col-span-2 flex flex-col gap-1.5">
                    <div class="flex items-baseline gap-1.5">
                      <span class="font-display text-2xl font-bold tracking-tight text-paper-ink leading-none">${p.label_bulan || p.bulan_label}</span>
                      <span class="font-mono text-xs font-semibold uppercase text-paper-sec">${p.sub_bulan || (p.bulan ? p.bulan.slice(0, 4) : '2026')}</span>
                    </div>
                    <div class="text-[11px] text-paper-muted">${durasiText}</div>
                    <div class="flex flex-wrap items-center gap-1.5 pt-1">
                      <span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide uppercase bg-emerald-50 text-emerald-800 border border-emerald-200/70">CONFIRMED DATE</span>
                      ${statusBadge}
                      ${p.unggulan ? `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase bg-slate-100 text-slate-600 border border-slate-200/80">GRUP ${idx + 1}</span>` : ''}
                    </div>
                  </div>

                  <!-- Col 2: Nama Program & Maskapai -->
                  <div class="lg:col-span-2 flex flex-col gap-1.5 cursor-pointer" onclick="App.openDetailModal('${p.id}')">
                    <div class="text-sm font-semibold text-paper-ink group-hover:text-brand ui-transition">${p.program}</div>
                    <div class="inline-flex items-center gap-1.5 text-xs font-medium text-paper-sec">
                      <span class="w-5 h-5 rounded-full bg-brand-tint text-brand inline-flex items-center justify-center shrink-0">
                        <span class="material-symbols-outlined text-[13px]">flight</span>
                      </span>
                      <span>${p.maskapai}</span>
                    </div>
                  </div>

                  <!-- Col 3: Tier Silver / Platinum + Hotel Makkah & Madinah -->
                  <div class="lg:col-span-4 space-y-2.5 border-y lg:border-y-0 border-black/[0.05] py-3 lg:py-0">
                    <!-- Tier 1: Silver / Quad -->
                    <div class="flex items-start sm:items-center gap-3">
                      <span class="w-20 shrink-0 text-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-bold tracking-wider uppercase border border-slate-200/70">SILVER</span>
                      <div class="text-xs leading-snug text-paper-ink">
                        <span class="font-medium">${p.hotel_makkah}</span> <span class="text-paper-muted">Makkah</span>
                        <span class="text-paper-muted mx-1">·</span>
                        <span class="font-medium">${p.hotel_madinah}</span> <span class="text-paper-muted">Madinah</span>
                      </div>
                    </div>
                    <!-- Tier 2: Platinum / Double-VIP -->
                    <div class="flex items-start sm:items-center gap-3">
                      <span class="w-20 shrink-0 text-center px-2.5 py-1 rounded-lg bg-brand text-white text-[10px] font-bold tracking-wider uppercase shadow-[0_3px_10px_rgba(9,74,52,0.28)]">PLATINUM</span>
                      <div class="text-xs leading-snug text-paper-ink">
                        <span class="font-medium">Hotel Bintang 5</span> <span class="text-paper-muted">Makkah</span>
                        <span class="text-paper-muted mx-1">·</span>
                        <span class="font-medium">Dekat Pelataran</span> <span class="text-paper-muted">Madinah</span>
                      </div>
                    </div>
                  </div>

                  <!-- Col 4: Harga Right-Aligned -->
                  <div class="lg:col-span-2 flex flex-row lg:flex-col justify-between lg:items-end gap-2 lg:text-right">
                    <div>
                      <div class="font-sans text-base sm:text-lg font-bold text-paper-ink tabular-nums leading-tight">${priceQuad}</div>
                      <div class="text-[10px] font-medium tracking-wider uppercase text-paper-muted">PER JEMAAH · QUAD</div>
                    </div>
                    <div>
                      <div class="font-sans text-base sm:text-lg font-bold text-brand tabular-nums leading-tight">${priceVip}</div>
                      <div class="text-[10px] font-medium tracking-wider uppercase text-paper-muted">${vipLabel}</div>
                    </div>
                  </div>

                  <!-- Col 5: Action Button -->
                  <div class="lg:col-span-2 flex items-center justify-end gap-2">
                    ${actionBtn}
                  </div>

                </div>
              </div>`;
            }).join('')}
          </div>

          <p class="text-xs text-[#4A5D54] mt-4 leading-relaxed">
            Biaya per jemaah sekamar berempat (Quad) sesuai brosur resmi dan sewaktu-waktu dapat menyesuaikan kebijakan maskapai atau hotel. Klik nama program untuk rincian itinerary atau langsung klik <strong class="text-[#0B2E1E]">Pilih paket</strong>.
          </p>
        </div>
      </section>
    `;
  }

  // ---- Galeri & Dokumentasi (Rahmah-inspired Dark Expanding Strip Accordion) ----
  let activeAccIdx = 0;
  function selectAccStrip(idx) {
    activeAccIdx = idx;
    const strips = document.querySelectorAll('#acc-gallery-wrap .acc-strip');
    strips.forEach((el, i) => el.classList.toggle('is-open', i === idx));
  }

  function renderGallery() {
    const cats = ['Semua', ...new Set(state.gallery.map((g) => g.kategori))];
    const items = galleryItems();
    const accItems = items.slice(0, 10);
    const safeIdx = Math.min(activeAccIdx, Math.max(0, accItems.length - 1));
    const S_ = BRAND.sosmed;

    return `
      <section id="galeri" class="bg-[#052017] text-white border-y border-white/10 py-20">
        <div class="max-w-[1380px] mx-auto px-5 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-8 space-y-2.5">
            <div class="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#F5D378]">
              <span class="material-symbols-outlined text-[15px]">photo_camera</span>
              <span>Dokumentasi Perjalanan</span>
            </div>
            <h2 class="font-display font-bold text-3xl sm:text-4xl text-white">Dokumentasi Perjalanan Jemaah</h2>
            <p class="text-xs sm:text-sm text-white/70">Klik strip lokasi atau foto di bawah untuk membuka dokumentasi Tanah Suci &amp; rombongan jemaah Yalla Tour &amp; Travel.</p>
          </div>

          <!-- Filter Pills -->
          <div class="flex flex-wrap items-center justify-center gap-2 mb-8">
            ${cats.map((c) => `
              <button onclick="App.setGalleryFilter('${c}')" class="h-8 px-4 rounded-full text-xs font-semibold ui-transition ${galleryFilter === c ? 'bg-[#D9AA34] text-[#052319] shadow-sm' : 'bg-white/10 text-white/80 hover:bg-white/20'}">${c}</button>
            `).join('')}
          </div>

          <!-- Expanding Horizontal Strip Accordion (Matching rahmahtravel.id 00:22) -->
          <div id="acc-gallery-wrap" class="acc-gallery">
            ${accItems.map((g, i) => `
              <div onclick="App.selectAccStrip(${i})" class="acc-strip ${i === safeIdx ? 'is-open' : ''}">
                <img src="${g.img}" alt="${g.caption}" loading="lazy" />
                <div class="acc-strip__vert">${g.kategori} · ${g.caption.slice(0, 26)}</div>
                <div class="acc-strip__cap">
                  <div class="flex items-end justify-between gap-3">
                    <div>
                      <span class="inline-block px-2 py-0.5 rounded-full bg-[#D9AA34] text-[#052319] text-[10px] font-bold uppercase tracking-wider mb-1.5">${g.kategori}</span>
                      <div class="font-display font-bold text-lg sm:text-xl text-white leading-snug">${g.caption}</div>
                    </div>
                    <button type="button" onclick="event.stopPropagation(); App.openLightbox(${i})" class="pointer-events-auto w-9 h-9 rounded-full bg-white/15 hover:bg-[#D9AA34] hover:text-[#052319] text-white backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0 ui-transition" aria-label="Perbesar foto">
                      <span class="material-symbols-outlined text-[18px]">zoom_in</span>
                    </button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Quiet Social Documentary Strip -->
          <div class="mt-10 rounded-2xl bg-white/[0.05] border border-white/10 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div class="space-y-1">
              <div class="text-sm font-medium text-white">Arsip video keberangkatan kloter di <span class="font-mono text-[#F5D378]">${S_.handle}</span></div>
              <p class="text-xs text-white/65">Rekaman manasik, pelepasan jemaah Cilegon, dan suasana ibadah harian diperbarui melalui kanal resmi berikut.</p>
            </div>
            <div class="flex flex-wrap gap-2 shrink-0">
              ${[
                { k: 'ig', name: 'Instagram', url: S_.instagram },
                { k: 'tiktok', name: 'TikTok', url: S_.tiktok },
                { k: 'fb', name: 'Facebook', url: S_.facebook }
              ].map((s) => `
                <a href="${s.url}" target="_blank" rel="noopener" class="btn-press h-9 px-3.5 rounded-full bg-white/10 hover:bg-[#D9AA34] hover:text-[#052319] border border-white/15 text-xs font-medium text-white inline-flex items-center gap-2 ui-transition">
                  <span class="text-paper-muted">${icon(s.k, 'w-4 h-4')}</span>
                  <span>${s.name}</span>
                </a>`).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function openLightbox(i) {
    lightboxIndex = i;
    const items = galleryItems();
    const g = items[i];
    if (!g) return;
    openModal(`
      <div class="relative w-full max-w-4xl">
        <div class="flex items-center justify-between mb-3 text-white">
          <div class="text-sm font-medium">${g.caption}</div>
          <div class="flex items-center gap-3">
            <span class="font-mono text-xs text-white/70 tabular-nums">${i + 1} / ${items.length}</span>
            <button onclick="App.closeModal()" class="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center ui-transition" aria-label="Tutup">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>
        <div class="relative rounded-xl overflow-hidden bg-[#12110F] border border-white/10">
          <img src="${g.img}" alt="${g.caption}" class="w-full max-h-[76vh] object-contain mx-auto" />
          <button onclick="App.lightboxNav(-1)" class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-black/60 hover:bg-black/80 text-white flex items-center justify-center ui-transition" aria-label="Foto sebelumnya"><span class="material-symbols-outlined">chevron_left</span></button>
          <button onclick="App.lightboxNav(1)" class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-black/60 hover:bg-black/80 text-white flex items-center justify-center ui-transition" aria-label="Foto berikutnya"><span class="material-symbols-outlined">chevron_right</span></button>
        </div>
      </div>
    `);
  }

  function lightboxNav(d) {
    const n = galleryItems().length;
    openLightbox((lightboxIndex + d + n) % n);
  }

  document.addEventListener('keydown', (e) => {
    const m = $('modal-root');
    if (!m || m.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeModal();
    if (m.innerHTML.includes('App.lightboxNav')) {
      if (e.key === 'ArrowRight') lightboxNav(1);
      if (e.key === 'ArrowLeft') lightboxNav(-1);
    }
  });

  // ---- Kontak & Kantor Cilegon ----
  function renderContact() {
    return `
      <section id="kontak" class="max-w-[1440px] mx-auto px-6 lg:px-8 pb-8">
        <div class="rounded-2xl bg-paper-card border hairline overflow-hidden grid lg:grid-cols-12">
          <div class="lg:col-span-6 p-8 lg:p-10 flex flex-col justify-between gap-8">
            <div class="space-y-6">
              <div>
                <div class="text-xs text-paper-muted mb-2">Kantor pelayanan</div>
                <h2 class="font-display font-normal text-3xl text-paper-ink">Kunjungi kantor Yalla Tour di Cilegon</h2>
                <p class="text-sm text-paper-sec mt-2 leading-relaxed">Konsultasi pemilihan jadwal, penyerahan dokumen paspor fisik, dan pengambilan perlengkapan koper dilayani langsung di kantor kami.</p>
              </div>

              <div class="space-y-4 pt-2 border-t hairline text-sm">
                <div class="grid sm:grid-cols-3 gap-1">
                  <div class="text-xs text-paper-muted">Alamat lengkap</div>
                  <div class="sm:col-span-2 text-paper-ink">${BRAND.alamat}</div>
                </div>
                <div class="grid sm:grid-cols-3 gap-1">
                  <div class="text-xs text-paper-muted">Hotline &amp; WhatsApp</div>
                  <div class="sm:col-span-2 font-mono text-paper-ink tabular-nums">${BRAND.hotline} <span class="font-sans text-xs text-paper-muted">(Admin)</span></div>
                </div>
                <div class="grid sm:grid-cols-3 gap-1">
                  <div class="text-xs text-paper-muted">Izin operasional</div>
                  <div class="sm:col-span-2 font-mono text-xs text-paper-ink">${BRAND.izin}</div>
                </div>
              </div>
            </div>

            <div class="flex flex-wrap gap-3">
              <a href="${waLink('Assalamualaikum Admin Yalla Tour & Travel, saya ingin berkonsultasi mengenai pendaftaran umroh')}" target="_blank" rel="noopener" class="btn-press h-10 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium inline-flex items-center gap-2 ui-transition">
                ${icon('wa', 'w-4 h-4')}
                <span>Hubungi via WhatsApp</span>
              </a>
              <a href="${BRAND.maps}" target="_blank" rel="noopener" class="btn-press h-10 px-4 rounded-lg border hairline hover:bg-paper-raised text-paper-ink text-sm font-medium inline-flex items-center gap-2 ui-transition">
                <span class="material-symbols-outlined text-[16px] text-paper-muted">directions</span>
                <span>Buka petunjuk arah</span>
              </a>
            </div>
          </div>

          <div class="lg:col-span-6 min-h-[320px] bg-paper-raised border-t lg:border-t-0 lg:border-l hairline">
            <iframe title="Peta Kantor Yalla Tour & Travel Cilegon" class="w-full h-full min-h-[320px] border-0" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
              src="https://maps.google.com/maps?cid=7125118595003536711&z=17&ie=UTF8&iwloc=B&output=embed"></iframe>
          </div>
        </div>
      </section>
    `;
  }

  function renderPackageCard(pkg) {
    const sisa = Math.max(0, pkg.kuota_total - pkg.kuota_terisi);
    const done = pkg.status === 'berangkat';
    const closed = done || sisa === 0;
    const dotTone = done ? 'muted' : sisa === 0 ? 'err' : sisa <= 10 ? 'warn' : 'ok';
    const badgeText = done ? 'Selesai berangkat' : sisa === 0 ? 'Kuota penuh' : `${sisa} seat tersedia`;

    return `
      <article class="bg-paper-card rounded-xl overflow-hidden border hairline shadow-subtle flex flex-col">
        <div class="relative h-48 overflow-hidden bg-paper-raised">
          <img src="${pkg.gambar}" alt="${pkg.judul}" loading="lazy" class="w-full h-full object-cover ${closed ? 'grayscale opacity-75' : ''}" />
          <div class="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-paper-card/95 border hairline text-xs font-medium text-paper-ink inline-flex items-center gap-1.5">
            ${statusDot(dotTone)}
            <span>${badgeText}</span>
          </div>
        </div>

        <div class="p-5 flex-1 flex flex-col justify-between gap-5">
          <div class="space-y-3">
            <div>
              <div class="font-mono text-xs text-paper-muted">${pkg.bulan_label} · ${pkg.durasi}</div>
              <h3 class="font-medium text-lg text-paper-ink mt-1">${pkg.program}</h3>
            </div>

            <div class="space-y-1.5 pt-3 border-t hairline text-xs text-paper-sec">
              <div class="flex justify-between gap-2"><span class="text-paper-muted">Maskapai</span><span class="font-medium text-paper-ink">${pkg.maskapai}</span></div>
              <div class="flex justify-between gap-2"><span class="text-paper-muted">Hotel Makkah</span><span class="font-medium text-paper-ink text-right">${pkg.hotel_makkah}</span></div>
              <div class="flex justify-between gap-2"><span class="text-paper-muted">Hotel Madinah</span><span class="font-medium text-paper-ink text-right">${pkg.hotel_madinah}</span></div>
            </div>
          </div>

          <div class="pt-4 border-t hairline flex items-end justify-between gap-3">
            <div>
              <div class="text-xs text-paper-muted">Biaya Quad / pax</div>
              <div class="font-mono text-lg font-medium text-paper-ink tabular-nums mt-0.5">${S.formatRp(pkg.harga_quad)}</div>
            </div>
            <button onclick="App.openDetailModal('${pkg.id}')" class="h-9 px-3.5 rounded-lg text-xs font-medium ui-transition ${closed ? 'bg-paper-raised text-paper-sec' : 'bg-brand hover:bg-brand-hover text-white'}">
              ${closed ? 'Rincian' : 'Pilih paket'}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  // =========================================================================
  // 2. KATALOG / PAKET UMROH PAGE (Video Frame 00:02: Emerald Banner + 3-Col Filter)
  // =========================================================================
  let catalogViewMode = 'kartu'; // kartu | daftar
  let catalogSort = 'termurah';
  let faqCategory = 'Administrasi';
  let artikelSearch = '';

  function renderCatalog() {
    const programs = [...new Set(state.packages.map((p) => p.program || p.kategori))];
    const months = [...new Map(state.packages.filter((p) => p.status !== 'arsip').map((p) => [p.bulan, p.bulan_label.replace(/ \((Awal|Akhir)\)/, '')])).entries()];

    let filtered = state.packages.filter((p) => {
      if (p.status === 'arsip') return false;
      if (catalogFilter.category !== 'Semua' && p.program !== catalogFilter.category && p.kategori !== catalogFilter.category) return false;
      if (catalogFilter.month !== 'Semua' && p.bulan !== catalogFilter.month) return false;
      if (catalogFilter.price !== 'Semua' && p.maskapai !== catalogFilter.price) return false;
      if (catalogFilter.query) {
        const q = catalogFilter.query.toLowerCase();
        const hay = `${p.judul} ${p.hotel_makkah} ${p.hotel_madinah} ${p.maskapai} ${p.bulan_label}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (catalogSort === 'termurah') filtered.sort((a, b) => (a.status === 'berangkat' ? 1 : 0) - (b.status === 'berangkat' ? 1 : 0) || a.harga_quad - b.harga_quad);
    else if (catalogSort === 'termahal') filtered.sort((a, b) => (a.status === 'berangkat' ? 1 : 0) - (b.status === 'berangkat' ? 1 : 0) || b.harga_quad - a.harga_quad);
    else filtered.sort((a, b) => (a.status === 'berangkat' ? 1 : 0) - (b.status === 'berangkat' ? 1 : 0));

    return `
      <!-- Exact Rahmah-Style Paket Umroh Header + Multi-Filter Card (Screenshot 2) -->
      <section class="bg-[#F5F7F4] pt-24 pb-16">
        <div class="max-w-[1160px] mx-auto px-5 sm:px-6 lg:px-8 space-y-8">
          <div class="space-y-2">
            <div class="text-[11px] font-mono uppercase tracking-widest text-[#094A34] font-semibold">✦ Katalog Resmi · ${BRAND.izin}</div>
            <h1 class="font-display font-extrabold text-3xl sm:text-4xl text-paper-ink">Harga &amp; Paket Umroh 2026–2027</h1>
            <p class="text-sm text-paper-sec max-w-2xl">Pilih kloter keberangkatan resmi Yalla Tour &amp; Travel dari Cilegon &amp; Banten dengan filter maskapai, program, dan bulan keberangkatan.</p>
          </div>

          <!-- White Multi-Filter Search Card (Exact Screenshot 2) -->
          <div class="bg-white rounded-2xl border border-black/[0.07] shadow-[0_6px_26px_rgba(0,0,0,0.04)] p-5 sm:p-6 space-y-4">
            <div>
              <label class="block text-[11px] font-bold uppercase tracking-wider text-paper-ink mb-1.5">Cari Paket</label>
              <div class="relative">
                <span class="material-symbols-outlined text-[18px] text-paper-muted absolute left-3.5 top-1/2 -translate-y-1/2">search</span>
                <input
                  type="text"
                  value="${catalogFilter.query}"
                  oninput="App.setFilter('query', this.value)"
                  placeholder="Cari paket: judul, maskapai, hotel, atau bulan... (mis. Ramadhan, Saudia, Februari)"
                  class="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F5F7F4] border border-black/10 text-sm text-paper-ink focus:outline-none focus:border-[#B8861B]"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label class="block text-[10px] font-bold uppercase tracking-wider text-paper-muted mb-1">Maskapai</label>
                <select onchange="App.setFilter('price', this.value)" class="w-full h-10 px-3 rounded-xl bg-white border border-black/10 text-xs font-medium text-paper-ink focus:outline-none focus:border-[#B8861B] cursor-pointer">
                  <option value="Semua" ${catalogFilter.price === 'Semua' ? 'selected' : ''}>Semua maskapai</option>
                  <option value="Saudia" ${catalogFilter.price === 'Saudia' ? 'selected' : ''}>Saudia Airlines</option>
                  <option value="Oman Air" ${catalogFilter.price === 'Oman Air' ? 'selected' : ''}>Oman Air</option>
                </select>
              </div>
              <div>
                <label class="block text-[10px] font-bold uppercase tracking-wider text-paper-muted mb-1">Program</label>
                <select onchange="App.setFilter('category', this.value)" class="w-full h-10 px-3 rounded-xl bg-white border border-black/10 text-xs font-medium text-paper-ink focus:outline-none focus:border-[#B8861B] cursor-pointer">
                  <option value="Semua" ${catalogFilter.category === 'Semua' ? 'selected' : ''}>Semua program</option>
                  ${programs.map((pr) => `<option value="${pr}" ${catalogFilter.category === pr ? 'selected' : ''}>${pr}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-[10px] font-bold uppercase tracking-wider text-paper-muted mb-1">Bulan Keberangkatan</label>
                <select onchange="App.setFilter('month', this.value)" class="w-full h-10 px-3 rounded-xl bg-white border border-black/10 text-xs font-medium text-paper-ink focus:outline-none focus:border-[#B8861B] cursor-pointer">
                  <option value="Semua" ${catalogFilter.month === 'Semua' ? 'selected' : ''}>Semua bulan</option>
                  ${months.map(([v, l]) => `<option value="${v}" ${catalogFilter.month === v ? 'selected' : ''}>${l}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-[10px] font-bold uppercase tracking-wider text-paper-muted mb-1">Urutkan</label>
                <select onchange="App.setCatalogSort(this.value)" class="w-full h-10 px-3 rounded-xl bg-white border border-black/10 text-xs font-medium text-paper-ink focus:outline-none focus:border-[#B8861B] cursor-pointer">
                  <option value="termurah" ${catalogSort === 'termurah' ? 'selected' : ''}>Termurah</option>
                  <option value="termahal" ${catalogSort === 'termahal' ? 'selected' : ''}>Termahal</option>
                  <option value="default" ${catalogSort === 'default' ? 'selected' : ''}>Jadwal terdekat</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Count + View Switcher (Daftar / Kartu) -->
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="text-xs text-paper-sec"><strong class="text-paper-ink">${filtered.length} paket tersedia</strong> · Jadwal resmi 2026–2027</div>
            <div class="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-black/10 shadow-xs">
              <button type="button" onclick="App.setCatalogViewMode('daftar')" class="h-8 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ui-transition ${catalogViewMode === 'daftar' ? 'bg-[#052017] text-[#F5D378]' : 'text-paper-sec hover:text-paper-ink'}">
                <span class="material-symbols-outlined text-[15px]">view_list</span><span>Daftar</span>
              </button>
              <button type="button" onclick="App.setCatalogViewMode('kartu')" class="h-8 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ui-transition ${catalogViewMode === 'kartu' ? 'bg-[#052017] text-[#F5D378]' : 'text-paper-sec hover:text-paper-ink'}">
                <span class="material-symbols-outlined text-[15px]">grid_view</span><span>Kartu</span>
              </button>
            </div>
          </div>

          ${filtered.length === 0 ? `
            <div class="bg-white rounded-2xl p-12 text-center border hairline space-y-3">
              <p class="text-sm font-medium text-paper-ink">Tidak ada kloter yang sesuai dengan filter di atas</p>
              <button onclick="App.resetFilter()" class="h-9 px-4 rounded-full bg-[#D9AA34] text-[#052017] text-xs font-bold">Reset Filter</button>
            </div>
          ` : catalogViewMode === 'daftar' ? `
            <div class="space-y-3">
              ${filtered.map((pkg) => `
                <div class="bg-white rounded-2xl border border-black/[0.06] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs hover:border-[#E5B03B]/50 ui-transition">
                  <div class="flex items-center gap-4">
                    <img src="${pkg.gambar}" alt="${pkg.judul}" class="w-16 h-16 rounded-xl object-cover shrink-0" />
                    <div>
                      <div class="text-[11px] font-mono text-[#094A34] font-semibold">${pkg.bulan_label} · ${pkg.durasi} · ${pkg.maskapai}</div>
                      <div class="font-display font-bold text-base text-paper-ink">${pkg.judul}</div>
                      <div class="text-xs text-paper-muted">${pkg.hotel_makkah} · ${pkg.hotel_madinah}</div>
                    </div>
                  </div>
                  <div class="flex items-center justify-between sm:justify-end gap-4">
                    <div class="text-right">
                      <div class="text-[10px] text-paper-muted uppercase">Biaya Quad</div>
                      <div class="font-mono font-bold text-base text-paper-ink tabular-nums">${S.formatRp(pkg.harga_quad)}</div>
                    </div>
                    <button onclick="App.openBookingModal('${pkg.id}')" class="h-9 px-4 rounded-full bg-[#D9AA34] hover:bg-[#E5BA4A] text-[#052017] text-xs font-bold ui-transition">Pilih Paket</button>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              ${filtered.map((pkg) => renderPackageCard(pkg)).join('')}
            </div>
          `}
        </div>
      </section>
    `;
  }

  // =========================================================================
  // 2B. SOSIAL MEDIA PAGE (Video Frame 00:04: 2 Phone Mockups + Gallery)
  // =========================================================================
  function renderSosialPage() {
    const S_ = BRAND.sosmed;
    return `
      <section class="bg-[#F5F7F4] border-b hairline pt-28 pb-14">
        <div class="max-w-[1440px] mx-auto px-6 lg:px-8">
          <div class="text-xs text-paper-muted mb-10">
            <button onclick="App.navigate('home')" class="hover:text-brand">Beranda</button> / <span class="text-paper-ink font-medium">Sosial Media</span>
          </div>

          <div class="grid lg:grid-cols-12 items-center gap-12">
            <!-- 2 Phone Mockups showing @yalla.tourtravel IG & TikTok (Fluid Auto-Scale) -->
            <div class="lg:col-span-6 flex items-center justify-center gap-3 sm:gap-6 py-4 overflow-hidden">
              <!-- Phone 1: TikTok -->
              <div class="w-[min(43vw,216px)] rounded-[24px] sm:rounded-[28px] bg-[#13241B] p-2 sm:p-2.5 shadow-float border-4 border-[#1F352A] -rotate-2 sm:-rotate-3 shrink-0">
                <div class="rounded-[20px] overflow-hidden bg-white">
                  <div class="p-3 border-b hairline text-center">
                    <div class="w-10 h-10 mx-auto rounded-full bg-brand-tint p-1.5"><img src="assets/logo-yalla-transparent.png" alt="" class="w-full h-full object-contain" /></div>
                    <div class="text-xs font-medium text-paper-ink mt-1.5">TikTok Resmi</div>
                    <div class="font-mono text-xs text-brand">${S_.handle}</div>
                  </div>
                  <div class="grid grid-cols-2 gap-1 p-1.5">
                    <img src="assets/galeri/makkah-kiswah-kabah.jpg" alt="" class="h-24 w-full object-cover rounded-md" />
                    <img src="assets/galeri/madinah-masjid-nabawi.jpg" alt="" class="h-24 w-full object-cover rounded-md" />
                    <img src="assets/galeri/makkah-thawaf.jpg" alt="" class="h-24 w-full object-cover rounded-md" />
                    <img src="assets/galeri/madinah-payung-nabawi.jpg" alt="" class="h-24 w-full object-cover rounded-md" />
                  </div>
                </div>
              </div>

              <!-- Phone 2: Instagram -->
              <div class="w-[min(43vw,216px)] rounded-[24px] sm:rounded-[28px] bg-[#13241B] p-2 sm:p-2.5 shadow-float border-4 border-[#1F352A] rotate-2 translate-y-3 sm:translate-y-4 shrink-0">
                <div class="rounded-[20px] overflow-hidden bg-white">
                  <div class="p-3 border-b hairline flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-full bg-brand-tint p-1 shrink-0"><img src="assets/logo-yalla-transparent.png" alt="" class="w-full h-full object-contain" /></div>
                    <div class="min-w-0">
                      <div class="font-mono text-xs font-medium text-paper-ink truncate">${S_.handle}</div>
                      <div class="text-xs text-paper-muted">Umrohnya Orang Banten</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-3 gap-1 p-1.5">
                    ${state.gallery.slice(0, 6).map((g) => `<img src="${g.img}" alt="" class="h-16 w-full object-cover rounded-sm" />`).join('')}
                  </div>
                  <div class="p-2.5 text-center border-t hairline">
                    <span class="text-xs font-medium text-brand">Instagram Official</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Copy & Links -->
            <div class="lg:col-span-6 space-y-5">
              <div class="font-mono text-xs text-brand">${S_.handle}</div>
              <h1 class="font-display font-bold text-3xl sm:text-4xl text-paper-ink leading-tight">
                Terhubung Lebih Dekat Bersama Yalla Tour &amp; Travel
              </h1>
              <p class="text-base text-paper-sec leading-relaxed max-w-lg">
                Ikuti dokumentasi keberangkatan kloter, suasana manasik di Cilegon, momen ibadah di Makkah &amp; Madinah, serta info jadwal terbaru langsung dari media sosial resmi kami.
              </p>
              <div class="flex flex-wrap gap-3 pt-1">
                <a href="${S_.instagram}" target="_blank" rel="noopener" class="btn-press h-10 px-5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium inline-flex items-center gap-2 ui-transition">
                  ${icon('ig', 'w-4 h-4')}<span>Buka Instagram</span>
                </a>
                <a href="${S_.tiktok}" target="_blank" rel="noopener" class="btn-press h-10 px-5 rounded-lg border hairline bg-paper-card hover:bg-paper-raised text-paper-ink text-sm font-medium inline-flex items-center gap-2 ui-transition">
                  ${icon('tiktok', 'w-4 h-4')}<span>Buka TikTok</span>
                </a>
                <a href="${S_.facebook}" target="_blank" rel="noopener" class="btn-press h-10 px-5 rounded-lg border hairline bg-paper-card hover:bg-paper-raised text-paper-ink text-sm font-medium inline-flex items-center gap-2 ui-transition">
                  ${icon('fb', 'w-4 h-4')}<span>Facebook</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      ${renderGallery()}
    `;
  }

  // =========================================================================
  // 2C. ARTIKEL PAGE (Video Frame 00:06: Search + Featured Card + Grid)
  // =========================================================================
  function renderArtikelPage() {
    const list = (state.articles || []).filter((a) => !artikelSearch || `${a.judul} ${a.ringkasan}`.toLowerCase().includes(artikelSearch.toLowerCase()));
    return `
      <!-- Exact Rahmah-Style Curved Golden-Amber Wave Header (Screenshot 6) -->
      <section class="relative bg-gradient-to-b from-[#094A34] to-[#052017] text-white pt-28 pb-24 text-center overflow-hidden">
        <div class="max-w-3xl mx-auto px-6 space-y-4 relative z-10">
          <span class="inline-block px-4 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold text-white">Artikel Yalla Tour &amp; Travel</span>
          <h1 class="font-display font-extrabold text-4xl sm:text-5xl text-white tracking-tight">Artikel Yalla Tour &amp; Travel</h1>
          <p class="text-sm sm:text-base text-white/90 max-w-xl mx-auto leading-relaxed">
            Kami rangkum artikel pilihan seputar persiapan jamaah, administrasi &amp; dokumen, kesehatan, dan panduan ibadah umroh dalam satu halaman yang rapi.
          </p>
        </div>
        <!-- Convex White Arch Curve -->
        <svg class="absolute bottom-0 inset-x-0 w-full h-12 sm:h-16 text-white" viewBox="0 0 1440 70" preserveAspectRatio="none"><path d="M0,70 Q720,0 1440,70 L1440,70 L0,70 Z" fill="#FFFFFF"/></svg>
      </section>

      <section class="bg-white py-12">
        <div class="max-w-[1160px] mx-auto px-5 sm:px-6 lg:px-8 space-y-8">
          <!-- Search & Sort Bar (Exact Screenshot 6) -->
          <div class="rounded-2xl bg-white border border-black/[0.08] shadow-[0_6px_24px_rgba(0,0,0,0.04)] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div class="md:col-span-7">
              <label class="block text-[10px] font-bold uppercase tracking-wider text-paper-muted mb-1">Cari Artikel</label>
              <input value="${artikelSearch}" oninput="App.setArtikelSearch(this.value)" placeholder="Judul, kategori, atau topik (mis. paspor, ramadhan, doa)" class="w-full h-10 px-3.5 rounded-xl bg-[#F5F7F4] border border-black/10 text-xs text-paper-ink focus:outline-none focus:border-[#B8861B]" />
            </div>
            <div class="md:col-span-3">
              <label class="block text-[10px] font-bold uppercase tracking-wider text-paper-muted mb-1">Urutkan</label>
              <select class="w-full h-10 px-3 rounded-xl bg-white border border-black/10 text-xs font-medium text-paper-ink">
                <option>Terbaru</option>
                <option>Terpopuler</option>
              </select>
            </div>
            <div class="md:col-span-2">
              <button type="button" onclick="App.render()" class="w-full h-10 rounded-full bg-[#094A34] hover:bg-[#0D6144] text-white text-xs font-bold ui-transition">Terapkan</button>
            </div>
          </div>

          <div class="text-xs text-paper-muted">Menampilkan <strong class="text-paper-ink">1–${list.length}</strong> dari <strong class="text-paper-ink">${list.length}</strong> artikel.</div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            ${list.map((art) => `
              <a href="${routeHref('artikel-detail', art.slug || art.id)}" onclick="return App.openArticle(event, '${art.id}')" class="group cursor-pointer rounded-2xl bg-white border border-black/[0.07] overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col">
                <div class="relative h-48 bg-[#093828] overflow-hidden">
                  <img src="${art.gambar}" alt="${art.judul}" loading="lazy" class="w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500" />
                  <div class="absolute inset-0 bg-gradient-to-t from-[#052017]/95 via-[#052017]/40 to-transparent"></div>
                  <div class="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span class="px-2.5 py-0.5 rounded-full bg-black/55 border border-white/15 text-white text-[10px] font-semibold">Umroh &amp; Ibadah</span>
                    <span class="w-7 h-7 rounded-lg bg-white p-1 flex items-center justify-center"><img src="assets/logo-yalla-transparent.png" alt="" class="w-full h-full object-contain" /></span>
                  </div>
                  <div class="absolute bottom-3.5 left-4 right-4 space-y-1">
                    <span class="inline-block px-2 py-0.5 rounded bg-[#E5B03B] text-[#052017] text-[9px] font-extrabold uppercase">Panduan Umroh</span>
                    <h2 class="font-display font-bold text-base text-white leading-snug">${art.judul}</h2>
                  </div>
                </div>
                <div class="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div class="space-y-1.5">
                    <div class="font-mono text-[11px] text-paper-muted">${art.tanggal}</div>
                    <p class="text-xs text-paper-sec leading-relaxed">${art.ringkasan}</p>
                  </div>
                  <div class="text-xs font-bold text-[#094A34] inline-flex items-center gap-1">
                    <span>Baca Panduan</span>
                    <span class="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </div>
                </div>
              </a>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // 2D. TENTANG KAMI PAGE (Exact Rahmah Screenshot 8: 2-Col Editorial + Gold-Bracket Framed Photo)
  // =========================================================================
  function renderTentangPage() {
    return `
      <section class="bg-[#F5F7F4] pt-28 pb-20">
        <div class="max-w-[1160px] mx-auto px-5 sm:px-6 lg:px-8 space-y-16">
          <div class="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <!-- Left Copy -->
            <div class="lg:col-span-6 space-y-5">
              <div class="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#094A34] font-semibold">
                <span class="material-symbols-outlined text-[14px]">verified</span>
                <span>Tentang Kami</span>
              </div>
              <h1 class="font-display font-extrabold text-4xl sm:text-5xl text-paper-ink leading-[1.08] tracking-tight">
                Kenali Lebih Dekat<br />
                <span class="text-[#094A34]">Tentang Kami</span>
              </h1>
              <div class="space-y-3.5 text-sm text-paper-sec leading-relaxed">
                <p>Yalla Tour &amp; Travel adalah travel umroh resmi berizin PPIU di Kota Cilegon, Banten yang hadir dengan biaya transparan, pelayanan amanah, dan bimbingan ibadah yang memudahkan keluarga dari pendaftaran hingga kembali ke tanah air.</p>
                <p>Kami beroperasi resmi di bawah izin <strong class="text-paper-ink">${BRAND.izin}</strong> dengan kantor pelayanan langsung di <strong class="text-paper-ink">${BRAND.alamat}</strong>.</p>
                <p>Umroh sendiri, bersama pasangan, umroh bareng keluarga besar, hingga rombongan khusus lansia: Yalla Tour &amp; Travel hadir sebagai solusi perjalanan ibadah umroh untuk seluruh masyarakat Banten.</p>
              </div>
              <div class="flex flex-wrap items-center gap-3 pt-2">
                <a href="${waLink('Assalamualaikum Admin Yalla Tour & Travel, saya ingin konsultasi tentang jadwal umroh')}" target="_blank" rel="noopener" class="btn-press h-11 px-6 rounded-full bg-gradient-to-r from-[#E5B03B] to-[#C9911A] hover:opacity-95 text-[#052017] text-xs font-extrabold inline-flex items-center gap-2 shadow-sm ui-transition">
                  <span>Konsultasi Sekarang</span>
                </a>
                <button type="button" onclick="App.goSection('galeri')" class="btn-press h-11 px-6 rounded-full bg-white hover:bg-paper-raised border border-black/10 text-paper-ink text-xs font-bold ui-transition">
                  Lihat Perjalanan Kami
                </button>
              </div>
            </div>

            <!-- Right Framed Photo Card with Gold Corner Brackets (Exact Screenshot 8) -->
            <div class="lg:col-span-6">
              <div class="relative p-3">
                <!-- Decorative Gold Corner Brackets -->
                <span class="pointer-events-none absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2 border-[#E5B03B] rounded-tl-xl"></span>
                <span class="pointer-events-none absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-[#E5B03B] rounded-tr-xl"></span>
                <span class="pointer-events-none absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 border-[#E5B03B] rounded-bl-xl"></span>
                <span class="pointer-events-none absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2 border-[#E5B03B] rounded-br-xl"></span>

                <div class="relative rounded-3xl overflow-hidden bg-[#052017] border border-black/10 shadow-[0_20px_50px_rgba(0,0,0,0.14)] h-[430px]">
                  <img src="assets/galeri/yalla-rombongan-keluarga-tanah-suci.jpg" alt="Rombongan Jemaah Yalla Tour & Travel" class="w-full h-full object-cover" />
                  <div class="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/15"></div>

                  <!-- Top-Right Stat Pill -->
                  <div class="absolute top-4 right-4 rounded-2xl bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg text-left">
                    <div class="font-display font-extrabold text-2xl text-[#094A34] leading-none">9+ Kloter</div>
                    <div class="text-[11px] text-paper-sec mt-1 leading-tight">Jadwal resmi<br />2026–2027</div>
                  </div>

                  <!-- Bottom White Story Overlay Card -->
                  <div class="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/95 backdrop-blur-md p-5 shadow-lg space-y-1.5">
                    <div class="text-[10px] font-mono font-bold uppercase tracking-widest text-[#094A34]">— YALLA TOUR &amp; TRAVEL</div>
                    <div class="font-display font-bold text-lg text-paper-ink leading-snug">Sebuah Perjalanan, di Balik Setiap Perjalanan Jamaah</div>
                    <p class="text-xs text-paper-sec">Travel umroh Banten yang bertumbuh dari amanah, pengalaman, dan komitmen melayani tamu Allah dengan lebih rapi.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          ${renderContact()}
        </div>
      </section>
    `;
  }

  // =========================================================================
  // 2E. FAQ PAGE (Exact Rahmah Screenshot 1: Curved Golden Wave + Category Tabs + 2-Col Plus Cards)
  // =========================================================================
  function renderFaqPage() {
    const allFaqs = {
      Administrasi: [
        { q: 'Apakah Yalla Tour & Travel berizin resmi Kemenag RI?', a: `Ya, kami beroperasi dengan izin resmi ${BRAND.izin} dan terdaftar dalam sistem pengawasan SISKOPATUH Kementerian Agama RI.` },
        { q: 'Berapa minimal DP untuk mengunci seat keberangkatan?', a: 'DP kunci seat mulai Rp 5.000.000 per jemaah dengan batas waktu unggah bukti DP 48 jam.' },
        { q: 'Apakah biaya paket bisa dicicil sebelum keberangkatan?', a: 'Bisa. Seluruh cicilan tercatat rapi dan setiap pembayaran yang diverifikasi langsung menerbitkan kuitansi resmi.' },
        { q: 'Kapan batas waktu maksimal pelunasan biaya umroh?', a: 'Pelunasan biaya umroh paling lambat H-30 sebelum tanggal keberangkatan kloter.' }
      ],
      Dokumen: [
        { q: 'Apa saja dokumen utama yang wajib disiapkan?', a: 'Paspor aktif minimal 6 bulan sebelum keberangkatan, KTP, Kartu Keluarga (KK), buku nikah (suami-istri), dan pas foto latar putih.' },
        { q: 'Apakah Yalla Tour membantu pembuatan atau perpanjangan paspor?', a: 'Ya, tim kami di Cilegon siap membantu panduan syarat dan surat rekomendasi untuk pembuatan/perpanjangan paspor di Imigrasi.' }
      ],
      Perlengkapan: [
        { q: 'Perlengkapan apa saja yang sudah termasuk dalam paket?', a: 'Koper bagasi, koper kabin, tas selempang, kain ihram / mukena, syal identitas Yalla, buku panduan doa, dan air zamzam sesuai ketentuan maskapai.' },
        { q: 'Di mana pelaksanaan manasik sebelum berangkat?', a: `Manasik dilaksanakan secara tatap muka di kantor resmi kami (${BRAND.alamat}) serta tersedia sesi online bagi jemaah luar kota.` }
      ]
    };
    const items = allFaqs[faqCategory] || allFaqs.Administrasi;

    return `
      <!-- Exact Rahmah-Style Curved Golden-Amber Wave Header (Screenshot 1) -->
      <section class="relative bg-gradient-to-b from-[#094A34] to-[#052017] text-white pt-28 pb-24 text-center overflow-hidden">
        <div class="max-w-3xl mx-auto px-6 space-y-4 relative z-10">
          <span class="inline-block px-4 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold text-white">Pertanyaan Umum</span>
          <h1 class="font-display font-extrabold text-3xl sm:text-5xl text-white leading-tight tracking-tight">
            Pertanyaan yang Sering Ditanyakan Oleh Para Calon Jamaah Umroh
          </h1>
        </div>
        <svg class="absolute bottom-0 inset-x-0 w-full h-12 sm:h-16 text-white" viewBox="0 0 1440 70" preserveAspectRatio="none"><path d="M0,70 Q720,0 1440,70 L1440,70 L0,70 Z" fill="#FFFFFF"/></svg>
      </section>

      <section class="bg-white py-12 pb-20">
        <div class="max-w-[1060px] mx-auto px-5 sm:px-6 lg:px-8 space-y-8">
          <!-- Category Pill Tabs -->
          <div class="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-[#F5F1E8]">
            ${['Administrasi', 'Dokumen', 'Perlengkapan'].map((cat) => `
              <button type="button" onclick="App.setFaqCategory('${cat}')" class="h-9 px-5 rounded-full text-xs font-bold ui-transition ${faqCategory === cat ? 'bg-[#094A34] text-white shadow-xs' : 'text-paper-sec hover:text-paper-ink'}">
                ${cat}
              </button>
            `).join('')}
          </div>

          <div class="space-y-1">
            <h2 class="font-display font-extrabold text-2xl sm:text-3xl text-paper-ink">${faqCategory}</h2>
            <p class="text-xs sm:text-sm text-paper-sec">Pertanyaan umum seputar ${faqCategory.toLowerCase()} dan prosedur resmi Yalla Tour &amp; Travel.</p>
          </div>

          <!-- 2-Column Rounded FAQ Accordion Cards with Gold + Icon -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${items.map((f, i) => `
              <details ${i === 0 ? 'open' : ''} class="group bg-[#FDFBF7] rounded-2xl border border-black/[0.07] px-5 py-4 self-start shadow-xs">
                <summary class="text-sm font-bold text-paper-ink cursor-pointer flex items-center justify-between gap-4 list-none">
                  <span>${f.q}</span>
                  <span class="w-7 h-7 rounded-full bg-[#FDF6E3] text-[#094A34] flex items-center justify-center shrink-0 font-bold text-base group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p class="text-xs sm:text-sm text-paper-sec mt-3 pt-3 border-t hairline leading-relaxed">${f.a}</p>
              </details>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // 2F. KERJASAMA / PROCUREMENT PAGE (Exact Screenshot 1)
  // =========================================================================
  function renderKerjasamaPage() {
    return `
      <!-- Dark Obsidian Grid Hero with Floating Daftar Kebutuhan Card -->
      <section class="relative bg-[#052017] text-white pt-32 pb-24 overflow-hidden" style="background-image: linear-gradient(rgba(229,176,59,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(229,176,59,0.05) 1px, transparent 1px); background-size: 48px 48px;">
        <div class="pointer-events-none absolute right-0 top-1/4 w-[460px] h-[460px] rounded-full bg-[#E5B03B]/15 blur-3xl"></div>
        <div class="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div class="lg:col-span-7 space-y-5">
            <div class="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#E5B03B] font-semibold">
              <span class="material-symbols-outlined text-[15px]">inventory_2</span>
              <span>Procurement · Vendor Perlengkapan</span>
            </div>
            <h1 class="font-display font-extrabold text-4xl sm:text-5xl lg:text-[52px] text-white leading-[1.08] tracking-tight">
              Tawarkan Perlengkapan Jamaah Anda <span class="text-[#E5B03B]">ke Yalla Tour &amp; Travel</span>
            </h1>
            <p class="text-sm sm:text-base text-white/75 leading-relaxed max-w-xl">
              Kami mencari produsen, konveksi, distributor, dan percetakan untuk perlengkapan jamaah umroh di Banten &amp; nasional — dari koper dan kain ihram sampai buku panduan doa. Kirim profil usaha dan harga penawaran Anda lewat formulir di bawah.
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-2">
              <button type="button" onclick="document.getElementById('form-vendor').scrollIntoView({behavior:'smooth'})" class="btn-press h-11 px-6 rounded-full bg-gradient-to-r from-[#E5B03B] to-[#C9911A] text-[#052017] text-xs font-extrabold shadow-[0_8px_24px_rgba(229,176,59,0.3)] ui-transition">
                Ajukan Penawaran
              </button>
              <button type="button" onclick="document.getElementById('kebutuhan-vendor').scrollIntoView({behavior:'smooth'})" class="btn-press h-11 px-6 rounded-full bg-white/5 hover:bg-white/15 border border-white/20 text-white text-xs font-semibold ui-transition">
                Lihat Kebutuhan Kami
              </button>
            </div>
            <div class="flex flex-wrap gap-2 pt-2 text-[11px] text-white/75">
              <span class="px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/10">• Satu formulir untuk beberapa barang</span>
              <span class="px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/10">• Harga, MOQ, dan lead time</span>
              <span class="px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/10">• Ditinjau tim procurement Yalla</span>
            </div>
          </div>

          <!-- Right Floating Daftar Kebutuhan Jamaah Card -->
          <div class="lg:col-span-5">
            <div class="rounded-3xl bg-[#083023]/95 border border-[#E5B03B]/30 shadow-[0_24px_60px_rgba(0,0,0,0.6)] p-6 space-y-5 lg:rotate-1">
              <div class="flex items-center gap-3 pb-4 border-b border-white/10">
                <span class="w-10 h-10 rounded-xl bg-[#E5B03B]/15 border border-[#E5B03B]/35 text-[#F5D378] flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[20px]">deployed_code</span>
                </span>
                <div>
                  <div class="font-display font-bold text-base text-white">Daftar Kebutuhan Jamaah</div>
                  <div class="text-[11px] text-white/55">Perlengkapan setiap keberangkatan kloter</div>
                </div>
              </div>
              <div class="space-y-3.5 text-xs">
                ${[
                  { k: 'Koper & Tas', v: '4 barang' },
                  { k: 'Busana Ibadah', v: '5 barang' },
                  { k: 'Kenyamanan Perjalanan', v: '3 barang' },
                  { k: 'Cetakan & Buku Doa', v: '1 barang' }
                ].map((r) => `
                  <div class="flex items-center justify-between py-1.5 border-b border-white/[0.06]">
                    <span class="inline-flex items-center gap-2 text-white/90"><span class="text-[#E5B03B]">✓</span>${r.k}</span>
                    <span class="font-mono font-bold text-[#F5D378]">${r.v}</span>
                  </div>
                `).join('')}
              </div>
              <div class="text-[11px] text-white/50">Penawaran ditinjau langsung oleh tim operasional Yalla Tour Cilegon</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Kebutuhan & Form Penawaran -->
      <section id="kebutuhan-vendor" class="bg-[#F5F7F4] py-20">
        <div class="max-w-[1060px] mx-auto px-5 sm:px-6 lg:px-8 space-y-14">
          <div class="space-y-2">
            <div class="text-[11px] font-mono uppercase tracking-widest text-[#094A34] font-semibold">✦ Kebutuhan Kami</div>
            <h2 class="font-display font-extrabold text-3xl text-paper-ink">Perlengkapan yang Kami Siapkan untuk Jamaah</h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            ${[
              { n: '01', title: 'Koper & Tas', items: ['Koper bagasi 24 inch & kabin 20 inch', 'Tas paspor & selempang', 'Tas serut sandal', 'Tote bag branding Yalla Tour'] },
              { n: '02', title: 'Busana Ibadah', items: ['Kain ihram + sabuk', 'Mukena & bergo putih', 'Baju batik seragam Yalla', 'Syal identitas rombongan'] },
              { n: '03', title: 'Kenyamanan Perjalanan', items: ['Bantal leher perjalanan', 'Masker & hand sanitizer kit', 'Lanyard / ID Card holder'] },
              { n: '04', title: 'Cetakan & Panduan', items: ['Buku panduan manasik & doa harian', 'Stiker koper & tag bagasi kloter'] }
            ].map((c) => `
              <div class="rounded-2xl bg-white border border-black/[0.07] p-6 space-y-3 shadow-xs">
                <div class="flex items-center justify-between">
                  <span class="font-display font-bold text-lg text-paper-ink">${c.title}</span>
                  <span class="font-mono text-xs font-bold text-black/20">${c.n}</span>
                </div>
                <ul class="space-y-1.5 text-xs text-paper-sec">
                  ${c.items.map((it) => `<li class="flex items-center gap-2"><span class="w-1.5 h-1.5 rounded-full bg-[#D9AA34]"></span><span>${it}</span></li>`).join('')}
                </ul>
              </div>
            `).join('')}
          </div>

          <!-- Form Penawaran Vendor (Direct ke WhatsApp Resmi Yalla) -->
          <div id="form-vendor" class="rounded-3xl bg-white border border-black/[0.08] shadow-[0_10px_34px_rgba(0,0,0,0.05)] p-6 sm:p-8 space-y-6">
            <div>
              <div class="text-[11px] font-mono uppercase tracking-widest text-[#094A34] font-semibold">✦ Formulir Penawaran</div>
              <h3 class="font-display font-extrabold text-2xl text-paper-ink mt-1">Ajukan Penawaran Vendor</h3>
            </div>
            <form onsubmit="App.submitVendorOffer(event)" class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div><label class="block font-semibold text-paper-ink mb-1">Nama Perusahaan / Usaha</label><input id="vnd-nama" required placeholder="Contoh: Konveksi Berkah Banten" class="w-full h-10 px-3.5 rounded-xl bg-[#F5F7F4] border border-black/10 text-paper-ink" /></div>
              <div><label class="block font-semibold text-paper-ink mb-1">Nomor WhatsApp PIC</label><input id="vnd-wa" required placeholder="08xxxxxxxxxx" class="w-full h-10 px-3.5 rounded-xl bg-[#F5F7F4] border border-black/10 font-mono text-paper-ink" /></div>
              <div><label class="block font-semibold text-paper-ink mb-1">Kategori Barang / Layanan</label><select id="vnd-kat" class="w-full h-10 px-3.5 rounded-xl bg-[#F5F7F4] border border-black/10 text-paper-ink"><option>Koper & Tas</option><option>Busana Ibadah</option><option>Kenyamanan Perjalanan</option><option>Cetakan & Buku Doa</option><option>Vendor Operasional (Tiket/Hotel/Handling)</option></select></div>
              <div><label class="block font-semibold text-paper-ink mb-1">Estimasi Harga &amp; MOQ</label><input id="vnd-moq" required placeholder="Contoh: Rp 185.000/set · MOQ 50 pcs" class="w-full h-10 px-3.5 rounded-xl bg-[#F5F7F4] border border-black/10 text-paper-ink" /></div>
              <div class="sm:col-span-2"><label class="block font-semibold text-paper-ink mb-1">Detail Penawaran &amp; Lokasi Workshop</label><textarea id="vnd-ket" rows="3" required placeholder="Jelaskan spesifikasi bahan, lead time produksi, dan link katalog..." class="w-full p-3.5 rounded-xl bg-[#F5F7F4] border border-black/10 text-paper-ink resize-none"></textarea></div>
              <div class="sm:col-span-2">
                <button type="submit" class="btn-press h-11 px-7 rounded-full bg-gradient-to-r from-[#E5B03B] to-[#C9911A] text-[#052017] text-xs font-extrabold inline-flex items-center gap-2 shadow-sm ui-transition">
                  ${icon('wa', 'w-4 h-4')}
                  <span>Kirim Penawaran ke Tim Yalla</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    `;
  }

  function findArticle(idOrSlug) {
    if (!idOrSlug) return null;
    return (state.articles || []).find((a) => a.id === idOrSlug || a.slug === idOrSlug) || null;
  }

  function openArticle(e, idOrSlug) {
    if (e && !isPlainLeftClick(e)) return true;
    if (e) e.preventDefault();
    const art = findArticle(idOrSlug);
    if (!art) return false;
    const nextSlug = art.slug || art.id;
    smoothSwap(() => {
      activeArticleSlug = nextSlug;
      currentView = 'artikel-detail';
      syncBrowserUrl(false);
    }, true);
    return false;
  }

  function openArticleModal(artId) {
    return openArticle(null, artId);
  }

  function renderArtikelDetailPage() {
    const art = findArticle(activeArticleSlug) || (state.articles || [])[0];
    if (!art) return renderArtikelPage();
    const others = (state.articles || []).filter((a) => a.id !== art.id);
    const paragraphs = Array.isArray(art.isi) && art.isi.length > 0
      ? art.isi
      : [
          art.ringkasan,
          `Tim pembimbing dan CS Yalla Tour & Travel (${BRAND.izin}) di Bagendung, Kota Cilegon siap membantu calon jemaah dan keluarga dari Banten mulai dari pengecekan paspor, persiapan berkas visa, jadwal manasik tatap muka/online, hingga kepulangan dengan tenang.`
        ];

    return `
      <section class="relative bg-gradient-to-b from-[#094A34] to-[#052017] text-white pt-28 pb-16 overflow-hidden">
        <div class="max-w-3xl mx-auto px-5 sm:px-6 space-y-4 relative z-10">
          <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-xs text-white/75">
            <a href="${routeHref('home')}" onclick="return App.navLink(event, 'home')" class="hover:text-[#F5D378]">Beranda</a>
            <span>/</span>
            <a href="${routeHref('artikel')}" onclick="return App.navLink(event, 'artikel')" class="hover:text-[#F5D378]">Artikel Panduan</a>
            <span>/</span>
            <span class="text-[#F5D378] font-medium truncate">${art.judul}</span>
          </nav>
          <span class="inline-block px-3 py-1 rounded-full bg-[#E5B03B] text-[#052017] text-[11px] font-extrabold uppercase">Panduan Umroh · ${art.tanggal}</span>
          <h1 class="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white leading-tight tracking-tight">${art.judul}</h1>
          <p class="text-sm sm:text-base text-white/85 leading-relaxed">${art.ringkasan}</p>
        </div>
      </section>

      <article class="bg-white py-12 pb-20">
        <div class="max-w-3xl mx-auto px-5 sm:px-6 space-y-8">
          <div class="rounded-3xl overflow-hidden bg-[#052017] border hairline shadow-md h-64 sm:h-80">
            <img src="${art.gambar}" alt="${art.judul}" class="w-full h-full object-cover" />
          </div>

          <div class="space-y-4 text-sm sm:text-base text-paper-sec leading-relaxed">
            ${paragraphs.map((p) => `<p>${p}</p>`).join('')}
          </div>

          <div class="rounded-3xl bg-[#F5F7F4] border border-[#E5B03B]/35 p-6 sm:p-7 space-y-4">
            <div class="space-y-1">
              <div class="text-[11px] font-mono font-bold uppercase tracking-widest text-[#094A34]">✦ ${BRAND.izin}</div>
              <h2 class="font-display font-bold text-xl text-paper-ink">Konsultasi Persiapan Umroh Keluarga di Banten</h2>
              <p class="text-xs sm:text-sm text-paper-sec">Kantor resmi Yalla Tour &amp; Travel: ${BRAND.alamat} · Hotline/WhatsApp ${BRAND.hotline}.</p>
            </div>
            <div class="flex flex-wrap gap-3">
              <a href="${waLink('Assalamualaikum Admin Yalla, saya baru membaca panduan "' + art.judul + '" dan ingin konsultasi jadwal umroh 2026-2027')}" target="_blank" rel="noopener" class="btn-press h-11 px-6 rounded-full bg-brand hover:bg-brand-hover text-white text-xs font-bold inline-flex items-center gap-2 ui-transition">
                ${icon('wa', 'w-4 h-4')}
                <span>Konsultasi via WhatsApp</span>
              </a>
              <a href="${routeHref('catalog')}" onclick="return App.navLink(event, 'catalog')" class="btn-press h-11 px-6 rounded-full bg-white hover:bg-paper-raised border hairline text-paper-ink text-xs font-bold inline-flex items-center gap-2 ui-transition">
                <span>Lihat Paket &amp; Jadwal 2026–2027</span>
              </a>
            </div>
          </div>

          ${others.length ? `
            <div class="pt-6 border-t hairline space-y-4">
              <h2 class="font-display font-bold text-lg text-paper-ink">Panduan Umroh Lainnya</h2>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                ${others.map((o) => `
                  <a href="${routeHref('artikel-detail', o.slug || o.id)}" onclick="return App.openArticle(event, '${o.id}')" class="rounded-2xl bg-[#F5F7F4] hover:bg-paper-raised border hairline p-4 space-y-1.5 ui-transition block">
                    <div class="text-[10px] font-mono text-paper-muted">${o.tanggal}</div>
                    <div class="font-display font-bold text-sm text-paper-ink leading-snug">${o.judul}</div>
                  </a>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }

  function submitVendorOffer(e) {
    e.preventDefault();
    const nama = ($('vnd-nama')?.value || '').trim();
    const wa = ($('vnd-wa')?.value || '').trim();
    const kat = ($('vnd-kat')?.value || '').trim();
    const moq = ($('vnd-moq')?.value || '').trim();
    const ket = ($('vnd-ket')?.value || '').trim();
    const msg = `Assalamualaikum Tim Procurement Yalla Tour & Travel,\n\nSaya mengajukan penawaran vendor:\n• Usaha: ${nama}\n• WA PIC: ${wa}\n• Kategori: ${kat}\n• Harga & MOQ: ${moq}\n• Keterangan: ${ket}`;
    window.open(waLink(msg), '_blank', 'noopener');
    toast('Membuka WhatsApp dengan draf penawaran vendor Anda');
  }

  // =========================================================================
  // 2G. YALLA MILES & ALUMNI PAGE (Gold 3D Card from Video 01:36)
  // =========================================================================
  function renderMilesPage() {
    return `
      <section class="relative bg-[#052017] text-white pt-32 pb-24 overflow-hidden">
        <div class="pointer-events-none absolute right-0 top-16 w-[420px] h-[420px] rounded-full bg-[#E5B03B]/20 blur-3xl"></div>
        <div class="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div class="lg:col-span-6 space-y-5">
            <div class="text-[11px] font-mono uppercase tracking-widest text-[#E5B03B] font-semibold">✦ Khusus Alumni &amp; Mitra Yalla Tour</div>
            <h1 class="font-display font-extrabold text-4xl sm:text-5xl text-white leading-[1.08]">
              Ajak. Dapat.<br /><span class="text-[#E5B03B]">Berangkat Lagi.</span>
            </h1>
            <p class="text-sm sm:text-base text-white/75 leading-relaxed">
              Program Yalla Miles khusus untuk alumni jemaah dan mitra syiar di Banten. Ajak keluarga atau kerabat menunaikan umroh bersama Yalla Tour &amp; Travel, pilih hadiahnya: <strong class="text-white">Komisi Tunai</strong> atau <strong class="text-white">Tabungan Miles Umroh</strong>.
            </p>
            <div class="flex flex-wrap gap-3 pt-2">
              <a href="${waLink('Assalamualaikum Admin Yalla, saya ingin mendaftar program Yalla Miles & Kemitraan Alumni')}" target="_blank" rel="noopener" class="btn-press h-11 px-6 rounded-full bg-gradient-to-r from-[#E5B03B] to-[#C9911A] text-[#052017] text-xs font-extrabold inline-flex items-center gap-2">
                <span>Daftar Mitra / Alumni</span>
                <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
              </a>
              <button type="button" onclick="App.goSection('jadwal')" class="btn-press h-11 px-6 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold">
                Lihat Jadwal 2026–2027
              </button>
            </div>
          </div>

          <!-- Right 3D Gold Member Card -->
          <div class="lg:col-span-6 flex justify-center">
            <div class="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#F3C862] via-[#C9911A] to-[#7A530C] p-6 sm:p-7 text-[#052017] shadow-[0_24px_60px_rgba(229,176,59,0.28)] border border-white/30 space-y-8">
              <div class="flex items-center justify-between">
                <div class="font-display font-extrabold text-lg">Yalla Miles</div>
                <span class="px-2.5 py-1 rounded-full bg-[#052017]/15 text-[10px] font-mono font-bold uppercase">ALUMNI RESMI</span>
              </div>
              <div class="font-mono text-lg tracking-[0.22em] font-bold opacity-85">•••• •••• •••• 2027</div>
              <div class="flex items-end justify-between">
                <div>
                  <div class="text-[10px] uppercase opacity-70">Pemegang Kartu</div>
                  <div class="font-display font-bold text-base">Keluarga Alumni Banten</div>
                </div>
                <div class="text-right">
                  <div class="text-[10px] uppercase opacity-70">Komisi / Pax</div>
                  <div class="font-mono font-bold text-sm">Rp 1.000.000</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // 3. DETAIL PAKET MODAL (PRD 5.1)
  // =========================================================================
  function openDetailModal(pkgId) {
    const pkg = state.packages.find((p) => p.id === pkgId);
    if (!pkg) return;
    const sisa = Math.max(0, pkg.kuota_total - pkg.kuota_terisi);
    const isPast = pkg.status === 'berangkat';
    const soldOut = isPast || sisa === 0;
    const waText = `Assalamualaikum Admin Yalla Tour & Travel, saya ingin menanyakan paket "${pkg.judul}" periode ${pkg.tanggal_berangkat}`;

    openModal(`
      <div class="bg-paper-card rounded-t-2xl sm:rounded-2xl max-w-4xl w-full max-h-[92dvh] overflow-y-auto shadow-float border hairline">
        <div class="relative h-56">
          <img src="${pkg.gambar}" alt="${pkg.judul}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent"></div>
          <button onclick="App.closeModal()" class="absolute top-4 right-4 w-9 h-9 rounded-lg bg-paper-card/95 text-paper-ink flex items-center justify-center ui-transition hover:bg-white" aria-label="Tutup">
            <span class="material-symbols-outlined">close</span>
          </button>
          <div class="absolute bottom-5 left-6 right-6 text-white space-y-1">
            <div class="font-mono text-xs text-white/80 tabular-nums">${pkg.tanggal_berangkat} · ${pkg.durasi} · ${isPast ? 'Selesai berangkat' : soldOut ? 'Kuota penuh' : `${sisa} dari ${pkg.kuota_total} seat tersedia`}</div>
            <h2 class="font-display font-normal text-2xl sm:text-3xl">${pkg.judul}</h2>
          </div>
        </div>

        <div class="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-7 space-y-6">
            <div class="rounded-xl p-4 bg-paper-bg border hairline grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div><div class="text-paper-muted">Maskapai</div><div class="font-medium text-paper-ink mt-1">${pkg.maskapai}</div></div>
              <div><div class="text-paper-muted">Hotel Makkah</div><div class="font-medium text-paper-ink mt-1">${pkg.hotel_makkah}</div></div>
              <div><div class="text-paper-muted">Hotel Madinah</div><div class="font-medium text-paper-ink mt-1">${pkg.hotel_madinah}</div></div>
            </div>

            <div>
              <h3 class="text-sm font-medium text-paper-ink mb-3">Rencana perjalanan</h3>
              <div class="space-y-2">
                ${pkg.itinerary.map((it, idx) => `
                  <details ${idx === 0 ? 'open' : ''} class="bg-paper-bg rounded-lg border hairline px-4 py-3">
                    <summary class="text-sm font-medium text-paper-ink cursor-pointer">
                      <span class="font-mono text-xs text-paper-muted mr-2">${it.hari}</span>${it.judul}
                    </summary>
                    <p class="text-xs text-paper-sec mt-2 leading-relaxed">${it.detail}</p>
                  </details>
                `).join('')}
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div class="rounded-xl p-4 bg-paper-bg border hairline space-y-2">
                <div class="font-medium text-paper-ink">Termasuk dalam biaya</div>
                <ul class="space-y-1.5 text-paper-sec">
                  ${pkg.termasuk.map((t) => `<li class="flex items-start gap-2">${statusDot('ok')}<span>${t}</span></li>`).join('')}
                </ul>
              </div>
              <div class="rounded-xl p-4 bg-paper-bg border hairline space-y-2">
                <div class="font-medium text-paper-ink">Belum termasuk</div>
                <ul class="space-y-1.5 text-paper-sec">
                  ${pkg.tidak_termasuk.map((t) => `<li class="flex items-start gap-2">${statusDot('muted')}<span>${t}</span></li>`).join('')}
                </ul>
              </div>
            </div>
          </div>

          <div class="lg:col-span-5 rounded-xl p-5 bg-paper-bg border hairline h-fit space-y-4">
            <h3 class="text-sm font-medium text-paper-ink">Pilihan tipe kamar</h3>
            <div class="space-y-2 text-xs">
              ${[
                { name: 'Quad', desc: 'Sekamar ber-4 (sesuai brosur)', price: pkg.harga_quad, est: false },
                { name: 'Triple', desc: 'Sekamar ber-3', price: pkg.harga_triple || pkg.harga_quad + 2000000, est: !pkg.harga_triple },
                { name: 'Double', desc: 'Sekamar ber-2', price: pkg.harga_double || pkg.harga_quad + 4000000, est: !pkg.harga_double }
              ].map((r, idx) => `
                <label class="flex items-center justify-between p-3 rounded-lg bg-paper-card border hairline cursor-pointer ui-transition hover:border-brand">
                  <div class="flex items-center gap-2.5">
                    <input type="radio" name="detailRoom" value="${r.name}" ${idx === 0 ? 'checked' : ''} class="accent-[#1B4631]" />
                    <div>
                      <div class="font-medium text-paper-ink">${r.name}</div>
                      <div class="text-paper-muted">${r.desc}</div>
                    </div>
                  </div>
                  <div class="text-right">
                    <div class="font-mono font-medium text-paper-ink tabular-nums">${S.formatRp(r.price)}</div>
                    ${r.est ? '<div class="text-xs text-paper-muted">Konfirmasi Admin</div>' : ''}
                  </div>
                </label>
              `).join('')}
            </div>

            <button
              ${soldOut ? 'disabled' : ''}
              onclick="App.proceedToBooking('${pkg.id}')"
              class="w-full h-10 rounded-lg text-sm font-medium ui-transition ${soldOut ? 'bg-paper-raised text-paper-muted cursor-not-allowed' : 'bg-brand hover:bg-brand-hover text-white'}"
            >
              ${isPast ? 'Kloter sudah berangkat' : soldOut ? 'Kuota penuh' : 'Daftar & kunci seat'}
            </button>

            <a
              href="${waLink(waText)}"
              target="_blank"
              rel="noopener"
              class="btn-press w-full h-10 rounded-lg border hairline bg-paper-card hover:bg-paper-raised text-paper-ink text-xs font-medium flex items-center justify-center gap-2 ui-transition"
            >
              ${icon('wa', 'w-4 h-4 text-paper-muted')}
              <span>Tanya paket via WhatsApp (${BRAND.hotline})</span>
            </a>
          </div>
        </div>
      </div>
    `);
  }

  function proceedToBooking(pkgId) {
    const checked = document.querySelector('input[name="detailRoom"]:checked');
    const room = checked ? checked.value : 'Quad';
    openBookingModal(pkgId, room);
  }

  // =========================================================================
  // 4. FORM BOOKING & KUNCI SEAT (PRD 5.2)
  // =========================================================================
  function openBookingModal(pkgId, room = 'Quad', byAgent = false) {
    const pkg = state.packages.find((p) => p.id === pkgId) || state.packages.find(isOpen) || state.packages[0];
    const refCode = byAgent && state.currentRole === 'agen' ? state.currentUser.agen.ref_code : (S.getActiveReferral() || '');
    const priceMap = {
      Quad: pkg.harga_quad,
      Triple: pkg.harga_triple || pkg.harga_quad + 2000000,
      Double: pkg.harga_double || pkg.harga_quad + 4000000
    };

    openModal(`
      <div class="bg-app-card rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-float border hairline p-6">
        <div class="flex items-start justify-between pb-4 border-b hairline">
          <div>
            <div class="text-xs text-app-muted">${byAgent ? 'Pendaftaran jemaah oleh agen' : 'Formulir pendaftaran & kunci seat'}</div>
            <h2 class="text-xl font-medium text-app-ink mt-0.5">${pkg.judul}</h2>
          </div>
          <button onclick="App.closeModal()" class="w-9 h-9 rounded-lg border hairline flex items-center justify-center text-app-sec hover:bg-app-raised ui-transition" aria-label="Tutup">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <form id="booking-form" onsubmit="App.submitBooking(event, '${pkg.id}')" class="mt-5 space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs text-app-sec mb-1">Tipe kamar</label>
              <select id="bk-room" onchange="App.updateBookingCalc('${pkg.id}')" class="w-full h-10 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink">
                <option value="Quad" ${room === 'Quad' ? 'selected' : ''}>Quad — ${S.formatRp(priceMap.Quad)}</option>
                <option value="Triple" ${room === 'Triple' ? 'selected' : ''}>Triple — ${S.formatRp(priceMap.Triple)}</option>
                <option value="Double" ${room === 'Double' ? 'selected' : ''}>Double — ${S.formatRp(priceMap.Double)}</option>
              </select>
            </div>
            <div>
              <label class="block text-xs text-app-sec mb-1">Jumlah jemaah (keluarga / grup)</label>
              <input id="bk-qty" type="number" min="1" max="10" value="1" oninput="App.updateBookingCalc('${pkg.id}')" class="w-full h-10 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink tabular-nums" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs text-app-sec mb-1">Nomor WhatsApp kontak</label>
              <input id="bk-wa" required type="tel" placeholder="0812xxxxxxxx" class="w-full h-10 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink tabular-nums" />
            </div>
            <div>
              <label class="block text-xs text-app-sec mb-1">Kode referral agen (opsional)</label>
              <input id="bk-ref" type="text" value="${refCode}" placeholder="Contoh: RINA01" class="w-full h-10 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink" />
            </div>
          </div>

          <div id="bk-pilgrims-wrap" class="space-y-3">
            <div class="p-4 rounded-xl bg-app-bg border hairline space-y-2">
              <div class="text-xs font-medium text-app-sec">Data jemaah 1</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input name="pil_nama" required type="text" placeholder="Nama sesuai KTP" class="h-9 px-3 rounded-lg bg-app-card border hairline text-xs text-app-ink" />
                <input name="pil_nik" required type="text" placeholder="NIK 16 digit" class="h-9 px-3 rounded-lg bg-app-card border hairline font-mono text-xs text-app-ink tabular-nums" />
                <input name="pil_paspor" type="text" placeholder="No. paspor (jika ada)" class="h-9 px-3 rounded-lg bg-app-card border hairline font-mono text-xs text-app-ink" />
              </div>
            </div>
          </div>

          <div class="rounded-xl bg-app-bg border hairline p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div class="text-xs text-app-muted">Total biaya paket</div>
              <div id="bk-total-label" class="font-mono text-xl font-medium text-app-ink tabular-nums mt-0.5">${S.formatRp(priceMap[room])}</div>
            </div>
            <div class="sm:text-right">
              <div class="text-xs text-app-muted">Minimal DP kunci seat (batas 48 jam)</div>
              <div id="bk-dp-label" class="font-mono text-base font-medium text-brand tabular-nums mt-0.5">${S.formatRp(5000000)}</div>
            </div>
          </div>

          <button type="submit" class="w-full h-11 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium ui-transition">
            Kunci kuota seat sekarang
          </button>
        </form>
      </div>
    `);
  }

  function updateBookingCalc(pkgId) {
    const pkg = state.packages.find((p) => p.id === pkgId);
    const room = $('bk-room').value;
    const qty = Math.min(10, Math.max(1, Number($('bk-qty').value || 1)));
    const unit = room === 'Double' ? (pkg.harga_double || pkg.harga_quad + 4000000) : room === 'Triple' ? (pkg.harga_triple || pkg.harga_quad + 2000000) : pkg.harga_quad;
    $('bk-total-label').textContent = S.formatRp(unit * qty);
    $('bk-dp-label').textContent = S.formatRp(5000000 * qty);

    const wrap = $('bk-pilgrims-wrap');
    if (wrap) {
      const existing = Array.from(wrap.children).map((el) => ({
        nama: el.querySelector('input[name="pil_nama"]')?.value || '',
        nik: el.querySelector('input[name="pil_nik"]')?.value || '',
        paspor: el.querySelector('input[name="pil_paspor"]')?.value || ''
      }));
      let html = '';
      for (let i = 0; i < qty; i++) {
        const prev = existing[i] || { nama: '', nik: '', paspor: '' };
        html += `
          <div class="p-4 rounded-xl bg-app-bg border hairline space-y-2">
            <div class="text-xs font-medium text-app-sec">Data jemaah ${i + 1}</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input name="pil_nama" required type="text" value="${prev.nama}" placeholder="Nama sesuai KTP" class="h-9 px-3 rounded-lg bg-app-card border hairline text-xs text-app-ink" />
              <input name="pil_nik" required type="text" value="${prev.nik}" placeholder="NIK 16 digit" class="h-9 px-3 rounded-lg bg-app-card border hairline font-mono text-xs text-app-ink tabular-nums" />
              <input name="pil_paspor" type="text" value="${prev.paspor}" placeholder="No. paspor (jika ada)" class="h-9 px-3 rounded-lg bg-app-card border hairline font-mono text-xs text-app-ink" />
            </div>
          </div>`;
      }
      wrap.innerHTML = html;
    }
  }

  function submitBooking(e, pkgId) {
    e.preventDefault();
    const pkg = state.packages.find((p) => p.id === pkgId);
    const room = $('bk-room').value;
    const qty = Math.max(1, Number($('bk-qty').value || 1));
    const sisa = pkg.kuota_total - pkg.kuota_terisi;
    if (qty > sisa) {
      toast(`Sisa seat tersedia hanya ${sisa}`, 'error');
      return;
    }

    const unit = room === 'Double' ? (pkg.harga_double || pkg.harga_quad + 4000000) : room === 'Triple' ? (pkg.harga_triple || pkg.harga_quad + 2000000) : pkg.harga_quad;
    const ref = $('bk-ref').value.trim().toUpperCase();
    const num = String(state.bookings.length + 1).padStart(3, '0');
    const kode = `YLL-2612-${num}`;

    const namaInputs = document.querySelectorAll('#bk-pilgrims-wrap input[name="pil_nama"]');
    const nikInputs = document.querySelectorAll('#bk-pilgrims-wrap input[name="pil_nik"]');
    const pasporInputs = document.querySelectorAll('#bk-pilgrims-wrap input[name="pil_paspor"]');

    const pilgrims = [];
    for (let i = 0; i < qty; i++) {
      pilgrims.push({
        id: `pil-${Date.now()}-${i}`,
        nama_lengkap: (namaInputs[i]?.value || `Jemaah ${i + 1}`).trim(),
        nik: (nikInputs[i]?.value || '-').trim(),
        no_paspor: (pasporInputs[i]?.value || '-').trim() || '-',
        status_visa: 'Belum',
        status_perlengkapan: 'Belum Diambil',
        documents: {
          KTP: { file: '', status: 'Belum Upload', catatan: '' },
          KK: { file: '', status: 'Belum Upload', catatan: '' },
          Paspor: { file: '', status: 'Belum Upload', catatan: '' },
          'Pas Foto': { file: '', status: 'Belum Upload', catatan: '' },
          Vaksin: { file: '', status: 'Belum Upload', catatan: '' }
        }
      });
    }
    const nama = pilgrims[0].nama_lengkap;

    const newBk = {
      id: `bk-${Date.now()}`,
      kode_booking: kode,
      user_id: 'u-jemaah',
      package_id: pkg.id,
      agent_code: ref || null,
      tipe_kamar: room,
      jumlah_jemaah: qty,
      total_harga: unit * qty,
      status_booking: 'Menunggu DP',
      batas_dp: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
      created_at: '07 Des 2026',
      pilgrims
    };

    pkg.kuota_terisi += qty;
    state.bookings.unshift(newBk);
    selectedBookingId = newBk.id;

    if (ref) {
      state.commissions.unshift({
        id: `com-${Date.now()}`,
        agent_code: ref,
        booking_id: newBk.id,
        kode_booking: kode,
        nama_jemaah: `${nama} (${qty} Pax)`,
        paket: pkg.judul,
        nominal: pkg.komisi_agen * qty,
        status_komisi: 'Tertunda'
      });
    }

    save();

    openModal(`
      <div class="bg-app-card rounded-2xl max-w-lg w-full p-6 shadow-float border hairline space-y-5">
        <div class="flex items-center justify-between pb-4 border-b hairline">
          <div class="flex items-center gap-2 text-xs text-app-sec">
            ${statusDot('ok')}
            <span>Kuota seat terkunci 48 jam</span>
          </div>
          <span class="font-mono text-xs font-medium text-app-ink bg-app-raised px-2.5 py-1 rounded-md">${kode}</span>
        </div>

        <div class="space-y-2">
          <h2 class="text-xl font-medium text-app-ink">Pendaftaran tercatat</h2>
          <p class="text-sm text-app-sec leading-relaxed">
            Silakan transfer DP sebesar <strong class="font-mono font-medium text-app-ink tabular-nums">${S.formatRp(5000000 * qty)}</strong> ke <strong class="font-medium text-app-ink">${BRAND.rekening[0]}</strong> lalu unggah bukti transfer di Portal Jemaah.
          </p>
        </div>

        <div class="flex flex-col sm:flex-row gap-2 pt-1">
          <button onclick="App.closeModal(); App.goPortalAfterBooking('${newBk.id}')" class="flex-1 h-10 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">
            Unggah bukti DP di Portal Jemaah
          </button>
          <button onclick="App.closeModal(); App.render()" class="h-10 px-4 rounded-lg bg-app-raised text-app-ink text-xs font-medium ui-transition">Tutup</button>
        </div>
      </div>
    `);
  }

  function goPortalAfterBooking(bkId) {
    selectedBookingId = bkId;
    portalTab = 'pembayaran';
    state.currentRole = 'jemaah';
    save();
    navigate('portal');
  }

  // =========================================================================
  // 5. AUTH MODAL
  // =========================================================================
  function openAuthModal(tab = 'login') {
    const isReg = tab === 'register' || tab === 'agen';
    openModal(`
      <div class="bg-app-card rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-float border hairline">
        <div class="flex items-center justify-between mb-5">
          <h2 class="text-lg font-medium text-app-ink">${isReg ? 'Pendaftaran akun' : 'Masuk akun Yalla Tour'}</h2>
          <button onclick="App.closeModal()" class="w-8 h-8 rounded-lg border hairline flex items-center justify-center text-app-sec hover:bg-app-raised" aria-label="Tutup">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="grid grid-cols-2 gap-1 p-1 rounded-lg bg-app-raised mb-5 text-xs font-medium">
          <button onclick="App.openAuth('login')" class="h-8 rounded-md ui-transition ${!isReg ? 'bg-app-card text-app-ink shadow-subtle' : 'text-app-sec'}">Masuk</button>
          <button onclick="App.openAuth('register')" class="h-8 rounded-md ui-transition ${isReg ? 'bg-app-card text-app-ink shadow-subtle' : 'text-app-sec'}">Daftar akun / agen</button>
        </div>

        ${!isReg ? `
          <form onsubmit="App.submitAuthLogin(event)" class="space-y-3 mb-5 pb-5 border-b hairline">
            <div>
              <label class="block text-xs text-app-sec mb-1">Email atau nomor WhatsApp</label>
              <input id="auth-id" required type="text" value="ahmad.fauzi@email.com" class="w-full h-10 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" />
            </div>
            <div>
              <label class="block text-xs text-app-sec mb-1">Kata sandi</label>
              <input id="auth-pw" required type="password" value="••••••••" class="w-full h-10 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" />
            </div>
            <button type="submit" class="w-full h-10 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium ui-transition">Masuk</button>
          </form>
        ` : `
          <form onsubmit="App.submitAuthRegister(event)" class="space-y-3 mb-5 pb-5 border-b hairline">
            <div class="grid grid-cols-2 gap-2 text-xs">
              <label class="p-2.5 rounded-lg bg-app-bg border hairline flex items-center gap-2 cursor-pointer font-medium text-app-ink">
                <input type="radio" name="regRole" value="jemaah" ${tab !== 'agen' ? 'checked' : ''} class="accent-[#1B4631]" /> Calon jemaah
              </label>
              <label class="p-2.5 rounded-lg bg-app-bg border hairline flex items-center gap-2 cursor-pointer font-medium text-app-ink">
                <input type="radio" name="regRole" value="agen" ${tab === 'agen' ? 'checked' : ''} class="accent-[#1B4631]" /> Calon agen
              </label>
            </div>
            <input id="reg-nama" required type="text" placeholder="Nama lengkap" class="w-full h-10 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" />
            <div class="grid grid-cols-2 gap-2">
              <input id="reg-email" required type="email" placeholder="Email" class="w-full h-10 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" />
              <input id="reg-wa" required type="tel" placeholder="No. WhatsApp" class="w-full h-10 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink tabular-nums" />
            </div>
            <button type="submit" class="w-full h-10 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium ui-transition">Buat akun</button>
          </form>
        `}

        <div class="text-xs text-app-muted mb-2">Pintas ruang kerja demo</div>
        <div class="grid grid-cols-2 gap-2">
          <button onclick="App.closeModal(); App.switchRole('jemaah')" class="h-9 px-3 rounded-lg bg-app-bg hover:bg-app-raised border hairline text-left text-xs font-medium text-app-ink ui-transition">Portal Jemaah</button>
          <button onclick="App.closeModal(); App.switchRole('agen')" class="h-9 px-3 rounded-lg bg-app-bg hover:bg-app-raised border hairline text-left text-xs font-medium text-app-ink ui-transition">Dashboard Agen</button>
          <button onclick="App.closeModal(); App.switchRole('cs')" class="h-9 px-3 rounded-lg bg-app-bg hover:bg-app-raised border hairline text-left text-xs font-medium text-app-ink ui-transition">Ruang Kerja CS</button>
          <button onclick="App.closeModal(); App.switchRole('admin')" class="h-9 px-3 rounded-lg bg-brand hover:bg-brand-hover text-white text-left text-xs font-medium ui-transition">Panel Admin</button>
        </div>
      </div>
    `);
  }

  function submitAuthLogin(e) {
    e.preventDefault();
    const id = ($('auth-id').value || '').toLowerCase();
    closeModal();
    if (id.includes('admin')) switchRole('admin');
    else if (id.includes('cs')) switchRole('cs');
    else if (id.includes('agen') || id.includes('rina')) switchRole('agen');
    else switchRole('jemaah');
  }

  function submitAuthRegister(e) {
    e.preventDefault();
    const role = (document.querySelector('input[name="regRole"]:checked') || {}).value || 'jemaah';
    const nama = $('reg-nama').value.trim();
    const email = $('reg-email').value.trim();
    const wa = $('reg-wa').value.trim();
    if (role === 'agen') {
      const code = nama.split(' ')[0].toUpperCase().slice(0, 5) + '09';
      state.managedUsers.unshift({ id: `mu-${Date.now()}`, nama: `${nama} (${code})`, email, no_wa: wa, role: 'agen', ref_code: code, status_aktif: false });
      save();
      closeModal();
      toast('Pendaftaran calon agen tercatat dan menunggu persetujuan Admin');
      switchRole('agen');
    } else {
      state.currentUser.jemaah.nama = nama;
      state.currentUser.jemaah.email = email;
      state.currentUser.jemaah.no_wa = wa;
      save();
      closeModal();
      toast(`Akun jemaah ${nama} aktif`);
      switchRole('jemaah');
    }
  }

  // =========================================================================
  // 6. PORTAL JEMAAH (Desktop App Shell: 240px Sidebar + Graphite Neutral Ramp)
  // =========================================================================
  function renderJemaahPortal() {
    const bk = state.bookings.find((b) => b.id === selectedBookingId) || state.bookings[0];
    const pkg = state.packages.find((p) => p.id === bk.package_id);
    const paid = S.getBookingPaidTotal(state, bk.id);
    const sisa = Math.max(0, bk.total_harga - paid);
    const bkPayments = state.payments.filter((p) => p.booking_id === bk.id);

    const allValidCount = bk.pilgrims.reduce((acc, pil) => acc + Object.values(pil.documents).filter((d) => d.status === 'Valid').length, 0);
    const totalDocsCount = bk.pilgrims.length * 5;
    const visaSummary = bk.pilgrims.every((p) => p.status_visa === 'Terbit') ? 'Terbit' : bk.pilgrims.some((p) => p.status_visa === 'Diajukan') ? 'Diajukan' : 'Belum diajukan';
    const perlengkapanSummary = bk.pilgrims[0].status_perlengkapan;

    const navItems = [
      { id: 'progres', icon: 'space_dashboard', label: 'Ringkasan keberangkatan' },
      { id: 'pembayaran', icon: 'receipt_long', label: 'Pembayaran & kuitansi' },
      { id: 'dokumen', icon: 'folder_open', label: 'Dokumen persyaratan' },
      { id: 'manasik', icon: 'luggage', label: 'Manasik & perlengkapan' },
      { id: 'profil', icon: 'person', label: 'Profil akun' }
    ];

    return `
      <div class="max-w-[1440px] mx-auto px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <!-- Left App Sidebar (240px equivalent in 12-col) -->
        <aside class="lg:col-span-3 xl:col-span-2 space-y-6">
          <div>
            <div class="text-xs text-app-muted mb-2">Transaksi aktif</div>
            <select onchange="App.selectBooking(this.value)" class="w-full h-9 px-2.5 rounded-lg bg-app-card border hairline font-mono text-xs text-app-ink">
              ${state.bookings.map((b) => `<option value="${b.id}" ${b.id === bk.id ? 'selected' : ''}>${b.kode_booking}</option>`).join('')}
            </select>
          </div>

          <div>
            <div class="text-xs text-app-muted mb-2">Menu jemaah</div>
            <nav class="space-y-1">
              ${navItems.map((t) => `
                <button onclick="App.setPortalTab('${t.id}')" class="w-full h-9 px-3 rounded-lg text-xs font-medium flex items-center gap-2.5 ui-transition ${portalTab === t.id ? 'bg-app-raised text-app-ink border hairline' : 'text-app-sec hover:bg-app-raised/60 hover:text-app-ink'}">
                  <span class="material-symbols-outlined text-[16px] text-app-muted w-4">${t.icon}</span>
                  <span>${t.label}</span>
                </button>
              `).join('')}
            </nav>
          </div>
        </aside>

        <!-- Main Fluid Workspace -->
        <section data-workspace-panel class="lg:col-span-9 xl:col-span-10 space-y-6">
          <!-- Context Header (No greeting headline) -->
          <div class="bg-app-card rounded-xl p-6 border hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div class="flex items-center gap-2 font-mono text-xs text-app-muted">
                ${statusDot(bk.status_booking === 'Lunas' ? 'ok' : bk.status_booking === 'Batal' ? 'err' : 'warn')}
                <span>${bk.kode_booking}</span>
                <span>·</span>
                <span>${bk.status_booking}</span>
              </div>
              <h1 class="text-2xl font-medium text-app-ink mt-1">${pkg ? pkg.judul : 'Keberangkatan umroh'}</h1>
              <p class="text-xs text-app-sec mt-1">Pendaftar utama: ${state.currentUser.jemaah.nama} · ${bk.jumlah_jemaah} jemaah · Kamar ${bk.tipe_kamar}</p>
            </div>
          </div>

          ${bk.status_booking === 'Menunggu DP' ? `
            <div class="p-4 rounded-xl bg-app-card border hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div class="flex items-center gap-2.5 text-app-ink">
                ${statusDot('warn')}
                <span>Batas penguncian kuota seat 48 jam — unggah bukti transfer DP agar seat tetap terjaga</span>
              </div>
              <button onclick="App.setPortalTab('pembayaran')" class="h-8 px-3 rounded-lg bg-brand text-white font-medium shrink-0 ui-transition">Unggah bukti DP</button>
            </div>
          ` : ''}

          ${portalTab === 'progres' ? `
            <!-- Stat Cards: Pure Numbers & Facts -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button onclick="App.setPortalTab('dokumen')" class="text-left bg-app-card rounded-xl p-5 border hairline hover:bg-app-raised/40 ui-transition">
                <div class="text-xs text-app-muted">Kelengkapan dokumen</div>
                <div class="font-mono text-2xl font-medium text-app-ink tabular-nums mt-2">${allValidCount}/${totalDocsCount}</div>
                <div class="text-xs text-app-sec mt-1">${allValidCount < totalDocsCount ? 'Menunggu kelengkapan' : 'Seluruh berkas valid'}</div>
              </button>
              <div class="bg-app-card rounded-xl p-5 border hairline">
                <div class="text-xs text-app-muted">Status visa</div>
                <div class="text-2xl font-medium text-app-ink mt-2">${visaSummary}</div>
                <div class="text-xs text-app-sec mt-1">Diproses setelah berkas valid</div>
              </div>
              <button onclick="App.setPortalTab('manasik')" class="text-left bg-app-card rounded-xl p-5 border hairline hover:bg-app-raised/40 ui-transition">
                <div class="text-xs text-app-muted">Perlengkapan umroh</div>
                <div class="text-2xl font-medium text-app-ink mt-2">${perlengkapanSummary}</div>
                <div class="text-xs text-app-sec mt-1">Koper, kain ihram/mukena &amp; buku doa</div>
              </button>
              <div class="bg-app-card rounded-xl p-5 border hairline">
                <div class="text-xs text-app-muted">Sisa tagihan</div>
                <div class="font-mono text-2xl font-medium text-app-ink tabular-nums mt-2">${S.formatRp(sisa)}</div>
                <div class="text-xs text-app-sec mt-1">Terbayar ${S.formatRp(paid)}</div>
              </div>
            </div>

            <div class="bg-app-card rounded-xl p-6 border hairline flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div class="space-y-1">
                <div class="text-xs text-app-muted">Jadwal manasik kloter</div>
                <div class="text-base font-medium text-app-ink">${pkg ? pkg.jadwal_manasik : '-'}</div>
              </div>
              <button onclick="App.setPortalTab('pembayaran')" class="h-9 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium self-start md:self-auto ui-transition">Kelola pembayaran</button>
            </div>
          ` : ''}

          ${portalTab === 'pembayaran' ? `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onsubmit="App.submitPayment(event, '${bk.id}')" class="lg:col-span-5 bg-app-card rounded-xl p-5 border hairline space-y-4 h-fit">
                <h3 class="text-base font-medium text-app-ink">Unggah bukti transfer</h3>
                <div class="p-3 rounded-lg bg-app-bg border hairline text-xs text-app-sec space-y-1">
                  <div class="font-medium text-app-ink">Rekening tujuan resmi</div>
                  <div>${BRAND.rekening.join('<br/>')}</div>
                </div>
                <div>
                  <label class="block text-xs text-app-sec mb-1">Jenis pembayaran</label>
                  <select id="pay-jenis" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink">
                    <option value="DP">DP kunci seat</option>
                    <option value="Cicilan">Cicilan bertahap</option>
                    <option value="Pelunasan">Pelunasan akhir</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs text-app-sec mb-1">Nominal transfer (Rp)</label>
                  <input id="pay-nominal" type="number" required min="500000" value="${Math.min(sisa || 5000000, 10000000)}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink tabular-nums" />
                </div>
                <div>
                  <label class="block text-xs text-app-sec mb-1">Rekening penerima</label>
                  <select id="pay-rek" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-xs text-app-ink">
                    ${BRAND.rekening.map((r) => `<option>${r}</option>`).join('')}
                  </select>
                </div>
                <div>
                  <label class="block text-xs text-app-sec mb-1">Nama berkas bukti transfer</label>
                  <input id="pay-file" type="text" required value="bukti_transfer_${Date.now().toString().slice(-4)}.jpg" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-xs text-app-ink" />
                </div>
                <button type="submit" class="w-full h-10 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">Kirim bukti pembayaran</button>
              </form>

              <div class="lg:col-span-7 bg-app-card rounded-xl p-5 border hairline">
                <div class="flex items-center justify-between pb-4 mb-4 border-b hairline">
                  <h3 class="text-base font-medium text-app-ink">Riwayat pembayaran</h3>
                  <span class="font-mono text-xs text-app-sec tabular-nums">Sisa: ${S.formatRp(sisa)}</span>
                </div>
                <div class="divide-y hairline">
                  ${bkPayments.map((p) => {
                    const tone = p.status_verifikasi === 'Diterima' ? 'ok' : p.status_verifikasi === 'Ditolak' ? 'err' : 'warn';
                    return `
                    <div class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div class="space-y-1">
                        <div class="flex items-center gap-2">
                          ${statusDot(tone)}
                          <span class="text-sm font-medium text-app-ink">${p.jenis_bayar}</span>
                          <span class="font-mono text-sm text-app-ink tabular-nums">${S.formatRp(p.nominal)}</span>
                          <span class="text-xs text-app-muted">· ${p.status_verifikasi}</span>
                        </div>
                        <div class="text-xs text-app-muted">${p.tanggal} · ${p.rekening}</div>
                        ${p.catatan ? `<div class="text-xs text-app-sec">Catatan: ${p.catatan}</div>` : ''}
                      </div>
                      ${p.status_verifikasi === 'Diterima' ? `
                        <button onclick="App.openReceiptModal('${p.id}')" class="h-8 px-3 rounded-lg border hairline hover:bg-app-raised text-xs font-medium text-app-ink inline-flex items-center gap-1.5 self-start sm:self-center ui-transition">
                          <span class="material-symbols-outlined text-[16px] text-app-muted">download</span>
                          <span>Kuitansi PDF</span>
                        </button>
                      ` : ''}
                    </div>`;
                  }).join('')}
                </div>
              </div>
            </div>
          ` : ''}

          ${portalTab === 'dokumen' ? `
            <div class="space-y-4">
              ${bk.pilgrims.map((pil) => `
                <div class="bg-app-card rounded-xl p-5 border hairline space-y-4">
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b hairline">
                    <div>
                      <h3 class="text-base font-medium text-app-ink">${pil.nama_lengkap}</h3>
                      <div class="font-mono text-xs text-app-muted tabular-nums mt-0.5">NIK ${pil.nik} · Paspor ${pil.no_paspor} · Visa: ${pil.status_visa}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    ${Object.entries(pil.documents).map(([docName, doc]) => {
                      const tone = doc.status === 'Valid' ? 'ok' : doc.status === 'Perlu Revisi' ? 'err' : doc.status === 'Menunggu Cek' ? 'warn' : 'muted';
                      return `
                      <div class="p-3 rounded-lg bg-app-bg border hairline flex flex-col justify-between gap-3">
                        <div class="space-y-1">
                          <div class="text-xs font-medium text-app-ink">${docName}</div>
                          <div class="flex items-center gap-1.5 text-xs text-app-sec">${statusDot(tone)}<span>${doc.status}</span></div>
                          ${doc.catatan ? `<p class="text-xs text-[#DC2626] leading-snug pt-1">${doc.catatan}</p>` : ''}
                        </div>
                        <button onclick="App.uploadPilgrimDoc('${bk.id}', '${pil.id}', '${docName}')" class="w-full h-8 rounded-md bg-app-card hover:bg-app-raised border hairline text-xs font-medium text-app-ink ui-transition">
                          ${doc.file ? 'Unggah ulang' : 'Unggah berkas'}
                        </button>
                      </div>`;
                    }).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${portalTab === 'manasik' ? `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="bg-app-card rounded-xl p-6 border hairline space-y-3">
                <div class="text-xs text-app-muted">Jadwal bimbingan manasik</div>
                <h3 class="text-lg font-medium text-app-ink">${pkg ? pkg.jadwal_manasik : '-'}</h3>
                <p class="text-xs text-app-sec leading-relaxed">Dilaksanakan secara tatap muka di kantor ${BRAND.alamat} serta daring melalui Zoom bagi jemaah luar kota.</p>
                <button onclick="App.copyText('https://zoom.us/j/84522910912', 'Tautan Zoom manasik disalin')" class="h-9 px-3.5 rounded-lg border hairline hover:bg-app-raised text-xs font-medium text-app-ink inline-flex items-center gap-2 ui-transition">
                  <span class="material-symbols-outlined text-[16px] text-app-muted">content_copy</span>
                  <span>Salin tautan Zoom</span>
                </button>
              </div>
              <div class="bg-app-card rounded-xl p-6 border hairline space-y-3">
                <div class="flex items-center gap-2 text-xs text-app-sec">
                  ${statusDot(perlengkapanSummary === 'Diterima' ? 'ok' : 'warn')}
                  <span>Status perlengkapan: ${perlengkapanSummary}</span>
                </div>
                <h3 class="text-lg font-medium text-app-ink">Koper bagasi, kabin, kain ihram/mukena, dan buku doa</h3>
                <p class="text-xs text-app-sec leading-relaxed">Diserahkan saat pelaksanaan manasik atau dikirimkan ke alamat rumah jemaah sebelum keberangkatan.</p>
                ${perlengkapanSummary !== 'Diterima' ? `
                  <button onclick="App.confirmGearReceived('${bk.id}')" class="h-9 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">
                    Konfirmasi perlengkapan diterima
                  </button>
                ` : `<div class="text-xs text-app-muted">Telah dikonfirmasi diterima oleh jemaah</div>`}
              </div>
            </div>
          ` : ''}

          ${portalTab === 'profil' ? `
            <form onsubmit="App.saveJemaahProfile(event)" class="bg-app-card rounded-xl p-6 border hairline max-w-xl space-y-4">
              <h3 class="text-base font-medium text-app-ink">Profil akun jemaah</h3>
              <div>
                <label class="block text-xs text-app-sec mb-1">Nama lengkap</label>
                <input id="prof-nama" required value="${state.currentUser.jemaah.nama}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" />
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs text-app-sec mb-1">Email</label>
                  <input id="prof-email" required type="email" value="${state.currentUser.jemaah.email}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" />
                </div>
                <div>
                  <label class="block text-xs text-app-sec mb-1">Nomor WhatsApp</label>
                  <input id="prof-wa" required value="${state.currentUser.jemaah.no_wa}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink tabular-nums" />
                </div>
              </div>
              <button type="submit" class="h-9 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">Simpan perubahan</button>
            </form>
          ` : ''}
        </section>
      </div>
    `;
  }

  function openReceiptModal(payId) {
    const p = state.payments.find((x) => x.id === payId);
    if (!p) return;
    openModal(`
      <div id="receipt-printable" class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-float border hairline space-y-5">
        <div class="flex items-start justify-between border-b hairline pb-4">
          <div>
            <div class="text-base font-medium text-app-ink">Kuitansi pembayaran resmi</div>
            <div class="font-mono text-xs text-app-muted mt-0.5">Yalla Tour &amp; Travel · ${BRAND.izin}</div>
          </div>
          <div class="flex items-center gap-1.5 text-xs text-app-ink font-medium">${statusDot('ok')}<span>Terverifikasi</span></div>
        </div>
        <div class="space-y-2.5 text-xs">
          <div class="flex justify-between"><span class="text-app-muted">Nomor kuitansi</span><span class="font-mono text-app-ink">KWT-${p.id.toUpperCase()}</span></div>
          <div class="flex justify-between"><span class="text-app-muted">Kode booking</span><span class="font-mono text-app-ink">${p.kode_booking}</span></div>
          <div class="flex justify-between"><span class="text-app-muted">Jemaah</span><span class="font-medium text-app-ink">${p.nama_jemaah}</span></div>
          <div class="flex justify-between"><span class="text-app-muted">Jenis pembayaran</span><span class="text-app-ink">${p.jenis_bayar}</span></div>
          <div class="flex justify-between gap-4"><span class="text-app-muted">Rekening</span><span class="text-app-ink text-right">${p.rekening}</span></div>
          <div class="flex justify-between"><span class="text-app-muted">Tanggal verifikasi</span><span class="font-mono text-app-ink">${p.tanggal}</span></div>
          <div class="flex justify-between pt-3 border-t hairline text-sm"><span class="font-medium text-app-ink">Nominal diterima</span><span class="font-mono font-medium text-brand tabular-nums">${S.formatRp(p.nominal)}</span></div>
        </div>
        <div class="flex gap-2 pt-2 print:hidden">
          <button onclick="window.print()" class="flex-1 h-9 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">Cetak / simpan PDF</button>
          <button onclick="App.closeModal()" class="h-9 px-4 rounded-lg bg-app-raised text-app-ink text-xs font-medium ui-transition">Tutup</button>
        </div>
      </div>
    `);
  }

  // =========================================================================
  // 7. DASHBOARD AGEN / RESELLER (PRD 5.5)
  // =========================================================================
  function renderAgenDashboard() {
    const agen = state.currentUser.agen;
    const myComs = state.commissions.filter((c) => c.agent_code === agen.ref_code);
    const tertunda = myComs.filter((c) => c.status_komisi === 'Tertunda').reduce((a, c) => a + c.nominal, 0);
    const tersedia = myComs.filter((c) => c.status_komisi === 'Tersedia').reduce((a, c) => a + c.nominal, 0);
    const withdrawn = state.payouts.filter((p) => p.agent_code === agen.ref_code && p.status !== 'Ditolak').reduce((a, p) => a + p.nominal, 0);
    const saldoTarik = Math.max(0, tersedia - withdrawn);
    const refUrl = `${window.location.origin}${window.location.pathname}?ref=${agen.ref_code}`;

    return `
      <section class="max-w-[1440px] mx-auto px-6 lg:px-8 py-8 space-y-6">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="font-mono text-xs text-app-muted">Kemitraan agen · Kode ${agen.ref_code}</div>
            <h1 class="text-2xl font-medium text-app-ink mt-0.5">${agen.nama}</h1>
          </div>
          <button onclick="App.openBookingModal('pkg-2702-ramadhan', 'Quad', true)" class="h-9 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium inline-flex items-center gap-2 self-start ui-transition">
            <span class="material-symbols-outlined text-[16px]">person_add</span>
            <span>Daftarkan jemaah baru</span>
          </button>
        </div>

        <div class="bg-app-card rounded-xl p-5 border hairline flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="text-xs text-app-muted">Tautan referral unik (tersimpan otomatis 30 hari di browser calon jemaah)</div>
            <div class="font-mono text-sm text-app-ink mt-1 break-all">${refUrl}</div>
          </div>
          <div class="flex gap-2 shrink-0">
            <button onclick="App.copyText('${refUrl}', 'Tautan referral disalin')" class="h-9 px-3.5 rounded-lg bg-app-raised hover:bg-app-raised/70 text-app-ink text-xs font-medium ui-transition">Salin tautan</button>
            <a href="https://wa.me/?text=${encodeURIComponent('Jadwal resmi umroh keluarga Yalla Tour & Travel Cilegon: ' + refUrl)}" target="_blank" rel="noopener" class="btn-press h-9 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium inline-flex items-center ui-transition">Bagikan WhatsApp</a>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-app-card rounded-xl p-5 border hairline">
            <div class="text-xs text-app-muted">Komisi tertunda (jemaah baru DP)</div>
            <div class="font-mono text-2xl font-medium text-app-ink tabular-nums mt-2">${S.formatRp(tertunda)}</div>
          </div>
          <div class="bg-app-card rounded-xl p-5 border hairline">
            <div class="text-xs text-app-muted">Komisi terverifikasi (jemaah lunas)</div>
            <div class="font-mono text-2xl font-medium text-app-ink tabular-nums mt-2">${S.formatRp(tersedia)}</div>
          </div>
          <div class="bg-app-card rounded-xl p-5 border hairline flex items-center justify-between gap-3">
            <div>
              <div class="text-xs text-app-muted">Saldo dapat dicairkan</div>
              <div class="font-mono text-2xl font-medium text-brand tabular-nums mt-2">${S.formatRp(saldoTarik)}</div>
            </div>
            <button onclick="App.requestPayout(${saldoTarik})" class="h-9 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">Ajukan tarik</button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div class="lg:col-span-8 bg-app-card rounded-xl p-5 border hairline">
            <h3 class="text-base font-medium text-app-ink pb-3 mb-3 border-b hairline">Daftar jemaah referral</h3>
            <div class="divide-y hairline">
              ${myComs.map((c) => `
                <div class="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div class="text-sm font-medium text-app-ink">${c.nama_jemaah} <span class="font-mono text-xs text-app-muted ml-1">${c.kode_booking}</span></div>
                    <div class="text-xs text-app-sec">${c.paket}</div>
                  </div>
                  <div class="text-right">
                    <div class="font-mono text-sm font-medium text-app-ink tabular-nums">${S.formatRp(c.nominal)}</div>
                    <div class="inline-flex items-center gap-1.5 text-xs text-app-muted">${statusDot(c.status_komisi === 'Tersedia' ? 'ok' : c.status_komisi === 'Dibatalkan' ? 'err' : 'warn')}<span>${c.status_komisi}</span></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="lg:col-span-4 bg-app-card rounded-xl p-5 border hairline space-y-5">
            <div>
              <h3 class="text-base font-medium text-app-ink pb-3 mb-3 border-b hairline">Riwayat pencairan</h3>
              <div class="space-y-2">
                ${state.payouts.filter((p) => p.agent_code === agen.ref_code).map((p) => `
                  <div class="p-3 rounded-lg bg-app-bg border hairline text-xs">
                    <div class="flex justify-between font-medium text-app-ink">
                      <span class="font-mono tabular-nums">${S.formatRp(p.nominal)}</span>
                      <span>${p.status}</span>
                    </div>
                    <div class="text-app-muted mt-1">${p.tanggal} · ${p.info_rekening}</div>
                  </div>
                `).join('')}
              </div>
            </div>

            <form onsubmit="App.saveAgenBank(event)" class="pt-4 border-t hairline space-y-2.5">
              <label class="block text-xs font-medium text-app-ink">Rekening pencairan komisi</label>
              <input id="agen-bank-input" required value="${agen.bank}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-xs text-app-ink" />
              <button type="submit" class="w-full h-9 rounded-lg bg-app-raised hover:bg-app-raised/70 text-app-ink text-xs font-medium ui-transition">Simpan rekening</button>
            </form>
          </div>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // 8. WORKSPACE CS & ADMIN (240px Sidebar + Graphite Neutral + Zero Emoji)
  // =========================================================================
  function renderOpsDashboard() {
    const isAdmin = state.currentRole === 'admin';
    const pendingPay = state.payments.filter((p) => p.status_verifikasi === 'Menunggu');
    const totalOmzet = state.payments.filter((p) => p.status_verifikasi === 'Diterima').reduce((a, p) => a + p.nominal, 0);
    const pendingDocs = state.bookings.flatMap((b) => b.pilgrims).reduce((a, pil) => a + Object.values(pil.documents).filter((d) => d.status === 'Menunggu Cek' || d.status === 'Perlu Revisi').length, 0);

    const opsMenu = [
      { group: 'Operasional harian', items: [
        { id: 'pembayaran', icon: 'payments', label: 'Verifikasi pembayaran', count: pendingPay.length },
        { id: 'dokumen', icon: 'fact_check', label: 'Dokumen & status visa', count: pendingDocs },
        { id: 'kloter', icon: 'groups', label: 'Jemaah per kloter' }
      ]},
      ...(isAdmin ? [{
        group: 'Pengelolaan website & agen',
        items: [
          { id: 'paket', icon: 'sell', label: 'Edit harga & paket' },
          { id: 'galeri', icon: 'photo_library', label: 'Foto jemaah & galeri' },
          { id: 'pengaturan', icon: 'tune', label: 'Kontak, WA & cadangan' },
          { id: 'payout', icon: 'account_balance', label: 'Pencairan komisi agen' },
          { id: 'users', icon: 'manage_accounts', label: 'Akun staf & agen' }
        ]
      }] : [])
    ];

    return `
      <div class="max-w-[1440px] mx-auto px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <!-- Dense 240px Sidebar (36px rows, 4px gap, 24px above / 8px below group labels) -->
        <aside class="lg:col-span-3 xl:col-span-2">
          <div class="text-sm font-medium text-app-ink mb-1">${isAdmin ? 'Panel Admin' : 'Ruang Kerja CS'}</div>
          <div class="text-xs text-app-muted mb-4">${isAdmin ? 'Pengelolaan penuh' : 'Verifikasi harian'}</div>

          ${opsMenu.map((grp, gi) => `
            <div class="${gi > 0 ? 'mt-6' : ''}">
              <div class="text-xs text-app-muted mb-2 px-3">${grp.group}</div>
              <nav class="space-y-1">
                ${grp.items.map((t) => `
                  <button onclick="App.setOpsTab('${t.id}')" class="w-full h-9 px-3 rounded-lg text-xs font-medium flex items-center justify-between gap-2 ui-transition ${opsTab === t.id ? 'bg-app-raised text-app-ink border hairline' : 'text-app-sec hover:bg-app-raised/60 hover:text-app-ink'}">
                    <span class="flex items-center gap-2 min-w-0">
                      <span class="material-symbols-outlined text-[16px] text-app-muted w-4 shrink-0">${t.icon}</span>
                      <span class="truncate">${t.label}</span>
                    </span>
                    ${t.count ? `<span class="font-mono text-xs text-app-muted tabular-nums">${t.count}</span>` : ''}
                  </button>
                `).join('')}
              </nav>
            </div>
          `).join('')}
        </aside>

        <!-- Main Workspace Content -->
        <section data-workspace-panel class="lg:col-span-9 xl:col-span-10 space-y-6">
          <!-- Executive Owner / CS Welcome Banner -->
          <div class="relative overflow-hidden rounded-2xl bg-brand-deep text-white p-6 sm:p-8 border border-white/10 shadow-float">
            <div class="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-brand/60 to-transparent pointer-events-none"></div>
            <div class="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div class="space-y-3 max-w-2xl">
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/10 border border-white/15 font-mono text-xs text-[#E7F2EC]">
                  <span class="w-1.5 h-1.5 rounded-full bg-[#4CC38A]"></span>
                  <span>${isAdmin ? 'Executive Owner Dashboard' : 'Operational CS Workspace'} · ${BRAND.izin}</span>
                </div>
                <h1 class="font-display font-bold text-2xl sm:text-3xl text-white leading-tight">
                  ${isAdmin ? 'Selamat Datang, Owner Yalla Tour & Travel' : 'Ruang Kerja Operasional Harian'}
                </h1>
                <p class="text-xs sm:text-sm text-[#E7F2EC]/80 leading-relaxed">
                  Pantau performa kloter 2026–2027, antrean verifikasi transfer, validasi paspor jemaah, serta pengelolaan harga &amp; galeri dalam satu kendali terpusat.
                </p>
              </div>
              <div class="flex flex-wrap gap-2.5 shrink-0">
                ${isAdmin ? `
                  <button onclick="App.openPackageFormModal()" class="h-10 px-4 rounded-lg bg-[#FDFBF7] hover:bg-[#ECE7DC] text-paper-ink text-xs font-medium inline-flex items-center gap-2 ui-transition">
                    <span class="material-symbols-outlined text-[16px]">add</span>
                    <span>Tambah Kloter</span>
                  </button>
                  <button onclick="App.setOpsTab('galeri')" class="h-10 px-4 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-medium inline-flex items-center gap-2 ui-transition">
                    <span class="material-symbols-outlined text-[16px]">photo_library</span>
                    <span>Upload Foto Jemaah</span>
                  </button>
                ` : ''}
                <button onclick="App.navigate('home')" class="h-10 px-4 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-medium inline-flex items-center gap-2 ui-transition">
                  <span class="material-symbols-outlined text-[16px]">open_in_new</span>
                  <span>Lihat Web Publik</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Executive KPI Row: Pure Numbers, Tabular Figures, Icon Badges -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-app-card rounded-xl p-5 border hairline shadow-subtle flex items-start justify-between gap-3">
              <div>
                <div class="text-xs text-app-muted">Booking terdaftar</div>
                <div class="font-mono text-2xl font-medium text-app-ink tabular-nums mt-2">${state.bookings.length}</div>
                <div class="text-xs text-app-sec mt-1">${state.bookings.reduce((a, b) => a + b.jumlahJemaah || a + b.jumlah_jemaah, 0)} jemaah aktif</div>
              </div>
              <span class="w-9 h-9 rounded-lg bg-brand-tint text-brand flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[18px]">groups</span></span>
            </div>
            <div class="bg-app-card rounded-xl p-5 border hairline shadow-subtle flex items-start justify-between gap-3">
              <div>
                <div class="text-xs text-app-muted">Antrean verifikasi bayar</div>
                <div class="font-mono text-2xl font-medium text-app-ink tabular-nums mt-2">${pendingPay.length}</div>
                <div class="text-xs text-app-sec mt-1">${pendingPay.length > 0 ? 'Perlu cek mutasi' : 'Semua terverifikasi'}</div>
              </div>
              <span class="w-9 h-9 rounded-lg bg-app-raised text-app-sec flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[18px]">payments</span></span>
            </div>
            <div class="bg-app-card rounded-xl p-5 border hairline shadow-subtle flex items-start justify-between gap-3">
              <div>
                <div class="text-xs text-app-muted">Berkas perlu perhatian</div>
                <div class="font-mono text-2xl font-medium text-app-ink tabular-nums mt-2">${pendingDocs}</div>
                <div class="text-xs text-app-sec mt-1">KTP, KK, Paspor &amp; Foto</div>
              </div>
              <span class="w-9 h-9 rounded-lg bg-app-raised text-app-sec flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[18px]">fact_check</span></span>
            </div>
            ${isAdmin ? `
              <div class="bg-app-card rounded-xl p-5 border hairline shadow-subtle flex items-start justify-between gap-3">
                <div>
                  <div class="text-xs text-app-muted">Omzet terverifikasi</div>
                  <div class="font-mono text-xl font-medium text-brand tabular-nums mt-2">${S.formatRp(totalOmzet)}</div>
                  <div class="text-xs text-app-sec mt-1">Dana masuk valid</div>
                </div>
                <span class="w-9 h-9 rounded-lg bg-brand-tint text-brand flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[18px]">account_balance_wallet</span></span>
              </div>
            ` : `
              <div class="bg-app-card rounded-xl p-5 border hairline shadow-subtle flex items-start justify-between gap-3">
                <div>
                  <div class="text-xs text-app-muted">Kloter aktif dibuka</div>
                  <div class="font-mono text-2xl font-medium text-app-ink tabular-nums mt-2">${state.packages.filter(isOpen).length}</div>
                  <div class="text-xs text-app-sec mt-1">Jadwal 2026–2027</div>
                </div>
                <span class="w-9 h-9 rounded-lg bg-brand-tint text-brand flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[18px]">calendar_month</span></span>
              </div>
            `}
          </div>

          ${isAdmin && opsTab === 'paket' ? `
            <div class="bg-app-card rounded-xl p-6 border hairline space-y-5">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b hairline">
                <div>
                  <h2 class="text-lg font-medium text-app-ink">Daftar harga &amp; jadwal paket umroh</h2>
                  <p class="text-xs text-app-sec mt-0.5">Ubah nominal langsung pada kolom harga atau klik Edit detail untuk memperbarui hotel, maskapai, bulan, dan foto sampul</p>
                </div>
                <div class="flex gap-2 shrink-0">
                  <button onclick="App.navigate('home'); setTimeout(() => App.goSection('jadwal'), 80)" class="h-9 px-3.5 rounded-lg border hairline hover:bg-app-raised text-xs font-medium text-app-ink ui-transition">Lihat di beranda</button>
                  <button onclick="App.openPackageFormModal()" class="h-9 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">Tambah kloter</button>
                </div>
              </div>

              <div class="divide-y hairline">
                ${state.packages.map((p) => {
                  const hasBooking = state.bookings.some((b) => b.package_id === p.id);
                  const dotTone = p.status === 'aktif' ? 'ok' : p.status === 'berangkat' ? 'warn' : 'muted';
                  return `
                    <div class="py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                      <div class="flex items-center gap-4 min-w-0">
                        <img src="${p.gambar}" alt="" class="w-14 h-14 rounded-lg object-cover shrink-0 border hairline bg-app-raised" />
                        <div class="min-w-0">
                          <div class="flex flex-wrap items-center gap-2">
                            ${statusDot(dotTone)}
                            <span class="font-mono text-xs text-app-muted">${p.bulan_label}</span>
                            <span class="text-sm font-medium text-app-ink">${p.judul}</span>
                            ${p.unggulan ? `<span class="px-2 py-0.5 rounded-md bg-brand-tint text-brand text-xs font-medium">Unggulan</span>` : ''}
                          </div>
                          <div class="text-xs text-app-sec mt-1">${p.maskapai} · Makkah: ${p.hotel_makkah} · Madinah: ${p.hotel_madinah} · Terisi ${p.kuota_terisi}/${p.kuota_total}</div>
                        </div>
                      </div>

                      <div class="flex flex-wrap items-center gap-2 shrink-0">
                        <div class="flex items-center gap-1.5 h-9 px-2.5 rounded-lg bg-app-bg border hairline">
                          <span class="font-mono text-xs text-app-muted">Rp</span>
                          <input id="qp-${p.id}" type="number" step="100000" value="${p.harga_quad}" class="w-28 bg-transparent font-mono text-xs font-medium text-app-ink tabular-nums focus:outline-none" />
                          <button onclick="App.quickSavePrice('${p.id}')" class="h-6 px-2.5 rounded-md bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">Simpan</button>
                        </div>
                        <button onclick="App.openPackageFormModal('${p.id}')" class="h-9 px-3 rounded-lg border hairline hover:bg-app-raised text-xs font-medium text-app-ink ui-transition">Edit detail</button>
                        <button onclick="App.togglePackageStatus('${p.id}')" class="h-9 px-3 rounded-lg border hairline hover:bg-app-raised text-xs text-app-sec ui-transition">
                          ${p.status === 'aktif' ? 'Arsipkan' : 'Aktifkan'}
                        </button>
                        ${!hasBooking ? `<button onclick="App.deletePackage('${p.id}')" class="h-9 px-3 rounded-lg text-xs text-[#DC2626] hover:bg-red-50 ui-transition">Hapus</button>` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          ${isAdmin && opsTab === 'galeri' ? `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onsubmit="App.submitNewGalleryPhotos(event)" class="lg:col-span-5 bg-app-card rounded-xl p-5 border hairline space-y-4 h-fit">
                <div>
                  <h2 class="text-base font-medium text-app-ink">Unggah foto jemaah &amp; dokumentasi</h2>
                  <p class="text-xs text-app-sec mt-0.5">Pilih satu atau beberapa foto dari perangkat. Gambar otomatis diperkecil agar halaman tetap ringan</p>
                </div>

                <label class="block p-5 rounded-xl border border-dashed border-app-muted/40 bg-app-bg hover:bg-app-raised/60 text-center cursor-pointer ui-transition">
                  <span class="material-symbols-outlined text-app-muted">upload</span>
                  <span class="block text-xs font-medium text-app-ink mt-1.5">Pilih berkas foto dari perangkat</span>
                  <span id="gal-file-count" class="block text-xs text-app-muted mt-1">Format JPG, PNG, atau WebP</span>
                  <input id="gal-files" type="file" accept="image/*" multiple onchange="App.previewGalleryFiles(this)" class="hidden" />
                </label>

                <div>
                  <label class="block text-xs text-app-sec mb-1">Atau tautan URL gambar (opsional)</label>
                  <input id="gal-url" type="text" placeholder="https://..." class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-xs text-app-ink" />
                </div>

                <div>
                  <label class="block text-xs text-app-sec mb-1">Kategori album</label>
                  <select id="gal-kat" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink">
                    <option value="Jemaah">Jemaah</option>
                    <option value="Manasik">Manasik</option>
                    <option value="Makkah">Makkah</option>
                    <option value="Madinah">Madinah</option>
                    <option value="Ibadah">Ibadah</option>
                    <option value="Brosur">Brosur</option>
                  </select>
                </div>

                <div>
                  <label class="block text-xs text-app-sec mb-1">Keterangan foto</label>
                  <input id="gal-cap" required type="text" placeholder="Contoh: Rombongan jemaah Cilegon di pelataran Masjid Nabawi" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" />
                </div>

                <button type="submit" class="w-full h-10 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">
                  Tambahkan ke galeri
                </button>
              </form>

              <div class="lg:col-span-7 bg-app-card rounded-xl p-5 border hairline">
                <div class="flex items-center justify-between pb-4 mb-4 border-b hairline">
                  <h3 class="text-base font-medium text-app-ink">Koleksi galeri (${state.gallery.length})</h3>
                  <button onclick="App.navigate('home'); setTimeout(() => App.goSection('galeri'), 80)" class="text-xs font-medium text-brand hover:underline">Lihat di beranda</button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  ${state.gallery.map((g) => `
                    <div class="p-3 rounded-lg bg-app-bg border hairline flex gap-3 items-center">
                      <img src="${g.img}" alt="" class="w-16 h-16 rounded-md object-cover shrink-0 border hairline" />
                      <div class="flex-1 min-w-0">
                        <div class="text-xs text-app-muted">${g.kategori}</div>
                        <div class="text-xs font-medium text-app-ink mt-0.5 truncate" title="${g.caption}">${g.caption}</div>
                        <div class="flex gap-2 mt-2">
                          <button onclick="App.editGalleryItem('${g.id}')" class="h-7 px-2.5 rounded-md bg-app-card border hairline text-xs text-app-ink hover:bg-app-raised ui-transition">Ubah teks</button>
                          <button onclick="App.deleteGalleryItem('${g.id}')" class="h-7 px-2.5 rounded-md text-xs text-[#DC2626] hover:bg-red-50 ui-transition">Hapus</button>
                        </div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          ` : ''}

          ${isAdmin && opsTab === 'pengaturan' ? `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onsubmit="App.saveBrandSettings(event)" class="lg:col-span-8 bg-app-card rounded-xl p-6 border hairline space-y-4">
                <h2 class="text-base font-medium text-app-ink pb-3 border-b hairline">Identitas kantor, WhatsApp, rekening &amp; kanal sosial</h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div><label class="block text-app-sec mb-1">Subjudul brand</label><input id="br-tagline" required value="${BRAND.tagline}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" /></div>
                  <div><label class="block text-app-sec mb-1">Nomor SK PPIU</label><input id="br-izin" required value="${BRAND.izin}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink" /></div>
                  <div><label class="block text-app-sec mb-1">Nomor hotline tampil</label><input id="br-hotline" required value="${BRAND.hotline}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink tabular-nums" /></div>
                  <div><label class="block text-app-sec mb-1">Nomor tujuan WhatsApp (628...)</label><input id="br-wa" required value="${BRAND.wa}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink tabular-nums" /></div>
                </div>
                <div class="text-xs">
                  <label class="block text-app-sec mb-1">Alamat kantor</label>
                  <input id="br-alamat" required value="${BRAND.alamat}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" />
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div><label class="block text-app-sec mb-1">Akun media sosial</label><input id="br-handle" required value="${BRAND.sosmed.handle}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink" /></div>
                  <div><label class="block text-app-sec mb-1">URL Instagram</label><input id="br-ig" required value="${BRAND.sosmed.instagram}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" /></div>
                  <div><label class="block text-app-sec mb-1">URL TikTok</label><input id="br-tt" required value="${BRAND.sosmed.tiktok}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" /></div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div><label class="block text-app-sec mb-1">Rekening pembayaran 1</label><input id="br-rek1" required value="${BRAND.rekening[0] || ''}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" /></div>
                  <div><label class="block text-app-sec mb-1">Rekening pembayaran 2</label><input id="br-rek2" value="${BRAND.rekening[1] || ''}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" /></div>
                </div>
                <button type="submit" class="h-10 px-5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">Simpan pengaturan</button>
              </form>

              <div class="lg:col-span-4 bg-app-card rounded-xl p-6 border hairline space-y-4 h-fit">
                <h3 class="text-base font-medium text-app-ink">Cadangan data (.json)</h3>
                <p class="text-xs text-app-sec leading-relaxed">Unduh salinan seluruh jadwal, perubahan harga, dan foto galeri untuk disimpan atau dipulihkan kembali.</p>
                <div class="space-y-2">
                  <button onclick="App.exportSiteDataJson()" class="w-full h-9 px-4 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium flex items-center justify-center gap-2 ui-transition">
                    <span class="material-symbols-outlined text-[16px]">download</span>
                    <span>Unduh cadangan data</span>
                  </button>
                  <label class="w-full h-9 px-4 rounded-lg bg-app-raised hover:bg-app-raised/70 text-app-ink text-xs font-medium flex items-center justify-center gap-2 cursor-pointer ui-transition">
                    <span class="material-symbols-outlined text-[16px] text-app-muted">upload_file</span>
                    <span>Pulihkan dari berkas</span>
                    <input type="file" accept=".json,application/json" onchange="App.importSiteDataJson(this)" class="hidden" />
                  </label>
                </div>
              </div>
            </div>
          ` : ''}

          ${opsTab === 'pembayaran' ? `
            <div class="bg-app-card rounded-xl p-6 border hairline">
              <h2 class="text-base font-medium text-app-ink pb-4 mb-2 border-b hairline">Verifikasi bukti transfer</h2>
              <div class="divide-y hairline">
                ${state.payments.map((p) => {
                  const tone = p.status_verifikasi === 'Diterima' ? 'ok' : p.status_verifikasi === 'Ditolak' ? 'err' : 'warn';
                  return `
                  <div class="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div class="space-y-1">
                      <div class="flex flex-wrap items-center gap-2 text-sm">
                        ${statusDot(tone)}
                        <span class="font-medium text-app-ink">${p.nama_jemaah}</span>
                        <span class="text-app-sec">· ${p.jenis_bayar}</span>
                        <span class="font-mono font-medium text-app-ink tabular-nums">${S.formatRp(p.nominal)}</span>
                      </div>
                      <div class="font-mono text-xs text-app-muted">${p.kode_booking} · ${p.rekening} · ${p.bukti_url}</div>
                      ${p.catatan ? `<div class="text-xs text-app-sec">Catatan: ${p.catatan}</div>` : ''}
                      ${p.audit_log ? `<div class="text-xs text-[#B45309]">Audit Admin: ${p.audit_log}</div>` : ''}
                    </div>
                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                      ${p.status_verifikasi === 'Menunggu' ? `
                        <button onclick="App.verifyPayment('${p.id}', 'Diterima')" class="h-8 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">Terima</button>
                        <button onclick="App.verifyPayment('${p.id}', 'Ditolak')" class="h-8 px-3.5 rounded-lg border hairline text-[#DC2626] hover:bg-red-50 text-xs font-medium ui-transition">Tolak</button>
                      ` : `
                        <span class="text-xs text-app-muted">${p.status_verifikasi}</span>
                        ${p.status_verifikasi === 'Diterima' && isAdmin ? `
                          <button onclick="App.auditCorrectPayment('${p.id}')" class="h-8 px-3 rounded-lg border hairline hover:bg-app-raised text-xs font-medium text-app-ink ui-transition">Koreksi audit</button>
                        ` : p.status_verifikasi === 'Diterima' ? `<span class="text-xs text-app-muted">· Terkunci bagi CS</span>` : ''}
                      `}
                    </div>
                  </div>`;
                }).join('')}
              </div>
            </div>
          ` : ''}

          ${opsTab === 'dokumen' ? `
            <div class="space-y-4">
              ${state.bookings.map((bk) => bk.pilgrims.map((pil) => {
                const readyVisa = S.allDocsValid(pil);
                return `
                  <div class="bg-app-card rounded-xl p-5 border hairline space-y-4">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b hairline">
                      <div>
                        <div class="text-sm font-medium text-app-ink">${pil.nama_lengkap} <span class="font-mono text-xs text-app-muted ml-1">${bk.kode_booking}</span></div>
                        <div class="text-xs text-app-sec mt-0.5">Visa: ${pil.status_visa} · Perlengkapan: ${pil.status_perlengkapan}</div>
                      </div>
                      <div class="flex flex-wrap items-center gap-2">
                        <select onchange="App.updatePilgrimVisa('${bk.id}', '${pil.id}', this.value)" class="h-8 px-2.5 rounded-lg bg-app-bg border hairline text-xs text-app-ink">
                          <option value="Belum" ${pil.status_visa === 'Belum' ? 'selected' : ''}>Visa: Belum</option>
                          <option value="Diajukan" ${pil.status_visa === 'Diajukan' ? 'selected' : ''}>Visa: Diajukan ${readyVisa ? '' : '(berkas belum lengkap)'}</option>
                          <option value="Terbit" ${pil.status_visa === 'Terbit' ? 'selected' : ''}>Visa: Terbit</option>
                        </select>
                        <select onchange="App.updatePilgrimGear('${bk.id}', '${pil.id}', this.value)" class="h-8 px-2.5 rounded-lg bg-app-bg border hairline text-xs text-app-ink">
                          <option value="Belum Diambil" ${pil.status_perlengkapan === 'Belum Diambil' ? 'selected' : ''}>Perlengkapan: Belum diambil</option>
                          <option value="Dikirim" ${pil.status_perlengkapan === 'Dikirim' ? 'selected' : ''}>Perlengkapan: Dikirim</option>
                          <option value="Diterima" ${pil.status_perlengkapan === 'Diterima' ? 'selected' : ''}>Perlengkapan: Diterima</option>
                        </select>
                      </div>
                    </div>
                    <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      ${Object.entries(pil.documents).map(([dn, doc]) => {
                        const tone = doc.status === 'Valid' ? 'ok' : doc.status === 'Perlu Revisi' ? 'err' : 'warn';
                        return `
                        <div class="p-3 rounded-lg bg-app-bg border hairline text-xs space-y-2">
                          <div class="font-medium text-app-ink">${dn}</div>
                          <div class="flex items-center gap-1.5 text-app-sec">${statusDot(tone)}<span>${doc.status}</span></div>
                          <div class="flex gap-1.5 pt-1">
                            <button onclick="App.verifyDoc('${bk.id}', '${pil.id}', '${dn}', 'Valid')" class="flex-1 h-7 rounded-md bg-brand text-white text-xs font-medium ui-transition">Valid</button>
                            <button onclick="App.verifyDoc('${bk.id}', '${pil.id}', '${dn}', 'Perlu Revisi')" class="flex-1 h-7 rounded-md border hairline bg-app-card text-[#DC2626] text-xs font-medium ui-transition">Revisi</button>
                          </div>
                        </div>`;
                      }).join('')}
                    </div>
                  </div>
                `;
              }).join('')).join('')}
            </div>
          ` : ''}

          ${opsTab === 'kloter' ? `
            <div class="bg-app-card rounded-xl p-6 border hairline">
              <h2 class="text-base font-medium text-app-ink pb-4 mb-2 border-b hairline">Pemantauan pelunasan &amp; manasik per kloter</h2>
              <div class="divide-y hairline">
                ${state.bookings.map((bk) => {
                  const pkg = state.packages.find((p) => p.id === bk.package_id);
                  const sisa = Math.max(0, bk.total_harga - S.getBookingPaidTotal(state, bk.id));
                  const waMsg = encodeURIComponent(`Assalamualaikum ${bk.pilgrims[0].nama_lengkap}, pengingat dari Yalla Tour & Travel untuk kode booking ${bk.kode_booking} (${pkg ? pkg.judul : ''}), sisa tagihan saat ini ${S.formatRp(sisa)}`);
                  return `
                    <div class="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div class="space-y-1">
                        <div class="text-sm font-medium text-app-ink">${bk.pilgrims.map((x) => x.nama_lengkap).join(', ')} <span class="font-mono text-xs text-app-muted ml-1">${bk.kode_booking}</span></div>
                        <div class="text-xs text-app-sec">${pkg ? pkg.judul : ''} · ${bk.status_booking} · Sisa tagihan <span class="font-mono tabular-nums">${S.formatRp(sisa)}</span></div>
                        <div class="text-xs text-app-muted">Manasik: ${pkg ? pkg.jadwal_manasik : '-'}</div>
                      </div>
                      <div class="flex flex-wrap gap-2 shrink-0">
                        <a href="https://wa.me/6281234567890?text=${waMsg}" target="_blank" rel="noopener" class="btn-press h-8 px-3 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium inline-flex items-center gap-1.5 ui-transition">
                          ${icon('wa', 'w-3.5 h-3.5')}
                          <span>Pengingat WA</span>
                        </a>
                        ${pkg ? `<button onclick="App.editManasik('${pkg.id}')" class="h-8 px-3 rounded-lg border hairline hover:bg-app-raised text-xs font-medium text-app-ink ui-transition">Jadwal manasik</button>` : ''}
                        ${isAdmin && bk.status_booking !== 'Batal' ? `<button onclick="App.cancelRefundBooking('${bk.id}')" class="h-8 px-3 rounded-lg border hairline text-[#DC2626] hover:bg-red-50 text-xs font-medium ui-transition">Batalkan</button>` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          ${isAdmin && opsTab === 'payout' ? `
            <div class="bg-app-card rounded-xl p-6 border hairline">
              <h2 class="text-base font-medium text-app-ink pb-4 mb-2 border-b hairline">Persetujuan pencairan komisi agen</h2>
              <div class="divide-y hairline">
                ${state.payouts.map((po) => `
                  <div class="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div class="text-sm font-medium text-app-ink">${po.nama_agen} <span class="font-mono text-xs text-app-muted">${po.agent_code}</span> · <span class="font-mono tabular-nums">${S.formatRp(po.nominal)}</span></div>
                      <div class="text-xs text-app-muted mt-0.5">${po.info_rekening} · ${po.tanggal}</div>
                    </div>
                    <div class="flex gap-2">
                      ${po.status === 'Menunggu' ? `
                        <button onclick="App.processPayout('${po.id}', 'Selesai')" class="h-8 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium ui-transition">Setujui transfer</button>
                        <button onclick="App.processPayout('${po.id}', 'Ditolak')" class="h-8 px-3.5 rounded-lg border hairline text-[#DC2626] hover:bg-red-50 text-xs font-medium ui-transition">Tolak</button>
                      ` : `<span class="text-xs text-app-muted">${po.status}</span>`}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${isAdmin && opsTab === 'users' ? `
            <div class="bg-app-card rounded-xl p-6 border hairline">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-2 border-b hairline">
                <h2 class="text-base font-medium text-app-ink">Akun staf operasional &amp; agen</h2>
                <button onclick="App.addStaffCS()" class="h-8 px-3.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-xs font-medium self-start ui-transition">Tambah akun CS</button>
              </div>
              <div class="divide-y hairline">
                ${state.managedUsers.map((u) => `
                  <div class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div class="text-sm font-medium text-app-ink">${u.nama} <span class="text-xs text-app-muted ml-1">· ${u.role === 'cs' ? 'Staf CS' : 'Agen'}</span></div>
                      <div class="font-mono text-xs text-app-muted mt-0.5">${u.email} · ${u.no_wa}</div>
                    </div>
                    <div class="flex items-center gap-3">
                      <span class="inline-flex items-center gap-1.5 text-xs text-app-sec">${statusDot(u.status_aktif ? 'ok' : 'warn')}<span>${u.status_aktif ? 'Aktif' : 'Nonaktif'}</span></span>
                      <button onclick="App.toggleManagedUser('${u.id}')" class="h-8 px-3 rounded-lg border hairline hover:bg-app-raised text-xs font-medium text-app-ink ui-transition">
                        ${u.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </section>
      </div>
    `;
  }

  // =========================================================================
  // MUTATION & CMS HANDLERS (Zero exclamation marks, exact copy)
  // =========================================================================
  function submitPayment(e, bookingId) {
    e.preventDefault();
    const bk = state.bookings.find((b) => b.id === bookingId);
    state.payments.unshift({
      id: `pay-${Date.now()}`,
      booking_id: bookingId,
      kode_booking: bk.kode_booking,
      nama_jemaah: `${bk.pilgrims[0].nama_lengkap} (${bk.jumlah_jemaah} Pax)`,
      jenis_bayar: $('pay-jenis').value,
      nominal: Number($('pay-nominal').value),
      rekening: $('pay-rek').value,
      bukti_url: $('pay-file').value,
      status_verifikasi: 'Menunggu',
      catatan: '',
      tanggal: '07 Des 2026'
    });
    save();
    toast('Bukti transfer terkirim dan menunggu verifikasi CS');
    render();
  }

  function verifyPayment(payId, decision) {
    const p = state.payments.find((x) => x.id === payId);
    if (!p) return;
    if (decision === 'Ditolak') {
      const reason = prompt('Alasan penolakan bukti transfer:', 'Nominal belum sesuai mutasi rekening');
      if (!reason) return;
      p.catatan = reason;
    } else {
      p.catatan = 'Mutasi terverifikasi';
    }
    p.status_verifikasi = decision;
    S.recalcBookingAndCommission(state, p.booking_id);
    save();
    toast(`Status pembayaran ${p.kode_booking}: ${decision}`);
    render();
  }

  function uploadPilgrimDoc(bkId, pilId, docName) {
    const bk = state.bookings.find((b) => b.id === bkId);
    const pil = bk.pilgrims.find((p) => p.id === pilId);
    pil.documents[docName] = {
      file: `${docName.toLowerCase().replace(/\s/g, '_')}_${Date.now().toString().slice(-4)}.jpg`,
      status: 'Menunggu Cek',
      catatan: ''
    };
    save();
    toast(`Berkas ${docName} untuk ${pil.nama_lengkap} diunggah`);
    render();
  }

  function verifyDoc(bkId, pilId, docName, status) {
    const bk = state.bookings.find((b) => b.id === bkId);
    const pil = bk.pilgrims.find((p) => p.id === pilId);
    let catatan = '';
    if (status === 'Perlu Revisi') {
      catatan = prompt(`Catatan revisi untuk ${docName}:`, 'Foto kurang tajam, mohon unggah ulang');
      if (!catatan) return;
    }
    pil.documents[docName].status = status;
    pil.documents[docName].catatan = catatan;
    save();
    toast(`Dokumen ${docName} ditandai ${status}`);
    render();
  }

  function updatePilgrimVisa(bkId, pilId, nextStatus) {
    const bk = state.bookings.find((b) => b.id === bkId);
    const pil = bk.pilgrims.find((p) => p.id === pilId);
    if ((nextStatus === 'Diajukan' || nextStatus === 'Terbit') && !S.allDocsValid(pil)) {
      toast('KTP, KK, Paspor, dan Pas Foto wajib berstatus Valid sebelum visa diajukan', 'error');
      render();
      return;
    }
    pil.status_visa = nextStatus;
    save();
    toast(`Status visa ${pil.nama_lengkap}: ${nextStatus}`);
    render();
  }

  function updatePilgrimGear(bkId, pilId, nextStatus) {
    const bk = state.bookings.find((b) => b.id === bkId);
    const pil = bk.pilgrims.find((p) => p.id === pilId);
    pil.status_perlengkapan = nextStatus;
    save();
    toast(`Perlengkapan ${pil.nama_lengkap}: ${nextStatus}`);
    render();
  }

  function requestPayout(maxSaldo) {
    if (maxSaldo <= 0) {
      toast('Belum ada saldo komisi siap cair', 'error');
      return;
    }
    const agen = state.currentUser.agen;
    state.payouts.unshift({
      id: `po-${Date.now()}`,
      agent_code: agen.ref_code,
      nama_agen: agen.nama,
      nominal: maxSaldo,
      info_rekening: agen.bank,
      status: 'Menunggu',
      tanggal: '07 Des 2026',
      catatan: ''
    });
    save();
    toast(`Pengajuan pencairan ${S.formatRp(maxSaldo)} dikirim ke Admin`);
    render();
  }

  function processPayout(poId, status) {
    const po = state.payouts.find((p) => p.id === poId);
    if (!po) return;
    po.status = status;
    save();
    toast(`Pencairan komisi ${po.nama_agen}: ${status}`);
    render();
  }

  function togglePackageStatus(pkgId) {
    const p = state.packages.find((x) => x.id === pkgId);
    p.status = p.status === 'aktif' ? 'arsip' : 'aktif';
    save();
    toast(`Status paket diubah ke ${p.status}`);
    render();
  }

  function deletePackage(pkgId) {
    state.packages = state.packages.filter((x) => x.id !== pkgId);
    save();
    toast('Paket dihapus dari daftar');
    render();
  }

  function confirmGearReceived(bkId) {
    const bk = state.bookings.find((b) => b.id === bkId);
    if (!bk) return;
    bk.pilgrims.forEach((p) => { p.status_perlengkapan = 'Diterima'; });
    save();
    toast('Penerimaan perlengkapan tercatat');
    render();
  }

  function saveJemaahProfile(e) {
    e.preventDefault();
    state.currentUser.jemaah.nama = $('prof-nama').value.trim();
    state.currentUser.jemaah.email = $('prof-email').value.trim();
    state.currentUser.jemaah.no_wa = $('prof-wa').value.trim();
    save();
    toast('Profil akun diperbarui');
    render();
  }

  function saveAgenBank(e) {
    e.preventDefault();
    state.currentUser.agen.bank = $('agen-bank-input').value.trim();
    save();
    toast('Rekening pencairan diperbarui');
    render();
  }

  function auditCorrectPayment(payId) {
    if (state.currentRole !== 'admin') {
      toast('Koreksi audit hanya dapat dilakukan oleh Admin', 'error');
      return;
    }
    const p = state.payments.find((x) => x.id === payId);
    if (!p) return;
    const newNom = prompt(`Nominal koreksi untuk ${p.kode_booking}:`, String(p.nominal));
    if (!newNom || isNaN(Number(newNom))) return;
    const reason = prompt('Catatan audit perubahan nominal:', 'Penyesuaian mutasi rekening');
    if (!reason) return;
    const oldNom = p.nominal;
    p.nominal = Number(newNom);
    p.audit_log = `${S.formatRp(oldNom)} menjadi ${S.formatRp(p.nominal)} (${reason})`;
    S.recalcBookingAndCommission(state, p.booking_id);
    save();
    toast('Koreksi audit tersimpan');
    render();
  }

  function editManasik(pkgId) {
    const pkg = state.packages.find((p) => p.id === pkgId);
    if (!pkg) return;
    const next = prompt(`Jadwal manasik untuk "${pkg.judul}":`, pkg.jadwal_manasik);
    if (!next) return;
    pkg.jadwal_manasik = next.trim();
    save();
    toast('Jadwal manasik diperbarui');
    render();
  }

  function cancelRefundBooking(bkId) {
    if (!confirm('Batalkan booking ini? Kuota seat akan dikembalikan dan komisi agen terkait dibatalkan.')) return;
    const bk = state.bookings.find((b) => b.id === bkId);
    if (!bk) return;
    bk.status_booking = 'Batal';
    const pkg = state.packages.find((p) => p.id === bk.package_id);
    if (pkg) pkg.kuota_terisi = Math.max(0, pkg.kuota_terisi - bk.jumlah_jemaah);
    const com = state.commissions.find((c) => c.booking_id === bk.id);
    if (com) com.status_komisi = 'Dibatalkan';
    save();
    toast(`Booking ${bk.kode_booking} dibatalkan`);
    render();
  }

  function compressImageFile(file, maxW = 1100, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function quickSavePrice(pkgId) {
    const p = state.packages.find((x) => x.id === pkgId);
    const inp = $('qp-' + pkgId);
    if (!p || !inp) return;
    const val = Number(inp.value);
    if (!val || val < 1000000) {
      toast('Masukkan nominal harga dalam Rupiah (contoh: 32500000)', 'error');
      return;
    }
    p.harga_quad = val;
    save();
    toast(`Harga ${p.judul} disimpan: ${S.formatRp(val)}`);
    render();
  }

  function openPackageFormModal(pkgId = null) {
    const p = pkgId ? state.packages.find((x) => x.id === pkgId) : null;
    openModal(`
      <div class="bg-app-card rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-float border hairline">
        <div class="flex items-center justify-between pb-4 border-b hairline mb-4">
          <h2 class="text-lg font-medium text-app-ink">${p ? 'Edit detail paket & harga' : 'Tambah kloter keberangkatan'}</h2>
          <button onclick="App.closeModal()" class="w-8 h-8 rounded-lg border hairline flex items-center justify-center text-app-sec hover:bg-app-raised" aria-label="Tutup"><span class="material-symbols-outlined">close</span></button>
        </div>
        <form onsubmit="App.submitPackageForm(event, '${p ? p.id : ''}')" class="space-y-4 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="sm:col-span-2">
              <label class="block text-app-sec mb-1">Nama program</label>
              <input id="pf-program" required value="${p ? (p.program || p.judul) : 'Umroh Keluarga'}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" />
            </div>
            <div>
              <label class="block text-app-sec mb-1">Durasi</label>
              <input id="pf-durasi" required value="${p ? p.durasi : '9 Hari'}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" />
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div><label class="block text-app-sec mb-1">Kode bulan singkat</label><input id="pf-lbl-bln" required value="${p ? (p.label_bulan || 'MAR') : 'APR'}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink" /></div>
            <div><label class="block text-app-sec mb-1">Keterangan periode</label><input id="pf-sub-bln" value="${p ? (p.sub_bulan || '') : ''}" placeholder="Awal / Akhir" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" /></div>
            <div><label class="block text-app-sec mb-1">Bulan (YYYY-MM)</label><input id="pf-bulan" required value="${p ? p.bulan : '2027-04'}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink" /></div>
            <div><label class="block text-app-sec mb-1">Label periode tampil</label><input id="pf-tgl" required value="${p ? p.tanggal_berangkat : 'April 2027'}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" /></div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div><label class="block text-app-sec mb-1">Maskapai</label><input id="pf-maskapai" required value="${p ? p.maskapai : 'Saudia'}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" /></div>
            <div><label class="block text-app-sec mb-1">Hotel Makkah</label><input id="pf-mk" required value="${p ? p.hotel_makkah : 'Maysan Maqom'}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" /></div>
            <div><label class="block text-app-sec mb-1">Hotel Madinah</label><input id="pf-md" required value="${p ? p.hotel_madinah : 'Rua Grand Hotel'}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" /></div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div><label class="block text-app-sec mb-1">Biaya Quad (Rp)</label><input id="pf-quad" type="number" required value="${p ? p.harga_quad : 32500000}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink tabular-nums" /></div>
            <div><label class="block text-app-sec mb-1">Biaya Triple (opsional)</label><input id="pf-triple" type="number" value="${p && p.harga_triple ? p.harga_triple : ''}" placeholder="Konfirmasi Admin" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink tabular-nums" /></div>
            <div><label class="block text-app-sec mb-1">Biaya Double (opsional)</label><input id="pf-double" type="number" value="${p && p.harga_double ? p.harga_double : ''}" placeholder="Konfirmasi Admin" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink tabular-nums" /></div>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div><label class="block text-app-sec mb-1">Kuota seat</label><input id="pf-kuota" type="number" required value="${p ? p.kuota_total : 45}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink tabular-nums" /></div>
            <div><label class="block text-app-sec mb-1">Komisi agen (Rp)</label><input id="pf-komisi" type="number" required value="${p ? p.komisi_agen : 1000000}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline font-mono text-sm text-app-ink tabular-nums" /></div>
            <div>
              <label class="block text-app-sec mb-1">Status kloter</label>
              <select id="pf-status" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink">
                <option value="aktif" ${!p || p.status === 'aktif' ? 'selected' : ''}>Aktif</option>
                <option value="berangkat" ${p && p.status === 'berangkat' ? 'selected' : ''}>Selesai berangkat</option>
                <option value="arsip" ${p && p.status === 'arsip' ? 'selected' : ''}>Arsip</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div>
              <label class="block text-app-sec mb-1">Ganti foto sampul dari perangkat</label>
              <input id="pf-foto" type="file" accept="image/*" class="w-full text-xs text-app-sec" />
            </div>
            <label class="flex items-center gap-2 text-xs font-medium text-app-ink cursor-pointer pt-3">
              <input id="pf-unggulan" type="checkbox" ${p && p.unggulan ? 'checked' : ''} class="accent-[#1B4631] w-4 h-4" />
              <span>Tampilkan pada daftar rekomendasi beranda</span>
            </label>
          </div>

          <div>
            <label class="block text-app-sec mb-1">Jadwal manasik</label>
            <input id="pf-manasik" required value="${p ? p.jadwal_manasik : 'Dijadwalkan 2 minggu sebelum keberangkatan'}" class="w-full h-9 px-3 rounded-lg bg-app-bg border hairline text-sm text-app-ink" />
          </div>

          <button type="submit" class="w-full h-10 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-medium ui-transition">${p ? 'Simpan perubahan' : 'Tambahkan kloter'}</button>
        </form>
      </div>
    `);
  }

  async function submitPackageForm(e, pkgId) {
    e.preventDefault();
    TopProgress.start();
    const program = $('pf-program').value.trim();
    const durasi = $('pf-durasi').value.trim();
    const fileInput = $('pf-foto');
    let uploadedImg = null;
    if (fileInput && fileInput.files && fileInput.files[0]) {
      uploadedImg = await compressImageFile(fileInput.files[0], 1000, 0.78);
    }

    const tVal = $('pf-triple').value.trim();
    const dVal = $('pf-double').value.trim();
    const data = {
      program,
      durasi,
      judul: `${program} — Paket ${durasi}`,
      kategori: 'Umroh',
      label_bulan: $('pf-lbl-bln').value.trim().toUpperCase(),
      sub_bulan: $('pf-sub-bln').value.trim().toUpperCase(),
      bulan: $('pf-bulan').value.trim(),
      bulan_label: $('pf-tgl').value.trim(),
      tanggal_berangkat: $('pf-tgl').value.trim(),
      maskapai: $('pf-maskapai').value.trim(),
      hotel_makkah: $('pf-mk').value.trim(),
      hotel_madinah: $('pf-md').value.trim(),
      harga_quad: Number($('pf-quad').value),
      harga_triple: tVal ? Number(tVal) : null,
      harga_double: dVal ? Number(dVal) : null,
      kuota_total: Number($('pf-kuota').value),
      komisi_agen: Number($('pf-komisi').value),
      status: $('pf-status').value,
      unggulan: $('pf-unggulan').checked,
      jadwal_manasik: $('pf-manasik').value.trim()
    };
    if (uploadedImg) data.gambar = uploadedImg;

    if (pkgId) {
      const p = state.packages.find((x) => x.id === pkgId);
      Object.assign(p, data);
      toast('Perubahan paket disimpan');
    } else {
      state.packages.push(Object.assign({
        id: `pkg-${Date.now()}`,
        sublabel: data.unggulan ? 'Rekomendasi' : 'Grup reguler',
        kuota_terisi: 0,
        gambar: uploadedImg || 'assets/galeri/makkah-masjidil-haram.jpg',
        deskripsi: `Grup ${program.toLowerCase()} ${durasi} bersama Yalla Tour & Travel dengan maskapai ${data.maskapai}.`,
        termasuk: ['Tiket pesawat PP sesuai maskapai paket', 'Visa umroh & asuransi perjalanan', 'Hotel di Makkah & Madinah sesuai program', 'Makan 3x sehari menu Indonesia', 'Muthawif & tour leader pendamping', 'Manasik & perlengkapan umroh'],
        tidak_termasuk: ['Pembuatan / perpanjangan paspor', 'Vaksin meningitis', 'Pengeluaran pribadi'],
        itinerary: [{ hari: `Hari 1–${durasi}`, judul: 'Cilegon / Jakarta – Madinah – Makkah', detail: 'Rangkaian ibadah umroh dibimbing muthawif Yalla Tour & Travel.' }]
      }, data));
      toast('Kloter baru ditambahkan ke jadwal');
    }
    save();
    closeModal();
    render();
  }

  function previewGalleryFiles(input) {
    const lbl = $('gal-file-count');
    if (!lbl) return;
    const n = input.files ? input.files.length : 0;
    lbl.textContent = n > 0 ? `${n} berkas dipilih` : 'Format JPG, PNG, atau WebP';
  }

  async function submitNewGalleryPhotos(e) {
    e.preventDefault();
    TopProgress.start();
    const fileInput = $('gal-files');
    const urlVal = ($('gal-url').value || '').trim();
    const kategori = $('gal-kat').value;
    const caption = $('gal-cap').value.trim();
    const files = fileInput && fileInput.files ? Array.from(fileInput.files) : [];

    if (files.length === 0 && !urlVal) {
      toast('Pilih berkas foto dari perangkat atau isi URL gambar', 'error');
      return;
    }

    if (files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        const dataUrl = await compressImageFile(files[i], 1100, 0.78);
        state.gallery.unshift({
          id: `g-${Date.now()}-${i}`,
          kategori,
          caption: files.length > 1 ? `${caption} (${i + 1})` : caption,
          img: dataUrl
        });
      }
    } else if (urlVal) {
      state.gallery.unshift({ id: `g-${Date.now()}`, kategori, caption, img: urlVal });
    }

    save();
    toast('Foto ditambahkan ke galeri');
    render();
  }

  function editGalleryItem(gid) {
    const g = state.gallery.find((x) => x.id === gid);
    if (!g) return;
    const nextCap = prompt('Keterangan foto:', g.caption);
    if (!nextCap) return;
    const nextKat = prompt('Kategori (Jemaah / Manasik / Makkah / Madinah / Ibadah / Brosur):', g.kategori);
    g.caption = nextCap.trim();
    if (nextKat) g.kategori = nextKat.trim();
    save();
    toast('Keterangan foto diperbarui');
    render();
  }

  function deleteGalleryItem(gid) {
    if (!confirm('Hapus foto ini dari galeri?')) return;
    state.gallery = state.gallery.filter((x) => x.id !== gid);
    save();
    toast('Foto dihapus dari galeri');
    render();
  }

  function saveBrandSettings(e) {
    e.preventDefault();
    BRAND.tagline = $('br-tagline').value.trim();
    BRAND.izin = $('br-izin').value.trim();
    BRAND.hotline = $('br-hotline').value.trim();
    BRAND.wa = $('br-wa').value.trim().replace(/[^0-9]/g, '');
    BRAND.alamat = $('br-alamat').value.trim();
    BRAND.sosmed.handle = $('br-handle').value.trim();
    BRAND.sosmed.instagram = $('br-ig').value.trim();
    BRAND.sosmed.tiktok = $('br-tt').value.trim();
    const r1 = $('br-rek1').value.trim();
    const r2 = $('br-rek2').value.trim();
    BRAND.rekening = [r1, r2].filter(Boolean);
    state.brand = JSON.parse(JSON.stringify(BRAND));
    save();
    toast('Pengaturan kontak & identitas disimpan');
    render();
  }

  function exportSiteDataJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yalla-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Berkas cadangan diunduh');
  }

  function importSiteDataJson(input) {
    const f = input.files && input.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed.packages || !parsed.gallery) throw new Error('Invalid');
        state = parsed;
        save();
        state = S.loadState();
        toast('Cadangan data berhasil dipulihkan');
        render();
      } catch (err) {
        toast('Format berkas JSON tidak sesuai', 'error');
      }
    };
    reader.readAsText(f);
  }

  function addStaffCS() {
    const nama = prompt('Nama staf CS baru:', 'Rizky Operasional');
    if (!nama) return;
    const email = prompt('Email staf CS:', 'rizky.cs@yallatour.id') || 'cs.baru@yallatour.id';
    state.managedUsers.unshift({
      id: `mu-${Date.now()}`,
      nama: nama.trim(),
      email: email.trim(),
      no_wa: '085716201997',
      role: 'cs',
      status_aktif: true
    });
    save();
    toast(`Akun CS ${nama} ditambahkan`);
    render();
  }

  function toggleManagedUser(uid) {
    const u = state.managedUsers.find((x) => x.id === uid);
    if (!u) return;
    u.status_aktif = !u.status_aktif;
    save();
    toast(`Status akun ${u.nama}: ${u.status_aktif ? 'Aktif' : 'Nonaktif'}`);
    render();
  }

  function copyText(text, msg) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    toast(msg);
  }

  let scrollRevealObserver = null;
  function initScrollReveal(root) {
    if (scrollRevealObserver) scrollRevealObserver.disconnect();
    if (!root || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Skip heavy reveal on app workspaces (portal/agen/ops) so dashboard stays snappy
    if (currentView === 'portal' || currentView === 'agen' || currentView === 'ops') return;

    const sections = Array.from(root.querySelectorAll('section'));
    const targets = [];

    sections.forEach((sec, secIdx) => {
      // Keep the very first hero section immediately visible above the fold
      if (secIdx === 0) return;

      // Target direct heading/content wrappers or cards inside each section
      const cards = sec.querySelectorAll('.space-y-3 > div, .grid > div, .grid > article, .grid > button, .auto-grid-cards > *, .auto-grid-4 > *, .ms__grid > *');
      if (cards.length > 0 && cards.length <= 24) {
        const heading = sec.querySelector('h2')?.closest('div');
        if (heading && !heading.classList.contains('sr-item')) {
          heading.classList.add('sr-item');
          heading.style.transitionDelay = '0ms';
          targets.push(heading);
        }
        cards.forEach((card, i) => {
          if (!card.classList.contains('sr-item')) {
            card.classList.add('sr-item');
            card.style.transitionDelay = `${Math.min(i * 65, 390)}ms`;
            targets.push(card);
          }
        });
      } else {
        sec.classList.add('sr-item');
        sec.style.transitionDelay = '0ms';
        targets.push(sec);
      }
    });

    if (targets.length === 0) return;

    scrollRevealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('sr-visible');
          scrollRevealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

    targets.forEach((el) => scrollRevealObserver.observe(el));
  }

  let alumniSlideIdx = 0;
  function navAlumniSlide(dir) {
    const rev = ensureReviewsState();
    const total = rev.items.length || 1;
    alumniSlideIdx = (alumniSlideIdx + dir + total) % total;
    render();
  }

  function renderAlumniShowcase() {
    const rev = ensureReviewsState();
    const items = rev.items;
    const total = items.length;
    const idx = Math.min(alumniSlideIdx, Math.max(0, total - 1));
    const cur = items[idx] || items[0];
    const storyPhotos = [
      'assets/galeri/yalla-rombongan-keluarga-tanah-suci.jpg',
      'assets/galeri/yalla-keberangkatan-bandara.jpg',
      'assets/galeri/yalla-ihram-pelataran-kabah.jpg',
      'assets/galeri/yalla-doa-haru-kesyukuran.jpg'
    ];
    const activePhoto = cur.avatar || storyPhotos[idx % storyPhotos.length];

    return `
      <section id="ulasan" class="bg-[#F5F7F4] py-20 border-b hairline">
        <div class="max-w-[1160px] mx-auto px-5 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <div class="text-[11px] font-mono uppercase tracking-widest text-[#094A34] font-semibold">✦ Testimoni Jamaah</div>
            <h2 class="font-display font-bold text-3xl sm:text-4xl text-paper-ink">Pengalaman Nyata dari Alumni Umroh</h2>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <!-- Left: Vertical Story / Reels Portrait Card (Matching rahmahtravel.id 00:17–00:21) -->
            <div class="lg:col-span-5">
              <div class="relative h-[430px] sm:h-[480px] rounded-3xl overflow-hidden bg-[#052017] border border-black/10 shadow-[0_16px_40px_rgba(0,0,0,0.12)]">
                <img src="${activePhoto}" alt="Testimoni ${cur.nama}" class="w-full h-full object-cover object-center transition-all duration-500" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/35"></div>
                <div class="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span class="px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[11px] font-mono text-[#F5D378]">@yalla.tourtravel</span>
                  <span class="px-2.5 py-1 rounded-full bg-[#D9AA34] text-[#052017] text-[10px] font-bold uppercase">Alumni Resmi</span>
                </div>
                <div class="absolute bottom-5 left-5 right-5 space-y-3">
                  <div class="text-white">
                    <div class="font-display font-bold text-lg leading-tight">${cur.nama}</div>
                    <div class="text-xs text-white/75">${cur.asal}</div>
                  </div>
                  <div class="flex items-center gap-1.5">
                    ${items.map((_, i) => `
                      <button type="button" onclick="App.navAlumniSlide(${i - idx})" aria-label="Testimoni ${i + 1}" class="h-1.5 rounded-full transition-all ${i === idx ? 'w-7 bg-[#E5B03B]' : 'w-2 bg-white/40 hover:bg-white/70'}"></button>
                    `).join('')}
                  </div>
                </div>
              </div>
            </div>

            <!-- Right: "Apa Kata Mereka?" Carousel Card + Instagram Link Pill -->
            <div class="lg:col-span-7 flex flex-col justify-between gap-4">
              <div class="flex-1 rounded-3xl bg-white border border-black/[0.06] p-7 sm:p-8 shadow-[0_10px_32px_rgba(0,0,0,0.05)] flex flex-col justify-between gap-6">
                <div class="space-y-4">
                  <div class="flex items-start justify-between gap-4">
                    <div>
                      <h3 class="font-display font-bold text-2xl text-paper-ink">Apa Kata Mereka?</h3>
                      <p class="text-xs text-paper-sec mt-1">Cerita nyata dari keluarga jemaah Banten &amp; Cilegon yang telah menunaikan ibadah bersama Yalla Tour &amp; Travel.</p>
                    </div>
                  </div>

                  <!-- Carousel Arrows & Counter -->
                  <div class="flex items-center gap-3 pt-1">
                    <button type="button" onclick="App.navAlumniSlide(-1)" class="w-9 h-9 rounded-full border border-black/10 hover:border-[#B8861B] hover:bg-[#FDF6E3] text-paper-ink flex items-center justify-center ui-transition" aria-label="Sebelumnya">
                      <span class="material-symbols-outlined text-[18px]">chevron_left</span>
                    </button>
                    <span class="font-mono text-xs font-semibold text-paper-sec tabular-nums">${idx + 1} / ${total}</span>
                    <button type="button" onclick="App.navAlumniSlide(1)" class="w-9 h-9 rounded-full border border-black/10 hover:border-[#B8861B] hover:bg-[#FDF6E3] text-paper-ink flex items-center justify-center ui-transition" aria-label="Berikutnya">
                      <span class="material-symbols-outlined text-[18px]">chevron_right</span>
                    </button>
                  </div>

                  <!-- Quote Text -->
                  <div class="pt-2">
                    <div class="text-3xl font-display text-[#E5B03B] leading-none mb-2">“</div>
                    <p class="text-sm sm:text-base text-paper-ink leading-relaxed">${cur.teks}</p>
                  </div>
                </div>

                <!-- Author Footer -->
                <div class="pt-4 border-t hairline flex items-center justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <img src="${activePhoto}" alt="${cur.nama}" class="w-11 h-11 rounded-full object-cover ring-2 ring-[#FDF6E3]" />
                    <div>
                      <div class="text-sm font-bold text-paper-ink">${cur.nama}</div>
                      <div class="text-xs text-paper-muted">${cur.asal}</div>
                    </div>
                  </div>
                  <span class="rt__stars" aria-label="5 dari 5 bintang">${renderStarsSvg(cur.rating || 5)}</span>
                </div>
              </div>

              <!-- Bottom Instagram CTA Pill Card (Exact video 00:21) -->
              <a href="${BRAND.sosmed.instagram}" target="_blank" rel="noopener" class="group rounded-2xl bg-white hover:bg-[#FDF6E3] border border-black/[0.06] hover:border-[#E5B03B]/45 px-5 py-4 shadow-xs flex items-center justify-between gap-4 ui-transition">
                <div class="flex items-center gap-3.5">
                  <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
                  </div>
                  <div>
                    <div class="text-xs sm:text-sm font-bold text-paper-ink">Lihat semua testimoni</div>
                    <div class="text-[11px] text-paper-muted">Cerita jemaah lainnya di Instagram ${BRAND.sosmed.handle}</div>
                  </div>
                </div>
                <span class="w-9 h-9 rounded-full bg-[#FDF6E3] text-[#094A34] group-hover:bg-[#D9AA34] group-hover:text-[#052017] flex items-center justify-center shrink-0 ui-transition">
                  <span class="material-symbols-outlined text-[18px]">arrow_forward</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  const STAR_PATH = '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>';
  let showReviewForm = false;

  function ensureReviewsState() {
    if (!state.reviews || !state.reviews.counts || !Array.isArray(state.reviews.items)) {
      state.reviews = {
        counts: { 5: 1086, 4: 158, 3: 28, 2: 8, 1: 4 },
        userRating: 5,
        items: [
          {
            id: 'rev-1',
            nama: 'Keluarga H. Bambang',
            asal: 'Cilegon · Umroh Keluarga 9 Hari',
            rating: 5,
            avatar: 'assets/galeri/yalla-keberangkatan-bandara.jpg',
            teks: 'Alhamdulillah dari manasik sampai pulang semuanya tertata rapi. Orang tua kami merasa sangat dibantu oleh pembimbing selama di Makkah dan Madinah.'
          },
          {
            id: 'rev-2',
            nama: 'Ibu Hj. Maryam',
            asal: 'Serang · Umroh Ramadhan 12 Hari',
            rating: 5,
            avatar: 'assets/galeri/yalla-doa-haru-kesyukuran.jpg',
            teks: 'Cicilan jelas, setiap kali transfer langsung bisa unduh kuitansi PDF. Nama hotel sesuai dengan brosur sejak awal mendaftar.'
          },
          {
            id: 'rev-3',
            nama: 'Bapak Ahmad Fauzi',
            asal: 'Cilegon · Umroh Akhir Tahun',
            rating: 5,
            avatar: 'assets/galeri/yalla-ihram-pelataran-kabah.jpg',
            teks: 'Enaknya ada kantor fisik di Bagendung dan Portal Jemaah di HP, jadi berkas paspor dan status visa mudah dipantau oleh keluarga.'
          }
        ]
      };
    }
    return state.reviews;
  }

  function renderStarsSvg(count = 5) {
    return Array.from({ length: 5 }, (_, idx) => (
      `<svg viewBox="0 0 24 24" aria-hidden="true" style="opacity:${idx < count ? '1' : '0.25'}">${STAR_PATH}</svg>`
    )).join('');
  }

  function renderReviewsSection() {
    const rev = ensureReviewsState();
    const c = rev.counts;
    const total = (c[5] || 0) + (c[4] || 0) + (c[3] || 0) + (c[2] || 0) + (c[1] || 0);
    const sum = 5 * (c[5] || 0) + 4 * (c[4] || 0) + 3 * (c[3] || 0) + 2 * (c[2] || 0) + 1 * (c[1] || 0);
    const avgNum = total > 0 ? (sum / total) : 4.8;
    const avgLabel = avgNum.toFixed(1).replace('.', ',');
    const totalLabel = total.toLocaleString('id-ID');
    const pct = (n) => (total > 0 ? Math.max(1, Math.round(((c[n] || 0) / total) * 100)) : 0);
    const picked = rev.userRating || 5;

    return `
      <section id="ulasan" class="max-w-[1440px] mx-auto px-6 lg:px-8 py-20">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div class="text-xs text-brand font-medium mb-2">Pengalaman &amp; penilaian jemaah</div>
            <h2 class="font-display font-normal text-3xl sm:text-4xl text-paper-ink">Kata mereka yang sudah berangkat.</h2>
          </div>
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-tint text-brand text-xs font-medium self-start sm:self-auto">
            <span class="material-symbols-outlined text-[15px]">verified</span>
            <span>Ulasan Jemaah Banten &amp; Cilegon</span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- Left: Santriverse Rating Summary & Interactive Star Picker (.sv.rt.sv-card) -->
          <div class="lg:col-span-4">
            <div class="sv rt sv-card">
              <div class="rt__summary">
                <div class="rt__score">
                  <b>${avgLabel}</b>
                  <span class="rt__stars rt__stars--read" aria-label="${avgLabel} dari 5 bintang">${renderStarsSvg(Math.round(avgNum))}</span>
                  <small>${totalLabel} ulasan</small>
                </div>
                <div class="rt__dist" aria-hidden="true">
                  <span>5</span><i><b class="rt__b5" style="width:${pct(5)}%"></b></i>
                  <span>4</span><i><b class="rt__b4" style="width:${pct(4)}%"></b></i>
                  <span>3</span><i><b class="rt__b3" style="width:${pct(3)}%"></b></i>
                  <span>2</span><i><b class="rt__b2" style="width:${pct(2)}%"></b></i>
                  <span>1</span><i><b class="rt__b1" style="width:${c[1] ? pct(1) : 0}%"></b></i>
                </div>
              </div>

              <fieldset class="rt__input">
                <legend>Nilai pelayanan Yalla Tour &amp; Travel</legend>
                <div class="rt__pick">
                  ${[5, 4, 3, 2, 1].map((n) => `
                    <input type="radio" name="rt" id="rt${n}" value="${n}" ${picked === n ? 'checked' : ''} onchange="App.rateService(${n})">
                    <label for="rt${n}" aria-label="${n} dari 5 bintang" title="Beri ${n} bintang"><svg viewBox="0 0 24 24" aria-hidden="true">${STAR_PATH}</svg></label>
                  `).join('')}
                </div>
                <div class="mt-3 flex items-center justify-between gap-2 text-xs text-paper-muted">
                  <span>Pilihan Anda: <strong class="text-paper-ink">${picked} / 5 bintang</strong></span>
                  <button type="button" onclick="App.toggleReviewForm()" class="text-brand hover:underline font-medium">
                    ${showReviewForm ? 'Tutup form' : '+ Tulis ulasan'}
                  </button>
                </div>
              </fieldset>

              ${showReviewForm ? `
                <form onsubmit="App.submitPublicReview(event)" class="pt-3 border-t hairline space-y-2.5 text-xs">
                  <input id="rv-nama" required placeholder="Nama Anda (mis. H. Hendra / Keluarga)" class="w-full h-9 px-3 rounded-lg bg-paper-bg border hairline text-paper-ink focus:outline-none focus:border-brand" />
                  <input id="rv-asal" required placeholder="Kota & program (mis. Cilegon · Umroh Keluarga)" class="w-full h-9 px-3 rounded-lg bg-paper-bg border hairline text-paper-ink focus:outline-none focus:border-brand" />
                  <textarea id="rv-teks" required rows="3" placeholder="Ceritakan pengalaman ibadah bersama Yalla Tour..." class="w-full p-3 rounded-lg bg-paper-bg border hairline text-paper-ink focus:outline-none focus:border-brand resize-none"></textarea>
                  <button type="submit" class="btn-press w-full h-9 rounded-lg bg-brand hover:bg-brand-hover text-white font-medium ui-transition">
                    Kirim Ulasan (${picked} Bintang)
                  </button>
                </form>
              ` : ''}
            </div>
          </div>

          <!-- Right: Verified Jemaah Testimonial Cards -->
          <div class="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            ${rev.items.slice(0, 6).map((u) => {
              const initials = u.nama.replace(/^(Keluarga|Ibu|Bapak|H\.|Hj\.)\s*/gi, '').slice(0, 2).toUpperCase() || 'YT';
              return `
                <div class="p-6 rounded-2xl bg-white border border-black/[0.06] shadow-[0_4px_18px_rgba(9,74,52,0.04)] hover:shadow-[0_10px_28px_rgba(9,74,52,0.08)] flex flex-col justify-between gap-5 ui-transition">
                  <div class="space-y-3.5">
                    <div class="flex items-center justify-between gap-2">
                      <span class="rt__stars" aria-label="${u.rating || 5} dari 5 bintang">${renderStarsSvg(u.rating || 5)}</span>
                      <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/70 text-[10px] font-semibold">
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>Terverifikasi
                      </span>
                    </div>
                    <p class="text-sm text-paper-ink leading-relaxed">“${u.teks}”</p>
                  </div>

                  <div class="pt-4 border-t hairline flex items-center gap-3">
                    ${u.avatar
                      ? `<img src="${u.avatar}" alt="${u.nama}" loading="lazy" class="w-10 h-10 rounded-full object-cover ring-2 ring-brand-tint shrink-0" />`
                      : `<div class="w-10 h-10 rounded-full bg-brand-tint text-brand font-display font-bold text-xs flex items-center justify-center shrink-0">${initials}</div>`
                    }
                    <div class="min-w-0">
                      <div class="text-sm font-semibold text-paper-ink truncate">${u.nama}</div>
                      <div class="text-xs text-paper-muted truncate mt-0.5">${u.asal}</div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function rateService(stars) {
    const rev = ensureReviewsState();
    const n = Math.min(5, Math.max(1, Number(stars) || 5));
    rev.userRating = n;
    rev.counts[n] = (rev.counts[n] || 0) + 1;
    showReviewForm = true;
    save();
    toast(`Terima kasih atas penilaian ${n} bintang. Silakan tulis ulasan singkat Anda jika berkenan.`);
    render();
  }

  function toggleReviewForm() {
    showReviewForm = !showReviewForm;
    render();
  }

  function submitPublicReview(e) {
    e.preventDefault();
    const rev = ensureReviewsState();
    const nama = ($('rv-nama')?.value || '').trim();
    const asal = ($('rv-asal')?.value || '').trim();
    const teks = ($('rv-teks')?.value || '').trim();
    if (!nama || !teks) return;
    rev.items.unshift({
      id: `rev-${Date.now()}`,
      nama,
      asal: asal || 'Banten · Jemaah Yalla Tour',
      rating: rev.userRating || 5,
      avatar: '',
      teks
    });
    showReviewForm = false;
    save();
    toast(`Ulasan dari ${nama} berhasil ditambahkan`);
    render();
  }

  const VIEW_TITLES = {
    home: 'Travel Umroh Cilegon & Banten Resmi 2026–2027 | Yalla Tour & Travel',
    catalog: 'Paket & Biaya Umroh 2026–2027 Cilegon Banten | Yalla Tour & Travel',
    sosial: 'Galeri & Dokumentasi Jemaah Umroh Banten | Yalla Tour & Travel',
    artikel: 'Panduan & Artikel Persiapan Umroh Banten | Yalla Tour & Travel',
    tentang: 'Tentang Kami & Legalitas PPIU Kemenag RI | Yalla Tour & Travel Cilegon',
    faq: 'FAQ Layanan, Cicilan & Syarat Umroh Banten | Yalla Tour & Travel',
    kerjasama: 'Kerjasama & Procurement Vendor Perlengkapan Umroh | Yalla Tour & Travel',
    miles: 'Yalla Miles & Program Komisi Alumni Umroh | Yalla Tour & Travel',
    portal: 'Portal Jemaah | Yalla Tour & Travel',
    agen: 'Dashboard Agen | Yalla Tour & Travel',
    ops: 'Panel Operasional & Admin | Yalla Tour & Travel'
  };

  function updateSeoHead() {
    let title = VIEW_TITLES[currentView] || VIEW_TITLES.home;
    let desc = VIEW_DESCRIPTIONS[currentView] || VIEW_DESCRIPTIONS.home;
    let canonPath = VIEW_PATHS[currentView] || '/';

    if (currentView === 'artikel-detail') {
      const art = findArticle(activeArticleSlug);
      if (art) {
        title = `${art.judul} | Panduan Umroh Yalla Tour & Travel`;
        desc = art.ringkasan;
        canonPath = `/artikel/${art.slug || art.id}/`;
      } else {
        canonPath = '/artikel/';
      }
    }

    document.title = title;
    const canonicalUrl = `${SITE_ORIGIN}${canonPath}`;
    const canonEl = document.querySelector('link[rel="canonical"]');
    if (canonEl) canonEl.setAttribute('href', canonicalUrl);
    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.setAttribute('content', canonicalUrl);
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) ogTitleEl.setAttribute('content', title);
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl && desc) descEl.setAttribute('content', desc);
    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl && desc) ogDescEl.setAttribute('content', desc);
  }

  function render(animate = false, panelOnly = false) {
    updateNavbar();
    updateSeoHead();
    const root = $('app-root');
    if (currentView === 'home') root.innerHTML = renderHome();
    else if (currentView === 'catalog') root.innerHTML = renderCatalog();
    else if (currentView === 'sosial') root.innerHTML = renderSosialPage();
    else if (currentView === 'artikel') root.innerHTML = renderArtikelPage();
    else if (currentView === 'artikel-detail') root.innerHTML = renderArtikelDetailPage();
    else if (currentView === 'tentang') root.innerHTML = renderTentangPage();
    else if (currentView === 'faq') root.innerHTML = renderFaqPage();
    else if (currentView === 'kerjasama') root.innerHTML = renderKerjasamaPage();
    else if (currentView === 'miles') root.innerHTML = renderMilesPage();
    else if (currentView === 'portal') root.innerHTML = renderJemaahPortal();
    else if (currentView === 'agen') root.innerHTML = renderAgenDashboard();
    else if (currentView === 'ops') root.innerHTML = renderOpsDashboard();
    if (animate) applyStaggerEntrance(root, panelOnly);
    initScrollReveal(root);
  }

  function toggleDarkDrawer(open) {
    const el = $('dark-drawer');
    if (!el) return;
    el.classList.toggle('hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  function drawerGo(view, e) {
    if (e && !isPlainLeftClick(e)) return true;
    if (e) e.preventDefault();
    toggleDarkDrawer(false);
    if (view === 'catalog') openCatalog('Semua');
    else navigate(view);
    return false;
  }

  function drawerSection(id, e) {
    if (e && !isPlainLeftClick(e)) return true;
    if (e) e.preventDefault();
    toggleDarkDrawer(false);
    goSection(id);
    return false;
  }

  let userPausedMusic = false;
  function syncMusicUI(playing) {
    nasheedPlaying = playing;
    const eq = $('nasheed-eq');
    const lbl = $('nasheed-lbl');
    if (eq) eq.classList.toggle('is-playing', playing);
    if (lbl) lbl.textContent = playing ? 'Bersenja Gurau' : 'Musik';
  }

  function getBgAudio() {
    const el = $('bg-music-el');
    if (el && !el.dataset.bound) {
      el.dataset.bound = '1';
      el.volume = 0.6;
      el.addEventListener('play', () => syncMusicUI(true));
      el.addEventListener('pause', () => syncMusicUI(false));
    }
    return el;
  }

  function toggleNasheed() {
    const el = getBgAudio();
    if (!el) return;
    if (el.paused || el.muted) {
      userPausedMusic = false;
      if (el.preload === 'none') el.preload = 'auto';
      el.muted = false;
      el.play().then(() => syncMusicUI(true)).catch(() => {});
    } else {
      userPausedMusic = true;
      el.pause();
      syncMusicUI(false);
    }
  }

  function isSearchCrawler() {
    if (typeof navigator === 'undefined') return false;
    return /bot|crawl|spider|slurp|lighthouse|headless|pagespeed|inspect/i.test(navigator.userAgent || '');
  }

  function initInstantAutoplayMusic() {
    if (isSearchCrawler()) return;
    const el = getBgAudio();
    if (!el) return;

    const unlock = () => {
      if (userPausedMusic) return;
      if (el.preload === 'none') el.preload = 'auto';
      el.muted = false;
      el.play().then(() => syncMusicUI(true)).catch(() => {});
      ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown'].forEach((ev) => window.removeEventListener(ev, unlock, true));
    };
    ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown'].forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));

    // Defer 2.2 MB MP3 network fetch until after initial LCP/page load so Core Web Vitals stay fast
    const warmAudio = () => {
      if (userPausedMusic) return;
      el.preload = 'auto';
      el.muted = false;
      el.play().then(() => {
        syncMusicUI(true);
      }).catch(() => {
        el.muted = true;
        el.play().catch(() => {});
        syncMusicUI(false);
      });
    };

    if (document.readyState === 'complete') {
      setTimeout(warmAudio, 1200);
    } else {
      window.addEventListener('load', () => setTimeout(warmAudio, 1200), { once: true });
    }
  }

  const FOMO_ITEMS = [
    { nama: 'Keluarga H. Rahmat (Cilegon)', pkg: 'Umroh Keluarga 9H · Saudia', harga: 'Rp 32.500.000' },
    { nama: 'Ibu Hj. Siti Khadijah (Serang)', pkg: 'Umroh Ramadhan 12H · Saudia', harga: 'Rp 33.900.000' },
    { nama: 'Bapak H. Hendra & Istri (Cilegon)', pkg: 'Umroh Akhir Tahun 14H · Saudia', harga: 'Rp 35.000.000' },
    { nama: 'Keluarga Ust. Fajar (Tangerang)', pkg: 'Umroh Keluarga 9H · Oman Air', harga: 'Rp 32.500.000' }
  ];
  let fomoIndex = 0;

  function dismissFomo() {
    fomoDismissed = true;
    const pop = $('fomo-popup');
    if (pop) pop.classList.add('is-hidden');
  }

  function startFomoLoop() {
    const showNext = () => {
      if (fomoDismissed || currentView !== 'home') return;
      const pop = $('fomo-popup');
      if (!pop) return;
      const item = FOMO_ITEMS[fomoIndex % FOMO_ITEMS.length];
      fomoIndex += 1;
      if ($('fomo-name')) $('fomo-name').textContent = item.nama;
      if ($('fomo-pkg')) $('fomo-pkg').textContent = item.pkg;
      if ($('fomo-price')) $('fomo-price').textContent = item.harga;
      pop.classList.remove('is-hidden');
      setTimeout(() => {
        if (pop) pop.classList.add('is-hidden');
      }, 6500);
    };
    setTimeout(showNext, 4500);
    setInterval(showNext, 18000);
  }

  global.App = {
    navigate,
    navLink,
    routeHref,
    mobileNavGo,
    toggleDarkDrawer,
    drawerGo,
    drawerSection,
    toggleNasheed,
    dismissFomo,
    selectAccStrip,
    setPriceMonthFilter,
    navAlumniSlide,
    setCatalogViewMode: (m) => { catalogViewMode = m; render(); },
    setCatalogSort: (s) => { catalogSort = s; render(); },
    setFaqCategory: (c) => { faqCategory = c; render(); },
    setArtikelSearch: (q) => { artikelSearch = q; render(); },
    openArticle,
    openArticleModal,
    submitVendorOffer,
    goSection,
    setGalleryFilter: (c) => { galleryFilter = c; render(); },
    openLightbox,
    lightboxNav,
    switchRole,
    openAuthOrPortal,
    openAuth: openAuthModal,
    submitAuthLogin,
    submitAuthRegister,
    openCatalog,
    submitHeroSearch,
    setFilter: (k, v) => { catalogFilter[k] = v; render(); },
    resetFilter: () => { catalogFilter = { category: 'Semua', month: 'Semua', price: 'Semua', query: '' }; render(); },
    openDetailModal,
    proceedToBooking,
    openBookingModal,
    updateBookingCalc,
    submitBooking,
    goPortalAfterBooking,
    closeModal,
    selectBooking: (id) => { selectedBookingId = id; render(true, true); },
    setPortalTab: (t) => { if (t !== portalTab) smoothSwap(() => { portalTab = t; }, false, true); },
    setOpsTab: (t) => { if (t !== opsTab) smoothSwap(() => { opsTab = t; }, false, true); },
    submitPayment,
    verifyPayment,
    auditCorrectPayment,
    openReceiptModal,
    uploadPilgrimDoc,
    verifyDoc,
    updatePilgrimVisa,
    updatePilgrimGear,
    confirmGearReceived,
    saveJemaahProfile,
    saveAgenBank,
    editManasik,
    cancelRefundBooking,
    requestPayout,
    processPayout,
    togglePackageStatus,
    deletePackage,
    quickSavePrice,
    openPackageFormModal,
    submitPackageForm,
    previewGalleryFiles,
    submitNewGalleryPhotos,
    editGalleryItem,
    deleteGalleryItem,
    saveBrandSettings,
    exportSiteDataJson,
    importSiteDataJson,
    addStaffCS,
    toggleManagedUser,
    copyText,
    rateService,
    toggleReviewForm,
    submitPublicReview,
    resetDemoData: () => { state = S.resetState(); selectedBookingId = state.bookings[0].id; toast('Data demo dikembalikan ke awal'); render(); },
    render
  };

  function resolveRouteFromLocation() {
    if (window.location.hash === '#admin') {
      state.currentRole = 'admin';
      currentView = 'ops';
      activeArticleSlug = null;
      return;
    }
    let path = window.location.pathname || '/';
    if (BASE_PATH && path.startsWith(BASE_PATH)) {
      path = path.slice(BASE_PATH.length) || '/';
    }
    path = path.replace(/index\.html$/i, '');
    if (!path.startsWith('/')) path = '/' + path;
    const clean = path.length > 1 ? path.replace(/\/+$/, '') : '/';

    if (clean === '/paket-umroh') {
      currentView = 'catalog';
      activeArticleSlug = null;
    } else if (clean === '/galeri') {
      currentView = 'sosial';
      activeArticleSlug = null;
    } else if (clean === '/artikel') {
      currentView = 'artikel';
      activeArticleSlug = null;
    } else if (clean.startsWith('/artikel/')) {
      const slug = clean.slice('/artikel/'.length).split('/')[0];
      const art = findArticle(slug);
      if (art) {
        currentView = 'artikel-detail';
        activeArticleSlug = art.slug || art.id;
      } else {
        currentView = 'artikel';
        activeArticleSlug = null;
      }
    } else if (clean === '/tentang-kami') {
      currentView = 'tentang';
      activeArticleSlug = null;
    } else if (clean === '/faq') {
      currentView = 'faq';
      activeArticleSlug = null;
    } else if (clean === '/yalla-miles') {
      currentView = 'miles';
      activeArticleSlug = null;
    } else if (clean === '/kerjasama') {
      currentView = 'kerjasama';
      activeArticleSlug = null;
    } else {
      currentView = 'home';
      activeArticleSlug = null;
    }
  }

  function handleAdminHash() {
    if (window.location.hash === '#admin') {
      state.currentRole = 'admin';
      currentView = 'ops';
      render(true);
    }
  }
  window.addEventListener('hashchange', handleAdminHash);
  window.addEventListener('popstate', () => {
    resolveRouteFromLocation();
    render(false);
  });

  resolveRouteFromLocation();
  render();
  initInstantAutoplayMusic();
  startFomoLoop();
})(window);
