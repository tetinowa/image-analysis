import { Header } from "./_components/header";
import { ContentSection } from "./_components/content-section";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Stars } from "lucide-react";

export default function Home() {
  return (
    <>
      <Header />
      <div className="bg-white px-45 flex justify-center">
        <div className="w-145 py-6">
          <Tabs defaultValue="overview">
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
                placeholder="Upload an image to analyze..."
              />
            </TabsContent>

            <TabsContent value="ingredient" className="flex flex-col gap-6">
              <ContentSection
                icon={Stars}
                title="Ingredient recognition"
                description="Describe the food, and AI will detect the ingredients."
                placeholder="Upload an image of food to recognize ingredients..."
              />
              <ContentSection
                icon={FileText}
                title="Identified ingredients"
                description="First, enter your text for ingredients to be recognized."
                placeholder="Upload an image of food to recognize ingredients..."
              />
            </TabsContent>

            <TabsContent value="creator">
              <Card>
                <CardHeader>
                  <CardTitle>Reports</CardTitle>
                  <CardDescription>
                    Generate and download your detailed reports. Export data in
                    multiple formats for analysis.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  You have 5 reports ready and available to export.
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}
