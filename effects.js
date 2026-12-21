const EFFECTS_LIST = new Array(
  { id: "none", name: "❌ Без ефекту" },
  { id: "zoomIn", name: "🔍 Плавний Zoom In" },
  { id: "zoomOut", name: "🔭 Різкий Zoom Out" },
  { id: "shake", name: "💥 Тряска (Beat Shake)" },
  { id: "flash", name: "⚡ Білий спалах (Flash)" },
  { id: "neon", name: "🌌 Неоновий космос" },
  { id: "bw", name: "🎬 Кіно Ч/Б + Контраст" },
  { id: "glitch", name: "👾 Глітч-зсув (Glitch)" }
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

document.querySelector('[data-tab="effects"]').onclick = () => {
  const drawer = document.getElementById("toolDrawer");
  const cur = ORBINA.clips[ORBINA.active];
  if (!cur) return alert("Спочатку обери або додай кадр на таймлайні!");
  drawer.classList.toggle("hidden");
  drawer.innerHTML = `<h3>⚡ Pro-ефекти для кадру</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">` +
    EFFECTS_LIST.map(ef => `<button class="tool-btn" style="border-color:${cur.effect===ef.id?'#00f5d4':''}" onclick="setClipEffect('${ef.id}')">${ef.name}</button>`).join("") +
    `</div><button class="tool-btn" style="width:100%;margin-top:10px" onclick="document.getElementById('toolDrawer').classList.add('hidden')">Готово ✅</button>`;
};

function setClipEffect(id) {
  const cur = ORBINA.clips[ORBINA.active];
  if (cur) { cur.effect = id; drawClip(cur, 0.2); document.querySelector('[data-tab="effects"]').click(); }
}
