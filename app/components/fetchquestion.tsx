
import { Question, OpenTdbResponse, Difficulty } from "../types"; 
import { decodeHtml, shuffleArray } from "../utilis"; 

export const fetchQuestions = async (
  difficulty: Difficulty = "easy",
  amount: number = 8
): Promise<Question[]> => {
  try {
    const response = await fetch(
      `https://opentdb.com/api.php?amount=${amount}&difficulty=${difficulty}&type=multiple`
    );

    if (!response.ok) {
      throw new Error(`API request failed with status: ${response.status}`);
    }

    const data: OpenTdbResponse = await response.json();

    if (data.response_code !== 0) { 
      let errorMessage = "Unknown API error";
      if (data.response_code === 1) errorMessage = "No Results (parameters invalid)";
      if (data.response_code === 2) errorMessage = "Invalid Parameter (amount too high/low)";
      if (data.response_code === 3) errorMessage = "Token Not Found";
      if (data.response_code === 4) errorMessage = "Token Empty";
      throw new Error(`OpenTDB API error: ${errorMessage} (Code: ${data.response_code})`);
    }

    if (data.results && data.results.length > 0) {
      const processedQuestions: Question[] = data.results.map((q, index) => {
        const decodedIncorrectAnswers = q.incorrect_answers.map(decodeHtml);
        const decodedCorrectAnswer = decodeHtml(q.correct_answer);

        const allOptions = shuffleArray([
          ...decodedIncorrectAnswers,
          decodedCorrectAnswer,
        ]);

        return {
          id: index + 1, // Assign a simple ID
          question: decodeHtml(q.question),
          options: allOptions,
          // We temporarily store originalCorrect and will find its index later
          originalCorrect: decodedCorrectAnswer,
          difficulty: q.difficulty,
          correctAnswer: -1, // Placeholder, will be updated in next map
        };
      }).map((q) => {
        // Find the correct answer index AFTER shuffling
        const correctIndex = q.options.findIndex(
          (option) => option === q.originalCorrect
        );
        // Clean up temporary 'originalCorrect' property if it's not part of final Question type
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { originalCorrect, ...rest } = q;
        return { ...rest, correctAnswer: correctIndex === -1 ? 0 : correctIndex }; // Default to 0 if not found (shouldn't happen)
      });
      return processedQuestions;
    }

    throw new Error("No questions received from API or results array is empty.");
  } catch (error: unknown) { 
    let errorMessage = "An unknown error occurred while fetching questions.";
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    console.warn(`API failed: ${errorMessage}, using local fallback questions.`);
    return [
      {
        id: 1,
        question: "What is the capital of France?",
        options: ["London", "Berlin", "Paris", "Madrid"],
        correctAnswer: 2,
        difficulty: "easy",
      },
      {
        id: 2,
        question: "Which planet is known as the Red Planet?",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        correctAnswer: 1,
        difficulty: "easy",
      },
      {
        id: 3,
        question: "Who painted the Mona Lisa?",
        options: ["Van Gogh", "Picasso", "Leonardo da Vinci", "Michelangelo"],
        correctAnswer: 2,
        difficulty: "medium",
      },
      {
        id: 4,
        question: "What is the largest ocean on Earth?",
        options: ["Atlantic", "Indian", "Arctic", "Pacific"],
        correctAnswer: 3,
        difficulty: "easy",
      },
      {
        id: 5,
        question: "In which year did World War II end?",
        options: ["1944", "1945", "1946", "1947"],
        correctAnswer: 1,
        difficulty: "medium",
      },
    ];
  }
};