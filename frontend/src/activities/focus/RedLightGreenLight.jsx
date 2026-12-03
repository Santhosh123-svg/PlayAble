
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  Trophy,
  Clock,
  RotateCcw,
  Star,
  Footprints,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const difficultySettings = {
  Easy: { rounds: 8 },
  Medium: { rounds: 12 },
  Hard: { rounds: 16 },
};

const signalOptions = [
  { name: "GREEN", color: "green", instruction: "MOVE", emoji: "🟢" },
  { name: "RED", color: "red", instruction: "STOP", emoji: "🔴" },
  { name: "YELLOW", color: "yellow", instruction: "WAIT", emoji: "🟡" },
];

const createRounds = (count) => {
  const rounds = [];

  for (let i = 0; i < count; i++) {
    rounds.push(
      signalOptions[Math.floor(Math.random() * signalOptions.length)]
    );
  }

  return rounds;
};

export default function RedLightGreenLight() {
  const navigate = useNavigate();

  const [difficulty, setDifficulty] = useState("Easy");
  const [rounds, setRounds] = useState([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState("ready");
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const startTime = useRef(null);
  const timerRef = useRef(null);
  const nextTimerRef = useRef(null);

  const totalQuestions = difficultySettings[difficulty].rounds;
  const currentSignal = rounds[roundIndex];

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

    setRounds(createRounds(totalQuestions));
    setRoundIndex(0);
    setScore(0);
    setSelected(null);
    setFeedback("");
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
          activityName: "Red Light Green Light",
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
      console.error("Red Light Green Light save error:", error);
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
    } else {
      finishGame(finalScore);
    }
  };

  const chooseAction = (action) => {
    if (status !== "playing" || !currentSignal || selected !== null) {
      return;
    }

    setSelected(action);

    const correct =
      (currentSignal.name === "GREEN" && action === "MOVE") ||
      (currentSignal.name === "RED" && action === "STOP") ||
      (currentSignal.name === "YELLOW" && action === "WAIT");

    const newScore = correct ? score + 1 : score;

    if (correct) {
      setScore(newScore);
      setFeedback("Wonderful! You followed the signal correctly! ⭐");
    } else {
      setFeedback("Good try! Let's look at the signal carefully.");
    }

    nextTimerRef.current = setTimeout(() => {
      nextRound(newScore);
    }, 1100);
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
      return "Excellent! You observed the signals and chose carefully.";
    }

    if (accuracy >= 50) {
      return "Good effort! Keep practising your stop-and-go decisions.";
    }

    return "Keep trying! Every round is a chance to learn.";
  };

  return (
    <div className="rlgl-page">
      <style>{`
        * { box-sizing: border-box; }

        .rlgl-page {
          min-height: 100vh;
          padding: 24px;
          background: linear-gradient(135deg, #fffbea, #eff6ff);
          color: #172554;
          font-family: Inter, Arial, sans-serif;
        }

        .rlgl-shell {
          max-width: 1000px;
          margin: auto;
        }

        .rlgl-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 26px;
        }

        .rlgl-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 25px;
          font-weight: 900;
        }

        .rlgl-logo {
          padding: 9px 11px;
          border-radius: 13px;
          background: #ffdc62;
        }

        .rlgl-nav {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .rlgl-btn {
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

        .rlgl-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 15px #17255420;
        }

        .rlgl-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .rlgl-home {
          background: white;
          color: #172554;
          border: 1px solid #e2e8f0;
        }

        .rlgl-back {
          background: #172554;
          color: white;
        }

        .rlgl-card {
          background: white;
          padding: 30px;
          border: 1px solid #e9edf5;
          border-radius: 25px;
          box-shadow: 0 15px 45px #17255412;
          animation: rlglFade .4s ease;
        }

        .rlgl-title {
          font-size: clamp(27px, 4vw, 38px);
          font-weight: 950;
          margin: 0 0 10px;
        }

        .rlgl-description {
          color: #64748b;
          line-height: 1.7;
          margin-bottom: 25px;
        }

        .rlgl-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 20px 0 25px;
        }

        .rlgl-level {
          padding: 16px 8px;
          border: 2px solid #e2e8f0;
          background: white;
          color: #334155;
          border-radius: 16px;
          font-weight: 850;
          cursor: pointer;
        }

        .rlgl-level.active {
          background: #fff9db;
          border-color: #eab308;
          color: #854d0e;
        }

        .rlgl-start {
          width: 100%;
          padding: 16px;
          background: #172554;
          color: white;
          font-size: 17px;
        }

        .rlgl-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 22px;
        }

        .rlgl-stat {
          background: #f8fafc;
          border: 1px solid #edf0f5;
          border-radius: 15px;
          padding: 13px;
          text-align: center;
          color: #64748b;
          font-size: 14px;
        }

        .rlgl-stat strong {
          display: block;
          color: #172554;
          font-size: 22px;
          margin-top: 5px;
        }

        .rlgl-progress {
          height: 9px;
          background: #edf0f5;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 25px;
        }

        .rlgl-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #facc15, #f59e0b);
          transition: width .3s ease;
        }

        .rlgl-instruction {
          text-align: center;
          font-size: 20px;
          font-weight: 850;
        }

        .rlgl-signal {
          width: 175px;
          margin: 22px auto;
          padding: 22px;
          background: #172033;
          border: 7px solid #334155;
          border-radius: 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 13px;
          box-shadow: 0 12px 30px #17255425;
          animation: rlglPop .4s ease;
        }

        .rlgl-light {
          width: 62px;
          height: 62px;
          border-radius: 50%;
          opacity: .2;
          border: 3px solid #ffffff50;
        }

        .rlgl-light.active {
          opacity: 1;
          box-shadow: 0 0 22px currentColor;
          animation: rlglGlow .8s ease infinite alternate;
        }

        .rlgl-light.red { background: #ef4444; color: #ef4444; }
        .rlgl-light.yellow { background: #facc15; color: #facc15; }
        .rlgl-light.green { background: #22c55e; color: #22c55e; }

        .rlgl-label {
          text-align: center;
          font-size: 25px;
          font-weight: 950;
          letter-spacing: 2px;
          margin-bottom: 20px;
        }

        .rlgl-actions {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          max-width: 700px;
          margin: 20px auto;
        }

        .rlgl-action {
          min-height: 85px;
          border: none;
          border-radius: 17px;
          color: white;
          font-size: 18px;
          font-weight: 900;
          cursor: pointer;
          transition: .2s ease;
        }

        .rlgl-action:hover:not(:disabled) {
          transform: translateY(-3px);
        }

        .rlgl-action:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .rlgl-move { background: #16a34a; }
        .rlgl-stop { background: #dc2626; }
        .rlgl-wait { background: #d97706; }

        .rlgl-feedback {
          min-height: 45px;
          text-align: center;
          margin-top: 18px;
          color: #2563eb;
          font-size: 17px;
          font-weight: 850;
        }

        .rlgl-result {
          text-align: center;
        }

        .rlgl-result-score {
          color: #d49a00;
          font-size: 52px;
          font-weight: 950;
          margin: 15px 0;
        }

        .rlgl-result-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 24px;
        }

        .rlgl-save {
          color: #64748b;
          font-size: 14px;
          margin-top: 15px;
        }

        @keyframes rlglFade {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes rlglPop {
          from { opacity: 0; transform: scale(.9); }
          to { opacity: 1; transform: scale(1); }
        }

        @keyframes rlglGlow {
          from { filter: brightness(.9); }
          to { filter: brightness(1.25); }
        }

        @media (max-width: 600px) {
          .rlgl-page { padding: 14px; }
          .rlgl-card { padding: 20px 14px; }
          .rlgl-stats { gap: 7px; }
          .rlgl-stat { padding: 10px 5px; font-size: 12px; }
          .rlgl-actions { gap: 7px; }
          .rlgl-action { font-size: 14px; min-height: 75px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .rlgl-page *, .rlgl-page *::before, .rlgl-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="rlgl-shell">
        <header className="rlgl-header">
          <div className="rlgl-brand">
            <span className="rlgl-logo">🎮</span>
            PlayAble
          </div>

          <div className="rlgl-nav">
            <button
              className="rlgl-btn rlgl-home"
              onClick={() => navigate("/student-dashboard")}
              disabled={saving}
            >
              <Home size={17} /> Dashboard
            </button>

            <button
              className="rlgl-btn rlgl-back"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              <ArrowLeft size={17} /> Back
            </button>
          </div>
        </header>

        <main className="rlgl-card">
          {status === "ready" && (
            <>
              <h1 className="rlgl-title">Red Light Green Light 🚦</h1>

              <p className="rlgl-description">
                Observe the signal and choose the matching action.
                Green means MOVE, red means STOP, and yellow means WAIT.
                You can take your time!
              </p>

              <h3>Choose your difficulty</h3>

              <div className="rlgl-levels">
                {Object.keys(difficultySettings).map((level) => (
                  <button
                    key={level}
                    className={`rlgl-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    {level}
                    <br />
                    <small>{difficultySettings[level].rounds} rounds</small>
                  </button>
                ))}
              </div>

              <button
                className="rlgl-btn rlgl-start"
                onClick={startGame}
              >
                Start Activity <Star size={18} />
              </button>
            </>
          )}

          {status === "playing" && currentSignal && (
            <>
              <div className="rlgl-stats">
                <div className="rlgl-stat">
                  Round
                  <strong>{roundIndex + 1}/{totalQuestions}</strong>
                </div>

                <div className="rlgl-stat">
                  Score
                  <strong>{score}</strong>
                </div>

                <div className="rlgl-stat">
                  <Clock size={16} />
                  <strong>{formatTime(elapsed)}</strong>
                </div>
              </div>

              <div className="rlgl-progress">
                <div
                  className="rlgl-progress-fill"
                  style={{
                    width: `${((roundIndex + 1) / totalQuestions) * 100}%`,
                  }}
                />
              </div>

              <p className="rlgl-instruction">
                Observe the signal. What should you do?
              </p>

              <div className="rlgl-signal">
                <div className={`rlgl-light red ${currentSignal.color === "red" ? "active" : ""}`} />
                <div className={`rlgl-light yellow ${currentSignal.color === "yellow" ? "active" : ""}`} />
                <div className={`rlgl-light green ${currentSignal.color === "green" ? "active" : ""}`} />
              </div>

              <div className="rlgl-label">
                {currentSignal.name}
              </div>

              <div className="rlgl-actions">
                <button
                  className="rlgl-action rlgl-move"
                  onClick={() => chooseAction("MOVE")}
                  disabled={selected !== null}
                >
                  🚶 MOVE
                </button>

                <button
                  className="rlgl-action rlgl-stop"
                  onClick={() => chooseAction("STOP")}
                  disabled={selected !== null}
                >
                  ✋ STOP
                </button>

                <button
                  className="rlgl-action rlgl-wait"
                  onClick={() => chooseAction("WAIT")}
                  disabled={selected !== null}
                >
                  ⏳ WAIT
                </button>
              </div>

              <div className="rlgl-feedback" aria-live="polite">
                {feedback}
              </div>
            </>
          )}

          {status === "completed" && (
            <div className="rlgl-result">
              <Trophy color="#eab308" size={65} />

              <h1 className="rlgl-title">Activity Completed!</h1>

              <p className="rlgl-description">
                You completed the Red Light Green Light activity.
              </p>

              <div className="rlgl-result-score">
                {score}/{totalQuestions}
              </div>

              <h2>{accuracy}% Accuracy</h2>

              <div className="rlgl-stats">
                <div className="rlgl-stat">
                  Correct actions
                  <strong>{score}</strong>
                </div>

                <div className="rlgl-stat">
                  Time taken
                  <strong>{formatTime(elapsed)}</strong>
                </div>

                <div className="rlgl-stat">
                  Difficulty
                  <strong>{difficulty}</strong>
                </div>
              </div>

              <p className="rlgl-description">
                {recommendation()}
              </p>

              <p className="rlgl-save" aria-live="polite">
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="rlgl-result-actions">
                <button
                  className="rlgl-btn rlgl-start"
                  style={{ width: "auto" }}
                  onClick={startGame}
                  disabled={saving}
                >
                  <RotateCcw size={17} /> Play Again
                </button>

                <button
                  className="rlgl-btn rlgl-home"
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
