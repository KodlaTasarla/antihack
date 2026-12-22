const $ = (id) => document.getElementById(id);
const tasks = [
  "Ekran kilidim açık",
  "Telefonum güncel",
  "Önemli hesaplarımda iki adımlı doğrulama var",
  "Bilinmeyen kaynaklardan uygulama yüklemiyorum",
];

// Depolama kapalıysa uygulama yine çalışsın
function load(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
let done = load("ahg-tasks");
let history = load("ahg-history");

// Sayfa geçişleri
const navButtons = document.querySelectorAll("nav button");
navButtons.forEach((button) => button.addEventListener("click", () => {
  navButtons.forEach((b) => b.classList.toggle("active", b === button));
  document.querySelectorAll(".page").forEach((p) => p.classList.toggle("active", p.id === button.dataset.page));
  window.scrollTo(0, 0);
}));

// Kontrol listesi
tasks.forEach((text, i) => {
  const label = document.createElement("label");
  const box = document.createElement("input");
  box.type = "checkbox";
  box.checked = done.includes(i);
  box.addEventListener("change", () => {
    done = box.checked ? [...done, i] : done.filter((x) => x !== i);
    save("ahg-tasks", done);
    $("status").textContent = "Liste değişti, puanı güncellemek için tekrar tara.";
  });
  label.append(box, text);
  $("checklist").append(label);
});

function addItem(list, text, type) {
  const li = document.createElement("li");
  li.textContent = text;
  if (type) li.className = type;
  list.append(li);
}

function showScore(score) {
  $("scoreValue").textContent = score;
  $("ring").style.setProperty("--angle", score * 3.6 + "deg");
  $("ring").style.setProperty("--color", score >= 80 ? "var(--ok)" : "var(--warn)");
}

// Tarama
$("scanButton").addEventListener("click", () => {
  const button = $("scanButton");
  button.disabled = true;
  button.textContent = "Taranıyor...";
  $("results").replaceChildren();

  setTimeout(() => {
    const secure = location.protocol === "https:";
    addItem($("results"), secure ? "✓ Bu sayfa şifreli bağlantı (HTTPS) kullanıyor" : "⚠ Bu sayfa HTTPS ile açılmadı", secure ? "ok" : "warn");
    addItem($("results"), navigator.onLine ? "İnternet bağlantısı var" : "Cihaz çevrimdışı");
    tasks.forEach((text, i) => {
      const ok = done.includes(i);
      addItem($("results"), (ok ? "✓ " : "⚠ Eksik: ") + text, ok ? "ok" : "warn");
    });

    const score = (secure ? 20 : 0) + done.length * 20;
    showScore(score);
    $("status").textContent = score >= 80 ? "Durumun iyi görünüyor." : "Eksikleri tamamla.";
    history = [{ date: new Date().toLocaleString("tr-TR"), score }, ...history].slice(0, 10);
    save("ahg-history", history);
    renderHistory();
    button.disabled = false;
    button.textContent = "Tekrar tara";
  }, 900);
});

function renderHistory() {
  $("history").replaceChildren();
  history.forEach((h) => addItem($("history"), `${h.date}: ${h.score}/100`));
  if (!history.length) addItem($("history"), "Henüz kayıt yok. Ana sayfadan tarama başlat.");
}
$("clearButton").addEventListener("click", () => {
  history = [];
  save("ahg-history", history);
  renderHistory();
});

// Bağlantı kontrolü (yalnızca adresin yazılışına bakar)
$("linkForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const out = $("linkResult");
  const raw = $("linkInput").value.trim();
  let url;
  try {
    url = new URL(raw.includes("://") ? raw : "https://" + raw);
    if (!url.hostname.includes(".")) throw new Error();
  } catch {
    out.textContent = "Geçerli bir adres yaz, örneğin ornek.com";
    out.className = "box warn";
    return;
  }
  const risks = [];
  if (url.protocol !== "https:") risks.push("HTTPS kullanmıyor");
  if (url.username) risks.push("adreste @ ile gizleme var");
  if (/^\d+(\.\d+){3}$/.test(url.hostname)) risks.push("alan adı yerine IP numarası var");
  if (url.hostname.includes("xn--")) risks.push("taklit harfler içerebilir");
  if (["bit.ly", "tinyurl.com", "t.co"].includes(url.hostname)) risks.push("kısaltılmış bağlantı, hedefi gizli");
  out.textContent = url.hostname + ": " + (risks.length ? risks.join(", ") + "." : "belirgin bir risk işareti yok. Bu, sitenin güvenli olduğunu kanıtlamaz.");
  out.className = "box " + (risks.length ? "warn" : "");
});

// Parola gücü
$("password").addEventListener("input", (event) => {
  const p = event.target.value;
  const rules = [
    [p.length >= 12, "en az 12 karakter"],
    [/\p{Ll}/u.test(p), "küçük harf"],
    [/\p{Lu}/u.test(p), "büyük harf"],
    [/\d/.test(p), "rakam"],
    [/[^\p{L}\d]/u.test(p), "sembol"],
  ];
  const missing = rules.filter(([ok]) => !ok).map(([, name]) => name);
  $("meter").value = p ? 5 - missing.length : 0;
  $("passwordResult").textContent = !p ? "Parola cihazından çıkmaz ve kaydedilmez."
    : missing.length ? "Eksik: " + missing.join(", ")
    : "Kurallar tamam. Yine de her hesapta farklı parola kullan.";
});

renderHistory();
