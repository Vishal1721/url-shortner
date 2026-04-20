const db = require("../db.js");

function getAnalytics(slug) {
  const totalClicks = db.getClicks(slug);
  const events = db.getEvents(slug);

  const countries = {};
  const devices = {};
  const browsers = {};

  events.forEach((e) => {
    countries[e.country] = (countries[e.country] || 0) + 1;
    devices[e.device] = (devices[e.device] || 0) + 1;
    browsers[e.browser] = (browsers[e.browser] || 0) + 1;
  });

  return {
    totalClicks,
    countries,
    devices,
    browsers,
    recentClicks: events,
  };
}

module.exports = getAnalytics;
