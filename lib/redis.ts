type RedisResult<T> = { result: T };

function config() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("Chưa cấu hình Upstash Redis");
  return { url: url.replace(/\/$/, ""), token };
}
export async function redis<T = unknown>(...command: Array<string | number>) {
  const { url, token } = config();
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`Redis trả về lỗi ${response.status}`);
  return (await response.json() as RedisResult<T>).result;
}
