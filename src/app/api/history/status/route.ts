import { publicCloudConfig } from "../../../../lib/cloud-config";

export async function GET() {
  const config = publicCloudConfig();
  const status = (message: string, code: number) => Response.json({ message }, { status: code, headers: { "Cache-Control": "no-store" } });
  if (!config) return status("云端历史未配置。", 503);
  try {
    const result = await fetch(config.url + "/auth/v1/settings", {
      headers: { apikey: config.key }, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6000),
    });
    if (result.status === 401 || result.status === 403) return status("云端拒绝连接，请检查 Supabase 项目地址和公开密钥。", 503);
    if (!result.ok) return status("云端登录暂不可用，请检查 Supabase 项目状态。", 503);
    return status("云端登录服务可连接。", 200);
  } catch {
    return status("无法连接云端。请检查网络、项目地址或 Supabase 项目是否已暂停。本机记录仍可用。", 503);
  }
}
