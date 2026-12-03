
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_BASE_URL;

const LEVELS = {
  Easy: { rounds: 5, digits: 2 },
  Medium: { rounds: 6, digits: 3 },
  Hard: { rounds: 8, digits: 4 },
};

const createSequence = (length) => {
  const numbers = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  for (let i = numbers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }

  return numbers.slice(0, length).join("");
};

export default function NumberRecall() {
  const navigate = useNavigate();
  const timeoutRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  const [difficulty, setDifficulty] = useState("Easy");
  const [phase, setPhase] = useState("intro");
  const [rounds, setRounds] = useState([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [replayUsed, setReplayUsed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const settings = LEVELS[difficulty];
  const currentSequence = rounds[roundIndex] || "";

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const startGame = () => {
    const newRounds = Array.from(
      { length: settings.rounds },
      () => createSequence(settings.digits)
    );

    setRounds(newRounds);
    setRoundIndex(0);
    setScore(0);
    setAnswer("");
    setFeedback("");
    setAnswered(false);
    setReplayUsed(false);
    setVisible(true);
    setSaveMessage("");
    startTimeRef.current = Date.now();
    setPhase("playing");
  };

  const hideNumbers = () => {
    setVisible(false);
    setAnswer("");
  };

  const showAgain = () => {
    if (replayUsed || answered) return;

    setReplayUsed(true);
    setVisible(true);
  };

  const finishGame = async (finalScore) => {
    setPhase("result");
    setSaving(true);

    const durationSeconds = Math.max(
      1,
      Math.floor((Date.now() - startTimeRef.current) / 1000)
    );

    const totalQuestions = settings.rounds;
    const accuracy = Math.round((finalScore / totalQuestions) * 100);

    let recommendation = difficulty;

    if (accuracy >= 80) {
      recommendation =
        difficulty === "Easy"
          ? "Medium"
          : difficulty === "Medium"
            ? "Hard"
            : "Hard";
    } else if (accuracy < 50) {
      recommendation =
        difficulty === "Hard"
          ? "Medium"
          : difficulty === "Medium"
            ? "Easy"
            : "Easy";
    }

    try {
      const token = sessionStorage.getItem("playableToken");

      if (!token) {
        setSaveMessage("Please login again to save your result.");
        setSaving(false);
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
          activityName: "Number Recall",
          subject: null,
          topic: "Working Memory",
          score: finalScore,
          totalQuestions,
          accuracy,
          durationSeconds,
          difficulty: difficulty.toLowerCase(),
          status: "completed",
        }),
      });

      if (!response.ok) {
        throw new Error("Could not save activity");
      }

      setSaveMessage("Your result has been saved!");
    } catch (error) {
      console.error("Number Recall save error:", error);
      setSaveMessage("Game completed, but the result could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const checkAnswer = () => {
    if (answered || answer.length !== currentSequence.length) return;

    const correct = answer === currentSequence;
    const updatedScore = correct ? score + 1 : score;

    setScore(updatedScore);
    setIsCorrect(correct);
    setAnswered(true);
    setFeedback(
      correct
        ? "Wonderful! You remembered the number sequence."
        : `Good try! The correct sequence was ${currentSequence}.`
    );

    timeoutRef.current = setTimeout(() => {
      const nextIndex = roundIndex + 1;

      if (nextIndex >= settings.rounds) {
        finishGame(updatedScore);
        return;
      }

      setRoundIndex(nextIndex);
      setAnswer("");
      setFeedback("");
      setAnswered(false);
      setReplayUsed(false);
      setVisible(true);
    }, 1500);
  };

  const handleAnswerChange = (value) => {
    const digitsOnly = value.replace(/\D/g, "").slice(0, settings.digits);
    setAnswer(digitsOnly);
  };

  const progress = rounds.length
    ? ((roundIndex + (answered ? 1 : 0)) / settings.rounds) * 100
    : 0;

  return (
    <div className="number-recall-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .number-recall-page {
          min-height: 100vh;
          padding: 24px 16px 40px;
          background:
            radial-gradient(circle at 10% 10%, #fff4bd 0, transparent 28%),
            radial-gradient(circle at 90% 85%, #dceeff 0, transparent 30%),
            #f7f9ff;
          font-family: Arial, sans-serif;
          color: #172554;
        }

        .nr-container {
          max-width: 850px;
          margin: 0 auto;
        }

        .nr-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .nr-brand {
          font-size: 25px;
          font-weight: 900;
          color: #172554;
          letter-spacing: -1px;
        }

        .nr-brand span {
          color: #e6a700;
        }

        .nr-nav {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .nr-nav button {
          border: 1px solid #dbe3f1;
          background: white;
          color: #263b69;
          padding: 10px 15px;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .nr-nav button:hover {
          background: #fff3c4;
          transform: translateY(-2px);
        }

        .nr-card {
          background: rgba(255,255,255,0.96);
          border: 1px solid #e5eaf4;
          border-radius: 25px;
          padding: 30px;
          box-shadow: 0 14px 40px rgba(35, 55, 100, 0.09);
          animation: nrEnter 0.45s ease;
        }

        @keyframes nrEnter {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .nr-kicker {
          display: inline-block;
          background: #fff3c4;
          color: #805800;
          padding: 7px 13px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.5px;
        }

        .nr-title {
          font-size: clamp(27px, 5vw, 38px);
          margin: 15px 0 8px;
          color: #172554;
        }

        .nr-description {
          color: #64748b;
          line-height: 1.7;
          margin: 0 0 22px;
        }

        .nr-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 24px 0;
        }

        .nr-level {
          padding: 17px 10px;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          background: white;
          cursor: pointer;
          color: #334155;
          transition: 0.2s;
        }

        .nr-level.active {
          border-color: #eab308;
          background: #fffbeb;
          color: #854d0e;
          box-shadow: 0 5px 16px rgba(234,179,8,0.12);
        }

        .nr-level strong {
          display: block;
          font-size: 17px;
          margin-bottom: 5px;
        }

        .nr-level small {
          font-size: 12px;
        }

        .nr-primary {
          border: none;
          background: linear-gradient(135deg, #f5c542, #f0a900);
          color: #352500;
          padding: 14px 24px;
          border-radius: 14px;
          font-size: 15px;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 7px 16px rgba(234,179,8,0.2);
          transition: 0.2s;
        }

        .nr-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(234,179,8,0.3);
        }

        .nr-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .nr-secondary {
          border: 1px solid #d8e1ef;
          background: white;
          color: #263b69;
          padding: 12px 18px;
          border-radius: 12px;
          font-weight: 800;
          cursor: pointer;
        }

        .nr-progress {
          height: 9px;
          background: #e9eef7;
          border-radius: 20px;
          overflow: hidden;
          margin: 18px 0 24px;
        }

        .nr-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #f5c542, #f59e0b);
          border-radius: 20px;
          transition: width 0.4s ease;
        }

        .nr-meta {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          color: #64748b;
          font-size: 13px;
          font-weight: 700;
          flex-wrap: wrap;
        }

        .nr-number-board {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          min-height: 130px;
          padding: 22px 12px;
          margin: 22px 0;
          border-radius: 20px;
          background: linear-gradient(135deg, #eef5ff, #f5f0ff);
          border: 1px solid #e0e9fb;
        }

        .nr-digit {
          width: 62px;
          height: 72px;
          display: grid;
          place-items: center;
          background: white;
          border: 2px solid #d9e4f5;
          border-radius: 15px;
          color: #243b75;
          font-size: 34px;
          font-weight: 900;
          box-shadow: 0 5px 12px rgba(40,60,100,0.08);
          animation: nrPop 0.25s ease both;
        }

        @keyframes nrPop {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }

        .nr-hidden {
          font-size: 38px;
          font-weight: 900;
          letter-spacing: 8px;
          color: #8292b4;
        }

        .nr-input {
          width: 100%;
          max-width: 330px;
          display: block;
          margin: 15px auto;
          padding: 17px;
          border: 2px solid #d9e4f5;
          border-radius: 14px;
          text-align: center;
          font-size: 28px;
          font-weight: 900;
          letter-spacing: 8px;
          color: #243b75;
          outline: none;
        }

        .nr-input:focus {
          border-color: #eab308;
          box-shadow: 0 0 0 4px rgba(234,179,8,0.13);
        }

        .nr-feedback {
          padding: 14px;
          border-radius: 13px;
          margin: 18px 0;
          font-weight: 700;
          line-height: 1.5;
          animation: nrEnter 0.25s ease;
        }

        .nr-feedback.good {
          background: #e8f8ed;
          color: #166534;
        }

        .nr-feedback.try {
          background: #fff4dc;
          color: #854d0e;
        }

        .nr-center {
          text-align: center;
        }

        .nr-instructions {
          display: grid;
          gap: 12px;
          margin: 22px 0;
        }

        .nr-instruction {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px;
          background: #f8faff;
          border-radius: 13px;
          color: #475569;
          line-height: 1.5;
        }

        .nr-instruction span {
          font-size: 22px;
        }

        .nr-result-score {
          font-size: 58px;
          font-weight: 900;
          color: #d69b00;
          margin: 15px 0 5px;
        }

        .nr-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 22px;
        }

        @media (max-width: 600px) {
          .nr-card { padding: 22px 16px; }
          .nr-levels { grid-template-columns: 1fr; }
          .nr-digit { width: 50px; height: 60px; font-size: 28px; }
          .nr-title { font-size: 28px; }
          .nr-header { align-items: flex-start; }
        }

        @media (prefers-reduced-motion: reduce) {
          .number-recall-page *,
          .number-recall-page *::before,
          .number-recall-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="nr-container">
        <header className="nr-header">
          <div className="nr-brand">
            Play<span>Able</span>
          </div>

          <nav className="nr-nav">
            <button onClick={() => navigate("/student-dashboard")} disabled={saving}>
              ← Dashboard
            </button>
            <button onClick={() => navigate(-1)} disabled={saving}>
              Back
            </button>
          </nav>
        </header>

        <main className="nr-card">
          <div className="nr-kicker">FOCUS & SELF-REGULATION</div>

          {phase === "intro" && (
            <>
              <h1 className="nr-title">🔢 Number Recall</h1>
              <p className="nr-description">
                Look at the numbers, remember their order, and enter them
                after hiding the number cards.
              </p>

              <div className="nr-instructions">
                <div className="nr-instruction">
                  <span>👀</span>
                  <div>Observe the number sequence carefully.</div>
                </div>
                <div className="nr-instruction">
                  <span>🙈</span>
                  <div>Press Hide Numbers when you are ready.</div>
                </div>
                <div className="nr-instruction">
                  <span>🧠</span>
                  <div>Enter the numbers in the same order.</div>
                </div>
              </div>

              <h3>Choose your level</h3>

              <div className="nr-levels">
                {Object.entries(LEVELS).map(([level, config]) => (
                  <button
                    key={level}
                    className={`nr-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    <strong>{level}</strong>
                    <small>
                      {config.digits} digits · {config.rounds} rounds
                    </small>
                  </button>
                ))}
              </div>

              <div className="nr-center">
                <button className="nr-primary" onClick={startGame}>
                  Start Number Recall →
                </button>
              </div>
            </>
          )}

          {phase === "playing" && (
            <>
              <div className="nr-meta">
                <span>Round {roundIndex + 1} of {settings.rounds}</span>
                <span>⭐ Score: {score}</span>
                <span>{difficulty}</span>
              </div>

              <div className="nr-progress">
                <div
                  className="nr-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <h1 className="nr-title nr-center">
                {visible ? "Remember these numbers!" : "Your turn!"}
              </h1>

              <p className="nr-description nr-center">
                {visible
                  ? "Take your time. Press Hide Numbers when you are ready."
                  : "Type the numbers in exactly the same order."}
              </p>

              <div className="nr-number-board" aria-live="polite">
                {visible ? (
                  currentSequence.split("").map((digit, index) => (
                    <div className="nr-digit" key={`${roundIndex}-${index}`}>
                      {digit}
                    </div>
                  ))
                ) : (
                  <div className="nr-hidden">••••</div>
                )}
              </div>

              {visible ? (
                <div className="nr-center">
                  <button className="nr-primary" onClick={hideNumbers}>
                    Hide Numbers ✓
                  </button>
                </div>
              ) : (
                <>
                  <label
                    htmlFor="number-answer"
                    className="nr-center"
                    style={{ display: "block", fontWeight: 800 }}
                  >
                    Enter the number sequence
                  </label>

                  <input
                    id="number-answer"
                    className="nr-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={settings.digits}
                    placeholder={"_".repeat(settings.digits)}
                    value={answer}
                    onChange={(event) =>
                      handleAnswerChange(event.target.value)
                    }
                    disabled={answered}
                  />

                  <div className="nr-center">
                    {!answered && (
                      <div className="nr-actions">
                        <button
                          className="nr-primary"
                          onClick={checkAnswer}
                          disabled={answer.length !== settings.digits}
                        >
                          Check Answer ✓
                        </button>

                        {!replayUsed && (
                          <button className="nr-secondary" onClick={showAgain}>
                            👀 Show Again
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}

              {feedback && (
                <div
                  className={`nr-feedback ${isCorrect ? "good" : "try"}`}
                  role="status"
                  aria-live="polite"
                >
                  {isCorrect ? "🎉 " : "💛 "}
                  {feedback}
                </div>
              )}
            </>
          )}

          {phase === "result" && (
            <div className="nr-center">
              <div style={{ fontSize: 55 }}>🏆</div>
              <h1 className="nr-title">Great effort!</h1>
              <p className="nr-description">
                You completed your Number Recall activity.
              </p>

              <div className="nr-result-score">
                {score}/{settings.rounds}
              </div>

              <h3>Correct answers</h3>

              <p className="nr-description">
                Accuracy: {Math.round((score / settings.rounds) * 100)}%
              </p>

              <div className="nr-feedback good">
                Every round is a chance to practise. Keep going at your own pace!
              </div>

              <p style={{ color: "#64748b", fontWeight: 700 }}>
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="nr-actions">
                <button className="nr-primary" onClick={startGame}>
                  Play Again ↻
                </button>
                <button
                  className="nr-secondary"
                  onClick={() => navigate("/student-dashboard")}
                  disabled={saving}
                >
                  Dashboard
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
