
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
    {
      instruction: "Touch the star.",
      icon: "⭐",
      options: ["⭐", "🍎", "🐱", "🚗"],
      answer: "⭐",
    },
    {
      instruction: "Find the apple.",
      icon: "🍎",
      options: ["🐶", "🍎", "🌙", "⚽"],
      answer: "🍎",
    },
    {
      instruction: "Choose the animal that says meow.",
      icon: "🐱",
      options: ["🐱", "🚀", "🍋", "🌻"],
      answer: "🐱",
    },
    {
      instruction: "Find the vehicle.",
      icon: "🚗",
      options: ["🍇", "🐼", "🚗", "⭐"],
      answer: "🚗",
    },
    {
      instruction: "Choose the yellow fruit.",
      icon: "🍋",
      options: ["🍓", "🍋", "🍉", "🍇"],
      answer: "🍋",
    },
  ],
  Medium: [
    {
      instruction: "Choose the object used for writing.",
      icon: "✏️",
      options: ["✏️", "🥄", "⚽", "🧸"],
      answer: "✏️",
    },
    {
      instruction: "Find the animal that can swim.",
      icon: "🐟",
      options: ["🐟", "🐔", "🦋", "🐈"],
      answer: "🐟",
    },
    {
      instruction: "Choose the object that tells time.",
      icon: "⏰",
      options: ["📚", "⏰", "🍎", "🎈"],
      answer: "⏰",
    },
    {
      instruction: "Find the thing that grows in a garden.",
      icon: "🌻",
      options: ["🚲", "🌻", "📱", "🥛"],
      answer: "🌻",
    },
    {
      instruction: "Choose the object used when it rains.",
      icon: "☂️",
      options: ["☂️", "🕶️", "⚽", "🎸"],
      answer: "☂️",
    },
    {
      instruction: "Find the musical instrument.",
      icon: "🎸",
      options: ["🍉", "🚗", "🎸", "📖"],
      answer: "🎸",
    },
  ],
  Hard: [
    {
      instruction: "Choose the animal, then the fruit.",
      sequence: ["🐘", "🍎"],
      options: ["🍎", "🚗", "🐘", "⭐"],
      answer: ["🐘", "🍎"],
    },
    {
      instruction: "Choose the vehicle, then the musical instrument.",
      sequence: ["🚲", "🎸"],
      options: ["🎸", "🐶", "🚲", "🍋"],
      answer: ["🚲", "🎸"],
    },
    {
      instruction: "Choose the fruit, then the animal, then the star.",
      sequence: ["🍇", "🐼", "⭐"],
      options: ["⭐", "🍇", "🚀", "🐼"],
      answer: ["🍇", "🐼", "⭐"],
    },
    {
      instruction: "Choose the flower, then the vehicle.",
      sequence: ["🌻", "🚗"],
      options: ["🚗", "🌻", "🍎", "🐱"],
      answer: ["🌻", "🚗"],
    },
    {
      instruction: "Choose the animal, then the star, then the fruit.",
      sequence: ["🦁", "⭐", "🍓"],
      options: ["🍓", "🦁", "⭐", "🚲"],
      answer: ["🦁", "⭐", "🍓"],
    },
    {
      instruction: "Choose the musical instrument, then the animal.",
      sequence: ["🎹", "🐸"],
      options: ["🐸", "🍋", "🎹", "🌙"],
      answer: ["🎹", "🐸"],
    },
    {
      instruction: "Choose the vehicle, then the fruit, then the flower.",
      sequence: ["🚀", "🍍", "🌷"],
      options: ["🌷", "🚀", "🍍", "🐶"],
      answer: ["🚀", "🍍", "🌷"],
    },
    {
      instruction: "Choose the star, then the animal, then the vehicle.",
      sequence: ["⭐", "🐵", "🚕"],
      options: ["🚕", "⭐", "🐵", "🍎"],
      answer: ["⭐", "🐵", "🚕"],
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

const speak = (text) => {
  if (!("speechSynthesis" in window)) return false;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.85;
  utterance.pitch = 1;
  utterance.lang = "en-US";

  window.speechSynthesis.speak(utterance);
  return true;
};

export default function ListenAndReact() {
  const navigate = useNavigate();
  const timeoutRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  const [difficulty, setDifficulty] = useState("Easy");
  const [phase, setPhase] = useState("intro");
  const [questions, setQuestions] = useState([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [selected, setSelected] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [audioSupported, setAudioSupported] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const settings = LEVELS[difficulty];
  const currentQuestion = questions[roundIndex];

  useEffect(() => {
    setAudioSupported("speechSynthesis" in window);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const startGame = () => {
    const selectedQuestions = shuffle(QUESTION_BANK[difficulty]);

    setQuestions(selectedQuestions);
    setRoundIndex(0);
    setSelected([]);
    setFeedback("");
    setAnswered(false);
    setScore(0);
    setSaveMessage("");
    startTimeRef.current = Date.now();
    setPhase("playing");
  };

  const playInstruction = () => {
    if (!currentQuestion) return;

    const instruction = currentQuestion.instruction;
    const success = speak(instruction);

    if (!success) {
      setFeedback("Audio is not supported in this browser. Read the instruction below.");
    } else {
      setFeedback("Listen carefully to the instruction.");
    }
  };

  const finishGame = async (finalScore) => {
    setPhase("result");
    setSaving(true);

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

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
          activityName: "Listen & React",
          subject: null,
          topic: "Listening Attention",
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

      const data = await response.json().catch(() => null);

      if (!response.ok || data?.success !== true) {
        const detail = data?.message || "Could not save activity";
        throw new Error(`${detail} (HTTP ${response.status})`);
      }

      setSaveMessage(data.message || "Your result has been saved!");
    } catch (error) {
      console.error("Listen & React save error:", error);
      setSaveMessage(
        error instanceof Error
          ? error.message
          : "Game completed, but the result could not be saved."
      );
    } finally {
      setSaving(false);
    }
  };

  const submitAnswer = () => {
    if (answered || !currentQuestion) return;

    const expected = currentQuestion.answer;
    let correct = false;

    if (Array.isArray(expected)) {
      correct =
        selected.length === expected.length &&
        selected.every((item, index) => item === expected[index]);
    } else {
      correct = selected.length === 1 && selected[0] === expected;
    }

    const updatedScore = correct ? score + 1 : score;

    setScore(updatedScore);
    setAnswered(true);
    setFeedback(
      correct
        ? "Excellent listening! You followed the instruction correctly."
        : "Good try! Listen again and keep practising."
    );

    timeoutRef.current = setTimeout(() => {
      const nextIndex = roundIndex + 1;

      if (nextIndex >= settings.rounds) {
        finishGame(updatedScore);
        return;
      }

      setRoundIndex(nextIndex);
      setSelected([]);
      setFeedback("");
      setAnswered(false);
    }, 1400);
  };

  const selectOption = (option) => {
    if (answered || !currentQuestion) return;

    const expected = currentQuestion.answer;
    const maxSelections = Array.isArray(expected) ? expected.length : 1;

    if (selected.includes(option)) {
      setSelected((previous) => previous.filter((item) => item !== option));
      return;
    }

    if (selected.length < maxSelections) {
      setSelected((previous) => [...previous, option]);
    }
  };

  const progress = questions.length
    ? ((roundIndex + (answered ? 1 : 0)) / settings.rounds) * 100
    : 0;

  return (
    <div className="listen-react-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .listen-react-page {
          min-height: 100vh;
          padding: 24px 16px 40px;
          background:
            radial-gradient(circle at 8% 10%, #fff2bd 0, transparent 28%),
            radial-gradient(circle at 92% 85%, #dceeff 0, transparent 30%),
            #f7f9ff;
          font-family: Arial, sans-serif;
          color: #172554;
        }

        .lr-container {
          max-width: 850px;
          margin: 0 auto;
        }

        .lr-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }

        .lr-brand {
          font-size: 25px;
          font-weight: 900;
          color: #172554;
          letter-spacing: -1px;
        }

        .lr-brand span {
          color: #e6a700;
        }

        .lr-nav {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .lr-nav button {
          border: 1px solid #dbe3f1;
          background: white;
          color: #263b69;
          padding: 10px 15px;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .lr-nav button:hover {
          background: #fff3c4;
          transform: translateY(-2px);
        }

        .lr-card {
          background: rgba(255,255,255,0.97);
          border: 1px solid #e5eaf4;
          border-radius: 25px;
          padding: 30px;
          box-shadow: 0 14px 40px rgba(35,55,100,0.09);
          animation: lrEnter 0.4s ease;
        }

        @keyframes lrEnter {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .lr-kicker {
          display: inline-block;
          background: #fff3c4;
          color: #805800;
          padding: 7px 13px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.5px;
        }

        .lr-title {
          font-size: clamp(27px, 5vw, 38px);
          margin: 15px 0 8px;
          color: #172554;
        }

        .lr-description {
          color: #64748b;
          line-height: 1.7;
          margin: 0 0 22px;
        }

        .lr-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 24px 0;
        }

        .lr-level {
          padding: 17px 10px;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          background: white;
          cursor: pointer;
          color: #334155;
          transition: 0.2s;
        }

        .lr-level.active {
          border-color: #eab308;
          background: #fffbeb;
          color: #854d0e;
          box-shadow: 0 5px 16px rgba(234,179,8,0.12);
        }

        .lr-level strong {
          display: block;
          font-size: 17px;
          margin-bottom: 5px;
        }

        .lr-level small {
          font-size: 12px;
        }

        .lr-primary {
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

        .lr-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(234,179,8,0.3);
        }

        .lr-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .lr-secondary {
          border: 1px solid #d8e1ef;
          background: white;
          color: #263b69;
          padding: 12px 18px;
          border-radius: 12px;
          font-weight: 800;
          cursor: pointer;
        }

        .lr-progress {
          height: 9px;
          background: #e9eef7;
          border-radius: 20px;
          overflow: hidden;
          margin: 18px 0 24px;
        }

        .lr-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #f5c542, #f59e0b);
          border-radius: 20px;
          transition: width 0.4s ease;
        }

        .lr-meta {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          color: #64748b;
          font-size: 13px;
          font-weight: 700;
          flex-wrap: wrap;
        }

        .lr-audio-panel {
          background: linear-gradient(135deg, #edf4ff, #f4efff);
          border: 1px solid #dce7fa;
          border-radius: 20px;
          padding: 24px 15px;
          text-align: center;
          margin: 22px 0;
        }

        .lr-sound-icon {
          width: 78px;
          height: 78px;
          display: grid;
          place-items: center;
          margin: 0 auto 15px;
          background: white;
          border-radius: 50%;
          font-size: 36px;
          box-shadow: 0 6px 18px rgba(35,55,100,0.1);
          animation: lrPulse 2s infinite;
        }

        @keyframes lrPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }

        .lr-options {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 13px;
          margin: 24px 0;
        }

        .lr-option {
          min-height: 105px;
          border: 2px solid #dfe7f4;
          border-radius: 18px;
          background: linear-gradient(145deg, #f8fbff, #edf3ff);
          font-size: 40px;
          cursor: pointer;
          transition: 0.2s;
        }

        .lr-option:hover:not(:disabled) {
          transform: translateY(-4px);
          border-color: #eab308;
        }

        .lr-option.selected {
          border-color: #eab308;
          background: #fff7d6;
          box-shadow: 0 5px 15px rgba(234,179,8,0.15);
        }

        .lr-option:disabled {
          cursor: default;
          opacity: 0.8;
        }

        .lr-selected {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 10px;
          min-height: 55px;
          margin: 15px 0;
        }

        .lr-selected-item {
          background: #fff3c4;
          border: 1px solid #f2d77b;
          border-radius: 12px;
          padding: 8px 14px;
          font-size: 25px;
        }

        .lr-feedback {
          padding: 14px;
          border-radius: 13px;
          margin: 18px 0;
          font-weight: 700;
          line-height: 1.5;
          animation: lrEnter 0.25s ease;
        }

        .lr-feedback.good {
          background: #e8f8ed;
          color: #166534;
        }

        .lr-feedback.try {
          background: #fff4dc;
          color: #854d0e;
        }

        .lr-center {
          text-align: center;
        }

        .lr-instructions {
          display: grid;
          gap: 12px;
          margin: 22px 0;
        }

        .lr-instruction {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px;
          background: #f8faff;
          border-radius: 13px;
          color: #475569;
          line-height: 1.5;
        }

        .lr-instruction span {
          font-size: 22px;
        }

        .lr-result-score {
          font-size: 58px;
          font-weight: 900;
          color: #d69b00;
          margin: 15px 0 5px;
        }

        .lr-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 22px;
        }

        @media (max-width: 600px) {
          .lr-card { padding: 22px 16px; }
          .lr-levels { grid-template-columns: 1fr; }
          .lr-options { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .lr-option { min-height: 85px; font-size: 34px; }
          .lr-title { font-size: 28px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .listen-react-page *,
          .listen-react-page *::before,
          .listen-react-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="lr-container">
        <header className="lr-header">
          <div className="lr-brand">
            Play<span>Able</span>
          </div>

          <nav className="lr-nav">
            <button
              onClick={() => navigate("/student-dashboard")}
              disabled={saving}
            >
              ← Dashboard
            </button>
            <button onClick={() => navigate(-1)} disabled={saving}>
              Back
            </button>
          </nav>
        </header>

        <main className="lr-card">
          <div className="lr-kicker">FOCUS & SELF-REGULATION</div>

          {phase === "intro" && (
            <>
              <h1 className="lr-title">🎧 Listen & React</h1>

              <p className="lr-description">
                Listen to a spoken instruction and choose the correct picture.
                Some rounds ask you to remember a short sequence.
              </p>

              <div className="lr-instructions">
                <div className="lr-instruction">
                  <span>🎧</span>
                  <div>Press Play Instruction and listen carefully.</div>
                </div>
                <div className="lr-instruction">
                  <span>🧠</span>
                  <div>Remember the instruction and its order.</div>
                </div>
                <div className="lr-instruction">
                  <span>👆</span>
                  <div>Select the correct picture or picture sequence.</div>
                </div>
              </div>

              <h3>Choose your level</h3>

              <div className="lr-levels">
                {Object.entries(LEVELS).map(([level, config]) => (
                  <button
                    key={level}
                    className={`lr-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    <strong>{level}</strong>
                    <small>{config.rounds} rounds</small>
                  </button>
                ))}
              </div>

              <div className="lr-center">
                <button
                  className="lr-primary"
                  onClick={startGame}
                  disabled={saving}
                >
                  Start Listening Game →
                </button>
              </div>
            </>
          )}

          {phase === "playing" && currentQuestion && (
            <>
              <div className="lr-meta">
                <span>Round {roundIndex + 1} of {settings.rounds}</span>
                <span>⭐ Score: {score}</span>
                <span>{difficulty}</span>
              </div>

              <div className="lr-progress">
                <div
                  className="lr-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <h1 className="lr-title lr-center">
                Listen carefully!
              </h1>

              <div className="lr-audio-panel">
                <div className="lr-sound-icon">🔊</div>

                <p className="lr-description">
                  {audioSupported
                    ? "Press the button to hear the instruction."
                    : "Audio is unavailable. Read the instruction below."}
                </p>

                <button className="lr-primary" onClick={playInstruction}>
                  ▶ Play Instruction
                </button>

                <p style={{ color: "#64748b", marginTop: 15 }}>
                  {currentQuestion.instruction}
                </p>
              </div>

              <p className="lr-center" style={{ fontWeight: 800 }}>
                {Array.isArray(currentQuestion.answer)
                  ? `Select ${currentQuestion.answer.length} pictures in the spoken order.`
                  : "Select the correct picture."}
              </p>

              <div className="lr-options">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={`${roundIndex}-${option}-${index}`}
                    className={`lr-option ${
                      selected.includes(option) ? "selected" : ""
                    }`}
                    onClick={() => selectOption(option)}
                    disabled={answered}
                    aria-label={`Select ${option}`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              {Array.isArray(currentQuestion.answer) && (
                <div className="lr-center">
                  <strong>Your selected order:</strong>
                  <div className="lr-selected">
                    {selected.map((item, index) => (
                      <span className="lr-selected-item" key={`${item}-${index}`}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="lr-actions">
                <button
                  className="lr-secondary"
                  onClick={() => setSelected([])}
                  disabled={answered || selected.length === 0}
                >
                  Clear Selection
                </button>

                <button
                  className="lr-primary"
                  onClick={submitAnswer}
                  disabled={
                    answered ||
                    selected.length !==
                      (Array.isArray(currentQuestion.answer)
                        ? currentQuestion.answer.length
                        : 1)
                  }
                >
                  Submit Answer ✓
                </button>
              </div>

              {feedback && (
                <div
                  className={`lr-feedback ${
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
            <div className="lr-center">
              <div style={{ fontSize: 55 }}>🏆</div>
              <h1 className="lr-title">Well done!</h1>

              <p className="lr-description">
                You completed Listen & React.
              </p>

              <div className="lr-result-score">
                {score}/{settings.rounds}
              </div>

              <h3>Correct answers</h3>

              <p className="lr-description">
                Accuracy: {Math.round((score / settings.rounds) * 100)}%
              </p>

              <div className="lr-feedback good">
                Great effort! You practised listening and following instructions.
              </div>

              <p style={{ color: "#64748b", fontWeight: 700 }}>
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="lr-actions">
                <button className="lr-primary" onClick={startGame}>
                  Play Again ↻
                </button>

                <button
                  className="lr-secondary"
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
