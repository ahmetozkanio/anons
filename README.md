# Anons

[**Open in English**](https://ahmetozkanio.github.io/anons/?lang=en) · [**Türkçe aç**](https://ahmetozkanio.github.io/anons/?lang=tr) · [Türkçe kullanım](#türkçe-kullanım) · [MIT](LICENSE)

Anons plays scheduled in-store announcements over music from another browser tab. The track keeps playing quietly under the announcement and returns to its previous level when the message ends. The app runs in your browser. Serve this directory over HTTP on localhost or over HTTPS. No account, API key or build step is required.

The three ready-to-play campaigns use F2 in Turkish and English. For custom text, install the optional 108 MB Supertonic voice pack or pick a device voice. No installation is needed to try the examples.

Üç örnek kampanyayı Türkçe veya İngilizce F2 sesiyle hemen dinleyebilirsiniz. Kendi metninizi F2 ile okutmak için isteğe bağlı 108 MB Supertonic paketini kurun. Dilerseniz bir cihaz sesi de seçebilirsiniz.

Open **Broadcast settings → How to use** for the quick guide. Türkçe adımlar için **Yayın ayarları → Nasıl kullanılır?** bölümünü açın. No extension is needed.

### AI voices

1. Select **AI voice → Voice models**. Listen to the AI-generated samples, then choose **Install pack** or **Choose ZIP**. No campaign text is sent to the model host.
2. Enter your text and choose a language, preset and pace. Click **Create audio**, then **Preview** and **Save**. Use **Save WAV** to download the recording. Changing text, language, voice or pace requires a new recording.
3. **Manage** can export or remove the pack. Import the exported ZIP in another browser. Removing the pack keeps saved WAVs. Clearing site data deletes the pack and campaigns.

### AI sesleri

1. [Anons’ta](https://ahmetozkanio.github.io/anons/?lang=tr) **AI ses → Ses modelleri** bölümünü açın. Yapay zekâ ile üretilen örnekleri dinleyin. **Paketi kur** veya **ZIP seç** ile kurulumu tamamlayın.
2. Metni, dili, sesi ve okuma hızını seçin. **Ses oluştur → Ön dinle → Kaydet** adımlarını izleyin. Oluşturulan WAV dosyası her tekrarda yeniden kullanılır. Metin, dil, ses veya hız değişirse sesi yeniden oluşturun.
3. **Yönet** üzerinden ZIP paketini dışa aktarabilir ve başka tarayıcıya taşıyabilirsiniz. Paketi kaldırmak kayıtlı anonsları silmez. Site verilerini temizlemek hem modeli hem kampanyaları siler.

### Models and third-party components



For generating custom text, only the [Supertonic 3 INT8 Quality snapshot](https://huggingface.co/askurios8/supertonic-3-int8/tree/95618f5d61cef4923c3b802a332fd603723718f7) is supported. The 108 MB package contains LICENSE, onnx/ and voice_styles/ at the ZIP root. Files are verified against [manifest.json](manifest.json) using SHA-256. Local previews can serve a preassembled, ignored `packs/supertonic-3-int8.zip`. Otherwise installation fetches the pinned files from Hugging Face. The worker loads ONNX Runtime Web in single-threaded WebAssembly mode. It requires a modern browser with WebAssembly SIMD, module workers, Web Crypto and IndexedDB. On GitHub Pages and localhost, a service worker caches the app and voice engine separately from the model. After **Voice engine ready offline** appears, the installed AI voice runs even if the local server stops. Load the site online for initial setup, a different browser or after clearing site data. Use the same origin and port. The service worker does not cache music streams or the model ZIP.

GitHub Pages ve yerel sürümde **Ses motoru çevrimdışı kullanıma hazır** yazısını gördüğünüzde kurulu paketle sunucu kapalıyken de ses üretebilirsiniz. İlk kurulumda, başka bir tarayıcıda veya site verilerini temizledikten sonra siteye bağlıyken kurulumu tamamlayın. Aynı adres ve bağlantı noktasını kullanın.

Supertonic 3 © Supertone Inc., quantized by askurios8. The model and derivatives are subject to the [OpenRAIL-M license](licenses/supertonic-model.txt), including paragraph 5 and Attachment A. Inform listeners that the audio is AI-generated. Dinleyicilere sesin yapay zekâ ile üretildiğini belirtin. The samples under samples/ are synthetic. Separate notices cover the [adapted Supertonic browser code](licenses/supertonic-code.txt), [ONNX Runtime Web 1.22.0](licenses/onnxruntime.txt) and [fflate 0.8.2](licenses/fflate.txt).

### Live microphone / Canlı mikrofon
Open **Live microphone** in the broadcast controls, then hold the microphone button to speak over the music. Release to stop, or slide right and release to lock for hands-free speech. Tap the red stop control to end a locked microphone. Microphone permission is requested on the first hold; if the permission prompt interrupts the hold, press again after granting it. Campaign countdowns freeze during microphone use; an interrupted campaign is retried from its beginning. Closing the popup, releasing an unlocked pointer/key, changing tab focus, losing the microphone or reaching 60 seconds stops microphone capture. Audio is not recorded or uploaded. Keep the microphone away from speakers to avoid feedback.

**Canlı mikrofon** penceresinde mikrofon düğmesine basılı tutarak konuşun; bırakınca mikrofon kapanır ve müzik normal seviyesine döner. Sağa kaydırıp bırakınca mikrofon kilitlenir; kırmızı düğmeye basarak kapatın. Kampanyaların geri sayımı duraklatılır. İlk kullanımda izin verin, gerekirse yeniden basın. 60 saniyelik güvenlik sınırı vardır. Yarım kalan kampanya yeniden baştan çalar. Ses kaydedilmez veya sunucuya gönderilmez.

### Reset / Sıfırlama
**Broadcast settings → Reset all data** clears campaigns, groups, stored announcements, installed voice pack and Anons preferences after confirmation; it stops playback and leaves an empty campaign list. The offline app cache and unrelated browser data are retained. **Yayın ayarları → Tüm verileri sıfırla** ile onaydan sonra tüm Anons verilerini temizleyebilirsiniz. Bu işlem geri alınamaz.

## Quick start

1. Open [Anons](https://ahmetozkanio.github.io/anons/?lang=en) in desktop Chrome. Start music in another tab in the same browser.
2. Click **Connect music tab**, choose that tab and enable **Share tab audio**. Use **Preview** to check the balance before broadcasting.
3. Create a **New campaign**. Type your message or choose **Use template**, then set the **Speech language** and voice. For a recorded announcement, select **Audio file**.
4. Leave **All day** on (the default) or turn it off to set specific hours. Set optional dates. Click **Save**. Replace or disable the three sample campaigns before going live.
5. Open **Broadcast settings** to set the interval, music reduction and announcement volume. Click **Start broadcast**. Keep both tabs open and your computer awake.

Use **TR / EN** in the header to switch the interface. Each campaign keeps its own speech language. The sun and moon button switches between light and dark themes. Anons starts with your browser language and system theme, remembers your choices and honors a shared `?lang=tr` or `?lang=en` link.

### Example rotation

Click **Link** between adjacent campaigns to play them as a group. An immediate link starts the next eligible campaign as soon as the previous one ends. A custom link sets the start-to-start interval in minutes and seconds; announcements never overlap. Unlinked transitions and the end of a cycle use the global interval. Linked cards appear in a vertical group. Use the group header arrows or its drag handle to move the entire group. Use the up/down card arrows or individual drag handles to rearrange members. Drag an individual card onto another group to join it or onto an independent card to move it out. Existing custom gaps stay in their positions when reordering within a group. Each campaign retains its own color. Groups also receive a persistent distinct accent color. Rename a group with its pencil icon. Click the group title to expand or collapse it; collapsing does not change playback. Use **Remove from group** on a campaign to move it immediately below its group, without deleting it. The remaining members stay linked; groups of two become independent campaigns when one is removed. Unlink to split a group. Campaign eligibility and one-time playback continue to apply.

With a 15-minute interval, three eligible campaigns and repeat enabled, starting the broadcast at 10:00 gives this rotation.

| Time | Announcement |
| --- | --- |
| 10:00 | Weekend coffee offer |
| 10:15 | Half price on the second item |
| 10:30 | Fresh bread |
| 10:45 | Weekend coffee offer |

Anons plays the first eligible campaign immediately. It checks each campaign's date and time window against the computer's local clock and skips disabled entries. Reorder campaigns with the arrow controls or drag handles. A one-time campaign turns itself off after successful playback. Previews do not consume a one-time play.

### Audio and storage

- **Speech** plays the three unedited examples from bundled AI recordings in the selected language, even without the voice pack. The examples follow the interface language. Your own text is never translated automatically. F2 is the default female voice in Text and AI voice. Editing the text and pressing Preview in Text mode generates new speech with the installed pack. Without the pack, install it or select a device voice explicitly. The reading styles change speed and pitch. Voice quality and offline availability depend on your device and speech provider. Some voices process text remotely.
- **Recordings** can be MP3, WAV or M4A files up to 25 MB each, subject to browser codec support.
- **Music ducking** requires a browser that supports tab audio sharing and `suppressLocalAudioPlayback`. Captured audio plays directly through the browser's media player, with echo cancellation, noise suppression and automatic gain control requested off and 48 kHz stereo requested when supported. Web Audio measures levels separately. Browser and device capture can still affect the original sound. An 80% reduction gives a gain of 0.2 during announcements. The system volume stays under your control.
- **Automatic volume balancing** is on by default. Connect a music tab, play music for a few seconds and choose a maximum in **Broadcast settings**. Anons samples the incoming signal before ducking. A rolling 10-second RMS estimate excludes silence and caps short bursts. The target is 3 dB above the original music, subject to the volume slider and peak limits. Gain stays fixed during each announcement. Silence holds the last reading or uses a quiet starting level. AI clips and decodable recordings up to 120 seconds are measured. Device speech and longer or unmeasurable clips use an estimate. With no tab connected or with balancing off the slider sets a fixed volume. Check the mix with **Preview**. The meter cannot measure loudness in the room.
- **Storage** uses IndexedDB in the current browser profile and site origin. Clearing site data removes saved campaigns and audio. Reloading the page ends the broadcast and disconnects the music tab.

Tab capture is experimental. Use localhost or HTTPS. If the picker does not offer tab audio, you can still preview and schedule announcements independently. Sleeping the device or suspending the tab can delay playback.

## Türkçe kullanım

Anons, mağazada başka bir tarayıcı sekmesinden çalan müziğin sesini kampanya boyunca kısar. Anons bittiğinde müzik kaldığı yerden önceki ses düzeyinde devam eder.

1. Masaüstü Chrome'da [Anons'u açın](https://ahmetozkanio.github.io/anons/?lang=tr). Aynı tarayıcıda başka bir sekmede müziği başlatın.
2. **Müzik sekmesini bağla** düğmesine basın. Açılan tarayıcı seçicisinde müzik sekmesini ve sekme sesini seçin. **Ön dinle** ile ses dengesini kontrol edin.
3. **Yeni kampanya** ile metin girin veya **Metin oluştur** ile şablon kullanın. **Ses dili** alanından Türkçe veya İngilizce seçin. Kendi kaydınızı kullanmak için **Ses dosyası** seçeneğine geçin.
4. Varsayılan **Tüm gün** seçeneğini açık bırakın veya kapatarak özel saatleri belirleyin. Gerekirse tarih aralığını seçip **Kaydet** düğmesine basın. Yayına geçmeden önce üç örnek kampanyayı düzenleyin veya kapatın.
5. **Yayın ayarları** bölümünde anons aralığını, müziğin ne kadar kısılacağını ve anons sesini ayarlayın. **Yayını başlat** ile ilk uygun kampanya hemen çalar.

Üstteki **TR / EN** düğmeleri arayüz dilini, güneş ve ay simgesi temayı değiştirir. İlk açılışta tarayıcı dili ve sistem teması kullanılır. Seçimleriniz bu tarayıcıda saklanır. Panel Türkçeyken İngilizce bir anons hazırlayabilirsiniz.

### Yayın sırası ve ses

- **Gruplama:** Kampanyaların arasındaki **Bağla** ile bir grup oluşturun. Hemen ardından veya özel dakika/saniye aralığı seçin. Özel aralık anons başlangıçları arasındadır. Önceki anons bitmediyse bir sonraki bekler. Bağlı kartlar alt alta gösterilir. Grup başlığındaki yukarı/aşağı oklar veya sürükleme tutamacı tüm grubu taşır. Kartlardaki yukarı/aşağı oklar veya ayrı tutamaçlar grup içindeki sırayı değiştirir. Bir kartı başka bir grubun üzerine sürükleyerek o gruba alın veya bağımsız bir kartın üzerine sürükleyerek gruptan çıkarın. Grup içi sıralamada süreler aynı konumlarında kalır. Her kampanya kendi rengini korur. Kalem simgesinden grup adı verin; başlığa tıklayarak açıp daraltın. Daraltma yayını etkilemez. Karttaki **Gruptan çıkar** ile kampanyayı silmeden grubun hemen altına taşıyın. Kalan üyeler bağlı kalır, iki üyeli grup ise bağımsız kampanyalara dönüşür. **Bağı kaldır** grubu ayırır. Grup dışındaki geçişler genel süreyi kullanır.
- **Sırayla tekrarla** açıkken üç uygun kampanya 15 dakika arayla 10.00, 10.15 ve 10.30'da çalar. 10.45'te sıra ilk kampanyaya döner. Sırayı oklarla veya sürükleyerek değiştirin. **Yalnızca bir kez çal** seçeneği başarılı yayından sonra kampanyayı kapatır. Ön dinleme bu hakkı kullanmaz.
- **Müzik seviyesi** seçilen sekmeden gelen sese göre ayarlanır. Örneğin %80 kısma, gelen ses sinyalini beşte birine indirir. Bilgisayarın ses ayarı değişmez. Yakalanan ses tarayıcının medya oynatıcısından doğrudan çalınır. 48 kHz stereo ses istenir, konuşmaya yönelik filtreler kapalı istenir. Sekme yakalama ve ses cihazı yine de kaliteyi etkileyebilir. Sekme sesi paylaşımı desteklenmiyorsa anonsları tek başına yayınlayabilirsiniz.
- **Otomatik ses dengeleme** varsayılan olarak açıktır. Müziği birkaç saniye çalın. **Yayın ayarları** bölümünde anons için üst sınırı seçin. Anons, müzik kısılmadan önceki son 10 saniyenin sinyalini ölçer. Sessiz bölümleri dışarıda tutar ve kısa süreli yükselmelerin etkisini azaltır. Hedef, sınırlar elverdiği ölçüde müziğin 3 dB üzeridir. Konuşma sırasında seviye değişmez. Sessizlikte son ölçüm korunur. İlk ölçüm yoksa düşük bir değer kullanılır. AI sesleri ve iki dakikaya kadar çözülebilen kayıtlar ölçülür. Diğer kayıtlarda ve cihaz seslerinde tahmin yapılır. Sekme bağlı değilse veya dengeleme kapalıysa sürgü sabit seviyeyi belirler. Mağazadaki gerçek ses şiddeti ölçülemediği için **Ön dinle** ile kontrol edin.
- **Metin** modunda üç örneğin Türkçe ve İngilizce hazır AI kayıtları vardır. Örnekler arayüz diline uyar ve model indirmeden oynatılır. Kendi metniniz otomatik çevrilmez. Metin ve AI ses için varsayılan kadın sesi F2’dir. Metin modunda değişiklikten sonra Ön dinle’ye basınca kurulu paketle yeni ses üretilir. Paket yoksa kurun veya listeden bir cihaz sesi seçin. Bazı sesler metni çevrimiçi işler. Tarayıcınızın desteklediği MP3, WAV veya M4A kayıtlarını kullanabilirsiniz. Dosya başına sınır 25 MB.
- **Kayıtlar** tarayıcının IndexedDB alanında tutulur. Yerel sürüm ve GitHub Pages ayrı depolama alanları kullanır. Site verilerini silmek kayıtları da siler. Sayfayı yenilemek yayını ve müzik bağlantısını sonlandırır. İki sekmeyi açık, bilgisayarı uyanık tutun.

## Run locally / Yerel çalıştırma

Run this command in the project directory with Python 3, then open [localhost](http://127.0.0.1:8137/?lang=tr). Sekme sesi paylaşımı için uygulamayı localhost veya HTTPS üzerinden açın.

```sh
python3 -m http.server 8137 --bind 127.0.0.1
```

## Contributing

No build step is needed. Run `node --test tests/*.cjs` and open [tests/audio.html](tests/audio.html) on your local server for silent audio checks. For playback changes, test a spoken message and an uploaded recording, cancel a preview mid-message and verify that the music returns. Reload the page to check saved campaigns. Include the browser, operating system and steps to reproduce any audio issue in your report.

## License

[MIT](LICENSE) © 2026 ahmetozkanio.

### Tab capture quality diagnostics

For a controlled local comparison, open [tests/capture-quality.html](tests/capture-quality.html). Compare normal source playback, passive capture without replay, and full-volume relay using a native media element or flat Web Audio gain. The page reports actual track settings when available. Disconnect Anons before starting the comparison, to avoid competing capture sessions. On browsers supporting Web Locks, updated Anons and diagnostic pages on the same origin allow only one active tab-audio capture at a time. Close or reload older pages first. Sample rate and channel count are browser-reported, not guaranteed by the requested constraints. For a reproducible check, play the low-level [stereo reference signal](tests/reference-audio.html) in a separate tab and use the diagnostic’s frequency measurement to inspect the captured PCM before playback. This diagnostic page does not record any audio and does not request a microphone. The measurement does not check output-device processing.
