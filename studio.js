// Supertonic runs in a dedicated worker only when AI voices are requested.
const studioLabels = {
  ai: ["AI ses", "AI voice"],
  models: ["Ses modelleri", "Voice models"],
  manage: ["Yönet", "Manage"],
  modelIntro: [
    "Türkçe ve İngilizce için 10 ses. Metin bu cihazda işlenir.",
    "10 voices for Turkish and English. Text is processed on this device.",
  ],
  tryVoice: ["Yapay zekâ ile oluşturulan örnekleri dinleyin.", "Listen to AI voice samples."],
  install: ["Paketi kur", "Install pack"],
  installed: ["Bu tarayıcıda kurulu", "Installed in this browser"],
  notInstalled: ["Kurulum gerekli", "Installation required"],
  importPack: ["ZIP seç", "Choose ZIP"],
  exportPack: ["ZIP indir", "Export ZIP"],
  removePack: ["Paketi kaldır", "Remove pack"],
  removeQuestion: ["Ses paketini kaldır?", "Remove voice pack?"],
  removeInfo: [
    "Kaydettiğiniz anonslar çalmaya devam eder. Yeni ses üretmek için paketi yeniden kurmanız gerekir.",
    "Saved announcements will still play. Reinstall the pack to generate new audio.",
  ],
  localOnly: [
    "Paketi bu tarayıcıya kurun veya daha önce indirdiğiniz Anons ZIP paketini buraya sürükleyin.",
    "Install the pack in this browser or drop a previously exported Anons ZIP file here.",
  ],
  storedNote: [
    "ZIP dosyasını başka bir tarayıcıya aktarabilirsiniz. Site verilerini temizlemek paketi ve kayıtları siler.",
    "Use the ZIP file to transfer the pack. Clearing site data removes both the pack and the recordings.",
  ],
  terms: [
    "Model için lisansın 5. maddesi ve Ek A geçerlidir. Dinleyicilere sesin yapay zekâyla üretildiğini belirtin.",
    "Section 5 and Attachment A apply to the model. Tell listeners the audio is AI-generated.",
  ],
  sourceLink: ["Model kaynağı", "Model source"],
  close: ["Kapat", "Close"],
  downloading: ["Paket yükleniyor", "Loading pack"],
  verifying: ["Dosyalar doğrulanıyor", "Verifying files"],
  loading: ["Ses modeli açılıyor", "Loading voice model"],
  generating: ["Ses üretiliyor", "Creating audio"],
  generateVoice: ["Ses oluştur", "Create audio"],
  regenerate: ["Yeniden oluştur", "Regenerate"],
  noPack: ["Önce ses paketini kurun.", "Install the voice pack first."],
  missingWav: ["Önce sesi oluşturun.", "Create the audio first."],
  createHelp: ["Ön dinleme ve kayıt için ses oluşturun.", "Generate audio to preview and save."],
  readyWav: ["AI kaydı hazır", "AI audio ready"],
  downloadWav: ["WAV indir", "Save WAV"],
  invalidPack: [
    "Geçersiz paket. Anons’tan dışa aktarılan Supertonic 3 INT8 ZIP dosyasını seçin.",
    "Invalid pack. Choose a Supertonic 3 INT8 ZIP exported from Anons.",
  ],
  modelError: [
    "Ses üretilemedi. Daha kısa bir metinle tekrar deneyin veya başka bir ses seçin.",
    "Audio generation failed. Try shorter text or a different voice.",
  ],
  engineError: [
    "Ses motoru yüklenemedi. Bağlantıyı kontrol edip tekrar deneyin. Kayıtlı anonslarınızı dinleyebilirsiniz.",
    "Could not load the voice engine. Check the connection and retry. Saved audio is still available.",
  ],
  serverMissing: [
    "Yerel sunucuya ulaşılamıyor. Anons sunucusunu yeniden başlatıp tekrar deneyin. Ses paketini silmeniz gerekmez.",
    "Local server unavailable. Restart the Anons server and retry. Keep your installed voice pack.",
  ],
  offlineReady: [
    "Ses motoru çevrimdışı kullanıma hazır",
    "Voice engine ready offline",
  ],
  offlineMissing: [
    "Çevrimdışı hazırlık tamamlanamadı. Bağlantınızı kontrol edin.",
    "Offline setup did not finish. Check your connection.",
  ],
  downloadError: [
    "Paket kurulamadı. Bağlantıyı kontrol edin veya ZIP seçin.",
    "Installation failed. Check your connection or choose a ZIP.",
  ],
  exporting: ["ZIP hazırlanıyor", "Preparing ZIP"],
  modelCancel: ["İptal et", "Cancel"],
  aiPace: ["Okuma hızı", "Pace"],
  female: ["Kadın", "Female"],
  male: ["Erkek", "Male"],
  speed1: ["Normal", "Normal"],
  speed2: ["Yavaş", "Slow"],
  speed3: ["Hızlı", "Fast"],
  aiNotice: [
    "Yapay zekâ sesi · Yayın sırasında dinleyicileri bilgilendirin.",
    "AI voice · Inform listeners when broadcasting.",
  ],
  samplesBusy: ["Örnek dinlemek için yayını durdurun.", "Stop broadcasting to listen to samples."],
};
for (const [key, [tr, en]] of Object.entries(studioLabels)) messages[key] = { tr, en };
let offlineStatus = "";
let packReady = false,
  engine,
  workType = "",
  workMessage = "",
  modelMessage = "",
  generation = null,
  modelChecked = false;
const voiceChoices = [defaultVoice, "F1", "F3", "F4", "F5", "M1", "M2", "M3", "M4", "M5"];
const sample = new Audio();
let sampleButton = null;
function stopSample() {
  sample.pause();
  if (sampleButton) {
    sampleButton.classList.remove("playing");
    sampleButton.setAttribute("aria-pressed", "false");
  }
  sampleButton = null;
}
sample.onended = stopSample;
for (const button of document.querySelectorAll("[data-sample]")) {
  button.onclick = () => {
    const wasPlaying = button === sampleButton;
    stopSample();
    if (wasPlaying) return;
    if (running || busy) {
      modelMessage = "samplesBusy";
      return updateStudio();
    }
    sampleButton = button;
    button.classList.add("playing");
    button.setAttribute("aria-pressed", "true");
    sample.volume = voiceVolume();
    sample.src = "samples/" + button.dataset.sample + ".wav";
    sample.play().catch(() => {
      if (sampleButton === button) {
        stopSample();
        modelMessage = "fileError";
        updateStudio();
      }
    });
  };
}
$("models").onclose = stopSample;
function saveBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function audioKey(item) {
  return JSON.stringify([item.copy, item.speech, item.aiVoice, item.style]);
}
function setGenerated(item) {
  generation = item.mode === "ai" && item.blob ? { key: audioKey(item), blob: item.blob } : null;
}
function studioDraft() {
  const item = draft();
  return item.mode === "ai" ? item : null;
}
function updateStudio() {
  const ai = mode === "ai";
  $("studio").hidden = !ai;
  $("aiVoiceLabel").hidden = !ai;
  $("systemVoiceLabel").hidden = ai;
  const clip = mode === "text" && preparedClip({
    mode, copy: $("copy").value, speech: $("speech").value, style: $("style").value,
  });
  const automatic = $("voice").options[0];
  if (automatic) automatic.textContent = t("default") + (clip ? " · " + t("readyExample") : "");
  const useF2 = mode === "text" && !matchingVoice(synth?.getVoices() || [], $("speech").value, preferredVoice);
  $("voiceHint").hidden = !useF2 || !!clip || !modelChecked;
  $("voiceHint").textContent = t(packReady ? "textVoiceHelp" : "noVoice");
  $("voiceHint").classList.toggle("info", packReady);
  $("aiNotice").hidden = !(ai || useF2);
  $("styleLabel").textContent = t(ai ? "aiPace" : "style");
  [...$("style").options].forEach(
    (opt, i) =>
      (opt.textContent = t((ai ? ["speed1", "speed2", "speed3"] : ["normal", "warm", "bright"])[i])),
  );
  for (const opt of $("aiVoice").options)
    opt.textContent = opt.value + " · " + t(opt.value[0] === "M" ? "male" : "female");
  const creating = workType === "create";
  const hasWav = ai && !!studioDraft().blob;
  $("modelState").textContent = t(packReady ? "installed" : "notInstalled") +
    (packReady && offlineStatus ? " · " + t(offlineStatus) : "");
  $("modelState").classList.toggle("ready", packReady);
  $("manage").textContent = t(packReady ? "manage" : "models");
  $("modelInfo").textContent = t(packReady ? "storedNote" : "localOnly");
  $("install").hidden = $("importPack").hidden = packReady;
  $("removePack").hidden = $("exportPack").hidden = !packReady;
  for (const btn of ["install", "importPack", "removePack", "exportPack"]) $(btn).disabled = !!workType;
  $("createVoice").disabled = !!workType && !creating;
  $("createVoice").textContent = t(
    creating ? "modelCancel" : !packReady ? "install" : hasWav ? "regenerate" : "generateVoice",
  );
  $("downloadWav").hidden = !hasWav || creating;
  $("manage").disabled = creating;
  $("renderStatus").textContent = creating
    ? workMessage
    : hasWav
      ? t("readyWav") + " · " + (studioDraft().blob.size / 1000000).toFixed(2) + " MB"
      : packReady
        ? t("createHelp")
        : t("noPack");
  $("modelProgress").textContent = modelMessage ? t(modelMessage) : creating ? "" : workMessage;
  $("modelProgress").classList.toggle("error", !!modelMessage);
  $("modelBar").hidden = !workType || creating || workType === "status";
  $("cancelWork").hidden = $("modelBar").hidden;
  $("save").disabled = ai && creating;
}
function endJob() {
  workMessage = "";
  workType = "";
  $("modelBar").removeAttribute("value");
}
function cancelJob() {
  engine?.terminate();
  engine = null;
  endJob();
  updateStudio();
}
function jobError(code) {
  const create = workType === "create";
  if (code === "noPack") packReady = false;
  if (create || !$("models").open) report(t(code), true);
  modelMessage = code;
  cancelJob();
}
const localPreview = ["localhost", "127.0.0.1"].includes(location.hostname);
async function engineFailed(worker) {
  if (worker !== engine) return;
  let code = "engineError";
  if (localPreview) {
    try {
      const response = await fetch("./offline.js", { method: "HEAD", cache: "no-store" });
      if (!response.ok) code = "serverMissing";
    } catch {
      code = "serverMissing";
    }
  }
  if (worker === engine) jobError(code);
}
function runJob(action, extra = {}) {
  if (workType) return;
  workType = action;
  modelMessage = "";
  workMessage =
    action === "install"
      ? t("downloading")
      : action === "export"
        ? t("exporting")
        : action === "create"
          ? t("loading")
          : "";
  updateStudio();
  try {
    if (!engine) {
      engine = new Worker("./voices.worker.mjs", { type: "module" });
      const worker = engine;
      engine.onerror = () => engineFailed(worker);
      engine.onmessage = ({ data }) => {
        if (worker !== engine) return;
        if (data.type === "error" && data.code === "engineError") return engineFailed(worker);
        if (data.type === "progress") {
          workMessage = t(data.label) + " · " + data.value + "/" + data.max;
          $("modelBar").max = data.max;
          $("modelBar").value = data.value;
          updateStudio();
          return;
        }
        if (data.type === "error") return jobError(data.code);
        endJob();
        switch (data.type) {
          case "status":
            packReady = data.ready;
            modelChecked = true;
            break;
          case "installed":
            packReady = true;
            modelChecked = true;
            stopSample();
            $("models").close();
            break;
          case "removed":
            narrationCache.clear();
            packReady = false;
            engine.terminate();
            engine = null;
            break;
          case "exported":
            saveBlob(data.blob, "anons-supertonic-3-int8.zip");
            break;
          case "created":
            generation = { blob: data.blob, key: pendingKey };
            dirty = true;
            report("");
            break;
        }
        updateStudio();
      };
    }
    engine.postMessage({ action, ...extra });
  } catch {
    jobError("engineError");
  }
}
let pendingKey = "";
function openModels() {
  modelMessage = "";
  updateStudio();
  $("models").showModal();
  if (!modelChecked) runJob("status");
}
$("manage").onclick = openModels;
$("install").onclick = () => runJob("install");
$("importPack").onclick = () => $("packFile").click();
$("packFile").onchange = () => {
  const file = $("packFile").files[0];
  $("packFile").value = "";
  if (file) runJob("install", { file });
};
$("models").ondragover = (e) => {
  e.preventDefault();
  $("models").classList.add("dragging");
};
$("models").ondragleave = () => $("models").classList.remove("dragging");
$("models").ondrop = (e) => {
  e.preventDefault();
  $("models").classList.remove("dragging");
  if (!packReady && e.dataTransfer.files[0]) runJob("install", { file: e.dataTransfer.files[0] });
};
$("cancelWork").onclick = cancelJob;
$("exportPack").onclick = () => runJob("export");
$("removePack").onclick = () => confirmAction(t("removeQuestion"), t("removeInfo"), () => runJob("remove"));
$("createVoice").onclick = () => {
  if (workType === "create") return cancelJob();
  if (!packReady) return openModels();
  const item = studioDraft();
  if (!item.copy) {
    $("copy").focus();
    return report(t("needText"), true);
  }
  if (busy?.preview) stopAudio();
  report("");
  pendingKey = audioKey(item);
  runJob("create", {
    text: prepareSpeech(item.copy, item.speech),
    lang: item.speech,
    voice: item.aiVoice,
    style: item.style,
  });
};
$("downloadWav").onclick = () => {
  const item = studioDraft();
  if (item.blob) saveBlob(item.blob, (item.name || "Anons") + "-AI.wav");
};
for (const key of voiceChoices) $("aiVoice").add(new Option(key, key));
$("aiTab").onclick = () => {
  if (mode === "ai") return;
  dirty = true;
  fieldMode("ai");
  if (!modelChecked && !workType) runJob("status");
};
$("campaign").addEventListener("input", event => {
  if (busy?.preview && busy.id === selection && ["copy", "voice", "aiVoice", "style", "speech"].includes(event.target.id)) stopAudio();
  if (workType === "create" && audioKey(draft()) !== pendingKey) cancelJob();
  updateStudio();
});

// Cache only the app directory on localhost and GitHub Pages.
async function prepareOffline() {
  try {
    const registration = await navigator.serviceWorker.register("./offline.js", { scope: "./" });
    const installing = registration.installing;
    if (installing && !registration.active) {
      await new Promise((resolve, reject) => {
        const check = () => {
          if (installing.state === "activated") resolve();
          if (installing.state === "redundant") reject(new Error("Preview cache unavailable"));
        };
        installing.addEventListener("statechange", check);
        check();
      });
    }
    await navigator.serviceWorker.ready;
    offlineStatus = "offlineReady";
  } catch (error) {
    console.warn("Anons offline preview", error);
    offlineStatus = "offlineMissing";
  }
  updateStudio();
}
if (localPreview || location.hostname.endsWith(".github.io")) {
  navigator.serviceWorker?.addEventListener("controllerchange", () => {
    // A worker started before first installation is not controlled by the new service worker.
    if (!workType && engine) {
      engine.terminate();
      engine = null;
    }
  });
  window.addEventListener("DOMContentLoaded", prepareOffline, { once: true });
}
