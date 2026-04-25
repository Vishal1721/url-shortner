const Redis = require("ioredis");

const redis = new Redis({
  host: "127.0.0.1",
  port: 6379,
});


async function setUrl(slug, url) {
  await redis.set(`url:${slug}`, url);
}

async function getUrl(slug) {
  return await redis.get(`url:${slug}`);
}

async function incrClicks(slug) {
  await redis.incr(`clicks:${slug}`);
}

async function getClicks(slug) {
  const val = await redis.get(`clicks:${slug}`);
  return parseInt(val) || 0;
}

async function addEvent(slug, event) {
  await redis.lpush(`events:${slug}`, JSON.stringify(event));
  await redis.ltrim(`events:${slug}`, 0, 99);
}

async function getEvents(slug) {
  const events = await redis.lrange(`events:${slug}`, 0, 99);
  return events.map((e) => JSON.parse(e));
}

module.exports = {
  setUrl,
  getUrl,
  incrClicks,
  getClicks,
  addEvent,
  getEvents,
};
