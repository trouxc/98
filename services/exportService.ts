import { Question } from '../types';
import { amiriFontBase64 } from './AmiriFont';

declare const jspdf: any;

export const exportQuestionsAsPdf = (questions: Question[], fileName: string): void => {
  const { jsPDF } = jspdf;
  const doc = new jsPDF();

  const isEnglish = !questions[0]?.question.match(/[\u0600-\u06FF]/);
  
  // Add Amiri font for Arabic support
  doc.addFileToVFS('Amiri-Regular.ttf', amiriFontBase64);
  doc.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
  
  if (!isEnglish) {
    doc.setFont('Amiri');
    doc.setR2L(true);
  }

  const margin = 15;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const usableWidth = pageWidth - 2 * margin;
  let y = margin;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const title = `Questions from: ${fileName.replace(/\.pdf$/i, '')}`;
  doc.setFontSize(18);
  checkPageBreak(10);
  doc.text(title, pageWidth / 2, y, { align: 'center' });
  y += 15;

  doc.setFontSize(12);
  questions.forEach((q, index) => {
    checkPageBreak(40);

    const questionPrefix = isEnglish ? `Question ${index + 1}:` : `السؤال ${index + 1}:`;
    const questionText = `${questionPrefix} ${q.question}`;
    const questionLines = doc.splitTextToSize(questionText, usableWidth);
    
    checkPageBreak(questionLines.length * 7);
    doc.setFont(undefined, 'bold');
    doc.text(questionLines, isEnglish ? margin : pageWidth - margin, y, { align: isEnglish ? 'left' : 'right' });
    doc.setFont(undefined, 'normal');
    y += questionLines.length * 7 + 5;

    q.options.forEach(opt => {
        const optionText = `- ${opt}`;
        const optionLines = doc.splitTextToSize(optionText, usableWidth - 5);
        checkPageBreak(optionLines.length * 6);
        doc.text(optionLines, isEnglish ? margin + 5 : pageWidth - margin - 5, y, { align: isEnglish ? 'left' : 'right' });
        y += optionLines.length * 6;
    });
    
    y += 5;

    const answerPrefix = isEnglish ? `Correct Answer:` : `الإجابة الصحيحة:`;
    const answerText = `${answerPrefix} ${q.correctAnswer}`;
    
    checkPageBreak(7);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(3, 105, 161); // Tailwind's cyan-700
    doc.text(answerText, isEnglish ? margin : pageWidth - margin, y, { align: isEnglish ? 'left' : 'right' });
    doc.setTextColor(0, 0, 0);
    doc.setFont(undefined, 'normal');
    y += 7;

    if (index < questions.length - 1) {
        y += 10;
        checkPageBreak(10);
        doc.setDrawColor(200);
        doc.line(margin, y, pageWidth - margin, y);
        y += 10;
    }
  });
  
  doc.setR2L(false); // Reset for saving
  doc.save(`questions-${fileName.replace(/\.pdf$/i, '')}.pdf`);
};