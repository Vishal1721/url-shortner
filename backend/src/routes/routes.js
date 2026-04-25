const { Hono } = require("hono");
const { z } = require("zod");

const createShortLink = require("../services/createLink.js");
const getAnalytics = require("../services/analytics.js");

const routes = new Hono();


const ShortenSchema = z.object({
  url: z.string().url(),
  slug: z.string().optional(),
});


routes.post("/api/shorten", async (c) => {
  try {
    const body = await c.req.json();

    const result = ShortenSchema.safeParse(body);
    if (!result.success) {
      return c.json({ error: result.error }, 400);
    }

    const { url, slug } = result.data;

    const data = createShortLink(url, slug);

    return c.json(data);
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});


routes.get("/api/analytics/:slug", (c) => {
  const slug = c.req.param("slug");

  const data = getAnalytics(slug);

  return c.json(data);
});

module.exports = routes;
