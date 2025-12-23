// ===============================
// IMPORTS AND INITIAL CONFIGURATION
// ===============================
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const port = 3000;

// ===============================
// MIDDLEWARES
// ===============================
app.use(
  cors({
    origin: "*",
  })
);
app.use(express.json());

// ===============================
// OPENAI CONFIGURATION
// ===============================
const { OpenAI } = require("openai");

const client = new OpenAI({
  apiKey: process.env.API_KEY,
});

const { systemPrompt } = require("./systemPromp.js");

// ===============================
// UTILS
// ===============================
const normalizeJsonString = (str) => {
  if (!str || typeof str !== "string") return null;

  const cleaned = str
    .trim()
    .replace(/^"+|"+$/g, "")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, " ")
    .replace(/\\t/g, " ")
    .replace(/\\\//g, "/");

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("❌ Erro ao fazer JSON.parse:", cleaned);
    throw err;
  }
};

// ===============================
// OPENAI CALL WITH TIMEOUT
// ===============================
async function extractJob({ text }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60_000); // 60s

  try {
    const userPrompt = `Extrair do texto abaixo:\n\n${text}`;

    const response = await client.responses.create(
      {
        model: "gpt-5-nano",
        input: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      },
      {
        signal: controller.signal,
      }
    );

    return normalizeJsonString(response.output_text);
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("OPENAI_TIMEOUT");
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

// ===============================
// ROUTES
// ===============================
app.post("/extract-job-data", async (req, res) => {
  const { job_description } = req.body;

  if (!job_description) {
    return res.status(400).json({
      error: "job_description is required",
    });
  }

  try {
    const extractedData = await extractJob({
      text: job_description,
    });

    return res.json({
      extracted_data: extractedData,
    });
  } catch (error) {
    console.error("❌ Erro NLP:", error.message);

    if (error.message === "OPENAI_TIMEOUT") {
      return res.status(504).json({
        error: "OpenAI timeout (60s)",
      });
    }

    return res.status(500).json({
      error: "Internal server error",
    });
  }
});

app.get("/", (req, res) => {
  res.json({
    message: "NLP API for Job Description Extraction",
    endpoints: {
      extractJobData: {
        method: "POST",
        path: "/extract-job-data",
      },
    },
  });
});

// ===============================
// START SERVER
// ===============================
app.listen(port, () => {
  console.log(`🚀 NLP API running at http://localhost:${port}`);
});
