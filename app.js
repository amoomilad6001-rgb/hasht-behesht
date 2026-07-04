// app.js
const html = document.documentElement;
const body = document.body;

const storageKeys = { theme: "hb-theme", lang: "hb-lang", dir: "hb-dir" };

const translations = {
  fa: { cta_start: "شروع پروژه", cta_consult: "مشاوره پروژه", cta_work: "دیدن نمونه‌کارها", menu_open: "☰", menu_close: "✕" },
  en: { cta_start: "Start a Project", cta_consult: "Book a Consultation", cta_work: "View Our Work", menu_open: "☰", menu_close: "✕" }
};

const menuBtn = document.getElementById("menuBtn");
const closeBtn = document.getElementById("closeBtn");
const mobileOverlay = document.getElementById("mobileOverlay");
const themeToggle = document.getElementById("themeToggle");
const themeToggleMobile = document.getElementById("themeToggleMobile");
const dirToggle = document.getElementById("dirToggle");
const dirToggleMobile = document.getElementById("dirToggleMobile");
const langButtons = document.querySelectorAll(".lang-btn");
const textNodes = document.querySelectorAll("[data-i18n]");
const workSlider = document.getElementById("workSlider");
const prevWork = document.getElementById("prevWork");
const nextWork = document.getElementById("nextWork");

function setTheme(theme){ html.dataset.theme = theme; localStorage.setItem(storageKeys.theme, theme); }
function toggleTheme(){ setTheme((html.dataset.theme || "light") === "light" ? "dark" : "light"); }
function setDirection(dir){ html.dir = dir; localStorage.setItem(storageKeys.dir, dir); syncDirButtons(); }
function toggleDirection(){ setDirection(html.dir === "rtl" ? "ltr" : "rtl"); }

function setLanguage(lang){
  html.lang = lang;
  localStorage.setItem(storageKeys.lang, lang);
  setDirection(lang === "fa" ? "rtl" : "ltr");
  langButtons.forEach(btn => btn.classList.toggle("active", btn.dataset.lang === lang));
  textNodes.forEach(el => {
    const key = el.dataset.i18n;
    if (translations[lang] && translations[lang][key]) el.textContent = translations[lang][key];
  });
  updateMenuButtonLabel();
}

function syncDirButtons(){
  const isRTL = html.dir === "rtl";
  if (dirToggle) dirToggle.textContent = isRTL ? "RTL" : "LTR";
  if (dirToggleMobile) dirToggleMobile.textContent = isRTL ? "RTL" : "LTR";
}

function updateMenuButtonLabel(){
  const lang = html.lang || "fa";
  if (menuBtn) menuBtn.setAttribute("aria-label", lang === "fa" ? "باز کردن منو" : "Open menu");
}

function openMenu(){
  if (!mobileOverlay) return;
  mobileOverlay.classList.add("open");
  mobileOverlay.setAttribute("aria-hidden", "false");
  if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
  body.style.overflow = "hidden";
}

function closeMenu(){
  if (!mobileOverlay) return;
  mobileOverlay.classList.remove("open");
  mobileOverlay.setAttribute("aria-hidden", "true");
  if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  body.style.overflow = "";
}

function initTheme(){
  const saved = localStorage.getItem(storageKeys.theme);
  if (saved === "dark" || saved === "light") { html.dataset.theme = saved; return; }
  html.dataset.theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function initLanguage(){
  const saved = localStorage.getItem(storageKeys.lang);
  setLanguage(saved === "en" ? "en" : "fa");
}

function initDirection(){
  const savedDir = localStorage.getItem(storageKeys.dir);
  if (savedDir === "rtl" || savedDir === "ltr") html.dir = savedDir;
  else html.dir = html.lang === "fa" ? "rtl" : "ltr";
  syncDirButtons();
}

function scrollSliderBy(distance){
  if (!workSlider) return;
  workSlider.scrollBy({ left: distance, behavior: "smooth" });
}

function sliderStep(){
  if (!workSlider) return 0;
  return Math.max(280, Math.floor(workSlider.clientWidth * 0.88));
}

function bindSliderControls(){
  if (!workSlider) return;
  prevWork?.addEventListener("click", () => { const step = sliderStep(); scrollSliderBy(html.dir === "rtl" ? step : -step); });
  nextWork?.addEventListener("click", () => { const step = sliderStep(); scrollSliderBy(html.dir === "rtl" ? -step : step); });

  let isDown = false, startX = 0, scrollLeft = 0;
  workSlider.addEventListener("pointerdown", e => {
    isDown = true;
    startX = e.pageX - workSlider.offsetLeft;
    scrollLeft = workSlider.scrollLeft;
    workSlider.setPointerCapture?.(e.pointerId);
  });
  workSlider.addEventListener("pointermove", e => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - workSlider.offsetLeft;
    workSlider.scrollLeft = scrollLeft - (x - startX);
  });
  const stop = () => { isDown = false; };
  workSlider.addEventListener("pointerup", stop);
  workSlider.addEventListener("pointercancel", stop);
  workSlider.addEventListener("pointerleave", stop);
}

function bindMenu(){
  menuBtn?.addEventListener("click", openMenu);
  closeBtn?.addEventListener("click", closeMenu);
  mobileOverlay?.addEventListener("click", e => { if (e.target === mobileOverlay) closeMenu(); });
  mobileOverlay?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
}

function bindThemeButtons(){
  themeToggle?.addEventListener("click", toggleTheme);
  themeToggleMobile?.addEventListener("click", toggleTheme);
}

function bindDirectionButtons(){
  dirToggle?.addEventListener("click", toggleDirection);
  dirToggleMobile?.addEventListener("click", toggleDirection);
}

function bindLanguageButtons(){
  langButtons.forEach(btn => btn.addEventListener("click", () => setLanguage(btn.dataset.lang)));
}

function initFormUX(){
  document.querySelectorAll("form").forEach(form => {
    form.addEventListener("submit", () => {
      const submitBtn = form.querySelector('button[type="submit"]');
      if (!submitBtn) return;
      submitBtn.disabled = true;
      submitBtn.dataset.original = submitBtn.textContent;
      submitBtn.textContent = html.lang === "fa" ? "در حال ارسال..." : "Sending...";
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = submitBtn.dataset.original || submitBtn.textContent;
      }, 1200);
    });
  });
}

function boot(){
  initTheme();
  initLanguage();
  initDirection();
  bindMenu();
  bindThemeButtons();
  bindDirectionButtons();
  bindLanguageButtons();
  bindSliderControls();
  initFormUX();
  updateMenuButtonLabel();
  syncDirButtons();
}

document.addEventListener("DOMContentLoaded", boot);