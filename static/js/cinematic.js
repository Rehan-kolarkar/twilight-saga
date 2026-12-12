document.addEventListener("DOMContentLoaded", () => {
    const entryGate = document.getElementById("entry-gate");
    const enterBtn = document.getElementById("enter-site-btn");
    const audio = document.getElementById("title-track");
    const musicBtn = document.getElementById("music-toggle-btn");
    const musicLabel = musicBtn ? musicBtn.querySelector(".music-label") : null;
    const volumeSlider = document.getElementById("music-volume-slider");
    const pageMain = document.querySelector("main.page-main");
    const scrollProgress = document.getElementById("scroll-progress");

    const weatherCanvas = document.getElementById("weather-canvas");
    const weatherBtn = document.getElementById("weather-toggle-btn");
    const weatherIcon = document.getElementById("weather-icon");
    const weatherLabel = document.getElementById("weather-label");

    const chaptersDropdown = document.getElementById("chapters-dropdown");
    const chaptersToggle = document.getElementById("chapters-toggle");
    const navHamburger = document.getElementById("nav-hamburger");
    const primaryNav = document.getElementById("primary-nav");

    const modal = document.getElementById("dossier-modal");
    const modalMediaSlot = document.getElementById("dossier-media-slot");
    const modalBadge = document.getElementById("dossier-badge");
    const modalTitle = document.getElementById("dossier-title");
    const modalMeta = document.getElementById("dossier-meta");
    const modalQuote = document.getElementById("dossier-quote");
    const modalSummary = document.getElementById("dossier-summary");
    const modalDetails = document.getElementById("dossier-details");
    const modalCloseBtn = document.getElementById("dossier-close-btn");
    const modalPrevBtn = document.getElementById("dossier-prev-btn");
    const modalNextBtn = document.getElementById("dossier-next-btn");
    const modalCounter = document.getElementById("dossier-counter");

    const pageCache = new Map();
    let currentTriggers = [];
    let currentDossierIndex = -1;
    let lastSortData = null;
    let lastQuizData = null;

    /* --------------------------------------------------
       1. Browser Media Control Center Metadata Fix
          Always shows "Twilight Saga Created by Rehan Kolarkar"
          (never "Quiz | ..." or subpage titles)
    -------------------------------------------------- */
    function setGlobalMediaSession() {
        if (!("mediaSession" in navigator)) return;
        try {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: "Twilight Saga Created by Rehan Kolarkar",
                artist: "Twilight Saga Soundtrack",
                album: "Forks Archive",
                artwork: [
                    { src: `${window.location.origin}/static/images/forest-hero.jpg`, sizes: "512x512", type: "image/jpeg" }
                ]
            });
            navigator.mediaSession.setActionHandler("play", () => {
                if (audio) {
                    sessionStorage.setItem("twilightMuted", "false");
                    audio.play().then(updateMusicUI).catch(updateMusicUI);
                }
            });
            navigator.mediaSession.setActionHandler("pause", () => {
                if (audio) {
                    sessionStorage.setItem("twilightMuted", "true");
                    audio.pause();
                    updateMusicUI();
                }
            });
        } catch {
            // Ignore unsupported MediaSession browsers
        }
    }

    /* --------------------------------------------------
       2. Live Atmospheric Weather Canvas (Rain / Snow / Mist / Off)
    -------------------------------------------------- */
    const WEATHER_MODES = [
        { id: "rain", icon: "🌧", label: "Rain" },
        { id: "snow", icon: "❄", label: "Snow" },
        { id: "mist", icon: "🌫", label: "Mist" },
        { id: "off", icon: "✦", label: "Clear" }
    ];
    let weatherMode = localStorage.getItem("twilightWeather") || "rain";
    let particles = [];
    let weatherCtx = weatherCanvas ? weatherCanvas.getContext("2d") : null;

    function syncWeatherUI() {
        const current = WEATHER_MODES.find((m) => m.id === weatherMode) || WEATHER_MODES[0];
        if (weatherIcon) weatherIcon.textContent = current.icon;
        if (weatherLabel) weatherLabel.textContent = current.label;
        const mistEl = document.querySelector(".ambient-mist");
        if (mistEl) {
            mistEl.style.opacity = weatherMode === "off" ? "0.25" : "1";
        }
    }

    function resizeWeather() {
        if (!weatherCanvas) return;
        weatherCanvas.width = window.innerWidth;
        weatherCanvas.height = window.innerHeight;
        const count = weatherMode === "rain" ? 75 : weatherMode === "snow" ? 55 : 0;
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * weatherCanvas.width,
            y: Math.random() * weatherCanvas.height,
            len: 10 + Math.random() * 14,
            r: 1.2 + Math.random() * 2.2,
            speedY: weatherMode === "rain" ? 6 + Math.random() * 6 : 0.7 + Math.random() * 1.3,
            speedX: weatherMode === "rain" ? -1.4 : -0.4 + Math.random() * 0.8,
            alpha: weatherMode === "rain" ? 0.14 + Math.random() * 0.18 : 0.25 + Math.random() * 0.45
        }));
    }

    function animateWeather() {
        if (weatherCtx && weatherCanvas) {
            weatherCtx.clearRect(0, 0, weatherCanvas.width, weatherCanvas.height);
            if (weatherMode === "rain") {
                weatherCtx.lineWidth = 1;
                for (const p of particles) {
                    weatherCtx.strokeStyle = `rgba(186, 206, 224, ${p.alpha})`;
                    weatherCtx.beginPath();
                    weatherCtx.moveTo(p.x, p.y);
                    weatherCtx.lineTo(p.x + p.speedX * 2, p.y + p.len);
                    weatherCtx.stroke();
                    p.x += p.speedX;
                    p.y += p.speedY;
                    if (p.y > weatherCanvas.height) {
                        p.y = -p.len;
                        p.x = Math.random() * weatherCanvas.width;
                    }
                    if (p.x < 0) p.x = weatherCanvas.width;
                }
            } else if (weatherMode === "snow") {
                for (const p of particles) {
                    weatherCtx.fillStyle = `rgba(241, 231, 220, ${p.alpha})`;
                    weatherCtx.beginPath();
                    weatherCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    weatherCtx.fill();
                    p.x += p.speedX;
                    p.y += p.speedY;
                    if (p.y > weatherCanvas.height) {
                        p.y = -5;
                        p.x = Math.random() * weatherCanvas.width;
                    }
                }
            }
        }
        requestAnimationFrame(animateWeather);
    }

    if (weatherCanvas) {
        syncWeatherUI();
        resizeWeather();
        window.addEventListener("resize", resizeWeather);
        requestAnimationFrame(animateWeather);
    }

    if (weatherBtn) {
        weatherBtn.addEventListener("click", () => {
            const idx = WEATHER_MODES.findIndex((m) => m.id === weatherMode);
            weatherMode = WEATHER_MODES[(idx + 1) % WEATHER_MODES.length].id;
            localStorage.setItem("twilightWeather", weatherMode);
            syncWeatherUI();
            resizeWeather();
        });
    }

    /* --------------------------------------------------
       3. Scroll Progress & Scroll Reveal
    -------------------------------------------------- */
    function updateScrollProgress() {
        if (!scrollProgress) return;
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        scrollProgress.style.width = `${pct}%`;
    }

    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    updateScrollProgress();

    function initScrollReveal() {
        const items = document.querySelectorAll(".reveal-on-scroll");
        if (!items.length) return;
        if (!("IntersectionObserver" in window)) {
            items.forEach((el) => el.classList.add("is-visible"));
            return;
        }
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
        );
        items.forEach((el) => observer.observe(el));
    }

    /* --------------------------------------------------
       4. Persistent Audio + Volume Control
    -------------------------------------------------- */
    function updateMusicUI() {
        if (!musicBtn || !audio) return;
        const isPlaying = !audio.paused;
        musicBtn.classList.toggle("is-playing", isPlaying);
        musicBtn.setAttribute("aria-pressed", String(isPlaying));
        if (musicLabel) {
            musicLabel.textContent = isPlaying ? "Music ON" : "Music OFF";
        }
        if (isPlaying) setGlobalMediaSession();
    }

    function saveAudioTimeOnly() {
        if (!audio || audio.paused) return;
        sessionStorage.setItem("twilightTime", String(audio.currentTime || 0));
    }

    function initAudioOnce() {
        if (!audio) return;
        const savedVol = parseFloat(localStorage.getItem("twilightVolume") || "0.5");
        audio.volume = Number.isNaN(savedVol) ? 0.5 : Math.min(1, Math.max(0, savedVol));
        if (volumeSlider) volumeSlider.value = String(Math.round(audio.volume * 100));

        const hasEntered = sessionStorage.getItem("twilightEntered") === "true";
        if (hasEntered && entryGate) {
            entryGate.classList.add("hidden");
        }

        const userMuted = sessionStorage.getItem("twilightMuted") === "true";
        const savedTime = parseFloat(sessionStorage.getItem("twilightTime") || "0");

        if (hasEntered && !userMuted) {
            const startPlayback = () => {
                if (!Number.isNaN(savedTime) && savedTime > 0 && audio.currentTime === 0) {
                    audio.currentTime =
                        audio.duration && Number.isFinite(audio.duration)
                            ? savedTime % audio.duration
                            : savedTime;
                }
                audio.play().then(updateMusicUI).catch(updateMusicUI);
            };
            if (audio.readyState >= 1) {
                startPlayback();
            } else {
                audio.addEventListener("loadedmetadata", startPlayback, { once: true });
            }
        }
        setGlobalMediaSession();
        updateMusicUI();
    }

    if (audio) {
        initAudioOnce();
        setInterval(saveAudioTimeOnly, 1000);
        window.addEventListener("pagehide", saveAudioTimeOnly);
    }

    if (volumeSlider && audio) {
        volumeSlider.addEventListener("input", () => {
            const v = Number(volumeSlider.value) / 100;
            audio.volume = v;
            localStorage.setItem("twilightVolume", String(v));
        });
    }

    if (enterBtn) {
        enterBtn.addEventListener("click", () => {
            sessionStorage.setItem("twilightEntered", "true");
            sessionStorage.setItem("twilightMuted", "false");
            if (audio) {
                audio.play().then(updateMusicUI).catch(updateMusicUI);
            }
            if (entryGate) entryGate.classList.add("hidden");
        });
    }

    if (musicBtn && audio) {
        musicBtn.addEventListener("click", () => {
            sessionStorage.setItem("twilightEntered", "true");
            if (audio.paused) {
                sessionStorage.setItem("twilightMuted", "false");
                audio.play().then(updateMusicUI).catch(updateMusicUI);
            } else {
                sessionStorage.setItem("twilightMuted", "true");
                saveAudioTimeOnly();
                audio.pause();
                updateMusicUI();
            }
        });
        updateMusicUI();
    }

    /* --------------------------------------------------
       5. Navbar Dropdown & Mobile Drawer
    -------------------------------------------------- */
    function closeMenus() {
        if (chaptersDropdown && chaptersToggle) {
            chaptersDropdown.classList.remove("open");
            chaptersToggle.setAttribute("aria-expanded", "false");
        }
        if (primaryNav && navHamburger) {
            primaryNav.classList.remove("open");
            navHamburger.setAttribute("aria-expanded", "false");
        }
    }

    if (chaptersToggle && chaptersDropdown) {
        chaptersToggle.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = chaptersDropdown.classList.toggle("open");
            chaptersToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    if (navHamburger && primaryNav) {
        navHamburger.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = primaryNav.classList.toggle("open");
            navHamburger.setAttribute("aria-expanded", String(isOpen));
        });
    }

    document.addEventListener("click", (e) => {
        if (chaptersDropdown && !chaptersDropdown.contains(e.target)) {
            chaptersDropdown.classList.remove("open");
            if (chaptersToggle) chaptersToggle.setAttribute("aria-expanded", "false");
        }
    });

    function updateActiveNav(pathname) {
        document.querySelectorAll(".nav-links a").forEach((link) => {
            const href = link.getAttribute("href");
            if (!href) return;
            const isHome = href === "/" && pathname === "/";
            const isExactPart = href.startsWith("/part/") && pathname === href;
            const isSection = !href.startsWith("/part/") && href !== "/" && pathname.startsWith(href);
            link.classList.toggle("active", isHome || isExactPart || isSection);
        });
        if (chaptersToggle) {
            const onChapter = pathname.startsWith("/part/") || pathname === "/saga";
            chaptersToggle.classList.toggle("active", onChapter);
        }
    }

    /* --------------------------------------------------
       6. Global Cinematic Dossier Modal
    -------------------------------------------------- */
    function createFallbackBox(initial) {
        const div = document.createElement("div");
        div.className = "portrait-fallback";
        div.innerHTML = `<span>${initial || "✦"}</span><small>Add portrait in static/images</small>`;
        return div;
    }

    function renderDossierAt(index) {
        if (!modal || !currentTriggers.length) return;
        const safeIndex = (index + currentTriggers.length) % currentTriggers.length;
        currentDossierIndex = safeIndex;
        const trigger = currentTriggers[safeIndex];

        modalTitle.textContent = trigger.dataset.title || "";
        modalBadge.textContent = trigger.dataset.badge || "";
        modalMeta.textContent = trigger.dataset.meta || "";
        modalQuote.textContent = trigger.dataset.quote ? `“${trigger.dataset.quote}”` : "";
        modalSummary.textContent = trigger.dataset.summary || "";
        modalDetails.textContent = trigger.dataset.details || "";
        modalCounter.textContent = `${safeIndex + 1} / ${currentTriggers.length}`;

        if (modalMediaSlot) {
            modalMediaSlot.innerHTML = "";
            modalMediaSlot.classList.toggle("is-landscape", trigger.dataset.dossierType === "landscape");
            if (trigger.dataset.image) {
                const img = document.createElement("img");
                img.src = trigger.dataset.image;
                img.alt = trigger.dataset.title || "Dossier image";
                img.onerror = () => {
                    modalMediaSlot.innerHTML = "";
                    modalMediaSlot.appendChild(createFallbackBox((trigger.dataset.title || "T")[0]));
                };
                modalMediaSlot.appendChild(img);
            }
        }
    }

    function openDossierModal(index) {
        if (!modal) return;
        renderDossierAt(index);
        modal.classList.remove("hidden");
        document.body.classList.add("modal-open");
        if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeDossierModal() {
        if (!modal || modal.classList.contains("hidden")) return;
        modal.classList.add("hidden");
        document.body.classList.remove("modal-open");
        if (modalMediaSlot) modalMediaSlot.innerHTML = "";
    }

    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target.hasAttribute("data-close-modal")) closeDossierModal();
        });
    }
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeDossierModal);
    if (modalPrevBtn) modalPrevBtn.addEventListener("click", () => renderDossierAt(currentDossierIndex - 1));
    if (modalNextBtn) modalNextBtn.addEventListener("click", () => renderDossierAt(currentDossierIndex + 1));

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeMenus();
            closeDossierModal();
        } else if (modal && !modal.classList.contains("hidden")) {
            if (e.key === "ArrowLeft") renderDossierAt(currentDossierIndex - 1);
            if (e.key === "ArrowRight") renderDossierAt(currentDossierIndex + 1);
        }
    });

    /* --------------------------------------------------
       7. Shareable PNG Card Generator (HTML5 Canvas)
    -------------------------------------------------- */
    function downloadShareCard({ filename, badge, heading, subtitle, bodyText, accent, crest }) {
        const canvas = document.createElement("canvas");
        canvas.width = 1080;
        canvas.height = 1350;
        const ctx = canvas.getContext("2d");

        // Dark obsidian radial backdrop
        const bg = ctx.createRadialGradient(540, 260, 40, 540, 675, 920);
        bg.addColorStop(0, "#291a12");
        bg.addColorStop(0.55, "#110b08");
        bg.addColorStop(1, "#060504");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Outer & inner gold border
        ctx.strokeStyle = accent || "#c88952";
        ctx.lineWidth = 4;
        ctx.strokeRect(48, 48, 984, 1254);
        ctx.strokeStyle = "rgba(200, 137, 82, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(68, 68, 944, 1214);

        ctx.textAlign = "center";

        // Top Kicker
        ctx.fillStyle = "#c88952";
        ctx.font = "600 24px sans-serif";
        ctx.fillText("THE TWILIGHT SAGA ARCHIVE", 540, 165);

        // Crest Symbol
        ctx.fillStyle = accent || "#e3aa72";
        ctx.font = "96px Georgia, serif";
        ctx.fillText(crest || "✦", 540, 325);

        // Badge
        ctx.fillStyle = accent || "#e3aa72";
        ctx.font = "600 28px sans-serif";
        ctx.fillText(badge.toUpperCase(), 540, 420);

        // Main Heading (wrapped)
        ctx.fillStyle = "#f3eae0";
        ctx.font = "700 58px Georgia, serif";
        wrapCanvasText(ctx, heading, 540, 535, 840, 72);

        // Subtitle / Rank
        if (subtitle) {
            ctx.fillStyle = "#e3aa72";
            ctx.font = "italic 38px Georgia, serif";
            ctx.fillText(subtitle, 540, 730);
        }

        // Body text
        ctx.fillStyle = "#bfb0a0";
        ctx.font = "30px sans-serif";
        wrapCanvasText(ctx, bodyText, 540, 840, 800, 46);

        // Divider line
        ctx.strokeStyle = "rgba(200, 137, 82, 0.45)";
        ctx.beginPath();
        ctx.moveTo(300, 1110);
        ctx.lineTo(780, 1110);
        ctx.stroke();

        // Footer credit
        ctx.fillStyle = "#f3eae0";
        ctx.font = "600 26px Georgia, serif";
        ctx.fillText("TWILIGHT SAGA CREATED BY REHAN KOLARKAR", 540, 1175);
        ctx.fillStyle = "#8f8072";
        ctx.font = "22px sans-serif";
        ctx.fillText("twilight-saga.onrender.com", 540, 1222);

        const link = document.createElement("a");
        link.download = filename || "twilight-saga-card.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
    }

    function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
        const words = String(text || "").split(" ");
        let line = "";
        let currY = y;
        for (const word of words) {
            const test = line ? `${line} ${word}` : word;
            if (ctx.measureText(test).width > maxWidth && line) {
                ctx.fillText(line, x, currY);
                line = word;
                currY += lineHeight;
            } else {
                line = test;
            }
        }
        if (line) ctx.fillText(line, x, currY);
    }

    /* --------------------------------------------------
       8. 5-Star Website Rating (Post-Quiz & Before-Exit Modal)
    -------------------------------------------------- */
    const exitRatingModal = document.getElementById("exit-rating-modal");
    const exitRatingClose = document.getElementById("exit-rating-close");

    function closeExitRatingModal() {
        if (!exitRatingModal || exitRatingModal.classList.contains("hidden")) return;
        exitRatingModal.classList.add("hidden");
        document.body.classList.remove("modal-open");
    }

    if (exitRatingModal) {
        exitRatingModal.addEventListener("click", (e) => {
            if (e.target.hasAttribute("data-close-exit-rating")) closeExitRatingModal();
        });
    }
    if (exitRatingClose) exitRatingClose.addEventListener("click", closeExitRatingModal);

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeExitRatingModal();
    });

    // Trigger once before leaving the website if user has not rated yet
    document.addEventListener("mouseout", (e) => {
        if (e.clientY > 12) return;
        if (localStorage.getItem("twilightStarRating")) return;
        if (sessionStorage.getItem("twilightExitPromptShown") === "true") return;
        if (entryGate && !entryGate.classList.contains("hidden")) return;
        if (modal && !modal.classList.contains("hidden")) return;
        if (!exitRatingModal) return;

        sessionStorage.setItem("twilightExitPromptShown", "true");
        exitRatingModal.classList.remove("hidden");
        document.body.classList.add("modal-open");
        bindStarRatingWidgets();
    });

    function refreshAllRatingAverages() {
        fetch("/api/rate")
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
                if (!data || data.count <= 0) return;
                const text = `Community rating: ${data.average} / 5 ★ (${data.count} ${data.count === 1 ? "review" : "reviews"})`;
                document.querySelectorAll("[data-rating-avg]").forEach((el) => {
                    el.textContent = text;
                });
            })
            .catch(() => {});
    }

    function bindStarRatingWidgets() {
        const saved = Number(localStorage.getItem("twilightStarRating") || "0");

        document.querySelectorAll("[data-star-widget]").forEach((row) => {
            const key = row.dataset.starWidget;
            const statusEl = document.querySelector(`[data-rating-status="${key}"]`);
            const stars = Array.from(row.querySelectorAll(".star-btn"));

            const paintStars = (count, cls) => {
                stars.forEach((btn) => {
                    btn.classList.toggle(cls, Number(btn.dataset.star) <= count);
                });
            };

            if (saved > 0) {
                paintStars(saved, "is-filled");
                if (statusEl) {
                    statusEl.textContent = `Thank you! You rated this archive ${saved} / 5 ★`;
                }
            }

            if (row.dataset.bound === "true") return;
            row.dataset.bound = "true";

            stars.forEach((btn) => {
                const val = Number(btn.dataset.star);
                btn.addEventListener("mouseenter", () => paintStars(val, "is-hovered"));
                btn.addEventListener("mouseleave", () => paintStars(0, "is-hovered"));
                btn.addEventListener("click", () => {
                    localStorage.setItem("twilightStarRating", String(val));
                    document.querySelectorAll("[data-star-widget]").forEach((otherRow) => {
                        otherRow.querySelectorAll(".star-btn").forEach((b) => {
                            b.classList.toggle("is-filled", Number(b.dataset.star) <= val);
                        });
                    });
                    const msg =
                        val === 5
                            ? "Thank you for the 5 / 5 ★! Glad you loved the Twilight Saga Archive."
                            : `Thank you for rating the site ${val} / 5 ★!`;
                    document.querySelectorAll("[data-rating-status]").forEach((el) => {
                        el.textContent = msg;
                    });

                    fetch("/api/rate", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ stars: val })
                    })
                        .then((r) => (r.ok ? r.json() : null))
                        .then((data) => {
                            if (data && data.count > 0) {
                                const text = `Community rating: ${data.average} / 5 ★ (${data.count} ${data.count === 1 ? "review" : "reviews"})`;
                                document.querySelectorAll("[data-rating-avg]").forEach((el) => {
                                    el.textContent = text;
                                });
                            }
                        })
                        .catch(() => {});

                    if (key === "exit") {
                        setTimeout(closeExitRatingModal, 1100);
                    }
                });
            });
        });

        refreshAllRatingAverages();
    }
    bindStarRatingWidgets();

    /* --------------------------------------------------
       9. Smooth Centered Result Reveal Helper
    -------------------------------------------------- */
    function revealResultCard(el) {
        if (!el) return;
        el.classList.remove("hidden");
        requestAnimationFrame(() => {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.remove("is-highlighted");
            void el.offsetWidth;
            el.classList.add("is-highlighted");
            setTimeout(() => el.classList.remove("is-highlighted"), 1400);
        });
    }

    /* --------------------------------------------------
       10. Multi-Mode Quiz Question Bank (6 Normal + 6 Hardcore)
    -------------------------------------------------- */
    const QUIZ_BANK = [
        {
            q: "(Twilight) Which town does Bella Swan move to at the start of the story?",
            options: ["Forks, Washington", "Beacon Hills, California", "Mystic Falls, Virginia"],
            answer: 0,
            note: "Forks is one of the rainiest towns in the continental United States—perfect cover for the Cullens."
        },
        {
            q: "(Twilight) What happens to the Cullens' skin in direct sunlight?",
            options: ["It turns to ash", "It sparkles like diamonds", "It turns invisible"],
            answer: 1,
            note: "Their crystalline skin refracts sunlight like thousands of tiny diamonds."
        },
        {
            q: "(New Moon) In which Italian city does Bella race to stop Edward from confronting the Volturi?",
            options: ["Venice", "Volterra", "Florence"],
            answer: 1,
            note: "The Volturi have ruled the vampire world from ancient Volterra for millennia."
        },
        {
            q: "(Eclipse) Who creates the army of newborn vampires in Seattle?",
            options: ["Victoria", "Jane", "Rosalie"],
            answer: 0,
            note: "Victoria raised the newborn army through Riley to avenge James."
        },
        {
            q: "(Breaking Dawn – Part 1) Where do Edward and Bella spend their honeymoon?",
            options: ["Isle Esme", "La Push", "Denali"],
            answer: 0,
            note: "Carlisle gifted the private island off the coast of Brazil to Esme."
        },
        {
            q: "(Breaking Dawn – Part 2) What special gift does Bella have as a newborn vampire?",
            options: ["Mind reading", "A mental shield", "Seeing the future"],
            answer: 1,
            note: "Bella's shield blocks psychic attacks—including Jane's pain illusion and Aro's telepathy."
        },
        {
            q: "(Hardcore) In what year was Edward Anthony Masen turned by Carlisle Cullen?",
            options: ["1901", "1918", "1927"],
            answer: 1,
            note: "Carlisle transformed Edward in Chicago during the 1918 influenza pandemic."
        },
        {
            q: "(Hardcore) What is Jasper Hale's special vampire gift?",
            options: ["Controlling emotions (Pathokinesis)", "Superhuman strength", "Tracking scents across oceans"],
            answer: 0,
            note: "Jasper senses and alters the emotional atmosphere of anyone around him."
        },
        {
            q: "(Hardcore) Which band performs 'Supermassive Black Hole' during the Thunderball baseball scene?",
            options: ["Paramore", "Muse", "Linkin Park"],
            answer: 1,
            note: "Muse's 'Supermassive Black Hole' became the iconic anthem of the storm clearing match."
        },
        {
            q: "(Hardcore) How does Renesmee's gift work?",
            options: ["She reads thoughts from afar", "She projects thoughts and memories through touch", "She sees alternate futures"],
            answer: 1,
            note: "Renesmee's gift is the exact mirror of Edward's: she shows her thoughts by placing her hand on someone's cheek."
        },
        {
            q: "(Hardcore) Which Volturi guard member can inflict an illusion of burning pain with a glance?",
            options: ["Alec", "Jane", "Demetri"],
            answer: 1,
            note: "Jane's single word 'Pain' incapacitates nearly any vampire—except those under Bella's shield."
        },
        {
            q: "(Hardcore) Who saves Emmett Cullen from a bear attack before Carlisle turns him?",
            options: ["Alice", "Esme", "Rosalie"],
            answer: 2,
            note: "Rosalie carried Emmett over a hundred miles back to Carlisle in 1935."
        }
    ];

    /* --------------------------------------------------
       11. Per-Page Interaction Binding
    -------------------------------------------------- */
    function bindPageInteractions() {
        initScrollReveal();
        updateScrollProgress();

        // Graceful fallback for new character portraits not downloaded yet
        document.querySelectorAll(".char-portrait-img").forEach((img) => {
            const replaceWithFallback = () => {
                const frame = img.closest(".img-frame");
                if (!frame || frame.querySelector(".portrait-fallback")) return;
                img.remove();
                frame.insertBefore(createFallbackBox(img.dataset.initials || "✦"), frame.firstChild);
            };
            img.addEventListener("error", replaceWithFallback, { once: true });
            if (img.complete && img.naturalWidth === 0) replaceWithFallback();
        });

        // Character Faction Filter Pills
        const filterButtons = document.querySelectorAll(".filter-pill");
        const charCards = document.querySelectorAll("#characters-grid .cinematic-card");
        if (filterButtons.length && charCards.length) {
            filterButtons.forEach((btn) => {
                btn.addEventListener("click", () => {
                    const filter = btn.dataset.filter;
                    filterButtons.forEach((b) => {
                        const active = b === btn;
                        b.classList.toggle("active", active);
                        b.setAttribute("aria-selected", String(active));
                    });
                    charCards.forEach((card) => {
                        const match = filter === "all" || card.dataset.faction === filter;
                        card.classList.toggle("hidden", !match);
                    });
                    refreshVisibleTriggers();
                });
            });
        }

        // Modal Triggers (only visible cards)
        function refreshVisibleTriggers() {
            currentTriggers = Array.from(document.querySelectorAll(".cinematic-card:not(.hidden) .cinematic-trigger"));
        }
        refreshVisibleTriggers();

        document.querySelectorAll(".cinematic-trigger").forEach((trigger) => {
            trigger.addEventListener("click", () => {
                refreshVisibleTriggers();
                const idx = currentTriggers.indexOf(trigger);
                if (idx >= 0) openDossierModal(idx);
            });
        });

        // Thunderball Video <-> Music coordination
        const clipVideo = document.getElementById("thunderball-video");
        if (clipVideo && audio) {
            clipVideo.addEventListener("play", () => {
                if (!audio.paused) {
                    saveAudioTimeOnly();
                    audio.pause();
                    updateMusicUI();
                }
            });
            const resumeTitleIfEnabled = () => {
                if (sessionStorage.getItem("twilightMuted") !== "true") {
                    audio.play().then(updateMusicUI).catch(updateMusicUI);
                }
            };
            clipVideo.addEventListener("pause", resumeTitleIfEnabled);
            clipVideo.addEventListener("ended", resumeTitleIfEnabled);
        }

        // Blood or Fur Sorter + Downloadable Crest Card
        const sortForm = document.getElementById("sorting-quiz-form");
        const sortResult = document.getElementById("sorting-result");
        const sortCrest = document.getElementById("result-crest");
        const sortBadge = document.getElementById("result-badge");
        const sortHeading = document.getElementById("result-heading");
        const sortDesc = document.getElementById("result-description");
        const sortAgainBtn = document.getElementById("sort-again-btn");
        const downloadSortBtn = document.getElementById("download-sort-card-btn");

        if (sortForm && sortResult) {
            sortForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const nameInput = document.getElementById("sorter-name");
                const name = (nameInput ? nameInput.value.trim() : "") || "Traveler";
                const answers = [...sortForm.querySelectorAll("input[type='radio']:checked")].map((el) => el.value);

                let vampireScore = 0;
                let wolfScore = 0;
                answers.forEach((val) => {
                    if (val === "vampire") vampireScore += 1;
                    if (val === "wolf") wolfScore += 1;
                });

                if (vampireScore >= wolfScore) {
                    lastSortData = {
                        filename: `twilight-coven-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`,
                        crest: "✦",
                        badge: "BLOOD • COVEN SORTED",
                        heading: `${name}, You Walk Among Vampires`,
                        subtitle: "Olympic Coven Allegiance",
                        bodyText: "Drawn to timeless stillness, shadow, and quiet strength, your spirit aligns with the ancient covens of the Twilight world.",
                        accent: "#c88952"
                    };
                } else {
                    lastSortData = {
                        filename: `twilight-pack-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`,
                        crest: "☾",
                        badge: "FUR • QUILEUTE PACK SORTED",
                        heading: `${name}, You Run With the Wolves`,
                        subtitle: "Quileute Pack Allegiance",
                        bodyText: "Fierce, warm, and bound by loyalty along the misty Pacific coast, your spirit answers the call of the Quileute wolf pack.",
                        accent: "#c84646"
                    };
                }

                if (sortCrest) sortCrest.textContent = lastSortData.crest;
                sortBadge.textContent = lastSortData.badge;
                sortHeading.textContent = lastSortData.heading;
                sortDesc.textContent = lastSortData.bodyText;
                revealResultCard(sortResult);
            });

            if (downloadSortBtn) {
                downloadSortBtn.addEventListener("click", () => {
                    if (lastSortData) downloadShareCard(lastSortData);
                });
            }

            if (sortAgainBtn) {
                sortAgainBtn.addEventListener("click", () => {
                    sortForm.reset();
                    sortResult.classList.add("hidden");
                    sortForm.scrollIntoView({ behavior: "smooth", block: "start" });
                });
            }
        }

        // Multi-Mode Interactive Quiz + Downloadable Score Card
        const startScreen = document.getElementById("quiz-start-screen");
        const quizStage = document.getElementById("quiz-stage");
        const quizResult = document.getElementById("saga-quiz-result");
        const stepLabel = document.getElementById("quiz-step-label");
        const liveScoreEl = document.getElementById("quiz-live-score");
        const progressFill = document.getElementById("quiz-progress-fill");
        const questionText = document.getElementById("quiz-question-text");
        const optionsList = document.getElementById("quiz-options-list");
        const answerFeedback = document.getElementById("quiz-answer-feedback");
        const nextBtn = document.getElementById("quiz-next-btn");
        const retakeBtn = document.getElementById("retake-quiz-btn");
        const downloadQuizBtn = document.getElementById("download-quiz-card-btn");

        if (startScreen && quizStage && quizResult) {
            let activeQuestions = [];
            let qIndex = 0;
            let score = 0;
            let playerName = "Traveler";
            let modeName = "Normal Mode";

            function renderQuestion() {
                const item = activeQuestions[qIndex];
                stepLabel.textContent = `QUESTION ${qIndex + 1} / ${activeQuestions.length}`;
                liveScoreEl.textContent = `Score: ${score}`;
                progressFill.style.width = `${(qIndex / activeQuestions.length) * 100}%`;
                questionText.textContent = item.q;
                optionsList.innerHTML = "";
                answerFeedback.classList.add("hidden");
                nextBtn.classList.add("hidden");

                item.options.forEach((optText, idx) => {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "quiz-option-btn";
                    btn.textContent = optText;
                    btn.addEventListener("click", () => {
                        const allBtns = optionsList.querySelectorAll(".quiz-option-btn");
                        allBtns.forEach((b) => (b.disabled = true));
                        if (idx === item.answer) {
                            score += 1;
                            btn.classList.add("is-correct");
                            answerFeedback.textContent = `Correct! ${item.note}`;
                        } else {
                            btn.classList.add("is-wrong");
                            if (allBtns[item.answer]) allBtns[item.answer].classList.add("is-correct");
                            answerFeedback.textContent = `Not quite — ${item.note}`;
                        }
                        liveScoreEl.textContent = `Score: ${score}`;
                        progressFill.style.width = `${((qIndex + 1) / activeQuestions.length) * 100}%`;
                        answerFeedback.classList.remove("hidden");
                        nextBtn.textContent =
                            qIndex + 1 < activeQuestions.length ? "Next Question →" : "See Final Score →";
                        nextBtn.classList.remove("hidden");
                    });
                    optionsList.appendChild(btn);
                });
            }

            function finishQuiz() {
                quizStage.classList.add("hidden");
                const total = activeQuestions.length;
                const pct = score / total;
                let rank = "Forks Newcomer";
                let note = "Explore the five chapters and timeline, then challenge the quiz again!";
                if (pct === 1) {
                    rank = "Volturi Lorekeeper";
                    note = "Flawless! Every detail from rainy Forks to Volterra is crystal clear to you.";
                } else if (pct >= 0.7) {
                    rank = "Olympic Coven Confidant";
                    note = "Impressive command of the Twilight films, gifts, and lore.";
                }

                document.getElementById("saga-score-badge").textContent = `${modeName.toUpperCase()} • ${score} / ${total}`;
                document.getElementById("saga-score-heading").textContent = `${playerName} Scored ${score} out of ${total}`;
                document.getElementById("saga-score-rank").textContent = `Rank: ${rank}`;
                document.getElementById("saga-score-note").textContent = note;

                lastQuizData = {
                    filename: `twilight-quiz-score-${score}-of-${total}.png`,
                    crest: "✦",
                    badge: `${modeName} • ${score} / ${total}`,
                    heading: `${playerName}`,
                    subtitle: `Rank: ${rank}`,
                    bodyText: note,
                    accent: "#e3aa72"
                };

                revealResultCard(quizResult);
                bindStarRatingWidgets();
            }

            startScreen.querySelectorAll("[data-quiz-mode]").forEach((btn) => {
                btn.addEventListener("click", () => {
                    const nameInput = document.getElementById("quiz-player-name");
                    playerName = (nameInput ? nameInput.value.trim() : "") || "Twilight Fan";
                    const isHardcore = btn.dataset.quizMode === "hardcore";
                    modeName = isHardcore ? "Hardcore Fan Mode" : "Normal Mode";
                    activeQuestions = isHardcore ? QUIZ_BANK.slice(0, 12) : QUIZ_BANK.slice(0, 6);
                    qIndex = 0;
                    score = 0;
                    startScreen.classList.add("hidden");
                    quizResult.classList.add("hidden");
                    quizStage.classList.remove("hidden");
                    renderQuestion();
                });
            });

            nextBtn.addEventListener("click", () => {
                if (qIndex + 1 < activeQuestions.length) {
                    qIndex += 1;
                    renderQuestion();
                } else {
                    finishQuiz();
                }
            });

            if (downloadQuizBtn) {
                downloadQuizBtn.addEventListener("click", () => {
                    if (lastQuizData) downloadShareCard(lastQuizData);
                });
            }

            if (retakeBtn) {
                retakeBtn.addEventListener("click", () => {
                    quizResult.classList.add("hidden");
                    quizStage.classList.add("hidden");
                    startScreen.classList.remove("hidden");
                    startScreen.scrollIntoView({ behavior: "smooth", block: "center" });
                });
            }
        }
    }

    /* --------------------------------------------------
       12. Seamless PJAX Navigation (Preserves Audio & MediaSession)
    -------------------------------------------------- */
    if (pageMain) {
        pageCache.set(window.location.pathname, {
            html: pageMain.innerHTML,
            title: document.title
        });
    }

    let activeController = null;

    async function navigateTo(url, pushHistory = true) {
        if (!pageMain) {
            window.location.href = url;
            return;
        }

        closeMenus();
        closeDossierModal();

        const targetUrl = new URL(url, window.location.origin);
        const path = targetUrl.pathname;

        if (
            path !== "/thunderball" &&
            audio &&
            audio.paused &&
            sessionStorage.getItem("twilightEntered") === "true" &&
            sessionStorage.getItem("twilightMuted") !== "true"
        ) {
            audio.play().then(updateMusicUI).catch(updateMusicUI);
        }

        if (pageCache.has(path)) {
            const cached = pageCache.get(path);
            pageMain.innerHTML = cached.html;
            document.title = cached.title;
            setGlobalMediaSession();
            if (pushHistory) window.history.pushState({}, "", targetUrl.href);
            updateActiveNav(path);
            bindPageInteractions();
            window.scrollTo({ top: 0, behavior: "instant" });
            return;
        }

        if (activeController) activeController.abort();
        activeController = new AbortController();

        pageMain.style.opacity = "0.45";

        try {
            const response = await fetch(targetUrl.href, { signal: activeController.signal });
            if (!response.ok) {
                window.location.href = targetUrl.href;
                return;
            }
            const htmlText = await response.text();
            const doc = new DOMParser().parseFromString(htmlText, "text/html");
            const nextMain = doc.querySelector("main.page-main");

            if (!nextMain) {
                window.location.href = targetUrl.href;
                return;
            }

            const nextTitle = doc.title || document.title;
            pageCache.set(path, { html: nextMain.innerHTML, title: nextTitle });
            pageMain.innerHTML = nextMain.innerHTML;
            document.title = nextTitle;
            setGlobalMediaSession();

            if (pushHistory) window.history.pushState({}, "", targetUrl.href);
            updateActiveNav(path);
            bindPageInteractions();
            window.scrollTo({ top: 0, behavior: "instant" });
        } catch (err) {
            if (err.name !== "AbortError") window.location.href = targetUrl.href;
        } finally {
            pageMain.style.opacity = "1";
        }
    }

    document.addEventListener("click", (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const anchor = e.target.closest("a");
        if (!anchor) return;

        const href = anchor.getAttribute("href");
        if (!href || href.startsWith("#") || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

        const url = new URL(anchor.href, window.location.origin);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname && url.hash) return;

        e.preventDefault();
        navigateTo(url.href, true);
    });

    window.addEventListener("popstate", () => {
        navigateTo(window.location.href, false);
    });

    bindPageInteractions();
});