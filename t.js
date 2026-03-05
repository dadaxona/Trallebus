const now = new Date();

// Asia/Tashkent bo‘yicha sana qismlari
const parts = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tashkent",
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
}).formatToParts(now);

const year  = parts.find(p => p.type === "year").value;
const month = parts.find(p => p.type === "month").value;
const day   = parts.find(p => p.type === "day").value;

const today = `${year}-${month}-${day}`; // YYYY-MM-DD ✅

// Sana va vaqt (ko‘rsatish uchun)
const date = now.toLocaleDateString("uz-UZ", { timeZone: "Asia/Tashkent" });

const time = now.toLocaleTimeString("uz-UZ", {
  timeZone: "Asia/Tashkent",
  hour12: false,
  hour: "2-digit",
  minute: "2-digit"
});

console.log(today, date, time);

