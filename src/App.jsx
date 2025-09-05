import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, XCircle, RotateCcw, Play } from 'lucide-react';

const QuizApp = () => {
  // State management
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [userAnswers, setUserAnswers] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const [timerActive, setTimerActive] = useState(false);
  const [difficulty, setDifficulty] = useState('medium');
  const [quizStarted, setQuizStarted] = useState(false);
  const [highScores, setHighScores] = useState([]);

  // Load saved scores from memory on component mount
  useEffect(() => {
    const savedScores = JSON.parse(localStorage?.getItem('quizTopScores') || '[]');
    setHighScores(savedScores);
  }, []);

  // Timer countdown effect
  useEffect(() => {
    if (timerActive && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && timerActive) {
      handleTimeExpired();
    }
  }, [timeLeft, timerActive]);

  // Fetch trivia questions from Open Trivia DB
  const fetchQuestions = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `https://opentdb.com/api.php?amount=10&difficulty=${difficulty}&type=multiple`
      );
      
      if (!response.ok) throw new Error('Unable to load trivia questions');
      
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        const processedQuestions = data.results.map((q, index) => ({
          id: index + 1,
          question: decodeHtmlEntities(q.question),
          correctAnswer: decodeHtmlEntities(q.correct_answer),
          options: randomizeArray([
            decodeHtmlEntities(q.correct_answer),
            ...q.incorrect_answers.map(decodeHtmlEntities)
          ])
        }));
        setQuestions(processedQuestions);
        setQuizStarted(true);
        setTimerActive(true);
      } else {
        throw new Error('No trivia questions available');
      }
    } catch (err) {
      setError(`Couldn't fetch online questions: ${err.message}`);
      // Use backup questions
      loadBackupQuestions();
    } finally {
      setLoading(false);
    }
  };

  // Backup local questions
  const loadBackupQuestions = () => {
    const backupQuestions = [
      {
        id: 1,
        question: "Which city serves as the capital of France?",
        correctAnswer: "Paris",
        options: ["London", "Berlin", "Paris", "Madrid"]
      },
      {
        id: 2,
        question: "Which planet is commonly called the Red Planet?",
        correctAnswer: "Mars",
        options: ["Venus", "Mars", "Jupiter", "Saturn"]
      },
      {
        id: 3,
        question: "What's the result of 2 + 2?",
        correctAnswer: "4",
        options: ["3", "4", "5", "6"]
      },
      {
        id: 4,
        question: "Who created the famous painting Mona Lisa?",
        correctAnswer: "Leonardo da Vinci",
        options: ["Michelangelo", "Leonardo da Vinci", "Picasso", "Van Gogh"]
      },
      {
        id: 5,
        question: "Which is the world's largest ocean?",
        correctAnswer: "Pacific Ocean",
        options: ["Atlantic Ocean", "Indian Ocean", "Pacific Ocean", "Arctic Ocean"]
      }
    ];
    setQuestions(backupQuestions);
    setQuizStarted(true);
    setTimerActive(true);
  };

  // Utility functions
  const decodeHtmlEntities = (html) => {
    const element = document.createElement('textarea');
    element.innerHTML = html;
    return element.value;
  };

  const randomizeArray = (array) => {
    const randomized = [...array];
    for (let i = randomized.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [randomized[i], randomized[j]] = [randomized[j], randomized[i]];
    }
    return randomized;
  };

  // Event handlers
  const handleAnswerSelect = (answer) => {
    if (!timerActive) return;
    setSelectedAnswer(answer);
  };

  const handleNext = () => {
    if (!selectedAnswer) return;
    
    const answerRecord = {
      questionId: questions[currentQuestionIndex].id,
      question: questions[currentQuestionIndex].question,
      selectedAnswer,
      correctAnswer: questions[currentQuestionIndex].correctAnswer,
      isCorrect: selectedAnswer === questions[currentQuestionIndex].correctAnswer
    };
    
    setUserAnswers([...userAnswers, answerRecord]);
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer('');
      setTimeLeft(30);
    } else {
      completeQuiz([...userAnswers, answerRecord]);
    }
  };

  const handleTimeExpired = () => {
    const timeoutAnswer = {
      questionId: questions[currentQuestionIndex].id,
      question: questions[currentQuestionIndex].question,
      selectedAnswer: selectedAnswer || 'Time expired',
      correctAnswer: questions[currentQuestionIndex].correctAnswer,
      isCorrect: false
    };
    
    setUserAnswers([...userAnswers, timeoutAnswer]);
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer('');
      setTimeLeft(30);
    } else {
      completeQuiz([...userAnswers, timeoutAnswer]);
    }
  };

  const completeQuiz = (allAnswers) => {
    setTimerActive(false);
    setShowResults(true);
    
    const finalScore = allAnswers.filter(answer => answer.isCorrect).length;
    const scoreRecord = {
      score: finalScore,
      total: questions.length,
      date: new Date().toLocaleDateString(),
      difficulty
    };
    
    const updatedScores = [...highScores, scoreRecord]
      .sort((a, b) => (b.score / b.total) - (a.score / a.total))
      .slice(0, 5);
    
    setHighScores(updatedScores);
    // Save to memory (localStorage simulation)
    try {
      localStorage?.setItem('quizTopScores', JSON.stringify(updatedScores));
    } catch (e) {
      // Handle storage unavailability
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setUserAnswers([]);
    setShowResults(false);
    setTimeLeft(30);
    setTimerActive(false);
    setQuizStarted(false);
    setQuestions([]);
  };

  const currentQuestion = questions[currentQuestionIndex];
  const currentScore = userAnswers.filter(answer => answer.isCorrect).length;

  // Welcome screen
  if (!quizStarted && questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 p-4 w-screen flex items-center justify-center">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-8 text-center border border-gray-100">
            <div className="mb-8">
              <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                <Play className="w-10 h-10 text-purple-600" />
              </div>
              <h1 className="text-4xl font-bold text-gray-800 mb-4 tracking-tight">Knowledge Arena</h1>
              <p className="text-gray-600 text-lg">Challenge yourself with our engaging trivia experience!</p>
            </div>
            
            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Choose Your Challenge Level
              </label>
              <div className="flex justify-center gap-4 flex-wrap">
                {['easy', 'medium', 'hard'].map((level) => (
                  <button
                    key={level}
                    onClick={() => setDifficulty(level)}
                    className={`px-6 py-3 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                      difficulty === level
                        ? 'bg-purple-600 text-white shadow-xl'
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100 shadow-md'
                    }`}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {highScores.length > 0 && (
              <div className="mb-8 p-6 bg-gradient-to-r from-gray-50 to-purple-50 rounded-2xl">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Top Performances</h3>
                <div className="space-y-2">
                  {highScores.slice(0, 3).map((score, index) => (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">
                        {score.date} ({score.difficulty})
                      </span>
                      <span className="font-bold text-purple-700">
                        {score.score}/{score.total}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {error && (
              <div className="mb-6 p-4 bg-orange-100 border border-orange-200 rounded-2xl">
                <p className="text-orange-800">{error}</p>
                <p className="text-sm text-orange-600 mt-1">Using offline questions instead...</p>
              </div>
            )}

            <button
              onClick={fetchQuestions}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 disabled:transform-none shadow-lg"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Preparing Quiz...
                </span>
              ) : (
                'Begin Challenge'
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Results display
  if (showResults) {
    const percentage = Math.round((currentScore / questions.length) * 100);
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 p-4 w-screen flex items-center justify-center">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
            <div className="text-center mb-8">
              <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner ${
                percentage >= 70 ? 'bg-emerald-100' : percentage >= 50 ? 'bg-amber-100' : 'bg-rose-100'
              }`}>
                {percentage >= 70 ? (
                  <CheckCircle className="w-12 h-12 text-emerald-600" />
                ) : (
                  <XCircle className="w-12 h-12 text-rose-600" />
                )}
              </div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">Challenge Complete!</h1>
              <p className="text-2xl font-bold text-purple-600">
                Final Score: {currentScore}/{questions.length} ({percentage}%)
              </p>
            </div>

            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Answer Breakdown</h2>
              {userAnswers.map((answer, index) => (
                <div key={index} className="border border-gray-100 rounded-2xl p-6 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
                      answer.isCorrect ? 'bg-emerald-100' : 'bg-rose-100'
                    }`}>
                      {answer.isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800 mb-3">
                        Question {index + 1}: {answer.question}
                      </h3>
                      <div className="space-y-2 text-sm">
                        <p>
                          <span className="font-semibold text-gray-600">Your response:</span>{' '}
                          <span className={answer.isCorrect ? 'text-emerald-700' : 'text-rose-700'}>
                            {answer.selectedAnswer}
                          </span>
                        </p>
                        {!answer.isCorrect && (
                          <p>
                            <span className="font-semibold text-gray-600">Correct response:</span>{' '}
                            <span className="text-emerald-700">{answer.correctAnswer}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-8">
              <button
                onClick={resetQuiz}
                className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 flex items-center gap-2 mx-auto shadow-lg"
              >
                <RotateCcw className="w-5 h-5" />
                Try Another Challenge
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 flex items-center justify-center p-4 w-screen">
        <div className="text-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-base sm:text-lg text-gray-600">Preparing your challenge...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 p-4 flex items-center justify-center w-screen">
      <div className="w-full max-w-3xl mx-auto">
        {/* Progress indicator */}
        <div className="bg-white rounded-2xl shadow-md p-3 sm:p-4 mb-4 sm:mb-6 border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs sm:text-sm font-semibold text-gray-600">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <div className="flex items-center gap-2">
              <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
              <span className={`text-xs sm:text-sm font-bold ${
                timeLeft <= 10 ? 'text-rose-600' : 'text-gray-600'
              }`}>
                {timeLeft}s
              </span>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 sm:h-3">
            <div
              className="bg-purple-600 h-2 sm:h-3 rounded-full transition-all duration-500"
              style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Question display */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 border border-gray-100">
          <div className="mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6 leading-relaxed" 
                dangerouslySetInnerHTML={{ __html: currentQuestion.question }}>
            </h2>
            
            <div className="space-y-3 sm:space-y-4">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(option)}
                  disabled={!timerActive}
                  className={`w-full p-3 sm:p-4 text-left border-2 rounded-2xl font-semibold transition-all duration-300 text-sm sm:text-base transform hover:scale-102 ${
                    selectedAnswer === option
                      ? 'border-purple-600 bg-purple-50 text-purple-800 shadow-lg'
                      : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-purple-300 hover:bg-purple-50 shadow-sm'
                  } ${!timerActive ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <span className="flex items-center gap-2 sm:gap-3">
                    <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      selectedAnswer === option
                        ? 'border-purple-600 bg-purple-600 text-white'
                        : 'border-gray-400'
                    }`}>
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="break-words">{option}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Navigation controls */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-xs sm:text-sm text-gray-500 order-2 sm:order-1">
              Current Score: {currentScore}/{currentQuestionIndex}
            </div>
            <button
              onClick={handleNext}
              disabled={!selectedAnswer || !timerActive}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white px-6 py-3 rounded-2xl font-bold transition-all duration-300 disabled:cursor-not-allowed w-full sm:w-auto text-sm sm:text-base order-1 sm:order-2 shadow-lg transform hover:scale-105 disabled:transform-none"
            >
              {currentQuestionIndex === questions.length - 1 ? 'Complete Challenge' : 'Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizApp;