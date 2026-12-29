const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

const API_URL = "https://api.magichour.ai";

app.post("/v1/text-to-video", async (req, res) => {
  try {
    const apiKey = process.env.MAGIC_HOUR_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "La clé API Magic Hour n'est pas configurée."
      });
    }

    const prompt = req.body.prompt;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        error: "Veuillez écrire une description vidéo."
      });
    }

    const response = await fetch(`${API_URL}/v1/text-to-video`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        end_seconds: 8,
        style: { prompt: prompt.trim() },
        aspect_ratio: "9:16",
        audio: true,
        model: "ltx-2.5",
        name: "AI Video Studio",
        resolution: "480p"
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

app.get("/v1/video-projects/:id", async (req, res) => {
  try {
    const apiKey = process.env.MAGIC_HOUR_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "La clé API n'est pas configurée."
      });
    }

    const response = await fetch(
      `${API_URL}/v1/video-projects/${encodeURIComponent(req.params.id)}`,
      {
        headers: {
          "Authorization": `Bearer ${apiKey}`
        }
      }
    );

    const data = await response.json();
    res.status(response.status).json(data);

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`AI VIDEO STUDIO lancé sur le port ${PORT}`);
});
