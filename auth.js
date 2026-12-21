const TG_LINK = "https://t.me";
const VALID_KEYS = new Map([
  ["ORB-ADMIN-777", "👑 CREATOR"],
  ["ORB-VIP-2026", "💎 VIP FRIEND"],
  ["ORB-PRO-100", "🚀 PRO"]
]);

document.addEventListener("DOMContentLoaded", () => {
  const gate = document.getElementById("authGate");
  const badge = document.getElementById("badgeTier");
  document.getElementById("btnBuyTg").href = TG_LINK;

  const saved = localStorage.getItem("orbina_tier");
  if (saved) {
    gate.classList.add("hidden");
    badge.textContent = saved;
  }

  document.getElementById("btnUnlock").onclick = () => {
    const val = document.getElementById("keyInput").value.trim().toUpperCase();
    if (VALID_KEYS.has(val)) {
      const tier = VALID_KEYS.get(val);
      localStorage.setItem("orbina_tier", tier);
      badge.textContent = tier;
      gate.classList.add("hidden");
    } else {
      alert("❌ Невірний ключ! Напиши в Telegram для отримання доступу.");
    }
  };
});
