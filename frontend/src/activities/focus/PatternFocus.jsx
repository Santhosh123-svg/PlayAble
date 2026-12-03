
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_BASE_URL;

const LEVELS = {
  Easy: { rounds: 5 },
  Medium: { rounds: 6 },
  Hard: { rounds: 8 },
};

const QUESTION_BANK = {
  Easy: [
    { sequence: ["🔴", "🔵", "🔴", "🔵"], answer: "🔴", options: ["🔴", "🟢", "🟡", "⭐"] },
    { sequence: ["⭐", "🌙", "⭐", "🌙"], answer: "⭐", options: ["⭐", "🌙", "☀️", "❤️"] },
    { sequence: ["🍎", "🍌", "🍎", "🍌"], answer: "🍎", options: ["🍇", "🍌", "🍎", "🍓"] },
    { sequence: ["🐱", "🐶", "🐱", "🐶"], answer: "🐱", options: ["🐶", "🐱", "🐼", "🐸"] },
    { sequence: ["🟨", "🟩", "🟨", "🟩"], answer: "🟨", options: ["🟩", "🟨", "🟦", "🟥"] },
    { sequence: ["🚗", "🚕", "🚗", "🚕"], answer: "🚗", options: ["🚕", "🚗", "🚌", "🚲"] },
  ],
  Medium: [
    { sequence: ["🔴", "🔵", "🟢", "🔴", "🔵"], answer: "🟢", options: ["🟢", "🔴", "🟡", "🔵"] },
    { sequence: ["⭐", "⭐", "🌙", "⭐", "⭐"], answer: "🌙", options: ["⭐", "🌙", "☀️", "❤️"] },
    { sequence: ["🍎", "🍌", "🍇", "🍎", "🍌"], answer: "🍇", options: ["🍓", "🍎", "🍇", "🍌"] },
    { sequence: ["🐱", "🐶", "🐸", "🐱", "🐶"], answer: "🐸", options: ["🐱", "🐼", "🐶", "🐸"] },
    { sequence: ["🟨", "🟩", "🟦", "🟨", "🟩"], answer: "🟦", options: ["🟥", "🟩", "🟦", "🟨"] },
    { sequence: ["🚗", "🚌", "🚲", "🚗", "🚌"], answer: "🚲", options: ["🚗", "🚲", "🚕", "🚌"] },
  ],
  Hard: [
    { sequence: ["🔴", "🔵", "🔵", "🔴", "🔵", "🔵"], answer: "🔴", options: ["🔴", "🔵", "🟢", "🟡"] },
    { sequence: ["⭐", "🌙", "🌙", "⭐", "🌙", "🌙"], answer: "⭐", options: ["🌙", "☀️", "⭐", "❤️"] },
    { sequence: ["🍎", "🍌", "🍇", "🍇", "🍎", "🍌"], answer: "🍇", options: ["🍇", "🍓", "🍎", "🍌"] },
    { sequence: ["🐱", "🐶", "🐸", "🐸", "🐱", "🐶"], answer: "🐸", options: ["🐱", "🐸", "🐼", "🐶"] },
    { sequence: ["🟨", "🟩", "🟦", "🟦", "🟨", "🟩"], answer: "🟦", options: ["🟥", "🟩", "🟦", "🟨"] },
    { sequence: ["🚗", "🚌", "🚲", "🚲", "🚗", "🚌"], answer: "🚲", options: ["🚕", "🚲", "🚗", "🚌"] },
    { sequence: ["🌻", "🌷", "🌹", "🌹", "🌻", "🌷"], answer: "🌹", options: ["🌻", "🌷", "🌹", "🌼"] },
    { sequence: ["⚽", "🏀", "🎾", "🎾", "⚽", "🏀"], answer: "🎾", options: ["🏀", "⚽", "🏐", "🎾"] },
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

export default function PatternFocus() {
  const navigate = useNavigate();
  const timeoutRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  const [difficulty, setDifficulty] = useState("Easy");
  const [phase, setPhase] = useState("intro");
  const [questions, setQuestions] = useState([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [feedback, setFeedback] = useState("");
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const settings = LEVELS[difficulty];
  const currentQuestion = questions[roundIndex];

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const startGame = () => {
    const selectedQuestions = shuffle(QUESTION_BANK[difficulty]).slice(
      0,
      settings.rounds
    );

    setQuestions(selectedQuestions);
    setRoundIndex(0);
    setSelected("");
    setFeedback("");
    setAnswered(false);
    setScore(0);
    setSaveMessage("");
    startTimeRef.current = Date.now();
    setPhase("playing");
  };

  const finishGame = async (finalScore) => {
    setPhase("result");
    setSaving(true);

    const durationSeconds = Math.max(
      1,
      Math.floor((Date.now() - startTimeRef.current) / 1000)
    );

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
          activityName: "Pattern Focus",
          subject: null,
          topic: "Pattern Recognition",
          score: finalScore,
          totalQuestions: settings.rounds,
          accuracy: Math.round(
            (finalScore / settings.rounds) * 100
          ),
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
      console.error("Pattern Focus save error:", error);
      setSaveMessage("Game completed, but the result could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const submitAnswer = () => {
    if (answered || !selected || !currentQuestion) return;

    const correct = selected === currentQuestion.answer;
    const updatedScore = correct ? score + 1 : score;

    setScore(updatedScore);
    setAnswered(true);
    setFeedback(
      correct
        ? "Excellent! You found the pattern."
        : `Good try! The next item was ${currentQuestion.answer}.`
    );

    timeoutRef.current = setTimeout(() => {
      const nextIndex = roundIndex + 1;

      if (nextIndex >= settings.rounds) {
        finishGame(updatedScore);
        return;
      }

      setRoundIndex(nextIndex);
      setSelected("");
      setFeedback("");
      setAnswered(false);
    }, 1300);
  };

  const progress = questions.length
    ? ((roundIndex + (answered ? 1 : 0)) / settings.rounds) * 100
    : 0;

  return (
    <div className="pattern-focus-page">
      <style>{`
        * { box-sizing: border-box; }

        .pattern-focus-page {
          min-height: 100vh;
          padding: 24px 16px 40px;
          background:
            radial-gradient(circle at 8% 10%, #fff2bd 0, transparent 28%),
            radial-gradient(circle at 92% 85%, #dceeff 0, transparent 30%),
            #f7f9ff;
          font-family: Arial, sans-serif;
          color: #172554;
        }

        .pf-container { max-width: 850px; margin: 0 auto; }

        .pf-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }

        .pf-brand {
          font-size: 25px;
          font-weight: 900;
          color: #172554;
          letter-spacing: -1px;
        }

        .pf-brand span { color: #e6a700; }

        .pf-nav { display: flex; gap: 10px; flex-wrap: wrap; }

        .pf-nav button {
          border: 1px solid #dbe3f1;
          background: white;
          color: #263b69;
          padding: 10px 15px;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .pf-nav button:hover {
          background: #fff3c4;
          transform: translateY(-2px);
        }

        .pf-card {
          background: rgba(255,255,255,0.97);
          border: 1px solid #e5eaf4;
          border-radius: 25px;
          padding: 30px;
          box-shadow: 0 14px 40px rgba(35,55,100,0.09);
          animation: pfEnter 0.4s ease;
        }

        @keyframes pfEnter {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .pf-kicker {
          display: inline-block;
          background: #fff3c4;
          color: #805800;
          padding: 7px 13px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.5px;
        }

        .pf-title {
          font-size: clamp(27px, 5vw, 38px);
          margin: 15px 0 8px;
          color: #172554;
        }

        .pf-description {
          color: #64748b;
          line-height: 1.7;
          margin: 0 0 22px;
        }

        .pf-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 24px 0;
        }

        .pf-level {
          padding: 17px 10px;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          background: white;
          cursor: pointer;
          color: #334155;
          transition: 0.2s;
        }

        .pf-level.active {
          border-color: #eab308;
          background: #fffbeb;
          color: #854d0e;
          box-shadow: 0 5px 16px rgba(234,179,8,0.12);
        }

        .pf-level strong {
          display: block;
          font-size: 17px;
          margin-bottom: 5px;
        }

        .pf-level small { font-size: 12px; }

        .pf-primary {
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

        .pf-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(234,179,8,0.3);
        }

        .pf-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pf-progress {
          height: 9px;
          background: #e9eef7;
          border-radius: 20px;
          overflow: hidden;
          margin: 18px 0 24px;
        }

        .pf-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #f5c542, #f59e0b);
          border-radius: 20px;
          transition: width 0.4s ease;
        }

        .pf-meta {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          color: #64748b;
          font-size: 13px;
          font-weight: 700;
          flex-wrap: wrap;
        }

        .pf-pattern {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          padding: 25px 12px;
          margin: 25px 0;
          border-radius: 20px;
          background: linear-gradient(135deg, #edf4ff, #f4efff);
          border: 1px solid #dce7fa;
        }

        .pf-pattern-item {
          width: 68px;
          height: 75px;
          display: grid;
          place-items: center;
          background: white;
          border: 2px solid #dce5f3;
          border-radius: 16px;
          font-size: 36px;
          box-shadow: 0 5px 13px rgba(35,55,100,0.07);
          animation: pfPop 0.3s ease both;
        }

        .pf-pattern-item.missing {
          background: #fff7d6;
          border: 2px dashed #d69b00;
          color: #b77900;
          font-size: 31px;
        }

        @keyframes pfPop {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }

        .pf-options {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 13px;
          margin: 24px 0;
        }

        .pf-option {
          min-height: 100px;
          border: 2px solid #dfe7f4;
          border-radius: 18px;
          background: linear-gradient(145deg, #f8fbff, #edf3ff);
          font-size: 38px;
          cursor: pointer;
          transition: 0.2s;
        }

        .pf-option:hover:not(:disabled) {
          transform: translateY(-4px);
          border-color: #eab308;
        }

        .pf-option.selected {
          border-color: #eab308;
          background: #fff7d6;
          box-shadow: 0 5px 15px rgba(234,179,8,0.15);
        }

        .pf-option:disabled { cursor: default; opacity: 0.8; }

        .pf-feedback {
          padding: 14px;
          border-radius: 13px;
          margin: 18px 0;
          font-weight: 700;
          line-height: 1.5;
          animation: pfEnter 0.25s ease;
        }

        .pf-feedback.good { background: #e8f8ed; color: #166534; }
        .pf-feedback.try { background: #fff4dc; color: #854d0e; }

        .pf-center { text-align: center; }

        .pf-instructions { display: grid; gap: 12px; margin: 22px 0; }

        .pf-instruction {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px;
          background: #f8faff;
          border-radius: 13px;
          color: #475569;
          line-height: 1.5;
        }

        .pf-instruction span { font-size: 22px; }

        .pf-result-score {
          font-size: 58px;
          font-weight: 900;
          color: #d69b00;
          margin: 15px 0 5px;
        }

        .pf-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 22px;
        }

        @media (max-width: 600px) {
          .pf-card { padding: 22px 16px; }
          .pf-levels { grid-template-columns: 1fr; }
          .pf-options { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .pf-pattern { gap: 7px; }
          .pf-pattern-item { width: 49px; height: 58px; font-size: 27px; }
          .pf-title { font-size: 28px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .pattern-focus-page *,
          .pattern-focus-page *::before,
          .pattern-focus-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="pf-container">
        <header className="pf-header">
          <div className="pf-brand">
            Play<span>Able</span>
          </div>

          <nav className="pf-nav">
            <button onClick={() => navigate("/student-dashboard")} disabled={saving}>
              ← Dashboard
            </button>
            <button onClick={() => navigate(-1)} disabled={saving}>
              Back
            </button>
          </nav>
        </header>

        <main className="pf-card">
          <div className="pf-kicker">FOCUS & SELF-REGULATION</div>

          {phase === "intro" && (
            <>
              <h1 className="pf-title">🎨 Pattern Focus</h1>

              <p className="pf-description">
                Look at the sequence, find the repeating pattern, and choose
                what should come next.
              </p>

              <div className="pf-instructions">
                <div className="pf-instruction">
                  <span>👀</span>
                  <div>Observe the colours, shapes and symbols.</div>
                </div>
                <div className="pf-instruction">
                  <span>🧩</span>
                  <div>Notice what repeats in the sequence.</div>
                </div>
                <div className="pf-instruction">
                  <span>👉</span>
                  <div>Choose the next item in the pattern.</div>
                </div>
              </div>

              <h3>Choose your level</h3>

              <div className="pf-levels">
                {Object.entries(LEVELS).map(([level, config]) => (
                  <button
                    key={level}
                    className={`pf-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    <strong>{level}</strong>
                    <small>{config.rounds} rounds</small>
                  </button>
                ))}
              </div>

              <div className="pf-center">
                <button className="pf-primary" onClick={startGame}>
                  Start Pattern Focus →
                </button>
              </div>
            </>
          )}

          {phase === "playing" && currentQuestion && (
            <>
              <div className="pf-meta">
                <span>Round {roundIndex + 1} of {settings.rounds}</span>
                <span>⭐ Score: {score}</span>
                <span>{difficulty}</span>
              </div>

              <div className="pf-progress">
                <div
                  className="pf-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <h1 className="pf-title pf-center">
                What comes next?
              </h1>

              <p className="pf-description pf-center">
                Study the pattern and choose the missing item.
              </p>

              <div className="pf-pattern">
                {currentQuestion.sequence.map((item, index) => (
                  <div className="pf-pattern-item" key={index}>
                    {item}
                  </div>
                ))}

                <div className="pf-pattern-item missing">?</div>
              </div>

              <p className="pf-center" style={{ fontWeight: 800 }}>
                Choose the correct next item:
              </p>

              <div className="pf-options">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={`${option}-${index}`}
                    className={`pf-option ${
                      selected === option ? "selected" : ""
                    }`}
                    onClick={() => setSelected(option)}
                    disabled={answered}
                  >
                    {option}
                  </button>
                ))}
              </div>

              <div className="pf-actions">
                <button
                  className="pf-primary"
                  onClick={submitAnswer}
                  disabled={answered || !selected}
                >
                  Submit Answer ✓
                </button>
              </div>

              {feedback && (
                <div
                  className={`pf-feedback ${
                    feedback.startsWith("Excellent") ? "good" : "try"
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  {feedback}
                </div>
              )}
            </>
          )}

          {phase === "result" && (
            <div className="pf-center">
              <div style={{ fontSize: 55 }}>🏆</div>
              <h1 className="pf-title">Great work!</h1>

              <p className="pf-description">
                You completed Pattern Focus.
              </p>

              <div className="pf-result-score">
                {score}/{settings.rounds}
              </div>

              <h3>Correct answers</h3>

              <p className="pf-description">
                Accuracy: {Math.round((score / settings.rounds) * 100)}%
              </p>

              <div className="pf-feedback good">
                You spotted the patterns and completed the challenge. Well done!
              </div>

              <p style={{ color: "#64748b", fontWeight: 700 }}>
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="pf-actions">
                <button className="pf-primary" onClick={startGame}>
                  Play Again ↻
                </button>

                <button
                  className="pf-primary"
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
