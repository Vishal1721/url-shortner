// In-memory database (acts like Redis)

const store = {
  url: {}, // slug → original URL
  clicks: {}, // slug → number
  events: {}, // slug → array of click events
};

// 🔹 Save URL
function setUrl(slug, url) {
  store.url[slug] = url;
}

// 🔹 Get URL
function getUrl(slug) {
  return store.url[slug];
}

// 🔹 Increment clicks
function incrClicks(slug) {
  if (!store.clicks[slug]) {
    store.clicks[slug] = 0;
  }
  store.clicks[slug]++;
}

// 🔹 Get click count
function getClicks(slug) {
  return store.clicks[slug] || 0;
}

// 🔹 Add click event
function addEvent(slug, event) {
  if (!store.events[slug]) {
    store.events[slug] = [];
  }

  // add to beginning
  store.events[slug].unshift(event);

  // keep only last 100 events
  store.events[slug] = store.events[slug].slice(0, 100);
}

// 🔹 Get events
function getEvents(slug) {
  return store.events[slug] || [];
}

module.exports = {
  setUrl,
  getUrl,
  incrClicks,
  getClicks,
  addEvent,
  getEvents,
};
