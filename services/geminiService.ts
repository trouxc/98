import { GoogleGenAI, Type } from "@google/genai";
import { Question } from '../types';

let ai: GoogleGenAI | null = null;

const getAiClient = (): GoogleGenAI => {
  // Return cached client if it exists
  if (ai) {
    return ai;
  }

  // Safely get the API key. This will not crash in a browser.
  let apiKey: string | undefined;
  try {
    // This variable is replaced by the build environment (e.g., Netlify).
    apiKey = process.env.API_KEY;
  } catch (e) {
    // In a browser environment where `process` is not defined, this will be caught.
    apiKey = undefined;
  }

  // If the API key is missing, throw a user-friendly error that will be displayed in the UI.
  if (!apiKey) {
    throw new Error(
      "خطأ في الإعدادات: مفتاح API غير موجود.\nيرجى إضافته كمتغير بيئة في إعدادات مشروعك على Netlify (تحت 'Build & deploy' > 'Environment')."
    );
  }

  // Initialize and cache the client
  ai = new GoogleGenAI({ apiKey });
  return ai;
};


const schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      question: {
        type: Type.STRING,
        description: 'The text of the question',
      },
      options: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'An array containing 4 possible options',
      },
      correctAnswer: {
        type: Type.STRING,
        description: 'The correct answer from the options',
      },
    },
    required: ['question', 'options', 'correctAnswer'],
  },
};

const handleGeminiError = (error: any, context: string): Error => {
    console.error(`Error during '${context}':`, error);
    
    // Pass our custom configuration error through directly.
    if (error.message.startsWith('خطأ في الإعدادات:')) {
        return error;
    }
    
    // Detect network/CORS errors which are common in browser-based API calls.
    if (error instanceof TypeError && error.message.includes('fetch')) {
        return new Error("خطأ في الشبكة: تعذر الاتصال بخدمة الذكاء الاصطناعي. قد يكون هذا بسبب مشكلة في الشبكة أو سياسة CORS. عند النشر على خدمات مثل Netlify، تأكد من أن استدعاءات API تعمل بشكل صحيح من جانب العميل.");
    }
    
    // Check for specific API error messages from Gemini.
    if (error.message) {
        if (error.message.includes('API key not valid')) {
            return new Error("خطأ في المصادقة: مفتاح API المستخدم غير صالح. يرجى التحقق منه في متغيرات البيئة الخاصة بـ Netlify.");
        }
        if (error.message.includes('permission denied')) {
            return new Error("خطأ في الأذونات: مفتاح API لا يملك الصلاحية اللازمة. يرجى التأكد من تفعيل Generative AI API في مشروع Google Cloud وأن الفوترة نشطة.");
        }
        if (error.message.includes('quota')) {
            return new Error("تم تجاوز الحصة: لقد وصلت إلى الحد الأقصى لطلبات API المسموح بها. يرجى مراجعة حدود الاستخدام الخاصة بك.");
        }
    }
    
    // Generic fallback for other unexpected errors.
    return new Error(`فشل في ${context}. حدث خطأ غير متوقع مع خدمة الذكاء الاصطناعي. تحقق من وحدة التحكم لمزيد من التفاصيل.`);
};

export const generateMcqsFromText = async (text: string, numQuestions: number): Promise<Question[]> => {
  try {
    const gemini = getAiClient();
    const prompt = `
You are an expert assistant in creating educational materials. Based on the following text, generate exactly ${numQuestions} accurate and relevant multiple-choice questions (MCQs) in English.
Each question must have four possible options, with one clearly identified correct answer.
Ensure the questions cover the core concepts in the provided text.
Return the answer as a valid JSON object that matches the specified schema. Do not include any explanatory text, markdown formatting, or code fences around the JSON object.

Text:
---
${text}
---
`;

    const response = await gemini.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      },
    });

    const jsonText = response.text.trim();
    try {
        const questions = JSON.parse(jsonText) as Question[];
        return questions;
    } catch (parseError) {
        console.error("Failed to parse Gemini response as JSON:", jsonText);
        throw new Error("أعاد الذكاء الاصطناعي استجابة بتنسيق غير صالح. حاول مرة اخرى.");
    }

  } catch (error) {
    throw handleGeminiError(error, "إنشاء الأسئلة");
  }
};


export const translateQuestions = async (questions: Question[]): Promise<Question[]> => {
  try {
    const gemini = getAiClient();
    const prompt = `You are an expert translator. Translate the 'question', 'options', and 'correctAnswer' string values in the following JSON array from English to Arabic. Maintain the exact JSON structure and keys. Do not add any text before or after the JSON object.

Input:
${JSON.stringify(questions, null, 2)}

Output:
`;
    const response = await gemini.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });
    
    const jsonText = response.text.trim();
    try {
        const translatedQuestions = JSON.parse(jsonText) as Question[];
        return translatedQuestions;
    } catch (parseError) {
        console.error("Failed to parse translated questions response as JSON:", jsonText);
        throw new Error("أعاد الذكاء الاصطناعي استجابة بتنسيق غير صالح أثناء الترجمة.");
    }

  } catch (error) {
    throw handleGeminiError(error, "ترجمة الأسئلة");
  }
};
