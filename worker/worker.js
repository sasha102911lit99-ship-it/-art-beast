const MODEL_URL = "https://api.replicate.com/v1/models/black-forest-labs/flux-schnell/predictions";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" }
  });
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS });
    }

    const auth = request.headers.get("Authorization");
    if (!env.APP_ACCESS_CODE ||
        auth !== `Bearer ${env.APP_ACCESS_CODE}`) {
      return json({ error: "Неверный код доступа" }, 401);
    }

    if (!env.REPLICATE_API_TOKEN) {
      return json({ error: "Не настроен API-токен Replicate" }, 500);
    }

    const url = new URL(request.url);

    if (url.pathname === "/generate" && request.method === "POST") {
      try {
        const body = await request.json();

        if (!body.prompt || typeof body.prompt !== "string") {
          return json({ error: "Не указан промпт" }, 400);
        }

        const response = await fetch(MODEL_URL, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.REPLICATE_API_TOKEN}`,
            "Content-Type": "application/json",
            "Prefer": "wait=60"
          },
          body: JSON.stringify({
            input: {
              prompt: body.prompt,
              aspect_ratio: body.aspect_ratio || "3:4",
              num_outputs: 1,
              output_format: "webp",
              output_quality: 90
            }
          })
        });

        const data = await response.json();
        return json(data, response.status);

      } catch (error) {
        return json({ error: error.message }, 500);
      }
    }

    if (url.pathname.startsWith("/status/") &&
        request.method === "GET") {
      const id = url.pathname.split("/").pop();

      if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
        return json({ error: "Неверный ID генерации" }, 400);
      }

      try {
        const response = await fetch(
          `https://api.replicate.com/v1/predictions/${id}`,
          {
            headers: {
              "Authorization": `Bearer ${env.REPLICATE_API_TOKEN}`
            }
          }
        );

        const data = await response.json();
        return json(data, response.status);

      } catch (error) {
        return json({ error: error.message }, 500);
      }
    }

    return json({ error: "Маршрут не найден" }, 404);
  }
};
