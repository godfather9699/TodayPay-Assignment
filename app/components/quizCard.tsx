import React from "react";
import { Clock, ChevronLeft, ChevronRight, CheckCircle } from "lucide-react";

interface Question {
  question: string;
  options: string[];
  correctAnswer: number; 
}

interface QuizCardProps {
  question: Question; 
  onAnswer: (answerIndex: number | null) => void; 
  selectedAnswer: number | null; 
  onNext: () => void; 
  onPrevious: () => void; 
  isFirst: boolean; 
  isLast: boolean; 
  timeLeft: number | null; 
}

const QuizCard: React.FC<QuizCardProps> = ({
  question,
  onAnswer,
  selectedAnswer,
  onNext,
  onPrevious,
  isFirst,
  isLast,
  timeLeft,
}) => {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 max-w-4xl mx-auto border border-white/20">
      {/* Timer Display */}
      {timeLeft !== null && (
        <div className="flex items-center justify-center mb-6">
          <div className="bg-gradient-to-r from-orange-400 to-red-500 text-white px-6 py-3 rounded-2xl shadow-lg flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            <span className="font-mono text-xl font-bold">{timeLeft}s</span>
          </div>
        </div>
      )}

      {/* Question */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 leading-relaxed text-center">
          {question.question}
        </h2>
      </div>

      {/* Answer Options */}
      <div className="space-y-4 mb-10">
        {question.options.map((option, index) => (
          <button
            key={index} 
            onClick={() => onAnswer(index)}
            className={`w-full p-6 text-left rounded-2xl border-2 transition-all duration-300 group ${
              selectedAnswer === index
                ? "border-blue-500 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-lg scale-105"
                : "border-slate-200 hover:border-blue-300 hover:bg-slate-50 hover:scale-102"
            }`}
            aria-pressed={selectedAnswer === index}
            aria-describedby={`option-${index}-description`}
          >
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full border-2 mr-4 flex items-center justify-center font-bold text-lg transition-all duration-300 ${
                selectedAnswer === index
                  ? "border-blue-500 bg-blue-500 text-white"
                  : "border-slate-300 text-slate-500 group-hover:border-blue-400 group-hover:text-blue-500"
              }`}>
                {String.fromCharCode(65 + index)}
              </div>
              <span className="font-medium text-lg">{option}</span>
              {selectedAnswer === index && (
                <CheckCircle className="w-6 h-6 text-blue-500 ml-auto" />
              )}
            </div>
            <div id={`option-${index}-description`} className="sr-only">
              Option {String.fromCharCode(65 + index)}: {option}
              {selectedAnswer === index ? " (Selected)" : ""}
            </div>
          </button>
        ))}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between items-center">
        <button
          onClick={onPrevious}
          disabled={isFirst}
          className={`flex items-center px-6 py-3 rounded-2xl font-medium transition-all duration-300 ${
            isFirst
              ? "text-slate-400 cursor-not-allowed bg-slate-100"
              : "text-slate-600 hover:bg-slate-100 hover:scale-105 bg-white border border-slate-200"
          }`}
          aria-label={isFirst ? "Cannot go to previous question" : "Go to previous question"}
        >
          <ChevronLeft className="w-5 h-5 mr-2" />
          Previous
        </button>

        <button
          onClick={onNext}
          disabled={selectedAnswer === null && timeLeft === null}
          className={`flex items-center px-8 py-3 rounded-2xl font-semibold transition-all duration-300 ${
            selectedAnswer === null && timeLeft === null
              ? "bg-slate-300 text-slate-500 cursor-not-allowed"
              : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 hover:scale-105 shadow-lg"
          }`}
          aria-label={isLast ? "Finish the quiz" : "Go to next question"}
        >
          {isLast ? "Finish Quiz" : "Next"}
          {!isLast && <ChevronRight className="w-5 h-5 ml-2" />}
        </button>
      </div>
    </div>
  );
};

export default QuizCard;