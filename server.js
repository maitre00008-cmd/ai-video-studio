hereconst express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

const API_URL = "https://api.magichour.ai";

app.post("/api/generate", async (req, res) => {
  try {
    const apiKey = process.env.MAGIC_HOUR_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "La clé API Magic Hour n'est pas configurée.",
      });
    }

    const { prompt, duration, aspectRatio } = req.body || {};

    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({
        error: "Veuillez écrire une description vidéo.",
      });
    }

    const response = await fetch(`${API_URL}/v1/text-to-video`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        end_seconds: Number(duration) || 5,
        style: { prompt: String(prompt).trim() },
        aspect_ratio: aspectRatio || "9:16",
        audio: true,
        name: "AI Video Studio",
        resolution: "480p",
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || data.error || "Erreur de l'API Magic Hour.",
        details: data,
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({
      error: error.message || "Erreur interne du serveur.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`AI Video Studio listening on port ${PORT}`);
});
