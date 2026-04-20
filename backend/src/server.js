const { serve } = require("@hono/node-server");
const app = require("./routes/routes.js");
const UAParser = require("ua-parser-js");
const { getOriginalUrl, trackClick } = require("./services/redirectLink");


app.get("/:slug", async (c) => {
  const slug = c.req.param("slug");
  const url = getOriginalUrl(slug);

  if (!url) {
    return c.text("Link not found", 404);
  }


  const ua = c.req.header("user-agent");
  const parser = new UAParser(ua);
  const result = parser.getResult();

  const device = result.device.type || "desktop";
  const browser = result.browser.name || "unknown";


  const ip =
    c.req.header("x-forwarded-for") || c.req.header("x-real-ip") || "8.8.8.8"; // fallback

  let country = "Unknown";

  try {
    const res = await fetch(`https://ipapi.co/${ip}/json/`);
    const data = await res.json();
    country = data.country_name || "Unknown";
  } catch (err) {
    console.error("IP lookup failed");
  }

  trackClick(slug, {
    country,
    device,
    browser,
  });

  return c.redirect(url, 302);
});


serve({
  fetch: app.fetch,
  port: 3000,
});

console.log("Server running at http://localhost:3000");
