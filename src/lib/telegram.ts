const TG_API_BASE = "https://api.telegram.org";

export interface TelegramResult<T = unknown> {
  ok: boolean;
  result?: T;
  description?: string;
  error_code?: number;
}

async function tgCall<T>(botToken: string, method: string, body?: Record<string, unknown>): Promise<TelegramResult<T>> {
  const res = await fetch(`${TG_API_BASE}/bot${botToken}/${method}`, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  const data = (await res.json().catch(() => ({ ok: false, description: "Invalid Telegram API response" }))) as TelegramResult<T>;
  return data;
}

export async function verifyTelegramBotAndChannel(botToken: string, chatId: string) {
  const me = await tgCall<{ id: number; username: string; first_name: string }>(botToken, "getMe");
  if (!me.ok || !me.result) {
    return { ok: false, error: me.description || "Invalid Telegram bot token" };
  }

  const member = await tgCall<{ status: string; can_invite_users?: boolean }>(botToken, "getChatMember", {
    chat_id: chatId,
    user_id: me.result.id,
  });

  if (!member.ok || !member.result) {
    return {
      ok: false,
      botUsername: me.result.username,
      error: member.description || "Bot cannot access the specified channel. Make sure it is added as an admin.",
    };
  }

  const isAdmin = member.result.status === "administrator" || member.result.status === "creator";
  if (!isAdmin || member.result.can_invite_users === false) {
    return {
      ok: false,
      botUsername: me.result.username,
      error: "Bot must be a channel administrator with 'Invite Users via Link' permission.",
    };
  }

  return { ok: true, botUsername: me.result.username };
}

export async function setTelegramWebhook(botToken: string, webhookUrl: string, secretToken: string) {
  return tgCall(botToken, "setWebhook", {
    url: webhookUrl,
    secret_token: secretToken,
    allowed_updates: ["chat_join_request", "chat_member"],
  });
}

export async function createTrackedInviteLink(
  botToken: string,
  chatId: string,
  clickToken: string,
  ttlSeconds = 3600,
) {
  return tgCall<{ invite_link: string; name?: string }>(botToken, "createChatInviteLink", {
    chat_id: chatId,
    name: `pp_${clickToken.slice(0, 24)}`,
    creates_join_request: true,
    expire_date: Math.floor(Date.now() / 1000) + ttlSeconds,
  });
}

export async function approveTelegramJoinRequest(botToken: string, chatId: string, userId: string | number) {
  return tgCall<boolean>(botToken, "approveChatJoinRequest", {
    chat_id: chatId,
    user_id: Number(userId),
  });
}
