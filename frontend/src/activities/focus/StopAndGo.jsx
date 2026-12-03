
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  Trophy,
  Clock,
  RotateCcw,
  Star,
  TrafficCone,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const difficultySettings = {
  Easy: { rounds: 8, interval: 1800 },
  Medium: { rounds: 12, interval: 1400 },
  Hard: { rounds: 16, interval: 1100 },
};

const signals = [
  { name: "GO", color: "green", emoji: "🟢" },
  { name: "STOP", color: "red", emoji: "🔴" },
  { name: "WAIT", color: "yellow", emoji: "🟡" },
];

const shuffleSignals = (count) => {
  const result = [];

  for (let i = 0; i < count; i++) {
    result.push(signals[Math.floor(Math.random() * signals.length)]);
  }

  return result;
};

export default function StopAndGo() {
  const navigate = useNavigate();

  const [difficulty, setDifficulty] = useState("Easy");
  const [rounds, setRounds] = useState([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState("ready");
  const [feedback, setFeedback] = useState("");
  const [selected, setSelected] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const startTime = useRef(null);
  const timerRef = useRef(null);
  const roundTimerRef = useRef(null);
  const feedbackTimerRef = useRef(null);
  const answeredRef = useRef(false);

  const config = difficultySettings[difficulty];
  const currentSignal = rounds[roundIndex];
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
      clearTimeout(roundTimerRef.current);
      clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const startGame = () => {
    clearTimeout(roundTimerRef.current);
    clearTimeout(feedbackTimerRef.current);
    clearInterval(timerRef.current);

    const newRounds = shuffleSignals(config.rounds);

    setRounds(newRounds);
    setRoundIndex(0);
    setScore(0);
    setFeedback("");
    setSelected(false);
    setElapsed(0);
    setSaveMessage("");
    answeredRef.current = false;

    startTime.current = Date.now();
    setStatus("playing");
  };

  const finishGame = async (finalScore) => {
    clearInterval(timerRef.current);
    clearTimeout(roundTimerRef.current);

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
          activityName: "Stop & Go",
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
        setSaveMessage("Game completed, but result could not be saved.");
      } else {
        setSaveMessage("Your result has been saved successfully!");
      }
    } catch (error) {
      console.error("Stop & Go save error:", error);
      setSaveMessage("Server connection failed. Your game is still complete.");
    } finally {
      setSaving(false);
    }
  };

  const nextRound = (currentScore) => {
    if (roundIndex + 1 < totalQuestions) {
      setRoundIndex((previous) => previous + 1);
      setFeedback("");
      setSelected(false);
      answeredRef.current = false;
    } else {
      finishGame(currentScore);
    }
  };

  const handleGo = () => {
    if (status !== "playing" || !currentSignal || answeredRef.current) {
      return;
    }

    answeredRef.current = true;
    setSelected(true);

    if (currentSignal.name === "GO") {
      const newScore = score + 1;
      setScore(newScore);
      setFeedback("Correct! Great response! ⭐");

      feedbackTimerRef.current = setTimeout(() => {
        nextRound(newScore);
      }, 700);
    } else {
      setFeedback(
        currentSignal.name === "STOP"
          ? "Oops! This was STOP. That's okay, keep learning!"
          : "This was WAIT. Let's practise waiting!"
      );

      feedbackTimerRef.current = setTimeout(() => {
        nextRound(score);
      }, 1000);
    }
  };

  const handleWait = () => {
    if (status !== "playing" || !currentSignal || answeredRef.current) {
      return;
    }

    answeredRef.current = true;

    if (currentSignal.name === "GO") {
      setFeedback("This was GO. You can tap the button next time!");
    } else {
      const newScore = score + 1;
      setScore(newScore);
      setFeedback("Well done! You waited at the right time! ⭐");

      feedbackTimerRef.current = setTimeout(() => {
        nextRound(newScore);
      }, 700);

      return;
    }

    feedbackTimerRef.current = setTimeout(() => {
      nextRound(score);
    }, 1000);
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
      return "Excellent control! You followed the signals carefully.";
    }

    if (accuracy >= 50) {
      return "Good effort! Keep practising your Stop and Go skills.";
    }

    return "Keep trying! Learning to pause and respond takes practice.";
  };

  return (
    <div className="stop-page">
      <style>{`
        * { box-sizing: border-box; }

        .stop-page {
          min-height: 100vh;
          padding: 24px;
          background: linear-gradient(135deg, #fffbea, #eff6ff);
          color: #172554;
          font-family: Inter, Arial, sans-serif;
        }

        .stop-shell {
          max-width: 1000px;
          margin: auto;
        }

        .stop-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 26px;
        }

        .stop-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 25px;
          font-weight: 900;
        }

        .stop-logo {
          padding: 9px 11px;
          border-radius: 13px;
          background: #ffdc62;
        }

        .stop-nav {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .stop-btn {
          border: none;
          border-radius: 12px;
          padding: 11px 16px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s ease;
        }

        .stop-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 15px #17255420;
        }

        .stop-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .stop-home {
          background: white;
          color: #172554;
          border: 1px solid #e2e8f0;
        }

        .stop-back {
          background: #172554;
          color: white;
        }

        .stop-card {
          background: white;
          padding: 30px;
          border: 1px solid #e9edf5;
          border-radius: 25px;
          box-shadow: 0 15px 45px #17255412;
          animation: stopFade .4s ease;
        }

        .stop-title {
          font-size: clamp(27px, 4vw, 38px);
          font-weight: 950;
          margin: 0 0 10px;
        }

        .stop-description {
          color: #64748b;
          line-height: 1.7;
          margin-bottom: 25px;
        }

        .stop-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 20px 0 25px;
        }

        .stop-level {
          padding: 16px 8px;
          border: 2px solid #e2e8f0;
          background: white;
          color: #334155;
          border-radius: 16px;
          font-weight: 850;
          cursor: pointer;
        }

        .stop-level.active {
          background: #fff9db;
          border-color: #eab308;
          color: #854d0e;
        }

        .stop-start {
          width: 100%;
          padding: 16px;
          background: #172554;
          color: white;
          font-size: 17px;
        }

        .stop-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 22px;
        }

        .stop-stat {
          background: #f8fafc;
          border: 1px solid #edf0f5;
          border-radius: 15px;
          padding: 13px;
          text-align: center;
          color: #64748b;
          font-size: 14px;
        }

        .stop-stat strong {
          display: block;
          color: #172554;
          font-size: 22px;
          margin-top: 5px;
        }

        .stop-progress {
          height: 9px;
          background: #edf0f5;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .stop-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #facc15, #f59e0b);
          transition: width .3s ease;
        }

        .stop-instruction {
          text-align: center;
          font-size: 20px;
          font-weight: 850;
        }

        .stop-signal {
          width: 180px;
          margin: 20px auto;
          padding: 22px;
          background: #172033;
          border: 7px solid #334155;
          border-radius: 35px;
          display: flex;
          flex-direction: column;
          gap: 13px;
          align-items: center;
          box-shadow: 0 12px 30px #17255425;
          animation: stopPop .4s ease;
        }

        .stop-light {
          width: 62px;
          height: 62px;
          border-radius: 50%;
          opacity: .22;
          border: 3px solid #ffffff50;
        }

        .stop-light.active {
          opacity: 1;
          box-shadow: 0 0 22px currentColor;
          animation: stopGlow .8s ease infinite alternate;
        }

        .stop-light.red { background: #ef4444; color: #ef4444; }
        .stop-light.yellow { background: #facc15; color: #facc15; }
        .stop-light.green { background: #22c55e; color: #22c55e; }

        .stop-signal-label {
          text-align: center;
          font-size: 25px;
          font-weight: 950;
          letter-spacing: 2px;
          margin: 8px 0 18px;
        }

        .stop-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          max-width: 600px;
          margin: 20px auto;
        }

        .stop-action {
          min-height: 75px;
          border: none;
          border-radius: 17px;
          color: white;
          font-size: 19px;
          font-weight: 900;
          cursor: pointer;
          transition: .2s ease;
        }

        .stop-action:hover:not(:disabled) {
          transform: translateY(-3px);
        }

        .stop-action:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .stop-go { background: #16a34a; }
        .stop-wait { background: #dc2626; }

        .stop-feedback {
          min-height: 42px;
          text-align: center;
          color: #2563eb;
          font-size: 17px;
          font-weight: 850;
          margin-top: 15px;
        }

        .stop-result {
          text-align: center;
        }

        .stop-result-score {
          color: #d49a00;
          font-size: 52px;
          font-weight: 950;
          margin: 15px 0;
        }

        .stop-result-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 24px;
        }

        .stop-save {
          color: #64748b;
          font-size: 14px;
          margin-top: 15px;
        }

        @keyframes stopFade {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes stopPop {
          from { opacity: 0; transform: scale(.9); }
          to { opacity: 1; transform: scale(1); }
        }

        @keyframes stopGlow {
          from { filter: brightness(.9); }
          to { filter: brightness(1.25); }
        }

        @media (max-width: 600px) {
          .stop-page { padding: 14px; }
          .stop-card { padding: 20px 14px; }
          .stop-stats { gap: 7px; }
          .stop-stat { padding: 10px 5px; font-size: 12px; }
          .stop-actions { gap: 9px; }
          .stop-action { font-size: 16px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .stop-page *, .stop-page *::before, .stop-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="stop-shell">
        <header className="stop-header">
          <div className="stop-brand">
            <span className="stop-logo">🎮</span>
            PlayAble
          </div>

          <div className="stop-nav">
            <button
              className="stop-btn stop-home"
              onClick={() => navigate("/student-dashboard")}
              disabled={saving}
            >
              <Home size={17} /> Dashboard
            </button>

            <button
              className="stop-btn stop-back"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              <ArrowLeft size={17} /> Back
            </button>
          </div>
        </header>

        <main className="stop-card">
          {status === "ready" && (
            <>
              <h1 className="stop-title">Stop & Go 🚦</h1>

              <p className="stop-description">
                Watch the traffic signal carefully. When you see GO,
                press GO. When you see STOP or WAIT, press WAIT.
                Take your time!
              </p>

              <h3>Choose your difficulty</h3>

              <div className="stop-levels">
                {Object.keys(difficultySettings).map((level) => (
                  <button
                    key={level}
                    className={`stop-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    {level}
                    <br />
                    <small>{difficultySettings[level].rounds} rounds</small>
                  </button>
                ))}
              </div>

              <button
                className="stop-btn stop-start"
                onClick={startGame}
              >
                Start Activity <TrafficCone size={19} />
              </button>
            </>
          )}

          {status === "playing" && currentSignal && (
            <>
              <div className="stop-stats">
                <div className="stop-stat">
                  Round
                  <strong>{roundIndex + 1}/{totalQuestions}</strong>
                </div>

                <div className="stop-stat">
                  Score
                  <strong>{score}</strong>
                </div>

                <div className="stop-stat">
                  <Clock size={16} />
                  <strong>{formatTime(elapsed)}</strong>
                </div>
              </div>

              <div className="stop-progress">
                <div
                  className="stop-progress-fill"
                  style={{
                    width: `${((roundIndex + 1) / totalQuestions) * 100}%`,
                  }}
                />
              </div>

              <p className="stop-instruction">
                Watch the signal and choose your action!
              </p>

              <div className="stop-signal">
                <div className={`stop-light red ${currentSignal.color === "red" ? "active" : ""}`} />
                <div className={`stop-light yellow ${currentSignal.color === "yellow" ? "active" : ""}`} />
                <div className={`stop-light green ${currentSignal.color === "green" ? "active" : ""}`} />
              </div>

              <div className="stop-signal-label">
                {currentSignal.name}
              </div>

              <div className="stop-actions">
                <button
                  className="stop-action stop-go"
                  onClick={handleGo}
                  disabled={answeredRef.current}
                >
                  🟢 GO
                </button>

                <button
                  className="stop-action stop-wait"
                  onClick={handleWait}
                  disabled={answeredRef.current}
                >
                  ✋ WAIT
                </button>
              </div>

              <div className="stop-feedback" aria-live="polite">
                {feedback}
              </div>
            </>
          )}

          {status === "completed" && (
            <div className="stop-result">
              <Trophy color="#eab308" size={65} />

              <h1 className="stop-title">Activity Completed!</h1>

              <p className="stop-description">
                You completed the Stop & Go challenge.
              </p>

              <div className="stop-result-score">
                {score}/{totalQuestions}
              </div>

              <h2>{accuracy}% Accuracy</h2>

              <div className="stop-stats">
                <div className="stop-stat">
                  Correct responses
                  <strong>{score}</strong>
                </div>

                <div className="stop-stat">
                  Time taken
                  <strong>{formatTime(elapsed)}</strong>
                </div>

                <div className="stop-stat">
                  Difficulty
                  <strong>{difficulty}</strong>
                </div>
              </div>

              <p className="stop-description">
                {recommendation()}
              </p>

              <p className="stop-save" aria-live="polite">
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="stop-result-actions">
                <button
                  className="stop-btn stop-start"
                  style={{ width: "auto" }}
                  onClick={startGame}
                  disabled={saving}
                >
                  <RotateCcw size={17} /> Play Again
                </button>

                <button
                  className="stop-btn stop-home"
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
