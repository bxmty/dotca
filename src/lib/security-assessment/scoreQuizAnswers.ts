import {
  QUIZ_SEGMENTS,
  type QuizAnswer,
  type QuizConfig,
  type QuizQuestion,
  type QuizResult,
  type QuizSegment,
  type RiskTier,
} from "./quizTypes";
import { getQuestionsForSegment } from "./validateQuizConfig";

export function isQuizSegment(value: unknown): value is QuizSegment {
  return QUIZ_SEGMENTS.some((segment) => segment === value);
}

/** The answer picked for a question, or undefined when missing or invalid. */
export function getSelectedAnswer(
  question: QuizQuestion,
  answers: Record<string, unknown>,
): QuizAnswer | undefined {
  const answerIndex = answers[question.id];
  return typeof answerIndex === "number"
    ? question.answers[answerIndex]
    : undefined;
}

// For answers already known to be complete, so a miss here is a bug.
export function requireSelectedAnswer(
  question: QuizQuestion,
  answers: Record<string, unknown>,
): QuizAnswer {
  const answer = getSelectedAnswer(question, answers);
  if (!answer) {
    throw new Error(`Missing or invalid answer for question "${question.id}"`);
  }
  return answer;
}

/** Whether scoreQuizAnswers can score these: a real answer to every question. */
export function hasAnswerToEveryQuestion({
  config,
  segment,
  answers,
}: {
  config: QuizConfig;
  segment: QuizSegment;
  answers: Record<string, unknown>;
}): boolean {
  return getQuestionsForSegment(config, segment).every(
    (question) => getSelectedAnswer(question, answers) !== undefined,
  );
}

/**
 * Score a completed response set. `answers` maps question id → index of
 * the selected answer. Throws on missing or out-of-range answers so API
 * callers can reject malformed submissions with a 400.
 */
export function scoreQuizAnswers({
  config,
  segment,
  answers,
}: {
  config: QuizConfig;
  segment: QuizSegment;
  answers: Record<string, unknown>;
}): QuizResult {
  const questions = getQuestionsForSegment(config, segment);

  let score = 0;
  let maxScore = 0;
  const riskCategories: string[] = [];

  for (const question of questions) {
    const answer = requireSelectedAnswer(question, answers);
    score += answer.points;
    maxScore += Math.max(...question.answers.map((option) => option.points));
    if (answer.risk && !riskCategories.includes(question.category)) {
      riskCategories.push(question.category);
    }
  }

  const thresholds = config.thresholds[segment];
  let tier: RiskTier = "exposed";
  if (score >= thresholds.resilient) {
    tier = "resilient";
  } else if (score >= thresholds.managed) {
    tier = "managed";
  } else if (score >= thresholds.reactive) {
    tier = "reactive";
  }

  return { score, maxScore, tier, riskCategories };
}
