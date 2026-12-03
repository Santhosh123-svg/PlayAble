
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_BASE_URL;

const LEVELS = {
  Easy: { rounds: 4, pairs: 4 },
  Medium: { rounds: 5, pairs: 6 },
  Hard: { rounds: 6, pairs: 8 },
};

const PICTURE_BANK = [
  "🐱", "🐶", "🦊", "🐼", "🐸", "🐵",
  "🦁", "🐰", "🐻", "🐯", "🐨", "🐮",
  "🍎", "🍋", "🍇", "🍓", "🍉", "🍍",
  "⭐", "🌈", "⚽", "🚗", "🚀", "🎈",
  "🌻", "🌙", "🐠", "🦋", "🌳", "🎸",
];

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const createRound = (pairCount) => {
  const pictures = shuffle(PICTURE_BANK).slice(0, pairCount);
  const cards = shuffle(
    pictures.map((picture, index) => ({
      id: `${index}-${picture}`,
      picture,
    }))
  );

  return { cards, pictures };
};

export default function PictureRecall() {
  const navigate = useNavigate();
  const timeoutRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  const [difficulty, setDifficulty] = useState("Easy");
  const [phase, setPhase] = useState("intro");
  const [rounds, setRounds] = useState([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [answered, setAnswered] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const settings = LEVELS[difficulty];
  const currentRound = rounds[roundIndex];
  const currentQuestion = currentRound?.pictures[questionIndex];

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const startGame = () => {
    const newRounds = Array.from(
      { length: settings.rounds },
      () => createRound(settings.pairs)
    );

    setRounds(newRounds);
    setRoundIndex(0);
    setQuestionIndex(0);
    setSelectedPosition(null);
    setScore(0);
    setFeedback("");
    setAnswered(false);
    setVisible(true);
    setSaveMessage("");
    startTimeRef.current = Date.now();
    setPhase("observe");
  };

  const hidePictures = () => {
    setVisible(false);
    setPhase("question");
  };

  const finishGame = async (finalScore) => {
    setPhase("result");
    setSaving(true);

    const durationSeconds = Math.max(
      1,
      Math.floor((Date.now() - startTimeRef.current) / 1000)
    );

    const totalQuestions = settings.rounds * settings.pairs;
    const accuracy = Math.round((finalScore / totalQuestions) * 100);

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
          activityName: "Picture Recall",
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
      console.error("Picture Recall save error:", error);
      setSaveMessage("Game completed, but the result could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const moveToNextQuestion = (updatedScore) => {
    const nextQuestion = questionIndex + 1;

    if (nextQuestion < settings.pairs) {
      setQuestionIndex(nextQuestion);
      setSelectedPosition(null);
      setFeedback("");
      setAnswered(false);
      return;
    }

    const nextRound = roundIndex + 1;

    if (nextRound < settings.rounds) {
      setRoundIndex(nextRound);
      setQuestionIndex(0);
      setSelectedPosition(null);
      setFeedback("");
      setAnswered(false);
      setVisible(true);
      setPhase("observe");
      return;
    }

    finishGame(updatedScore);
  };

  const selectPosition = (position) => {
    if (answered || visible) return;

    const correctPosition = currentRound.cards.findIndex(
      (card) => card.picture === currentQuestion
    );

    const correct = position === correctPosition;
    const updatedScore = correct ? score + 1 : score;

    setScore(updatedScore);
    setSelectedPosition(position);
    setAnswered(true);
    setFeedback(
      correct
        ? "Excellent memory! You found the correct position."
        : `Good try! The picture was in position ${correctPosition + 1}.`
    );

    timeoutRef.current = setTimeout(() => {
      moveToNextQuestion(updatedScore);
    }, 1300);
  };

  const progress = rounds.length
    ? (
        (roundIndex * settings.pairs + questionIndex + (answered ? 1 : 0)) /
        (settings.rounds * settings.pairs)
      ) * 100
    : 0;

  return (
    <div className="picture-recall-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .picture-recall-page {
          min-height: 100vh;
          padding: 24px 16px 40px;
          background:
            radial-gradient(circle at 8% 10%, #fff2bd 0, transparent 28%),
            radial-gradient(circle at 92% 85%, #dceeff 0, transparent 30%),
            #f7f9ff;
          font-family: Arial, sans-serif;
          color: #172554;
        }

        .pr-container {
          max-width: 850px;
          margin: 0 auto;
        }

        .pr-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }

        .pr-brand {
          font-size: 25px;
          font-weight: 900;
          color: #172554;
          letter-spacing: -1px;
        }

        .pr-brand span {
          color: #e6a700;
        }

        .pr-nav {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .pr-nav button {
          border: 1px solid #dbe3f1;
          background: white;
          color: #263b69;
          padding: 10px 15px;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .pr-nav button:hover {
          background: #fff3c4;
          transform: translateY(-2px);
        }

        .pr-card {
          background: rgba(255,255,255,0.97);
          border: 1px solid #e5eaf4;
          border-radius: 25px;
          padding: 30px;
          box-shadow: 0 14px 40px rgba(35,55,100,0.09);
          animation: prEnter 0.4s ease;
        }

        @keyframes prEnter {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .pr-kicker {
          display: inline-block;
          background: #fff3c4;
          color: #805800;
          padding: 7px 13px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.5px;
        }

        .pr-title {
          font-size: clamp(27px, 5vw, 38px);
          margin: 15px 0 8px;
          color: #172554;
        }

        .pr-description {
          color: #64748b;
          line-height: 1.7;
          margin: 0 0 22px;
        }

        .pr-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 24px 0;
        }

        .pr-level {
          padding: 17px 10px;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          background: white;
          cursor: pointer;
          color: #334155;
          transition: 0.2s;
        }

        .pr-level.active {
          border-color: #eab308;
          background: #fffbeb;
          color: #854d0e;
          box-shadow: 0 5px 16px rgba(234,179,8,0.12);
        }

        .pr-level strong {
          display: block;
          font-size: 17px;
          margin-bottom: 5px;
        }

        .pr-level small {
          font-size: 12px;
        }

        .pr-primary {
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

        .pr-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(234,179,8,0.3);
        }

        .pr-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pr-progress {
          height: 9px;
          background: #e9eef7;
          border-radius: 20px;
          overflow: hidden;
          margin: 18px 0 24px;
        }

        .pr-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #f5c542, #f59e0b);
          border-radius: 20px;
          transition: width 0.4s ease;
        }

        .pr-meta {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          color: #64748b;
          font-size: 13px;
          font-weight: 700;
          flex-wrap: wrap;
        }

        .pr-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 13px;
          max-width: 580px;
          margin: 25px auto;
        }

        .pr-tile {
          min-height: 105px;
          border: 2px solid #dfe7f4;
          border-radius: 18px;
          background: linear-gradient(145deg, #f8fbff, #edf3ff);
          display: grid;
          place-items: center;
          font-size: 40px;
          cursor: pointer;
          transition: transform 0.2s, border-color 0.2s, background 0.2s;
          box-shadow: 0 5px 13px rgba(35,55,100,0.06);
        }

        .pr-tile:hover:not(:disabled) {
          transform: translateY(-4px);
          border-color: #eab308;
        }

        .pr-tile.hidden {
          background: linear-gradient(145deg, #263b75, #405b9b);
          color: white;
          font-size: 31px;
        }

        .pr-tile.selected {
          border-color: #eab308;
          background: #fff7d6;
          transform: scale(0.96);
        }

        .pr-tile:disabled {
          cursor: default;
        }

        .pr-question {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background: #f0f5ff;
          border: 1px solid #dce7fa;
          border-radius: 16px;
          padding: 15px 20px;
          margin: 15px 0;
          font-size: 20px;
          font-weight: 800;
        }

        .pr-question-icon {
          font-size: 36px;
        }

        .pr-feedback {
          padding: 14px;
          border-radius: 13px;
          margin: 18px 0;
          font-weight: 700;
          line-height: 1.5;
          animation: prEnter 0.25s ease;
        }

        .pr-feedback.good {
          background: #e8f8ed;
          color: #166534;
        }

        .pr-feedback.try {
          background: #fff4dc;
          color: #854d0e;
        }

        .pr-center {
          text-align: center;
        }

        .pr-instructions {
          display: grid;
          gap: 12px;
          margin: 22px 0;
        }

        .pr-instruction {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px;
          background: #f8faff;
          border-radius: 13px;
          color: #475569;
          line-height: 1.5;
        }

        .pr-instruction span {
          font-size: 22px;
        }

        .pr-result-score {
          font-size: 58px;
          font-weight: 900;
          color: #d69b00;
          margin: 15px 0 5px;
        }

        .pr-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 22px;
        }

        @media (max-width: 600px) {
          .pr-card { padding: 22px 16px; }
          .pr-levels { grid-template-columns: 1fr; }
          .pr-grid { gap: 8px; }
          .pr-tile { min-height: 75px; font-size: 30px; }
          .pr-title { font-size: 28px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .picture-recall-page *,
          .picture-recall-page *::before,
          .picture-recall-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="pr-container">
        <header className="pr-header">
          <div className="pr-brand">
            Play<span>Able</span>
          </div>

          <nav className="pr-nav">
            <button onClick={() => navigate("/student-dashboard")} disabled={saving}>
              ← Dashboard
            </button>
            <button onClick={() => navigate(-1)} disabled={saving}>
              Back
            </button>
          </nav>
        </header>

        <main className="pr-card">
          <div className="pr-kicker">FOCUS & SELF-REGULATION</div>

          {phase === "intro" && (
            <>
              <h1 className="pr-title">🖼️ Picture Recall</h1>

              <p className="pr-description">
                Remember where each picture appears. After the pictures are
                hidden, find the correct position for the picture shown.
              </p>

              <div className="pr-instructions">
                <div className="pr-instruction">
                  <span>👀</span>
                  <div>Look carefully at all the pictures in the grid.</div>
                </div>
                <div className="pr-instruction">
                  <span>🙈</span>
                  <div>Press Hide Pictures when you are ready.</div>
                </div>
                <div className="pr-instruction">
                  <span>🧠</span>
                  <div>Find the original position of the requested picture.</div>
                </div>
              </div>

              <h3>Choose your level</h3>

              <div className="pr-levels">
                {Object.entries(LEVELS).map(([level, config]) => (
                  <button
                    key={level}
                    className={`pr-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    <strong>{level}</strong>
                    <small>
                      {config.pairs} pictures · {config.rounds} rounds
                    </small>
                  </button>
                ))}
              </div>

              <div className="pr-center">
                <button className="pr-primary" onClick={startGame}>
                  Start Picture Recall →
                </button>
              </div>
            </>
          )}

          {phase !== "intro" && phase !== "result" && currentRound && (
            <>
              <div className="pr-meta">
                <span>Round {roundIndex + 1} of {settings.rounds}</span>
                <span>Question {questionIndex + 1} of {settings.pairs}</span>
                <span>⭐ Score: {score}</span>
              </div>

              <div className="pr-progress">
                <div
                  className="pr-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {phase === "observe" && (
                <>
                  <h1 className="pr-title pr-center">
                    Remember the pictures!
                  </h1>

                  <p className="pr-description pr-center">
                    Take your time to remember each picture and its position.
                  </p>

                  <div className="pr-grid">
                    {currentRound.cards.map((card, index) => (
                      <div className="pr-tile" key={card.id}>
                        {card.picture}
                      </div>
                    ))}
                  </div>

                  <div className="pr-center">
                    <button className="pr-primary" onClick={hidePictures}>
                      Hide Pictures ✓
                    </button>
                  </div>
                </>
              )}

              {phase === "question" && (
                <>
                  <h1 className="pr-title pr-center">
                    Where was this picture?
                  </h1>

                  <p className="pr-description pr-center">
                    Choose the position where you originally saw this picture.
                  </p>

                  <div className="pr-center">
                    <div className="pr-question">
                      <span className="pr-question-icon">
                        {currentQuestion}
                      </span>
                      Find this picture
                    </div>
                  </div>

                  <div className="pr-grid">
                    {currentRound.cards.map((card, index) => (
                      <button
                        key={card.id}
                        className={`pr-tile hidden ${
                          selectedPosition === index ? "selected" : ""
                        }`}
                        onClick={() => selectPosition(index)}
                        disabled={answered}
                        aria-label={`Choose position ${index + 1}`}
                      >
                        {selectedPosition === index ? "✓" : "?"}
                      </button>
                    ))}
                  </div>

                  {feedback && (
                    <div
                      className={`pr-feedback ${
                        selectedPosition ===
                        currentRound.cards.findIndex(
                          (card) => card.picture === currentQuestion
                        )
                          ? "good"
                          : "try"
                      }`}
                      role="status"
                      aria-live="polite"
                    >
                      {feedback}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {phase === "result" && (
            <div className="pr-center">
              <div style={{ fontSize: 55 }}>🏆</div>
              <h1 className="pr-title">Great effort!</h1>

              <p className="pr-description">
                You completed your Picture Recall activity.
              </p>

              <div className="pr-result-score">
                {score}/{settings.rounds * settings.pairs}
              </div>

              <h3>Correct answers</h3>

              <p className="pr-description">
                Accuracy:{" "}
                {Math.round(
                  (score / (settings.rounds * settings.pairs)) * 100
                )}%
              </p>

              <div className="pr-feedback good">
                Every round is a chance to practise. Keep going at your own pace!
              </div>

              <p style={{ color: "#64748b", fontWeight: 700 }}>
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="pr-actions">
                <button className="pr-primary" onClick={startGame}>
                  Play Again ↻
                </button>

                <button
                  className="pr-primary"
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
