import React, { useState } from 'react';
import { Question } from '../types';
import { CheckIcon } from './icons/CheckIcon';

interface QuizProps {
  questions: Question[];
  onFinishQuiz: () => void;
}

const Quiz: React.FC<QuizProps> = ({ questions, onFinishQuiz }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(string | null)[]>(Array(questions.length).fill(null));
  const [showResults, setShowResults] = useState(false);

  const handleSelectAnswer = (answer: string) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answer;
    setSelectedAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setShowResults(true);
    }
  };

  if (showResults) {
    const score = selectedAnswers.filter((answer, index) => answer === questions[index].correctAnswer).length;
    return (
      <div className="space-y-6">
        <div className="text-center p-6 bg-gray-800 rounded-lg border border-gray-700">
            <h2 className="text-3xl font-bold text-cyan-400 mb-2">اكتمل الاختبار!</h2>
            <p className="text-xl text-gray-300">
                نتيجتك: <span className="font-bold text-white">{score}</span> من <span className="font-bold text-white">{questions.length}</span>
            </p>
        </div>
        
        <div className="space-y-4">
            {questions.map((q, index) => {
                const userAnswer = selectedAnswers[index];
                const isCorrect = userAnswer === q.correctAnswer;
                return (
                    <div key={index} className={`p-4 rounded-lg border ${isCorrect ? 'border-teal-600' : 'border-red-600/70'} bg-gray-800/70`}>
                        <p className="font-semibold mb-3">{index + 1}. {q.question}</p>
                        <ul className="space-y-2 text-sm">
                            {q.options.map((opt, i) => {
                                const isUserChoice = userAnswer === opt;
                                const isCorrectChoice = q.correctAnswer === opt;
                                let classes = 'p-2 rounded-md ';
                                if (isCorrectChoice) {
                                    classes += 'bg-teal-900/70 text-teal-300';
                                } else if (isUserChoice && !isCorrect) {
                                    classes += 'bg-red-900/70 text-red-300';
                                } else {
                                    classes += 'bg-gray-700/50';
                                }

                                return <li key={i} className={classes}>{opt}</li>;
                            })}
                        </ul>
                    </div>
                )
            })}
        </div>

        <button
          onClick={onFinishQuiz}
          className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
        >
          العودة للأسئلة
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const selectedAnswer = selectedAnswers[currentQuestionIndex];

  return (
    <div className="bg-gray-800/70 border border-gray-700 p-6 rounded-lg shadow-lg">
      <div className="mb-4">
        <p className="text-sm text-gray-400">
          سؤال {currentQuestionIndex + 1} من {questions.length}
        </p>
        <div className="w-full bg-gray-700 rounded-full h-2.5 mt-1">
          <div className="bg-cyan-500 h-2.5 rounded-full" style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}></div>
        </div>
      </div>
      
      <p className="text-lg font-semibold text-gray-100 mb-6">{currentQuestion.question}</p>
      
      <ul className="space-y-3 mb-6">
        {currentQuestion.options.map((option, i) => (
          <li
            key={i}
            onClick={() => handleSelectAnswer(option)}
            className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all border-2 ${
              selectedAnswer === option
                ? 'border-cyan-500 bg-cyan-900/30'
                : 'border-gray-600 hover:border-gray-500 bg-gray-700/50'
            }`}
          >
            <span className="font-medium">{option}</span>
            {selectedAnswer === option && <CheckIcon className="w-6 h-6 text-cyan-400" />}
          </li>
        ))}
      </ul>

      <button
        onClick={handleNext}
        disabled={!selectedAnswer}
        className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors"
      >
        {currentQuestionIndex < questions.length - 1 ? 'التالي' : 'إنهاء الاختبار'}
      </button>
    </div>
  );
};

export default Quiz;
