import { NextRequest, NextResponse } from "next/server";
import { InferenceClient } from "@huggingface/inference";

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
    return NextResponse.json(
      { error: "Failed to generate image" },
      { status: 500 }
    );
  }
}
