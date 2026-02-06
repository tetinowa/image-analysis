"use client";
import { Header } from "./_components/header";
import { ContentSection } from "./_components/content-section";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Stars, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { pipeline } from "@huggingface/transformers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const captionerRef = useRef<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
      setResult(null);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setResult(null);
  };

  const handleGenerate = async () => {
    if (!imagePreview) return;
    setIsLoading(true);
    try {
      if (!captionerRef.current) {
        setIsModelLoading(true);
        captionerRef.current = await pipeline(
          "image-to-text",
          "Xenova/vit-gpt2-image-captioning"
        );
        setIsModelLoading(false);
      }
      const output = await captionerRef.current(imagePreview);
      if (Array.isArray(output) && output.length > 0) {
        const caption = (output[0] as { generated_text: string })
          .generated_text;
        setResult(caption);
      }
    } catch (error) {
      console.error("Error generating caption:", error);
      setResult("Error analyzing image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="bg-white px-45 flex justify-center">
        <div className="w-145 py-6">
          <Tabs defaultValue="analysis">
            <TabsList>
              <TabsTrigger value="analysis">Image analysis</TabsTrigger>
              <TabsTrigger value="ingredient">
                Ingredient recognition
              </TabsTrigger>
              <TabsTrigger value="creator">Image creator</TabsTrigger>
            </TabsList>
            <TabsContent value="analysis">
              <ContentSection
                icon={Stars}
                title="Image analysis"
                description="Upload a food photo, and AI will detect the ingredients."
                onReset={handleReset}
                children={
                  <div className="flex flex-col gap-4">
                    <div className="border px-3 py-2 rounded-md border-[#E4e4E7] flex gap-2 items-center">
                      <Label htmlFor="file-upload" className="cursor-pointer">
                        <Button
                          className="flex px-2 pointer-events-none"
                          variant="ghost"
                        >
                          Choose file
                        </Button>
                      </Label>
                      <p className="text-sm text-gray-500">
                        {selectedFile ? selectedFile.name : "JPG, PNG"}
                      </p>
                      <Input
                        id="file-upload"
                        type="file"
                        accept=".jpg,.jpeg,.png"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </div>
                    {imagePreview && (
                      <div className="mt-4">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="max-h-64 rounded-lg object-contain"
                        />
                      </div>
                    )}
                    <Button
                      className="w-fit self-end"
                      onClick={handleGenerate}
                      disabled={!selectedFile || isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 animate-spin" size={16} />
                          {isModelLoading
                            ? "Loading model..."
                            : "Generating..."}
                        </>
                      ) : (
                        "Generate"
                      )}
                    </Button>
                  </div>
                }
              />
              <ContentSection
                icon={FileText}
                title="Identified ingredients"
                description={
                  result
                    ? "Here is the result:"
                    : "First, enter your image to recognize ingredients."
                }
                children={result}
              />
            </TabsContent>

            <TabsContent value="ingredient" className="flex flex-col gap-6">
              <ContentSection
                icon={Stars}
                title="Ingredient recognition"
                description="Describe the food, and AI will detect the ingredients."
                placeholder="Орц тодорхойлох"
              />
              <ContentSection
                icon={FileText}
                title="Identified ingredients"
                description="First, enter your text for ingredients to be recognized."
                placeholder="Upload an image of food to recognize ingredients..."
              />
            </TabsContent>

            <TabsContent value="creator">
              <ContentSection
                icon={Stars}
                title="Food image creator"
                description="What food image do you want? Describe it briefly."
                placeholder="Хоолны тайлбар"
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}
