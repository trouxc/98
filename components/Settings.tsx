import React from 'react';

interface SettingsProps {
    numQuestions: number;
    onNumQuestionsChange: (value: number) => void;
    disabled: boolean;
}

const Settings: React.FC<SettingsProps> = ({ numQuestions, onNumQuestionsChange, disabled }) => {
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = parseInt(e.target.value, 10);
        if (isNaN(value)) value = 1;
        if (value > 20) value = 20;
        if (value < 1) value = 1;
        onNumQuestionsChange(value);
    };

    return (
        <div className="max-w-md mx-auto mb-6 bg-gray-800/50 p-4 rounded-lg flex items-center justify-between">
            <label htmlFor="num-questions" className="font-semibold text-gray-300">
                عدد الأسئلة المطلوب:
            </label>
            <input
                type="number"
                id="num-questions"
                value={numQuestions}
                onChange={handleChange}
                min="1"
                max="20"
                disabled={disabled}
                className="w-24 bg-gray-700 border border-gray-600 text-white text-center font-bold rounded-md p-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition"
                aria-label="Number of questions to generate"
            />
        </div>
    );
};

export default Settings;
