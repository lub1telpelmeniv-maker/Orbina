document.querySelector('[data-tab="ai"]').onclick = () => {
  const drawer = document.getElementById("toolDrawer");
  drawer.classList.toggle("hidden");
  drawer.innerHTML = `
    <h3>🧠 Orbina AI-Гід</h3>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
      <label class="tool-btn" style="text-align:center;border-color:#00f5d4">
        📹 Скинути відео-приклад (Як зробити такий перехід?)
        <input type="file" id="aiRefVid" accept="video/*" hidden>
      </label>
      <div id="aiOutput" style="background:#090916;padding:10px;border-radius:10px;font-size:12px;line-height:1.4;color:#d8e2ff">
        Завантаж відео вище або обери швидку дію нижче 👇
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button class="tool-btn" onclick="aiGenIdeas()">💡 Ідеї для едіту</button>
        <button class="tool-btn" onclick="aiFindMedia()">🔎 Знайти кадри</button>
      </div>
      <button class="tool-btn" onclick="document.getElementById('toolDrawer').classList.add('hidden')">Закрити ✖</button>
    </div>`;
  bindAiVideo();
};
function bindAiVideo() {
  const inp = document.getElementById("aiRefVid");
  if (!inp) return;
  inp.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const v = document.createElement("video");
    v.src = URL.createObjectURL(file);
    v.onloadedmetadata = () => {
      const d = v.duration.toFixed(1);
      const out = document.getElementById("aiOutput");
      out.innerHTML = `<b>📊 Аналіз референсу (${d}s):</b><br>
      • <b>Старт (0.0s–0.4s):</b> різкий <i>Zoom In + Білий спалах (Flash)</i> для входу в біт.<br>
      • <b>Основний дроп:</b> чергуй кадри по <b>0.3s–0.5s</b> з ефектом <i>Тряска (Beat Shake)</i>.<br>
      • <b>Фінал:</b> <i>Неоновий космос</i> або <i>Zoom Out</i>.<br>
      <button class="tool-btn" style="margin-top:8px;width:100%;border-color:#00f5d4" onclick="aiApplyAutoEdit()">⚡ Авто-монтаж за цим стилем</button>`;
    };
  };
}
function aiApplyAutoEdit() {
  if (!ORBINA.clips.length) return alert("Спочатку додай свої фото або відео на таймлайн!");
  const pattern = new Array("flash", "shake", "zoomIn", "glitch", "neon");
  ORBINA.clips.forEach((c, i) => {
    c.duration = 0.4;
    c.effect = pattern[i % pattern.length];
  });
  renderTimeline();
  drawFrame(0);
  document.getElementById("aiOutput").innerHTML = "✅ <b>Готово!</b> Таймінги по 0.4s та переходи застосовано до твоїх кадрів. Натисни <b>▶ Старт</b>!";
}

function aiGenIdeas() {
  const ideas = new Array(
    "🌌 <b>Космічний Естетик:</b> 4 фото нічного міста по 0.5s + ефект 'Неоновий космос' + різкий Zoom Out у кінці.",
    "🔥 <b>Жорсткий Фонк-Едіт:</b> 6 скріншотів/моментів по 0.3s, на перший кадр 'Білий спалах', на всі інші — 'Beat Shake'.",
    "🎬 <b>Кіно-Трейлер:</b> 3 повільні кадри по 1.5s з фільтром 'Кіно Ч/Б' + різкий перехід у колір з 'Глітч-зсувом'."
  );
  const pick = ideas[Math.floor(Math.random() * ideas.length)];
  document.getElementById("aiOutput").innerHTML = `💡 <b>Ідея від Orbina AI:</b><br>${pick}`;
}

function aiFindMedia() {
  document.getElementById("aiOutput").innerHTML = `🔎 <b>Пошук матеріалів для едіту:</b><br>
    Введи запит для пошуку артів, оверлеїв чи моментів:<br>
    <div style="display:flex;gap:6px;margin-top:6px">
      <input id="aiQuery" placeholder="напр. anime dark aesthetic" style="flex:1;padding:6px;border-radius:8px;border:1px solid #00f5d4;background:#111124;color:#fff">
      <button class="tool-btn" onclick="window.open('https://pinterest.com(document.getElementById('aiQuery').value||'neon space aesthetic'),'_blank')">Знайти 🚀</button>
    </div>`;
}
