let place = "";
let audio = null;

const stored = load("ahg-sos");
$("sosPhone").value = typeof stored === "string" ? stored : "";

// Mesaj bağlantısını numara ve konumla hazırla
function updateSms() {
  const number = $("sosPhone").value.replace(/[^\d+]/g, "");
  const text = "ACİL DURUM! Yardıma ihtiyacım var." + (place ? " Konumum: " + place : "");
  $("smsLink").href = "sms:" + number + "?&body=" + encodeURIComponent(text);
}

$("sosPhone").addEventListener("input", () => {
  save("ahg-sos", $("sosPhone").value);
  updateSms();
});

function findLocation() {
  const status = $("locationStatus");
  place = "";
  updateSms();
  if (!navigator.geolocation) {
    status.textContent = "Bu cihazda konum alınamıyor. Mesaja nerede olduğunu yaz.";
    return;
  }
  status.textContent = "Konum alınıyor... 112'yi aramak için bekleme.";
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      place = `https://maps.google.com/?q=${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`;
      updateSms();
      status.textContent = `✓ Konum mesaja eklendi (yaklaşık ${Math.round(coords.accuracy)} m hassasiyet).`;
    },
    () => {
      status.textContent = "Konum alınamadı. Mesaja nerede olduğunu yaz.";
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}
document.querySelector('nav button[data-page="sos"]').addEventListener("click", findLocation);

$("sirenButton").addEventListener("click", () => {
  if (audio) {
    audio.close();
    audio = null;
    $("sirenButton").textContent = "Sireni başlat";
    return;
  }
  audio = new (window.AudioContext || window.webkitAudioContext)();
  const tone = audio.createOscillator();
  const wave = audio.createOscillator();
  const depth = audio.createGain();
  tone.type = "square";
  tone.frequency.value = 900;
  wave.frequency.value = 2;
  depth.gain.value = 300;
  wave.connect(depth).connect(tone.frequency);
  tone.connect(audio.destination);
  tone.start();
  wave.start();
  $("sirenButton").textContent = "Sireni durdur";
});

updateSms();
