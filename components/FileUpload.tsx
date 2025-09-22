
import React, { useCallback, useState } from 'react';
import { DocumentIcon } from './icons/DocumentIcon';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  disabled: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((files: FileList | null) => {
    if (files && files.length > 0) {
      if (files[0].type === 'application/pdf') {
        onFileSelect(files[0]);
      } else {
        alert('يرجى اختيار ملف PDF فقط.');
      }
    }
  }, [onFileSelect]);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFile(e.dataTransfer.files);
  };
  
  const handleClick = () => {
    document.getElementById('file-input')?.click();
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center w-full max-w-2xl p-10 mx-auto text-center border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 ${
        isDragging ? 'border-cyan-400 bg-gray-800' : 'border-gray-600 hover:border-gray-500'
      } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={!disabled ? handleClick : undefined}
    >
      <input
        type="file"
        id="file-input"
        className="hidden"
        accept=".pdf"
        onChange={(e) => handleFile(e.target.files)}
        disabled={disabled}
      />
        <DocumentIcon className="w-16 h-16 mb-4 text-gray-500"/>
        <p className="text-xl font-semibold text-gray-300">
            اسحب وأفلت ملف PDF هنا
        </p>
        <p className="text-gray-500 mt-1">أو <span className="font-semibold text-cyan-400">انقر للاختيار</span></p>
        <p className="mt-4 text-xs text-gray-600">
            سيتم معالجة الملف محليًا في متصفحك. لا يتم تحميل أي بيانات.
        </p>
    </div>
  );
};

export default FileUpload;
