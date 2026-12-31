const $ = (id) => document.getElementById(id);
const tasks = [
  ["Ekran kilidim açık", "iPhone: Ayarlar > Face ID ve Parola"],
  ["Telefonum güncel", "iPhone: Ayarlar > Genel > Yazılım Güncelleme"],
  ["Önemli hesaplarımda iki adımlı doğrulama var", "Önce e-posta hesabından başla."],
  ["Bilinmeyen kaynaklardan uygulama yüklemiyorum", "Yalnızca resmî mağazayı kullan."],
  ["Her hesapta farklı parola kullanıyorum", "Araçlar bölümünden güçlü parola üretebilirsin."],
  ["Fotoğraf ve dosyalarım yedekli", "iCloud veya Google yedeklemeyi aç."],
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

// Puan, işaretledikçe anında güncellenir
const getScore = () => Math.round((done.length / tasks.length) * 100);
function showScore() {
  const score = getScore();
  $("scoreValue").textContent = score;
  $("ring").style.setProperty("--angle", score * 3.6 + "deg");
  $("ring").style.setProperty("--color", score >= 80 ? "var(--ok)" : "var(--warn)");
  const next = tasks.find((_, i) => !done.includes(i));
  $("status").textContent = next ? "Sıradaki adım: " + next[0] : "Tüm adımlar tamam. Arada bir tekrar kontrol et.";
  $("scanButton").textContent = "Sonucu kaydet";
}

tasks.forEach(([text, tip], i) => {
  const label = document.createElement("label");
  const box = document.createElement("input");
  const body = document.createElement("span");
  const small = document.createElement("small");
  box.type = "checkbox";
  box.checked = done.includes(i);
  box.addEventListener("change", () => {
    done = box.checked ? [...done, i] : done.filter((x) => x !== i);
    save("ahg-tasks", done);
    showScore();
  });
  small.textContent = tip;
  body.append(text, small);
  label.append(box, body);
  $("checklist").append(label);
});

function addItem(list, text) {
  const li = document.createElement("li");
  li.textContent = text;
  list.append(li);
}
function renderHistory() {
  $("history").replaceChildren();
  history.forEach((h) => addItem($("history"), `${h.date}: ${h.score}/100`));
  if (!history.length) addItem($("history"), "Henüz kayıt yok. Ana sayfadan sonucunu kaydet.");
}
$("scanButton").addEventListener("click", () => {
  history = [{ date: new Date().toLocaleString("tr-TR"), score: getScore() }, ...history].slice(0, 10);
  save("ahg-history", history);
  renderHistory();
  $("scanButton").textContent = "Kaydedildi ✓";
});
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
  if (url.hostname.split(".").length > 4) risks.push("çok fazla alt alan adı var");
  if ((url.hostname.match(/-/g) || []).length >= 3) risks.push("alan adında çok fazla tire var");
  if (/\.(xyz|top|icu|click|cfd|sbs)$/.test(url.hostname)) risks.push("uzantısı dolandırıcılıkta sık kullanılıyor");
  if (["cutt.ly", "is.gd", "rb.gy", "goo.su"].includes(url.hostname)) risks.push("kısaltılmış bağlantı, hedefi gizli");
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

document.querySelector("#reports h2").textContent = "Geçmiş";
showScore();
renderHistory();

// Mesaj kontrolü (metin cihazdan çıkmaz)
$("fileInput").previousElementSibling.insertAdjacentHTML("beforebegin", `<h2>Mesaj kontrolü</h2>
<textarea id="msgInput" rows="4" aria-label="Şüpheli mesaj" placeholder="Şüpheli SMS veya DM metnini yapıştır"></textarea>
<button id="msgButton" class="primary">Mesajı incele</button>
<p id="msgResult" class="box" role="status">Mesaj cihazından çıkmaz.</p>`);
const signals = [
  [/acil|hemen|son (gün|uyarı|şans)|\d+ saat|askıya|iptal edil|kapatılacak/, "acele ettiriyor veya korkutuyor"],
  [/şifre|parola|(doğrulama|onay|sms) kodu|kart (numara|bilgi)|cvv|kimlik/, "şifre, kod veya kimlik bilgisinden bahsediyor"],
  [/[iı]ban|ödeme|ücret|para (gönder|at|yatır)|havale|\beft\b|\btl\b|₺/, "para veya ödemeden bahsediyor"],
  [/kazandın|hediye|çekiliş|ödül|bedava|yatırım fırsatı/, "ödül veya kolay kazanç vaat ediyor"],
  [/https?:|www\.|[a-z0-9-]\.(com|net|xyz|top|click|ly|me)\b/, "bağlantı içeriyor"],
];
$("msgButton").addEventListener("click", () => {
  const text = $("msgInput").value.trim().toLocaleLowerCase("tr-TR");
  const found = signals.filter(([rule]) => rule.test(text)).map(([, name]) => name);
  $("msgResult").textContent = !text ? "Önce mesajı yapıştır."
    : found.length > 1 ? "⚠ Riskli görünüyor: " + found.join(", ") + ". Bağlantıya dokunma, kurumu bildiğin numaradan ara."
    : found.length ? "Dikkat: " + found[0] + ". Emin olmadan işlem yapma."
    : "Bilinen bir işaret bulunamadı. Bu, mesajın güvenli olduğunu kanıtlamaz.";
  $("msgResult").className = "box " + (found.length ? "warn" : "");
});

// Acil bilgi kartı
const card = { ...load("ahg-card") };
$("sos").insertAdjacentHTML("beforeend", `<h2>Acil bilgi kartı</h2>
<p class="hint">Yalnızca bu telefonda saklanır. Kilit ekranından görülebilmesi için iPhone’un Sağlık uygulamasındaki Tıbbi Kimlik’i de doldur.</p>
<div id="card"></div>`);
[["blood", "Kan grubu"], ["allergy", "Alerjiler"], ["meds", "Kullandığın ilaçlar"], ["contact", "Yakınının adı ve numarası"]].forEach(([key, name]) => {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.value = card[key] || "";
  input.addEventListener("input", () => { card[key] = input.value; save("ahg-card", card); });
  label.append(name, input);
  $("card").append(label);
});
