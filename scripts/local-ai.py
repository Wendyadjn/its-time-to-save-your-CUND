"""One offline inference per process. Input comes only from stdin."""
import json
import os
from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1] / ".launcher"
os.environ["HF_HUB_OFFLINE"] = "1"


def translate(text, direction):
    from mlx_lm import load, stream_generate

    model, tokenizer = load(str(root / "HY-MT1.5-1.8B-4bit"))
    target = "粤语" if direction == "mandarin-cantonese" else "普通话"
    if direction == "cantonese-mandarin":
        # 模型会把“下晝三點”误译为凌晨三点，先统一粤语时段词。
        for source, standard in [("下晝", "下午"), ("下昼", "下午"), ("上晝", "上午"), ("上昼", "上午"), ("朝頭早", "早上"), ("朝头早", "早上")]:
            text = text.replace(source, standard)
    messages = [{"role": "user", "content": f"将以下文本翻译为{target}，注意只需要输出翻译后的结果，不要额外解释：\n\n{text}"}]
    prompt = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    parts = []
    for token in stream_generate(model, tokenizer, prompt=prompt, max_tokens=min(6000, len(text)*3+80)):
        if token.finish_reason == "length":
            raise ValueError("incomplete translation")
        parts.append(token.text)
    return {"text": "".join(parts).strip()}


def transcribe(audio):
    import subprocess
    import numpy as np
    import mlx_whisper

    pcm = subprocess.run(["ffmpeg", "-v", "error", "-protocol_whitelist", "pipe",
                          "-i", "pipe:0", "-t", "300", "-ac", "1", "-ar", "16000",
                          "-f", "f32le", "pipe:1"], input=audio, capture_output=True, check=True).stdout
    samples = np.frombuffer(pcm, dtype=np.float32)
    if not samples.size or np.max(np.abs(samples)) < 0.001:
        return {"text": ""}
    result = mlx_whisper.transcribe(samples, path_or_hf_repo=str(root / "whisper-small-mlx"),
        language="zh", initial_prompt="佢話佢哋唔係咁諗嘅。咁我哋聽日下晝再傾啦。",
        temperature=0.0, condition_on_previous_text=False, verbose=None)
    fields = ("text", "start", "end", "avg_logprob", "no_speech_prob", "compression_ratio")
    return {"text": result["text"], "segments": [{k: s[k] for k in fields} for s in result["segments"]]}


if __name__ == "__main__":
    source = sys.stdin.buffer.read()
    data = transcribe(source) if sys.argv[1] == "audio" else translate(source.decode(), sys.argv[1])
    print(json.dumps(data, default=float, allow_nan=False))
