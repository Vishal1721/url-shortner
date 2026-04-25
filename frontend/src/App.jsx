import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [url, setUrl] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedLink, setSelectedLink] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const API_BASE_URL = "http://localhost:3000";

  // Load links from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("shortLinks");
    if (saved) {
      setLinks(JSON.parse(saved));
    }
  }, []);

  // Save links to localStorage
  useEffect(() => {
    localStorage.setItem("shortLinks", JSON.stringify(links));
  }, [links]);

  const handleShorten = async (e) => {
    e.preventDefault();
    if (!url) {
      setMessage("Please enter a URL");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/shorten`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url,
          slug: customSlug || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create short link");
      }

      const data = await response.json();
      const newLink = {
        id: Date.now(),
        originalUrl: url,
        slug: data.slug,
        shortUrl: data.shortUrl,
        created: new Date().toLocaleString(),
      };

      setLinks([newLink, ...links]);
      setMessage("✓ Link shortened successfully!");
      setUrl("");
      setCustomSlug("");

      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = (shortUrl) => {
    navigator.clipboard.writeText(shortUrl);
    setMessage("Copied to clipboard!");
    setTimeout(() => setMessage(""), 2000);
  };

  const handleViewAnalytics = async (slug) => {
    setSelectedLink(slug);
    setLoadingAnalytics(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/analytics/${slug}`);
      if (!response.ok) throw new Error("Failed to fetch analytics");

      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      setMessage("Error loading analytics: " + error.message);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const handleDeleteLink = (id) => {
    setLinks(links.filter((link) => link.id !== id));
    if (selectedLink) {
      setSelectedLink(null);
      setAnalytics(null);
    }
    setMessage("Link deleted");
    setTimeout(() => setMessage(""), 2000);
  };

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <h1 className="logo">🔗 LinkShort</h1>
          <p className="tagline">Create, share, and track short links</p>
        </div>
      </header>

      <main className="container main-content">
        {message && (
          <div
            className={`message ${message.includes("Error") ? "error" : "success"}`}
          >
            {message}
          </div>
        )}

        <div className="content-grid">
          {/* Left Column - Shortener */}
          <div className="shortener-section">
            <div className="form-card">
              <h2>Create a Short Link</h2>
              <form onSubmit={handleShorten}>
                <div className="form-group">
                  <label htmlFor="url">Long URL *</label>
                  <input
                    id="url"
                    type="url"
                    placeholder="https://example.com/very/long/url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="slug">Custom Slug (optional)</label>
                  <input
                    id="slug"
                    type="text"
                    placeholder="my-link"
                    value={customSlug}
                    onChange={(e) => setCustomSlug(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Shorten Link"}
                </button>
              </form>
            </div>

            {/* Links History */}
            <div className="links-history">
              <h2>Recent Links ({links.length})</h2>
              {links.length === 0 ? (
                <div className="empty-state">
                  <p>No shortened links yet. Create your first one!</p>
                </div>
              ) : (
                <div className="links-list">
                  {links.map((link) => (
                    <div key={link.id} className="link-item">
                      <div className="link-info">
                        <div className="link-slug">
                          <span className="slug-badge">{link.slug}</span>
                        </div>
                        <p className="link-original" title={link.originalUrl}>
                          {link.originalUrl}
                        </p>
                        <p className="link-date">{link.created}</p>
                      </div>
                      <div className="link-actions">
                        <button
                          className="btn btn-small btn-copy"
                          onClick={() => handleCopyLink(link.shortUrl)}
                        >
                          📋 Copy
                        </button>
                        <button
                          className={`btn btn-small ${selectedLink === link.slug ? "btn-active" : "btn-secondary"}`}
                          onClick={() => handleViewAnalytics(link.slug)}
                        >
                          📊 Stats
                        </button>
                        <button
                          className="btn btn-small btn-danger"
                          onClick={() => handleDeleteLink(link.id)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Analytics */}
          <div className="analytics-section">
            {selectedLink ? (
              <div className="analytics-card">
                <div className="analytics-header">
                  <h2>Analytics</h2>
                  <button
                    className="btn-close"
                    onClick={() => {
                      setSelectedLink(null);
                      setAnalytics(null);
                    }}
                  >
                    ✕
                  </button>
                </div>

                {loadingAnalytics ? (
                  <div className="loading">Loading analytics...</div>
                ) : analytics ? (
                  <>
                    {/* Total Clicks */}
                    <div className="stat-item highlight">
                      <div className="stat-value">{analytics.totalClicks}</div>
                      <div className="stat-label">Total Clicks</div>
                    </div>

                    {/* Devices Chart */}
                    {Object.keys(analytics.devices).length > 0 && (
                      <div className="chart-section">
                        <h3>Devices</h3>
                        <div className="chart-bars">
                          {Object.entries(analytics.devices).map(
                            ([device, count]) => {
                              const total = analytics.totalClicks || 1;
                              const percentage = (
                                (count / total) *
                                100
                              ).toFixed(1);
                              return (
                                <div key={device} className="bar-item">
                                  <div className="bar-label">
                                    {device || "Unknown"}
                                  </div>
                                  <div className="bar-container">
                                    <div
                                      className="bar"
                                      style={{ width: `${percentage}%` }}
                                    >
                                      <span className="bar-text">{count}</span>
                                    </div>
                                  </div>
                                  <div className="bar-percentage">
                                    {percentage}%
                                  </div>
                                </div>
                              );
                            },
                          )}
                        </div>
                      </div>
                    )}

                    {/* Browsers Chart */}
                    {Object.keys(analytics.browsers).length > 0 && (
                      <div className="chart-section">
                        <h3>Browsers</h3>
                        <div className="chart-bars">
                          {Object.entries(analytics.browsers).map(
                            ([browser, count]) => {
                              const total = analytics.totalClicks || 1;
                              const percentage = (
                                (count / total) *
                                100
                              ).toFixed(1);
                              return (
                                <div key={browser} className="bar-item">
                                  <div className="bar-label">
                                    {browser || "Unknown"}
                                  </div>
                                  <div className="bar-container">
                                    <div
                                      className="bar"
                                      style={{ width: `${percentage}%` }}
                                    >
                                      <span className="bar-text">{count}</span>
                                    </div>
                                  </div>
                                  <div className="bar-percentage">
                                    {percentage}%
                                  </div>
                                </div>
                              );
                            },
                          )}
                        </div>
                      </div>
                    )}

                    {/* Countries Chart */}
                    {Object.keys(analytics.countries).length > 0 && (
                      <div className="chart-section">
                        <h3>Top Countries</h3>
                        <div className="chart-bars">
                          {Object.entries(analytics.countries)
                            .sort(([, a], [, b]) => b - a)
                            .slice(0, 5)
                            .map(([country, count]) => {
                              const total = analytics.totalClicks || 1;
                              const percentage = (
                                (count / total) *
                                100
                              ).toFixed(1);
                              return (
                                <div key={country} className="bar-item">
                                  <div className="bar-label">{country}</div>
                                  <div className="bar-container">
                                    <div
                                      className="bar"
                                      style={{ width: `${percentage}%` }}
                                    >
                                      <span className="bar-text">{count}</span>
                                    </div>
                                  </div>
                                  <div className="bar-percentage">
                                    {percentage}%
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    )}

                    {/* Recent Clicks */}
                    {analytics.recentClicks &&
                      analytics.recentClicks.length > 0 && (
                        <div className="recent-section">
                          <h3>Recent Activity</h3>
                          <div className="recent-list">
                            {analytics.recentClicks
                              .slice(0, 5)
                              .map((click, idx) => (
                                <div key={idx} className="recent-item">
                                  <div className="recent-info">
                                    <span className="recent-badge">
                                      {click.device}
                                    </span>
                                    <span className="recent-badge">
                                      {click.browser}
                                    </span>
                                    <span className="recent-badge">
                                      {click.country}
                                    </span>
                                  </div>
                                  <div className="recent-time">
                                    {new Date(click.timestamp).toLocaleString()}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                  </>
                ) : null}
              </div>
            ) : (
              <div className="analytics-card empty">
                <div className="empty-analytics">
                  <p>📊 Select a link to view analytics</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="footer">
        <p>&copy; 2024 LinkShort - A simple URL shortener</p>
      </footer>
    </div>
  );
}

export default App;
