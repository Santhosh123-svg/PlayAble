
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  Compass,
  Lightbulb,
  Sparkles,
  Star,
  Trophy,
  RotateCcw,
  BookOpen,
  Landmark,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const historyQuestions = [
  {
    topic: "Ancient Egypt",
    icon: "🏜️",
    color: "#FFF0D5",
    title: "Travel to Ancient Egypt!",
    fact:
      "Ancient Egyptians built amazing pyramids thousands of years ago. These structures are still famous today.",
    question: "Why were many ancient Egyptian pyramids built?",
    options: [
      "As tombs for pharaohs",
      "As shopping centres",
      "As swimming pools",
    ],
    answer: "As tombs for pharaohs",
    explanation:
      "Many Egyptian pyramids were built as tombs for pharaohs, the rulers of ancient Egypt.",
    funFact:
      "The Great Pyramid of Giza is one of the Seven Wonders of the Ancient World.",
  },
  {
    topic: "Indus Valley",
    icon: "🏛️",
    color: "#E5EFFF",
    title: "Discover an ancient civilization!",
    fact:
      "The Indus Valley Civilization had well-planned cities, houses and drainage systems.",
    question:
      "Which ancient civilization built cities like Harappa and Mohenjo-daro?",
    options: [
      "Roman Civilization",
      "Indus Valley Civilization",
      "Greek Civilization",
    ],
    answer: "Indus Valley Civilization",
    explanation:
      "Harappa and Mohenjo-daro were important cities of the Indus Valley Civilization.",
    funFact:
      "Some streets in Indus Valley cities were arranged in a grid pattern!",
  },
  {
    topic: "Great Leaders",
    icon: "👑",
    color: "#F0E8FF",
    title: "Meet a famous Indian ruler!",
    fact:
      "Emperor Ashoka was a ruler of the Maurya Empire. His messages encouraged peace and kindness.",
    question: "Ashoka was a ruler of which empire?",
    options: [
      "Mughal Empire",
      "Maurya Empire",
      "Gupta Empire",
    ],
    answer: "Maurya Empire",
    explanation:
      "Ashoka ruled the Maurya Empire and is remembered for promoting Dhamma and peace.",
    funFact:
      "The Lion Capital of Ashoka is used as India's national emblem.",
  },
  {
    topic: "Famous Monuments",
    icon: "🕌",
    color: "#FFE8E8",
    title: "Visit a beautiful monument!",
    fact:
      "The Taj Mahal is a famous white marble monument in Agra, India.",
    question: "Who commissioned the Taj Mahal?",
    options: [
      "Akbar",
      "Shah Jahan",
      "Ashoka",
    ],
    answer: "Shah Jahan",
    explanation:
      "Mughal emperor Shah Jahan commissioned the Taj Mahal in memory of Mumtaz Mahal.",
    funFact:
      "The Taj Mahal is recognised as a UNESCO World Heritage Site.",
  },
  {
    topic: "Inventions",
    icon: "📖",
    color: "#E3F7ED",
    title: "Discover an important invention!",
    fact:
      "The printing press helped people produce books and share information more easily.",
    question:
      "Which invention helped make books easier to print in large numbers in Europe?",
    options: [
      "Printing press",
      "Telephone",
      "Television",
    ],
    answer: "Printing press",
    explanation:
      "Johannes Gutenberg developed an influential movable-type printing press in Europe.",
    funFact:
      "Printing helped ideas and knowledge spread to more people.",
  },
  {
    topic: "Early Humans",
    icon: "🪨",
    color: "#F1E9DC",
    title: "Travel back to early human life!",
    fact:
      "Early humans used natural materials to make tools and help with everyday activities.",
    question: "What material did early humans use to make many tools?",
    options: [
      "Plastic",
      "Stone",
      "Glass",
    ],
    answer: "Stone",
    explanation:
      "Stone tools were among the earliest tools made and used by humans.",
    funFact:
      "Archaeologists study ancient objects to understand how people lived long ago.",
  },
];

function History() {
  const navigate = useNavigate();

  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [answered, setAnswered] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [saving, setSaving] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");

  const scoreRef = useRef(0);
  const saveLockRef = useRef(false);
  const startTimeRef = useRef(Date.now());

  const current = historyQuestions[questionIndex];

  const goBack = () => {
    navigate("/student/dashboard");
  };

  const checkAnswer = () => {
    if (!selected || answered) return;

    const correct = selected === current.answer;

    setWasCorrect(correct);
    setAnswered(true);
    setError("");

    if (correct) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
    }
  };

  const resetQuestion = () => {
    setSelected("");
    setAnswered(false);
    setWasCorrect(false);
    setError("");
  };

  const saveActivity = async () => {
    if (saveLockRef.current || saving) return;

    saveLockRef.current = true;
    setSaving(true);
    setError("");

    const durationSeconds = Math.max(
      0,
      Math.floor((Date.now() - startTimeRef.current) / 1000)
    );

    try {
      const token = sessionStorage.getItem("playableToken");

      if (!API) {
        throw new Error("API URL is not configured.");
      }

      if (!token) {
        throw new Error("Please login again to save your progress.");
      }

      const response = await fetch(`${API}/api/activities`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          activityType: "learning",
          activityName: "History",
          subject: "History",
          topic: "Time Travel",
          score: scoreRef.current,
          totalQuestions: historyQuestions.length,
          durationSeconds,
          status: "completed",
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save your learning progress."
        );
      }

      setFinished(true);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
      saveLockRef.current = false;
    }
  };

  const nextQuestion = () => {
    if (!answered) return;

    if (questionIndex < historyQuestions.length - 1) {
      setQuestionIndex((previous) => previous + 1);
      resetQuestion();
    } else {
      saveActivity();
    }
  };

  const skipQuestion = () => {
    if (answered || saving) return;

    if (questionIndex < historyQuestions.length - 1) {
      setQuestionIndex((previous) => previous + 1);
      resetQuestion();
    } else {
      saveActivity();
    }
  };

  const restartActivity = () => {
    scoreRef.current = 0;
    startTimeRef.current = Date.now();

    setScore(0);
    setQuestionIndex(0);
    setSelected("");
    setAnswered(false);
    setWasCorrect(false);
    setFinished(false);
    setError("");
  };

  const progress =
    ((questionIndex + 1) / historyQuestions.length) * 100;

  if (finished) {
    return (
      <div style={styles.page}>
        <header style={styles.header}>
          <button onClick={goBack} style={styles.backButton}>
            <ArrowLeft size={18} />
            Dashboard
          </button>
          <strong style={styles.logo}>PlayAble ✨</strong>
        </header>

        <main style={styles.resultCard}>
          <div style={styles.trophyCircle}>
            <Trophy size={55} color="#E5A900" />
          </div>

          <div style={styles.celebrate}>🎉 🏛️ 🎉</div>

          <h1 style={styles.resultTitle}>
            Time Traveller!
          </h1>

          <p style={styles.resultText}>
            Wonderful journey! You discovered amazing stories from the past.
          </p>

          <div style={styles.resultScore}>
            <Star size={25} color="#E5A900" />
            <strong>
              {score} / {historyQuestions.length} discoveries
            </strong>
          </div>

          <p style={styles.encouragement}>
            The past is full of amazing stories. Keep discovering! 💛
          </p>

          <button
            onClick={restartActivity}
            style={styles.secondaryButton}
          >
            <RotateCcw size={18} />
            Travel Again
          </button>

          <button onClick={goBack} style={styles.primaryButton}>
            Back to Dashboard
          </button>
        </main>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <button onClick={goBack} style={styles.backButton}>
          <ArrowLeft size={18} />
          Dashboard
        </button>

        <strong style={styles.logo}>PlayAble ✨</strong>
      </header>

      <main style={styles.container}>
        <section style={styles.intro}>
          <div style={styles.introIcon}>
            <Clock size={31} />
          </div>

          <div>
            <span style={styles.eyebrow}>GENERAL LEARNING</span>
            <h1 style={styles.mainTitle}>
              History – Time Travel
            </h1>
            <p style={styles.subtitle}>
              Explore amazing stories from the past!
            </p>
          </div>
        </section>

        <section style={styles.progressCard}>
          <div style={styles.progressTop}>
            <span>
              Journey {questionIndex + 1} of {historyQuestions.length}
            </span>
            <span>{Math.round(progress)}% explored</span>
          </div>

          <div style={styles.progressTrack}>
            <div
              style={{
                ...styles.progressFill,
                width: `${progress}%`,
              }}
            />
          </div>

          <div style={styles.timeline}>
            {historyQuestions.map((item, index) => (
              <div
                key={item.topic}
                style={{
                  ...styles.timelineDot,
                  background:
                    index <= questionIndex ? "#F2C94C" : "#E7EAF0",
                }}
                title={item.topic}
              >
                {item.icon}
              </div>
            ))}
          </div>
        </section>

        <section style={styles.storyCard}>
          <div
            style={{
              ...styles.storyImage,
              background: current.color,
            }}
          >
            <span style={styles.storyEmoji}>{current.icon}</span>
            <span style={styles.starOne}>✨</span>
            <span style={styles.starTwo}>⭐</span>
          </div>

          <div style={styles.storyContent}>
            <span style={styles.storyLabel}>
              <Landmark size={15} />
              HISTORY DISCOVERY
            </span>

            <h2 style={styles.storyTitle}>
              {current.title}
            </h2>

            <p style={styles.factText}>
              {current.fact}
            </p>

            <div style={styles.funFact}>
              <Lightbulb size={21} color="#D99B00" />
              <div>
                <strong>Did you know?</strong>
                <p>{current.funFact}</p>
              </div>
            </div>
          </div>
        </section>

        <section style={styles.questionCard}>
          <div style={styles.questionHeader}>
            <Compass size={21} color="#D7A600" />
            <span>Your history challenge</span>
          </div>

          <h2 style={styles.question}>
            {current.question}
          </h2>

          <div style={styles.options}>
            {current.options.map((option, index) => {
              const isSelected = selected === option;
              const isCorrect =
                answered && option === current.answer;

              const isWrong =
                answered && isSelected && !wasCorrect;

              return (
                <button
                  key={option}
                  disabled={answered}
                  onClick={() => {
                    setSelected(option);
                    setError("");
                  }}
                  style={{
                    ...styles.option,
                    ...(isSelected ? styles.selectedOption : {}),
                    ...(isCorrect ? styles.correctOption : {}),
                    ...(isWrong ? styles.wrongOption : {}),
                  }}
                >
                  <span style={styles.optionLetter}>
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span>{option}</span>

                  {isCorrect && (
                    <CheckCircle size={21} color="#16834A" />
                  )}
                </button>
              );
            })}
          </div>

          {answered && (
            <div
              style={{
                ...styles.feedback,
                background: wasCorrect ? "#EAF8EF" : "#FFF3E5",
              }}
            >
              {wasCorrect ? (
                <CheckCircle size={22} color="#16834A" />
              ) : (
                <Lightbulb size={22} color="#C17A13" />
              )}

              <div>
                <strong>
                  {wasCorrect
                    ? "Excellent discovery! 🎉"
                    : "Interesting! Let's learn something new."}
                </strong>
                <p>{current.explanation}</p>
              </div>
            </div>
          )}

          {error && (
            <div style={styles.error}>
              {error}
            </div>
          )}

          {answered ? (
            <button
              onClick={nextQuestion}
              disabled={saving}
              style={styles.primaryButton}
            >
              {saving
                ? "Saving your journey..."
                : questionIndex === historyQuestions.length - 1
                ? "Complete Journey"
                : "Next Discovery"}
            </button>
          ) : (
            <>
              <button
                onClick={checkAnswer}
                disabled={!selected}
                style={{
                  ...styles.primaryButton,
                  opacity: selected ? 1 : 0.5,
                }}
              >
                Check My Answer
              </button>

              <button
                onClick={skipQuestion}
                disabled={saving}
                style={styles.skipButton}
              >
                Skip this question
              </button>
            </>
          )}

          <p style={styles.encouragementSmall}>
            Take your time. Every story teaches us something! 🌈
          </p>
        </section>

        <div style={styles.bottomNote}>
          <BookOpen size={19} />
          <span>Discover the past, understand the world!</span>
          <Sparkles size={19} />
        </div>
      </main>
    </div>
  );
}

export default History;

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #FFFDF4 0%, #F1F6FF 100%)",
    color: "#14294B",
    padding: 20,
    boxSizing: "border-box",
    fontFamily: "Arial, sans-serif",
  },

  header: {
    maxWidth: 1050,
    margin: "0 auto 30px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  logo: {
    fontSize: 23,
    fontWeight: 800,
    color: "#14294B",
  },

  backButton: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 15px",
    border: "1px solid #E0E5EF",
    borderRadius: 12,
    background: "#FFFFFF",
    color: "#14294B",
    fontWeight: 600,
    cursor: "pointer",
  },

  container: {
    maxWidth: 850,
    margin: "0 auto",
  },

  intro: {
    display: "flex",
    alignItems: "center",
    gap: 17,
    marginBottom: 25,
  },

  introIcon: {
    width: 62,
    height: 62,
    borderRadius: 19,
    background: "#FFF0B8",
    color: "#C18A00",
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
  },

  eyebrow: {
    fontSize: 11,
    letterSpacing: 1.5,
    fontWeight: 800,
    color: "#9B790B",
  },

  mainTitle: {
    fontSize: "clamp(22px, 4vw, 30px)",
    margin: "6px 0",
  },

  subtitle: {
    margin: 0,
    color: "#69758A",
    fontSize: 14,
  },

  progressCard: {
    background: "#FFFFFF",
    padding: 20,
    borderRadius: 18,
    boxShadow: "0 5px 20px rgba(20,41,75,0.05)",
    marginBottom: 20,
  },

  progressTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 12,
    color: "#52617A",
  },

  progressTrack: {
    height: 10,
    background: "#EDEFF4",
    borderRadius: 20,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    background: "linear-gradient(90deg, #F2C94C, #F5A623)",
    borderRadius: 20,
    transition: "width 0.3s ease",
  },

  timeline: {
    display: "flex",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 17,
  },

  timelineDot: {
    width: 34,
    height: 34,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    fontSize: 17,
  },

  storyCard: {
    background: "#FFFFFF",
    borderRadius: 20,
    padding: 22,
    display: "grid",
    gridTemplateColumns: "minmax(120px, 180px) 1fr",
    gap: 23,
    boxShadow: "0 5px 20px rgba(20,41,75,0.05)",
    marginBottom: 20,
  },

  storyImage: {
    minHeight: 190,
    borderRadius: 17,
    display: "grid",
    placeItems: "center",
    position: "relative",
    overflow: "hidden",
  },

  storyEmoji: {
    fontSize: 76,
    zIndex: 1,
  },

  starOne: {
    position: "absolute",
    top: 17,
    right: 20,
    fontSize: 25,
  },

  starTwo: {
    position: "absolute",
    bottom: 18,
    left: 20,
    fontSize: 23,
  },

  storyContent: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },

  storyLabel: {
    display: "flex",
    alignItems: "center",
    gap: 7,
    fontSize: 11,
    fontWeight: 800,
    color: "#A17B09",
    letterSpacing: 0.8,
  },

  storyTitle: {
    fontSize: 23,
    margin: "12px 0",
  },

  factText: {
    fontSize: 15,
    lineHeight: 1.7,
    color: "#52617A",
    margin: "0 0 16px",
  },

  funFact: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    background: "#FFF8DD",
    padding: 13,
    borderRadius: 12,
    fontSize: 13,
    lineHeight: 1.5,
  },

  questionCard: {
    background: "#FFFFFF",
    padding: "clamp(20px, 4vw, 30px)",
    borderRadius: 20,
    boxShadow: "0 5px 20px rgba(20,41,75,0.05)",
  },

  questionHeader: {
    display: "flex",
    alignItems: "center",
    gap: 9,
    fontWeight: 800,
    color: "#9B790B",
    fontSize: 14,
  },

  question: {
    fontSize: 21,
    lineHeight: 1.5,
    margin: "18px 0 22px",
  },

  options: {
    display: "grid",
    gap: 12,
  },

  option: {
    display: "flex",
    alignItems: "center",
    gap: 13,
    padding: 15,
    borderRadius: 13,
    border: "2px solid #E6EAF1",
    background: "#FFFFFF",
    color: "#263A59",
    fontSize: 15,
    textAlign: "left",
    cursor: "pointer",
  },

  optionLetter: {
    width: 31,
    height: 31,
    display: "grid",
    placeItems: "center",
    borderRadius: 9,
    background: "#F0F2F8",
    fontWeight: 800,
    flexShrink: 0,
  },

  selectedOption: {
    border: "2px solid #E9BD26",
    background: "#FFFAE9",
  },

  correctOption: {
    border: "2px solid #37A66A",
    background: "#EAF8EF",
  },

  wrongOption: {
    border: "2px solid #E7A04A",
    background: "#FFF3E5",
  },

  feedback: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    padding: 15,
    borderRadius: 12,
    marginTop: 18,
    lineHeight: 1.6,
  },

  error: {
    background: "#FFF1E8",
    color: "#A34416",
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
    fontSize: 14,
  },

  primaryButton: {
    width: "100%",
    padding: 15,
    border: 0,
    borderRadius: 13,
    background: "#14294B",
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    marginTop: 20,
  },

  skipButton: {
    width: "100%",
    padding: 12,
    border: "1px solid #E0E5EF",
    borderRadius: 12,
    background: "#FFFFFF",
    color: "#52617A",
    fontSize: 14,
    cursor: "pointer",
    marginTop: 10,
  },

  secondaryButton: {
    width: "100%",
    padding: 14,
    border: "2px solid #E5BD38",
    borderRadius: 13,
    background: "#FFF9E4",
    color: "#795E0B",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    marginTop: 18,
  },

  encouragementSmall: {
    textAlign: "center",
    color: "#7D8798",
    fontSize: 12,
    marginTop: 16,
  },

  bottomNote: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    color: "#52745E",
    fontSize: 13,
    fontWeight: 600,
    padding: 22,
  },

  resultCard: {
    maxWidth: 570,
    margin: "50px auto",
    padding: "clamp(25px, 5vw, 45px)",
    background: "#FFFFFF",
    borderRadius: 23,
    textAlign: "center",
    boxShadow: "0 8px 30px rgba(20,41,75,0.08)",
  },

  trophyCircle: {
    width: 100,
    height: 100,
    margin: "0 auto",
    borderRadius: "50%",
    background: "#FFF4CC",
    display: "grid",
    placeItems: "center",
  },

  celebrate: {
    fontSize: 25,
    marginTop: 15,
  },

  resultTitle: {
    fontSize: 29,
    margin: "12px 0",
  },

  resultText: {
    color: "#68758A",
    lineHeight: 1.7,
  },

  resultScore: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 18,
    background: "#FFF8DF",
    borderRadius: 13,
    marginTop: 22,
    fontSize: 20,
  },

  encouragement: {
    color: "#68758A",
    lineHeight: 1.7,
    marginTop: 20,
  },
};
