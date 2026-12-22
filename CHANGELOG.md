# 更新记录

## [v2.5](https://github.com/Wendyadjn/its-time-to-save-your-CUND/tree/v2.5) · 本机 AI 与历史记录

- Apple 芯片 Mac 可选用本机混元翻译和 Whisper 转写，需[单独安装模型](docs/local-ai.md)。朗读仍使用 Ondoku。
- 支持在浏览器中保存文字及可选原音、重新打开与删除，云端登录增加连接检查。
- 更新网页名称及[口语翻译基准测试](docs/cantonese-evaluation.md)。

- 精简重复的操作说明，将服务与用量入口移至页面底部右侧，避免窄屏遮挡。

- 安全维护：Next.js 从 16.4.3 升级至 16.4.6，修复 npm 审计报告中的缓存泄露、响应混淆、Edge Cookie 暴露和 SVG 校验绕过问题。

## [v2.4](https://github.com/Wendyadjn/its-time-to-save-your-CUND/tree/v2.4) · 启动器预览

- 增加 Mac、Windows 和 Linux 入口与共享生产启动器。
- 无合适 Node 时下载固定运行时并核对哈希；依赖、构建按内容缓存。
- 本机监听、端口避让、同目录实例检查与非计费健康检查。
- 保留已有配置和用量；Windows、无 Node 引导及干净设备仍待验证。

## [v2.3](https://github.com/Wendyadjn/its-time-to-save-your-CUND/tree/v2.3)

- 固定直接依赖为当前 lockfile 的确切版本，声明 Node.js 22 及以上要求。
- 按功能展示本地能力与联网服务配置状态，默认保留本地例句演示。
- 未配置服务不发送真实翻译、转写或朗读请求；粤拼字卡和录音试听仍可用。
- 云端历史保持可选，不更改已有密钥或强制用户配置全部服务。

## [v2.2.1](https://github.com/Wendyadjn/its-time-to-save-your-CUND/tree/v2.2.1)

- 将粤语朗读的输入、粤拼和播放控制合并为一张单栏卡片，保留原有朗读与文本操作。

## [v2.2](https://github.com/Wendyadjn/its-time-to-save-your-CUND/tree/v2.2)

- 新增独立“粤语朗读”页签，直接输入粤语段落显示粤拼，不调用翻译服务。
- 复用全文、单句、单字发音及倍速控制，支持简繁切换、粘贴、清空与复制，最多 12,000 字。
- 切换页签保留输入，退出或切换账号时清除工作区。
- 取消原收藏与间隔复习计划，本版本不包含这些功能。

## [v2.1.1](https://github.com/Wendyadjn/its-time-to-save-your-CUND/tree/v2.1.1)

- 将服务商额度与本站每日上限分区展示。
- 记录 Groq 响应中的剩余请求、Token 与重置时间；过期数据标为待更新。
- 增加 Ondoku 手动额度核对记录与官方账户入口，注明非实时余额。
- 明确硅基流动国内站原余额接口已停用。

## [v2.1](https://github.com/Wendyadjn/its-time-to-save-your-CUND/tree/v2.1)

- 接入 Supabase 邮箱登录、按账号隔离的私有历史与可选原音保存。
- 支持搜索、分页、复听、载入工作区与确认删除。
- 修复未登录保存入口的禁用条件，并防止相同内容与原音被重复保存。

## [v1.3](https://github.com/Wendyadjn/its-time-to-save-your-CUND/tree/v1.3)

- 增加服务状态、用量面板和持久化每日限额。
- 支持在页面切换 Groq / 硅基流动。

## [v1.2](https://github.com/Wendyadjn/its-time-to-save-your-CUND/tree/v1.2)

- 简化功能页，默认简体，全文连贯朗读并保留单句、单字播放。
- 严格限制录音与上传为五分钟，增加倒计时提醒与自动停止。
- 增加转写质量提示、片段原音复听与校对后翻译流程。

## [v1.1](https://github.com/Wendyadjn/its-time-to-save-your-CUND/tree/v1.1)

- 采用“口语手帐”主题，调整字体、背景纹样和学习区布局。

## [v1.0](https://github.com/Wendyadjn/its-time-to-save-your-CUND/tree/v1.0)

- 首个版本：粤普翻译、简繁转换、粤拼、录音转译与 Ondoku HiuGaai 朗读。
