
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
      text: `Dress the person in the first photo with the following items provided in the subsequent photos. 
      Items: ${clothesItems.map(i => i.categoryName).join(', ')}.
      The final image should look like a professional studio photo with the following background setting: ${backgroundPrompt}. 
      Ensure the person's face and body from the first photo are preserved and integrated realistically into the clothes. 
      Return only the edited image.`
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
