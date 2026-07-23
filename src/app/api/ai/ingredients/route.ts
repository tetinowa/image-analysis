import { NextRequest, NextResponse } from "next/server";
import { InferenceClient } from "@huggingface/inference";
import { toApiError } from "../_lib/errors";

const client = new InferenceClient(process.env.HF_ACCESS_TOKEN);

export async function POST(req: NextRequest) {
  try {
    const { description } = await req.json();

    const response = await client.chatCompletion({
      model: "meta-llama/Llama-3.1-8B-Instruct",
      messages: [
        {
          role: "system",
          content:
            "You are a food expert. Given a food description, list all the likely ingredients. Be specific and thorough.",
        },
        {
          role: "user",
          content: `What are the ingredients in: ${description}`,
        },
      ],
      max_tokens: 500,
    });

    return NextResponse.json({
      result: response.choices[0].message.content,
    });
  } catch (error) {
    console.error("Ingredients error:", error);
    const { status, message } = toApiError(
      error,
      "Could not find the ingredients. Please try again."
    );
    return NextResponse.json({ error: message }, { status });
  }
}
