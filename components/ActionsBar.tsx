import React from 'react';
import { QuizIcon } from './icons/QuizIcon';
import { LanguageIcon } from './icons/LanguageIcon';
import { ExportIcon } from './icons/ExportIcon';

interface ActionsBarProps {
    onStartQuiz: () => void;
    onTranslate: () => void;
    onExport: () => void;
    onReset: () => void;
    isTranslating: boolean;
    isTranslated: boolean;
}

const ActionsBar: React.FC<ActionsBarProps> = ({ onStartQuiz, onTranslate, onExport, onReset, isTranslating, isTranslated }) => {
    return (
        <div className="bg-gray-800/60 backdrop-blur-sm border border-gray-700 rounded-xl p-3 mb-6 flex flex-wrap items-center justify-center gap-3">
            <button
                onClick={onStartQuiz}
                className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 px-4 rounded-lg transition-all transform hover:scale-105"
            >
                <QuizIcon className="w-5 h-5" />
                <span>ابدأ الاختبار</span>
            </button>
            <button
                onClick={onTranslate}
                disabled={isTranslating}
                className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2 px-4 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <LanguageIcon className="w-5 h-5" />
                {isTranslating ? 'جاري الترجمة...' : (isTranslated ? 'عرض الأصل (الإنجليزية)' : 'ترجمة للعربية')}
            </button>
            <button
                onClick={onExport}
                className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition-all transform hover:scale-105"
            >
                <ExportIcon className="w-5 h-5" />
                <span>تصدير (PDF)</span>
            </button>
             <button
                onClick={onReset}
                className="flex items-center gap-2 bg-red-600/80 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-all transform hover:scale-105"
            >
                <span>ملف جديد</span>
            </button>
        </div>
    );
};

export default ActionsBar;