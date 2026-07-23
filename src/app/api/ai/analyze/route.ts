import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { toApiError } from "../_lib/errors";

export async function POST(req: NextRequest) {
  try {
    const { image, mimeType } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "The AI key is missing or wrong. Please check the API key." },
        { status: 401 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-lite",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType: mimeType || "image/jpeg",
                data: image,
              },
            },
            {
              text: "You are a food expert. Look at this food image and identify all the likely ingredients. Be specific and thorough. First give a brief description of the dish, then list the ingredients.",
            },
          ],
        },
      ],
    });

    const result = response.text || "Could not analyze the image.";

    return NextResponse.json({
      result,
    });
  } catch (error: unknown) {
    console.error("Analyze error:", error);
    const { status, message } = toApiError(
      error,
      "Could not read the image. Please try again."
    );
    return NextResponse.json({ error: message }, { status });
  }
}
