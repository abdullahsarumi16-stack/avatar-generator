// Vercel serverless function — polls a kie.ai task and returns its state + result URLs.
// The key comes ONLY from the KIE_API_KEY env var (set it in Vercel project settings).
const KIE_KEY = process.env.KIE_API_KEY;

module.exports = async (req, res) => {
  if (!KIE_KEY) { res.status(500).json({ error: "Server is missing the KIE_API_KEY environment variable." }); return; }
  const taskId = req.query.taskId;
  if (!taskId) { res.status(400).json({ error: "missing taskId" }); return; }
  try {
    const r = await fetch("https://api.kie.ai/api/v1/jobs/recordInfo?taskId=" + encodeURIComponent(taskId), {
      headers: { "Authorization": "Bearer " + KIE_KEY },
    });
    const j = await r.json();
    const d = (j && j.data) || {};
    let urls = [];
    if (d.state === "success") {
      try { urls = JSON.parse(d.resultJson || "{}").resultUrls || []; } catch (e) {}
    }
    res.status(200).json({ state: d.state || "waiting", urls, failMsg: d.failMsg || null });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
