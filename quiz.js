// [mesaj, dolandırıcılık mı, açıklama]
const questions = [
  ["SMS: “Kargonuz bekliyor. 24 saat içinde kargo-odeme.xyz adresinden 9,90 TL ödeyin.”", true, "Acele ettirme ve tanımadığın bir adres tipik tuzaktır."],
  ["Arayan: “Ben savcıyım, hesabınız suça karıştı. Paranızı güvenli hesaba aktarın.”", true, "Savcı, polis ya da banka telefonda para istemez. Telefonu kapat."],
  ["Kendi açtığın banka uygulaması: “Kart ekstreniz hazır.”", false, "Uygulamayı kendin açtın ve senden bilgi istenmiyor."],
  ["Arkadaşının hesabından: “Acil para lazım, şu IBAN'a atar mısın? Arama, konuşamıyorum.”", true, "Hesap ele geçirilmiş olabilir. Bildiğin numaradan ara."],
  ["Giriş yapmaya çalışırken istediğin doğrulama kodu geldi: “Kodu kimseyle paylaşmayın.”", false, "Kodu sen istedin. Yine de kimseye söyleme."],
  ["DM: “Çekiliş kazandınız! Ödül için şifrenizi ve gelen kodu yazın.”", true, "Hiçbir gerçek çekiliş şifre veya kod istemez."],
];
let current = 0;
let correct = 0;

function showQuestion() {
  $("quizCount").textContent = `Soru ${current + 1} / ${questions.length}`;
  $("question").textContent = questions[current][0];
  $("feedback").textContent = "";
  $("nextButton").hidden = true;
  $("scamButton").disabled = $("safeButton").disabled = false;
}

function answer(saysScam) {
  const [, isScam, reason] = questions[current];
  const right = saysScam === isScam;
  if (right) correct++;
  $("feedback").textContent = (right ? "✓ Doğru. " : "✗ Yanlış. ") + reason;
  $("feedback").className = right ? "ok" : "warn";
  $("scamButton").disabled = $("safeButton").disabled = true;
  const last = current === questions.length - 1;
  if (last) $("feedback").textContent += ` Sonuç: ${correct}/${questions.length}`;
  $("nextButton").textContent = last ? "Testi yeniden başlat" : "Sonraki soru";
  $("nextButton").hidden = false;
}

$("scamButton").addEventListener("click", () => answer(true));
$("safeButton").addEventListener("click", () => answer(false));
$("nextButton").addEventListener("click", () => {
  current = (current + 1) % questions.length;
  if (current === 0) correct = 0;
  showQuestion();
});
showQuestion();
