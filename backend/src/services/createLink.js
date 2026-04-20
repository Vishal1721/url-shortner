const { nanoid } = require("nanoid");
const db = require("../db.js");

function createLink(url,customslug) {
    const slug = customslug || nanoid(6);

  if (db.getUrl(slug)) {
    throw new Error('Slug already exists')
  }
    db.setUrl(slug, url);

  return {
    slug,
    shortUrl: `http://localhost:3000/${slug}`
  }
}
module.exports = createLink;