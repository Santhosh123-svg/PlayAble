
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  Trophy,
  Clock,
  RotateCcw,
  Star,
  Brain,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const levels = {
  Easy: { pairs: 3 },
  Medium: { pairs: 4 },
  Hard: { pairs: 6 },
};

const pictureBank = [
  { id: "cat", emoji: "🐱", name: "Cat" },
  { id: "dog", emoji: "🐶", name: "Dog" },
  { id: "apple", emoji: "🍎", name: "Apple" },
  { id: "star", emoji: "⭐", name: "Star" },
  { id: "car", emoji: "🚗", name: "Car" },
  { id: "ball", emoji: "⚽", name: "Ball" },
  { id: "bird", emoji: "🐦", name: "Bird" },
  { id: "flower", emoji: "🌸", name: "Flower" },
  { id: "fish", emoji: "🐠", name: "Fish" },
  { id: "sun", emoji: "☀️", name: "Sun" },
  { id: "cake", emoji: "🍰", name: "Cake" },
  { id: "rocket", emoji: "🚀", name: "Rocket" },
];

const shuffle = (items) => {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
};

const createCards = (pairCount) => {
  const selectedPictures = shuffle(pictureBank).slice(0, pairCount);

  const cards = selectedPictures.flatMap((picture, index) => [
    {
      cardId: `${picture.id}-a-${index}`,
      pairId: picture.id,
      emoji: picture.emoji,
      name: picture.name,
    },
    {
      cardId: `${picture.id}-b-${index}`,
      pairId: picture.id,
      emoji: picture.emoji,
      name: picture.name,
    },
  ]);

  return shuffle(cards);
};

export default function RememberTheCards() {
  const navigate = useNavigate();

  const [difficulty, setDifficulty] = useState("Easy");
  const [cards, setCards] = useState([]);
  const [selectedCards, setSelectedCards] = useState([]);
  const [matchedCards, setMatchedCards] = useState([]);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState("ready");
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const startTime = useRef(null);
  const timerRef = useRef(null);
  const flipTimerRef = useRef(null);

  const totalPairs = levels[difficulty].pairs;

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
      clearTimeout(flipTimerRef.current);
    };
  }, []);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remaining
    ).padStart(2, "0")}`;
  };

  const startGame = () => {
    clearInterval(timerRef.current);
    clearTimeout(flipTimerRef.current);

    setCards(createCards(totalPairs));
    setSelectedCards([]);
    setMatchedCards([]);
    setScore(0);
    setLocked(false);
    setFeedback("Find the matching picture pairs!");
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
      (finalScore / totalPairs) * 100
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
          activityName: "Remember the Cards",
          subject: null,
          topic: "Working Memory",
          score: finalScore,
          totalQuestions: totalPairs,
          accuracy,
          durationSeconds: duration,
          difficulty: difficulty.toLowerCase(),
          status: "completed",
        }),
      });

      if (!response.ok) {
        setSaveMessage(
          "Game completed, but the result could not be saved."
        );
      } else {
        setSaveMessage("Your result has been saved successfully!");
      }
    } catch (error) {
      console.error("Remember the Cards save error:", error);
      setSaveMessage(
        "Server connection failed. Your game is still complete."
      );
    } finally {
      setSaving(false);
    }
  };

  const flipCard = (card) => {
    if (
      status !== "playing" ||
      locked ||
      matchedCards.includes(card.cardId) ||
      selectedCards.includes(card.cardId)
    ) {
      return;
    }

    if (selectedCards.length === 0) {
      setSelectedCards([card.cardId]);
      setFeedback("Choose another card to find its pair.");
      return;
    }

    const firstCard = cards.find(
      (item) => item.cardId === selectedCards[0]
    );

    if (!firstCard) return;

    const secondCard = card;

    setSelectedCards([firstCard.cardId, secondCard.cardId]);
    setLocked(true);

    if (firstCard.pairId === secondCard.pairId) {
      const newMatchedCards = [
        ...matchedCards,
        firstCard.cardId,
        secondCard.cardId,
      ];

      const newScore = score + 1;

      setMatchedCards(newMatchedCards);
      setScore(newScore);
      setFeedback("Great memory! You found a matching pair! ⭐");

      if (newScore === totalPairs) {
        flipTimerRef.current = setTimeout(() => {
          setSelectedCards([]);
          setLocked(false);
          finishGame(newScore);
        }, 650);
      } else {
        flipTimerRef.current = setTimeout(() => {
          setSelectedCards([]);
          setLocked(false);
        }, 650);
      }
    } else {
      setFeedback("Not a match. Take another look and try again.");

      flipTimerRef.current = setTimeout(() => {
        setSelectedCards([]);
        setLocked(false);
        setFeedback("Keep looking for matching pictures!");
      }, 1100);
    }
  };

  const accuracy = Math.round(
    (score / totalPairs) * 100
  );

  const getMessage = () => {
    if (accuracy >= 80) {
      return "Wonderful visual memory! You found the picture pairs.";
    }

    if (accuracy >= 50) {
      return "Good effort! Keep observing and remembering each card.";
    }

    return "Keep practising! Take your time and look carefully.";
  };

  const isCardVisible = (cardId) =>
    selectedCards.includes(cardId) ||
    matchedCards.includes(cardId);

  return (
    <div className="memory-page">
      <style>{`
        * { box-sizing: border-box; }

        .memory-page {
          min-height: 100vh;
          padding: 24px;
          background: linear-gradient(135deg, #fffbea, #eff6ff);
          color: #172554;
          font-family: Inter, Arial, sans-serif;
        }

        .memory-shell {
          max-width: 1000px;
          margin: auto;
        }

        .memory-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px;
          margin-bottom: 25px;
        }

        .memory-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 25px;
          font-weight: 950;
        }

        .memory-logo {
          padding: 9px 12px;
          background: #ffdf75;
          border-radius: 13px;
        }

        .memory-nav {
          display: flex;
          gap: 10px;
        }

        .memory-btn {
          border: 0;
          border-radius: 12px;
          padding: 12px 16px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-weight: 850;
          cursor: pointer;
          transition: .2s ease;
        }

        .memory-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 7px 18px #17255420;
        }

        .memory-btn:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .memory-home {
          background: white;
          color: #172554;
          border: 1px solid #e2e8f0;
        }

        .memory-dark {
          background: #172554;
          color: white;
        }

        .memory-card {
          background: white;
          padding: 30px;
          border-radius: 25px;
          border: 1px solid #e9edf5;
          box-shadow: 0 15px 45px #17255412;
          animation: memoryFade .4s ease;
        }

        .memory-title {
          font-size: clamp(28px, 4vw, 38px);
          font-weight: 950;
          margin: 0 0 10px;
        }

        .memory-muted {
          color: #64748b;
          line-height: 1.7;
        }

        .memory-levels {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin: 22px 0;
        }

        .memory-level {
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 15px;
          padding: 15px 8px;
          cursor: pointer;
          color: #334155;
          font-weight: 850;
        }

        .memory-level.active {
          background: #fff8dc;
          border-color: #eab308;
          color: #854d0e;
        }

        .memory-start {
          width: 100%;
          background: #172554;
          color: white;
          padding: 16px;
          font-size: 17px;
        }

        .memory-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }

        .memory-stat {
          background: #f8fafc;
          border: 1px solid #edf0f5;
          border-radius: 15px;
          padding: 13px;
          text-align: center;
          color: #64748b;
          font-size: 14px;
        }

        .memory-stat strong {
          display: block;
          color: #172554;
          font-size: 22px;
          margin-top: 5px;
        }

        .memory-progress {
          height: 9px;
          background: #edf0f5;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 23px;
        }

        .memory-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #facc15, #f59e0b);
          transition: width .3s ease;
        }

        .memory-instruction {
          text-align: center;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          padding: 17px;
          border-radius: 17px;
          margin: 18px 0 22px;
        }

        .memory-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          max-width: 680px;
          margin: 25px auto;
        }

        .memory-tile {
          aspect-ratio: 1;
          min-width: 0;
          border: 2px solid #cbd5e1;
          border-radius: 17px;
          background: linear-gradient(145deg, #dbeafe, #eff6ff);
          cursor: pointer;
          position: relative;
          transform-style: preserve-3d;
          transition: transform .3s ease, background .3s ease;
          font-size: clamp(27px, 5vw, 43px);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .memory-tile:hover:not(:disabled) {
          transform: translateY(-3px);
          border-color: #60a5fa;
        }

        .memory-tile.flipped {
          background: #fff8dc;
          border-color: #eab308;
          transform: rotateY(180deg);
        }

        .memory-tile.matched {
          background: #dcfce7;
          border-color: #22c55e;
          cursor: default;
          transform: none;
        }

        .memory-tile:disabled {
          cursor: default;
        }

        .memory-hidden {
          color: #1d4ed8;
          font-size: 34px;
          font-weight: 950;
        }

        .memory-picture {
          transform: rotateY(180deg);
          display: inline-block;
        }

        .memory-feedback {
          min-height: 44px;
          text-align: center;
          color: #2563eb;
          font-size: 17px;
          font-weight: 850;
          margin: 16px 0;
        }

        .memory-result {
          text-align: center;
        }

        .memory-result-score {
          color: #d49a00;
          font-size: 52px;
          font-weight: 950;
          margin: 18px 0;
        }

        .memory-result-actions {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 24px;
        }

        .memory-save {
          color: #64748b;
          font-size: 14px;
        }

        @keyframes memoryFade {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 600px) {
          .memory-page { padding: 13px; }
          .memory-card { padding: 20px 14px; }
          .memory-grid { gap: 9px; }
          .memory-tile { border-radius: 12px; }
          .memory-stats { gap: 6px; }
          .memory-stat { font-size: 12px; padding: 9px 4px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .memory-page *, .memory-page *::before, .memory-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <div className="memory-shell">
        <header className="memory-header">
          <div className="memory-brand">
            <span className="memory-logo">🎮</span>
            PlayAble
          </div>

          <div className="memory-nav">
            <button
              className="memory-btn memory-home"
              onClick={() => navigate("/student-dashboard")}
              disabled={saving}
            >
              <Home size={17} /> Dashboard
            </button>

            <button
              className="memory-btn memory-dark"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              <ArrowLeft size={17} /> Back
            </button>
          </div>
        </header>

        <main className="memory-card">
          {status === "ready" && (
            <>
              <h1 className="memory-title">Remember the Cards 🃏</h1>

              <p className="memory-muted">
                Turn over two cards at a time. Remember their pictures
                and find matching pairs. Take your time!
              </p>

              <h3>Choose difficulty</h3>

              <div className="memory-levels">
                {Object.keys(levels).map((level) => (
                  <button
                    key={level}
                    className={`memory-level ${difficulty === level ? "active" : ""}`}
                    onClick={() => setDifficulty(level)}
                  >
                    {level}
                    <br />
                    <small>{levels[level].pairs} pairs</small>
                  </button>
                ))}
              </div>

              <button
                className="memory-btn memory-start"
                onClick={startGame}
              >
                Start Activity <Star size={18} />
              </button>
            </>
          )}

          {status === "playing" && (
            <>
              <div className="memory-stats">
                <div className="memory-stat">
                  Pairs found
                  <strong>{score}/{totalPairs}</strong>
                </div>

                <div className="memory-stat">
                  Cards left
                  <strong>{cards.length - matchedCards.length}</strong>
                </div>

                <div className="memory-stat">
                  <Clock size={16} />
                  <strong>{formatTime(elapsed)}</strong>
                </div>
              </div>

              <div className="memory-progress">
                <div
                  className="memory-progress-fill"
                  style={{ width: `${(score / totalPairs) * 100}%` }}
                />
              </div>

              <div className="memory-instruction">
                <Brain size={22} />
                <strong> Find the matching picture pairs</strong>
                <p className="memory-muted">
                  Select two cards. Matched pictures will stay open.
                </p>
              </div>

              <div className="memory-grid">
                {cards.map((card) => {
                  const visible = isCardVisible(card.cardId);
                  const matched = matchedCards.includes(card.cardId);

                  return (
                    <button
                      key={card.cardId}
                      className={`memory-tile ${
                        visible ? "flipped" : ""
                      } ${matched ? "matched" : ""}`}
                      onClick={() => flipCard(card)}
                      disabled={
                        locked ||
                        matched ||
                        selectedCards.includes(card.cardId)
                      }
                      aria-label={
                        visible
                          ? card.name
                          : "Hidden memory card"
                      }
                    >
                      {visible ? (
                        <span className="memory-picture">
                          {card.emoji}
                        </span>
                      ) : (
                        <span className="memory-hidden">?</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="memory-feedback" aria-live="polite">
                {feedback}
              </div>
            </>
          )}

          {status === "completed" && (
            <div className="memory-result">
              <Trophy size={65} color="#eab308" />

              <h1 className="memory-title">Excellent Work!</h1>

              <p className="memory-muted">
                You found all the matching picture pairs.
              </p>

              <div className="memory-result-score">
                {score}/{totalPairs}
              </div>

              <h2>{accuracy}% Accuracy</h2>

              <div className="memory-stats">
                <div className="memory-stat">
                  Pairs found
                  <strong>{score}</strong>
                </div>

                <div className="memory-stat">
                  Time taken
                  <strong>{formatTime(elapsed)}</strong>
                </div>

                <div className="memory-stat">
                  Difficulty
                  <strong>{difficulty}</strong>
                </div>
              </div>

              <p className="memory-muted">
                {getMessage()}
              </p>

              <p className="memory-save" aria-live="polite">
                {saving ? "Saving your result..." : saveMessage}
              </p>

              <div className="memory-result-actions">
                <button
                  className="memory-btn memory-start"
                  style={{ width: "auto" }}
                  onClick={startGame}
                  disabled={saving}
                >
                  <RotateCcw size={17} /> Play Again
                </button>

                <button
                  className="memory-btn memory-home"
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
