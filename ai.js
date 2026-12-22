const TG_LINK = "https://t.me";
const NTFY_TOPIC = "orbina_orders_lub1tel_777";
const MASTER_KEYS = new Map([
  ["ORB-ADMIN-777", "👑 CREATOR"],
  ["ORB-VIP-2026", "💎 VIP FRIEND"]
]);

function checkDynamicKey(code) {
  if (MASTER_KEYS.has(code)) return MASTER_KEYS.get(code);
  const parts = code.split("-");
  if (parts.length === 3 && parts[0] === "ORB") {
    const num = parseInt(parts[2], 10);
    if (parts[1] === "VIP" && num >= 1000 && num % 7 === 0) return "💎 VIP FRIEND";
    if (parts[1] === "PRO" && num >= 1000 && num % 9 === 0) return "🚀 PRO";
  }
  return null;
}

function showCreatorTools(tier) {
  if (tier === "👑 CREATOR") {
    const btn = document.getElementById("btnAdminKeys");
    if (btn) btn.classList.remove("hidden");
  }
}
document.addEventListener("DOMContentLoaded", () => {
  const gate = document.getElementById("authGate");
  const badge = document.getElementById("badgeTier");
  const tgBtn = document.getElementById("btnBuyTg");
  tgBtn.href = TG_LINK;

  const reqBtn = document.createElement("button");
  reqBtn.textContent = "🔔 Залишити заявку на ключ";
  reqBtn.style.background = "#1d1d3b";
  reqBtn.style.border = "1px solid #00f5d4";
  reqBtn.onclick = () => {
    const nick = prompt("Введи свій @нік в Telegram, щоб ми надіслали ключ:");
    if (!nick) return;
    fetch("https://ntfy.sh" + NTFY_TOPIC, { method: "POST", body: "🔔 Нова заявка на Orbina від: " + nick });
    alert("✅ Заявку відправлено! Або напиши напряму в @OrbinaKey_bot.");
  };
  tgBtn.parentNode.insertBefore(reqBtn, tgBtn);

  const saved = localStorage.getItem("orbina_tier");
  if (saved) { gate.classList.add("hidden"); badge.textContent = saved; showCreatorTools(saved); }

  document.getElementById("btnUnlock").onclick = () => {
    const val = document.getElementById("keyInput").value.trim().toUpperCase();
    const tier = checkDynamicKey(val);
    if (tier) {
      localStorage.setItem("orbina_tier", tier);
      badge.textContent = tier;
      gate.classList.add("hidden");
      showCreatorTools(tier);
    } else {
      alert("❌ Невірний ключ! Залиш заявку або купи в Telegram.");
    }
  };
});

window.openAdminPanel = () => {
  const type = confirm("Натисни ОК, щоб створити 👑 VIP-ключ (для друга)\nНатисни Скасувати, щоб створити 🔑 PRO-ключ (для клієнта)");
  const mult = type ? 7 : 9;
  const key = "ORB-" + (type ? "VIP-" : "PRO-") + (Math.floor(Math.random() * 800 + 150) * mult);
  if (navigator.clipboard) navigator.clipboard.writeText(key).catch(()=>{});
  alert((type ? "👑 VIP-ключ" : "🔑 PRO-ключ") + " створено та скопійовано:\n\n" + key + "\n\nПросто встав його у повідомлення в Telegram!");
};
