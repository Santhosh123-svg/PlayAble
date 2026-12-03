
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Trophy,
  Clock,
  Target,
  CheckCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const difficultySettings = {
  easy: {
    differences: 3,
    label: "Easy",
    description: "Find 3 differences",
  },
  medium: {
    differences: 5,
    label: "Medium",
    description: "Find 5 differences",
  },
  hard: {
    differences: 7,
    label: "Hard",
    description: "Find 7 differences",
  },
};

// Each position represents one picture tile.
// Students compare the two pictures and select changed tiles.

const pictureRounds = [
  {
    name: "Sunny Garden",
    left: ["🌳", "☀️", "🏠", "🌷", "🐦", "🌼", "🌈"],
    right: ["🌳", "🌙", "🏠", "🌷", "🦋", "🌼", "⭐"],
    differences: [1, 4, 6],
  },
  {
    name: "Animal Friends",
    left: ["🐱", "🐶", "🐰", "🦁", "🐼", "🐸", "🐵"],
    right: ["🐱", "🐺", "🐰", "🐯", "🐼", "🐢", "🐵"],
    differences: [1, 3, 5],
  },
  {
    name: "Fruit Basket",
    left: ["🍎", "🍌", "🍇", "🍊", "🍓", "🍉", "🍍"],
    right: ["🍎", "🍐", "🍇", "🍋", "🍓", "🥝", "🍍"],
    differences: [1, 3, 5],
  },
  {
    name: "Transport",
    left: ["🚗", "🚕", "🚌", "🚲", "🚂", "🚁", "🚀"],
    right: ["🚙", "🚕", "🚐", "🚲", "🚆", "🚁", "🚀"],
    differences: [0, 2, 4],
  },
  {
    name: "Nature",
    left: ["🌳", "🌻", "🌸", "🍀", "🌴", "🌹", "🌵"],
    right: ["🌲", "🌻", "🌺", "🍀", "🌴", "🌷", "🌵"],
    differences: [0, 2, 5],
  },
  {
    name: "Space",
    left: ["☀️", "🌙", "⭐", "🪐", "🚀", "🌍", "🌟"],
    right: ["🌞", "🌙", "✨", "🪐", "🛸", "🌎", "🌟"],
    differences: [0, 2, 4, 5],
  },
  {
    name: "Food",
    left: ["🍕", "🍔", "🍟", "🌭", "🍩", "🍪", "🍰"],
    right: ["🍕", "🥪", "🍟", "🌮", "🍩", "🍪", "🧁"],
    differences: [1, 3, 6],
  },
];

const getRoundForDifficulty = (roundIndex, count) => {
  const source = pictureRounds[roundIndex % pictureRounds.length];

  // Use the source picture's actual differences.
  // For larger difficulties, add other verified picture changes
  // from the same round only when available.
  const availableDifferences = source.differences.slice(0, count);

  return {
    ...source,
    differences: availableDifferences,
  };
};

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
};

const getRecommendedDifficulty = (accuracy, difficulty) => {
  if (accuracy >= 80) {
    if (difficulty === "easy") return "medium";
    if (difficulty === "medium") return "hard";
    return "hard";
  }

  if (accuracy < 50) {
    if (difficulty === "hard") return "medium";
    if (difficulty === "medium") return "easy";
    return "easy";
  }

  return difficulty;
};

export default function FindDifference() {
  const navigate = useNavigate();

  const token = sessionStorage.getItem("playableToken");

  const [difficulty, setDifficulty] = useState("easy");
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);

  const [roundIndex, setRoundIndex] = useState(0);
  const [found, setFound] = useState([]);
  const [wrongSelection, setWrongSelection] = useState(null);

  const [score, setScore] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");
  const [hintUsed, setHintUsed] = useState(false);

  const startTimeRef = useRef(Date.now());

  const settings = difficultySettings[difficulty];

  const currentRound = getRoundForDifficulty(
    roundIndex,
    settings.differences
  );

  const totalDifferences = currentRound.differences.length;

  const accuracy = Math.round(
    (score / Math.max(1, totalDifferences)) * 100
  );

  const recommendedDifficulty = getRecommendedDifficulty(
    accuracy,
    difficulty
  );

  useEffect(() => {
    if (!started || finished) return;

    const timer = setInterval(() => {
      setDuration(
        Math.floor(
          (Date.now() - startTimeRef.current) / 1000
        )
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [started, finished]);

  const goBack = () => {
    navigate("/student/dashboard");
  };

  const startGame = () => {
    setRoundIndex(0);
    setFound([]);
    setWrongSelection(null);
    setScore(0);
    setDuration(0);
    setError("");
    setHintUsed(false);
    setFinished(false);

    startTimeRef.current = Date.now();
    setStarted(true);
  };

  const handleTileClick = (index) => {
    if (
      !started ||
      finished ||
      saving ||
      found.includes(index) ||
      wrongSelection !== null
    ) {
      return;
    }

    if (currentRound.differences.includes(index)) {
      setFound((previous) => [...previous, index]);
      setScore((previous) => previous + 1);
    } else {
      setWrongSelection(index);

      setTimeout(() => {
        setWrongSelection(null);
      }, 700);
    }
  };

  const useHint = () => {
    if (hintUsed || saving) return;

    const remaining = currentRound.differences.find(
      (index) => !found.includes(index)
    );

    if (remaining === undefined) return;

    setHintUsed(true);

    setWrongSelection(null);
    setFound((previous) => [...previous, remaining]);
    setScore((previous) => previous + 1);
  };

  const nextRound = () => {
    if (found.length < totalDifferences) return;

    if (roundIndex >= 2) {
      completeGame();
      return;
    }

    setRoundIndex((previous) => previous + 1);
    setFound([]);
    setWrongSelection(null);
    setHintUsed(false);
  };

  const completeGame = async () => {
    if (saving) return;

    setSaving(true);
    setError("");

    const finalDuration = Math.floor(
      (Date.now() - startTimeRef.current) / 1000
    );

    // Each round has its own difference count.
    const totalQuestions = Array.from(
      { length: 3 },
      (_, index) =>
        getRoundForDifficulty(
          index,
          settings.differences
        ).differences.length
    ).reduce((total, value) => total + value, 0);
    const accuracy = Math.round((score / totalQuestions) * 100);

    try {
      if (!API) {
        throw new Error("API URL is not configured.");
      }

      if (!token) {
        throw new Error(
          "Login session not found. Please login again."
        );
      }

      const response = await fetch(
        `${API}/api/activities`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            activityType: "focus",
            activityName: "Find the Difference",
            subject: null,
            topic: "Visual Attention",
            score,
            totalQuestions,
            accuracy,
            durationSeconds: finalDuration,
            difficulty,
            status: "completed",
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save activity"
        );
      }

      setDuration(finalDuration);
      setFinished(true);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const playAgain = () => {
    setDifficulty(recommendedDifficulty);
    setStarted(false);
    setFinished(false);
    setFound([]);
    setScore(0);
    setRoundIndex(0);
    setDuration(0);
    setHintUsed(false);
    setError("");
  };

  const progress = Math.round(
    (found.length / Math.max(1, totalDifferences)) * 100
  );

  return (
    <div style={styles.page}>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes pop {
          0% { transform: scale(.8); }
          70% { transform: scale(1.08); }
          100% { transform: scale(1); }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }

        .fd-card {
          animation: fadeIn .4s ease both;
        }

        .fd-tile {
          transition: transform .2s, border-color .2s, background .2s;
        }

        .fd-tile:not(:disabled):hover {
          transform: translateY(-4px);
          border-color: #E9BD26;
        }

        .fd-tile:focus-visible {
          outline: 3px solid #E9BD26;
          outline-offset: 3px;
        }

        .fd-primary {
          transition: transform .2s, background .2s;
        }

        .fd-primary:not(:disabled):hover {
          transform: translateY(-2px);
          background: #213e68;
        }

        @media(max-width: 540px) {
          .fd-pictures {
            grid-template-columns: 1fr !important;
          }
          .fd-tiles {
            gap: 7px !important;
          }
          .fd-tile {
            font-size: 27px !important;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .fd-card, .fd-tile, .fd-primary {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>

      <header style={styles.header}>
        <button onClick={goBack} style={styles.back} disabled={saving}>
          <ArrowLeft size={19} />
          Dashboard
        </button>

        <div style={styles.logo}>
          PlayAble <span>✦</span>
        </div>

        <div style={styles.headerLabel}>Focus Games</div>
      </header>

      <main className="fd-card" style={styles.card}>
        {!started && !finished && (
          <div style={styles.intro}>
            <div style={styles.iconCircle}>
              <Target size={38} />
            </div>

            <span style={styles.tag}>ACTIVITY 02</span>

            <h1 style={styles.heading}>
              Find the Difference
            </h1>

            <p style={styles.subtitle}>
              Look carefully at both pictures and discover
              what has changed. Every discovery is a win!
            </p>

            <div style={styles.instruction}>
              <div style={styles.instructionIcon}>
                <Lightbulb size={24} />
              </div>

              <div>
                <strong>How to play</strong>
                <p>
                  Compare the two picture boards. Tap the
                  matching position where you notice a
                  difference. Find all differences to finish
                  each round.
                </p>
              </div>
            </div>

            <h3 style={styles.sectionTitle}>
              Choose your level
            </h3>

            <div style={styles.difficultyGrid}>
              {Object.entries(difficultySettings).map(
                ([key, value]) => (
                  <button
                    key={key}
                    onClick={() => setDifficulty(key)}
                    style={{
                      ...styles.difficultyButton,
                      ...(difficulty === key
                        ? styles.difficultySelected
                        : {}),
                    }}
                  >
                    <strong>{value.label}</strong>
                    <span>{value.description}</span>
                    {difficulty === key && (
                      <CheckCircle size={18} />
                    )}
                  </button>
                )
              )}
            </div>

            <div style={styles.note}>
              <Sparkles size={17} />
              <span>
                You can take your time. Careful observation
                matters more than speed!
              </span>
            </div>

            {error && <p style={styles.error}>{error}</p>}

            <button
              className="fd-primary"
              onClick={startGame}
              style={styles.primary}
            >
              Start Game <span>→</span>
            </button>
          </div>
        )}

        {started && !finished && (
          <div>
            <div style={styles.gameTop}>
              <div>
                <span style={styles.tag}>FIND THE DIFFERENCE</span>
                <h1 style={styles.gameTitle}>
                  {currentRound.name}
                </h1>
              </div>

              <div style={styles.timer}>
                <Clock size={17} />
                {formatTime(duration)}
              </div>
            </div>

            <div style={styles.stats}>
              <div>
                <span>Level</span>
                <strong>{settings.label}</strong>
              </div>

              <div>
                <span>Found</span>
                <strong>
                  {found.length}/{totalDifferences}
                </strong>
              </div>

              <div>
                <span>Score</span>
                <strong>{score}</strong>
              </div>
            </div>

            <div style={styles.progressTrack}>
              <div
                style={{
                  ...styles.progressFill,
                  width: `${progress}%`,
                }}
              />
            </div>

            <p style={styles.roundLabel}>
              Round {roundIndex + 1} of 3
            </p>

            <div className="fd-pictures" style={styles.pictureGrid}>
              <PictureBoard
                title="Picture A"
                picture={currentRound.left}
                found={found}
                differences={currentRound.differences}
                wrongSelection={wrongSelection}
                onTileClick={handleTileClick}
              />

              <PictureBoard
                title="Picture B"
                picture={currentRound.right}
                found={found}
                differences={currentRound.differences}
                wrongSelection={wrongSelection}
                onTileClick={handleTileClick}
              />
            </div>

            <p style={styles.helpText}>
              Tap either picture at the position that looks
              different. The same position is selected on both.
            </p>

            {found.length === totalDifferences && (
              <div style={styles.successMessage}>
                <CheckCircle size={21} />
                Excellent! You found all the differences!
              </div>
            )}

            <div style={styles.gameActions}>
              <button
                onClick={useHint}
                disabled={hintUsed || found.length === totalDifferences}
                style={{
                  ...styles.hintButton,
                  opacity:
                    hintUsed || found.length === totalDifferences
                      ? 0.5
                      : 1,
                }}
              >
                <Lightbulb size={18} />
                {hintUsed ? "Hint used" : "Give me a hint"}
              </button>

              <button
                className="fd-primary"
                onClick={nextRound}
                disabled={found.length !== totalDifferences || saving}
                style={{
                  ...styles.primary,
                  flex: 1,
                  opacity:
                    found.length !== totalDifferences || saving
                      ? 0.45
                      : 1,
                }}
              >
                {saving
                  ? "Saving..."
                  : roundIndex === 2
                  ? "Complete Game"
                  : "Next Round →"}
              </button>
            </div>

            {error && <p style={styles.error}>{error}</p>}
          </div>
        )}

        {finished && (
          <div style={styles.result}>
            <div style={styles.trophyCircle}>
              <Trophy size={45} />
            </div>

            <span style={styles.tag}>ACTIVITY COMPLETED</span>

            <h1 style={styles.heading}>
              Fantastic Observation!
            </h1>

            <p style={styles.subtitle}>
              You completed Find the Difference.
            </p>

            <div style={styles.resultScore}>
              <strong>{score}</strong>
              <span>Total differences found</span>
            </div>

            <div style={styles.resultGrid}>
              <div>
                <Target size={22} />
                <span>Accuracy</span>
                <strong>
                  {Math.round(
                    (score /
                      Array.from(
                        { length: 3 },
                        (_, index) =>
                          getRoundForDifficulty(
                            index,
                            settings.differences
                          ).differences.length
                      ).reduce((a, b) => a + b, 0)) *
                      100
                  )}%
                </strong>
              </div>

              <div>
                <Clock size={22} />
                <span>Duration</span>
                <strong>{formatTime(duration)}</strong>
              </div>
            </div>

            <div style={styles.recommendation}>
              <h3>Next Level Recommendation</h3>
              <p>
                {accuracy >= 80
                  ? "Wonderful work! You can try the next level."
                  : accuracy < 50
                  ? "Keep practising with a simpler level."
                  : "Good effort! Continue at this level."}
              </p>

              <strong>
                Recommended:{" "}
                {difficultySettings[recommendedDifficulty].label}
              </strong>
            </div>

            <button
              className="fd-primary"
              onClick={playAgain}
              style={styles.primary}
            >
              <RotateCcw size={18} />
              Play Again
            </button>

            <button
              onClick={goBack}
              style={styles.dashboardButton}
              disabled={saving}
            >
              <ArrowLeft size={17} />
              Back to Dashboard
            </button>
          </div>
        )}
      </main>

      <footer style={styles.footer}>
        <span>PlayAble</span> · Learn at your own pace ✨
      </footer>
    </div>
  );
}

function PictureBoard({
  title,
  picture,
  found,
  differences,
  wrongSelection,
  onTileClick,
}) {
  return (
    <div style={styles.pictureCard}>
      <h3 style={styles.pictureTitle}>{title}</h3>

      <div className="fd-tiles" style={styles.tileGrid}>
        {picture.map((emoji, index) => {
          const isFound = found.includes(index);
          const isWrong = wrongSelection === index;

          return (
            <button
              key={`${title}-${index}`}
              className="fd-tile"
              onClick={() => onTileClick(index)}
              disabled={isFound}
              aria-label={`${title}, tile ${index + 1}`}
              style={{
                ...styles.tile,
                ...(isFound ? styles.foundTile : {}),
                ...(isWrong ? styles.wrongTile : {}),
              }}
            >
              {emoji}
              {isFound && (
                <span style={styles.foundMark}>✓</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: 20,
    boxSizing: "border-box",
    background:
      "radial-gradient(circle at top left, #fff6d5, transparent 35%), #f5f7fc",
    color: "#14294B",
  },

  header: {
    maxWidth: 1000,
    margin: "0 auto 28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  back: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#fff",
    color: "#14294B",
    border: "1px solid #e1e5ed",
    borderRadius: 10,
    padding: "10px 14px",
    cursor: "pointer",
    fontWeight: 600,
  },

  logo: {
    fontSize: 24,
    fontWeight: 900,
    letterSpacing: "-1px",
  },

  headerLabel: {
    fontSize: 13,
    fontWeight: 700,
    color: "#64748b",
  },

  card: {
    maxWidth: 850,
    margin: "auto",
    padding: "clamp(20px, 4vw, 42px)",
    background: "#fff",
    borderRadius: 22,
    boxShadow: "0 12px 40px rgba(20,41,75,0.08)",
  },

  intro: {
    textAlign: "center",
  },

  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 24,
    background: "#fff4c6",
    color: "#b98b00",
    display: "grid",
    placeItems: "center",
    margin: "0 auto 20px",
  },

  tag: {
    display: "inline-block",
    background: "#fff3bd",
    color: "#795900",
    borderRadius: 30,
    padding: "7px 13px",
    fontSize: 12,
    fontWeight: 800,
    letterSpacing: ".6px",
  },

  heading: {
    fontSize: "clamp(25px, 4vw, 35px)",
    margin: "16px 0 10px",
  },

  subtitle: {
    color: "#64748b",
    lineHeight: 1.7,
    maxWidth: 550,
    margin: "0 auto",
  },

  instruction: {
    display: "flex",
    gap: 14,
    textAlign: "left",
    alignItems: "flex-start",
    background: "#f7f9fd",
    border: "1px solid #e7ebf3",
    borderRadius: 14,
    padding: 18,
    marginTop: 30,
    lineHeight: 1.7,
  },

  instructionIcon: {
    color: "#c29200",
    flexShrink: 0,
  },

  sectionTitle: {
    textAlign: "left",
    marginTop: 28,
  },

  difficultyGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: 12,
  },

  difficultyButton: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 7,
    padding: 16,
    background: "#fff",
    border: "1px solid #dce2ed",
    borderRadius: 13,
    color: "#14294B",
    cursor: "pointer",
    textAlign: "left",
  },

  difficultySelected: {
    background: "#fff9e2",
    border: "2px solid #e9bd26",
  },

  note: {
    display: "flex",
    gap: 9,
    alignItems: "center",
    color: "#65758c",
    background: "#f8fafc",
    padding: 13,
    borderRadius: 10,
    marginTop: 20,
    fontSize: 13,
    textAlign: "left",
  },

  primary: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    width: "100%",
    padding: 15,
    background: "#14294B",
    color: "#fff",
    border: 0,
    borderRadius: 12,
    fontSize: 16,
    fontWeight: 700,
    cursor: "pointer",
    marginTop: 20,
  },

  gameTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },

  gameTitle: {
    margin: "12px 0",
    fontSize: 25,
  },

  timer: {
    display: "flex",
    gap: 7,
    alignItems: "center",
    background: "#f2f5fa",
    padding: "10px 13px",
    borderRadius: 10,
    fontWeight: 700,
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 10,
    marginTop: 20,
  },

  stat: {},

  progressTrack: {
    height: 9,
    background: "#edf0f5",
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 18,
  },

  progressFill: {
    height: "100%",
    background: "#e9bd26",
    borderRadius: 20,
    transition: "width .3s ease",
  },

  roundLabel: {
    color: "#64748b",
    fontSize: 13,
    fontWeight: 600,
    marginTop: 12,
  },

  pictureGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
    marginTop: 18,
  },

  pictureCard: {
    background: "#f8fafc",
    border: "1px solid #e3e8f0",
    padding: 14,
    borderRadius: 16,
    minWidth: 0,
  },

  pictureTitle: {
    textAlign: "center",
    margin: "4px 0 14px",
    fontSize: 15,
  },

  tileGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 9,
  },

  tile: {
    position: "relative",
    minWidth: 0,
    aspectRatio: "1 / 1",
    background: "#fff",
    border: "1px solid #dfe5ef",
    borderRadius: 12,
    fontSize: "clamp(25px, 4vw, 38px)",
    cursor: "pointer",
  },

  foundTile: {
    background: "#e5f8eb",
    border: "2px solid #20a05a",
    animation: "pop .25s ease",
  },

  wrongTile: {
    background: "#fff0f0",
    border: "2px solid #d94b4b",
    animation: "shake .25s ease",
  },

  foundMark: {
    position: "absolute",
    top: 2,
    right: 5,
    fontSize: 12,
    color: "#16803c",
    fontWeight: 900,
  },

  helpText: {
    textAlign: "center",
    color: "#64748b",
    fontSize: 13,
    lineHeight: 1.6,
    marginTop: 18,
  },

  successMessage: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    padding: 13,
    borderRadius: 10,
    background: "#e7f8ed",
    color: "#16803c",
    fontWeight: 700,
    marginTop: 18,
  },

  gameActions: {
    display: "flex",
    gap: 12,
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 15,
  },

  hintButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    background: "#fff7d9",
    color: "#795900",
    border: "1px solid #efdc94",
    borderRadius: 11,
    cursor: "pointer",
    fontWeight: 700,
  },

  result: {
    textAlign: "center",
    padding: "20px 0",
  },

  trophyCircle: {
    width: 85,
    height: 85,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    margin: "0 auto 20px",
    background: "#fff2bd",
    color: "#c39200",
  },

  resultScore: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
    background: "#fff8dd",
    borderRadius: 15,
    padding: 20,
    marginTop: 25,
  },

  resultGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 12,
    marginTop: 16,
  },

  recommendation: {
    background: "#f5f7fb",
    borderRadius: 14,
    padding: 18,
    marginTop: 20,
    lineHeight: 1.6,
  },

  dashboardButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    padding: 14,
    background: "#fff",
    color: "#14294B",
    border: "1px solid #d9dee8",
    borderRadius: 11,
    cursor: "pointer",
    marginTop: 12,
    fontWeight: 700,
  },

  footer: {
    textAlign: "center",
    padding: 25,
    color: "#8490a2",
    fontSize: 13,
  },

  error: {
    color: "#b42318",
    background: "#fff0f0",
    padding: 12,
    borderRadius: 9,
    marginTop: 15,
  },
};
