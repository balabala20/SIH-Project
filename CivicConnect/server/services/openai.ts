import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export async function classifyIssueFromImage(base64Image: string): Promise<{
  category: string,
  confidence: number,
  description: string
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are an AI assistant that classifies civic issues from images. Analyze the image and classify it into one of these categories: road_maintenance, street_lighting, waste_management, water_supply, parks, traffic, other. 
          
          Respond with JSON in this exact format: 
          {
            "category": "category_name",
            "confidence": 0.95,
            "description": "Brief description of what you see"
          }
          
          Categories:
          - road_maintenance: potholes, road damage, construction issues
          - street_lighting: broken lights, dark areas, electrical issues
          - waste_management: garbage, overflowing bins, littering
          - water_supply: leaks, flooding, drainage issues
          - parks: damaged playground equipment, maintenance issues
          - traffic: traffic signs, signals, road markings
          - other: anything that doesn't fit the above categories`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Please classify this civic issue image and provide the category, confidence level, and description."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 500,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      category: result.category || "other",
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      description: result.description || "Image classification completed"
    };
  } catch (error) {
    console.error("OpenAI classification error:", error);
    return {
      category: "other",
      confidence: 0.0,
      description: "Unable to classify image automatically"
    };
  }
}

export async function generateIssueTitle(description: string, category: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "Generate a concise, descriptive title for a civic issue based on the description and category. Keep it under 60 characters and make it clear and actionable."
        },
        {
          role: "user",
          content: `Category: ${category}\nDescription: ${description}\n\nGenerate a title:`
        }
      ],
      max_completion_tokens: 50,
    });

    return response.choices[0].message.content?.trim() || "Civic Issue Report";
  } catch (error) {
    console.error("OpenAI title generation error:", error);
    return "Civic Sphere Report";
  }
}
