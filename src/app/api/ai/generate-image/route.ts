import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { toApiError } from "../_lib/errors";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "The AI key is missing or wrong. Please check the API key." },
        { status: 401 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: `Professional food photography of ${prompt}`,
      config: {
        responseModalities: ["IMAGE", "TEXT"],
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    const imageData = parts.find((part) => part.inlineData?.data)?.inlineData;

    if (!imageData?.data) {
      return NextResponse.json(
        { error: "Could not create the image. Please try again." },
        { status: 502 }
      );
    }

    return new NextResponse(Buffer.from(imageData.data, "base64"), {
      headers: { "Content-Type": imageData.mimeType || "image/png" },
    });
  } catch (error) {
    console.error("Generate image error:", error);
    const { status, message } = toApiError(
      error,
      "Could not create the image. Please try again."
    );
    return NextResponse.json({ error: message }, { status });
  }
}
