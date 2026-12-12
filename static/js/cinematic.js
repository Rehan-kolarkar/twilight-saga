document.addEventListener("DOMContentLoaded", () => {
    const entryGate = document.getElementById("entry-gate");
    const enterBtn = document.getElementById("enter-site-btn");
    const audio = document.getElementById("title-track");
    const musicBtn = document.getElementById("music-toggle-btn");
    const pageMain = document.querySelector("main.page-main");
    const pageCache = new Map();

    function updateMusicLabel() {
        if (!musicBtn || !audio) return;
        musicBtn.textContent = audio.paused ? "Music OFF" : "Music ON";
    }

    function saveAudioState() {
        if (!audio) return;
        sessionStorage.setItem("twilightTime", String(audio.currentTime || 0));
        sessionStorage.setItem("twilightMuted", audio.paused ? "true" : "false");
    }

    function initAudioOnce() {
        if (!audio) return;
        audio.volume = 0.5;

        if (sessionStorage.getItem("twilightEntered") === "true" && entryGate) {
            entryGate.classList.add("hidden");
        }

        const wasMuted = sessionStorage.getItem("twilightMuted") === "true";
        const savedTime = parseFloat(sessionStorage.getItem("twilightTime") || "0");

        if (sessionStorage.getItem("twilightEntered") === "true" && !wasMuted) {
            const startPlayback = () => {
                if (!Number.isNaN(savedTime) && savedTime > 0 && audio.currentTime === 0) {
                    if (audio.duration && Number.isFinite(audio.duration)) {
                        audio.currentTime = savedTime % audio.duration;
                    } else {
                        audio.currentTime = savedTime;
                    }
                }
                audio.play().then(updateMusicLabel).catch(updateMusicLabel);
            };

            if (audio.readyState >= 1) {
                startPlayback();
            } else {
                audio.addEventListener("loadedmetadata", startPlayback, { once: true });
            }
        }
        updateMusicLabel();
    }

    if (audio) {
        initAudioOnce();
        setInterval(saveAudioState, 500);
        window.addEventListener("pagehide", saveAudioState);
    }

    if (enterBtn) {
        enterBtn.addEventListener("click", () => {
            sessionStorage.setItem("twilightEntered", "true");
            sessionStorage.setItem("twilightMuted", "false");
            if (audio) {
                audio.volume = 0.5;
                audio.play().then(updateMusicLabel).catch(updateMusicLabel);
                saveAudioState();
            }
            if (entryGate) {
                entryGate.classList.add("hidden");
            }
        });
    }

    if (musicBtn && audio) {
        musicBtn.addEventListener("click", () => {
            if (audio.paused) {
                sessionStorage.setItem("twilightMuted", "false");
                audio.play().then(updateMusicLabel).catch(updateMusicLabel);
            } else {
                sessionStorage.setItem("twilightMuted", "true");
                audio.pause();
                updateMusicLabel();
            }
            saveAudioState();
        });
        updateMusicLabel();
    }

    function updateActiveNav(pathname) {
        document.querySelectorAll(".nav-links a").forEach((link) => {
            const href = link.getAttribute("href");
            if (!href) return;
            const isExactPart = href.startsWith("/part/") && pathname === href;
            const isSectionMatch = !href.startsWith("/part/") && href !== "/" && pathname.startsWith(href);
            link.classList.toggle("active", isExactPart || isSectionMatch);
        });
    }

    function bindPageInteractions() {
        const clipVideo = document.getElementById("thunderball-video");
        if (clipVideo && audio) {
            clipVideo.addEventListener("play", () => {
                audio.pause();
                updateMusicLabel();
            });
            const resumeTitleIfEnabled = () => {
                if (sessionStorage.getItem("twilightMuted") !== "true") {
                    audio.play().then(updateMusicLabel).catch(updateMusicLabel);
                }
            };
            clipVideo.addEventListener("pause", resumeTitleIfEnabled);
            clipVideo.addEventListener("ended", resumeTitleIfEnabled);
        }

        const dossierSection = document.getElementById("bottom-cinematic-dossier");
        const dossierActive = document.getElementById("dossier-active");
        const dossierImg = document.getElementById("dossier-image");
        const dossierBadge = document.getElementById("dossier-badge");
        const dossierTitle = document.getElementById("dossier-title");
        const dossierMeta = document.getElementById("dossier-meta");
        const dossierQuote = document.getElementById("dossier-quote");
        const dossierSummary = document.getElementById("dossier-summary");
        const dossierDetails = document.getElementById("dossier-details");

        document.querySelectorAll(".cinematic-trigger").forEach((trigger) => {
            trigger.addEventListener("click", () => {
                if (!dossierSection || !dossierActive) return;

                dossierTitle.textContent = trigger.dataset.title || "";
                dossierBadge.textContent = trigger.dataset.badge || "";
                dossierMeta.textContent = trigger.dataset.meta || "";
                dossierQuote.textContent = trigger.dataset.quote ? `“${trigger.dataset.quote}”` : "";
                dossierSummary.textContent = trigger.dataset.summary || "";
                dossierDetails.textContent = trigger.dataset.details || "";

                if (dossierImg) {
                    dossierImg.src = trigger.dataset.image || "";
                    dossierImg.alt = trigger.dataset.title || "Dossier image";
                }

                dossierActive.classList.remove("hidden");
                dossierSection.scrollIntoView({ behavior: "smooth", block: "start" });
            });
        });

        const sortForm = document.getElementById("sorting-quiz-form");
        const sortResult = document.getElementById("sorting-result");
        const sortBadge = document.getElementById("result-badge");
        const sortHeading = document.getElementById("result-heading");
        const sortDesc = document.getElementById("result-description");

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
                    sortBadge.textContent = "BLOOD • COVEN SORTED";
                    sortHeading.textContent = `${name}, You Walk Among Vampires`;
                    sortDesc.textContent =
                        "Drawn to timeless stillness, shadow, and quiet strength, your spirit aligns with the ancient covens of the Twilight world.";
                } else {
                    sortBadge.textContent = "FUR • QUILEUTE PACK SORTED";
                    sortHeading.textContent = `${name}, You Run With the Wolves`;
                    sortDesc.textContent =
                        "Fierce, warm, and bound by loyalty along the misty Pacific coast, your spirit answers the call of the Quileute wolf pack.";
                }

                sortResult.classList.remove("hidden");
                sortResult.scrollIntoView({ behavior: "smooth", block: "nearest" });
            });
        }

        const sagaQuizForm = document.getElementById("saga-quiz-form");
        const sagaResult = document.getElementById("saga-quiz-result");
        const sagaBadge = document.getElementById("saga-score-badge");
        const sagaHeading = document.getElementById("saga-score-heading");
        const sagaNote = document.getElementById("saga-score-note");

        if (sagaQuizForm && sagaResult) {
            const answerKey = {
                sq1: "a",
                sq2: "b",
                sq3: "b",
                sq4: "a",
                sq5: "a",
                sq6: "b"
            };

            sagaQuizForm.addEventListener("submit", (e) => {
                e.preventDefault();
                let score = 0;
                const total = Object.keys(answerKey).length;

                Object.entries(answerKey).forEach(([qName, correctVal]) => {
                    const chosen = sagaQuizForm.querySelector(`input[name='${qName}']:checked`);
                    if (chosen && chosen.value === correctVal) {
                        score += 1;
                    }
                });

                sagaBadge.textContent = `SCORE: ${score} / ${total}`;
                sagaHeading.textContent = `You Scored ${score} out of ${total}`;

                if (score === total) {
                    sagaNote.textContent = "Every detail from Forks to Volterra is clear to you.";
                } else if (score >= 4) {
                    sagaNote.textContent = "Strong knowledge across the Twilight films and lore.";
                } else {
                    sagaNote.textContent = "Explore each part router and try the quiz again anytime.";
                }

                sagaResult.classList.remove("hidden");
                sagaResult.scrollIntoView({ behavior: "smooth", block: "nearest" });
            });
        }
    }

    if (pageMain) {
        pageCache.set(window.location.pathname, pageMain.innerHTML);
    }

    let activeController = null;

    async function navigateTo(url, pushHistory = true) {
        if (!pageMain) {
            window.location.href = url;
            return;
        }

        const targetUrl = new URL(url, window.location.origin);
        const path = targetUrl.pathname;

        if (path !== "/thunderball" && audio && audio.paused && sessionStorage.getItem("twilightMuted") !== "true") {
            audio.play().then(updateMusicLabel).catch(updateMusicLabel);
        }

        if (pageCache.has(path)) {
            pageMain.innerHTML = pageCache.get(path);
            if (pushHistory) {
                window.history.pushState({}, "", targetUrl.href);
            }
            updateActiveNav(path);
            bindPageInteractions();
            window.scrollTo({ top: 0, behavior: "instant" });
            return;
        }

        if (activeController) {
            activeController.abort();
        }
        activeController = new AbortController();

        pageMain.style.opacity = "0.55";
        pageMain.style.transition = "opacity 0.18s ease";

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

            pageCache.set(path, nextMain.innerHTML);
            pageMain.innerHTML = nextMain.innerHTML;
            if (pushHistory) {
                window.history.pushState({}, "", targetUrl.href);
            }
            updateActiveNav(path);
            bindPageInteractions();
            window.scrollTo({ top: 0, behavior: "instant" });
        } catch (err) {
            if (err.name !== "AbortError") {
                window.location.href = targetUrl.href;
            }
        } finally {
            pageMain.style.opacity = "1";
        }
    }

    document.addEventListener("click", (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
            return;
        }
        const anchor = e.target.closest("a");
        if (!anchor) return;

        const href = anchor.getAttribute("href");
        if (!href || href.startsWith("#") || anchor.target === "_blank" || anchor.hasAttribute("download")) {
            return;
        }

        const url = new URL(anchor.href, window.location.origin);
        if (url.origin !== window.location.origin) return;

        if (url.pathname === window.location.pathname && url.hash) {
            return;
        }

        e.preventDefault();
        navigateTo(url.href, true);
    });

    window.addEventListener("popstate", () => {
        navigateTo(window.location.href, false);
    });

    bindPageInteractions();
});