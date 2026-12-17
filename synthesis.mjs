import * as ort from "./vendor/ort.wasm.min.mjs";
import { TextToSpeech, UnicodeProcessor, Style, writeWavFile } from "./supertonic.mjs";

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL("./vendor/", import.meta.url).href;
ort.env.logLevel = "error";

export async function createSynth(files, progress = () => {}) {
  const json = (name) => JSON.parse(new TextDecoder().decode(files[name]));
  const sessions = [];
  for (const name of ["duration_predictor", "text_encoder", "vector_estimator", "vocoder"]) {
    progress(sessions.length + 1, 4);
    sessions.push(
      await ort.InferenceSession.create(files["onnx/" + name + ".onnx"], {
        executionProviders: ["wasm"],
        graphOptimizationLevel: "all",
      }),
    );
  }
  const tts = new TextToSpeech(
    json("onnx/tts.json"),
    new UnicodeProcessor(json("onnx/unicode_indexer.json")),
    ...sessions,
  );
  const tensor = ({ data, dims }) => new ort.Tensor("float32", new Float32Array(data.flat(Infinity)), dims);
  const voices = {};
  for (const path of Object.keys(files).filter((path) => path.startsWith("voice_styles/"))) {
    const style = json(path);
    voices[path.split("/")[1].split(".")[0]] = new Style(tensor(style.style_ttl), tensor(style.style_dp));
  }
  return async ({ text, lang, voice, style }, onStep) => {
    const speed = { normal: 1, warm: 0.94, bright: 1.065 }[style] ?? 1;
    const result = await tts.call(text, lang, voices[voice], 6, speed, 0.24, onStep);
    const samples = result.wav.slice(0, Math.round(result.duration[0] * tts.sampleRate));
    let peak = 0;
    for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
    if (!(peak > 0.0001 && Number.isFinite(peak))) throw Error("No audio produced");
    const gain = Math.min(2, 0.91 / peak);
    return writeWavFile(
      samples.map((s) => s * gain),
      tts.sampleRate,
    );
  };
}
