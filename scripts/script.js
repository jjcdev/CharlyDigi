/* =========================================================
   CONFIGURATION — À PERSONNALISER
   ========================================================= */
const CONFIG = {
  shopUrl: "https://chariow.com/fr",
  portraitUrl: "", // ex. "portrait-client.jpg"
  videos: [
    {title:"Apprendre à faire des vidéos publicitaires pareilles sans dépenser 1f avec l'intelligence artificielle et Claude version gratuite.", description:"Le choix du cadre et de l'intention.", duration:"01:00", category:"Cadrage", poster:"poster1", media:"", videoUrl:"./vid1.mp4", posterUrl:"./poster1.jpg ", source:"https://www.pexels.com/video/man-holding-a-camera-2239241/"},
    {title:"Dans la timeline", description:"Assembler, ajuster, trouver le rythme.", duration:"00:12", category:"Montage", poster:"poster2", media:"", videoUrl:"./vid2.mp4", posterUrl:"./poster2.jpg", source:"https://www.pexels.com/video/a-computer-screen-showing-a-video-editing-screen-15517230/"},
    {title:"La précision du cadre", description:"L'attention portée au mouvement et à la composition.", duration:"00:10", category:"Coulisses", poster:"poster3", media:"", videoUrl:"./vid3.mp4", posterUrl:"./poster3.jpg", source:"https://www.pexels.com/video/a-man-holding-a-camera-and-holding-a-video-camera-19217931/"}
  ],
  courses: [
    {id:"montage",category:"Montage",title:"Le cut instinctif",description:"Maîtrisez les fondamentaux du montage, les raccords et le rythme pour donner de la force à vos séquences.",level:"Débutant",image:"editing",imageUrl:"",glyph:"cut",buyUrl:""},
    {id:"motion",category:"Motion design",title:"Le mouvement juste",description:"Animez textes, formes et transitions avec intention, fluidité et sens du détail.",level:"Intermédiaire",image:"motion",imageUrl:"",glyph:"spark",buyUrl:""},
    {id:"story",category:"Storytelling",title:"L'art du récit visuel",description:"Construisez une histoire, de la première idée au dernier plan, et apprenez à faire ressentir par l'image.",level:"Tous niveaux",image:"camera",imageUrl:"",glyph:"play",buyUrl:""}
  ]
};

document.addEventListener("DOMContentLoaded", () => {
  const $ = s => document.querySelector(s);

  // GARDE-FOU : si le bloc #embedded-assets n'existe pas, on utilise un objet vide.
  const assetsEl = $("#embedded-assets");
  let assets = {};
  if (assetsEl) {
    try { assets = JSON.parse(assetsEl.textContent); }
    catch (e) { console.warn("JSON #embedded-assets invalide :", e); }
  }

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fine = window.matchMedia("(pointer: fine)");
  const safeAsset = key => assets[key] || "";

  const player = $("#player"), start = $("#play-button"), videoList = $("#video-list");
  let selected = 0, videoLoaded = false, objectURL = null;

  if (CONFIG.portraitUrl) {
    $("#client-portrait").src = CONFIG.portraitUrl;
    $(".hero-art figcaption").textContent = "";
    $("#client-portrait").alt = "Portrait du formateur";
  }

  function node(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // Conversion base64 → Blob (uniquement si on utilise les médias embarqués).
  function mediaURL(key) {
    const data = safeAsset(key);
    if (!data || data.indexOf(",") === -1) {
      throw new Error("Média embarqué absent ou invalide : " + key);
    }
    const binary = atob(data.slice(data.indexOf(",") + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
  }

  function selectVideo(index, play = false) {
    if (!CONFIG.videos[index]) return;
    if (index !== selected || !videoLoaded) {
      player.pause();
      player.removeAttribute("src");
      player.load();
      if (objectURL) { URL.revokeObjectURL(objectURL); objectURL = null; }
      selected = index;
      videoLoaded = false;
      player.controls = false;
      const data = CONFIG.videos[selected];
      player.poster = data.posterUrl || safeAsset(data.poster);
      $("#video-title").textContent = data.title;
      $("#video-description").textContent = data.description;
      $("#video-duration").textContent = data.duration;
      $("#video-source").href = data.source || CONFIG.shopUrl;
      start.hidden = false;
      $("#video-error").hidden = true;
    }
    videoList.querySelectorAll("button").forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === selected))
    );
    if (play) playVideo();
  }

  async function playVideo() {
    const data = CONFIG.videos[selected];
    if (!data) return;
    try {
      if (!videoLoaded) {
        if (data.videoUrl) {
          player.src = data.videoUrl;
        } else if (data.media) {
          objectURL = mediaURL(data.media);
          player.src = objectURL;
        } else {
          throw new Error("Aucune source vidéo définie pour : " + data.title);
        }
        videoLoaded = true;
      }
      player.controls = true;
      start.hidden = true;
      await player.play();
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Erreur lecture vidéo :", error);
        $("#video-error").hidden = false;
        start.hidden = false;
      }
    }
  }

  // Construction de la liste des vidéos
  CONFIG.videos.forEach((item, i) => {
    const b = node("button", "video-choice");
    b.type = "button";
    b.setAttribute("aria-pressed", String(i === selected));
    b.setAttribute("aria-label", "Lire : " + item.title);
    const img = node("img");
    img.src = item.posterUrl || safeAsset(item.poster);
    img.alt = "";
    const text = node("span");
    text.append(node("strong", "", item.title), node("small", "", item.category + " · " + item.duration));
    const triangle = node("span", "play-mini");
    triangle.setAttribute("aria-hidden", "true");
    b.append(img, text, triangle);
    b.addEventListener("click", () => selectVideo(i, true));
    videoList.append(b);
  });

  if (CONFIG.videos.length) selectVideo(0);
  else {
    start.hidden = true;
    $("#video-title").textContent = "Vidéos à venir";
    $("#video-description").textContent = "";
    $("#video-duration").textContent = "";
  }

  start.addEventListener("click", playVideo);
  player.addEventListener("error", () => {
    if (videoLoaded) {
      $("#video-error").hidden = false;
      start.hidden = false;
    }
  });

  // Catalogue des formations
  const filterBar = $("#filters"), grid = $("#course-grid");
  let active = "Toutes";
  const categories = ["Toutes", ...new Set(CONFIG.courses.map(c => c.category))];

  function renderCourses() {
    grid.replaceChildren();
    const visible = active === "Toutes"
      ? CONFIG.courses
      : CONFIG.courses.filter(c => c.category === active);
    $("#course-count").textContent = visible.length + " formation" + (visible.length !== 1 ? "s" : "");
    filterBar.querySelectorAll("button").forEach(b =>
      b.setAttribute("aria-pressed", String(b.dataset.filter === active))
    );
    visible.forEach((c, i) => {
      const article = node("article", "course-card card-in");
      article.style.setProperty("--card-delay", i * 75 + "ms");
      const cover = node("div", "course-cover");
      const img = node("img", "cover-img");
      img.src = c.imageUrl || safeAsset(c.image);
      img.alt = "";
      img.loading = "lazy";
      const type = node("div", "cover-type");
      type.dataset.variant = c.glyph;
      const shape = ["cut", "spark", "play"].includes(c.glyph);
      const glyph = node("span", shape ? "glyph glyph-shape glyph-" + c.glyph : "glyph", shape ? "" : c.glyph);
      glyph.setAttribute("aria-hidden", "true");
      type.append(glyph);
      cover.append(img, type);
      const body = node("div", "course-body");
      const meta = node("div", "course-meta");
      meta.append(node("span", "course-label", c.category), node("span", "course-level", c.level));
      const actions = node("div", "course-actions");
      const link = node("a", "button", "Acheter");
      link.href = c.buyUrl || CONFIG.shopUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", "Acheter " + c.title + (c.buyUrl ? " sur Chariow" : " — lien provisoire vers Chariow"));
      const arrow = node("span", "arrow", "↗");
      arrow.setAttribute("aria-hidden", "true");
      link.append(arrow);
      actions.append(node("span", "", c.buyUrl ? "Sur Chariow" : "Lien provisoire"), link);
      body.append(meta, node("h3", "", c.title), node("p", "", c.description), actions);
      article.append(cover, body);
      grid.append(article);
    });
    if (!visible.length) grid.append(node("p", "", "Aucune formation disponible."));
  }

  categories.forEach(category => {
    const b = node("button", "filter", category);
    b.type = "button";
    b.dataset.filter = category;
    b.addEventListener("click", () => { active = category; renderCourses(); });
    filterBar.append(b);
  });
  renderCourses();

  // Motion au défilement
  if (!reduce.matches) {
    document.body.classList.add("js-motion");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      }), { threshold: .10 });
      document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));
    } else {
      document.querySelectorAll(".reveal").forEach(el => el.classList.add("is-visible"));
    }
  }

  const sections = [...document.querySelectorAll("main section[id]")];
  const nav = [...document.querySelectorAll("nav a")];
  const hero = $("#accueil"), art = $(".hero-art"), ribbon = $(".ribbon"), progress = $(".progress-bar");
  let ticking = false;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  function updateScroll() {
    const y = window.scrollY, vh = window.innerHeight;
    const scrollMax = Math.max(1, document.documentElement.scrollHeight - vh);
    progress.style.transform = "scaleX(" + clamp(y / scrollMax, 0, 1) + ")";
    let current = sections[0].id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top < vh * .42) current = section.id;
    }
    nav.forEach(a => a.getAttribute("href") === "#" + current
      ? a.setAttribute("aria-current", "location")
      : a.removeAttribute("aria-current"));
    if (!reduce.matches) {
      const heroY = clamp(y - hero.offsetTop + parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header")), 0, hero.offsetHeight);
      art.style.setProperty("--photo-offset", heroY * .055 + "px");
      art.style.setProperty("--back-offset", -heroY * .022 + "px");
      art.style.setProperty("--tag-offset", -heroY * .045 + "px");
      art.style.setProperty("--stamp-turn", (-12 + heroY * .12) + "deg");
      const r = ribbon.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) ribbon.style.setProperty("--ribbon-x", (-clamp(vh - r.top, 0, vh + 76) * .24 - 20) + "px");
    } else {
      art.style.setProperty("--photo-offset", "0px");
      art.style.setProperty("--back-offset", "0px");
      art.style.setProperty("--tag-offset", "0px");
      ribbon.style.setProperty("--ribbon-x", "0px");
    }
    ticking = false;
  }
  function requestUpdate() { if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); } }
  addEventListener("scroll", requestUpdate, { passive: true });
  addEventListener("resize", requestUpdate, { passive: true });
  reduce.addEventListener?.("change", requestUpdate);
  requestUpdate();

  // Micro-interaction magnétique
  document.querySelectorAll(".magnetic").forEach(button => {
    button.addEventListener("pointermove", e => {
      if (!fine.matches || reduce.matches) return;
      const r = button.getBoundingClientRect();
      button.style.transform = "translate(" + clamp((e.clientX - r.left - r.width / 2) * .075, -7, 7) + "px," + clamp((e.clientY - r.top - r.height / 2) * .12, -4, 4) + "px)";
    });
    button.addEventListener("pointerleave", () => button.style.transform = "");
    button.addEventListener("blur", () => button.style.transform = "");
  });

  // Arrêter la lecture hors écran
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player.pause();
    }, { threshold: 0 }).observe(player);
  }

  window.addEventListener("pagehide", () => {
    if (objectURL) URL.revokeObjectURL(objectURL);
  });
});