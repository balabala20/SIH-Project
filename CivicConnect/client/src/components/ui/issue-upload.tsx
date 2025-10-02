import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Camera, 
  MapPin, 
  Upload, 
  X, 
  Mic,
  Brain,
  CheckCircle2
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const issueSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  location: z.string().min(3, "Location is required"),
  category: z.enum([
    "road_maintenance",
    "street_lighting", 
    "waste_management",
    "water_supply",
    "parks",
    "traffic",
    "other"
  ]),
});

type IssueFormData = z.infer<typeof issueSchema>;

interface IssueUploadProps {
  onSuccess?: () => void;
}

export function IssueUpload({ onSuccess }: IssueUploadProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isListening, setIsListening] = useState(false);
  const [aiClassification, setAiClassification] = useState<{
    category: string;
    confidence: number;
    description: string;
  } | null>(null);

  const form = useForm<IssueFormData>({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      title: "",
      description: "",
      location: "",
      category: "other",
    },
  });

  // Get user's location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          // In a real app, you'd reverse geocode this to get an address
          form.setValue("location", `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
          toast({
            title: "Location detected",
            description: "Your current location has been added to the report.",
          });
        },
        (error) => {
          toast({
            title: "Location error",
            description: "Unable to get your location. Please enter manually.",
            variant: "destructive",
          });
        }
      );
    } else {
      toast({
        title: "Location not supported",
        description: "Geolocation is not supported by your browser.",
        variant: "destructive",
      });
    }
  };

  // Handle image selection
  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Classify image with AI
      classifyImageMutation.mutate(file);
    }
  };

  // Voice input (simplified - in real app would use Web Speech API)
  const startVoiceInput = () => {
    setIsListening(true);
    // Mock voice input for demo
    setTimeout(() => {
      const currentDescription = form.getValues("description");
      form.setValue("description", currentDescription + " [Voice input would be added here]");
      setIsListening(false);
      toast({
        title: "Voice input complete",
        description: "Speech has been added to your description.",
      });
    }, 2000);
  };

  const classifyImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/classify-image", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Classification failed");
      return res.json();
    },
    onSuccess: (data) => {
      setAiClassification(data);
      form.setValue("category", data.category);
      if (!form.getValues("title")) {
        form.setValue("title", `${data.category.replace('_', ' ')} issue reported`);
      }
      toast({
        title: "AI Classification Complete",
        description: `Detected: ${data.category.replace('_', ' ')} (${Math.round(data.confidence * 100)}% confidence)`,
      });
    },
    onError: () => {
      toast({
        title: "Classification failed",
        description: "Unable to classify image automatically.",
        variant: "destructive",
      });
    },
  });

  const submitIssueMutation = useMutation({
    mutationFn: async (data: IssueFormData) => {
      const formData = new FormData();
      
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value);
      });
      
      if (selectedImage) {
        formData.append("image", selectedImage);
      }

      const res = await fetch("/api/issues", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to submit issue");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
      toast({
        title: "Issue submitted!",
        description: "Your civic issue has been reported successfully.",
      });
      form.reset();
      setSelectedImage(null);
      setImagePreview("");
      setAiClassification(null);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Submission failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: IssueFormData) => {
    submitIssueMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Report a Civic Issue
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Image Upload */}
            <div className="space-y-3">
              <Label>Photo Evidence</Label>
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Issue preview"
                    className="w-full h-64 object-cover rounded-lg"
                    data-testid="image-preview"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => {
                      setSelectedImage(null);
                      setImagePreview("");
                      setAiClassification(null);
                    }}
                    data-testid="remove-image-button"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  {aiClassification && (
                    <div className="absolute bottom-2 left-2">
                      <Badge className="bg-black/50 text-white">
                        <Brain className="h-3 w-3 mr-1" />
                        AI: {aiClassification.category.replace('_', ' ')} ({Math.round(aiClassification.confidence * 100)}%)
                      </Badge>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="image-upload-area"
                >
                  <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-2">Tap to take a photo or select from gallery</p>
                  <p className="text-sm text-muted-foreground">AI will automatically classify your issue</p>
                </div>
              )}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                accept="image/*"
                className="hidden"
                data-testid="file-input"
              />
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Issue Title</Label>
              <Input
                id="title"
                placeholder="Brief description of the issue"
                {...form.register("title")}
                data-testid="title-input"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <div className="relative">
                <Textarea
                  id="description"
                  placeholder="Provide detailed information about the issue..."
                  rows={4}
                  {...form.register("description")}
                  data-testid="description-input"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={startVoiceInput}
                  disabled={isListening}
                  data-testid="voice-input-button"
                >
                  <Mic className={`h-4 w-4 ${isListening ? 'text-red-500 animate-pulse' : ''}`} />
                </Button>
              </div>
              {form.formState.errors.description && (
                <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
              )}
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <div className="flex gap-2">
                <Input
                  id="location"
                  placeholder="Enter the location of the issue"
                  className="flex-1"
                  {...form.register("location")}
                  data-testid="location-input"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={getCurrentLocation}
                  data-testid="location-button"
                >
                  <MapPin className="h-4 w-4" />
                </Button>
              </div>
              {form.formState.errors.location && (
                <p className="text-sm text-destructive">{form.formState.errors.location.message}</p>
              )}
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.watch("category")}
                onValueChange={(value) => form.setValue("category", value as any)}
                data-testid="category-select"
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select issue category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="road_maintenance">Road Maintenance</SelectItem>
                  <SelectItem value="street_lighting">Street Lighting</SelectItem>
                  <SelectItem value="waste_management">Waste Management</SelectItem>
                  <SelectItem value="water_supply">Water Supply</SelectItem>
                  <SelectItem value="parks">Parks & Recreation</SelectItem>
                  <SelectItem value="traffic">Traffic & Transportation</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.category && (
                <p className="text-sm text-destructive">{form.formState.errors.category.message}</p>
              )}
            </div>

            {/* AI Classification Info */}
            {aiClassification && (
              <Card className="bg-muted/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="h-4 w-4 text-primary" />
                    <span className="font-medium text-sm">AI Classification</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{aiClassification.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Confidence: {Math.round(aiClassification.confidence * 100)}%
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full"
              disabled={submitIssueMutation.isPending}
              data-testid="submit-issue-button"
            >
              {submitIssueMutation.isPending ? (
                <>
                  <Upload className="h-4 w-4 mr-2 animate-spin" />
                  Submitting Issue...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Submit Issue Report
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
