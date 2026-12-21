const AI_MEM_KEY = "orbina_ai_core";
const AI_CHAT_KEY = "orbina_ai_chat";

let aiCore = JSON.parse(localStorage.getItem(AI_MEM_KEY) || '{"facts":[],"style":"Неокосмос"}');
let aiHistory = JSON.parse(localStorage.getItem(AI_CHAT_KEY) || '[{"role":"ai","text":"Привіт! Я Orbina AI 🧠✨ Напиши «знайди в тіктоці [тема]», кидай фото/відео через 📎 або опиши ідею едіту!"}]');

function saveAiState(userText) {
  if (userText && userText.length > 6 && !/^(привіт|ок|дякую|так|ні|ага)$/i.test(userText.trim())) {
    const note = userText.slice(0, 55);
    if (!aiCore.facts.includes(note)) aiCore.facts.push(note);
    if (aiCore.facts.length > 10) aiCore.facts.shift();
  }
  if (aiHistory.length > 12) aiHistory = aiHistory.slice(aiHistory.length - 10);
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

  if (low.includes("тікток") || low.includes("тикток") || low.includes("tiktok") || low.includes("знайди")) {
    const topic = q.replace(/(знайди|пошукай|в|у|тікток|тіктоці|тикток|тиктоке|tiktok|відео|едіт)/gi, "").trim() || "phonk neon edit";
    const ttUrl = "https://tiktok.com" + encodeURIComponent(topic + " edit");
    return `🎵 <b>Пошук трендових едітів у TikTok за темою «${topic}»:</b><br>
      1. Відкрий добірку в TikTok і обери відео, яке сподобається.<br>
      2. <b>Як повторити цей стиль у Orbina:</b> наріж 5–6 кадрів по <b>0.35s</b>, на старт постав <i>Білий Flash</i>, далі чергуй <i>Beat Shake</i> та <i>Плавний Zoom In</i>.<br>
      <div style="display:flex;gap:6px;margin-top:8px">
        <a class="tool-btn" style="text-decoration:none;border-color:#00f5d4" href="${ttUrl}" target="_blank">🎵 Відкрити в TikTok</a>
        <button class="tool-btn" style="border-color:#9d4edd" onclick="aiApplyAutoEdit()">⚡ Повторити стиль</button>
      </div>`;
  }

  if (low.includes("пам'ята") || low.includes("памята") || low.includes("історі")) {
    const list = aiCore.facts.length ? aiCore.facts.map(f => "• " + f).join("<br>") : "Поки що ми тільки почали!";
    return `🧠 <b>Моя довгострокова пам'ять:</b><br>${list}<br>🎬 Кадрів на таймлайні: <b>${clipsCount}</b>.`;
  }

  if (low.includes("іде") || low.includes("едіт") || low.includes("монтаж")) {
    return `🔥 <b>Ідея під стиль (${aiCore.style}):</b><br>Візьми 4–5 моментів по <b>0.35s</b>: на 1-й постав <i>Білий Flash</i>, далі <i>Beat Shake</i> і <i>Глітч-зсув</i>.<br><button class="tool-btn" style="margin-top:6px;border-color:#00f5d4" onclick="aiApplyAutoEdit()">⚡ Зробити на таймлайні</button>`;
  }

  return `Крута думка: <i>«${q}»</i>! 💡 Зберіг у пам'ять. Хочеш, пошукаю схожі едіти в TikTok або застосую неоновий шаблон?<br><button class="tool-btn" style="margin-top:6px;border-color:#00f5d4" onclick="aiApplyAutoEdit()">⚡ Застосувати стиль</button>`;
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

  document.getElementById("aiMediaInput").onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (file.type.startsWith("image")) {
      addMsg("user", `<img src="${url}" style="max-width:160px;border-radius:8px;display:block;margin-bottom:4px">🖼️ Оціни це фото!`);
      setTimeout(() => addMsg("ai", `🌌 <b>Аналіз фото:</b> ідеально підійде <b>Плавний Zoom In (0.6s)</b> + фільтр <b>Неоновий космос</b>!`, "Фото референс: " + file.name), 300);
    } else {
      const v = document.createElement("video");
      v.src = url;
      v.onloadedmetadata = () => {
        addMsg("user", `📹 Скинув відео (${v.duration.toFixed(1)}s)`);
        addMsg("ai", `📊 <b>Розібрав відео (${v.duration.toFixed(1)}s):</b><br>• Старт: <i>Zoom In + Flash</i> (0.3s)<br>• Дроп: <i>Beat Shake</i> кожні 0.4s<br><button class="tool-btn" style="margin-top:6px;border-color:#00f5d4" onclick="aiApplyAutoEdit()">⚡ Повторити на моїх кадрах</button>`, "Відео референс " + v.duration.toFixed(1) + "s");
      };
    }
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
    <h3>🔎 Пошук трендів у TikTok, артів та футажів</h3>
    <input id="aiQuery" placeholder="Наприклад: anime fight, drift neon, space..." style="background:#090916;border:1px solid #00f5d4;color:#fff;padding:12px;border-radius:12px">
    <button class="tool-btn" style="border-color:#00f5d4;flex:none" onclick="window.open('https://tiktok.com((document.getElementById('aiQuery').value||'neon space')+' edit'),'_blank')">🎵 Шукати едіти в TikTok</button>
    <button class="tool-btn" style="flex:none" onclick="window.open('https://pinterest.com(document.getElementById('aiQuery').value||'neon space aesthetic'),'_blank')">🖼️ Шукати арти в Pinterest</button>
    <button class="tool-btn" style="flex:none" onclick="window.open('https://pexels.com(document.getElementById('aiQuery').value||'neon space')+'/','_blank')">🎬 Безкоштовні футажі (Pexels)</button>`;
};
