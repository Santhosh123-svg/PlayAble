
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_BASE_URL;

const LEVELS = {
  Easy: { rounds: 5 },
  Medium: { rounds: 6 },
  Hard: { rounds: 8 },
};

const SOUND_BANK = [
  {
    id: "bell",
    name: "Bell",
    emoji: "🔔",
    type: "sequence",
    notes: [880, 1175],
  },
  {
    id: "drum",
    name: "Drum",
    emoji: "🥁",
    type: "noise",
    frequency: 120,
  },
  {
    id: "bird",
    name: "Bird",
    emoji: "🐦",
    type: "sequence",
    notes: [1500, 1900, 1600],
  },
  {
    id: "water",
    name: "Water Drops",
    emoji: "💧",
    type: "sequence",
    notes: [700, 950, 700],
  },
  {
    id: "phone",
    name: "Phone Ring",
    emoji: "📱",
    type: "sequence",
    notes: [950, 1250, 950, 1250],
  },
  {
    id: "frog",
    name: "Frog",
    emoji: "🐸",
    type: "sequence",
    notes: [300, 420, 300],
  },
  {
    id: "wind",
    name: "Wind",
    emoji: "🌬️",
    type: "noise",
    frequency: 500,
  },
  {
    id: "clock",
    name: "Clock",
    emoji: "⏰",
    type: "sequence",
    notes: [650, 650, 650],
  },
  {
    id: "car",
    name: "Car Horn",
    emoji: "🚗",
    type: "sequence",
    notes: [400, 520],
  },
  {
    id: "piano",
    name: "Piano",
    emoji: "🎹",
    type: "sequence",
    notes: [523, 659, 784],
  },
];

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const playSound = async (sound, audioContextRef) => {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    throw new Error("Audio is not supported in this browser.");
  }

  if (!audioContextRef.current) {
    audioContextRef.current = new AudioContextClass();
  }

  const context = audioContextRef.current;

  if (context.state === "suspended") {
    await context.resume();
  }

  const playTone = (frequency, startTime, duration, waveform = "sine") => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = waveform;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + duration
    );

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.03);
  };

  if (sound.type === "noise") {
    const bufferSize = context.sampleRate * 0.7;
    const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();

    noise.buffer = buffer;
    filter.type = sound.id === "wind" ? "lowpass" : "lowpass";
    filter.frequency.value = sound.frequency;
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.7);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);

    noise.start();
    noise.stop(context.currentTime + 0.75);
    return;
  }

  const start = context.currentTime + 0.05;

  sound.notes.forEach((frequency, index) => {
    playTone(frequency, start + index * 0.24, 0.17);
  });
};

export default function SoundMatch() {
  const navigate = useNavigate();
  const audioContextRef = useRef(null);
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
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const settings = LEVELS[difficulty];
  const currentQuestion = questions[roundIndex];

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  const startGame = () => {
    const selectedQuestions = shuffle(SOUND_BANK).slice(0, settings.rounds);

    setQuestions(selectedQuestions);
    setRoundIndex(0);
    setSelected("");
    setFeedback("");
    setAnswered(false);
    setScore(0);
    setPlaying(false);
    setAudioError("");
    setSaveMessage("");
    startTimeRef.current = Date.now();
    setPhase("playing");
  };

  const handlePlaySound = async () => {
    if (!currentQuestion || playing) return;

    setPlaying(true);
    setAudioError("");
    setFeedback("Listen carefully to the sound...");

    try {
      await playSound(currentQuestion, audioContextRef);
    } catch (error) {
      console.error("Sound playback error:", error);
      setAudioError(
        "Sound playback is unavailable. Please try another browser or device."
      );
    } finally {
      setTimeout(() => setPlaying(false), 1000);
    }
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
          activityName: "Sound Match",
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

      if (!response.ok) {
        throw new Error("Could not save activity");
      }

      setSaveMessage("Your result has been saved!");
    } catch (error) {
      console.error("Sound Match save error:", error);
      setSaveMessage("Game completed, but the result could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const submitAnswer = () => {
    if (answered || !selected || !currentQuestion) return;

    const correct = selected === currentQuestion.id;
    const updatedScore = correct ? score + 1 : score;

    setScore(updatedScore);
    setAnswered(true);
    setFeedback(
      correct
        ? "Wonderful listening! You matched the sound."
        : `Good try! That sound was ${currentQuestion.name}.`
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
      setAudioError("");
    }, 1400);
  };

  const progress = questions.length
    ? ((roundIndex + (answered ? 1 : 0)) / settings.rounds) * 100
    : 0;

  const currentOptions = currentQuestion
    ? shuffle(SOUND_BANK.filter((sound) => sound.id !== currentQuestion.id))
        .slice(0, 3)
        .concat(currentQuestion)
    : [];

  const [stableOptions, setStableOptions] = useState([]);

  useEffect(() => {
    if (currentQuestion) {
      setStableOptions(
        shuffle([
          ...shuffle(
            SOUND_BANK.filter((sound) => sound.id !== currentQuestion.id)
          ).slice(0, 3),
          currentQuestion,
        ])
      );
    }
  }, [currentQuestion]);

  return (
    <div className="sound-match-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .sound-match-page {
          min-height: 100vh;
          padding: 24px 16px 40px;
          background:
            radial-gradient(circle at 8% 10%, #fff2bd 0, transparent 28%),
            radial-gradient(circle at 92% 85%, #dceeff 0, transparent 30%),
            #f7f9ff;
          font-family: Arial, sans-serif;
          color: #172554;
        }

        .sm-container {
          max-width: 850px;
          margin: 0 auto;
        }

        .sm-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 24px;
        }

        .sm-brand {
          font-size: 25px;
          font-weight: 900;
          color: #172554;
          letter-spacing: -1px;
        }

        .sm-brand span {
          color: #e6a700;
        }

        .sm-nav {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .sm-nav button {
          border: 1px solid #dbe3f1;
          background: white;
          color: #263b69;
          padding: 10px 15px;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .sm-nav button:hover {
          background: #fff3c4;
          transform: translateY(-2px);
        }

        .sm-card {
          background: rgba(255,255,255,0.97);
          border: 1px solid #e5eaf4;
          border-radius: 25px;
          padding: 30px;
          box-shadow: 0 14px 40px rgba(35,55,100,0.09);
          animation: smEnter 0.4s ease;
        }

        @keyframes smEnter {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .sm-kicker {
          display: inline-block;
          background: #fff3c4;
          color: #805800;
          padding: 7px 13px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.5px;
        }

        .sm-title {
          font-size: clamp(27px, 5vw, 38px);
          margin: 15px 0 8px;
          color: #172554;
        }

        .sm-description {
          color: #64748b;
          line-height: 1.7;
          margin: 0 0 22px;
        }

        .sm-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 24px 0;
        }

        .sm-level {
          padding: 17px 10px;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          background: white;
          cursor: pointer;
          color: #334155;
          transition: 0.2s;
        }

        .sm-level.active {
          border-color: #eab308;
          background: #fffbeb;
          color: #854d0e;
          box-shadow: 0 5px 16px rgba(234,179,8,0.12);
        }

        .sm-level strong {
          display: block;
          font-size: 17px;
          margin-bottom: 5px;
        }

        .sm-level small {
          font-size: 12px;
        }

        .sm-primary {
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

        .sm-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(234,179,8,0.3);
        }

        .sm-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .sm-secondary {
          border: 1px solid #d8e1ef;
          background: white;
          color: #263b69;
          padding: 12px 18px;
          border-radius: 12px;
          font-weight: 800;
          cursor: pointer;
        }

        .sm-progress {
          height: 9px;
          background: #e9eef7;
          border-radius: 20px;
          overflow: hidden;
          margin: 18px 0 24px;
        }

        .sm-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #f5c542, #f59e0b);
          border-radius: 20px;
          transition: width 0.4s ease;
        }

        .sm-meta {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          color: #64748b;
          font-size: 13px;
          font-weight: 700;
          flex-wrap: wrap;
        }

        .sm-sound-panel {
          background: linear-gradient(135deg, #edf4ff, #f4efff);
          border: 1px solid #dce7fa;
          border-radius: 20px;
          padding: 26px 15px;
          text-align: center;
          margin: 22px 0;
        }

        .sm-sound-icon {
          width: 90px;
          height: 90px;
          display: grid;
          place-items: center;
          margin: 0 auto 15px;
          background: white;
          border-radius: 50%;
          font-size: 42px;
          box-shadow: 0 6px 18px rgba(35,55,100,0.1);
          animation: smPulse 2s infinite;
        }

        @keyframes smPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.07); }
        }

        .sm-options {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 13px;
          margin: 24px 0;
        }

        .sm-option {
          min-height: 115px;
          border: 2px solid #dfe7f4;
          border-radius: 18px;
          background: linear-gradient(145deg, #f8fbff, #edf3ff);
          cursor: pointer;
          transition: 0.2s;
          padding: 12px;
          color: #263b69;
        }

        .sm-option:hover:not(:disabled) {
          transform: translateY(-4px);
          border-color: #eab308;
        }

        .sm-option.selected {
          border-color: #eab308;
          background: #fff7d6;
          box-shadow: 0 5px 15px rgba(234,179,8,0.15);
        }

        .sm-option:disabled {
          cursor: default;
          opacity: 0.8;
        }

        .sm-option-emoji {
          display: block;
          font-size: 35px;
          margin-bottom: 7px;
        }

        .sm-option-name {
          font-size: 14px;
          font-weight: 800;
        }

        .sm-feedback {
          padding: 14px;
          border-radius: 13px;
          margin: 18px 0;
          font-weight: 700;
          line-height: 1.5;
          animation: smEnter 0.25s ease;
        }

        .sm-feedback.good {
          background: #e8f8ed;
          color: #166534;
        }

        .sm-feedback.try {
          background: #fff4dc;
          color: #854d0e;
        }

        .sm-center {
          text-align: center;
        }

        .sm-instructions {
          display: grid;
          gap: 12px;
          margin: 22px 0;
        }

        .sm-instruction {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px;
          background: #f8faff;
          border-radius: 13px;
          color: #475569;
          line-height: 1.5;
        }

        .sm-instruction span {
          font-size: 22px;
        }

        .sm-result-score {
          font-size: 58px;
          font-weight: 900;
          color: #d69b00;
          margin: 15px 0 5px;
        }

        .sm-actions {
          display: flex;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 22px;
        }

        @media (max-width: 600px) {
          .sm-card { padding: 22px 16px; }
          .sm-levels { grid-template-columns: 1fr; }
          .sm-options { grid-template-columns: 1fr 1fr; gap: 9px; }
          .sm-option { min-height: 100px; }
          .sm-title { font-size: 28px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .sound-match-page *,
          .sound-match-page *::before,
          .sound-match-page *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="sm-container">
        <header className="sm-header">
          <div className="sm-brand">
            Play<span>Able</span>
          </div>

          <nav className="sm-nav">
            <button onClick={() => navigate("/student-dashboard")} disabled={saving}>
              ← Dashboard
            </button>
            <button onClick={() => navigate(-1)} disabled={saving}>
              Back
            </button>
          </nav>
        </header>

        <main className="sm-card">
          <div className="sm-kicker">FOCUS & SELF-REGULATION</div>

          {phase === "intro" && (
            <>
              <h1 className="sm-title">🎵 Sound Match</h1>

              <p className="sm-description">
                Listen to a sound and match it with the correct picture.
                You can replay the sound before choosing.
              </p>

              <div className="sm-instructions">
                <div className="sm-instruction">
                  <span>🎧</span>
                  <div>Press Play Sound and listen carefully.</div>
                </div>
                <div className="sm-instruction">
                  <span>🔁</span>
                  <div>Replay the sound if you want to hear it again.</div>
                </div>
                <div className="sm-instruction">
                  <span>👆</span>
                  <div>Choose the picture that matches the sound.</div>
                </div>
              </div>

              <h3>Choose your level</h3>

              <div className="sm-levels">
                {Object.entries(LEVELS).map(([level, config]) => (
                  <button
                    key={level}
                    className={`sm-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    <strong>{level}</strong>
                    <small>{config.rounds} sound rounds</small>
                  </button>
                ))}
              </div>

              <div className="sm-center">
                <button className="sm-primary" onClick={startGame}>
                  Start Sound Match →
                </button>
              </div>
            </>
          )}

          {phase === "playing" && currentQuestion && (
            <>
              <div className="sm-meta">
                <span>Round {roundIndex + 1} of {settings.rounds}</span>
                <span>⭐ Score: {score}</span>
                <span>{difficulty}</span>
              </div>

              <div className="sm-progress">
                <div
                  className="sm-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <h1 className="sm-title sm-center">
                What sound did you hear?
              </h1>

              <div className="sm-sound-panel">
                <div className="sm-sound-icon">
                  {playing ? "🔊" : "🎧"}
                </div>

                <p className="sm-description">
                  {playing
                    ? "Sound is playing..."
                    : "Press the button to listen."}
                </p>

                <button
                  className="sm-primary"
                  onClick={handlePlaySound}
                  disabled={playing || answered}
                >
                  {playing ? "Playing..." : "▶ Play Sound"}
                </button>

                {audioError && (
                  <p style={{ color: "#b45309", marginTop: 14 }}>
                    {audioError}
                  </p>
                )}
              </div>

              <p className="sm-center" style={{ fontWeight: 800 }}>
                Choose the matching picture:
              </p>

              <div className="sm-options">
                {stableOptions.map((option) => (
                  <button
                    key={option.id}
                    className={`sm-option ${
                      selected === option.id ? "selected" : ""
                    }`}
                    onClick={() => setSelected(option.id)}
                    disabled={answered}
                  >
                    <span className="sm-option-emoji">
                      {option.emoji}
                    </span>
                    <span className="sm-option-name">
                      {option.name}
                    </span>
                  </button>
                ))}
              </div>

              <div className="sm-actions">
                <button
                  className="sm-secondary"
                  onClick={() => setSelected("")}
                  disabled={answered || !selected}
                >
                  Clear
                </button>

                <button
                  className="sm-primary"
                  onClick={submitAnswer}
                  disabled={answered || !selected}
                >
                  Submit Answer ✓
                </button>
              </div>

              {feedback && (
                <div
                  className={`sm-feedback ${
                    feedback.startsWith("Wonderful") ? "good" : "try"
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
            <div className="sm-center">
              <div style={{ fontSize: 55 }}>🏆</div>
              <h1 className="sm-title">Well done!</h1>

              <p className="sm-description">
                You completed Sound Match.
              </p>

              <div className="sm-result-score">
                {score}/{settings.rounds}
              </div>

              <h3>Correct answers</h3>

              <p className="sm-description">
                Accuracy: {Math.round((score / settings.rounds) * 100)}%
              </p>

              <div className="sm-feedback good">
                Great listening! Every practice round helps you learn.
              </div>

              <p style={{ color: "#64748b", fontWeight: 700 }}>
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="sm-actions">
                <button className="sm-primary" onClick={startGame}>
                  Play Again ↻
                </button>

                <button
                  className="sm-secondary"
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
