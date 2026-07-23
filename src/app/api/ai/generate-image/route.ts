import { NextRequest, NextResponse } from "next/server";
import { InferenceClient } from "@huggingface/inference";
import { toApiError } from "../_lib/errors";

const client = new InferenceClient(process.env.HF_ACCESS_TOKEN);

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    const result = await client.textToImage({
      model: "black-forest-labs/FLUX.1-schnell",
      inputs: `Professional food photography of ${prompt}`,
      provider: "hf-inference",
    });

    const blob = result as unknown as Blob;
    const arrayBuffer = await blob.arrayBuffer();

    return new NextResponse(arrayBuffer, {
      headers: { "Content-Type": "image/jpeg" },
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
