
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const virtualTryOn = async (
  userPhotoBase64: string,
  clothesItems: { images: string[], categoryName: string }[],
  backgroundPrompt: string
): Promise<string | null> => {
  try {
    const userImagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: userPhotoBase64.split(',')[1] || userPhotoBase64,
      },
    };

    const itemParts = clothesItems.map(item => {
      const mainImage = item.images && item.images.length > 0 ? item.images[0] : (item as any).image;
      return {
        inlineData: {
          mimeType: 'image/jpeg',
          data: mainImage.split(',')[1] || mainImage,
        },
      };
    });

    const textPart = {
      text: `Task: High-Fidelity Virtual Fashion Try-On.
      
      Inputs:
      1. Reference Photo: The first image is the person. Keep their identity (face, body shape, skin, hair) 100% intact.
      2. Product Photos: The following images are products categorized as: ${clothesItems.map(i => i.categoryName).join(', ')}.
      
      Placement Rules (CRITICAL):
      - If category is "Cinto" or "Cinturão": Place EXACTLY around the waist of the person, following the body's contour and overlapping clothing correctly.
      - If category is "Óculos": Place EXACTLY on the person's face, aligned with the bridge of the nose and eyes. Use realistic transparency for lenses.
      - If category is "Bolsa": Place in the person's hands or hanging naturally from the shoulder.
      - If category is "Pulseira", "Relógio" or "Bracelete": Place around the wrists.
      - If category is "Calçado", "Sapato", "Tênis" or "Sandália": Place on the person's feet, matching the perspective and angle.
      - If category is "Brincos": Place on the earlobes.
      - If category is "Colar": Place around the neck.
      - If category is "Blusa", "Camisa", "Vestido", "Calça" or "Saia": Fit the fabric to the person's body shape with realistic folds and shadows.
      
      Scene Instruction:
      - Background: Render the person in a ${backgroundPrompt} setting.
      - Quality: Professional fashion editorial, 4k, realistic textures, seamless blend, soft shadows.
      
      Return ONLY the final processed image.`
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { 
        parts: [userImagePart, ...itemParts, textPart] 
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Gemini Try-On Error:", error);
    return null;
  }
};
