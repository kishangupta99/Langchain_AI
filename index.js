
import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Check API key
if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in .env file");
}











// const ai = new GoogleGenAI({
//     apiKey: process.env.GEMINI_API_KEY,
// });


// // AI API
// app.post("/ai", async (req, res) => {
//     const { input } = req.body ?? {};

//     // Validate user input
//     if (typeof input !== "string" || !input.trim()) {
//         return res.status(400).json({
//             error: "Please provide a valid input."
//         });
//     }

//     try {
//         const response = await ai.models.generateContent({

//             // Gemini model
//             model: "gemini-2.5-flash",

//             // User role
//             contents: [
//                 {
//                     role: "user",
//                     parts: [
//                         {
//                             text: input
//                         }
//                     ]
//                 }
//             ],

//             // System role
//             config: {
//                 systemInstruction: {
//                     parts: [
//                         {
//                             text: "You are Jarvis, a helpful AI assistant. Answer clearly, accurately, and politely, If you don't know the answer, dont give me incorrect answers."
//                         }
//                     ]
//                 }
//             }
//         });

//         console.log("AI Response:", response.text);

//         return res.status(200).json({
//             success: true,
//             ai: response.text ?? ""
//         });

//     } catch (error) {
//         console.error("Gemini API Error:", error);

//         return res.status(502).json({
//             success: false,
//             error: "Gemini request failed.",
//             details: error instanceof Error
//   //                 ? error.message
//                 : "Unknown error"
//         });
//     }
// });





// LangChain API 









// Home route
app.get("/", (req, res) => {
    return res.status(200).json({
        message: "Hello from level4"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
