"use client"
import React, { useEffect, useState, useCallback } from "react";
import { RotateCcw, ArrowRight, Trophy, Clock, Zap } from "lucide-react";
import ProgressBar from "./progressBar";
import QuizCard from "./quizCard";
import ResultsTable from "./resultTable";
import LoadingSpinner from "./loading-snipper";
import { fetchQuestions } from "./fetchquestion"; 

interface Question {
  id: number; 
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: Difficulty;
  originalCorrect?: string;
}

type Difficulty = "easy" | "medium" | "hard";
type GameState = "start" | "quiz" | "results";

interface HighScore {
  score: number;
  total: number;
  date: string;
  difficulty: Difficulty;
}

const QuizApp: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>("start");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<number>(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [timerEnabled, setTimerEnabled] = useState<boolean>(false);
  const [highScores, setHighScores] = useState<HighScore[]>([]);

  
  useEffect(() => {
    const saved = localStorage.getItem("quizHighScores");
    if (saved) {
      try {
        const parsedScores: unknown = JSON.parse(saved);
        if (Array.isArray(parsedScores)) {
          const validatedScores: HighScore[] = parsedScores
            .map((item) => {
              if (
                typeof item === "object" &&
                item !== null &&
                typeof item.score === "number" &&
                typeof item.total === "number" &&
                typeof item.date === "string" &&
                (item.difficulty === "easy" ||
                  item.difficulty === "medium" ||
                  item.difficulty === "hard")
              ) {
                return item as HighScore;
              }
              console.warn("Invalid high score item found in localStorage:", item);
              return null;
            })
            .filter((item): item is HighScore => item !== null); 
          setHighScores(validatedScores);
        } else {
          console.warn("High scores data in localStorage is not an array:", parsedScores);
          setHighScores([]); 
        }
      } catch (e) {
        console.error("Failed to parse high scores from localStorage", e);
        setHighScores([]); 
      }
    }
  }, []);

  const handleAnswer = useCallback(
    (answerIndex: number | null) => {
      if (gameState !== "quiz") return;

      const newAnswers = [...answers];
      newAnswers[currentQuestion] = answerIndex;
      setAnswers(newAnswers);
      setSelectedAnswer(answerIndex);
    },
    [answers, currentQuestion, gameState]
  );

  const finishQuiz = useCallback(() => {
    const finalScore = answers.reduce((acc: number, answer, index) => {
      const question = questions[index];
      if (question && answer !== null && answer === question.correctAnswer) {
        return acc + 1;
      }
      return acc;
    }, 0); 

    setScore(finalScore);

    const newScore: HighScore = {
      score: finalScore,
      total: questions.length,
      date: new Date().toLocaleDateString(),
      difficulty,
    };

    const updatedHighScores = [...highScores, newScore]
      .sort((a, b) => {
        const aRatio = (a.score || 0) / (a.total || 1); 
        const bRatio = (b.score || 0) / (b.total || 1);
        return bRatio - aRatio;
      })
      .slice(0, 5); 

    setHighScores(updatedHighScores);
    localStorage.setItem("quizHighScores", JSON.stringify(updatedHighScores));

    setGameState("results");
  }, [answers, questions, difficulty, highScores]);

  const nextQuestion = useCallback(() => {
    if (selectedAnswer === null && !timerEnabled) {
      return;
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setSelectedAnswer(answers[currentQuestion + 1] ?? null);
      if (timerEnabled) {
        setTimeLeft(30); 
      }
    } else {
      finishQuiz();
    }
  }, [currentQuestion, questions.length, answers, selectedAnswer, timerEnabled, finishQuiz]);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (gameState === "quiz" && timerEnabled && timeLeft !== null && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            handleAnswer(null); 
            nextQuestion();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval); 
    };
  }, [gameState, timerEnabled, timeLeft, handleAnswer, nextQuestion]); 

  const startQuiz = async () => {
    setLoading(true);
    try {
      const fetchedQuestions: Question[] = await fetchQuestions(difficulty, 8);
      setQuestions(fetchedQuestions);
      setAnswers(new Array(fetchedQuestions.length).fill(null)); 
      setCurrentQuestion(0);
      setSelectedAnswer(null); 
      setScore(0);
      setGameState("quiz");
      if (timerEnabled) {
        setTimeLeft(30); 
      }
    } catch (error) {
      console.error("Failed to load questions:", error);
      setGameState("start"); 
    } finally {
      setLoading(false);
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
      setSelectedAnswer(answers[currentQuestion - 1] ?? null);
      if (timerEnabled) {
        setTimeLeft(30); 
      }
    }
  };

  const restartQuiz = () => {
    setGameState("start");
    setQuestions([]);
    setCurrentQuestion(0);
    setAnswers([]);
    setSelectedAnswer(null);
    setScore(0);
    setTimeLeft(null); 
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 font-inter">
      <div className="container mx-auto px-4 py-8">
        {gameState === "start" && (
          <div className="text-center max-w-2xl mx-auto">
            {/* Header Section */}
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-6 shadow-lg">
                <Zap className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
                Quiz Challenge
              </h1>
              <p className="text-xl text-slate-600 max-w-md mx-auto leading-relaxed">
                Test your knowledge with our interactive quiz! Choose your difficulty and challenge yourself.
              </p>
            </div>

            {/* Main Card */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
              {/* Difficulty Selection */}
              <div className="mb-8">
                <label
                  htmlFor="difficulty-select"
                  className="block text-lg font-semibold text-slate-700 mb-4 text-left"
                >
                  Select Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(["easy", "medium", "hard"] as Difficulty[]).map((level) => (
                    <button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={`p-4 rounded-2xl font-medium transition-all duration-300 ${
                        difficulty === level
                          ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg scale-105"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:scale-102"
                      }`}
                      aria-pressed={difficulty === level}
                    >
                      <span className="capitalize">{level}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Timer Toggle */}
              <div className="mb-8">
                <div className="flex items-center justify-center p-4 bg-slate-50 rounded-2xl">
                  <input
                    type="checkbox"
                    id="timer"
                    checked={timerEnabled}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setTimerEnabled(e.target.checked)
                    }
                    className="mr-3 h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded-lg"
                    aria-describedby="timer-description"
                  />
                  <label htmlFor="timer" className="text-lg font-medium text-slate-700 flex items-center">
                    <Clock className="w-5 h-5 mr-2 text-blue-500" />
                    Enable 30-second timer per question
                  </label>
                </div>
                <p id="timer-description" className="text-sm text-slate-500 mt-2">
                  Challenge yourself with time pressure for an extra thrill!
                </p>
              </div>

              {/* Start Button */}
              <button
                onClick={startQuiz}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-8 rounded-2xl font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center group"
                aria-label="Start the quiz with selected difficulty and timer settings"
              >
                <ArrowRight className="w-6 h-6 mr-3 group-hover:translate-x-1 transition-transform" />
                Start Quiz
              </button>
            </div>

            {/* High Scores Section */}
            {highScores.length > 0 && (
              <div className="mt-12 bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
                <div className="flex items-center justify-center mb-6">
                  <Trophy className="w-8 h-8 text-yellow-500 mr-3" />
                  <h3 className="text-2xl font-bold text-slate-800">
                    Hall of Fame
                  </h3>
                </div>
                <div className="grid gap-3">
                  {highScores.map((hs, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-4 bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl border border-slate-200"
                    >
                      <div className="flex items-center">
                        <span className="text-2xl mr-3">
                          {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `#${index + 1}`}
                        </span>
                        <span className="font-semibold text-slate-700">
                          {hs.score}/{hs.total} ({hs.difficulty})
                        </span>
                      </div>
                      <span className="text-slate-500 font-medium">{hs.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {gameState === "quiz" && questions.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <ProgressBar current={currentQuestion + 1} total={questions.length} />
            <QuizCard
              question={questions[currentQuestion]}
              onAnswer={handleAnswer}
              selectedAnswer={selectedAnswer}
              onNext={nextQuestion}
              onPrevious={previousQuestion}
              isFirst={currentQuestion === 0}
              isLast={currentQuestion === questions.length - 1}
              timeLeft={timerEnabled ? timeLeft : null}
            />
          </div>
        )}

        {gameState === "results" && (
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Results Summary Card */}
            <div className="text-center bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-white/20">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-green-400 to-blue-500 rounded-full mb-6 shadow-lg">
                <Trophy className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-4xl font-bold text-slate-800 mb-4">
                Quiz Complete!
              </h2>
              <div className="text-6xl font-bold bg-gradient-to-r from-green-500 to-blue-600 bg-clip-text text-transparent mb-4">
                {score}/{questions.length}
              </div>
              <p className="text-xl text-slate-600 mb-8">
                You scored <span className="font-semibold text-blue-600">{Math.round((score / questions.length) * 100)}%</span>
              </p>

              <button
                onClick={restartQuiz}
                className="inline-flex items-center justify-center bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-8 rounded-2xl font-semibold text-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg group"
                aria-label="Take the quiz again"
              >
                <RotateCcw className="w-6 h-6 mr-3 group-hover:rotate-180 transition-transform duration-500" />
                Take Quiz Again
              </button>
            </div>

            {/* Results Table */}
            <ResultsTable questions={questions} answers={answers} />
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizApp;