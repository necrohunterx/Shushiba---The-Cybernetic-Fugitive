let activeVolumeEl = null;
let currentFontSize = parseInt(localStorage.getItem("shushiba_font_size") || "18", 10);
let toastTimeout = null;
document.documentElement.style.setProperty("--reader-font-size", currentFontSize + "px");

// Restore scanline preference
if (localStorage.getItem("shushiba_scanlines") === "off") {
    document.documentElement.classList.remove("scanlines-on");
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

function updateBookmarkBanner() {
    const savedVol = localStorage.getItem("shushiba_last_vol");
    const statusEl = document.getElementById("bookmark-status");
    const resumeBtn = document.getElementById("resume-cta");
    if (savedVol && document.getElementById(savedVol) && statusEl && resumeBtn) {
        const volNum = savedVol.replace("volume", "");
        statusEl.innerHTML = 'LAST SESSION : <strong>VOLUME ' + volNum + '</strong>';
        resumeBtn.querySelector("span").textContent = "RESUME VOL " + volNum;
    }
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

    // Save reading progress
    localStorage.setItem("shushiba_last_vol", normalizedId);
    updateBookmarkBanner();

    if (pushHistory && window.location.hash !== "#" + normalizedId) {
        history.pushState({ view: normalizedId }, "", "#" + normalizedId);
    }

    // Fade out current screen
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

        // Reset progress bar & active chapter pills
        const indicator = targetVolume.querySelector(".scroll-indicator");
        if (indicator) indicator.style.width = "0%";
        const pctLabel = targetVolume.querySelector(".live-pct");
        if (pctLabel) pctLabel.textContent = "0%";

        const navLinks = targetVolume.querySelectorAll(".chapter-pill-nav a");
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

// Search & Filter Volumes + Chapter Keywords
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

// Reader Font Size Controls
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

// Smooth Chapter Scrolling with Offset (Only for unlocked chapters)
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

// Scroll Progress Bar & Active Chapter Highlighting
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

// Browser Back / Forward Support
window.addEventListener("popstate", () => {
    const hash = window.location.hash.replace("#", "");
    if (/^volume[1-5]$/.test(hash) && document.getElementById(hash)) {
        loadVolume(hash, false);
    } else {
        goHome(null, false);
    }
});

// Initialize on Load
window.addEventListener("DOMContentLoaded", () => {
    updateBookmarkBanner();
    const hash = window.location.hash.replace("#", "");
    if (/^volume[1-5]$/.test(hash) && document.getElementById(hash)) {
        loadVolume(hash, false);
    }
});

// Quick Volume Filter Tabs
let activeTabFilter = "all";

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

// Overdrive Visual Surge Toggle
if (localStorage.getItem("shushiba_overdrive") === "on") {
    document.documentElement.classList.add("overdrive-active");
}

function toggleOverdrive() {
    document.documentElement.classList.toggle("overdrive-active");
    const isOn = document.documentElement.classList.contains("overdrive-active");
    localStorage.setItem("shushiba_overdrive", isOn ? "on" : "off");
}
