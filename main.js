const T = (ko) => (window.I18N ? window.I18N.t(ko) : ko);
document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     1. 여명 진행률 게이지 & 상단 내비게이션 상태
     ========================================================= */
  const arkHeader = document.getElementById("arkHeader");
  const dawnProgressBar = document.getElementById("dawnProgressBar");
  const dawnMeter = document.getElementById("dawnMeter");
  const arkBurger = document.getElementById("arkBurger");
  const arkNav = document.getElementById("arkNav");
  const navLinks = document.querySelectorAll(".ark-nav-link");

  const updateScrollTelemetry = () => {
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100)));

    if (dawnProgressBar) dawnProgressBar.style.width = `${ratio}%`;
    if (dawnMeter) dawnMeter.textContent = `DAWN ${String(ratio).padStart(2, "0")}%`;
    if (arkHeader) arkHeader.classList.toggle("is-solid", scrollTop > 60);
  };

  window.addEventListener("scroll", updateScrollTelemetry, { passive: true });
  updateScrollTelemetry();

  const closeMobileNav = () => {
    arkBurger.classList.remove("is-open");
    arkNav.classList.remove("is-open");
    arkBurger.setAttribute("aria-expanded", "false");
    arkBurger.setAttribute("aria-label", T("메뉴 열기"));
  };

  arkBurger.addEventListener("click", () => {
    const open = arkNav.classList.toggle("is-open");
    arkBurger.classList.toggle("is-open", open);
    arkBurger.setAttribute("aria-expanded", String(open));
    arkBurger.setAttribute("aria-label", open ? T("메뉴 닫기") : T("메뉴 열기"));
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMobileNav));
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeMobileNav();
  });

  /* 현재 섹션 하이라이트 */
  const trackedSections = document.querySelectorAll("main section[id]");
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeId = entry.target.dataset.nav || entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`);
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );
  trackedSections.forEach((sec) => sectionObserver.observe(sec));

  /* =========================================================
     2. PC 첫 화면 미세 패럴랙스 & 세계관 무음 루프 보장
     ========================================================= */
  const heroStage = document.getElementById("hero");
  const heroBackdrop = document.getElementById("heroBackdrop");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (heroStage && heroBackdrop && !prefersReducedMotion) {
    heroStage.addEventListener("mousemove", (e) => {
      if (window.innerWidth <= 768) return;
      const x = (e.clientX / window.innerWidth - 0.5) * -10;
      const y = (e.clientY / window.innerHeight - 0.5) * -8;
      heroBackdrop.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.02)`;
    });
  }

  const worldLoopVideo = document.getElementById("worldLoopVideo");
  if (worldLoopVideo) {
    worldLoopVideo.muted = true;
    worldLoopVideo.defaultMuted = true;
  }

  /* =========================================================
     3. 잿빛 눈발 & 여명 불씨 파티클 (로컬 file:// 호환 순수 캔버스)
     ========================================================= */
  const canvas = document.getElementById("emberCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particleCount = Math.min(42, Math.floor(width / 34));
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.8 + 0.6,
      vx: (Math.random() - 0.35) * 0.35,
      vy: -(Math.random() * 0.45 + 0.15),
      isEmber: Math.random() < 0.28,
      alpha: Math.random() * 0.55 + 0.15
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const drawParticles = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.isEmber
          ? `rgba(223, 136, 68, ${p.alpha})`
          : `rgba(210, 214, 222, ${p.alpha * 0.65})`;
        ctx.fill();
      }
      requestAnimationFrame(drawParticles);
    };
    requestAnimationFrame(drawParticles);
  }

  /* =========================================================
     4. 탐색대 대원 도시에 전환 (시그니처 컬러 동적 연동)
     ========================================================= */
  const opTabs = Array.from(document.querySelectorAll(".operator-tab"));
  const opPanels = Array.from(document.querySelectorAll(".dossier-card"));

  // 초기 대원: 이서린
  document.body.setAttribute("data-accent", "seorin");

  const selectOperator = (targetTab) => {
    const opKey = targetTab.dataset.op;
    const panelId = targetTab.getAttribute("aria-controls");
    document.body.setAttribute("data-accent", opKey);

    opTabs.forEach((tab) => {
      const active = tab === targetTab;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });

    opPanels.forEach((panel) => {
      const active = panel.id === panelId;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
  };

  opTabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => selectOperator(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const step = e.key === "ArrowRight" ? 1 : -1;
      const next = opTabs[(idx + step + opTabs.length) % opTabs.length];
      next.focus();
      selectOperator(next);
    });
  });

  /* =========================================================
     5. 아크호 함내 고양이 쓰다듬기 (설정 기반 마이크로 인터랙션)
     ========================================================= */
  const catBtn = document.getElementById("catInteractBtn");
  const catStatus = document.getElementById("catStatus");
  const catReactions = [
    "고양이가 손길에 눈을 가늘게 뜨며 가르랑거립니다.",
    "고양이가 아크호 복원 설계도 위에 자리를 잡고 누웠습니다.",
    "고양이가 꼬리를 살랑이며 대원들의 귀환을 기다립니다.",
    "따뜻한 온기 덕분에 함내 사기가 조금 올랐습니다."
  ];
  let catCount = 0;

  if (catBtn && catStatus) {
    catBtn.addEventListener("click", () => {
      catStatus.textContent = T(catReactions[catCount % catReactions.length]);
      catCount += 1;
    });
    document.addEventListener("langchange", () => {
      catStatus.textContent = T(catCount ? catReactions[(catCount - 1) % catReactions.length] : "함내 휴게실 대기 중");
    });
  }

  /* =========================================================
     6. 트레일러 수동 재생 & 시네마 암전 집중 모드
     ========================================================= */
  const cinemaShell = document.getElementById("cinemaShell");
  const openingVideo = document.getElementById("openingVideo");
  const cinemaPlayBtn = document.getElementById("cinemaPlayBtn");
  const cinemaToggleBtn = document.getElementById("cinemaToggleBtn");
  const cinemaDimBackdrop = document.getElementById("cinemaDimBackdrop");

  if (openingVideo && cinemaPlayBtn) {
    cinemaPlayBtn.addEventListener("click", () => {
      openingVideo.play();
    });

    openingVideo.addEventListener("play", () => {
      cinemaShell.classList.add("is-playing");
    });

    openingVideo.addEventListener("pause", () => {
      cinemaShell.classList.remove("is-playing");
    });

    openingVideo.addEventListener("ended", () => {
      cinemaShell.classList.remove("is-playing");
    });
  }

  // 게임 트레일러(유튜브)와 게임 안 영상(video) 탭 전환
  const ytTrailer = document.getElementById("ytTrailer");
  const ytSrc = ytTrailer ? ytTrailer.src : "";
  const ytOpenLink = document.getElementById("ytOpenLink");
  const showYoutube = (on) => {
    if (ytTrailer) {
      ytTrailer.hidden = !on;
      if (!on) ytTrailer.src = "about:blank"; else if (ytTrailer.src !== ytSrc) ytTrailer.src = ytSrc;
    }
    if (ytOpenLink) ytOpenLink.hidden = !on;
    openingVideo.hidden = on;
    if (cinemaPlayBtn) cinemaPlayBtn.hidden = on;
  };
  // Each YouTube tab carries its own video id, plus an English one where it exists.
  const loadYoutube = (tab) => {
    const id = (window.I18N?.lang === "en" && tab.dataset.youtubeEn) || tab.dataset.youtube;
    const want = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0";
    if (ytTrailer && ytTrailer.src !== want) ytTrailer.src = want;
    if (ytOpenLink) ytOpenLink.href = "https://youtu.be/" + id;
  };
  // The trailer is in Korean, so English pages list and open the English gameplay video first.
  const trailerTab = document.querySelector(".trailer-tab[data-youtube]");
  const playTab = document.querySelector(".trailer-tab[data-youtube-en]");
  let tabPicked = false;
  document.querySelectorAll(".trailer-tab").forEach((t) => t.addEventListener("click", () => { tabPicked = true; }));
  const arrangeTabs = () => {
    const en = window.I18N?.lang === "en";
    if (en) trailerTab.before(playTab); else trailerTab.after(playTab);
    // Shares its Korean text with the trailer tab, so the dictionary cannot tell them apart.
    if (en) document.querySelector("#heroTrailerBtn span:last-child").firstChild.nodeValue = "Watch Gameplay";
    if (!tabPicked) {
      const first = en ? playTab : trailerTab;
      document.querySelectorAll(".trailer-tab").forEach((t) => t.classList.toggle("is-active", t === first));
      loadYoutube(first);
    } else if (playTab.classList.contains("is-active")) loadYoutube(playTab);
  };
  arrangeTabs(); // i18n.js has already applied the first language by now
  document.addEventListener("langchange", arrangeTabs);
  document.querySelectorAll(".trailer-tab[data-youtube]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".trailer-tab").forEach((t) => t.classList.toggle("is-active", t === tab));
      openingVideo.pause();
      cinemaShell.classList.remove("is-playing");
      showYoutube(true);
      loadYoutube(tab);
    });
  });
  document.querySelectorAll(".trailer-tab[data-src]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".trailer-tab").forEach((t) => t.classList.toggle("is-active", t === tab));
      showYoutube(false);
      openingVideo.pause();
      openingVideo.poster = tab.dataset.poster;
      openingVideo.src = tab.dataset.src;
      cinemaShell.classList.remove("is-playing");
    });
  });

  // 로드맵: 항목을 누르면 자세한 작업 내용을 보여 준다
  document.querySelectorAll(".rm-open").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".rm-open").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-expanded", String(on));
      });
      document.querySelectorAll(".rm-detail").forEach((d) => { d.hidden = d.dataset.rm !== btn.dataset.rm; });
    });
  });

  // 문의 메일: 주소를 화면에 적지 않고, 버튼을 누를 때만 조립해 연다
  document.querySelectorAll(".mail-btn").forEach((b) => {
    b.addEventListener("click", () => { window.location.href = "mailto:" + b.dataset.u + "@" + b.dataset.d; });
  });

  // 캐릭터 영상: 고른 캐릭터만 재생, 대기 영상·궁극기 컷신 전환
  const playCharVideo = () => {
    document.querySelectorAll(".char-video").forEach((v) => {
      const on = !v.closest(".dossier-card").hidden;
      if (on) v.play().catch(() => {}); else v.pause();
    });
  };
  document.querySelectorAll(".clip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const box = btn.closest(".char-clip");
      const v = box.querySelector("video");
      box.querySelectorAll(".clip-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      v.loop = btn.dataset.loop === "1";
      v.src = btn.dataset.clip;
      v.play().catch(() => {});
    });
  });
  document.querySelectorAll(".operator-tab").forEach((t) => t.addEventListener("click", () => setTimeout(playCharVideo, 0)));
  playCharVideo();

  const toggleCinemaDim = (forceState) => {
    const next = typeof forceState === "boolean"
      ? forceState
      : !document.body.classList.contains("cinema-dimmed");
    document.body.classList.toggle("cinema-dimmed", next);
    if (cinemaToggleBtn) {
      cinemaToggleBtn.setAttribute("aria-pressed", String(next));
      cinemaToggleBtn.textContent = next
        ? T("☀ 집중 모드 해제")
        : T("◐ 주변 어둡게 (집중 모드)");
    }
  };

  if (cinemaToggleBtn) {
    cinemaToggleBtn.addEventListener("click", () => toggleCinemaDim());
  }
  document.addEventListener("langchange", () => toggleCinemaDim(document.body.classList.contains("cinema-dimmed")));
  if (cinemaDimBackdrop) {
    cinemaDimBackdrop.addEventListener("click", () => toggleCinemaDim(false));
  }

  /* =========================================================
     7. 시각 기록 필터 & 통합 라이트박스 (캐릭터 시트 + 갤러리)
     ========================================================= */
  const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
  const archiveItems = Array.from(document.querySelectorAll(".archive-item"));
  const archiveEmpty = document.getElementById("archiveEmpty");

  const lightbox = document.getElementById("arkLightbox");
  const lbImage = document.getElementById("lbImage");
  const lbTitle = document.getElementById("lbTitle");
  const lbCounter = document.getElementById("lbCounter");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");

  let activePool = [];
  let activeIndex = 0;
  let previousFocus = null;

  const getVisibleArchivePool = () =>
    archiveItems
      .filter((li) => !li.hidden)
      .map((li) => {
        const img = li.querySelector("img");
        const titleEl = li.querySelector("strong");
        return {
          el: li,
          src: img ? img.getAttribute("src") : "",
          alt: titleEl ? titleEl.textContent : img?.getAttribute("alt") || ""
        };
      })
      .filter((entry) => entry.src);

  const showLightboxSlide = (index) => {
    if (!activePool.length) return;
    activeIndex = (index + activePool.length) % activePool.length;
    const item = activePool[activeIndex];
    lbImage.src = item.src;
    lbImage.alt = item.alt;
    lbTitle.textContent = item.alt;
    lbCounter.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(activePool.length).padStart(2, "0")}`;

    const multi = activePool.length > 1;
    lbPrev.style.display = multi ? "" : "none";
    lbNext.style.display = multi ? "" : "none";
  };

  const openLightboxWithPool = (pool, startIndex) => {
    activePool = pool;
    previousFocus = document.activeElement;
    showLightboxSlide(startIndex);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus();
  };

  const closeLightbox = () => {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lbImage.src = "";
    document.body.style.overflow = "";
    if (previousFocus) previousFocus.focus();
  };

  /* 갤러리 항목 클릭 연결 */
  archiveItems.forEach((li) => {
    li.setAttribute("tabindex", "0");
    li.setAttribute("role", "button");
    const activate = () => {
      const pool = getVisibleArchivePool();
      const idx = pool.findIndex((p) => p.el === li);
      if (idx !== -1) openLightboxWithPool(pool, idx);
    };
    li.addEventListener("click", activate);
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
  });

  /* 캐릭터 도시에 원화 확대 클릭 연결 */
  const zoomTriggers = document.querySelectorAll("[data-zoom-src]");
  zoomTriggers.forEach((trigger) => {
    const openSingle = () => {
      openLightboxWithPool(
        [{ src: trigger.dataset.zoomSrc, alt: trigger.dataset.zoomAlt || "" }],
        0
      );
    };
    trigger.addEventListener("click", openSingle);
    if (trigger.tagName !== "BUTTON") {
      trigger.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openSingle();
        }
      });
    }
  });

  /* 갤러리 카테고리 필터 */
  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const cat = chip.dataset.filter;
      filterChips.forEach((c) => c.classList.toggle("is-active", c === chip));

      let visibleCount = 0;
      archiveItems.forEach((item) => {
        const match = cat === "all" || item.dataset.category === cat;
        item.hidden = !match;
        if (match) visibleCount += 1;
      });

      if (archiveEmpty) archiveEmpty.hidden = visibleCount > 0;
    });
  });

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => showLightboxSlide(activeIndex - 1));
  lbNext.addEventListener("click", () => showLightboxSlide(activeIndex + 1));

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  /* 터치 스와이프 */
  let touchX = 0;
  lightbox.addEventListener("touchstart", (e) => {
    touchX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener("touchend", (e) => {
    const delta = e.changedTouches[0].screenX - touchX;
    if (Math.abs(delta) > 45 && activePool.length > 1) {
      showLightboxSlide(delta < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMobileNav();
      closeLightbox();
      toggleCinemaDim(false);
    }
    if (!lightbox.hidden && activePool.length > 1) {
      if (e.key === "ArrowLeft") showLightboxSlide(activeIndex - 1);
      if (e.key === "ArrowRight") showLightboxSlide(activeIndex + 1);
    }
  });

  /* =========================================================
     8. 스크롤 페이드인 옵저버
     ========================================================= */
  const reveals = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  reveals.forEach((el) => revealObserver.observe(el));
});
