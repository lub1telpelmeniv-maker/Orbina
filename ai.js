const AI_MEM_KEY = "orbina_ai_core";
const AI_CHAT_KEY = "orbina_ai_chat";

let aiCore = JSON.parse(localStorage.getItem(AI_MEM_KEY) || '{"facts":[],"style":"Неокосмос"}');
let aiHistory = JSON.parse(localStorage.getItem(AI_CHAT_KEY) || '[{"role":"ai","text":"Привіт! Я Orbina AI 🧠✨ Пиши свої ідеї для едіту, скидай відео-приклад або просто поговоримо. Я запам’ятовую все важливе!"}]');

function saveAiState(userText) {
  if (userText && userText.length > 6 && !/^(привіт|ок|дякую|так|ні|ага)$/i.test(userText.trim())) {
    const note = userText.slice(0, 55);
    if (!aiCore.facts.includes(note)) aiCore.facts.push(note);
    if (aiCore.facts.length > 10) aiCore.facts.shift();
  }
  if (aiHistory.length > 12) {
    aiHistory = aiHistory.slice(aiHistory.length - 10);
  }
  localStorage.setItem(AI_MEM_KEY, JSON.stringify(aiCore));
  localStorage.setItem(AI_CHAT_KEY, JSON.stringify(aiHistory));
}
function renderChat() {
  const box = document.getElementById("aiChatBox");
  if (!box) return;
  box.innerHTML = aiHistory.map(m => `<div class="msg ${m.role}">${m.text}</div>`).join("");
  box.scrollTop = box.scrollHeight;
}

function addMsg(role, text, rawUser) {
  aiHistory.push({ role, text });
  saveAiState(rawUser);
  renderChat();
}

function generateAiReply(q) {
  const low = q.toLowerCase();
  const clipsCount = ORBINA.clips.length;
  if (low.includes("пам'ята") || low.includes("памята") || low.includes("історі")) {
    const list = aiCore.facts.length ? aiCore.facts.map(f => "• " + f).join("<br>") : "Поки що ми тільки почали, розкажи про свій стиль!";
    return `🧠 <b>Моя довгострокова пам'ять (зайві балачки я стиснув, щоб не вантажити телефон):</b><br>${list}<br>🎬 Зараз на таймлайні кадрів: <b>${clipsCount}</b>.`;
  }
  if (low.includes("іде") || low.includes("едіт") || low.includes("монтаж")) {
    return `🔥 <b>Ідея під твій стиль (${aiCore.style}):</b><br>Візьми 4–5 різких моментів по <b>0.35s</b>. На 1-й постав <i>Білий Flash</i>, далі чергуй <i>Beat Shake</i> і <i>Глітч-зсув</i>.<br><button class="tool-btn" style="margin-top:6px;border-color:#00f5d4" onclick="aiApplyAutoEdit()">⚡ Зробити це на таймлайні</button>`;
  }
  if (low.includes("привіт") || low.includes("як справи") || low.includes("що робиш")) {
    return `Привіт, Творцю! 🪐 Готовий монтувати шедевр. На таймлайні зараз <b>${clipsCount}</b> кадрів. Яку ідею хочеш втілити сьогодні?`;
  }
  return `Крута думка: <i>«${q}»</i>! 💡 Я зберіг це в пам'ять проєкту. Можемо підібрати під неї темп (наприклад, 0.4s на кадр) або знайти кадри на вкладці <b>🔎 Кадри</b>.`;
}
document.addEventListener("DOMContentLoaded", () => {
  renderChat();
  const send = () => {
    const inp = document.getElementById("aiUserMsg");
    const txt = inp.value.trim();
    if (!txt) return;
    inp.value = "";
    addMsg("user", txt, txt);
    setTimeout(() => addMsg("ai", generateAiReply(txt)), 250);
  };
  document.getElementById("aiSendBtn").onclick = send;
  document.getElementById("aiUserMsg").onkeydown = (e) => { if (e.key === "Enter") send(); };

  document.getElementById("aiRefVid").onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const v = document.createElement("video");
    v.src = URL.createObjectURL(file);
    v.onloadedmetadata = () => {
      addMsg("user", `📹 Скинув відео-референс (${v.duration.toFixed(1)}s)`);
      addMsg("ai", `📊 <b>Розібрав відео (${v.duration.toFixed(1)}s):</b><br>• Старт: <i>Zoom In + Flash</i> (0.3s)<br>• Дроп: <i>Beat Shake</i> кожні 0.4s<br><button class="tool-btn" style="margin-top:6px;border-color:#00f5d4" onclick="aiApplyAutoEdit()">⚡ Повторити на моїх кадрах</button>`, "Відео-референс " + v.duration.toFixed(1) + "s");
    };
  };
});

window.aiApplyAutoEdit = () => {
  if (!ORBINA.clips.length) return alert("Спочатку додай кадри на вкладці 🎬 Студія!");
  const pattern = new Array("flash", "shake", "zoomIn", "glitch", "neon");
  ORBINA.clips.forEach((c, i) => { c.duration = 0.4; c.effect = pattern[i % pattern.length]; });
  renderTimeline(); drawFrame(0);
  addMsg("ai", "✅ Готово! Переходи і таймінги 0.4s вже на твоєму таймлайні!");
};

window.renderSearchPage = () => {
  document.getElementById("searchContainer").innerHTML = `
    <h3>🔎 Пошук артів, оверлеїв та моментів</h3>
    <p style="font-size:12px;color:#b8c0ff">Знайди потрібні кадри для едіту в один клік:</p>
    <input id="aiQuery" placeholder="Наприклад: anime dark aesthetic, neon car..." style="background:#090916;border:1px solid #00f5d4;color:#fff;padding:12px;border-radius:12px">
    <button class="tool-btn" style="border-color:#00f5d4;flex:none" onclick="window.open('https://pinterest.com(document.getElementById('aiQuery').value||'neon space aesthetic'),'_blank')">🚀 Шукати в Pinterest</button>
    <button class="tool-btn" style="flex:none" onclick="window.open('https://pexels.com(document.getElementById('aiQuery').value||'neon space')+'/','_blank')">🎬 Безкоштовні футажі (Pexels)</button>`;
};
