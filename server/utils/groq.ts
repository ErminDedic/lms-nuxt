import Groq from 'groq-sdk';

export type GeneratedQuestion = {
  prompt: string;
  choices: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
};

export async function generateQuestionsForCategory(categoryTitle: string, count = 5): Promise<GeneratedQuestion[]> {
  const apiKey = useRuntimeConfig().groqApiKey;
  if (!apiKey) throw createError({ statusCode: 500, statusMessage: 'Missing GROQ_API_KEY' });

  const groq = new Groq({ apiKey });

  const system = `You generate multiple-choice quiz questions.
Output strictly JSON in the format:
{"questions":[{"prompt":"...","choices":["A","B","C","D"],"correctIndex":0}...]}
Rules:
- Exactly 4 choices per question.
- Exactly one correctIndex (0-3).
- Short, clear prompts.
- Topic: ${categoryTitle}.
- Difficulty: beginner to intermediate.
- No explanations, no markdown, no extra text. JSON only.`;

  const user = `Generate ${count} questions.`;

  const completion = await groq.chat.completions.create({
    model: 'openai/gpt-oss-20b',
    temperature: 0.7,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  });

  const content = completion.choices?.[0]?.message?.content ?? '{}';
  let parsed: any;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw createError({ statusCode: 502, statusMessage: 'Groq returned invalid JSON' });
  }

  if (!parsed?.questions || !Array.isArray(parsed.questions)) {
    throw createError({ statusCode: 502, statusMessage: 'Groq response missing questions' });
  }

  const cleaned: GeneratedQuestion[] = parsed.questions
    .slice(0, count)
    .map((q: any) => ({
      prompt: String(q.prompt ?? '').slice(0, 500),
      choices: [
        String(q.choices?.[0] ?? ''),
        String(q.choices?.[1] ?? ''),
        String(q.choices?.[2] ?? ''),
        String(q.choices?.[3] ?? ''),
      ] as [string, string, string, string],
      correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex))) as 0 | 1 | 2 | 3,
    }));

  return cleaned;
}