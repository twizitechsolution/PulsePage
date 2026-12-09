import { sha256Hex } from "./crypto";

export interface MetaCapiPayload {
  pixelId: string;
  accessToken: string;
  eventName: string;
  eventId: string;
  eventTimeUnix: number;
  eventSourceUrl: string;
  clientIp?: string | null;
  userAgent?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  externalId?: string | null;
  testEventCode?: string | null;
}

export async function sendMetaCapiEvent(input: MetaCapiPayload): Promise<{
  ok: boolean;
  httpStatus: number;
  responseBody: string;
  errorMessage?: string;
}> {
  const userData: Record<string, unknown> = {};
  if (input.clientIp) userData.client_ip_address = input.clientIp;
  if (input.userAgent) userData.client_user_agent = input.userAgent;
  if (input.fbp) userData.fbp = input.fbp;
  if (input.fbc) userData.fbc = input.fbc;
  if (input.externalId) userData.external_id = [sha256Hex(input.externalId)];

  const eventObj: Record<string, unknown> = {
    event_name: input.eventName,
    event_time: input.eventTimeUnix,
    event_id: input.eventId,
    action_source: "website",
    event_source_url: input.eventSourceUrl,
    user_data: userData,
  };

  if (input.eventName === "Purchase") {
    eventObj.custom_data = { currency: "INR", value: 0 };
  }

  const body: Record<string, unknown> = {
    data: [eventObj],
  };
  if (input.testEventCode) {
    body.test_event_code = input.testEventCode;
  }

  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(input.pixelId)}/events?access_token=${encodeURIComponent(input.accessToken)}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    });
    const text = await res.text();
    if (!res.ok) {
      return {
        ok: false,
        httpStatus: res.status,
        responseBody: text.slice(0, 1000),
        errorMessage: `Meta CAPI HTTP ${res.status}`,
      };
    }
    return { ok: true, httpStatus: res.status, responseBody: text.slice(0, 1000) };
  } catch (err) {
    return {
      ok: false,
      httpStatus: 0,
      responseBody: "",
      errorMessage: err instanceof Error ? err.message : "Network error sending Meta CAPI event",
    };
  }
}
