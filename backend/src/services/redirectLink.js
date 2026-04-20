const db = require("../db.js");

function getOriginalUrl(slug) {
  return db.getUrl(slug);
}

function trackClick(slug, data) {
  db.incrClicks(slug);

  const event = {
    timestamp: new Date().toISOString(),
    ...data,
  };

  db.addEvent(slug, event);
}

module.exports = { getOriginalUrl, trackClick };
