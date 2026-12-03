
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  Trophy,
  Clock,
  Lightbulb,
  RotateCcw,
  Star,
  Hourglass,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const difficultySettings = {
  Easy: { rounds: 4 },
  Medium: { rounds: 6 },
  Hard: { rounds: 8 },
};

const questionBank = {
  Easy: [
    {
      instruction: "Which one is a fruit?",
      options: ["🍎", "🚗", "🐶", "⚽"],
      answer: 0,
      explanation: "Apple is a fruit.",
      hint: "You can eat it!",
    },
    {
      instruction: "Which one can fly?",
      options: ["🐟", "🐦", "🐘", "🐢"],
      answer: 1,
      explanation: "Birds can fly.",
      hint: "Look for the animal with wings.",
    },
    {
      instruction: "Which one is used for reading?",
      options: ["📚", "🍕", "🚲", "⚽"],
      answer: 0,
      explanation: "Books are used for reading.",
      hint: "It contains pages.",
    },
    {
      instruction: "Which one is a vehicle?",
      options: ["🌳", "🍌", "🚌", "🐱"],
      answer: 2,
      explanation: "A bus is a vehicle.",
      hint: "People travel in it.",
    },
  ],

  Medium: [
    {
      instruction: "Which animal lives mostly in water?",
      options: ["🐪", "🐬", "🦁", "🐒"],
      answer: 1,
      explanation: "Dolphins live in water.",
      hint: "It is a sea animal.",
    },
    {
      instruction: "Which object helps us see faraway things?",
      options: ["🔭", "🥄", "🧦", "🪑"],
      answer: 0,
      explanation: "A telescope helps us observe distant objects.",
      hint: "People use it to observe stars.",
    },
    {
      instruction: "Which one is a source of light?",
      options: ["🪨", "💡", "📦", "🥛"],
      answer: 1,
      explanation: "A bulb produces light.",
      hint: "You switch it on in a dark room.",
    },
    {
      instruction: "Which one is used to measure temperature?",
      options: ["📏", "⚖️", "🌡️", "🧭"],
      answer: 2,
      explanation: "A thermometer measures temperature.",
      hint: "It tells us how hot or cold something is.",
    },
    {
      instruction: "Which one is a planet?",
      options: ["🌙", "⭐", "🪐", "☁️"],
      answer: 2,
      explanation: "Saturn is a planet.",
      hint: "It has rings around it.",
    },
    {
      instruction: "Which one is a musical instrument?",
      options: ["🎸", "🚕", "🍉", "📘"],
      answer: 0,
      explanation: "A guitar is a musical instrument.",
      hint: "You can play music with strings.",
    },
  ],

  Hard: [
    {
      instruction: "Which part of a plant absorbs water from soil?",
      options: ["🌸 Flower", "🌿 Leaf", "🌱 Root", "🍎 Fruit"],
      answer: 2,
      explanation: "Roots absorb water and minerals from soil.",
      hint: "It is usually below the ground.",
    },
    {
      instruction: "Which is the largest planet in our solar system?",
      options: ["🌍 Earth", "🪐 Saturn", "🪐 Jupiter", "🔴 Mars"],
      answer: 2,
      explanation: "Jupiter is the largest planet in our solar system.",
      hint: "It is famous for its Great Red Spot.",
    },
    {
      instruction: "Which material is attracted to a magnet?",
      options: ["🪵 Wood", "🧲 Iron", "🧻 Paper", "🧴 Plastic"],
      answer: 1,
      explanation: "Iron is attracted to magnets.",
      hint: "It is a common metal.",
    },
    {
      instruction: "Which organ helps us breathe?",
      options: ["❤️ Heart", "🫁 Lungs", "🧠 Brain", "🦴 Bones"],
      answer: 1,
      explanation: "Lungs help us breathe.",
      hint: "We have two of them in our chest.",
    },
    {
      instruction: "Which is a renewable energy source?",
      options: ["☀️ Solar", "🪨 Coal", "🛢️ Petroleum", "🔥 Natural gas"],
      answer: 0,
      explanation: "Solar energy comes from sunlight.",
      hint: "It comes from the Sun.",
    },
    {
      instruction: "Which instrument measures earthquakes?",
      options: ["🌡️ Thermometer", "🧭 Compass", "📈 Seismograph", "⏱️ Stopwatch"],
      answer: 2,
      explanation: "A seismograph records earthquake vibrations.",
      hint: "It records ground movements.",
    },
    {
      instruction: "Which gas do plants absorb during photosynthesis?",
      options: ["Oxygen", "Carbon dioxide", "Nitrogen", "Hydrogen"],
      answer: 1,
      explanation: "Plants absorb carbon dioxide during photosynthesis.",
      hint: "It is the gas represented by CO₂.",
    },
    {
      instruction: "Which is the smallest unit of a living organism?",
      options: ["Organ", "Tissue", "Cell", "System"],
      answer: 2,
      explanation: "The cell is the basic structural and functional unit of life.",
      hint: "It is smaller than tissues.",
    },
  ],
};

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

export default function WaitAndChoose() {
  const navigate = useNavigate();

  const [difficulty, setDifficulty] = useState("Easy");
  const [questions, setQuestions] = useState([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState("ready");
  const [hintUsed, setHintUsed] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);
  const [hasWaited, setHasWaited] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const startTime = useRef(null);
  const timerRef = useRef(null);
  const nextTimerRef = useRef(null);

  const totalQuestions = difficultySettings[difficulty].rounds;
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
      clearTimeout(nextTimerRef.current);
    };
  }, []);

  const startGame = () => {
    clearInterval(timerRef.current);
    clearTimeout(nextTimerRef.current);

    const selectedQuestions = shuffle(questionBank[difficulty]).slice(
      0,
      totalQuestions
    );

    setQuestions(selectedQuestions);
    setRoundIndex(0);
    setScore(0);
    setSelected(null);
    setFeedback("");
    setHintUsed(false);
    setHintVisible(false);
    setHasWaited(false);
    setElapsed(0);
    setSaveMessage("");

    startTime.current = Date.now();
    setStatus("playing");
  };

  const finishGame = async (finalScore) => {
    clearInterval(timerRef.current);

    const duration = Math.floor(
      (Date.now() - startTime.current) / 1000
    );

    setElapsed(duration);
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
          activityName: "Wait and Choose",
          subject: null,
          topic: "Impulse Control",
          score: finalScore,
          totalQuestions,
          accuracy,
          durationSeconds: duration,
          difficulty: difficulty.toLowerCase(),
          status: "completed",
        }),
      });

      if (!response.ok) {
        setSaveMessage("Game completed, but the result could not be saved.");
      } else {
        setSaveMessage("Your result has been saved successfully!");
      }
    } catch (error) {
      console.error("Wait and Choose save error:", error);
      setSaveMessage("Server connection failed. Your game is still complete.");
    } finally {
      setSaving(false);
    }
  };

  const nextRound = (finalScore) => {
    if (roundIndex + 1 < totalQuestions) {
      setRoundIndex((previous) => previous + 1);
      setSelected(null);
      setFeedback("");
      setHintUsed(false);
      setHintVisible(false);
      setHasWaited(false);
    } else {
      finishGame(finalScore);
    }
  };

  const waitBeforeChoosing = () => {
    if (hasWaited || selected !== null) return;

    setHasWaited(true);
    setFeedback("Good! You paused and observed. Now choose carefully.");
  };

  const selectAnswer = (index) => {
    if (!hasWaited || selected !== null || status !== "playing") return;

    setSelected(index);

    const correct = index === currentQuestion.answer;
    const newScore = correct ? score + 1 : score;

    if (correct) {
      setScore(newScore);
      setFeedback("Correct choice! Wonderful thinking! ⭐");
    } else {
      setFeedback("Good try! Let's learn the correct answer.");
    }

    nextTimerRef.current = setTimeout(() => {
      nextRound(newScore);
    }, 1300);
  };

  const useHint = () => {
    if (hintUsed || selected !== null || !currentQuestion) return;

    setHintUsed(true);
    setHintVisible(true);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remaining
    ).padStart(2, "0")}`;
  };

  const accuracy = Math.round((score / totalQuestions) * 100);

  const recommendation = () => {
    if (accuracy >= 80) {
      return "Excellent decisions! You paused and chose carefully.";
    }

    if (accuracy >= 50) {
      return "Good effort! Keep practising the pause-and-choose skill.";
    }

    return "Keep trying! Taking a moment to think is a useful skill.";
  };

  return (
    <div className="wait-page">
      <style>{`
        * { box-sizing: border-box; }

        .wait-page {
          min-height: 100vh;
          padding: 24px;
          background: linear-gradient(135deg, #fffbea, #eff6ff);
          color: #172554;
          font-family: Inter, Arial, sans-serif;
        }

        .wait-shell {
          max-width: 1000px;
          margin: auto;
        }

        .wait-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 26px;
        }

        .wait-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 25px;
          font-weight: 900;
        }

        .wait-logo {
          padding: 9px 11px;
          background: #ffdc62;
          border-radius: 13px;
        }

        .wait-nav {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .wait-btn {
          border: none;
          border-radius: 12px;
          padding: 11px 16px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s ease;
        }

        .wait-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 15px #17255420;
        }

        .wait-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .wait-home {
          background: white;
          color: #172554;
          border: 1px solid #e2e8f0;
        }

        .wait-back {
          background: #172554;
          color: white;
        }

        .wait-card {
          background: white;
          padding: 30px;
          border: 1px solid #e9edf5;
          border-radius: 25px;
          box-shadow: 0 15px 45px #17255412;
          animation: waitFade .4s ease;
        }

        .wait-title {
          font-size: clamp(27px, 4vw, 38px);
          font-weight: 950;
          margin: 0 0 10px;
        }

        .wait-description {
          color: #64748b;
          line-height: 1.7;
          margin-bottom: 25px;
        }

        .wait-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 20px 0 25px;
        }

        .wait-level {
          padding: 16px 8px;
          border: 2px solid #e2e8f0;
          background: white;
          color: #334155;
          border-radius: 16px;
          font-weight: 850;
          cursor: pointer;
        }

        .wait-level.active {
          background: #fff9db;
          border-color: #eab308;
          color: #854d0e;
        }

        .wait-start {
          width: 100%;
          padding: 16px;
          background: #172554;
          color: white;
          font-size: 17px;
        }

        .wait-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 22px;
        }

        .wait-stat {
          background: #f8fafc;
          border: 1px solid #edf0f5;
          border-radius: 15px;
          padding: 13px;
          text-align: center;
          color: #64748b;
          font-size: 14px;
        }

        .wait-stat strong {
          display: block;
          font-size: 22px;
          color: #172554;
          margin-top: 5px;
        }

        .wait-progress {
          height: 9px;
          background: #edf0f5;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 25px;
        }

        .wait-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #facc15, #f59e0b);
          transition: width .3s ease;
        }

        .wait-question {
          text-align: center;
          font-size: clamp(20px, 3vw, 27px);
          font-weight: 900;
          margin: 20px 0;
        }

        .wait-pause-area {
          display: flex;
          justify-content: center;
          margin: 20px 0;
        }

        .wait-pause {
          background: #fff7d6;
          color: #854d0e;
          min-width: 210px;
          padding: 15px 20px;
          font-size: 16px;
        }

        .wait-pause.done {
          background: #dcfce7;
          color: #166534;
        }

        .wait-options {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          max-width: 650px;
          margin: auto;
        }

        .wait-option {
          min-height: 100px;
          padding: 15px;
          border: 2px solid #e2e8f0;
          background: #f8fafc;
          color: #172554;
          border-radius: 18px;
          font-size: 22px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s ease;
          animation: waitPop .3s ease both;
        }

        .wait-option:hover:not(:disabled) {
          border-color: #facc15;
          background: #fffbea;
          transform: translateY(-3px);
        }

        .wait-option:disabled {
          cursor: default;
        }

        .wait-option.correct {
          background: #dcfce7;
          border-color: #22c55e;
        }

        .wait-option.wrong {
          background: #fee2e2;
          border-color: #ef4444;
        }

        .wait-hint-text {
          text-align: center;
          background: #fffbea;
          color: #854d0e;
          padding: 12px;
          border-radius: 12px;
          margin: 16px auto;
          max-width: 650px;
          font-weight: 700;
        }

        .wait-feedback {
          min-height: 45px;
          text-align: center;
          margin-top: 20px;
          font-size: 17px;
          font-weight: 850;
          color: #2563eb;
        }

        .wait-result {
          text-align: center;
        }

        .wait-result-score {
          font-size: 52px;
          color: #d49a00;
          font-weight: 950;
          margin: 15px 0;
        }

        .wait-result-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 24px;
        }

        .wait-save {
          color: #64748b;
          font-size: 14px;
          margin-top: 15px;
        }

        @keyframes waitFade {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes waitPop {
          from { opacity: 0; transform: scale(.92); }
          to { opacity: 1; transform: scale(1); }
        }

        @media (max-width: 600px) {
          .wait-page { padding: 14px; }
          .wait-card { padding: 20px 14px; }
          .wait-stats { gap: 7px; }
          .wait-stat { padding: 10px 5px; font-size: 12px; }
          .wait-options { gap: 9px; }
          .wait-option { min-height: 85px; font-size: 18px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .wait-page *, .wait-page *::before, .wait-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="wait-shell">
        <header className="wait-header">
          <div className="wait-brand">
            <span className="wait-logo">🎮</span>
            PlayAble
          </div>

          <div className="wait-nav">
            <button
              className="wait-btn wait-home"
              onClick={() => navigate("/student-dashboard")}
              disabled={saving}
            >
              <Home size={17} /> Dashboard
            </button>

            <button
              className="wait-btn wait-back"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              <ArrowLeft size={17} /> Back
            </button>
          </div>
        </header>

        <main className="wait-card">
          {status === "ready" && (
            <>
              <h1 className="wait-title">Wait and Choose ⏳</h1>

              <p className="wait-description">
                First, pause and observe. Then choose the answer that
                matches the instruction. There is no need to rush!
              </p>

              <h3>Choose your difficulty</h3>

              <div className="wait-levels">
                {Object.keys(difficultySettings).map((level) => (
                  <button
                    key={level}
                    className={`wait-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    {level}
                    <br />
                    <small>{difficultySettings[level].rounds} rounds</small>
                  </button>
                ))}
              </div>

              <button
                className="wait-btn wait-start"
                onClick={startGame}
              >
                Start Activity <Star size={18} />
              </button>
            </>
          )}

          {status === "playing" && currentQuestion && (
            <>
              <div className="wait-stats">
                <div className="wait-stat">
                  Round
                  <strong>{roundIndex + 1}/{totalQuestions}</strong>
                </div>

                <div className="wait-stat">
                  Score
                  <strong>{score}</strong>
                </div>

                <div className="wait-stat">
                  <Clock size={16} />
                  <strong>{formatTime(elapsed)}</strong>
                </div>
              </div>

              <div className="wait-progress">
                <div
                  className="wait-progress-fill"
                  style={{
                    width: `${((roundIndex + 1) / totalQuestions) * 100}%`,
                  }}
                />
              </div>

              <p className="wait-question">
                {currentQuestion.instruction}
              </p>

              <div className="wait-pause-area">
                <button
                  className={`wait-btn wait-pause ${hasWaited ? "done" : ""}`}
                  onClick={waitBeforeChoosing}
                  disabled={hasWaited || selected !== null}
                >
                  <Hourglass size={18} />
                  {hasWaited ? "Ready to choose!" : "Pause and observe"}
                </button>
              </div>

              <div className="wait-options">
                {currentQuestion.options.map((option, index) => {
                  const isCorrect =
                    selected !== null &&
                    index === currentQuestion.answer;

                  const isWrong =
                    selected === index &&
                    index !== currentQuestion.answer;

                  return (
                    <button
                      key={`${roundIndex}-${index}`}
                      className={`wait-option ${isCorrect ? "correct" : ""} ${isWrong ? "wrong" : ""}`}
                      onClick={() => selectAnswer(index)}
                      disabled={!hasWaited || selected !== null}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              {hintVisible && (
                <div className="wait-hint-text">
                  💡 Hint: {currentQuestion.hint}
                </div>
              )}

              <div className="wait-feedback" aria-live="polite">
                {feedback}
                {selected !== null && (
                  <p style={{ color: "#64748b", fontSize: 14, fontWeight: 500 }}>
                    {currentQuestion.explanation}
                  </p>
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "center" }}>
                <button
                  className="wait-btn"
                  style={{ background: "#fff7d6", color: "#854d0e" }}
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
            <div className="wait-result">
              <Trophy color="#eab308" size={65} />

              <h1 className="wait-title">Activity Completed!</h1>

              <p className="wait-description">
                You completed the Wait and Choose activity.
              </p>

              <div className="wait-result-score">
                {score}/{totalQuestions}
              </div>

              <h2>{accuracy}% Accuracy</h2>

              <div className="wait-stats">
                <div className="wait-stat">
                  Correct answers
                  <strong>{score}</strong>
                </div>

                <div className="wait-stat">
                  Time taken
                  <strong>{formatTime(elapsed)}</strong>
                </div>

                <div className="wait-stat">
                  Difficulty
                  <strong>{difficulty}</strong>
                </div>
              </div>

              <p className="wait-description">
                {recommendation()}
              </p>

              <p className="wait-save" aria-live="polite">
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="wait-result-actions">
                <button
                  className="wait-btn wait-start"
                  style={{ width: "auto" }}
                  onClick={startGame}
                  disabled={saving}
                >
                  <RotateCcw size={17} /> Play Again
                </button>

                <button
                  className="wait-btn wait-home"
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
