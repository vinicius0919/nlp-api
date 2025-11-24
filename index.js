// IMPORTS AND INITIAL CONFIGURATION
const express = require("express");
const cors = require("cors");
const app = express();
// MIDDLEWARES
app.use(
  cors({
    origin: "*",
  })
);
app.use(express.json());
const port = 3000;
// DOTENV CONFIGURATION
require("dotenv").config();

// OPEN AI CONFIGURATION
const { OpenAI } = require("openai");
const client = new OpenAI({
  apiKey: process.env.API_KEY,
});


const {systemPrompt} = require("./systemPromp.js");

const normalizeJsonString = (str) => {
  if (!str || typeof str !== "string") return null;

  const cleaned = str
    .trim()
    .replace(/^"+|"+$/g, "")        // remove aspas duplas extras no início/fim
    .replace(/\\"/g, '"')          // transforma \" em "
    .replace(/\\n/g, " ")          // remove \n, se vier
    .replace(/\\t/g, " ")          // remove \t
    .replace(/\\\//g, "/");        // remove \/

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("Erro ao fazer JSON.parse:", cleaned);
    throw err;
  }
};



const extractJob = async ({ text }) => {
  const userPrompt = `Extrair do texto abaixo:\n\n${text}`;
  const response = await client.responses.create({
    model: "gpt-5-nano",
    input: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    });
    console.log(response.output_text);
    return normalizeJsonString(response.output_text);
    };


app.post("/extract-job-data", async (req, res) => {
    console.log("Received request body:", req.body);
  const { job_description } = req.body;
  if (!job_description) {
    return res.status(400).json({ error: "job_description is required" });
  }
  try {
    console.log(job_description)
    const aiResponse = await extractJob({ text: job_description });
    return res.json({ extracted_data: aiResponse });
  } catch (error) {
    console.error("Error extracting job data:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/", (req, res) => {
    const endpointInfo = {
        message: "Welcome to the NLP API for Job Description Extraction!",
        endpoints: {
            extractJobData: {
                method: "POST",
                path: "/extract-job-data",
                description: "Extract structured job data from a job description text"
            }
        }
    };
    res.json(endpointInfo);
});

app.listen(port, () => {
  console.log(`App listening at http://localhost:${port}`);
});
