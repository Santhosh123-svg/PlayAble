
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  Trophy,
  Clock,
  RotateCcw,
  Play,
  Eye,
  CheckCircle,
  Star,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const levels = {
  Easy: { rounds: 4, sequenceLength: 3 },
  Medium: { rounds: 6, sequenceLength: 4 },
  Hard: { rounds: 8, sequenceLength: 5 },
};

const symbols = [
  { value: "🍎", name: "Apple" },
  { value: "⭐", name: "Star" },
  { value: "🐱", name: "Cat" },
  { value: "🚗", name: "Car" },
  { value: "🌈", name: "Rainbow" },
  { value: "⚽", name: "Ball" },
  { value: "🍋", name: "Lemon" },
  { value: "🎈", name: "Balloon" },
];

const makeSequence = (length) => {
  const result = [];

  for (let i = 0; i < length; i++) {
    result.push(symbols[Math.floor(Math.random() * symbols.length)]);
  }

  return result;
};

const shuffle = (items) => {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

export default function FollowTheSequence() {
  const navigate = useNavigate();

  const [difficulty, setDifficulty] = useState("Easy");
  const [rounds, setRounds] = useState([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [userSequence, setUserSequence] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState("ready");
  const [phase, setPhase] = useState("observe");
  const [elapsed, setElapsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const startTime = useRef(null);
  const timerRef = useRef(null);
  const nextTimerRef = useRef(null);
  const playbackTimers = useRef([]);

  const settings = levels[difficulty];
  const totalQuestions = settings.rounds;
  const currentSequence = rounds[roundIndex] || [];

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
      playbackTimers.current.forEach(clearTimeout);
    };
  }, []);

  const clearPlayback = () => {
    playbackTimers.current.forEach(clearTimeout);
    playbackTimers.current = [];
  };

  const startGame = () => {
    clearInterval(timerRef.current);
    clearTimeout(nextTimerRef.current);
    clearPlayback();

    const newRounds = Array.from(
      { length: settings.rounds },
      () => makeSequence(settings.sequenceLength)
    );

    setRounds(newRounds);
    setRoundIndex(0);
    setUserSequence([]);
    setFeedback("");
    setScore(0);
    setPhase("observe");
    setShowHint(false);
    setElapsed(0);
    setSaveMessage("");
    startTime.current = Date.now();
    setStatus("playing");
  };

  const playSequence = () => {
    if (!currentSequence.length) return;

    clearPlayback();
    setPhase("observe");
    setUserSequence([]);
    setFeedback("");

    currentSequence.forEach((symbol, index) => {
      const timer = setTimeout(() => {
        setFeedback(`Remember: ${symbol.value}`);
      }, index * 1100);

      playbackTimers.current.push(timer);
    });

    const finishTimer = setTimeout(() => {
      setFeedback("Now repeat the sequence in the same order.");
      setPhase("answer");
    }, currentSequence.length * 1100);

    playbackTimers.current.push(finishTimer);
  };

  const finishGame = async (finalScore) => {
    clearInterval(timerRef.current);
    clearPlayback();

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
          activityName: "Follow the Sequence",
          subject: null,
          topic: "Working Memory",
          score: finalScore,
          totalQuestions,
          accuracy,
          durationSeconds: duration,
          difficulty: difficulty.toLowerCase(),
          status: "completed",
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || data?.success !== true) {
        const detail = data?.message || "Could not save activity";
        throw new Error(`${detail} (HTTP ${response.status})`);
      }

      setSaveMessage(data.message || "Your result has been saved successfully!");
    } catch (error) {
      console.error("Follow the Sequence save error:", error);
      setSaveMessage(
        error instanceof Error
          ? error.message
          : "Server connection failed. Your activity is still complete."
      );
    } finally {
      setSaving(false);
    }
  };

  const nextRound = (newScore) => {
    clearPlayback();

    if (roundIndex + 1 < totalQuestions) {
      setRoundIndex((previous) => previous + 1);
      setUserSequence([]);
      setFeedback("");
      setPhase("observe");
      setShowHint(false);
    } else {
      finishGame(newScore);
    }
  };

  const chooseSymbol = (symbol) => {
    if (phase !== "answer") return;

    if (userSequence.length >= currentSequence.length) return;

    const newSequence = [...userSequence, symbol];
    setUserSequence(newSequence);

    const currentPosition = newSequence.length - 1;

    if (symbol.value !== currentSequence[currentPosition].value) {
      setFeedback("Good try! Let's look at the sequence once more.");
      setPhase("review");

      nextTimerRef.current = setTimeout(() => {
        setUserSequence([]);
        setFeedback("You can replay the sequence and try again.");
        setPhase("retry");
      }, 1000);

      return;
    }

    if (newSequence.length === currentSequence.length) {
      const newScore = score + 1;
      setScore(newScore);
      setPhase("complete");
      setFeedback("Perfect! You remembered the full sequence! ⭐");

      nextTimerRef.current = setTimeout(() => {
        nextRound(newScore);
      }, 1300);
    }
  };

  const retryRound = () => {
    setUserSequence([]);
    setFeedback("");
    setPhase("observe");
    playSequence();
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
      return "Excellent memory! You remembered the symbols in the correct order.";
    }

    if (accuracy >= 50) {
      return "Good effort! Keep practising one symbol at a time.";
    }

    return "Keep trying! You can replay the sequence and learn at your own pace.";
  };

  return (
    <div className="sequence-page">
      <style>{`
        * { box-sizing: border-box; }

        .sequence-page {
          min-height: 100vh;
          padding: 24px;
          background: linear-gradient(135deg, #fffbea, #eff6ff);
          color: #172554;
          font-family: Inter, Arial, sans-serif;
        }

        .sequence-shell {
          max-width: 1000px;
          margin: auto;
        }

        .sequence-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 25px;
        }

        .sequence-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 25px;
          font-weight: 950;
        }

        .sequence-logo {
          padding: 9px 12px;
          background: #ffdf75;
          border-radius: 13px;
        }

        .sequence-nav {
          display: flex;
          gap: 10px;
        }

        .sequence-btn {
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

        .sequence-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 7px 18px #17255420;
        }

        .sequence-btn:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .sequence-home {
          background: white;
          color: #172554;
          border: 1px solid #e2e8f0;
        }

        .sequence-dark {
          background: #172554;
          color: white;
        }

        .sequence-card {
          background: white;
          padding: 30px;
          border-radius: 25px;
          border: 1px solid #e9edf5;
          box-shadow: 0 15px 45px #17255412;
          animation: sequenceFade .4s ease;
        }

        .sequence-title {
          font-size: clamp(28px, 4vw, 38px);
          font-weight: 950;
          margin: 0 0 10px;
        }

        .sequence-muted {
          color: #64748b;
          line-height: 1.7;
        }

        .sequence-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 22px 0;
        }

        .sequence-level {
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 15px;
          padding: 15px 8px;
          cursor: pointer;
          color: #334155;
          font-weight: 850;
        }

        .sequence-level.active {
          background: #fff8dc;
          border-color: #eab308;
          color: #854d0e;
        }

        .sequence-start {
          width: 100%;
          background: #172554;
          color: white;
          padding: 16px;
          font-size: 17px;
        }

        .sequence-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }

        .sequence-stat {
          background: #f8fafc;
          border: 1px solid #edf0f5;
          border-radius: 15px;
          padding: 13px;
          text-align: center;
          color: #64748b;
          font-size: 14px;
        }

        .sequence-stat strong {
          display: block;
          color: #172554;
          font-size: 22px;
          margin-top: 5px;
        }

        .sequence-progress {
          height: 9px;
          background: #edf0f5;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 23px;
        }

        .sequence-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #facc15, #f59e0b);
          transition: width .3s ease;
        }

        .sequence-instruction {
          text-align: center;
          padding: 18px;
          border-radius: 17px;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          margin: 18px 0;
        }

        .sequence-display {
          min-height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          flex-wrap: wrap;
          margin: 25px 0;
        }

        .sequence-current {
          width: 110px;
          height: 110px;
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 22px;
          background: #fff8dc;
          border: 2px solid #facc15;
          font-size: 58px;
          box-shadow: 0 7px 20px #eab30820;
          animation: sequencePop .3s ease;
        }

        .sequence-slots {
          display: flex;
          justify-content: center;
          gap: 10px;
          flex-wrap: wrap;
          margin: 22px 0;
        }

        .sequence-slot {
          width: 58px;
          height: 58px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #f8fafc;
          border: 2px dashed #cbd5e1;
          border-radius: 13px;
          font-size: 28px;
        }

        .sequence-symbols {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin: 22px 0;
        }

        .sequence-symbol {
          min-height: 85px;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          background: white;
          font-size: 38px;
          cursor: pointer;
          transition: .2s ease;
        }

        .sequence-symbol:hover:not(:disabled) {
          transform: translateY(-3px);
          background: #eff6ff;
          border-color: #93c5fd;
        }

        .sequence-symbol:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .sequence-feedback {
          min-height: 45px;
          text-align: center;
          color: #2563eb;
          font-size: 17px;
          font-weight: 850;
          margin: 15px 0;
        }

        .sequence-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .sequence-play {
          background: #172554;
          color: white;
          padding: 14px 20px;
        }

        .sequence-replay {
          background: #fff3c4;
          color: #854d0e;
          padding: 14px 20px;
        }

        .sequence-result {
          text-align: center;
        }

        .sequence-result-score {
          color: #d49a00;
          font-size: 52px;
          font-weight: 950;
          margin: 18px 0;
        }

        .sequence-result-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 24px;
        }

        .sequence-save {
          color: #64748b;
          font-size: 14px;
        }

        @keyframes sequenceFade {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes sequencePop {
          from { opacity: 0; transform: scale(.85); }
          to { opacity: 1; transform: scale(1); }
        }

        @media (max-width: 600px) {
          .sequence-page { padding: 13px; }
          .sequence-card { padding: 20px 14px; }
          .sequence-symbols { gap: 8px; }
          .sequence-symbol { min-height: 70px; font-size: 30px; }
          .sequence-stats { gap: 6px; }
          .sequence-stat { font-size: 12px; padding: 9px 4px; }
          .sequence-current { width: 85px; height: 85px; font-size: 45px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .sequence-page *, .sequence-page *::before, .sequence-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="sequence-shell">
        <header className="sequence-header">
          <div className="sequence-brand">
            <span className="sequence-logo">🎮</span>
            PlayAble
          </div>

          <div className="sequence-nav">
            <button
              className="sequence-btn sequence-home"
              onClick={() => navigate("/student-dashboard")}
              disabled={saving}
            >
              <Home size={17} /> Dashboard
            </button>

            <button
              className="sequence-btn sequence-dark"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              <ArrowLeft size={17} /> Back
            </button>
          </div>
        </header>

        <main className="sequence-card">
          {status === "ready" && (
            <>
              <h1 className="sequence-title">Follow the Sequence 🧠</h1>

              <p className="sequence-muted">
                Watch the symbols carefully. When the sequence finishes,
                select the same symbols in exactly the same order.
                You can replay the sequence whenever you need.
              </p>

              <h3>Choose difficulty</h3>

              <div className="sequence-levels">
                {Object.keys(levels).map((level) => (
                  <button
                    key={level}
                    className={`sequence-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    {level}
                    <br />
                    <small>
                      {levels[level].sequenceLength} symbols
                    </small>
                  </button>
                ))}
              </div>

              <button
                className="sequence-btn sequence-start"
                onClick={startGame}
              >
                Start Activity <Star size={18} />
              </button>
            </>
          )}

          {status === "playing" && currentSequence.length > 0 && (
            <>
              <div className="sequence-stats">
                <div className="sequence-stat">
                  Round
                  <strong>{roundIndex + 1}/{totalQuestions}</strong>
                </div>

                <div className="sequence-stat">
                  Score
                  <strong>{score}</strong>
                </div>

                <div className="sequence-stat">
                  <Clock size={16} />
                  <strong>{formatTime(elapsed)}</strong>
                </div>
              </div>

              <div className="sequence-progress">
                <div
                  className="sequence-progress-fill"
                  style={{
                    width: `${((roundIndex + 1) / totalQuestions) * 100}%`,
                  }}
                />
              </div>

              <div className="sequence-instruction">
                <strong>
                  {phase === "observe"
                    ? "👀 Watch and remember"
                    : phase === "answer"
                    ? "🧠 Repeat the same order"
                    : phase === "retry"
                    ? "Try again when you're ready"
                    : phase === "complete"
                    ? "⭐ Perfect sequence!"
                    : "Let's review the sequence"}
                </strong>

                <p className="sequence-muted">
                  {phase === "observe"
                    ? "Each symbol will appear one by one."
                    : "Choose the symbols in the order you remember."}
                </p>
              </div>

              <div className="sequence-display">
                {phase === "observe" ? (
                  <div className="sequence-current" aria-live="polite">
                    {feedback.startsWith("Remember:")
                      ? feedback.replace("Remember: ", "")
                      : "👀"}
                  </div>
                ) : (
                  <div className="sequence-slots">
                    {currentSequence.map((_, index) => (
                      <div className="sequence-slot" key={index}>
                        {userSequence[index]?.value || "?"}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {phase === "observe" && (
                <div className="sequence-actions">
                  <button
                    className="sequence-btn sequence-play"
                    onClick={playSequence}
                  >
                    <Play size={17} /> Play Sequence
                  </button>
                </div>
              )}

              {phase === "answer" && (
                <>
                  <p className="sequence-muted" style={{ textAlign: "center" }}>
                    Select symbol {userSequence.length + 1} of {currentSequence.length}
                  </p>

                  <div className="sequence-symbols">
                    {shuffle(symbols).map((symbol) => (
                      <button
                        key={symbol.value}
                        className="sequence-symbol"
                        onClick={() => chooseSymbol(symbol)}
                      >
                        {symbol.value}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {phase === "retry" && (
                <div className="sequence-actions">
                  <button
                    className="sequence-btn sequence-play"
                    onClick={retryRound}
                  >
                    <RotateCcw size={17} /> Replay and Try Again
                  </button>
                </div>
              )}

              {phase === "review" && (
                <div className="sequence-actions">
                  <button
                    className="sequence-btn sequence-replay"
                    onClick={retryRound}
                  >
                    <RotateCcw size={17} /> Replay Sequence
                  </button>
                </div>
              )}

              <div className="sequence-feedback" aria-live="polite">
                {feedback}
              </div>
            </>
          )}

          {status === "completed" && (
            <div className="sequence-result">
              <Trophy size={65} color="#eab308" />

              <h1 className="sequence-title">Great Work!</h1>

              <p className="sequence-muted">
                You completed the Follow the Sequence activity.
              </p>

              <div className="sequence-result-score">
                {score}/{totalQuestions}
              </div>

              <h2>{accuracy}% Accuracy</h2>

              <div className="sequence-stats">
                <div className="sequence-stat">
                  Correct rounds
                  <strong>{score}</strong>
                </div>

                <div className="sequence-stat">
                  Time taken
                  <strong>{formatTime(elapsed)}</strong>
                </div>

                <div className="sequence-stat">
                  Difficulty
                  <strong>{difficulty}</strong>
                </div>
              </div>

              <p className="sequence-muted">{getMessage()}</p>

              <p className="sequence-save" aria-live="polite">
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="sequence-result-actions">
                <button
                  className="sequence-btn sequence-start"
                  style={{ width: "auto" }}
                  onClick={startGame}
                  disabled={saving}
                >
                  <RotateCcw size={17} /> Play Again
                </button>

                <button
                  className="sequence-btn sequence-home"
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
