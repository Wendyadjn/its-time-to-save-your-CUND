import { execFile } from "node:child_process";
import { reviewTranscription } from "./transcription";
import type { Direction } from "./translation";

let running = false;

export async function localAI(input: string | File, direction: Direction | "audio", signal: AbortSignal) {
  const reply = (data: object, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  if (running) return reply({ error: "本机模型正在处理上一条请求，请稍后重试。" }, 429);
  running = true;
  try {
    const bytes = typeof input === "string" ? input : Buffer.from(await input.arrayBuffer());
    const output = await new Promise<string>((resolve, reject) => {
      const child = execFile(".launcher/ai/bin/python", ["scripts/local-ai.py", direction], {
        signal, timeout: 180000, env: { NODE_ENV: process.env.NODE_ENV, HOME: process.env.HOME, PATH: "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin", PYTHONNOUSERSITE: "1" },
      }, (err, stdout) => err ? reject(err) : resolve(stdout));
      child.stdin!.on("error", reject).end(bytes);
    });
    const data = JSON.parse(output);
    const text = data.text.trim();
    if (!text) return reply({ error: direction === "audio" ? "未识别到语音，请检查录音音量。" : "本机没有生成译文。" }, 422);
    if (direction === "audio") return reply({ text, segments: reviewTranscription(data) });
    return reply({ translation: text, provider: "本机", model: "HY-MT1.5-1.8B" });
  } catch {
    return reply({ error: signal.aborted ? "已取消本机处理。" : "本机处理失败或超时，请检查模型和 FFmpeg 安装，或缩短内容重试。" }, 503);
  } finally {
    running = false;
  }
}
