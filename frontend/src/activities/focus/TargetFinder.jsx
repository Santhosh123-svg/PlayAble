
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
  Target,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const settings = {
  Easy: { rounds: 4, objectCount: 12 },
  Medium: { rounds: 5, objectCount: 20 },
  Hard: { rounds: 7, objectCount: 30 },
};

const objectPool = [
  "🍎", "🍌", "🍇", "🍉", "🍓", "🍒",
  "🥝", "🍍", "🥭", "🍑", "🍐", "🍊",
  "🚗", "🚕", "🚌", "🚙", "🚓", "🚑",
  "🐶", "🐱", "🐰", "🐼", "🦊", "🐸",
  "⭐", "🌙", "☀️", "🌈", "☁️", "⚡",
  "⚽", "🏀", "🎾", "🏐", "🏈", "🎱",
  "🌻", "🌹", "🌷", "🌳", "🍀", "🌵",
  "✏️", "📚", "📏", "🖊️", "📎", "📐",
];

const targetGroups = [
  ["🍎", "🍌", "🍇", "🍉", "🍓", "🍒", "🥝", "🍍", "🥭", "🍑", "🍐", "🍊"],
  ["🚗", "🚕", "🚌", "🚙", "🚓", "🚑"],
  ["🐶", "🐱", "🐰", "🐼", "🦊", "🐸"],
  ["⭐", "🌙", "☀️", "🌈", "☁️", "⚡"],
  ["⚽", "🏀", "🎾", "🏐", "🏈", "🎱"],
  ["🌻", "🌹", "🌷", "🌳", "🍀", "🌵"],
  ["✏️", "📚", "📏", "🖊️", "📎", "📐"],
];

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

function createRound(level, roundIndex) {
  const config = settings[level];
  const group = targetGroups[roundIndex % targetGroups.length];

  const target = group[
    Math.floor(Math.random() * group.length)
  ];

  const distractors = shuffle(
    objectPool.filter((item) => item !== target)
  ).slice(0, config.objectCount - 1);

  const objects = shuffle([
    target,
    ...distractors,
  ]);

  return { target, objects };
}

export default function TargetFinder() {
  const navigate = useNavigate();

  const [difficulty, setDifficulty] = useState("Easy");
  const [roundIndex, setRoundIndex] = useState(0);
  const [rounds, setRounds] = useState([]);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState("ready");
  const [hintUsed, setHintUsed] = useState(false);
  const [hintIndex, setHintIndex] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const startTime = useRef(null);
  const timerRef = useRef(null);
  const feedbackRef = useRef(null);

  const config = settings[difficulty];
  const currentRound = rounds[roundIndex];
  const totalQuestions = config.rounds;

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
    clearTimeout(feedbackRef.current);

    const newRounds = Array.from(
      { length: config.rounds },
      (_, index) => createRound(difficulty, index)
    );

    setRounds(newRounds);
    setRoundIndex(0);
    setScore(0);
    setSelected(null);
    setFeedback("");
    setHintUsed(false);
    setHintIndex(null);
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
          activityName: "Target Finder",
          subject: null,
          topic: "Visual Attention",
          score: finalScore,
          totalQuestions,
          accuracy,
          durationSeconds: duration,
          difficulty: difficulty.toLowerCase(),
          status: "completed",
        }),
      });

      if (!response.ok) {
        setSaveMessage("Your game is complete, but the result could not be saved.");
      } else {
        setSaveMessage("Your result has been saved successfully!");
      }
    } catch (error) {
      console.error("Target Finder save error:", error);
      setSaveMessage("Server connection failed. Your game is still complete.");
    } finally {
      setSaving(false);
    }
  };

  const selectObject = (index) => {
    if (selected !== null || status !== "playing") return;

    setSelected(index);

    if (currentRound.objects[index] === currentRound.target) {
      setFeedback("Amazing! You found the target! 🎉");

      const newScore = score + 1;
      setScore(newScore);

      feedbackRef.current = setTimeout(() => {
        goNextRound(newScore);
      }, 1000);
    } else {
      setFeedback("Not that one! Take another look. 👀");

      feedbackRef.current = setTimeout(() => {
        setSelected(null);
        setFeedback("");
      }, 900);
    }
  };

  const goNextRound = (currentScore) => {
    if (roundIndex + 1 < totalQuestions) {
      setRoundIndex((previous) => previous + 1);
      setSelected(null);
      setFeedback("");
      setHintUsed(false);
      setHintIndex(null);
    } else {
      finishGame(currentScore);
    }
  };

  const showHint = () => {
    if (hintUsed || selected !== null || !currentRound) return;

    const answerIndex = currentRound.objects.findIndex(
      (item) => item === currentRound.target
    );

    setHintIndex(answerIndex);
    setHintUsed(true);
    setFeedback("Here's a little clue! Find the glowing object.");

    feedbackRef.current = setTimeout(() => {
      setFeedback("");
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

  const recommendation = () => {
    if (accuracy >= 80) {
      return "Excellent focus! You did a great job finding the targets.";
    }

    if (accuracy >= 50) {
      return "Good effort! Keep practising your visual attention.";
    }

    return "Keep exploring! Every round is a chance to learn.";
  };

  return (
    <div className="target-page">
      <style>{`
        * { box-sizing: border-box; }

        .target-page {
          min-height: 100vh;
          padding: 24px;
          background: linear-gradient(135deg, #fffbea, #eff6ff);
          color: #172554;
          font-family: Inter, Arial, sans-serif;
        }

        .target-shell {
          max-width: 1050px;
          margin: auto;
        }

        .target-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 26px;
        }

        .target-brand {
          font-size: 25px;
          font-weight: 900;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .target-logo {
          padding: 9px 11px;
          background: #ffdc62;
          border-radius: 13px;
        }

        .target-nav {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .target-btn {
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

        .target-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 15px #17255420;
        }

        .target-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .target-home {
          background: white;
          color: #172554;
          border: 1px solid #e2e8f0;
        }

        .target-back {
          background: #172554;
          color: white;
        }

        .target-card {
          background: white;
          padding: 30px;
          border-radius: 25px;
          border: 1px solid #e9edf5;
          box-shadow: 0 15px 45px #17255412;
          animation: targetFade .4s ease;
        }

        .target-title {
          font-size: clamp(27px, 4vw, 38px);
          font-weight: 950;
          margin: 0 0 10px;
        }

        .target-description {
          color: #64748b;
          line-height: 1.7;
          margin-bottom: 25px;
        }

        .target-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 20px 0 25px;
        }

        .target-level {
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          padding: 16px 8px;
          color: #334155;
          cursor: pointer;
          font-size: 16px;
          font-weight: 850;
        }

        .target-level.active {
          border-color: #eab308;
          background: #fff9db;
          color: #854d0e;
        }

        .target-start {
          width: 100%;
          padding: 16px;
          background: #172554;
          color: white;
          font-size: 17px;
        }

        .target-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 22px;
        }

        .target-stat {
          background: #f8fafc;
          border: 1px solid #edf0f5;
          border-radius: 15px;
          padding: 13px;
          text-align: center;
          color: #64748b;
          font-size: 14px;
        }

        .target-stat strong {
          display: block;
          font-size: 22px;
          color: #172554;
          margin-top: 5px;
        }

        .target-progress {
          height: 9px;
          background: #edf0f5;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 25px;
        }

        .target-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #facc15, #f59e0b);
          border-radius: 20px;
          transition: width .3s ease;
        }

        .target-instruction {
          text-align: center;
          margin: 10px 0 8px;
          font-size: 20px;
          font-weight: 850;
        }

        .target-emoji {
          text-align: center;
          font-size: 65px;
          margin: 8px 0 22px;
          animation: targetPop .35s ease;
        }

        .target-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 11px;
          max-width: 800px;
          margin: auto;
        }

        .target-tile {
          aspect-ratio: 1;
          min-width: 0;
          background: #f8fafc;
          border: 2px solid #e2e8f0;
          border-radius: 17px;
          font-size: clamp(26px, 5vw, 42px);
          cursor: pointer;
          transition: transform .18s ease, background .18s ease;
          animation: targetPop .3s ease both;
        }

        .target-tile:hover:not(:disabled) {
          background: #fffbea;
          border-color: #facc15;
          transform: translateY(-4px) scale(1.03);
        }

        .target-tile:disabled {
          cursor: default;
        }

        .target-tile.found {
          background: #dcfce7;
          border-color: #22c55e;
        }

        .target-tile.hinted {
          background: #fef3c7;
          border-color: #eab308;
          box-shadow: 0 0 0 4px #facc1540;
          animation: targetPulse .8s ease infinite alternate;
        }

        .target-feedback {
          min-height: 45px;
          text-align: center;
          margin-top: 20px;
          color: #2563eb;
          font-weight: 850;
          font-size: 17px;
        }

        .target-hint-area {
          display: flex;
          justify-content: center;
          margin-top: 12px;
        }

        .target-hint {
          background: #fff7d6;
          color: #854d0e;
        }

        .target-result {
          text-align: center;
        }

        .target-result-icon {
          font-size: 60px;
          margin-bottom: 12px;
        }

        .target-result-score {
          color: #d49a00;
          font-size: 52px;
          font-weight: 950;
          margin: 15px 0;
        }

        .target-result-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 24px;
        }

        .target-save {
          color: #64748b;
          font-size: 14px;
          margin-top: 15px;
        }

        @keyframes targetFade {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes targetPop {
          from { opacity: 0; transform: scale(.88); }
          to { opacity: 1; transform: scale(1); }
        }

        @keyframes targetPulse {
          from { box-shadow: 0 0 0 2px #facc1530; }
          to { box-shadow: 0 0 0 6px #facc1550; }
        }

        @media (max-width: 650px) {
          .target-page { padding: 14px; }
          .target-card { padding: 20px 14px; }
          .target-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
          .target-stats { gap: 7px; }
          .target-stat { padding: 10px 5px; font-size: 12px; }
          .target-levels { gap: 7px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .target-page *, .target-page *::before, .target-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="target-shell">
        <header className="target-header">
          <div className="target-brand">
            <span className="target-logo">🎮</span>
            PlayAble
          </div>

          <div className="target-nav">
            <button
              className="target-btn target-home"
              onClick={() => navigate("/student-dashboard")}
              disabled={saving}
            >
              <Home size={17} /> Dashboard
            </button>

            <button
              className="target-btn target-back"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              <ArrowLeft size={17} /> Back
            </button>
          </div>
        </header>

        <main className="target-card">
          {status === "ready" && (
            <>
              <h1 className="target-title">Target Finder 🎯</h1>

              <p className="target-description">
                Look at the target shown below. Find the same object in
                the picture grid. Take your time and choose carefully!
              </p>

              <h3>Choose your difficulty</h3>

              <div className="target-levels">
                {Object.keys(settings).map((level) => (
                  <button
                    key={level}
                    className={`target-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    {level}
                    <br />
                    <small>{settings[level].rounds} rounds</small>
                  </button>
                ))}
              </div>

              <button
                className="target-btn target-start"
                onClick={startGame}
              >
                Start Activity <Target size={19} />
              </button>
            </>
          )}

          {status === "playing" && currentRound && (
            <>
              <div className="target-stats">
                <div className="target-stat">
                  Round
                  <strong>{roundIndex + 1}/{totalQuestions}</strong>
                </div>

                <div className="target-stat">
                  Score
                  <strong>{score}</strong>
                </div>

                <div className="target-stat">
                  <Clock size={16} />
                  <strong>{formatTime(elapsed)}</strong>
                </div>
              </div>

              <div className="target-progress">
                <div
                  className="target-progress-fill"
                  style={{
                    width: `${((roundIndex + 1) / totalQuestions) * 100}%`,
                  }}
                />
              </div>

              <p className="target-instruction">
                Find this object!
              </p>

              <div className="target-emoji">
                {currentRound.target}
              </div>

              <div
                className="target-grid"
                style={{
                  gridTemplateColumns: `repeat(${config.objectCount > 20 ? 6 : config.objectCount > 12 ? 5 : 4}, minmax(0, 1fr))`,
                }}
              >
                {currentRound.objects.map((item, index) => (
                  <button
                    key={`${roundIndex}-${index}`}
                    className={`target-tile ${
                      selected === index && item === currentRound.target
                        ? "found"
                        : ""
                    } ${
                      hintIndex === index ? "hinted" : ""
                    }`}
                    onClick={() => selectObject(index)}
                    disabled={selected !== null}
                    aria-label={`Object ${index + 1}`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="target-feedback" aria-live="polite">
                {feedback}
              </div>

              <div className="target-hint-area">
                <button
                  className="target-btn target-hint"
                  onClick={showHint}
                  disabled={hintUsed || selected !== null}
                >
                  <Lightbulb size={17} />
                  {hintUsed ? "Hint used" : "Need a hint?"}
                </button>
              </div>
            </>
          )}

          {status === "completed" && (
            <div className="target-result">
              <div className="target-result-icon">
                <Trophy color="#eab308" size={65} />
              </div>

              <h1 className="target-title">Great Work!</h1>

              <p className="target-description">
                You completed the Target Finder activity.
              </p>

              <div className="target-result-score">
                {score}/{totalQuestions}
              </div>

              <h2>{accuracy}% Accuracy</h2>

              <div className="target-stats">
                <div className="target-stat">
                  Correct targets
                  <strong>{score}</strong>
                </div>

                <div className="target-stat">
                  Time taken
                  <strong>{formatTime(elapsed)}</strong>
                </div>

                <div className="target-stat">
                  Difficulty
                  <strong>{difficulty}</strong>
                </div>
              </div>

              <p className="target-description">
                {recommendation()}
              </p>

              <p className="target-save" aria-live="polite">
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="target-result-actions">
                <button
                  className="target-btn target-start"
                  style={{ width: "auto" }}
                  onClick={startGame}
                  disabled={saving}
                >
                  <RotateCcw size={17} /> Play Again
                </button>

                <button
                  className="target-btn target-home"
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
