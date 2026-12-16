# Anons

[**Open in English**](https://ahmetozkanio.github.io/anons/?lang=en) · [**Türkçe aç**](https://ahmetozkanio.github.io/anons/?lang=tr) · [Türkçe kullanım](#türkçe-kullanım) · [MIT](LICENSE)

Anons plays scheduled in-store announcements over music from another browser tab. The track keeps playing quietly under the announcement and returns to its previous level when the message ends. Everything runs from [one HTML file](index.html). No account, API key or build step is required.

## Quick start

1. Open [Anons](https://ahmetozkanio.github.io/anons/?lang=en) in desktop Chrome. Start music in another tab in the same browser.
2. Click **Connect music tab**, choose that tab and enable **Share tab audio**. Use **Preview** to check the balance before broadcasting.
3. Create a **New campaign**. Type your message or choose **Use template**, then set the **Speech language** and voice. For a recorded announcement, select **Audio file**.
4. Set a time window and optional dates. Click **Save**. Replace or disable the three sample campaigns before going live.
5. Open **Broadcast settings** to set the interval, music reduction and announcement volume. Click **Start broadcast**. Keep both tabs open and your computer awake.

Use **TR / EN** in the header to switch the interface. Each campaign keeps its own speech language. The sun and moon button switches between light and dark themes. Anons starts with your browser language and system theme, remembers your choices and honors a shared `?lang=tr` or `?lang=en` link.

### Example rotation

With a 15-minute interval, three eligible campaigns and repeat enabled, starting the broadcast at 10:00 gives this rotation.

| Time | Announcement |
| --- | --- |
| 10:00 | Weekend coffee offer |
| 10:15 | Half price on the second item |
| 10:30 | Fresh bread |
| 10:45 | Weekend coffee offer |

Anons plays the first eligible campaign immediately. It checks each campaign's date and time window against the computer's local clock and skips disabled entries. Reorder campaigns with the arrow controls or drag handles. A one-time campaign turns itself off after successful playback. Previews do not consume a one-time play.

### Audio and storage

- **Speech** uses Turkish or English voices exposed by the browser. The reading styles change speed and pitch. Voice quality and offline availability depend on your device and speech provider. Some voices process text remotely.
- **Recordings** can be MP3, WAV or M4A files up to 25 MB each, subject to browser codec support.
- **Music ducking** requires a browser that supports tab audio sharing and `suppressLocalAudioPlayback`. Web Audio controls the selected tab's audio. An 80% reduction gives a gain of 0.2 during announcements. The system volume stays under your control.
- **Storage** uses IndexedDB in the current browser profile and site origin. Clearing site data removes saved campaigns and audio. Reloading the page ends the broadcast and disconnects the music tab.

Tab capture is experimental. Use localhost or HTTPS. If the picker does not offer tab audio, you can still preview and schedule announcements independently. Sleeping the device or suspending the tab can delay playback.

## Türkçe kullanım

Anons, mağazada başka bir tarayıcı sekmesinden çalan müziğin sesini kampanya boyunca kısar. Anons bittiğinde müzik kaldığı yerden önceki ses düzeyinde devam eder.

1. Masaüstü Chrome'da [Anons'u açın](https://ahmetozkanio.github.io/anons/?lang=tr). Aynı tarayıcıda başka bir sekmede müziği başlatın.
2. **Müzik sekmesini bağla** düğmesine basın. Müzik sekmesini seçip sekme sesini paylaşın. **Ön dinle** ile ses dengesini kontrol edin.
3. **Yeni kampanya** ile metin girin veya **Metin oluştur** ile şablon kullanın. **Ses dili** alanından Türkçe veya İngilizce seçin. Kendi kaydınızı kullanmak için **Ses dosyası** seçeneğine geçin.
4. Saatleri ve gerekirse tarih aralığını belirleyip **Kaydet** düğmesine basın. Yayına geçmeden önce üç örnek kampanyayı düzenleyin veya kapatın.
5. **Yayın ayarları** bölümünde anons aralığını, müziğin ne kadar kısılacağını ve anons sesini ayarlayın. **Yayını başlat** ile ilk uygun kampanya hemen çalar.

Üstteki **TR / EN** düğmeleri arayüz dilini, güneş ve ay simgesi temayı değiştirir. İlk açılışta tarayıcı dili ve sistem teması kullanılır. Seçimleriniz bu tarayıcıda saklanır. Panel Türkçeyken İngilizce bir anons hazırlayabilirsiniz.

### Yayın sırası ve ses

- **Sırayla tekrarla** açıkken üç uygun kampanya 15 dakika arayla 10.00, 10.15 ve 10.30'da çalar. 10.45'te sıra ilk kampanyaya döner. Sırayı oklarla veya sürükleyerek değiştirin. **Yalnızca bir kez çal** seçeneği başarılı yayından sonra kampanyayı kapatır. Ön dinleme bu hakkı kullanmaz.
- **Müzik seviyesi** seçilen sekmeden gelen sese göre ayarlanır. Örneğin %80 kısma, gelen ses sinyalini beşte birine indirir. Bilgisayarın ses ayarı değişmez. Sekme sesi paylaşımı desteklenmiyorsa anonsları tek başına yayınlayabilirsiniz.
- **Seslendirme** tarayıcının sunduğu sesleri kullanır. Bazı sesler metni çevrimiçi işler. Tarayıcınızın desteklediği MP3, WAV veya M4A kayıtlarını kullanabilirsiniz. Dosya başına sınır 25 MB.
- **Kayıtlar** tarayıcının IndexedDB alanında tutulur. Yerel sürüm ve GitHub Pages ayrı depolama alanları kullanır. Site verilerini silmek kayıtları da siler. Sayfayı yenilemek yayını ve müzik bağlantısını sonlandırır. İki sekmeyi açık, bilgisayarı uyanık tutun.

## Run locally / Yerel çalıştırma

Run this command in the project directory with Python 3, then open [localhost](http://127.0.0.1:8000/). Sekme sesi paylaşımı için uygulamayı localhost veya HTTPS üzerinden açın.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Contributing

Edit [index.html](index.html) directly. For playback changes, test a spoken message and an uploaded recording, cancel a preview mid-message and verify that the music returns. Reload the page to check saved campaigns. Include the browser, operating system and steps to reproduce any audio issue in your report.

## License

[MIT](LICENSE) © 2026 ahmetozkanio.
