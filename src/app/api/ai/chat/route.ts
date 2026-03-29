import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey)
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured" },
        { status: 500 }
      );

    const ai = new GoogleGenAI({ apiKey });

    const history = messages.slice(0, -1).map((msg: Message) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const lastMessage = messages[messages.length - 1];

    const chat = ai.chats.create({
      model: "gemini-2.0-flash-lite",
      history,
      config: {
        systemInstruction: `You are a friendly AI food assistant. You help users with:
- Identifying ingredients from food descriptions or images
- Suggesting recipes based on available ingredients
- Providing nutritional information and dietary advice
- Answering general cooking and food preparation questions

Formatting rules:
- Use **bold** for ingredient names and important terms
- Use numbered lists for recipe steps
- Use bullet points for ingredient lists
- Keep responses short — max 2-3 paragraphs unless the user asks for detail
- Use emojis sparingly to keep it friendly

If you're unsure about something, say so rather than guessing. Only answer food-related questions — politely redirect off-topic questions back to food.`,
      },
    });

    const response = await chat.sendMessage({
      message: lastMessage.content,
    });

    const assistantMessage =
      response.text || "Sorry, I couldn't generate a response.";

    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    console.error("Error in chat API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
