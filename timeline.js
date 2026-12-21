window.ORBINA = { clips: new Array(), active: -1, playing: false, time: 0 };

const canvas = document.getElementById("previewCanvas");
const ctx = canvas.getContext("2d");

document.getElementById("fileInput").onchange = async (e) => {
  for (const file of e.target.files) {
    const url = URL.createObjectURL(file);
    const isVid = file.type.startsWith("video");
    const el = document.createElement(isVid ? "video" : "img");
    el.src = url;
    if (isVid) { el.muted = true; el.playsInline = true; await el.play().catch(()=>{}); el.pause(); }
    ORBINA.clips.push({ el, isVid, duration: isVid ? (el.duration || 2) : 1.0, effect: "none", name: file.name.slice(0, 8) });
  }
  if (ORBINA.active === -1 && ORBINA.clips.length) ORBINA.active = 0;
  renderTimeline();
  drawFrame(0);
};
function renderTimeline() {
  const track = document.getElementById("timelineTrack");
  track.innerHTML = "";
  ORBINA.clips.forEach((c, i) => {
    const div = document.createElement("div");
    div.className = "clip-item" + (i === ORBINA.active ? " active" : "");
    div.innerHTML = `<span>${c.isVid ? "🎬" : "🖼️"} ${c.name}</span><b>${c.duration.toFixed(1)}s</b>`;
    div.onclick = () => { ORBINA.active = i; renderTimeline(); drawClip(c, 0.5); };
    track.appendChild(div);
  });
  const set = document.getElementById("clipSettings");
  const cur = ORBINA.clips[ORBINA.active];
  if (!cur) return;
  set.innerHTML = `<span>⏱ Час: <b>${cur.duration.toFixed(1)}s</b></span><input type="range" min="0.1" max="10" step="0.1" value="${cur.duration}" id="durRange"><button onclick="delClip()">🗑</button>`;
  document.getElementById("durRange").oninput = (e) => { cur.duration = parseFloat(e.target.value); renderTimeline(); };
}
function delClip() { ORBINA.clips.splice(ORBINA.active, 1); ORBINA.active = Math.max(0, ORBINA.active - 1); renderTimeline(); }
function drawClip(clip, progress) {
  ctx.save();
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (window.applyOrbinaEffect) applyOrbinaEffect(ctx, canvas, clip, progress);
  const w = clip.el.videoWidth || clip.el.naturalWidth || 360;
  const h = clip.el.videoHeight || clip.el.naturalHeight || 640;
  const scale = Math.min(canvas.width / w, canvas.height / h);
  ctx.drawImage(clip.el, (canvas.width - w * scale) / 2, (canvas.height - h * scale) / 2, w * scale, h * scale);
  ctx.restore();
}

function drawFrame(t) {
  let acc = 0;
  for (const c of ORBINA.clips) {
    if (t >= acc && t < acc + c.duration) {
      if (c.isVid) c.el.currentTime = (t - acc) % (c.el.duration || 1);
      drawClip(c, (t - acc) / c.duration);
      return;
    }
    acc += c.duration;
  }
}

document.getElementById("btnPlay").onclick = () => {
  ORBINA.playing = !ORBINA.playing;
  document.getElementById("btnPlay").textContent = ORBINA.playing ? "⏸ Пауза" : "▶ Старт";
  let last = performance.now();
  function loop(now) {
    if (!ORBINA.playing) return;
    const total = ORBINA.clips.reduce((s, c) => s + c.duration, 0);
    ORBINA.time += (now - last) / 1000;
    last = now;
    if (ORBINA.time >= total) { ORBINA.time = 0; ORBINA.playing = false; document.getElementById("btnPlay").textContent = "▶ Старт"; }
    document.getElementById("timeDisplay").textContent = `${ORBINA.time.toFixed(1)}s / ${total.toFixed(1)}s`;
    drawFrame(ORBINA.time);
    requestAnimationFrame(loop);
  }
  if (ORBINA.playing) requestAnimationFrame(loop);
};

document.getElementById("btnExport").onclick = () => {
  const total = ORBINA.clips.reduce((s, c) => s + c.duration, 0);
  if (!total) return alert("Спочатку додай хоча б один кадр!");
  const stream = canvas.captureStream(30);
  const rec = new MediaRecorder(stream);
  const chunks = new Array();
  rec.ondataavailable = e => chunks.push(e.data);
  rec.onstop = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
    a.download = "Orbina_Edit.webm";
    a.click();
  };
  ORBINA.time = 0; ORBINA.playing = true; rec.start();
  document.getElementById("btnPlay").click();
  setTimeout(() => rec.stop(), total * 1000 + 150);
};
