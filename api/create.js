// Vercel serverless function — creates a kie.ai GPT Image 2 task.
// The key comes ONLY from the KIE_API_KEY env var (set it in Vercel project settings).
// It is never sent to the browser and is not stored in this repo.
const KIE_KEY = process.env.KIE_API_KEY;

module.exports = async (req, res) => {
  if (!KIE_KEY) { res.status(500).json({ error: "Server is missing the KIE_API_KEY environment variable — add it in Vercel → Settings → Environment Variables." }); return; }
  if (req.method !== "POST") { res.status(405).json({ error: "POST only" }); return; }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const { prompt, aspect_ratio = "3:4", resolution = "1K" } = body;
    if (!prompt) { res.status(400).json({ error: "missing prompt" }); return; }

    const r = await fetch("https://api.kie.ai/api/v1/jobs/createTask", {
      method: "POST",
      headers: { "Authorization": "Bearer " + KIE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gpt-image-2-text-to-image", input: { prompt, aspect_ratio, resolution } }),
    });
    const j = await r.json();
    if (j.code !== 200 || !j.data || !j.data.taskId) {
      res.status(502).json({ error: j.msg || ("kie.ai HTTP " + r.status) });
      return;
    }
    res.status(200).json({ taskId: j.data.taskId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
