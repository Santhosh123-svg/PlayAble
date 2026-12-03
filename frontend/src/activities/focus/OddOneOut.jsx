
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  Trophy,
  Clock,
  CheckCircle,
  XCircle,
  Lightbulb,
  RotateCcw,
  Star,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const questionSets = {
  Easy: [
    {
      question: "Find the fruit that does not belong.",
      items: ["🍎", "🍌", "🍇", "🚗"],
      answer: 3,
      explanation: "Car is a vehicle. The others are fruits.",
    },
    {
      question: "Find the animal that does not belong.",
      items: ["🐶", "🐱", "🐰", "🍕"],
      answer: 3,
      explanation: "Pizza is food. The others are animals.",
    },
    {
      question: "Find the object that does not belong.",
      items: ["✏️", "🖊️", "📏", "🐘"],
      answer: 3,
      explanation: "Elephant is an animal. The others are stationery.",
    },
  ],

  Medium: [
    {
      question: "Find the vehicle that does not belong.",
      items: ["🚗", "🚌", "🚕", "🍓", "🚙"],
      answer: 3,
      explanation: "Strawberry is a fruit. The others are vehicles.",
    },
    {
      question: "Find the bird that does not belong.",
      items: ["🦜", "🦉", "🐦", "🐠", "🦅"],
      answer: 3,
      explanation: "Fish lives in water. The others are birds.",
    },
    {
      question: "Find the shape that does not belong.",
      items: ["🔴", "🟢", "🔵", "⭐", "🍋"],
      answer: 4,
      explanation: "Lemon is a fruit. The others are shapes.",
    },
    {
      question: "Find the item that does not belong.",
      items: ["🌞", "🌙", "⭐", "☁️", "🍔"],
      answer: 4,
      explanation: "Burger is food. The others are sky objects.",
    },
    {
      question: "Find the musical instrument that does not belong.",
      items: ["🎸", "🎹", "🥁", "🎺", "⚽"],
      answer: 4,
      explanation: "Football is a sport item. The others are instruments.",
    },
  ],

  Hard: [
    {
      question: "Find the item that does not belong.",
      items: ["🌹", "🌻", "🌷", "🌳", "🌼", "🚲"],
      answer: 5,
      explanation: "Bicycle is a vehicle. The others are plants.",
    },
    {
      question: "Find the item that does not belong.",
      items: ["🥕", "🥦", "🥒", "🍅", "🍉", "🐢"],
      answer: 5,
      explanation: "Turtle is an animal. The others are vegetables or fruits.",
    },
    {
      question: "Find the item that does not belong.",
      items: ["🟥", "🟦", "🟨", "🟩", "🟪", "🎈"],
      answer: 5,
      explanation: "Balloon is an object. The others are colour squares.",
    },
    {
      question: "Find the item that does not belong.",
      items: ["🐬", "🐳", "🦈", "🐙", "🦀", "🦋"],
      answer: 5,
      explanation: "Butterfly is not a sea animal.",
    },
    {
      question: "Find the item that does not belong.",
      items: ["📕", "📗", "📘", "📙", "📚", "🍩"],
      answer: 5,
      explanation: "Doughnut is food. The others are books.",
    },
    {
      question: "Find the item that does not belong.",
      items: ["⚽", "🏀", "🏐", "🎾", "🏈", "🍦"],
      answer: 5,
      explanation: "Ice cream is food. The others are sports balls.",
    },
    {
      question: "Find the item that does not belong.",
      items: ["🚌", "🚕", "🚓", "🚑", "🚒", "🌴"],
      answer: 5,
      explanation: "Palm tree is a plant. The others are vehicles.",
    },
  ],
};

const difficultySettings = {
  Easy: { rounds: 3, columns: 4 },
  Medium: { rounds: 5, columns: 5 },
  Hard: { rounds: 7, columns: 6 },
};

export default function OddOneOut() {
  const navigate = useNavigate();

  const [difficulty, setDifficulty] = useState("Easy");
  const [roundIndex, setRoundIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState("ready");
  const [hintUsed, setHintUsed] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const startTime = useRef(null);
  const timerRef = useRef(null);
  const feedbackRef = useRef(null);

  const questions = questionSets[difficulty];
  const settings = difficultySettings[difficulty];
  const totalQuestions = settings.rounds;

  const currentQuestion = questions[roundIndex];

  useEffect(() => {
    if (status !== "playing") return;

    timerRef.current = setInterval(() => {
      if (startTime.current) {
        setElapsed(
          Math.floor((Date.now() - startTime.current) / 1000)
        );
      }
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [status]);

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearTimeout(feedbackRef.current);
    };
  }, []);

  const startGame = () => {
    clearInterval(timerRef.current);

    setRoundIndex(0);
    setScore(0);
    setSelected(null);
    setFeedback("");
    setHintUsed(false);
    setHintVisible(false);
    setElapsed(0);
    setSaveMessage("");

    startTime.current = Date.now();
    setStatus("playing");
  };

  const selectAnswer = (index) => {
    if (selected !== null || status !== "playing") return;

    setSelected(index);

    if (index === currentQuestion.answer) {
      setScore((previous) => previous + 1);
      setFeedback("Correct! Great observation! ⭐");
    } else {
      setFeedback("Good try! Let's learn from this one.");
    }

    feedbackRef.current = setTimeout(() => {
      if (roundIndex + 1 < totalQuestions) {
        setRoundIndex((previous) => previous + 1);
        setSelected(null);
        setFeedback("");
        setHintUsed(false);
        setHintVisible(false);
      } else {
        finishGame(score + (index === currentQuestion.answer ? 1 : 0));
      }
    }, 1200);
  };

  const useHint = () => {
    if (hintUsed || status !== "playing" || selected !== null) return;

    setHintUsed(true);
    setHintVisible(true);
    setFeedback("Hint: Think about the category of each object.");
  };

  const finishGame = async (finalScore) => {
    clearInterval(timerRef.current);

    const finalDuration = Math.floor(
      (Date.now() - startTime.current) / 1000
    );

    setElapsed(finalDuration);
    setStatus("completed");
    setSaving(true);

    const accuracy = Math.round(
      (finalScore / totalQuestions) * 100
    );

    try {
      const token = sessionStorage.getItem("playableToken");

      if (!token) {
        setSaveMessage("Please login again to save your result.");
        return;
      }

      const response = await fetch(`${API}/api/activities`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          activityType: "focus",
          activityName: "Odd One Out",
          subject: null,
          topic: "Visual Attention",
          score: finalScore,
          totalQuestions,
          accuracy,
          durationSeconds: finalDuration,
          difficulty: difficulty.toLowerCase(),
          status: "completed",
        }),
      });

      if (!response.ok) {
        setSaveMessage("Result could not be saved. Please try again later.");
      } else {
        setSaveMessage("Your result has been saved!");
      }
    } catch (error) {
      console.error("Activity save error:", error);
      setSaveMessage("Could not connect to the server. Your game is completed.");
    } finally {
      setSaving(false);
    }
  };

  const accuracy = Math.round((score / totalQuestions) * 100);

  const getRecommendation = () => {
    if (accuracy >= 80) {
      return "Excellent observation! You're ready to try a higher level.";
    }
    if (accuracy >= 50) {
      return "Good effort! Keep practising at this level.";
    }
    return "Keep exploring! Practising this level will help you improve.";
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remaining
    ).padStart(2, "0")}`;
  };

  return (
    <div className="odd-page">
      <style>{`
        * { box-sizing: border-box; }

        .odd-page {
          min-height: 100vh;
          padding: 24px;
          background: linear-gradient(135deg, #fffbea, #f3f7ff);
          font-family: Inter, Arial, sans-serif;
          color: #172554;
        }

        .odd-shell {
          max-width: 1050px;
          margin: auto;
        }

        .odd-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          margin-bottom: 28px;
          flex-wrap: wrap;
        }

        .odd-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 25px;
          font-weight: 900;
          color: #172554;
        }

        .odd-brand span {
          background: #ffdc62;
          border-radius: 13px;
          padding: 8px 11px;
        }

        .odd-nav {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .odd-button {
          border: none;
          border-radius: 12px;
          padding: 11px 17px;
          cursor: pointer;
          font-weight: 750;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: transform .2s, box-shadow .2s;
        }

        .odd-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 15px #17255420;
        }

        .odd-home {
          background: white;
          color: #172554;
          border: 1px solid #e1e7f0;
        }

        .odd-back {
          background: #172554;
          color: white;
        }

        .odd-card {
          background: white;
          border: 1px solid #e9edf5;
          border-radius: 25px;
          padding: 30px;
          box-shadow: 0 15px 45px #17255412;
          animation: oddFade .45s ease;
        }

        .odd-title {
          font-size: clamp(27px, 4vw, 38px);
          font-weight: 900;
          margin: 0 0 10px;
          color: #172554;
        }

        .odd-subtitle {
          color: #64748b;
          line-height: 1.6;
          margin: 0 0 25px;
        }

        .odd-difficulties {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 20px 0 25px;
        }

        .odd-level {
          padding: 17px 10px;
          border: 2px solid #e5eaf2;
          border-radius: 16px;
          background: #fff;
          color: #334155;
          cursor: pointer;
          font-size: 16px;
          font-weight: 800;
        }

        .odd-level.active {
          border-color: #eab308;
          background: #fff9db;
          color: #854d0e;
        }

        .odd-start {
          background: #172554;
          color: white;
          width: 100%;
          padding: 16px;
          font-size: 17px;
          border-radius: 15px;
        }

        .odd-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 24px;
        }

        .odd-stat {
          background: #f8fafc;
          border: 1px solid #edf0f5;
          border-radius: 15px;
          padding: 14px;
          text-align: center;
        }

        .odd-stat strong {
          display: block;
          font-size: 22px;
          margin-top: 5px;
        }

        .odd-progress {
          height: 9px;
          background: #edf0f5;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 25px;
        }

        .odd-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #facc15, #f59e0b);
          border-radius: 20px;
          transition: width .35s ease;
        }

        .odd-question {
          text-align: center;
          font-size: clamp(20px, 3vw, 27px);
          font-weight: 850;
          margin: 10px 0 24px;
        }

        .odd-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          max-width: 650px;
          margin: 0 auto;
        }

        .odd-tile {
          aspect-ratio: 1;
          border: 2px solid #e5eaf2;
          background: #f8fafc;
          border-radius: 20px;
          font-size: clamp(35px, 7vw, 58px);
          cursor: pointer;
          transition: transform .2s, border-color .2s, background .2s;
          animation: oddPop .3s ease both;
        }

        .odd-tile:hover:not(:disabled) {
          transform: translateY(-5px) scale(1.03);
          border-color: #facc15;
          background: #fffbea;
        }

        .odd-tile:disabled {
          cursor: default;
        }

        .odd-tile.correct {
          background: #dcfce7;
          border-color: #22c55e;
        }

        .odd-tile.wrong {
          background: #fee2e2;
          border-color: #ef4444;
          animation: oddShake .3s ease;
        }

        .odd-feedback {
          min-height: 50px;
          margin-top: 22px;
          text-align: center;
          font-size: 17px;
          font-weight: 800;
          color: #2563eb;
        }

        .odd-hint {
          display: flex;
          justify-content: center;
          margin-top: 14px;
        }

        .odd-hint button {
          background: #fff7d6;
          color: #854d0e;
        }

        .odd-result {
          text-align: center;
        }

        .odd-trophy {
          font-size: 65px;
          margin-bottom: 12px;
        }

        .odd-score {
          font-size: 52px;
          font-weight: 950;
          color: #d49a00;
          margin: 15px 0;
        }

        .odd-result-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 24px;
        }

        .odd-save {
          color: #64748b;
          font-size: 14px;
          margin-top: 15px;
        }

        @keyframes oddFade {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes oddPop {
          from { opacity: 0; transform: scale(.9); }
          to { opacity: 1; transform: scale(1); }
        }

        @keyframes oddShake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }

        @media (max-width: 600px) {
          .odd-page { padding: 14px; }
          .odd-card { padding: 20px 15px; }
          .odd-grid { gap: 9px; }
          .odd-tile { border-radius: 14px; }
          .odd-stats { gap: 7px; }
          .odd-stat { padding: 10px 5px; font-size: 13px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .odd-page *, .odd-page *::before, .odd-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="odd-shell">
        <header className="odd-header">
          <div className="odd-brand">
            <span>🎮</span>
            PlayAble
          </div>

          <div className="odd-nav">
            <button className="odd-button odd-home" onClick={() => navigate("/student-dashboard")} disabled={saving}>
              <Home size={17} /> Dashboard
            </button>

            <button className="odd-button odd-back" onClick={() => navigate(-1)} disabled={saving}>
              <ArrowLeft size={17} /> Back
            </button>
          </div>
        </header>

        <main className="odd-card">
          {status === "ready" && (
            <>
              <h1 className="odd-title">Odd One Out 🧩</h1>
              <p className="odd-subtitle">
                Look carefully at the objects. Find the one that does not
                belong with the others. Take your time and enjoy!
              </p>

              <h3>Choose your difficulty</h3>

              <div className="odd-difficulties">
                {Object.keys(difficultySettings).map((level) => (
                  <button
                    key={level}
                    className={`odd-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    {level}
                    <br />
                    <small>
                      {difficultySettings[level].rounds} rounds
                    </small>
                  </button>
                ))}
              </div>

              <button className="odd-button odd-start" onClick={startGame}>
                Start Activity <Star size={18} />
              </button>
            </>
          )}

          {status === "playing" && currentQuestion && (
            <>
              <div className="odd-stats">
                <div className="odd-stat">
                  Round
                  <strong>{roundIndex + 1}/{totalQuestions}</strong>
                </div>

                <div className="odd-stat">
                  Score
                  <strong>{score}</strong>
                </div>

                <div className="odd-stat">
                  <Clock size={16} />
                  <strong>{formatTime(elapsed)}</strong>
                </div>
              </div>

              <div className="odd-progress">
                <div
                  className="odd-progress-fill"
                  style={{
                    width: `${((roundIndex + 1) / totalQuestions) * 100}%`,
                  }}
                />
              </div>

              <p className="odd-question">{currentQuestion.question}</p>

              <div
                className="odd-grid"
                style={{
                  gridTemplateColumns: `repeat(${settings.columns}, minmax(0, 1fr))`,
                }}
              >
                {currentQuestion.items.map((item, index) => {
                  const isCorrect = selected === index &&
                    index === currentQuestion.answer;
                  const isWrong = selected === index &&
                    index !== currentQuestion.answer;

                  return (
                    <button
                      key={`${roundIndex}-${index}`}
                      className={`odd-tile ${isCorrect ? "correct" : ""} ${isWrong ? "wrong" : ""}`}
                      onClick={() => selectAnswer(index)}
                      disabled={selected !== null}
                      aria-label={`Choose object ${index + 1}`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>

              <div className="odd-feedback" aria-live="polite">
                {feedback}
                {selected !== null && (
                  <p style={{ fontSize: 14, fontWeight: 500, color: "#64748b" }}>
                    {currentQuestion.explanation}
                  </p>
                )}
              </div>

              <div className="odd-hint">
                <button
                  className="odd-button"
                  onClick={useHint}
                  disabled={hintUsed || selected !== null}
                >
                  <Lightbulb size={17} />
                  {hintUsed ? "Hint used" : "Show hint"}
                </button>
              </div>
            </>
          )}

          {status === "completed" && (
            <div className="odd-result">
              <div className="odd-trophy">
                <Trophy color="#eab308" size={65} />
              </div>

              <h1 className="odd-title">Activity Completed!</h1>

              <p className="odd-subtitle">
                You completed the Odd One Out challenge.
              </p>

              <div className="odd-score">
                {score}/{totalQuestions}
              </div>

              <h2>{accuracy}% Accuracy</h2>

              <div className="odd-stats">
                <div className="odd-stat">
                  Correct answers
                  <strong>{score}</strong>
                </div>

                <div className="odd-stat">
                  Time taken
                  <strong>{formatTime(elapsed)}</strong>
                </div>

                <div className="odd-stat">
                  Difficulty
                  <strong>{difficulty}</strong>
                </div>
              </div>

              <p className="odd-subtitle">{getRecommendation()}</p>

              <p className="odd-save" aria-live="polite">
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="odd-result-actions">
                <button
                  className="odd-button odd-start"
                  style={{ width: "auto" }}
                  onClick={startGame}
                  disabled={saving}
                >
                  <RotateCcw size={17} /> Play Again
                </button>

                <button
                  className="odd-button odd-home"
                  onClick={() => navigate("/student-dashboard")}
                  disabled={saving}
                >
                  <Home size={17} /> Dashboard
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
