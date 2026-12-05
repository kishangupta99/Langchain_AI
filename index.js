
import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;

const ai = new GoogleGenAI({
   apiKey: process.env.GEMINI_API_KEY,
});


app.post("/ai", async (req, res) => {
    const { input } = req.body ?? {};
    if (typeof input !== "string" || !input.trim()) {
        return res.status(400).json({ error: "Request body must include a non-empty string input." });
    }

    try {
        const response = await ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: [
                {
                    role:"system",
                    parts: [{ text: "You are a helpful assistant and your name is Jarvis." }]
                },
                {
                    role: "user",
                    parts: [{ text: input }]
                }
            ]
        });

        return res.status(200).json({ ai: response.text ?? "" });
    } catch (error) {
        console.error("Gemini request failed:", error);
        return res.status(502).json({
            error: "Gemini request failed.",
            details: error instanceof Error ? error.message : "Unknown error"
        });
    }
});






app.get("/", (req, res) => {
    return res.json({ message: "Hello from level4" });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
