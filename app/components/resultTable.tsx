import React from "react";
import { CheckCircle, XCircle, Award } from "lucide-react";

export type Difficulty = "easy" | "medium" | "hard";

export interface Question {
  id: number; 
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: Difficulty;
  originalCorrect?: string;
}

interface ResultsTableProps {
  questions: Question[];
  answers: (number | null)[]; 
}

const ResultsTable: React.FC<ResultsTableProps> = ({ questions, answers }) => {
  const correctAnswers = answers.filter((answer, index) => 
    answer !== null && answer === questions[index]?.correctAnswer
  ).length;

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
      {/* Header */}
      <div className="flex items-center justify-center mb-8">
        <Award className="w-8 h-8 text-yellow-500 mr-3" />
        <h2 className="text-3xl font-bold text-slate-800">Detailed Results</h2>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-50 to-blue-50 p-6 rounded-2xl border border-green-200 text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">{correctAnswers}</div>
          <div className="text-slate-600">Correct Answers</div>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-orange-50 p-6 rounded-2xl border border-red-200 text-center">
          <div className="text-3xl font-bold text-red-600 mb-2">{questions.length - correctAnswers}</div>
          <div className="text-slate-600">Incorrect Answers</div>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-2xl border border-blue-200 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">{Math.round((correctAnswers / questions.length) * 100)}%</div>
          <div className="text-slate-600">Success Rate</div>
        </div>
      </div>

      {/* Results Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-50 to-blue-50 border-b-2 border-slate-200">
                <th className="text-left py-4 px-6 font-semibold text-slate-700 text-lg">
                  Question
                </th>
                <th className="text-left py-4 px-6 font-semibold text-slate-700 text-lg">
                  Your Answer
                </th>
                <th className="text-left py-4 px-6 font-semibold text-slate-700 text-lg">
                  Correct Answer
                </th>
                <th className="text-center py-4 px-6 font-semibold text-slate-700 text-lg">
                  Result
                </th>
              </tr>
            </thead>
            <tbody>
              {questions.map((q, index) => {
                const key = q.id; 
                const userAnswer = answers[index];
                const isCorrect =
                  userAnswer !== null && userAnswer === q.correctAnswer;

                const getUserAnswerText = () => {
                  if (userAnswer === null) return "No answer";
                  if (userAnswer >= 0 && userAnswer < q.options.length) {
                    return q.options[userAnswer];
                  }
                  return "Invalid Answer Index"; 
                };

                const getCorrectAnswerText = () => {
                  if (q.correctAnswer >= 0 && q.correctAnswer < q.options.length) {
                    return q.options[q.correctAnswer];
                  }
                  return "Invalid Correct Answer Index";
                };

                return (
                  <tr
                    key={key} 
                    className="border-b border-slate-100 hover:bg-slate-50 transition-colors duration-200"
                  >
                    <td className="py-6 px-6">
                      <div className="flex items-start">
                        <span className="inline-flex items-center justify-center w-8 h-8 bg-slate-100 text-slate-600 rounded-full text-sm font-semibold mr-4 mt-1">
                          {index + 1}
                        </span>
                        <div>
                          <div className="font-medium text-slate-800 mb-2 leading-relaxed">
                            {q.question}
                          </div>
                          <div className="text-sm text-slate-500">
                            Difficulty: <span className="capitalize font-medium">{q.difficulty}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-6 px-6">
                      <span
                        className={`inline-flex items-center px-4 py-2 rounded-xl text-sm font-medium ${
                          userAnswer !== null
                            ? isCorrect
                              ? "bg-green-100 text-green-800 border border-green-200"
                              : "bg-red-100 text-red-800 border border-red-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {getUserAnswerText()}
                      </span>
                    </td>
                    <td className="py-6 px-6">
                      <span className="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-xl text-sm font-medium border border-green-200">
                        {getCorrectAnswerText()}
                      </span>
                    </td>
                    <td className="py-6 px-6 text-center">
                      {userAnswer !== null ? (
                        isCorrect ? (
                          <div className="flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                            <span className="sr-only">Correct</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center">
                            <XCircle className="w-6 h-6 text-red-600" />
                            <span className="sr-only">Incorrect</span>
                          </div>
                        )
                      ) : (
                        <span className="text-slate-400 text-lg">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ResultsTable;