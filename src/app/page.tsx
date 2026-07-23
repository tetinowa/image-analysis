"use client";
import { Header } from "./_components/header";
import { ContentSection } from "./_components/content-section";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Stars, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Chat from "./_components/chat";
import ReactMarkdown from "react-markdown";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const [ingredientText, setIngredientText] = useState("");
  const [ingredientLoading, setIngredientLoading] = useState(false);
  const [ingredientResult, setIngredientResult] = useState<string | null>(null);
  const [ingredientError, setIngredientError] = useState<string | null>(null);

  const [creatorPrompt, setCreatorPrompt] = useState("");
  const [creatorLoading, setCreatorLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [creatorError, setCreatorError] = useState<string | null>(null);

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
    setAnalyzeError(null);
  };

  const handleIngredientSubmit = async () => {
    if (!ingredientText.trim()) return;
    setIngredientLoading(true);
    setIngredientError(null);
    try {
      const res = await fetch("/api/ai/ingredients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: ingredientText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to identify ingredients");
      setIngredientResult(data.result);
    } catch (error) {
      console.error(error);
      setIngredientError(
        error instanceof Error ? error.message : "Failed to identify ingredients."
      );
    } finally {
      setIngredientLoading(false);
    }
  };

  const handleIngredientReset = () => {
    setIngredientText("");
    setIngredientResult(null);
    setIngredientError(null);
  };

  const handleCreatorSubmit = async () => {
    if (!creatorPrompt.trim()) return;
    setCreatorLoading(true);
    setCreatorError(null);
    setGeneratedImage(null);
    try {
      const res = await fetch("/api/ai/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: creatorPrompt }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to generate image");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setGeneratedImage(url);
    } catch (error) {
      console.error(error);
      setCreatorError(
        error instanceof Error ? error.message : "Failed to generate image."
      );
    } finally {
      setCreatorLoading(false);
    }
  };

  const handleCreatorReset = () => {
    setCreatorPrompt("");
    setGeneratedImage(null);
    setCreatorError(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    setAnalyzeError(null);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve) => {
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(",")[1]);
        };
        reader.readAsDataURL(selectedFile);
      });

      const res = await fetch(`/api/ai/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64,
          mimeType: selectedFile.type,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to analyze image");
      setResult(data.result);
    } catch (error) {
      console.error(error);
      setAnalyzeError(
        error instanceof Error ? error.message : "Failed to analyze image."
      );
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
                error={analyzeError}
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
                      onClick={handleAnalyze}
                      disabled={!selectedFile || isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 animate-spin" size={16} />
                          Analyzing...
                        </>
                      ) : (
                        "Analyze"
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
                children={
                  result ? (
                    <div className="prose prose-sm max-w-none">
                      <ReactMarkdown>{result}</ReactMarkdown>
                    </div>
                  ) : null
                }
              />
            </TabsContent>

            <TabsContent value="ingredient" className="flex flex-col gap-6">
              <ContentSection
                icon={Stars}
                title="Ingredient recognition"
                description="Describe the food, and AI will detect the ingredients."
                placeholder="Describe a food dish..."
                value={ingredientText}
                onValueChange={setIngredientText}
                onSubmit={handleIngredientSubmit}
                onReset={handleIngredientReset}
                isLoading={ingredientLoading}
                error={ingredientError}
                buttonLabel="Identify"
              />
              <ContentSection
                icon={FileText}
                title="Identified ingredients"
                description={
                  ingredientResult
                    ? "Here is the result:"
                    : "First, enter your text for ingredients to be recognized."
                }
                children={
                  ingredientResult ? (
                    <div className="prose prose-sm max-w-none">
                      <ReactMarkdown>{ingredientResult}</ReactMarkdown>
                    </div>
                  ) : null
                }
              />
            </TabsContent>

            <TabsContent value="creator" className="flex flex-col gap-6">
              <ContentSection
                icon={Stars}
                title="Food image creator"
                description="What food image do you want? Describe it briefly."
                placeholder="Describe the food image you want..."
                value={creatorPrompt}
                onValueChange={setCreatorPrompt}
                onSubmit={handleCreatorSubmit}
                onReset={handleCreatorReset}
                isLoading={creatorLoading}
                error={creatorError}
              />
              {generatedImage && (
                <div className="mt-4">
                  <img
                    src={generatedImage}
                    alt="Generated food"
                    className="max-h-96 rounded-lg object-contain"
                  />
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <div className="flex justify-end items-end">
        <Chat />
      </div>
    </>
  );
}
