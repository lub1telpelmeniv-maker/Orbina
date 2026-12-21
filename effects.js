window.openPage = (name, btn) => {
  document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
  document.getElementById("page-" + name).classList.remove("hidden");
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  if (name === "effects") renderEffectsPage();
  if (name === "search") renderSearchPage();
};

const EFFECTS_LIST = new Array(
  { id: "none", name: "❌ Без ефекту", desc: "Чистий оригінальний кадр" },
  { id: "zoomIn", name: "🔍 Плавний Zoom In", desc: "Наближення камери для напруги" },
  { id: "zoomOut", name: "🔭 Різкий Zoom Out", desc: "Віддалення під потужний дроп" },
  { id: "shake", name: "💥 Beat Shake (Тряска)", desc: "Ударна хвиля під баси треку" },
  { id: "flash", name: "⚡ Білий Flash", desc: "Яскравий спалах на стику кадрів" },
  { id: "neon", name: "🌌 Неоновий космос", desc: "Фіолетово-бірюзова неонова корекція" },
  { id: "bw", name: "🎬 Кіно Ч/Б", desc: "Глибокий драматичний контраст" },
  { id: "glitch", name: "👾 Глітч-зсув", desc: "Цифровий збій кольору та кадру" }
);

window.applyOrbinaEffect = (ctx, canvas, clip, p) => {
  const cx = canvas.width / 2, cy = canvas.height / 2;
  if (clip.effect === "zoomIn") {
    const s = 1 + p * 0.25;
    ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
  } else if (clip.effect === "zoomOut") {
    const s = 1.3 - p * 0.3;
    ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
  } else if (clip.effect === "shake") {
    const amp = (1 - p) * 18;
    ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
  } else if (clip.effect === "neon") {
    ctx.filter = "contrast(130%) saturate(160%) hue-rotate(240deg)";
  } else if (clip.effect === "bw") {
    ctx.filter = "grayscale(100%) contrast(145%)";
  } else if (clip.effect === "glitch") {
    ctx.filter = "hue-rotate(" + Math.floor(p * 360) + "deg) contrast(150%)";
    if (Math.random() > 0.6) ctx.translate((Math.random() - 0.5) * 24, 0);
  }
  if (clip.effect === "flash" && p < 0.35) {
    setTimeout(() => {
      ctx.fillStyle = `rgba(255,255,255,${(0.35 - p) * 2.5})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }, 0);
  }
};

function renderEffectsPage() {
  const box = document.getElementById("effectsContainer");
  const cur = ORBINA.clips[ORBINA.active];
  if (!cur) {
    box.innerHTML = `<div class="msg ai">⚠️ Спочатку додай або обери кадр на вкладці <b>🎬 Студія</b>, щоб накласти на нього ефект!</div>`;
    return;
  }
  box.innerHTML = `<h3>⚡ Pro-ефекти для кадру: <span style="color:#00f5d4">${cur.name}</span></h3>` +
    EFFECTS_LIST.map(ef => `<div class="tool-btn" style="text-align:left;border-color:${cur.effect===ef.id?'#00f5d4':''}" onclick="setClipEffect('${ef.id}')"><b>${ef.name}</b><br><small style="color:#aaa">${ef.desc}</small></div>`).join("");
}

function setClipEffect(id) {
  const cur = ORBINA.clips[ORBINA.active];
  if (cur) { cur.effect = id; drawClip(cur, 0.2); renderEffectsPage(); }
}
