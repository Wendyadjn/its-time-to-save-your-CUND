# 本机翻译与转写

适用于 Apple 芯片 Mac，在项目目录运行。需要 uv 和 FFmpeg，首次联网下载约 1.5 GB 模型及 Python 依赖。模型留在本机，不随 Git 同步。

```sh
uv venv --python 3.12 .launcher/ai
uv pip install --python .launcher/ai/bin/python mlx-lm==0.32.2 mlx-whisper==0.4.3
.launcher/ai/bin/hf download mlx-community/HY-MT1.5-1.8B-4bit --revision f6911967a04cfbeb2246a164fe1af5da2cc093ad --local-dir .launcher/HY-MT1.5-1.8B-4bit
.launcher/ai/bin/hf download mlx-community/whisper-small-mlx --revision 45f3915923c7a79a5a5b5a7d909d39aeb0e5630e --local-dir .launcher/whisper-small-mlx
```

在 `.env.local` 设置 `LOCAL_AI_ONLY=1`，重启应用。仅在自己的电脑运行，使用 `npm run dev -- --hostname 127.0.0.1` 或本地启动器。

- 双向翻译使用混元翻译，转写使用 Whisper Small。即使本机处理失败，也不会把内容改发 Groq 或硅基流动。模型可能误识别粤语口语，需对照原音校对。
- 每次请求加载模型，长录音首次处理可能较慢。处理时不要删除 `.launcher`。出现模型错误请检查 FFmpeg 和上面的两个模型目录。
- 「保存到本机」使用浏览器 IndexedDB，可选保留原音。记录按网址和浏览器隔离，同一个浏览器配置中的用户共享，清除网站数据会删除记录。不会自动同步或导入云端。
- 朗读仍使用 Ondoku。云端登录和手动保存仍使用 Supabase。若原项目暂停，请在 Supabase 控制台恢复原项目，刷新后重新查看云端历史。
