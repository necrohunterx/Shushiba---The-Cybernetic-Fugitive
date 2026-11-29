let activeVolumeEl = null;
let currentFontSize = parseInt(localStorage.getItem("shushiba_font_size") || "18", 10);
let toastTimeout = null;
let activeTabFilter = "all";

document.documentElement.style.setProperty("--reader-font-size", currentFontSize + "px");

if (localStorage.getItem("shushiba_scanlines") === "off") {
    document.documentElement.classList.remove("scanlines-on");
}

if (localStorage.getItem("shushiba_overdrive") === "on") {
    document.documentElement.classList.add("overdrive-active");
}

// Converts plain paragraphs and "---" dividers in chapters.js into clean HTML
function formatStoryContent(rawText) {
    const trimmed = rawText.trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("<p>")) return trimmed;

    return trimmed
        .split(/\n\s*\n/)
        .map(block => {
            const clean = block.trim();
            if (clean === "---") return "<hr>";
            return `<p>${clean.replace(/\n/g, "<br>")}</p>`;
        })
        .join("\n");
}

// Builds the entire Home Hub and Reader Views automatically from NOVEL_DATA
function buildNovelApp() {
    if (typeof NOVEL_DATA === "undefined") return;

    const volumesGrid = document.getElementById("volumes-grid");
    const readerContainer = document.getElementById("reader-views-container");
    const archiveStatusEl = document.getElementById("live-archive-status");
    const bookmarkStatusEl = document.getElementById("bookmark-status");
    const resumeBtn = document.getElementById("resume-cta");

    let totalChapters = 0;
    let totalUnlocked = 0;
    let nextLockedChapter = null;

    NOVEL_DATA.forEach(vol => {
        vol.chapters.forEach(ch => {
            totalChapters++;
            if (ch.unlocked) {
                totalUnlocked++;
            } else if (!nextLockedChapter) {
                nextLockedChapter = ch;
            }
        });
    });

    if (archiveStatusEl) {
        archiveStatusEl.innerHTML = `LIVE ARCHIVE : <strong>CH ${totalUnlocked} / ${totalChapters} (WEEKLY)</strong>`;
    }

    if (bookmarkStatusEl) {
        if (nextLockedChapter) {
            bookmarkStatusEl.innerHTML = `NEXT DROP : <strong>CHAPTER ${nextLockedChapter.number}</strong>`;
        } else {
            bookmarkStatusEl.innerHTML = `STATUS : <strong>ALL 20 CHAPTERS LIVE</strong>`;
        }
    }

    if (resumeBtn) {
        resumeBtn.querySelector("span").textContent = totalUnlocked === 1 ? "READ CH 1" : `READ (${totalUnlocked} LIVE)`;
    }

    let cardsHtml = "";
    let readersHtml = "";

    NOVEL_DATA.forEach((vol, vIdx) => {
        const unlockedChapters = vol.chapters.filter(c => c.unlocked);
        const isVolUnlocked = unlockedChapters.length > 0;
        const firstChNum = vol.chapters[0].number;
        const lastChNum = vol.chapters[vol.chapters.length - 1].number;

        // Build Volume Badge & Meta
        let badgeText = `CH ${firstChNum}–${lastChNum} // UPCOMING`;
        let timeText = "Weekly Release";
        let btnText = "COMING SOON";

        if (unlockedChapters.length === vol.chapters.length) {
            badgeText = `CH ${firstChNum}–${lastChNum} // COMPLETE`;
            const totalMins = vol.chapters.reduce((sum, c) => sum + (parseInt(c.readTime, 10) || 12), 0);
            timeText = `~${totalMins} mins read`;
            btnText = "READ VOLUME";
        } else if (isVolUnlocked) {
            const liveNums = unlockedChapters.map(c => c.number).join(", ");
            badgeText = `CH ${liveNums} LIVE • UPCOMING`;
            const totalMins = unlockedChapters.reduce((sum, c) => sum + (parseInt(c.readTime, 10) || 12), 0);
            timeText = `~${totalMins} mins read`;
            btnText = unlockedChapters.length === 1 ? `READ CHAPTER ${unlockedChapters[0].number}` : "READ NOW";
        }

        const chListText = vol.chapters
            .map(c => c.unlocked ? `${c.title} [LIVE]` : c.title)
            .join(" • ");

        const keywords = [
            vol.title.toLowerCase(),
            `volume ${vol.number}`,
            vol.subtitle.toLowerCase(),
            vol.tagline.toLowerCase(),
            ...vol.chapters.map(c => `chapter ${c.number}: ${c.title.toLowerCase()}`)
        ].join(" ");

        cardsHtml += `
            <article class="hud-volume-card ${isVolUnlocked ? "" : "locked-card"}" data-volume="${vol.number}" data-keywords="${keywords}">
                <div class="card-corner-tl"></div>
                <div class="card-corner-br"></div>
                <div class="vol-card-top">
                    <span class="vol-badge ${isVolUnlocked ? "" : "locked-badge"}">${badgeText}</span>
                    <span class="vol-icon">${vol.iconSvg}</span>
                </div>
                <h3 class="vol-title">${vol.title}</h3>
                <div class="vol-subtitle">${vol.subtitle}</div>
                <p class="vol-tagline">${vol.tagline}</p>
                <div class="vol-meta-row">
                    <span class="vol-time">
                        ${isVolUnlocked
                            ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
                            : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`
                        }
                        ${timeText}
                    </span>
                    <span class="vol-chapters-count">${unlockedChapters.length} / ${vol.chapters.length} Chapters Live</span>
                </div>
                <div class="vol-ch-list" title="${chListText}">${chListText}</div>
                ${isVolUnlocked
                    ? `<button class="cyber-btn primary-btn" onclick="loadVolume('${vol.id}')">
                        <span>${btnText}</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                       </button>`
                    : `<button type="button" class="cyber-btn ghost-btn locked-btn" onclick="showComingSoon('${vol.title}')">
                        <span>COMING SOON</span>
                       </button>`
                }
            </article>
        `;

        // Only generate Reader DOM for volumes that have at least 1 unlocked chapter
        if (!isVolUnlocked) return;

        const pillsHtml = vol.chapters.map((ch, cIdx) => {
            if (ch.unlocked) {
                return `<li><a href="#${ch.id}" class="${cIdx === 0 ? "active" : ""}">Chapter ${ch.number}</a></li>`;
            }
            return `<li><a href="#${ch.id}" class="locked-pill" onclick="showLockedToast(event, 'Chapter ${ch.number}: ${ch.title.replace(/'/g, "\\'")}')">Chapter ${ch.number} 🔒</a></li>`;
        }).join("");

        const panelsHtml = unlockedChapters.map((ch, uIdx) => {
            const isLastUnlockedInVol = uIdx === unlockedChapters.length - 1;
            const nextChInVol = vol.chapters[uIdx + 1];
            const nextVol = NOVEL_DATA[vIdx + 1];
            const isNextVolUnlocked = nextVol && nextVol.chapters.some(c => c.unlocked);

            let footerBlock = "";

            if (!isLastUnlockedInVol && nextChInVol) {
                footerBlock = `
                    <div class="chapter-footer-actions">
                        <a href="#${nextChInVol.id}" class="cyber-btn next-btn">
                            <span>NEXT CHAPTER</span>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                        </a>
                    </div>
                `;
            } else if (nextChInVol && !nextChInVol.unlocked) {
                footerBlock = `
                    <div class="weekly-banner">
                        <div class="weekly-tag">END OF CHAPTER ${ch.number} // WEEKLY TRANSMISSION</div>
                        <p class="weekly-desc"><strong>Chapter ${nextChInVol.number}: ${nextChInVol.title}</strong> unlocks next week. Bookmark this hub to continue Shiba's story.</p>
                    </div>
                    <div class="chapter-footer-actions">
                        <button type="button" class="cyber-btn ghost-btn" onclick="goHome(event)">
                            <span>RETURN TO HUB</span>
                        </button>
                    </div>
                `;
            } else if (isNextVolUnlocked) {
                footerBlock = `
                    <div class="chapter-footer-actions dual-actions">
                        <button type="button" class="cyber-btn next-btn" onclick="loadVolume('${nextVol.id}')">
                            <span>NEXT VOLUME (${nextVol.number})</span>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                        </button>
                        <button type="button" class="cyber-btn ghost-btn" onclick="goHome(event)">
                            <span>RETURN TO HUB</span>
                        </button>
                    </div>
                `;
            } else if (nextVol) {
                const firstNextVolCh = nextVol.chapters[0];
                footerBlock = `
                    <div class="weekly-banner">
                        <div class="weekly-tag">END OF VOLUME ${vol.number} // WEEKLY TRANSMISSION</div>
                        <p class="weekly-desc"><strong>Volume ${nextVol.number} — Chapter ${firstNextVolCh.number}: ${firstNextVolCh.title}</strong> unlocks next week.</p>
                    </div>
                    <div class="chapter-footer-actions">
                        <button type="button" class="cyber-btn ghost-btn" onclick="goHome(event)">
                            <span>RETURN TO HUB</span>
                        </button>
                    </div>
                `;
            } else {
                footerBlock = `
                    <div class="the-end-banner">
                        <div class="end-line"></div>
                        <span class="end-tag">TRANSMISSION COMPLETE // THE END...</span>
                        <div class="end-line"></div>
                    </div>
                    <div class="chapter-footer-actions">
                        <button type="button" class="cyber-btn next-btn" onclick="goHome(event)">
                            <span>GO TO HOME PAGE</span>
                        </button>
                    </div>
                `;
            }

            return `
                <section id="${ch.id}" class="chapter-panel" data-ch-title="Chapter ${ch.number}: ${ch.title}">
                    <div class="panel-header">
                        <span class="ch-tag">LOG // CHAPTER ${String(ch.number).padStart(2, "0")}</span>
                        <span class="ch-read-time">${ch.readTime}</span>
                    </div>
                    <h2 class="chapter-heading">CHAPTER ${ch.number}: ${ch.title.toUpperCase()}</h2>
                    <div class="chapter-divider"></div>
                    <div class="story-content">
                        ${formatStoryContent(ch.content)}
                    </div>
                    ${footerBlock}
                </section>
            `;
        }).join("");

        readersHtml += `
            <div id="${vol.id}" class="volume-view" data-vol-num="${vol.number}">
                <div class="hud-frame">
                    <header class="reader-topbar">
                        <button type="button" class="hub-back-btn" onclick="goHome(event)" title="Back to Home Hub">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"/></svg>
                            <span>HUB</span>
                        </button>
                        <nav class="chapter-pill-nav" aria-label="${vol.title} Chapters">
                            <ul>${pillsHtml}</ul>
                        </nav>
                        <div class="topbar-vol-tag">VOL 0${vol.number}</div>
                    </header>

                    <div class="spectrum-track">
                        <div class="scroll-indicator"></div>
                    </div>

                    <div class="reader-workspace">
                        <aside class="hud-dock left-dock" aria-label="Reader Controls">
                            <div class="dock-box">
                                <button type="button" class="dock-btn" onclick="resetFontSize()" title="Reset Font Size">A</button>
                                <button type="button" class="dock-btn" onclick="changeFontSize(2)" title="Increase Font Size">A<sup>+</sup></button>
                                <button type="button" class="dock-btn" onclick="changeFontSize(-2)" title="Decrease Font Size">A<sup>-</sup></button>
                                <div class="dock-sep"></div>
                                <button type="button" class="dock-btn" onclick="toggleScanlines()" title="Toggle CRT Scanlines">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
                                </button>
                                <button type="button" class="dock-btn" onclick="scrollToTopReader()" title="Scroll to Top">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>
                                </button>
                            </div>
                        </aside>

                        <main class="reader-center">
                            ${panelsHtml}
                            <footer class="reader-signature">
                                <div class="sig-title">SHUSHIBA: THE CYBERNETIC FUGITIVE</div>
                                <div class="sig-author">BY SRI CHARAN // ${vol.title}</div>
                            </footer>
                        </main>

                        <aside class="hud-dock right-dock" aria-label="System Diagnostics">
                            <div class="diag-card">
                                <div class="diag-header">
                                    <span>NEURAL SYNC</span>
                                    <span class="blink-dot"></span>
                                </div>
                                <div class="gauge-ring">
                                    <svg viewBox="0 0 80 80">
                                        <circle class="gauge-bg" cx="40" cy="40" r="32"/>
                                        <circle class="gauge-fill" cx="40" cy="40" r="32"/>
                                    </svg>
                                    <div class="gauge-val">${vol.diagnostics.neuralSync}</div>
                                </div>
                                <button type="button" class="diag-mode-badge overdrive-toggle" onclick="toggleOverdrive()" title="Toggle Overdrive Visual Surge">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                                    <span>${vol.diagnostics.modeBadge}</span>
                                </button>
                                <div class="diag-metrics">
                                    <div class="metric-row"><span>UNIT</span><strong>R-043</strong></div>
                                    <div class="metric-row"><span>STABILITY</span><strong>${vol.diagnostics.stability}</strong></div>
                                    <div class="metric-row"><span>CORE TEMP</span><strong>${vol.diagnostics.coreTemp}</strong></div>
                                    <div class="metric-row"><span>PROGRESS</span><strong class="live-pct">0%</strong></div>
                                </div>
                            </div>
                        </aside>
                    </div>
                </div>
            </div>
        `;
    });

    if (volumesGrid) volumesGrid.innerHTML = cardsHtml;
    if (readerContainer) readerContainer.innerHTML = readersHtml;

    // Attach smooth scroll to unlocked chapter pills
    document.querySelectorAll('.volume-view a[href^="#"]:not(.locked-pill)').forEach(anchor => {
        anchor.addEventListener("click", function(e) {
            const href = this.getAttribute("href");
            if (!href || href === "#") return;
            const target = document.querySelector(href);
            if (!target) return;

            e.preventDefault();
            const offset = 105;
            const targetPosition = target.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top: targetPosition, behavior: "smooth" });
        });
    });
}

function showCyberToast(message) {
    const toast = document.getElementById("cyber-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 3200);
}

function showComingSoon(volName) {
    showCyberToast("ACCESS LOCKED // " + volName.toUpperCase() + " RELEASES WEEKLY");
}

function showLockedToast(e, chapterTitle) {
    if (e) e.preventDefault();
    showCyberToast("ENCRYPTED LOG // " + chapterTitle.toUpperCase() + " DROPS NEXT WEEK");
}

function resumeReading() {
    const savedVol = localStorage.getItem("shushiba_last_vol") || "volume1";
    const target = document.getElementById(savedVol) ? savedVol : "volume1";
    loadVolume(target);
}

function loadVolume(volumeId, pushHistory = true) {
    const normalizedId = volumeId.replace(/\.html$/i, "");
    const targetVolume = document.getElementById(normalizedId);
    if (!targetVolume) {
        showComingSoon(normalizedId.replace("volume", "Volume "));
        return;
    }

    const homeView = document.getElementById("home-view");
    localStorage.setItem("shushiba_last_vol", normalizedId);

    if (pushHistory && window.location.hash !== "#" + normalizedId) {
        history.pushState({ view: normalizedId }, "", "#" + normalizedId);
    }

    if (homeView.style.display !== "none") {
        homeView.style.opacity = "0";
    }
    if (activeVolumeEl) {
        activeVolumeEl.style.opacity = "0";
    }

    setTimeout(() => {
        homeView.style.display = "none";
        document.querySelectorAll(".volume-view").forEach(view => {
            view.style.display = "none";
            view.style.opacity = "0";
        });

        const indicator = targetVolume.querySelector(".scroll-indicator");
        if (indicator) indicator.style.width = "0%";
        const pctLabel = targetVolume.querySelector(".live-pct");
        if (pctLabel) pctLabel.textContent = "0%";

        const navLinks = targetVolume.querySelectorAll(".chapter-pill-nav a:not(.locked-pill)");
        navLinks.forEach((link, idx) => {
            link.classList.toggle("active", idx === 0);
        });

        targetVolume.style.display = "block";
        activeVolumeEl = targetVolume;
        window.scrollTo(0, 0);

        setTimeout(() => {
            targetVolume.style.opacity = "1";
            updateScrollState();
        }, 40);
    }, 320);
}

function goHome(e, pushHistory = true) {
    if (e) e.preventDefault();

    if (pushHistory && window.location.hash) {
        history.pushState({ view: "home" }, "", window.location.pathname + window.location.search);
    }

    if (activeVolumeEl) {
        activeVolumeEl.style.opacity = "0";
    }

    setTimeout(() => {
        document.querySelectorAll(".volume-view").forEach(view => {
            view.style.display = "none";
            view.style.opacity = "0";
        });
        activeVolumeEl = null;

        const homeView = document.getElementById("home-view");
        homeView.style.display = "block";
        window.scrollTo(0, 0);

        setTimeout(() => {
            homeView.style.opacity = "1";
        }, 40);
    }, 280);
}

function searchVolume() {
    const inputEl = document.getElementById("search");
    const clearBtn = document.getElementById("clear-search");
    const noResults = document.getElementById("no-results");
    const query = inputEl.value.trim().toLowerCase();

    if (query.length > 0) {
        activeTabFilter = "all";
        document.querySelectorAll(".filter-tab").forEach((t, i) => t.classList.toggle("active", i === 0));
    }

    if (clearBtn) {
        clearBtn.style.display = query.length > 0 ? "block" : "none";
    }

    const cards = document.querySelectorAll("#home-view .hud-volume-card");
    let visibleCount = 0;

    cards.forEach(card => {
        const volNum = card.getAttribute("data-volume") || "";
        const keywords = card.getAttribute("data-keywords") || "";
        if (query === "" || volNum.includes(query) || keywords.includes(query)) {
            card.style.display = "flex";
            visibleCount++;
        } else {
            card.style.display = "none";
        }
    });

    if (noResults) {
        noResults.style.display = visibleCount === 0 ? "block" : "none";
    }
}

function clearSearch() {
    const inputEl = document.getElementById("search");
    if (inputEl) {
        inputEl.value = "";
        searchVolume();
        inputEl.focus();
    }
}

function changeFontSize(delta) {
    currentFontSize = Math.min(24, Math.max(14, currentFontSize + delta));
    document.documentElement.style.setProperty("--reader-font-size", currentFontSize + "px");
    localStorage.setItem("shushiba_font_size", String(currentFontSize));
}

function resetFontSize() {
    currentFontSize = 18;
    document.documentElement.style.setProperty("--reader-font-size", "18px");
    localStorage.setItem("shushiba_font_size", "18");
}

function toggleScanlines() {
    document.documentElement.classList.toggle("scanlines-on");
    const isOn = document.documentElement.classList.contains("scanlines-on");
    localStorage.setItem("shushiba_scanlines", isOn ? "on" : "off");
}

function scrollToTopReader() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateScrollState() {
    if (!activeVolumeEl) return;

    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = height > 0 ? Math.min(100, Math.max(0, (winScroll / height) * 100)) : 0;

    const indicator = activeVolumeEl.querySelector(".scroll-indicator");
    if (indicator) {
        indicator.style.width = scrolled.toFixed(1) + "%";
    }

    const pctLabel = activeVolumeEl.querySelector(".live-pct");
    if (pctLabel) {
        pctLabel.textContent = Math.round(scrolled) + "%";
    }

    const sections = activeVolumeEl.querySelectorAll("section.chapter-panel");
    const navLinks = activeVolumeEl.querySelectorAll(".chapter-pill-nav a:not(.locked-pill)");

    sections.forEach((section, index) => {
        const top = window.scrollY;
        const offset = section.offsetTop - 180;
        const sectionHeight = section.offsetHeight;

        if (top >= offset && top < offset + sectionHeight) {
            navLinks.forEach(link => link.classList.remove("active"));
            if (navLinks[index]) {
                navLinks[index].classList.add("active");
            }
        }
    });

    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
        navLinks.forEach(link => link.classList.remove("active"));
        if (navLinks.length > 0) {
            navLinks[navLinks.length - 1].classList.add("active");
        }
    }
}

window.addEventListener("scroll", updateScrollState);

window.addEventListener("popstate", () => {
    const hash = window.location.hash.replace("#", "");
    if (/^volume[1-5]$/.test(hash) && document.getElementById(hash)) {
        loadVolume(hash, false);
    } else {
        goHome(null, false);
    }
});

function filterByTab(vol, btnEl) {
    activeTabFilter = vol;
    document.querySelectorAll(".filter-tab").forEach(tab => tab.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");

    const inputEl = document.getElementById("search");
    if (inputEl && vol !== "all") {
        inputEl.value = "";
        const clearBtn = document.getElementById("clear-search");
        if (clearBtn) clearBtn.style.display = "none";
    }

    const cards = document.querySelectorAll("#home-view .hud-volume-card");
    const noResults = document.getElementById("no-results");
    let visibleCount = 0;

    cards.forEach(card => {
        const volNum = card.getAttribute("data-volume") || "";
        if (vol === "all" || volNum === vol) {
            card.style.display = "flex";
            visibleCount++;
        } else {
            card.style.display = "none";
        }
    });

    if (noResults) {
        noResults.style.display = visibleCount === 0 ? "block" : "none";
    }
}

function toggleOverdrive() {
    document.documentElement.classList.toggle("overdrive-active");
    const isOn = document.documentElement.classList.contains("overdrive-active");
    localStorage.setItem("shushiba_overdrive", isOn ? "on" : "off");
}

window.addEventListener("DOMContentLoaded", () => {
    buildNovelApp();
    const hash = window.location.hash.replace("#", "");
    if (/^volume[1-5]$/.test(hash) && document.getElementById(hash)) {
        loadVolume(hash, false);
    }
});
