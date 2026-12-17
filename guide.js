Object.assign(messages, {
  help: { tr: "Nasıl kullanılır?", en: "How to use" },
  guideIntro: {
    tr: "İlk anonsunuzu hazırlamak için adımları izleyin veya bir başlık seçin.",
    en: "Follow the steps to create your first announcement or choose a topic.",
  },
  guideBack: { tr: "Geri", en: "Back" },
  guideNext: { tr: "Sonraki adım", en: "Next step" },
  guideDone: { tr: "Tamam", en: "Done" },
});
const guideContent = {
  tr: [
    [
      "Müzik sekmesini bağlayın",
      "Bilgisayarınızda Chrome’u açın. Bir sekmede müziği başlatın, diğerinde Anons’u açın. Müzik seviyesini mağazada kullandığınız düzeye getirin.",
      "Üstteki **Müzik sekmesini bağla** düğmesine basın. Paylaşım ekranında **Chrome sekmesi** bölümünden müziğin çaldığı sekmeyi seçin. **Sekme sesini paylaş** seçeneğini açıp **Paylaş** düğmesine basın.",
      "Bağlantı kurulduğunda düğmede **Müziği ayır** yazar. Sekme sesi seçeneğini göremiyorsanız masaüstü Chrome’u deneyin. Bağlantı olmadan da anons çalabilirsiniz, ancak müzik otomatik kısılmaz.",
    ],
    [
      "Kampanyanızı oluşturun",
      "**Yeni kampanya** düğmesine basın. Listede kolayca bulacağınız bir ad girin. Bu ad seslendirilmez.",
      "**Metin** modunda üç örneği Türkçe veya İngilizce hazır AI kayıtlarıyla dinleyebilirsiniz. Metni değiştirdiğinizde **Ön dinle** yeni metni F2 kadın sesiyle okur. Bunun için ses paketini kurun veya listeden bir cihaz sesi seçin. **AI ses** ile tarayıcıda daha doğal bir kayıt üretebilirsiniz. **Ses dosyası** ile 25 MB’a kadar MP3, WAV veya M4A kaydı seçebilirsiniz.",
      "Metin veya AI ses için anonsunuzu yazın. **Metin oluştur** ile ürün, indirim ve geçerlilik bilgilerini kullanarak bir taslak da hazırlayabilirsiniz.",
      "Örnek metin — “Hafta sonuna özel, tüm kahvelerde %20 indirim! Keyifli alışverişler.”",
    ],
    [
      "AI ses paketini kurun",
      "Cihaz sesi veya kendi kaydınızla devam ediyorsanız bu adımı atlayın. **AI ses → Ses modelleri** bölümünde TR ve EN örneklerini dinleyin.",
      "**Paketi kur** ile Supertonic 3 INT8 paketini bu tarayıcıya kaydedin. Yaklaşık 108 MB alan gerekir. Kurulum bittiğinde **Bu tarayıcıda kurulu** yazar.",
      "Başka bir bilgisayara taşımak için **Yönet → ZIP indir** seçeneğini kullanın. Hedef tarayıcıda **ZIP seç** ile aynı dosyayı açın veya kurulum penceresine sürükleyin. Anons yalnızca desteklenen paketi doğrulayıp açar.",
      "Anons metni cihazda işlenir. AI ses kullandığınızda dinleyicilere sesin yapay zekâyla üretildiğini belirtin.",
    ],
    [
      "Sesi hazırlayın ve dinleyin",
      "**Ses dili** alanında metnin dilini seçin. Üstteki TR ve EN düğmeleri arayüz dilini değiştirir. Türkçe panelden İngilizce anons da hazırlayabilirsiniz.",
      "**AI ses** için bir ses ve okuma hızı belirleyin. Varsayılan ses **F2**’dir. **Ses oluştur** düğmesine basıp “AI kaydı hazır” mesajını bekleyin.",
      "**Ön dinle** ile hoparlörden kontrol edin. **WAV indir** ile kaydı bilgisayarınıza alabilirsiniz. Metni, dili, sesi veya hızı değiştirirseniz sesi tekrar oluşturun.",
      "**Metin** veya **Ses dosyası** seçtiyseniz doğrudan **Ön dinle** düğmesine basın. Ön dinleme tek seferlik yayın hakkını kullanmaz.",
    ],
    [
      "Saatleri ayarlayın ve kaydedin",
      "Başlangıç ve bitiş saati, kampanyanın hangi saatler arasında sıraya girebileceğini belirler. Örneğin 10.00–18.00 seçerseniz kampanya yalnızca bu aralıkta çalabilir.",
      "**Tarih seç** ile ilk ve son günü belirleyebilirsiniz. Sadece bir kez duyurmak için **Yalnızca bir kez çal** kutusunu işaretleyin. Başarılı yayından sonra kampanya kapanır.",
      "**Kaydet** düğmesine basın. Listedeki oklarla sırayı değiştirin. Mağazada yayına geçmeden önce kullanmayacağınız örnek kampanyaları yanlarındaki anahtarla kapatın.",
    ],
    [
      "Tekrarı ve ses dengesini ayarlayın",
      "**Yayın ayarları** simgesine veya listenin altındaki süreye basın. Anonslar arasındaki süreyi dakika olarak girin. Bu ayar tüm listeye uygulanır.",
      "**Müziği kısma oranı** %80 ise bağlantılı sekmenin ses sinyali anons boyunca mevcut düzeyinin beşte birine iner. Bilgisayarın ses ayarı değişmez.",
      "**Otomatik ses dengeleme** açıkken Anons, bağlı sekmedeki müziğin son 10 saniyesini ölçer. **En yüksek anons seviyesi** ile üst sınırı belirleyin. Anons boyunca konuşma sesi sabit kalır.",
      "Sessizlikte son ölçüm korunur. Henüz müzik duyulmadıysa anons düşük seviyeden başlar. Sekme bağlı değilse veya dengelemeyi kapatırsanız seçtiğiniz seviye doğrudan kullanılır.",
      "AI sesleri ve iki dakikaya kadar olan kayıtlar ölçülür. Cihaz sesleri ve uzun kayıtlarda seviye tahmin edilir. **Kaydet** ve ardından **Ön dinle** ile kontrol edin.",
      "Listenin altındaki tekrar düğmesiyle **Sırayla tekrarla** veya **Tek tur çal** seçin. Üç uygun kampanya 15 dakika arayla 10.00, 10.15 ve 10.30’da çalar. Tekrar açıksa 10.45’te ilk kampanyaya dönülür.",
    ],
    [
      "Yayını başlatın ve durdurun",
      "**Yayını başlat** düğmesine bastığınızda ilk uygun kampanya hemen çalar. Sıradaki kampanyayı ve geri sayımı üst panelden izleyin. Kapalı veya zaman aralığı dışında kalan kampanyalar atlanır.",
      "Her anons bittiğinde müzik eski seviyesine döner. Yayını bitirmek için **Yayını durdur**, sekme paylaşımını sonlandırmak için **Müziği ayır** düğmesine basın.",
      "Yayın sırasında iki sekmeyi açık ve bilgisayarı uyanık tutun. Sayfayı yenilerseniz müziği yeniden bağlayıp yayını başlatın. Kampanyalar bu tarayıcıda saklanır. Site verilerini silmek kayıtları ve ses paketini kaldırır.",
    ],
  ],
  en: [
    [
      "Connect the music tab",
      "Open Chrome on your computer. Start music in one tab at your usual volume and open Anons in a second tab.",
      "Click **Connect music tab**. In the sharing window, choose **Chrome Tab**, select the tab playing music, turn on **Share tab audio** and click **Share**.",
      "The button changes to **Disconnect music** when connected. If tab audio is unavailable, try desktop Chrome. Announcements can play independently, but the music will stay at its current level.",
    ],
    [
      "Create a campaign",
      "Click **New campaign** and enter a recognizable name for the list. The name will not be read aloud.",
      "In **Text**, the three examples include Turkish and English AI recordings. After editing, press **Preview** to hear the new text in the F2 female voice. Install the voice pack for F2 or select a device voice. Choose **AI voice** to generate your own recording or **Audio file** to select an MP3, WAV or M4A up to 25 MB.",
      "For Text or AI voice, type the announcement or choose **Use template** and enter a product, offer and expiry.",
      "Example — “This weekend only, enjoy 20% off all coffee! Thank you for shopping with us.”",
    ],
    [
      "Install the AI voice pack",
      "Skip this step for device voices and recordings. In **AI voice → Voice models**, listen to the Turkish and English samples.",
      "Choose **Install pack** to save Supertonic 3 INT8 in this browser. Allow about 108 MB. Look for **Installed in this browser**.",
      "To move the pack, choose **Manage → Export ZIP**. In another browser, click **Choose ZIP** or drag the file into the model dialog. Anons verifies the supported pack before installing.",
      "Text stays on your device. Let listeners know when an announcement uses an AI-generated voice.",
    ],
    [
      "Generate and preview the audio",
      "Set **Speech language** to match your text. The TR and EN buttons at the top control the interface, so you can keep the panel in English while preparing a Turkish message.",
      "For **AI voice**, pick a voice and pace. The default voice is **F2**. Click **Create audio** and wait for “AI audio ready”.",
      "Click **Preview** to listen through your speakers. **Save WAV** downloads the recording. Generate new audio after changing the text, voice, language or pace.",
      "For **Text** and **Audio file**, simply click **Preview**. Previews do not count toward a one-time broadcast.",
    ],
    [
      "Set a time window and save",
      "Start and end times define when a campaign is eligible for the queue. For example, a 10:00–18:00 window allows playback only during that period.",
      "Choose **Set dates** to limit the campaign to specific days. Select **Play once** to disable it after one successful broadcast.",
      "Click **Save**. Reorder campaigns with the arrows. Turn off any unused sample campaigns with their switches before going live.",
    ],
    [
      "Set the interval and balance",
      "Click **Broadcast settings** or the interval below the list. Set the minutes between messages. This applies to the whole queue.",
      "An 80% music reduction leaves one fifth of the incoming signal during playback. The computer volume stays unchanged.",
      "**Automatic volume balancing** measures up to 10 seconds of music from the connected tab. Choose a **Maximum announcement volume**. The voice stays at one level throughout each message.",
      "Silence holds the last reading. If the tab has been silent since connection, playback starts quietly. Without a connected tab or with balancing off, the slider sets a fixed volume.",
      "AI voices and recordings up to two minutes are measured. Device voices and longer recordings use an estimate. Click **Save** and then **Preview** to check the mix.",
      "Use the toggle below the list to select **Repeat queue** or **Play one round**. Three eligible campaigns at a 15-minute interval play at 10:00, 10:15 and 10:30. With repeat enabled, the first plays again at 10:45.",
    ],
    [
      "Start and stop broadcasting",
      "Click **Start broadcast** to play the first eligible campaign immediately. Check the next campaign and countdown in the top panel. Disabled campaigns and those outside their time windows are skipped.",
      "Music returns to its previous level after each announcement. Click **Stop broadcast** to end the rotation and **Disconnect music** to stop sharing the tab.",
      "Keep both tabs open and your computer awake. Reloading ends the session. Reconnect music and start broadcasting again. Clearing site data removes your campaigns and voice pack from this browser.",
    ],
  ],
};
let guideIndex = 0;
function showStep(index) {
  const steps = guideContent[language];
  guideIndex = index;
  const list = $("guideSteps");
  for (const [i, el] of [...list.children].entries()) {
    el.classList.toggle("active", i === index);
    el.firstElementChild.setAttribute("aria-expanded", String(i === index));
    el.lastElementChild.hidden = i !== index;
  }
  $("guidePrev").disabled = index === 0;
  $("guideNumber").textContent = index + 1 + " / " + steps.length;
  $("guideNext").textContent = t(index === steps.length - 1 ? "guideDone" : "guideNext");
  list.scrollTop = index === 0 ? 0 : list.children[index].offsetTop - 8;
}
$("help").onclick = () => {
  const list = $("guideSteps");
  list.replaceChildren();
  guideContent[language].forEach(([title, ...paragraphs], i) => {
    const section = document.createElement("section");
    const button = document.createElement("button");
    const body = document.createElement("div");
    body.id = "step-" + i;
    button.setAttribute("aria-controls", body.id);
    const number = document.createElement("span");
    number.textContent = i + 1;
    button.append(number, title);
    button.onclick = () => showStep(i);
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
    section.append(button, body);
    list.append(section);
  });
  $("guide").showModal();
  showStep(0);
};
$("guidePrev").onclick = () => showStep(guideIndex - 1);
$("guideNext").onclick = () =>
  guideIndex === guideContent[language].length - 1 ? $("guide").close() : showStep(guideIndex + 1);
