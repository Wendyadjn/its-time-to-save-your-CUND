// 手动回归测试。使用网站本机翻译接口，不依赖云端密钥。
import { Converter } from "opencc-js";
const simplified = Converter({ from: "hk", to: "cn" });
const questions = [
  "你今天有空吗？",
  "你吃饭了吗？",
  "怎么这么晚才回来？",
  "麻烦你帮我拿一下那个袋子。",
  "你先走吧，不用等我。",
  "我还没想好，明天再告诉你。",
  "请问去地铁站怎么走？",
  "这件衣服能不能便宜一点？",
  "你在干什么？我给你打了好几个电话。",
  "外面下这么大的雨，还是别出去了。",
  "他不是说不来了吗？",
  "我差点忘了带钥匙。",
  "这杯奶茶少冰，不要糖，谢谢。",
  "我听不懂你在说什么，能再说一遍吗？",
  "别催了，我已经在路上了。",
  "要不我们改天再约吧？",
  "你把手机放在哪儿了？",
  "我刚下班，堵车堵得厉害。你们先吃，不用等我。",
  "等他到了再叫我。",
  "都快八点了，你怎么还没出门？",
];

for (const text of questions) {
  const response = await fetch("http://127.0.0.1:3000/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, provider: "local", direction: "mandarin-cantonese" }),
    redirect: "error",
  });
  const result = await response.json();
  if (!response.ok || result.provider !== "本机") throw new Error(result.error || "请先启用本机模式。");
  console.log([text, simplified(result.translation)].join("\t"));
}
