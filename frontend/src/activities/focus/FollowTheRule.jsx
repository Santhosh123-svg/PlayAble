
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  Trophy,
  Clock,
  RotateCcw,
  Lightbulb,
  CheckCircle,
  Star,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const levels = {
  Easy: { rounds: 4, correctCount: 2 },
  Medium: { rounds: 6, correctCount: 3 },
  Hard: { rounds: 8, correctCount: 4 },
};

const questionBank = [
  {
    rule: "Select only animals",
    emoji: "🐾",
    correct: ["🐶", "🐱", "🐘", "🦁"],
    wrong: ["🚗", "🍎", "⚽", "📚"],
    hint: "Think about living creatures that can move on their own.",
  },
  {
    rule: "Select only fruits",
    emoji: "🍓",
    correct: ["🍎", "🍌", "🍇", "🍊"],
    wrong: ["🥕", "🚲", "🐟", "📘"],
    hint: "These are sweet foods that grow on plants.",
  },
  {
    rule: "Select things that can fly",
    emoji: "🪽",
    correct: ["✈️", "🦋", "🐦", "🚁"],
    wrong: ["🚗", "🐘", "🪑", "🍉"],
    hint: "Look for things that travel through the air.",
  },
  {
    rule: "Select only school items",
    emoji: "🎒",
    correct: ["✏️", "📚", "📏", "🖍️"],
    wrong: ["🍕", "🚗", "🐱", "⚽"],
    hint: "Think about things used for learning in a classroom.",
  },
  {
    rule: "Select only things found in nature",
    emoji: "🌿",
    correct: ["🌳", "🌸", "🍃", "🌻"],
    wrong: ["📱", "🚲", "⌚", "🧸"],
    hint: "Look for things that occur naturally outdoors.",
  },
  {
    rule: "Select only transport",
    emoji: "🚙",
    correct: ["🚗", "🚂", "🚲", "🚌"],
    wrong: ["🍎", "🐶", "📖", "🌷"],
    hint: "These help people travel from one place to another.",
  },
  {
    rule: "Select only things you can wear",
    emoji: "👕",
    correct: ["👟", "🧢", "🧥", "👖"],
    wrong: ["🍌", "🚂", "🐠", "📚"],
    hint: "Think about things that can be worn on your body.",
  },
  {
    rule: "Select only musical instruments",
    emoji: "🎵",
    correct: ["🎸", "🥁", "🎹", "🎺"],
    wrong: ["🚗", "🍉", "🐢", "📏"],
    hint: "These objects are used to make music.",
  },
];

const shuffle = (items) => {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

const createRound = (question, correctCount) => {
  const correct = shuffle(question.correct).slice(0, correctCount);
  const wrong = shuffle(question.wrong).slice(0, 4);

  const items = shuffle([
    ...correct.map((emoji, index) => ({
      id: `correct-${index}`,
      emoji,
      isCorrect: true,
    })),
    ...wrong.map((emoji, index) => ({
      id: `wrong-${index}`,
      emoji,
      isCorrect: false,
    })),
  ]);

  return {
    ...question,
    items,
    correctCount,
  };
};

export default function FollowTheRule() {
  const navigate = useNavigate();

  const [difficulty, setDifficulty] = useState("Easy");
  const [rounds, setRounds] = useState([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [selectedItems, setSelectedItems] = useState([]);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState("ready");
  const [showHint, setShowHint] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const [answered, setAnswered] = useState(false);

  const startTime = useRef(null);
  const timerRef = useRef(null);
  const nextTimerRef = useRef(null);

  const settings = levels[difficulty];
  const totalQuestions = settings.rounds;
  const currentRound = rounds[roundIndex];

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

    const selectedQuestions = shuffle(questionBank).slice(
      0,
      settings.rounds
    );

    const newRounds = selectedQuestions.map((question) =>
      createRound(question, settings.correctCount)
    );

    setRounds(newRounds);
    setRoundIndex(0);
    setSelectedItems([]);
    setScore(0);
    setFeedback("");
    setShowHint(false);
    setAnswered(false);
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
          activityName: "Follow the Rule",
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
        setSaveMessage("Activity completed, but result could not be saved.");
      } else {
        setSaveMessage("Your result has been saved successfully!");
      }
    } catch (error) {
      console.error("Follow the Rule save error:", error);
      setSaveMessage("Server connection failed. Your activity is still complete.");
    } finally {
      setSaving(false);
    }
  };

  const goToNextRound = (newScore) => {
    if (roundIndex + 1 < totalQuestions) {
      setRoundIndex((previous) => previous + 1);
      setSelectedItems([]);
      setFeedback("");
      setShowHint(false);
      setAnswered(false);
    } else {
      finishGame(newScore);
    }
  };

  const toggleItem = (item) => {
    if (answered) return;

    setSelectedItems((previous) => {
      if (previous.includes(item.id)) {
        return previous.filter((id) => id !== item.id);
      }

      return [...previous, item.id];
    });
  };

  const checkAnswer = () => {
    if (!currentRound || answered || selectedItems.length === 0) {
      return;
    }

    setAnswered(true);

    const selected = currentRound.items.filter((item) =>
      selectedItems.includes(item.id)
    );

    const correctSelected = selected.filter(
      (item) => item.isCorrect
    ).length;

    const wrongSelected = selected.filter(
      (item) => !item.isCorrect
    ).length;

    const missedCorrect = currentRound.correctCount - correctSelected;

    const isCorrect = wrongSelected === 0 && missedCorrect === 0;

    const newScore = isCorrect ? score + 1 : score;

    if (isCorrect) {
      setScore(newScore);
      setFeedback("Excellent! You followed the rule correctly! ⭐");
    } else {
      setFeedback(
        `Good try! You found ${correctSelected} correct item(s). Let's learn from this round.`
      );
    }

    nextTimerRef.current = setTimeout(() => {
      goToNextRound(newScore);
    }, 1600);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remaining
    ).padStart(2, "0")}`;
  };

  const accuracy = Math.round(
    (score / totalQuestions) * 100
  );

  const getMessage = () => {
    if (accuracy >= 80) {
      return "Wonderful attention! You followed the rules carefully.";
    }

    if (accuracy >= 50) {
      return "Good effort! Practise observing the rule before choosing.";
    }

    return "Keep practising! Take your time and look carefully at each item.";
  };

  return (
    <div className="rule-page">
      <style>{`
        * { box-sizing: border-box; }

        .rule-page {
          min-height: 100vh;
          padding: 24px;
          background: linear-gradient(135deg, #fffbea, #eff6ff);
          color: #172554;
          font-family: Inter, Arial, sans-serif;
        }

        .rule-shell {
          max-width: 1000px;
          margin: auto;
        }

        .rule-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 25px;
        }

        .rule-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 25px;
          font-weight: 950;
        }

        .rule-logo {
          padding: 9px 12px;
          background: #ffdf75;
          border-radius: 13px;
        }

        .rule-nav {
          display: flex;
          gap: 10px;
        }

        .rule-btn {
          border: 0;
          border-radius: 12px;
          padding: 12px 16px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          font-weight: 850;
          cursor: pointer;
          transition: .2s ease;
        }

        .rule-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 7px 18px #17255420;
        }

        .rule-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .rule-home {
          background: white;
          color: #172554;
          border: 1px solid #e2e8f0;
        }

        .rule-dark {
          background: #172554;
          color: white;
        }

        .rule-card {
          background: white;
          padding: 30px;
          border-radius: 25px;
          border: 1px solid #e9edf5;
          box-shadow: 0 15px 45px #17255412;
          animation: ruleFade .4s ease;
        }

        .rule-title {
          font-size: clamp(28px, 4vw, 38px);
          font-weight: 950;
          margin: 0 0 10px;
        }

        .rule-muted {
          color: #64748b;
          line-height: 1.7;
        }

        .rule-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 22px 0;
        }

        .rule-level {
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 15px;
          padding: 15px 8px;
          cursor: pointer;
          color: #334155;
          font-weight: 850;
        }

        .rule-level.active {
          background: #fff8dc;
          border-color: #eab308;
          color: #854d0e;
        }

        .rule-start {
          width: 100%;
          background: #172554;
          color: white;
          padding: 16px;
          font-size: 17px;
        }

        .rule-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }

        .rule-stat {
          background: #f8fafc;
          border: 1px solid #edf0f5;
          border-radius: 15px;
          padding: 13px;
          text-align: center;
          color: #64748b;
          font-size: 14px;
        }

        .rule-stat strong {
          display: block;
          color: #172554;
          font-size: 22px;
          margin-top: 5px;
        }

        .rule-progress {
          height: 9px;
          background: #edf0f5;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 23px;
        }

        .rule-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #facc15, #f59e0b);
          transition: width .3s ease;
        }

        .rule-instruction {
          background: #eff6ff;
          border: 2px solid #bfdbfe;
          border-radius: 18px;
          padding: 19px;
          text-align: center;
          margin: 20px 0;
        }

        .rule-instruction small {
          display: block;
          color: #64748b;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .rule-instruction strong {
          font-size: clamp(21px, 4vw, 29px);
          color: #1d4ed8;
        }

        .rule-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 13px;
          margin: 25px 0;
        }

        .rule-item {
          min-height: 105px;
          border: 2px solid #e2e8f0;
          border-radius: 17px;
          background: #ffffff;
          font-size: 43px;
          cursor: pointer;
          transition: .2s ease;
          position: relative;
        }

        .rule-item:hover:not(:disabled) {
          transform: translateY(-3px);
          border-color: #93c5fd;
          background: #f8fbff;
        }

        .rule-item.chosen {
          border: 3px solid #2563eb;
          background: #eff6ff;
          box-shadow: 0 5px 15px #2563eb20;
        }

        .rule-item:disabled {
          cursor: default;
        }

        .rule-item.correct-answer {
          border-color: #16a34a;
          background: #f0fdf4;
        }

        .rule-item.wrong-answer {
          border-color: #ef4444;
          background: #fef2f2;
        }

        .rule-hint {
          background: #fffbeb;
          border: 1px solid #fde68a;
          color: #92400e;
          border-radius: 14px;
          padding: 13px;
          margin: 14px 0;
          line-height: 1.5;
        }

        .rule-feedback {
          text-align: center;
          min-height: 45px;
          font-size: 17px;
          color: #2563eb;
          font-weight: 850;
        }

        .rule-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 15px;
        }

        .rule-check {
          background: #172554;
          color: white;
          padding: 14px 25px;
        }

        .rule-hint-btn {
          background: #fff3c4;
          color: #854d0e;
          padding: 14px 20px;
        }

        .rule-result {
          text-align: center;
        }

        .rule-result-score {
          color: #d49a00;
          font-size: 52px;
          font-weight: 950;
          margin: 18px 0;
        }

        .rule-result-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 24px;
        }

        .rule-save {
          color: #64748b;
          font-size: 14px;
        }

        @keyframes ruleFade {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 600px) {
          .rule-page { padding: 13px; }
          .rule-card { padding: 20px 14px; }
          .rule-grid { gap: 8px; }
          .rule-item { min-height: 75px; font-size: 32px; }
          .rule-stats { gap: 6px; }
          .rule-stat { font-size: 12px; padding: 9px 4px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .rule-page *, .rule-page *::before, .rule-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="rule-shell">
        <header className="rule-header">
          <div className="rule-brand">
            <span className="rule-logo">🎮</span>
            PlayAble
          </div>

          <div className="rule-nav">
            <button
              className="rule-btn rule-home"
              onClick={() => navigate("/student-dashboard")}
              disabled={saving}
            >
              <Home size={17} /> Dashboard
            </button>

            <button
              className="rule-btn rule-dark"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              <ArrowLeft size={17} /> Back
            </button>
          </div>
        </header>

        <main className="rule-card">
          {status === "ready" && (
            <>
              <h1 className="rule-title">Follow the Rule 🧩</h1>

              <p className="rule-muted">
                Read the rule first. Then select every item that matches it.
                Take your time and check your choices before submitting.
              </p>

              <h3>Choose difficulty</h3>

              <div className="rule-levels">
                {Object.keys(levels).map((level) => (
                  <button
                    key={level}
                    className={`rule-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    {level}
                    <br />
                    <small>{levels[level].rounds} rounds</small>
                  </button>
                ))}
              </div>

              <button
                className="rule-btn rule-start"
                onClick={startGame}
              >
                Start Activity <Star size={18} />
              </button>
            </>
          )}

          {status === "playing" && currentRound && (
            <>
              <div className="rule-stats">
                <div className="rule-stat">
                  Round
                  <strong>{roundIndex + 1}/{totalQuestions}</strong>
                </div>

                <div className="rule-stat">
                  Score
                  <strong>{score}</strong>
                </div>

                <div className="rule-stat">
                  <Clock size={16} />
                  <strong>{formatTime(elapsed)}</strong>
                </div>
              </div>

              <div className="rule-progress">
                <div
                  className="rule-progress-fill"
                  style={{
                    width: `${((roundIndex + 1) / totalQuestions) * 100}%`,
                  }}
                />
              </div>

              <div className="rule-instruction">
                <small>YOUR RULE</small>
                <strong>{currentRound.rule}</strong>
              </div>

              <p className="rule-muted" style={{ textAlign: "center" }}>
                Select all matching items. You can change your choices before checking.
              </p>

              <div className="rule-grid">
                {currentRound.items.map((item) => {
                  const isChosen = selectedItems.includes(item.id);

                  let itemClass = isChosen ? "chosen" : "";

                  if (answered && item.isCorrect) {
                    itemClass += " correct-answer";
                  } else if (answered && isChosen && !item.isCorrect) {
                    itemClass += " wrong-answer";
                  }

                  return (
                    <button
                      key={item.id}
                      className={`rule-item ${itemClass}`}
                      onClick={() => toggleItem(item)}
                      disabled={answered}
                      aria-label={`Select ${item.emoji}`}
                      aria-pressed={isChosen}
                    >
                      {item.emoji}

                      {answered && item.isCorrect && (
                        <CheckCircle
                          size={17}
                          color="#16a34a"
                          style={{
                            position: "absolute",
                            top: 5,
                            right: 5,
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {showHint && (
                <div className="rule-hint">
                  <Lightbulb size={17} /> {currentRound.hint}
                </div>
              )}

              <div className="rule-feedback" aria-live="polite">
                {feedback}
              </div>

              <div className="rule-actions">
                <button
                  className="rule-btn rule-hint-btn"
                  onClick={() => setShowHint(true)}
                  disabled={showHint || answered}
                >
                  <Lightbulb size={17} /> Show Hint
                </button>

                <button
                  className="rule-btn rule-check"
                  onClick={checkAnswer}
                  disabled={selectedItems.length === 0 || answered}
                >
                  Check Answer <CheckCircle size={17} />
                </button>
              </div>
            </>
          )}

          {status === "completed" && (
            <div className="rule-result">
              <Trophy size={65} color="#eab308" />

              <h1 className="rule-title">Well Done!</h1>

              <p className="rule-muted">
                You completed the Follow the Rule activity.
              </p>

              <div className="rule-result-score">
                {score}/{totalQuestions}
              </div>

              <h2>{accuracy}% Accuracy</h2>

              <div className="rule-stats">
                <div className="rule-stat">
                  Correct rounds
                  <strong>{score}</strong>
                </div>

                <div className="rule-stat">
                  Time taken
                  <strong>{formatTime(elapsed)}</strong>
                </div>

                <div className="rule-stat">
                  Difficulty
                  <strong>{difficulty}</strong>
                </div>
              </div>

              <p className="rule-muted">{getMessage()}</p>

              <p className="rule-save" aria-live="polite">
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="rule-result-actions">
                <button
                  className="rule-btn rule-start"
                  style={{ width: "auto" }}
                  onClick={startGame}
                  disabled={saving}
                >
                  <RotateCcw size={17} /> Play Again
                </button>

                <button
                  className="rule-btn rule-home"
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
