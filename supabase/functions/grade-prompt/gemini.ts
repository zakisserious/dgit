import { GoogleGenAI, ThinkingLevel } from 'npm:@google/genai@3.9.0';
import { GRADE_SCHEMA, type Grader, parseGrade, systemInstruction, userMessage } from './grader.ts';

// Grades with Google's Gemini API. The key stays on the server.
export function geminiGrader(apiKey: string, model: string, thinkingLevel?: string): Grader {
  const ai = new GoogleGenAI({ apiKey });
  const level = thinkingLevel && thinkingLevel in ThinkingLevel ? ThinkingLevel[thinkingLevel as keyof typeof ThinkingLevel] : undefined;
  return async (input) => {
    const response = await ai.models.generateContent({
      model,
      contents: userMessage(input),
      config: {
        systemInstruction: systemInstruction(input.criteria),
        responseMimeType: 'application/json',
        responseJsonSchema: GRADE_SCHEMA,
        temperature: 0,
        maxOutputTokens: 1024,
        abortSignal: AbortSignal.timeout(20_000),
        ...(level ? { thinkingConfig: { thinkingLevel: level } } : {}),
      },
    });
    if (!response.text) throw new Error('grader returned no text');
    return parseGrade(response.text, `gemini:${model}`);
  };
}
