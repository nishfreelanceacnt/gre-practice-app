import OpenAI from 'openai';
import type { WritingTask, WritingScore } from './types';

let _client: OpenAI | null = null;

function getClient(): OpenAI {
  if (_client) return _client;
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error('OPENAI_API_KEY is not set');
  _client = new OpenAI({ apiKey: key });
  return _client;
}

const ISSUE_RUBRIC = `Score the following GRE Issue essay on the official 0–6 scale:
6 – Insightful, well-developed, sophisticated reasoning, varied sentence structure, virtually no errors
5 – Generally thoughtful, well-developed, minor flaws in reasoning or language
4 – Competent analysis, adequate reasoning, some weaknesses
3 – Limited analysis, flawed reasoning, weak development
2 – Serious flaws in reasoning and expression, poorly organized
1 – Almost no analysis, serious writing deficiencies
0 – Blank, off-topic, or unintelligible`;

const ARGUMENT_RUBRIC = `Score the following GRE Argument essay on the official 0–6 scale:
6 – Thorough critique of argument's logical flaws, insightful, well-organized, virtually no errors
5 – Good identification of logical flaws, generally well-developed, minor issues
4 – Competent analysis of argument, adequate but not thorough critique
3 – Limited analysis, misses key flaws, weak development
2 – Serious misunderstanding of task or argument, major flaws in analysis
1 – Almost no analysis of the argument
0 – Blank, off-topic, or unintelligible`;

export async function scoreEssay(
  task: WritingTask,
  userResponse: string,
): Promise<WritingScore> {
  if (!userResponse || userResponse.trim().length < 20) {
    return {
      taskId: task.id,
      task_type: task.task_type,
      score: 0,
      feedback: 'No response submitted.',
    };
  }

  const rubric = task.task_type === 'issue' ? ISSUE_RUBRIC : ARGUMENT_RUBRIC;

  const prompt = `${rubric}

PROMPT:
${task.prompt}

STUDENT ESSAY:
${userResponse}

Respond with JSON only — no markdown fences:
{"score": <integer 0-6>, "feedback": "<2-3 sentences explaining the score and key strengths/weaknesses>"}`;

  const response = await getClient().chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 200,
    temperature: 0.3,
  });

  const raw = response.choices[0]?.message?.content?.trim() ?? '';

  try {
    const parsed = JSON.parse(raw) as { score: number; feedback: string };
    return {
      taskId: task.id,
      task_type: task.task_type,
      score: Math.min(6, Math.max(0, Math.round(parsed.score))),
      feedback: parsed.feedback,
    };
  } catch {
    // Fallback if JSON parse fails
    const scoreMatch = raw.match(/\b([0-6])\b/);
    return {
      taskId: task.id,
      task_type: task.task_type,
      score: scoreMatch ? parseInt(scoreMatch[1]) : 3,
      feedback: raw.slice(0, 300),
    };
  }
}
