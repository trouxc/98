
import React, { useState } from 'react';
import { Question } from '../types';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { CheckIcon } from './icons/CheckIcon';

interface QuestionCardProps {
  question: Question;
  index: number;
}

const QuestionCard: React.FC<QuestionCardProps> = ({ question, index }) => {
    const [copied, setCopied] = useState(false);

    const copyToClipboard = () => {
        const textToCopy = `السؤال: ${question.question}\n\nالخيارات:\n${question.options.join('\n')}\n\nالإجابة الصحيحة: ${question.correctAnswer}`;
        navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

  return (
    <div className="bg-gray-800/70 border border-gray-700 p-6 rounded-lg shadow-lg relative transition-all hover:border-cyan-600/50">
        <button 
            onClick={copyToClipboard}
            className="absolute top-4 left-4 p-2 bg-gray-700/50 rounded-full hover:bg-gray-600 transition-colors text-gray-400 hover:text-white"
            title="نسخ السؤال"
        >
            {copied ? <CheckIcon className="w-5 h-5 text-green-400" /> : <ClipboardIcon className="w-5 h-5" />}
        </button>
      <div className="flex items-start gap-4">
        <span className="flex items-center justify-center w-8 h-8 font-bold text-cyan-300 bg-gray-700 rounded-full flex-shrink-0 mt-1">{index + 1}</span>
        <div className="flex-grow">
          <p className="text-lg font-semibold text-gray-100 mb-4">{question.question}</p>
          <ul className="space-y-2">
            {question.options.map((option, i) => {
              const isCorrect = option === question.correctAnswer;
              return (
                <li
                  key={i}
                  className={`flex items-center p-3 rounded-md text-right ${
                    isCorrect ? 'bg-teal-900/50 border border-teal-700 text-teal-300' : 'bg-gray-700/50 text-gray-300'
                  }`}
                >
                  <span className="font-medium">{option}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
