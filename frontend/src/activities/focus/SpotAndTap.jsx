
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  Trophy,
  Target,
  Clock,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const difficultySettings = {
  easy: {
    objects: 6,
    rounds: 5,
    label: "Easy",
    description: "6 objects and 5 rounds",
  },
  medium: {
    objects: 9,
    rounds: 10,
    label: "Medium",
    description: "9 objects and 10 rounds",
  },
  hard: {
    objects: 12,
    rounds: 10,
    label: "Hard",
    description: "12 objects and 10 rounds",
  },
};

const spotObjects = [
  "⭐", "🍎", "🚗", "🐱", "🌈", "⚽",
  "🍌", "🐶", "🎈", "🌻", "🚀", "🍓",
  "🦋", "🎁", "🐼", "🍉", "🌙", "🧸",
  "🐸", "🍇", "🚲", "🐠", "🌸", "🎵",
];

const shuffleArray = (array) => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled;
};

const createSpotRound = (objectCount) => {
  const shuffled = shuffleArray(spotObjects);
  const target = shuffled[0];

  return {
    target,
    objects: shuffleArray(shuffled.slice(0, objectCount)),
  };
};

const getRecommendedDifficulty = (accuracy, currentDifficulty) => {
  if (accuracy >= 80) {
    if (currentDifficulty === "easy") return "medium";
    if (currentDifficulty === "medium") return "hard";
    return "hard";
  }

  if (accuracy < 50) {
    if (currentDifficulty === "hard") return "medium";
    if (currentDifficulty === "medium") return "easy";
    return "easy";
  }

  return currentDifficulty;
};

export default function SpotAndTap() {
  const navigate = useNavigate();
  const { activityId } = useParams();

  const activityName = decodeURIComponent(
    activityId || "Spot & Tap"
  );

  let user = {};

  try {
    user = JSON.parse(
      sessionStorage.getItem("playableUser") || "{}"
    );
  } catch {
    user = {};
  }

  const token = sessionStorage.getItem("playableToken");

  const [difficulty, setDifficulty] = useState("easy");
  const [gameStarted, setGameStarted] = useState(false);

  const [roundIndex, setRoundIndex] = useState(0);
  const [spotScore, setSpotScore] = useState(0);

  const [spotRound, setSpotRound] = useState(null);
  const [selectedObject, setSelectedObject] = useState(null);
  const [feedback, setFeedback] = useState("");

  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [duration, setDuration] = useState(0);

  const startTimeRef = useRef(Date.now());

  const settings = difficultySettings[difficulty];

  const accuracy = Math.round(
    (spotScore / settings.rounds) * 100
  );

  const recommendedDifficulty = getRecommendedDifficulty(
    accuracy,
    difficulty
  );

  useEffect(() => {
    if (!gameStarted || finished) return;

    const timer = setInterval(() => {
      setDuration(
        Math.floor(
          (Date.now() - startTimeRef.current) / 1000
        )
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, finished]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  const goBack = () => {
    navigate("/student/dashboard");
  };

  const startGame = () => {
    const selectedSettings = difficultySettings[difficulty];

    setSpotRound(
      createSpotRound(selectedSettings.objects)
    );

    setRoundIndex(0);
    setSpotScore(0);
    setSelectedObject(null);
    setFeedback("");
    setError("");
    setDuration(0);
    setFinished(false);

    startTimeRef.current = Date.now();

    setGameStarted(true);
  };

  const handleSpotTap = (object) => {
    if (
      selectedObject !== null ||
      saving ||
      !spotRound
    ) {
      return;
    }

    setSelectedObject(object);

    if (object === spotRound.target) {
      setSpotScore((previous) => previous + 1);
      setFeedback("Correct! Great job!");
    } else {
      setFeedback("Not quite! Let's try the next round.");
    }
  };

  const handleNextRound = () => {
    if (selectedObject === null || saving) return;

    const nextRoundIndex = roundIndex + 1;

    if (nextRoundIndex >= settings.rounds) return;

    setSpotRound(
      createSpotRound(settings.objects)
    );

    setRoundIndex(nextRoundIndex);
    setSelectedObject(null);
    setFeedback("");
  };

  const saveActivity = async () => {
    if (saving) return;

    setSaving(true);
    setError("");

    const finalDuration = Math.floor(
      (Date.now() - startTimeRef.current) / 1000
    );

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
            activityName,
            subject: null,
            topic: activityName,
            score: spotScore,
            totalQuestions: settings.rounds,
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

  const completeSpotTap = () => {
    if (selectedObject === null || saving) return;

    saveActivity();
  };

  const playRecommendedDifficulty = () => {
    setDifficulty(recommendedDifficulty);

    setGameStarted(false);
    setFinished(false);

    setSpotScore(0);
    setRoundIndex(0);
    setSpotRound(null);
    setSelectedObject(null);
    setFeedback("");

    setError("");
    setDuration(0);
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <button onClick={goBack} style={styles.back} disabled={saving}>
          <ArrowLeft size={19} />
          Dashboard
        </button>

        <strong style={styles.logo}>PlayAble</strong>
      </header>

      <main style={styles.card}>
        {!finished ? (
          <>
            <span style={styles.tag}>Focus Activity</span>

            <h1 style={styles.heading}>Spot & Tap</h1>

            {!gameStarted && (
              <div>
                <div style={styles.instructionBox}>
                  <Target size={35} color="#D6A900" />

                  <h2>How to Play</h2>

                  <p>
                    A target object will appear on your screen.
                    Find the matching object in the grid and tap it.
                  </p>

                  <p>
                    Each correct answer earns one point.
                    Take your time and enjoy the game!
                  </p>
                </div>

                <h2 style={styles.sectionHeading}>
                  Select Difficulty
                </h2>

                <div style={styles.difficultyContainer}>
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
                      </button>
                    )
                  )}
                </div>

                {error && (
                  <p style={styles.error}>{error}</p>
                )}

                <button
                  onClick={startGame}
                  style={styles.primary}
                >
                  Start Game
                </button>
              </div>
            )}

            {gameStarted && spotRound && (
              <div>
                <div style={styles.gameInfo}>
                  <div>
                    <span style={styles.infoLabel}>
                      Difficulty
                    </span>
                    <strong>{settings.label}</strong>
                  </div>

                  <div>
                    <span style={styles.infoLabel}>Score</span>
                    <strong>{spotScore}</strong>
                  </div>

                  <div>
                    <span style={styles.infoLabel}>Time</span>
                    <strong>{formatTime(duration)}</strong>
                  </div>
                </div>

                <p style={styles.progress}>
                  Round {roundIndex + 1} of {settings.rounds}
                </p>

                <div style={styles.progressBar}>
                  <div
                    style={{
                      ...styles.progressFill,
                      width: `${
                        ((roundIndex + 1) / settings.rounds) * 100
                      }%`,
                    }}
                  />
                </div>

                <div style={styles.targetBox}>
                  <p style={styles.targetLabel}>
                    Find this object
                  </p>

                  <div style={styles.targetEmoji}>
                    {spotRound.target}
                  </div>
                </div>

                <p style={styles.gridInstruction}>
                  Tap the matching object below
                </p>

                <div
                  style={{
                    ...styles.objectGrid,
                    gridTemplateColumns: `repeat(${
                      Math.min(
                        4,
                        Math.ceil(Math.sqrt(settings.objects))
                      )
                    }, minmax(0, 1fr))`,
                  }}
                >
                  {spotRound.objects.map((object, index) => (
                    <button
                      key={`${object}-${index}`}
                      onClick={() => handleSpotTap(object)}
                      disabled={
                        selectedObject !== null || saving
                      }
                      style={{
                        ...styles.objectButton,
                        ...(selectedObject === object
                          ? object === spotRound.target
                            ? styles.correctObject
                            : styles.incorrectObject
                          : {}),
                      }}
                    >
                      {object}
                    </button>
                  ))}
                </div>

                {feedback && (
                  <div
                    style={{
                      ...styles.feedback,
                      color:
                        selectedObject === spotRound.target
                          ? "#16803C"
                          : "#B42318",
                    }}
                  >
                    {feedback}
                  </div>
                )}

                {error && (
                  <p style={styles.error}>{error}</p>
                )}

                {selectedObject !== null && (
                  <button
                    onClick={
                      roundIndex === settings.rounds - 1
                        ? completeSpotTap
                        : handleNextRound
                    }
                    disabled={saving}
                    style={{
                      ...styles.primary,
                      opacity: saving ? 0.6 : 1,
                    }}
                  >
                    {saving
                      ? "Saving Result..."
                      : roundIndex === settings.rounds - 1
                      ? "Complete Game"
                      : "Next Round"}
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <div style={styles.result}>
            <Trophy size={55} color="#D6A900" />

            <h1>Activity Completed!</h1>

            <p>
              Great work, {user.name || "Student"}!
            </p>

            <div style={styles.score}>
              <CheckCircle size={22} />
              Score: {spotScore} / {settings.rounds}
            </div>

            <h2>{accuracy}% Accuracy</h2>

            <div style={styles.resultDetails}>
              <div>
                <Clock size={21} />
                <span>Duration</span>
                <strong>{formatTime(duration)}</strong>
              </div>

              <div>
                <Target size={21} />
                <span>Difficulty</span>
                <strong>{settings.label}</strong>
              </div>
            </div>

            <div style={styles.recommendation}>
              <h3>Next Difficulty Recommendation</h3>

              <p>
                {accuracy >= 80
                  ? "Excellent work! You can try the next difficulty."
                  : accuracy < 50
                  ? "You can practise with a simpler difficulty."
                  : "Good effort! Continue practising at this level."}
              </p>

              <strong>
                Recommended:{" "}
                {difficultySettings[recommendedDifficulty].label}
              </strong>

              <button
                onClick={playRecommendedDifficulty}
                style={styles.secondaryButton}
              >
                Play Again
              </button>
            </div>

            <button onClick={goBack} style={styles.primary} disabled={saving}>
              Back to Dashboard
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f7f8fb",
    color: "#14294B",
    padding: 20,
    boxSizing: "border-box",
  },

  header: {
    maxWidth: 900,
    margin: "0 auto 30px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  logo: {
    fontSize: 22,
    color: "#14294B",
  },

  back: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#fff",
    color: "#14294B",
    border: "1px solid #ddd",
    padding: "10px 14px",
    borderRadius: 9,
    cursor: "pointer",
  },

  card: {
    maxWidth: 700,
    margin: "auto",
    padding: "clamp(20px, 5vw, 45px)",
    background: "#fff",
    borderRadius: 18,
    boxShadow: "0 5px 25px rgba(20,41,75,0.07)",
  },

  tag: {
    display: "inline-block",
    background: "#fff3b0",
    padding: "7px 13px",
    borderRadius: 20,
    fontSize: 13,
    fontWeight: 600,
  },

  heading: {
    marginTop: 20,
  },

  sectionHeading: {
    marginTop: 25,
  },

  instructionBox: {
    background: "#fff9dc",
    padding: 22,
    borderRadius: 14,
    marginTop: 25,
    lineHeight: 1.7,
  },

  difficultyContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: 12,
    marginTop: 15,
  },

  difficultyButton: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    padding: 16,
    background: "#fff",
    border: "1px solid #d9dee8",
    borderRadius: 12,
    cursor: "pointer",
    color: "#14294B",
    textAlign: "left",
  },

  difficultySelected: {
    border: "2px solid #E9BD26",
    background: "#fff9dc",
  },

  gameInfo: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 10,
    background: "#f7f8fb",
    borderRadius: 12,
    padding: 15,
    marginTop: 20,
    textAlign: "center",
  },

  infoLabel: {
    display: "block",
    color: "#777",
    fontSize: 12,
    marginBottom: 6,
  },

  progress: {
    color: "#777",
    marginTop: 22,
  },

  progressBar: {
    height: 8,
    background: "#eee",
    borderRadius: 10,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    background: "#E9BD26",
    transition: "width 0.2s",
  },

  targetBox: {
    background: "#fff9dc",
    borderRadius: 14,
    padding: 20,
    textAlign: "center",
    marginTop: 25,
  },

  targetLabel: {
    fontWeight: 600,
    margin: 0,
  },

  targetEmoji: {
    fontSize: 65,
    marginTop: 10,
  },

  gridInstruction: {
    textAlign: "center",
    fontWeight: 600,
    marginTop: 25,
  },

  objectGrid: {
    display: "grid",
    gap: 12,
    marginTop: 15,
  },

  objectButton: {
    minWidth: 0,
    aspectRatio: "1 / 1",
    background: "#fff",
    border: "1px solid #d9dee8",
    borderRadius: 12,
    fontSize: "clamp(28px, 6vw, 42px)",
    cursor: "pointer",
  },

  correctObject: {
    background: "#e6f7ec",
    border: "2px solid #16803C",
  },

  incorrectObject: {
    background: "#fff0f0",
    border: "2px solid #B42318",
  },

  feedback: {
    textAlign: "center",
    fontWeight: 700,
    marginTop: 20,
    padding: 12,
    background: "#f7f8fb",
    borderRadius: 10,
  },

  primary: {
    width: "100%",
    padding: 14,
    background: "#14294B",
    color: "#fff",
    border: 0,
    borderRadius: 10,
    fontSize: 16,
    cursor: "pointer",
    marginTop: 20,
  },

  secondaryButton: {
    width: "100%",
    padding: 13,
    background: "#fff",
    color: "#14294B",
    border: "1px solid #14294B",
    borderRadius: 10,
    fontSize: 15,
    cursor: "pointer",
    marginTop: 15,
  },

  result: {
    textAlign: "center",
    padding: "25px 0",
  },

  score: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    background: "#fff8d8",
    padding: 15,
    borderRadius: 10,
    margin: "20px 0",
  },

  resultDetails: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 12,
    margin: "20px 0",
  },

  recommendation: {
    background: "#f7f8fb",
    borderRadius: 12,
    padding: 18,
    marginTop: 20,
    lineHeight: 1.6,
  },

  error: {
    color: "#b42318",
    background: "#fff0f0",
    padding: 10,
    borderRadius: 8,
  },
};
