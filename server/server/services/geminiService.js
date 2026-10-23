import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
});

export const analyzeSkinWithAI = async (imageBuffer, mimeType) => {
  try {
    const prompt = `
You are a skincare and facial feature analysis assistant.

Analyze the provided face image and return ONLY valid JSON.

IMPORTANT:
- Do not provide a medical diagnosis.
- Do not identify the person's identity.
- Only analyze visible/general skincare and facial characteristics.
- Do not make claims that cannot reasonably be determined from the image.
- Do not judge attractiveness, beauty, worth, or personal value.
- Feature scores are approximate visual-analysis scores only.
- Do not describe any feature as "perfect".
- If lighting, image quality, makeup, filters, beard, facial hair, or image angle makes analysis unreliable, lower the confidence score.
- If a facial feature is not clearly visible, use a lower score and mention that it is unclear.
- Keep observations neutral and descriptive.

Analyze the following:

1. skinType:
   Choose ONE:
   - oily
   - dry
   - combination
   - normal
   - sensitive

2. visibleConcerns:
   Choose only from:
   - acne
   - dark-spots
   - pigmentation
   - dryness
   - oiliness
   - blackheads
   - whiteheads
   - fine-lines
   - wrinkles
   - dullness
   - redness
   - large-pores
   - uneven-skin-tone

3. skinHealthScore:
   Number from 0 to 100.
   This is an approximate visual skincare score.
   It is NOT a medical score.

4. observations:
   Give 3 to 5 short observations about visible/general skin characteristics.

5. recommendations:
   Give 3 to 6 practical and general skincare suggestions.

6. routine:
   Provide a simple skincare routine:
   - morning
   - evening

7. confidence:
   Number from 0 to 100.
   This represents confidence in the visual analysis.

8. faceShape:
   Choose ONE:
   - oval
   - round
   - square
   - heart
   - oblong
   - diamond
   - unclear

9. overallFaceScore:
   Number from 0 to 100.
   This is an approximate visual feature-analysis score only.
   It is NOT an objective attractiveness or beauty score.

10. features:

   eyes:
   - score: 0 to 100
   - observation: short neutral description of visible eye shape, spacing, or symmetry

   nose:
   - score: 0 to 100
   - observation: short neutral description of visible nose proportions or structure

   jawline:
   - score: 0 to 100
   - observation: short neutral description of visible jawline definition or shape

   skin:
   - score: 0 to 100
   - observation: short description of visible skin appearance

Return EXACTLY this JSON structure:

{
  "skinType": "",
  "visibleConcerns": [],
  "skinHealthScore": 0,
  "observations": [],
  "recommendations": [],
  "routine": {
    "morning": [],
    "evening": []
  },
  "confidence": 0,
  "faceShape": "",
  "overallFaceScore": 0,
  "features": {
    "eyes": {
      "score": 0,
      "observation": ""
    },
    "nose": {
      "score": 0,
      "observation": ""
    },
    "jawline": {
      "score": 0,
      "observation": ""
    },
    "skin": {
      "score": 0,
      "observation": ""
    }
  }
}

If the uploaded image is not a clear human face, return ONLY:

{
  "error": "Please upload a clear face image"
}
`;

    const imagePart = {
      inlineData: {
        data: imageBuffer.toString("base64"),
        mimeType,
      },
    };

    const result = await model.generateContent([
      prompt,
      imagePart,
    ]);

    const responseText = result.response.text();

    console.log("Gemini Raw Response:", responseText);

    const cleanedResponse = responseText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const parsedResponse = JSON.parse(cleanedResponse);

    return parsedResponse;

  } catch (error) {
    console.error("========== GEMINI SKIN ANALYSIS ERROR ==========");
    console.error("Message:", error.message);
    console.error("Error:", error);
    console.error("=================================================");

    throw new Error("AI skin analysis failed");
  }
};