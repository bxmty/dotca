import { loadQuizConfig } from "@/lib/security-assessment";
import SecurityAssessmentQuiz from "./SecurityAssessmentQuiz";

export default function SecurityAssessmentPage() {
  return <SecurityAssessmentQuiz config={loadQuizConfig()} />;
}
