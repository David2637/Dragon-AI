module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed." }); }
  const expectedCode = process.env.DRAGON_ACCESS_CODE;
  const suppliedCode = req.headers["x-dragon-access-code"];
  if (!expectedCode || !suppliedCode || suppliedCode !== expectedCode) return res.status(401).json({ error: "Dragon access code required." });
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "Dragon's AI service has not been configured yet." });
  try {
    const raw = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    if (raw.length > 30000) return res.status(413).json({ error: "That conversation is too long. Start a new chat and try again." });
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 21) return res.status(400).json({ error: "A valid conversation is required." });
    const messages = body.messages.map(item => {
      if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") throw new Error("Invalid conversation message.");
      return { role: item.role, content: item.content.slice(0, 6000) };
    });
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-6.2-sol",
        instructions: "You are Dragon, a friendly, capable personal AI assistant. Be clear, useful, and honest. Do not claim to control devices or services unless an authorised integration is actually connected.",
        input: messages,
        max_output_tokens: 700,
        store: false
      })
    });
    const result = await upstream.json();
    if (!upstream.ok) {
      console.error("OpenAI API error:", result && result.error && result.error.message || upstream.status);
      return res.status(502).json({ error: "Dragon couldn't get a response from the AI service. Check the API key and API billing, then try again." });
    }
    const reply = result.output_text || (result.output || []).filter(item => item.type === "message").flatMap(item => item.content || []).filter(item => item.type === "output_text").map(item => item.text).join("\n");
    if (!reply) return res.status(502).json({ error: "The AI service returned an empty reply. Please try again." });
    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Dragon chat error:", error);
    return res.status(400).json({ error: "Dragon couldn't process that message. Please try again." });
  }
}