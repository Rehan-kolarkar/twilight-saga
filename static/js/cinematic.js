document.addEventListener("DOMContentLoaded", () => {
    const entryGate = document.getElementById("entry-gate");
    const enterBtn = document.getElementById("enter-site-btn");
    const audio = document.getElementById("title-track");
    const musicBtn = document.getElementById("music-toggle-btn");

    function updateMusicLabel() {
        if (!musicBtn || !audio) return;
        musicBtn.textContent = audio.paused ? "Music OFF" : "Music ON";
    }

    function saveAudioState() {
        if (!audio) return;
        sessionStorage.setItem("twilightTime", String(audio.currentTime || 0));
        sessionStorage.setItem("twilightMuted", audio.paused ? "true" : "false");
    }

    function syncAudioPlayback() {
        if (!audio) return;
        audio.volume = 0.5;

        if (sessionStorage.getItem("twilightEntered") === "true" && entryGate) {
            entryGate.classList.add("hidden");
        }

        const wasMuted = sessionStorage.getItem("twilightMuted") === "true";
        const savedTime = parseFloat(sessionStorage.getItem("twilightTime") || "0");

        if (sessionStorage.getItem("twilightEntered") === "true") {
            const applyTimeAndPlay = () => {
                if (!Number.isNaN(savedTime) && savedTime > 0) {
                    if (audio.duration && Number.isFinite(audio.duration)) {
                        audio.currentTime = savedTime % audio.duration;
                    } else {
                        audio.currentTime = savedTime;
                    }
                }
                if (!wasMuted) {
                    const playPromise = audio.play();
                    if (playPromise && typeof playPromise.catch === "function") {
                        playPromise.catch(() => {
                            updateMusicLabel();
                        });
                    }
                } else {
                    audio.pause();
                }
                updateMusicLabel();
            };

            if (audio.readyState >= 1) {
                applyTimeAndPlay();
            } else {
                audio.addEventListener("loadedmetadata", applyTimeAndPlay, { once: true });
            }
        }
        updateMusicLabel();
    }

    if (audio) {
        syncAudioPlayback();
        window.addEventListener("pageshow", () => {
            syncAudioPlayback();
        });
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") {
                syncAudioPlayback();
            } else {
                saveAudioState();
            }
        });
        setInterval(saveAudioState, 350);
        window.addEventListener("pagehide", saveAudioState);
    }

    if (enterBtn) {
        enterBtn.addEventListener("click", () => {
            sessionStorage.setItem("twilightEntered", "true");
            sessionStorage.setItem("twilightMuted", "false");
            if (audio) {
                audio.volume = 0.5;
                audio.play().catch(() => {});
                saveAudioState();
            }
            if (entryGate) {
                entryGate.classList.add("hidden");
            }
            updateMusicLabel();
        });
    }

    if (musicBtn && audio) {
        musicBtn.addEventListener("click", () => {
            if (audio.paused) {
                audio.play().catch(() => {});
                sessionStorage.setItem("twilightMuted", "false");
            } else {
                audio.pause();
                sessionStorage.setItem("twilightMuted", "true");
            }
            saveAudioState();
            updateMusicLabel();
        });
        updateMusicLabel();
    }

    // Pause background title track during Thunderball video playback
    const clipVideo = document.getElementById("thunderball-video");
    if (clipVideo && audio) {
        clipVideo.addEventListener("play", () => {
            audio.pause();
            updateMusicLabel();
        });
        const resumeTitleIfEnabled = () => {
            if (sessionStorage.getItem("twilightMuted") !== "true") {
                audio.play().catch(() => {});
                updateMusicLabel();
            }
        };
        clipVideo.addEventListener("pause", resumeTitleIfEnabled);
        clipVideo.addEventListener("ended", resumeTitleIfEnabled);
    }

    // Click Image -> Scroll Down to Bottom Dossier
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

    // Blood or Fur Sorting Quiz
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

    // 6-Question Twilight Saga Quiz (/quiz)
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
});