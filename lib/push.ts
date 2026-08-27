import webpush from "web-push";

export interface PushPayload { title: string; body: string; url?: string; tag?: string }

function configure() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) throw new Error("VAPID keys chưa được cấu hình");
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", publicKey, privateKey);
}

export async function sendPush(payload: PushPayload) {
  configure();
  if (!process.env.PUSH_SUBSCRIPTION_JSON) throw new Error("Chưa cấu hình PUSH_SUBSCRIPTION_JSON trên server");
  let subscription: webpush.PushSubscription;
  try { subscription = JSON.parse(process.env.PUSH_SUBSCRIPTION_JSON) as webpush.PushSubscription; }
  catch { throw new Error("PUSH_SUBSCRIPTION_JSON không hợp lệ"); }
  await webpush.sendNotification(subscription, JSON.stringify(payload), { TTL: 60 * 60 });
}

export async function sendPushToSubscription(subscription: webpush.PushSubscription, payload: PushPayload) {
  configure();
  await webpush.sendNotification(subscription, JSON.stringify(payload), { TTL: 60 * 60 });
}
