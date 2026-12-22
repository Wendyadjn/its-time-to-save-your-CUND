import { localAI } from "../../../lib/local-ai";
import { serviceUsage, trackServiceCall } from "../../../lib/service-usage";
import { getAiService } from "../../../lib/ai-service";
import { reviewTranscription } from "../../../lib/transcription";
import { hasAudioSignature, MAX_AUDIO_BYTES, validateAudio } from "../../../lib/audio";

import { validateAudioDuration } from "../../../lib/audio-duration";

export const runtime = "nodejs";
// shortcut: 单进程限流只适合本地试用，公开部署前需统一登录与持久化限流。
let recentRequests: number[] = [];
const failure = (error: string, status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== (request.headers.get("host") ?? new URL(request.url).host)) return failure("不允许跨站调用。", 403);
    } catch { return failure("请求来源无效。", 403); }
  }
  if (!request.headers.get("content-type")?.startsWith("multipart/form-data;")) return failure("请使用音频文件上传请求。", 415);
  let file: File;
  let provider: string | undefined;
  try {
    const reader = request.body?.getReader();
    if (!reader) return failure("请上传音频。", 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_AUDIO_BYTES + 64_000) { await reader.cancel(); return failure("上传内容超过 10 MB 限制。", 413); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    const form = await new Response(bytes, { headers: { "Content-Type": request.headers.get("content-type")! } }).formData();
    const selected = form.get("provider");
    if (selected !== null && (typeof selected !== "string" || !["groq", "siliconflow", "local"].includes(selected) || form.getAll("provider").length !== 1)) return failure("转写服务选择无效。", 400);
    provider = selected ?? undefined;
    const audio = form.get("file");
    if (!(audio instanceof File) || form.getAll("file").length !== 1) return failure("请上传一个音频文件。", 400);
    file = audio;
    const error = validateAudio(file);
    if (error) return failure(error, file.size > MAX_AUDIO_BYTES ? 413 : 400);
    if (!hasAudioSignature(new Uint8Array(await file.slice(0, 16).arrayBuffer()), file.name)) return failure("音频格式与文件扩展名不匹配，请上传有效音频。", 400);
  } catch { return failure("无法读取上传文件，请重新选择音频。", 400); }
  const durationError = await validateAudioDuration(file);
  if (durationError) return failure(durationError, 422);
  if (process.env.LOCAL_AI_ONLY === "1") return localAI(file, "audio", request.signal);
  const service = getAiService(provider);
  if (!service) return failure("AI_PROVIDER 只能设置为 groq 或 siliconflow，请检查服务端配置。", 503);
  const key = service.key;
  if (!key) return failure(`请先在 .env.local 配置 ${service.keyName} 并重启服务。`, 503);
  const now = Date.now();
  recentRequests = recentRequests.filter(time => now - time < 60_000);
  if (recentRequests.length >= 6) return failure("语音请求过于频繁，请一分钟后重试。", 429);
  recentRequests.push(now);
  const form = new FormData();
  form.set("file", file);
  form.set("model", service.speechModel);
  if (service.id === "groq") {
    form.set("response_format", "verbose_json");
    form.append("timestamp_granularities[]", "segment");
    form.set("temperature", "0");
  }
  return trackServiceCall("transcribe", service.id, 0, async () => {
  try {
    const response = await fetch(`${service.baseUrl}/audio/transcriptions`, {
      method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form,
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(60_000)]), cache: "no-store",
    });
    if (service.id === "groq") await serviceUsage().recordGroqQuota(service.key!, service.speechModel, response.headers).catch(() => {});
    if (!response.ok) {
      if (service.id === "siliconflow" && response.status === 402) return failure("硅基流动因余额不足拒绝请求。可使用本机模式，无需充值。", 402);
      if (service.id === "siliconflow") return failure(response.status === 429 ? "硅基流动语音额度或速率达到上限，请稍后重试。" : response.status === 401 || response.status === 403 ? "硅基流动拒绝语音请求，请检查 SILICONFLOW_API_KEY、网络及模型访问权限。" : "硅基流动无法完成转写，请检查音频格式后重试。", response.status === 429 ? 429 : 502);
      if (response.status === 429) return failure("Groq 语音免费额度或速率达到上限，请稍后重试。", 429);
      if (response.status === 401) return failure("Groq 密钥验证失败。请检查 .env.local 中的 GROQ_API_KEY；若已更新，请停止并重新启动开发服务。", 502);
      if (response.status === 403) {
        const detail = await response.json().catch(() => null);
        if (detail?.error?.message === "Access denied. Please check your network settings.") return failure("Groq 拒绝了当前网络的连接。请切换网络或检查 VPN／代理，随后重启开发服务再试；当前无法验证密钥或模型权限。", 502);
        return failure("语音请求被拒绝。请检查开发服务的网络访问，以及 Groq 项目的 whisper-large-v3 模型权限；这不一定是密钥无效。", 502);
      }
      if ([400, 413, 422].includes(response.status)) return failure("语音服务无法解析此音频，请换用有效的较短 MP3 或 WAV。", 422);
      return failure("语音服务暂不可用，请稍后重试。", 502);
    }
    const data = await response.json();
    if (typeof data?.text !== "string" || !data.text.trim()) return failure("未识别到语音，请检查音量或换一段清晰录音。", 422);
    if (Array.from(data.text).length > 20_000) return failure("转写结果过长，请分段上传音频。", 422);
    const segments = service.id === "groq" ? reviewTranscription(data) : [{ text: data.text.trim(), start: null, end: null, issue: "备用转写未提供分句时间或置信度，请先试听原音并校对全文" }];
    return Response.json({ text: data.text.trim(), segments }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name)) return failure("语音转写超时或已取消，请缩短音频后重试。", 504);
    return failure("语音转写失败，请检查服务端网络后重试。", 502);
  }
  });
}
