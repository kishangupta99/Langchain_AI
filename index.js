
// tavily search used for for real time search and retrieval of information from the web.
//  It is a tool that can be used to enhance the capabilities of AI models
// by providing them with access to up-to-date information.
// This can be particularly useful for tasks that require current knowledge,
//  such as answering questions about recent events or finding specific data points.


import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
import { ChatGroq } from "@langchain/groq"
import { Annotation, StateGraph, START, END, MessagesAnnotation, MemorySaver } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { TavilySearch } from "@langchain/tavily";




dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Check API key
// if (!process.env.GEMINI_API_KEY) {
//     throw new Error("GEMINI_API_KEY is missing in .env file");
// }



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


const tool = new TavilySearch({
  maxResults: 5,
  topic: "general",
});


const checkPointer = new MemorySaver()


const tools =[tool]
const toolNode = new ToolNode(tools)



const llm = new ChatGroq({
    model: "openai/gpt-oss-120b",
    temperature: 0.7,
    maxTokens: 100,
    maxRetries: 2,
    // other params...
}).bindTools(tools)





// const state = Annotation.Root({
//     prompt:Annotation,
//     aiMsg:Annotation
// })



const callLLM = async(state)=>{

    console.log("state: ",state);

    const response = await llm.invoke([
        {
            role: "system",
            content: `You are Jarvis AI assistant.

Use conversation memory first.

Only use tools when the answer requires external real-time information like:
weather, news, web search, stock prices etc.

Do NOT call tools for simple conversation,
memory-based questions, greetings,
or personal context.`
        },
        ...state.messages
    ]);

    return {messages:[response]}
}



const shouldContinue = (state) => {
    const lastMessage = state.messages[state.messages.length - 1];

    if (lastMessage?.tool_calls?.length) {
        return "tools";
    }

    return END;
};


const graph = new StateGraph(MessagesAnnotation)
.addNode("agent", callLLM)
.addNode("tools", toolNode)
.addEdge(START, "agent")
.addEdge("tools", "agent")
.addConditionalEdges("agent", shouldContinue)  
.compile({checkpointer:checkPointer});





app.post("/ai", async (req, res) => {

    const {input} = req.body;
    
    const response = await graph.invoke(
        {messages:[
        {
            role:"user",
            content: input
        }
    ]}, 
    {
        configurable:{thread_id:"level4-thread"}
    }
    ); 
    console.log(response);

    return res.status(200).json({
        success: true,
        ai: response.messages[response.messages.length - 1].content ?? ""
    });
})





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
