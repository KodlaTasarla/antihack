// Güvenli rastgele sayı (0 ile max-1 arası, eşit olasılıkla)
function randomIndex(max) {
  const limit = Math.floor(2 ** 32 / max) * max;
  const box = new Uint32Array(1);
  do { crypto.getRandomValues(box); } while (box[0] >= limit);
  return box[0] % max;
}

// Karışan karakterler (l, I, O, 0, 1) bilerek yok
const groups = ["abcdefghijkmnopqrstuvwxyz", "ABCDEFGHJKLMNPQRSTUVWXYZ", "23456789", "!@#$%*?-_"];
let generated = "";

$("generateButton").addEventListener("click", () => {
  const all = groups.join("");
  do {
    generated = Array.from({ length: 16 }, () => all[randomIndex(all.length)]).join("");
  } while (!groups.every((g) => [...g].some((c) => generated.includes(c))));
  $("generated").textContent = generated;
  $("copyButton").textContent = "Parolayı kopyala";
  $("copyButton").hidden = false;
});

$("copyButton").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(generated);
    $("copyButton").textContent = "Kopyalandı";
  } catch {
    $("copyButton").textContent = "Kopyalanamadı, parolaya basılı tutup seç";
  }
});

// İnternetsiz açılabilmesi için
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
