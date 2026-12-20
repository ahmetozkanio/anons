Object.assign(messages, {
  help: { tr: "Nasıl kullanılır?", en: "How to use" },
});

const guideContent = {
  tr: [
    [
      "Müziği bağlayın",
      "Masaüstü Chrome’da bir sekmede müziği başlatın, diğerinde Anons’u açın.",
      "**Müzik sekmesini bağla** düğmesine basın. Müzik sekmesini seçip **Sekme sesini paylaş** seçeneğini açın. Bağlantı olmadan da anons çalar, ancak müzik kısılmaz.",
    ],
    [
      "Kampanya hazırlayın",
      "**Yeni kampanya** ile bir ad ve anons metni girin veya ses dosyası yükleyin. **Metin oluştur** ile indirim bilgilerini hazır bir şablona dönüştürebilirsiniz.",
      "Örnek kampanyalar hazır sesle çalar. Kendi metninizi F2 kadın sesiyle okutmak için **AI ses → Ses modelleri** bölümünden ses paketini kurun. Alternatif olarak cihaz sesi seçebilirsiniz.",
      "Ses dilini metne göre seçin. AI ses için **Ses oluştur** düğmesine basın. **Ön dinle** ile kontrol edin.",
    ],
    [
      "Zamanlayın ve sıralayın",
      "**Tüm gün** varsayılan olarak açıktır. Özel saat aralığı için kapatın. Varsa tarih aralığını seçip **Kaydet** düğmesine basın. Tek seferlik anons için **Yalnızca bir kez çal** seçin.",
      "Kartları sürükleyerek sıralayın. **Bağla** ile gruplandırıp peş peşe veya özel aralıklarla çalmasını sağlayın. Grup başlığından ad verin, açıp daraltın; karttan gruptan çıkarabilirsiniz.",
    ],
    [
      "Yayın ayarlarını yapın",
      "**Yayın ayarları** bölümünde anons aralığını, müziği kısma oranını ve anons sesini seçin. %80 kısma, müziği mevcut seviyesinin beşte birine indirir.",
      "**Otomatik ses dengeleme** anonsu müzik seviyesine göre ayarlar; seçtiğiniz üst sınırı aşmaz. Tek tur veya tekrarlı yayın için listenin altındaki tekrar seçeneğini kullanın.",
    ],
    [
      "Yayına başlayın",
      "**Yayını başlat** ilk uygun kampanyayı hemen çalar. Sonraki kampanyalar sırayla yayınlanır; her anons bittiğinde müzik eski seviyesine döner.",
      "İki sekmeyi açık ve bilgisayarı uyanık tutun. **Yayını durdur** ve **Müziği ayır** ile oturumu bitirin. Kampanyalar bu tarayıcıda saklanır.",
    ],
    [
      "Canlı mikrofonu kullanın",
      "**Canlı mikrofon** penceresinde basılı tutup konuşun. Bırakınca kapanır; sağa kaydırıp bırakırsanız açık kalır. Kırmızı düğmeyle veya × ile durdurun. 60 saniyelik güvenlik sınırı vardır.",
      "Mikrofon açıkken müzik kısılır ve kampanya zamanlayıcısı duraklar. Yarım kalan kampanya mikrofon kapandıktan sonra baştan çalar. İlk kullanımda mikrofon izni vermeniz gerekir.",
    ],
  ],
  en: [
    [
      "Connect your music",
      "Open desktop Chrome, start music in one tab and open Anons in another.",
      "Click **Connect music tab**. Select the music tab and enable **Share tab audio**. Announcements can play without a connection, but music will not be reduced.",
    ],
    [
      "Create a campaign",
      "Choose **New campaign**, enter a name and announcement text or upload an audio file. **Use template** turns your offer into a draft.",
      "Sample campaigns include ready-to-play audio. For your own text in the F2 female voice, install the pack from **AI voice → Voice models**. Alternatively, select a device voice.",
      "Set the speech language to match your text. For AI voice, click **Create audio**, then use **Preview** to check it.",
    ],
    [
      "Schedule and organize",
      "**All day** is on by default. Turn it off to choose specific hours. Set optional dates and click **Save**. Select **Play once** for a one-time announcement.",
      "Drag cards to reorder them. Use **Link** to group campaigns for consecutive playback or custom intervals. Rename, expand or collapse groups from their headers, or remove a campaign from its group.",
    ],
    [
      "Set up your broadcast",
      "In **Broadcast settings**, set the interval, music reduction and announcement volume. An 80% reduction leaves music at one fifth of its current level.",
      "**Automatic volume balancing** adjusts announcements to match music without exceeding your chosen limit. Use the repeat control below the list to play one round or repeat the queue.",
    ],
    [
      "Start broadcasting",
      "Click **Start broadcast** to play the first eligible campaign immediately. Campaigns play in order, and music returns to its prior level after each announcement.",
      "Keep both tabs open and your computer awake. Use **Stop broadcast** and **Disconnect music** to end the session. Campaigns are stored in this browser.",
    ],
    [
      "Use the live microphone",
      "Open **Live microphone**, hold to talk and release to stop. Slide right and release to lock it on. Press the red button or × to stop. A 60-second safety limit applies.",
      "Music is reduced and campaign timing pauses during live speech. Any interrupted campaign restarts after the microphone closes. Microphone permission is required on first use.",
    ],
  ],
};

$("help").onclick = () => {
  const list = $("guideSteps");
  list.replaceChildren();
  guideContent[language].forEach(([title, ...paragraphs], i) => {
    const section = document.createElement("section");
    const button = document.createElement("button");
    const body = document.createElement("div");
    button.type = "button";
    body.id = "step-" + i;
    button.setAttribute("aria-controls", body.id);
    const number = document.createElement("span");
    number.textContent = i + 1;
    button.append(number, title);
    button.onclick = () => {
      const expand = !section.classList.contains("active");
      for (const item of list.children) {
        const open = item === section && expand;
        item.classList.toggle("active", open);
        item.firstElementChild.setAttribute("aria-expanded", String(open));
        item.lastElementChild.hidden = !open;
      }
    };
    for (const paragraph of paragraphs) {
      const p = document.createElement("p");
      paragraph.split("**").forEach((part, j) => {
        if (j % 2) {
          const strong = document.createElement("strong");
          strong.textContent = part;
          p.append(strong);
        } else p.append(part);
      });
      body.append(p);
    }
    section.classList.toggle("active", i === 0);
    button.setAttribute("aria-expanded", String(i === 0));
    body.hidden = i !== 0;
    section.append(button, body);
    list.append(section);
  });
  $("guide").showModal();
  list.scrollTop = 0;
};
