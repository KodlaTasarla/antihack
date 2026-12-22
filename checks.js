async function hash(type, data) {
  const buffer = await crypto.subtle.digest(type, data);
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function externalLink(text, href) {
  const a = document.createElement("a");
  a.textContent = text;
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.className = "ok";
  return a;
}

// Dosya: parmak izini VirusTotal'da aratır
$("fileInput").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  const out = $("fileResult");
  if (!file) return;
  if (file.size > 100 * 1024 * 1024) {
    out.textContent = "100 MB'tan küçük bir dosya seç.";
    return;
  }
  out.textContent = "Hesaplanıyor...";
  try {
    const id = await hash("SHA-256", await file.arrayBuffer());
    out.replaceChildren(
      externalLink("VirusTotal'da sonucu gör", "https://www.virustotal.com/gui/file/" + id),
      document.createElement("br"),
      "Sonuç çıkmazsa dosya tanınmıyor demektir, güvenli olduğu anlamına gelmez."
    );
  } catch {
    out.textContent = "Dosya okunamadı. Sayfayı HTTPS adresinden açıp tekrar dene.";
  }
});

// Bağlantı: Google Güvenli Tarama sayfasında aratır
$("linkForm").addEventListener("submit", () => {
  const raw = $("linkInput").value.trim();
  $("linkMore").hidden = !raw.includes(".");
  $("linkMore").replaceChildren(externalLink(
    "Google Güvenli Tarama'da kontrol et",
    "https://transparencyreport.google.com/safe-browsing/search?url=" + encodeURIComponent(raw)
  ));
});
$("linkInput").addEventListener("input", () => { $("linkMore").hidden = true; });

// Parola: Have I Been Pwned sızıntı listesi
$("password").addEventListener("input", () => { $("leakResult").textContent = ""; });
$("leakButton").addEventListener("click", async () => {
  const password = $("password").value;
  const out = $("leakResult");
  if (!password) {
    out.textContent = "Önce bir parola yaz.";
    return;
  }
  out.className = "";
  out.textContent = "Kontrol ediliyor...";
  try {
    const id = (await hash("SHA-1", new TextEncoder().encode(password))).toUpperCase();
    const response = await fetch("https://api.pwnedpasswords.com/range/" + id.slice(0, 5));
    if (!response.ok) throw new Error();
    const line = (await response.text()).split("\n").find((l) => l.startsWith(id.slice(5) + ":"));
    if ($("password").value !== password) return;
    const count = line ? Number(line.split(":")[1]) : 0;
    out.textContent = count
      ? `⚠ Bu parola sızıntılarda ${count.toLocaleString("tr-TR")} kez görülmüş. Kullanma, kullanıyorsan değiştir.`
      : "✓ Bilinen sızıntı listesinde yok. Yine de her hesapta farklı parola kullan.";
    out.className = count ? "warn" : "ok";
  } catch {
    out.textContent = "Kontrol yapılamadı. İnternet bağlantını kontrol edip tekrar dene.";
  }
});
