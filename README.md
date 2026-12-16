# Anons

Schedule Turkish in-store announcements over music playing in another browser tab. Anons lowers the music during each message, then brings it back up while the track keeps playing.

[**Türkçe kullanım**](#türkçe-kullanım) · [MIT license](LICENSE) · [Open the source](index.html)

## Quick start

Anons is a single HTML file with a Turkish interface. It has no build step, package dependencies, API keys or account setup. Run these commands from the project directory with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

1. Open [Anons on localhost](http://127.0.0.1:8000/) in desktop Chrome. Play music in a second tab in the same browser.
2. Click **Müzik sekmesini bağla**, select the music tab in the browser picker and enable **Share tab audio**. The browser asks for permission again on each new connection.
3. Pick a sample campaign and click **Ön dinle**. Check that the track continues quietly under the voice and returns to its previous level.
4. Edit or disable the three sample campaigns before using the queue in a store. Save each change with **Kaydet**.
5. Set the interval and levels in **Yayın ayarları**, then click **Yayını başlat**. Keep both tabs open and the computer awake.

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

- **Speech** uses Turkish voices exposed by the browser. The reading styles change speed and pitch. Voice quality and offline availability depend on your device and speech provider. Some voices process text remotely.
- **Recordings** can be MP3, WAV or M4A files up to 25 MB each, subject to browser codec support.
- **Music ducking** requires a browser that supports tab audio sharing and `suppressLocalAudioPlayback`. Web Audio controls the selected tab's audio. An 80% reduction gives a gain of 0.2 during announcements. The system volume stays under your control.
- **Storage** uses IndexedDB in the current browser profile and site origin. Clearing site data removes saved campaigns and audio. Reloading the page ends the broadcast and disconnects the music tab.

Tab capture is experimental. Use localhost or HTTPS. If the picker does not offer tab audio, you can still preview and schedule announcements independently. Sleeping the device or suspending the tab can delay playback.

## Türkçe kullanım

Anons, ayrı bir sekmede çalan müziği kampanya sırasında kısar. Anons bittiğinde müzik eski seviyesine döner.

1. Proje klasöründe yukarıdaki Python komutunu çalıştırın. Masaüstü Chrome'da [uygulamayı açın](http://127.0.0.1:8000/).
2. Müziği başka bir sekmede başlatın. **Müzik sekmesini bağla** düğmesine basın. Müzik sekmesini seçip sekme sesini paylaşın.
3. **Yeni kampanya** ile metin yazın, **Metin oluştur** ile bir şablon kullanın veya **Ses dosyası** ile kendi kaydınızı seçin. Türkçe sesler cihazınızda yüklü olanlara ve tarayıcınıza göre değişir.
4. Saatleri ve gerekirse tarih aralığını seçin. **Ön dinle** ile kontrol edip **Kaydet** düğmesine basın. Mağazada yayına geçmeden önce örnek kampanyaları düzenleyin veya kapatın.
5. **Yayın ayarları** bölümünde anons aralığını, müziğin ne kadar kısılacağını ve anons sesini ayarlayın. **Yayını başlat** ile sıradaki uygun kampanya hemen çalar.

Kampanyalar ve ses dosyaları kullandığınız tarayıcıda saklanır. Site verilerini silerseniz kayıtlar da silinir. Yayın için iki sekmeyi de açık tutun. Sayfayı yenilerseniz müzik sekmesini yeniden bağlayın.

## Contributing

Edit [index.html](index.html) directly. For playback changes, test a spoken message and an uploaded recording, cancel a preview mid-message and verify that the music returns. Reload the page to check saved campaigns. Include the browser, operating system and steps to reproduce any audio issue in your report.

## License

[MIT](LICENSE) © 2026 Ahmet Özkan.
