import React, { useState, useCallback } from 'react';
import { Question } from './types';
import { extractTextFromPdf } from './services/pdfService';
import { generateMcqsFromText, translateQuestions } from './services/geminiService';
import { exportQuestionsAsPdf } from './services/exportService';
import FileUpload from './components/FileUpload';
import QuestionCard from './components/QuestionCard';
import Loader from './components/Loader';
import Settings from './components/Settings';
import ActionsBar from './components/ActionsBar';
import Quiz from './components/Quiz';
import { SparklesIcon } from './components/icons/SparklesIcon';

const App: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [originalQuestions, setOriginalQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [progressMessage, setProgressMessage] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [numQuestions, setNumQuestions] = useState<number>(10);
  const [isQuizMode, setQuizMode] = useState<boolean>(false);
  const [isTranslated, setIsTranslated] = useState<boolean>(false);

  const handleFileChange = useCallback(async (file: File) => {
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setQuestions([]);
    setOriginalQuestions([]);
    setIsTranslated(false);
    setFileName(file.name);

    try {
      setProgressMessage('...جاري استخلاص النص من ملف PDF');
      const text = await extractTextFromPdf(file);
      if (text.trim().length < 100) {
        setError('لا يحتوي ملف PDF على نص كافٍ لإنشاء أسئلة. يرجى استخدام ملف أطول.');
        setIsLoading(false);
        return;
      }

      setProgressMessage(`...جاري إنشاء ${numQuestions} أسئلة باستخدام الذكاء الاصطناعي`);
      const generatedQuestions = await generateMcqsFromText(text, numQuestions);
      setQuestions(generatedQuestions);
      setOriginalQuestions(generatedQuestions);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
      setProgressMessage('');
    }
  }, [numQuestions]);
  
  const resetState = () => {
    setQuestions([]);
    setOriginalQuestions([]);
    setError(null);
    setFileName('');
    setIsLoading(false);
    setProgressMessage('');
    setQuizMode(false);
    setIsTranslated(false);
  };

  const handleTranslate = async () => {
    if (isTranslated) {
        setQuestions(originalQuestions);
        setIsTranslated(false);
        return;
    }
    
    setIsTranslating(true);
    setError(null);
    try {
        const translated = await translateQuestions(originalQuestions);
        setQuestions(translated);
        setIsTranslated(true);
    } catch (e: any) {
        console.error(e);
        setError(e.message || 'فشلت ترجمة الأسئلة. يرجى المحاولة مرة أخرى.');
    } finally {
        setIsTranslating(false);
    }
  };

  const handleExport = () => {
    exportQuestionsAsPdf(questions, fileName);
  };


  const renderContent = () => {
    if (isLoading) {
      return <Loader message={progressMessage} />;
    }

    if (error) {
      const [errorTitle, ...errorMessageParts] = error.split(':');
      const errorMessageDetail = errorMessageParts.join(':').trim();

      return (
        <div className="text-center p-8 bg-gray-800 rounded-lg border border-red-500/50" role="alert">
          <h3 className="text-xl font-semibold text-red-400 mb-3">{errorTitle || 'حدث خطأ'}</h3>
          {errorMessageDetail ? (
             <p className="text-gray-300 mb-4 whitespace-pre-line">{errorMessageDetail}</p>
          ) : (
            <p className="text-gray-300 mb-4">{error}</p>
          )}
          <button
            onClick={resetState}
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg transition-colors mt-4"
          >
            حاول مرة أخرى
          </button>
        </div>
      );
    }

    if (questions.length > 0) {
        if (isQuizMode) {
            return <Quiz questions={questions} onFinishQuiz={() => setQuizMode(false)} />;
        }
      return (
        <div className="space-y-6">
            <ActionsBar
                onStartQuiz={() => setQuizMode(true)}
                onTranslate={handleTranslate}
                onExport={handleExport}
                onReset={resetState}
                isTranslating={isTranslating}
                isTranslated={isTranslated}
            />
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-4 text-center">
            <h2 className="text-xl font-semibold text-gray-200">
              تم إنشاء <span className="text-cyan-400">{questions.length}</span> أسئلة من: <span className="font-mono">{fileName}</span>
            </h2>
          </div>
          {questions.map((q, index) => (
            <QuestionCard key={index} question={q} index={index} />
          ))}
        </div>
      );
    }
    
    return (
        <>
            <Settings numQuestions={numQuestions} onNumQuestionsChange={setNumQuestions} disabled={isLoading} />
            <FileUpload onFileSelect={handleFileChange} disabled={isLoading} />
        </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <SparklesIcon className="w-8 h-8 text-cyan-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-teal-500 text-transparent bg-clip-text">
              محول PDF إلى أسئلة
            </h1>
          </div>
          <p className="text-gray-400 text-lg">
            حوّل موادك الدراسية فورًا إلى اختبارات من متعدد الخيارات (MCQ)
          </p>
        </header>

        <main>
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
