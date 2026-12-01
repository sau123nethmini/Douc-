/* =========================================
   Doucé Cake Studio — interactions
   ========================================= */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Loader (bouncing cherry) ---------- */
  const ready = () => { $("#loader").classList.add("done"); document.body.classList.remove("loading"); document.body.classList.add("ready"); };
  window.addEventListener("load", () => setTimeout(ready, reduce ? 0 : 1100));
  setTimeout(() => { if (document.body.classList.contains("loading")) ready(); }, 4000);

  /* ---------- Falling round sprinkles in the hero ---------- */
  const box = $("#sprinkles");
  const colors = ["#FFF9F0", "#F6D9A3", "#E0464B", "#4B2A22", "#FFF9F0"];
  if (!reduce) {
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("span");
      const size = 6 + Math.random() * 10;
      s.className = "sprinkle";
      s.style.cssText = `left:${Math.random() * 100}%;top:-20px;width:${size}px;height:${size}px;background:${colors[i % colors.length]};animation-duration:${6 + Math.random() * 7}s;animation-delay:${-Math.random() * 12}s`;
      box.appendChild(s);
    }
  }

  /* ---------- Header: solid on scroll, hide on scroll down ---------- */
  const header = $("#header"), toTop = $("#toTop");
  const links = $$(".menu-links a");
  const sections = $$("main section[id]");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("solid", y > 40);
    if (!$("#menuLinks").classList.contains("open")) header.classList.toggle("hide", y > lastY && y > 500);
    lastY = y;
    toTop.classList.toggle("show", y > 700);
    let cur = "";
    sections.forEach(s => { if (y >= s.offsetTop - 200) cur = s.id; });
    links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
    // gentle parallax on the hero cake
    if (!reduce && y < window.innerHeight) $("#heroCake").style.translate = `0 ${y * 0.12}px`;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Mobile menu ---------- */
  const navBtn = $("#navBtn"), menu = $("#menuLinks");
  navBtn.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    navBtn.classList.toggle("open", open);
    navBtn.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  links.forEach(a => a.addEventListener("click", () => {
    menu.classList.remove("open"); navBtn.classList.remove("open"); document.body.style.overflow = "";
  }));

  /* ---------- Scroll reveal (staggered) ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const group = [...e.target.parentElement.children].filter(c => c.classList.contains("reveal"));
      e.target.style.transitionDelay = Math.max(0, group.indexOf(e.target)) * 0.1 + "s";
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach(el => io.observe(el));

  /* ---------- Menu slider: one cake at a time ---------- */
  const track = $("#track"), slides = $$(".slide"), dotsB = $$(".dot-b"), num = $("#pageNum"), slider = $("#slider");
  let cur = 0;
  function go(n) {
    cur = (n + slides.length) % slides.length;
    track.style.transform = `translateX(-${cur * 100}%)`;
    slides.forEach((s, i) => s.classList.toggle("active", i === cur));
    dotsB.forEach((d, i) => d.classList.toggle("active", i === cur));
    num.textContent = cur + 1;
    num.classList.remove("flip"); void num.offsetWidth; num.classList.add("flip");
  }
  $("#prev").addEventListener("click", () => go(cur - 1));
  $("#next").addEventListener("click", () => go(cur + 1));
  dotsB.forEach(d => d.addEventListener("click", () => go(+d.dataset.go)));
  slider.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(cur - 1); if (e.key === "ArrowRight") go(cur + 1); });
  // swipe on phones
  let sx = null;
  slider.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener("touchend", e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
    sx = null;
  });

  /* ---------- Confetti dots ---------- */
  function confetti(x, y, n = 24) {
    if (reduce) return;
    const cols = ["#5D8BD6", "#E0464B", "#F6D9A3", "#4B2A22", "#FFF9F0"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("span");
      c.className = "confetti";
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 140;
      c.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 60}px`;
      document.body.appendChild(c);
      c.addEventListener("animationend", () => c.remove());
    }
  }

  /* ---------- Order form ---------- */
  const form = $("#orderForm");
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  $("#fDate").min = tomorrow.toISOString().split("T")[0];
  form.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    const check = (id, test, msg) => {
      const el = $(id), f = el.closest(".field"), bad = !test(el.value.trim());
      f.classList.remove("err"); void f.offsetWidth;
      f.classList.toggle("err", bad); f.querySelector("em").textContent = bad ? msg : "";
      if (bad) ok = false;
    };
    check("#fName", v => v.length > 1, "Please add your name");
    check("#fPhone", v => /^[+\d][\d\s-]{6,}$/.test(v), "Check the number");
    check("#fType", v => v !== "", "Pick one");
    check("#fDate", v => v !== "" && new Date(v) >= new Date(new Date().toDateString()), "Pick a date");
    if (!ok) return;
    $("#doneName").textContent = $("#fName").value.trim().split(" ")[0];
    const r = form.querySelector(".btn").getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top);
    form.classList.add("sent");
  });

  /* ---------- Fun: click the cute cake to make it jump ---------- */
  const cute = $(".cute-cake");
  cute.addEventListener("click", e => {
    cute.animate([{ transform: "translateY(0)" }, { transform: "translateY(-30px) scale(1.04,.96)" }, { transform: "translateY(0)" }], { duration: 500, easing: "cubic-bezier(.34,1.56,.64,1)" });
    confetti(e.clientX, e.clientY, 14);
  });

  $("#year").textContent = new Date().getFullYear();
});
