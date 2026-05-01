import React, { useState } from 'react';
import { Menu, X, Play, RefreshCw, Trophy, CheckCircle2, XCircle } from 'lucide-react';
import { quizData } from './data';

type Question = typeof quizData[0];

const STORAGE_KEY = 'thoracic_anatomy_progress';

const loadInitialState = () => {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      return JSON.parse(savedState);
    }
  } catch (e) {
    console.error(e);
  }
  return null;
};

export default function App() {
  const initialState = React.useMemo(() => loadInitialState(), []);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(initialState?.currentQuestionIndex ?? 0);
  const [score, setScore] = useState(initialState?.score ?? 0);
  const [answeredMap, setAnsweredMap] = useState<Record<number, { selected: string, isCorrect: boolean }>>(initialState?.answeredMap ?? {});
  const [quizStarted, setQuizStarted] = useState(initialState?.quizStarted ?? false);
  const [quizFinished, setQuizFinished] = useState(initialState?.quizFinished ?? false);
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>(initialState?.shuffledQuestions ?? []);
  
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(() => {
     if (initialState && initialState.quizStarted && initialState.shuffledQuestions.length > 0) {
       const q = initialState.shuffledQuestions[initialState.currentQuestionIndex];
       if (initialState.answeredMap[q?.id]) {
         return initialState.answeredMap[q.id].selected;
       }
     }
     return null;
  });
  
  const [isAnswered, setIsAnswered] = useState<boolean>(() => {
     if (initialState && initialState.quizStarted && initialState.shuffledQuestions.length > 0) {
       const q = initialState.shuffledQuestions[initialState.currentQuestionIndex];
       return !!initialState.answeredMap[q?.id];
     }
     return false;
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const question = quizStarted ? shuffledQuestions[currentQuestionIndex] : quizData[0];
  const totalQuestions = quizData.length;

  React.useEffect(() => {
    if (quizStarted || quizFinished) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        currentQuestionIndex,
        score,
        answeredMap,
        quizStarted,
        quizFinished,
        shuffledQuestions
      }));
    }
  }, [currentQuestionIndex, score, answeredMap, quizStarted, quizFinished, shuffledQuestions]);

  const shuffleArray = <T,>(array: T[]) => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  const handleStart = () => {
    setShuffledQuestions(shuffleArray(quizData));
    setQuizStarted(true);
  };

  const handleOptionSelect = (optionIndex: number) => {
    if (isAnswered) return;
    
    const optionLetter = String.fromCharCode(65 + optionIndex);
    setSelectedAnswer(optionLetter);
    setIsAnswered(true);
    
    const isCorrect = optionLetter === question.answer;
    if (isCorrect) setScore(prev => prev + 1);
    
    setAnsweredMap(prev => ({
      ...prev,
      [question.id]: { selected: optionLetter, isCorrect }
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      const prevAnswer = answeredMap[shuffledQuestions[currentQuestionIndex + 1].id];
      if (prevAnswer) {
        setSelectedAnswer(prevAnswer.selected);
        setIsAnswered(true);
      } else {
        setSelectedAnswer(null);
        setIsAnswered(false);
      }
    } else {
      setQuizFinished(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      const prevAnswer = answeredMap[shuffledQuestions[currentQuestionIndex - 1].id];
      if (prevAnswer) {
        setSelectedAnswer(prevAnswer.selected);
        setIsAnswered(true);
      } else {
        setSelectedAnswer(null);
        setIsAnswered(false);
      }
    }
  };

  const jumpToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
    const prevAnswer = answeredMap[shuffledQuestions[index].id];
    if (prevAnswer) {
      setSelectedAnswer(prevAnswer.selected);
      setIsAnswered(true);
    } else {
      setSelectedAnswer(null);
      setIsAnswered(false);
    }
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setAnsweredMap({});
    setQuizStarted(false);
    setQuizFinished(false);
    setShuffledQuestions([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  if (!quizStarted) {
    return (
      <div className="min-h-screen grid-bg flex flex-col items-center justify-center p-4">
        <div className="card-blur max-w-2xl w-full rounded-2xl p-8 md:p-12 text-center relative overflow-hidden">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse absolute top-6 left-6"></div>
          <h1 className="text-3xl md:text-5xl font-black text-white mb-4 tracking-tight">THORACIC ANATOMY</h1>
          <p className="text-blue-500 font-bold tracking-widest text-xs uppercase mb-8">Medical Academic Simulation</p>
          <div className="space-y-4 text-white/50 text-sm font-light leading-relaxed mb-12 text-left">
            <p>This interactive assessment is designed to test your precise anatomical knowledge of the Mediastinum, Thoracic Wall, Diaphragm, and Trachea.</p>
            <p>Beware of intentional distractors and academic phrasing.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
            <div className="border border-white/10 bg-white/5 rounded-xl p-6 text-left">
              <div className="text-3xl font-black text-white mb-2">100</div>
              <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Total Questions</div>
            </div>
            <div className="border border-white/10 bg-white/5 rounded-xl p-6 text-left">
              <div className="text-3xl font-black text-white mb-2">5</div>
              <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Major Sections</div>
            </div>
          </div>
          <button 
            onClick={handleStart}
            className="option-btn w-full py-5 rounded-xl font-bold uppercase tracking-widest text-xs text-white hover:bg-white/10 flex items-center justify-center gap-3 group"
          >
            <Play className="w-4 h-4" />
            Commence Live Exam
          </button>
        </div>
      </div>
    );
  }

  if (quizFinished) {
    const percentage = Math.round((score / totalQuestions) * 100);
    let message = "";
    if (percentage >= 90) message = "AESTHETIC & LOGICAL SYNTHESIS COMPLETE. OUTSTANDING MASTERY.";
    else if (percentage >= 75) message = "SATISFACTORY STRUCTURAL RECALL. SOLID GRASP.";
    else if (percentage >= 60) message = "MARGINAL INTEGRITY DETECTED. REVIEW REQUIRED.";
    else message = "CRITICAL KNOWLEDGE DECAY. RE-SIMULATION ADVISED.";

    return (
      <div className="min-h-screen grid-bg flex flex-col items-center justify-center p-4">
        <div className="card-blur max-w-2xl w-full rounded-2xl p-8 md:p-12 text-center">
          <Trophy className={`w-16 h-16 mx-auto mb-8 ${percentage >= 75 ? 'text-blue-500' : 'text-white/20'}`} />
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tighter">ASSESSMENT LOGGED</h2>
          <p className="text-[10px] md:text-xs tracking-[0.2em] uppercase text-white/40 mb-12 flex justify-center text-center">{message}</p>
          
          <div className="flex justify-center items-end gap-2 mb-8">
            <span className="text-7xl font-black text-blue-500 leading-none">{score}</span>
            <span className="text-2xl font-light text-white/30 mb-2">/ {totalQuestions}</span>
          </div>
          
          <div className="w-full bg-white/5 rounded-full h-1.5 mb-12 overflow-hidden border border-white/10">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${percentage >= 75 ? 'bg-blue-500' : 'bg-white/40'}`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
          
          <button 
            onClick={resetQuiz}
            className="option-btn px-8 py-4 rounded-xl font-bold uppercase tracking-widest text-xs text-white flex items-center justify-center gap-3 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            Re-Initialize
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full grid-bg flex flex-col relative overflow-hidden">
      {/* Top Navbar */}
      <nav className="h-16 flex items-center justify-between px-4 md:px-8 border-b border-white/10 shrink-0 bg-slate-950/50 backdrop-blur z-20">
        <div className="flex items-center gap-4">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse shrink-0"></div>
          <span className="text-xs font-bold tracking-[0.2em] uppercase text-white/60">Live Exam: Thoracic Anatomy</span>
        </div>
        <button 
          onClick={resetQuiz}
          className="px-4 py-1.5 border border-white/20 text-[10px] tracking-tighter uppercase hover:bg-white hover:text-slate-900 transition-colors shrink-0"
        >
          Review Answer Key
        </button>
      </nav>

      {/* Middle Area */}
      <div className="flex-1 flex overflow-hidden relative">
      
        {/* Overlay for mobile sidebar */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/80 z-30 lg:hidden backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside className={`w-64 border-r border-white/10 p-6 flex flex-col gap-6 shrink-0 bg-[#0F172A] z-40 transition-transform duration-300 absolute lg:relative h-full ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <div className="flex justify-between items-center lg:hidden mb-4">
            <span className="text-[10px] uppercase tracking-widest text-white/40">Navigation</span>
            <button onClick={() => setIsSidebarOpen(false)} className="text-white/60 hover:text-white"><X className="w-5 h-5"/></button>
          </div>
          <div className="space-y-1 mb-6 shrink-0">
            <p className="text-[10px] uppercase tracking-widest text-white/40 mb-2">Exam Progress</p>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 transition-all" style={{ width: `${(Object.keys(answeredMap).length / totalQuestions) * 100}%` }}></div>
            </div>
            <p className="text-[10px] text-right mt-1 text-white/40">{Object.keys(answeredMap).length} of {totalQuestions} Answered</p>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            <div className="grid grid-cols-5 gap-2">
              {shuffledQuestions.map((q, qIndex) => {
                const isCurrent = currentQuestionIndex === qIndex;
                const answerState = answeredMap[q.id];
                
                let gridClasses = "aspect-square rounded flex items-center justify-center text-[10px] font-bold border transition-colors cursor-pointer ";
                if (answerState) {
                  gridClasses += answerState.isCorrect 
                    ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400" 
                    : "border-red-500/50 bg-red-500/10 text-red-400";
                } else if (isCurrent) {
                  gridClasses += "border-blue-500 bg-blue-500/20 text-blue-400";
                } else {
                  gridClasses += "border-white/10 bg-white/5 text-white/40 hover:bg-white/10";
                }

                return (
                  <div key={q.id} onClick={() => jumpToQuestion(qIndex)} className={gridClasses}>
                    {String(qIndex + 1).padStart(2, '0')}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="pt-4 border-t border-white/10 mt-6 lg:block hidden shrink-0">
            <p className="text-[10px] leading-relaxed text-white/30 italic">Note: Questions are formulated in English to match academic standards. Use of "trick" distractors is intentional.</p>
          </div>
        </aside>

        {/* Main Question Area */}
        <main className="flex-1 relative flex flex-col pb-24 md:pb-0 overflow-y-auto w-full custom-scrollbar">
          <button className="lg:hidden absolute top-4 left-4 z-20 p-2 text-white/60 bg-white/5 rounded-md border border-white/10" onClick={() => setIsSidebarOpen(true)}>
            <Menu className="w-5 h-5"/>
          </button>

          <div className="question-number">{String(currentQuestionIndex + 1).padStart(2, '0')}</div>
          
          <div className="relative z-10 flex-1 flex flex-col justify-center px-6 py-20 md:p-16 max-w-4xl mx-auto w-full">
            <div className="space-y-12 w-full">
              <div className="space-y-4">
                <span className="text-blue-500 font-bold tracking-widest text-[10px] md:text-xs uppercase">Question {currentQuestionIndex + 1} of {totalQuestions}</span>
                <h1 className="text-2xl md:text-3xl font-light leading-snug">{question.text}</h1>
              </div>

              <div className="grid grid-cols-1 gap-3 max-w-xl">
                {question.options.map((option, idx) => {
                  const optLetter = String.fromCharCode(65 + idx);
                  const isSelected = selectedAnswer === optLetter;
                  const isCorrectOption = question.answer === optLetter;
                  
                  let optionClasses = "option-btn p-4 md:p-5 text-left rounded-xl flex items-center gap-4 md:gap-6 group ";
                  let letterClasses = "w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-xs transition-all shrink-0 font-bold ";
                  
                  if (isAnswered) {
                    if (isSelected && isCorrectOption) {
                      optionClasses += "bg-[#3B82F6] border-[#60A5FA] text-white ";
                      letterClasses += "border-white bg-white text-blue-600 ";
                    } else if (isSelected && !isCorrectOption) {
                      optionClasses += "bg-red-900/30 border-red-500/50 text-white ";
                      letterClasses += "border-red-500 bg-red-500 text-white ";
                    } else if (isCorrectOption) {
                       optionClasses += "bg-emerald-900/30 border-emerald-500/50 text-emerald-100 shadow-[0_0_15px_rgba(16,185,129,0.15)] ";
                       letterClasses += "border-emerald-500 bg-emerald-500 text-white ";
                    } else {
                      optionClasses += "opacity-30 ";
                      letterClasses += "group-hover:bg-transparent group-hover:text-inherit ";
                    }
                  } else if (isSelected) {
                    // Implicitly handled
                  } else {
                    letterClasses += "group-hover:bg-white group-hover:text-black ";
                  }

                  return (
                    <button
                      key={idx}
                      disabled={isAnswered}
                      onClick={() => handleOptionSelect(idx)}
                      className={optionClasses}
                    >
                      <span className={letterClasses}>{optLetter}</span>
                      <span className="text-sm md:text-lg font-light leading-relaxed">{option}</span>
                      
                      {isAnswered && isCorrectOption && <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-emerald-400 shrink-0 ml-auto opacity-70" />}
                      {isAnswered && isSelected && !isCorrectOption && <XCircle className="w-5 h-5 md:w-6 md:h-6 text-red-400 shrink-0 ml-auto opacity-70" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="fixed md:absolute bottom-0 md:bottom-12 left-0 right-0 md:left-auto md:right-12 flex gap-2 md:gap-4 p-4 md:p-0 bg-[#0F172A]/90 md:bg-transparent backdrop-blur md:backdrop-blur-none border-t border-white/10 md:border-none z-20">
            <button
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
              className="flex-1 md:flex-none px-6 md:px-8 py-3 md:py-4 bg-white/5 border border-white/10 text-white/40 text-[10px] md:text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={handleNext}
              className={`flex-1 md:flex-none px-6 md:px-8 py-3 md:py-4 text-[10px] md:text-xs font-bold uppercase tracking-widest shadow-lg transition-all ${
                isAnswered || currentQuestionIndex === totalQuestions - 1
                ? 'bg-blue-600 text-white shadow-blue-500/20 hover:bg-blue-500'
                : 'bg-white/5 text-white/30 border border-white/10 cursor-not-allowed'
              }`}
            >
              {currentQuestionIndex === totalQuestions - 1 ? 'End Exam' : 'Next Question'}
            </button>
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="hidden h-12 border-t border-white/10 bg-slate-950/50 lg:flex items-center justify-between px-8 text-[10px] text-white/30 uppercase tracking-[0.3em] shrink-0 z-20 relative">
        <div>Anatomical Analysis: Mediastinum, Thoracic Wall, Diaphragm, Trachea</div>
        <div>Medical Academic Simulation v2.4.0</div>
      </footer>
    </div>
  );
}
