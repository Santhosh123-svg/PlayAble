
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Brain,
  Lightbulb,
  CheckCircle,
  Star,
  Trophy,
  RotateCcw,
  Sparkles,
  Telescope,
  PawPrint,
  Leaf,
  Rocket,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const wonderQuestions = [
  {
    topic: "Animals",
    icon: "🐘",
    color: "#E5EEFF",
    title: "Discover the animal kingdom!",
    fact:
      "Animals live in different habitats around the world. Each animal has special features that help it survive.",
    question: "Which is the largest land animal?",
    options: ["Elephant", "Lion", "Giraffe"],
    answer: "Elephant",
    explanation:
      "The African elephant is the largest living land animal.",
    funFact:
      "Elephants use their trunks to smell, drink water and pick up objects.",
  },
  {
    topic: "Space",
    icon: "🪐",
    color: "#EDE3FF",
    title: "Travel into outer space!",
    fact:
      "Our solar system has the Sun at its centre and eight planets that travel around it.",
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter"],
    answer: "Mars",
    explanation:
      "Mars is called the Red Planet because iron-rich dust gives its surface a reddish colour.",
    funFact:
      "Jupiter is the largest planet in our solar system.",
  },
  {
    topic: "Nature",
    icon: "🌳",
    color: "#DDF3E5",
    title: "Explore the wonders of nature!",
    fact:
      "Plants are living things. Many plants make their own food using sunlight, water and carbon dioxide.",
    question: "Which part of a plant usually absorbs water from the soil?",
    options: ["Flower", "Roots", "Fruit"],
    answer: "Roots",
    explanation:
      "Roots absorb water and minerals from the soil and help hold the plant in place.",
    funFact:
      "Some trees can live for thousands of years.",
  },
  {
    topic: "Inventions",
    icon: "💡",
    color: "#FFF0C7",
    title: "Meet amazing inventions!",
    fact:
      "Inventions are new ideas or devices that help people solve problems and do things in new ways.",
    question: "Who is commonly credited with inventing the telephone?",
    options: ["Alexander Graham Bell", "Isaac Newton", "Charles Darwin"],
    answer: "Alexander Graham Bell",
    explanation:
      "Alexander Graham Bell is commonly credited with inventing the telephone.",
    funFact:
      "The first telephone conversations were very different from the video calls we use today.",
  },
  {
    topic: "Human Body",
    icon: "❤️",
    color: "#FCE4EC",
    title: "Discover your amazing body!",
    fact:
      "The human body has many organs that work together to keep us alive and active.",
    question: "Which organ pumps blood around the body?",
    options: ["Lungs", "Heart", "Stomach"],
    answer: "Heart",
    explanation:
      "The heart pumps blood around the body through blood vessels.",
    funFact:
      "Your heart works continuously, even when you are sleeping.",
  },
  {
    topic: "Science Wonders",
    icon: "🌈",
    color: "#F1E7FF",
    title: "Explore colourful science!",
    fact:
      "A rainbow can appear when sunlight interacts with water droplets in the air.",
    question: "How many main colours are traditionally named in a rainbow?",
    options: ["Five", "Seven", "Nine"],
    answer: "Seven",
    explanation:
      "The seven traditionally named rainbow colours are red, orange, yellow, green, blue, indigo and violet.",
    funFact:
      "A rainbow is actually a full circle, but from the ground we usually see only part of it.",
  },
];

function GeneralKnowledge() {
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

  const current = wonderQuestions[questionIndex];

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
          activityName: "General Knowledge",
          subject: "General Knowledge",
          topic: "Wonder Quiz",
          score: scoreRef.current,
          totalQuestions: wonderQuestions.length,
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
    if (!answered || !wasCorrect) return;

    if (questionIndex < wonderQuestions.length - 1) {
      setQuestionIndex((previous) => previous + 1);
      resetQuestion();
    } else {
      saveActivity();
    }
  };

  const tryAgain = () => {
    resetQuestion();
  };

  const skipQuestion = () => {
    if (saving) return;

    if (questionIndex < wonderQuestions.length - 1) {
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
    ((questionIndex + 1) / wonderQuestions.length) * 100;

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

          <div style={styles.celebrate}>🌟 🧠 🎉</div>

          <h1 style={styles.resultTitle}>Wonder Explorer!</h1>

          <p style={styles.resultText}>
            Fantastic discoveries! You explored interesting facts
            about animals, space, nature and science.
          </p>

          <div style={styles.resultScore}>
            <Star size={25} color="#E5A900" />
            <strong>
              {score} / {wonderQuestions.length} wonders discovered
            </strong>
          </div>

          <p style={styles.encouragement}>
            Keep asking questions. Every day is a chance to discover
            something new! 💛
          </p>

          <button
            onClick={restartActivity}
            style={styles.secondaryButton}
          >
            <RotateCcw size={18} />
            Explore Again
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
            <Brain size={31} />
          </div>

          <div>
            <span style={styles.eyebrow}>GENERAL LEARNING</span>
            <h1 style={styles.mainTitle}>
              General Knowledge – Wonder Quiz
            </h1>
            <p style={styles.subtitle}>
              Discover amazing facts about our wonderful world!
            </p>
          </div>
        </section>

        <section style={styles.wonderBanner}>
          <div style={styles.bannerIcon}>
            <Telescope size={35} />
          </div>

          <div>
            <h2>Welcome to the Wonder Zone!</h2>
            <p>
              Explore interesting facts and enjoy discovering new things.
            </p>
          </div>

          <Sparkles
            size={39}
            color="#B17A14"
            style={{ marginLeft: "auto" }}
          />
        </section>

        <section style={styles.progressCard}>
          <div style={styles.progressTop}>
            <span>
              Wonder {questionIndex + 1} of {wonderQuestions.length}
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

          <div style={styles.topicRow}>
            {wonderQuestions.map((item, index) => (
              <div
                key={item.topic}
                title={item.topic}
                style={{
                  ...styles.topicDot,
                  background:
                    index <= questionIndex ? "#F2C94C" : "#E7EAF0",
                }}
              >
                {item.icon}
              </div>
            ))}
          </div>
        </section>

        <section style={styles.exploreCard}>
          <div
            style={{
              ...styles.illustration,
              background: current.color,
            }}
          >
            <span style={styles.bigEmoji}>{current.icon}</span>
            <span style={styles.sparkleOne}>✨</span>
            <span style={styles.sparkleTwo}>⭐</span>
          </div>

          <div style={styles.exploreContent}>
            <span style={styles.exploreLabel}>
              <Lightbulb size={15} />
              WONDER DISCOVERY
            </span>

            <h2 style={styles.exploreTitle}>{current.title}</h2>

            <p style={styles.factText}>{current.fact}</p>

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
            <Star size={21} color="#D7A600" />
            <span>Your wonder challenge</span>
          </div>

          <h2 style={styles.question}>{current.question}</h2>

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
                    ? "Amazing discovery! 🎉"
                    : "Good try! Let's learn together."}
                </strong>
                <p>{current.explanation}</p>
              </div>
            </div>
          )}

          {error && <div style={styles.error}>{error}</div>}

          {answered && wasCorrect ? (
            <button
              onClick={nextQuestion}
              disabled={saving}
              style={styles.primaryButton}
            >
              {saving
                ? "Saving your discoveries..."
                : questionIndex === wonderQuestions.length - 1
                ? "Complete Wonder Quiz"
                : "Next Wonder"}
            </button>
          ) : answered ? (
            <button onClick={tryAgain} style={styles.primaryButton}>
              Try Again
            </button>
          ) : (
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
          )}

          {!answered && (
            <button
              onClick={skipQuestion}
              disabled={saving}
              style={styles.skipButton}
            >
              Skip this question
            </button>
          )}

          <p style={styles.encouragementSmall}>
            Take your time. Curiosity makes learning exciting! 🌈
          </p>
        </section>

        <div style={styles.bottomNote}>
          <PawPrint size={19} />
          <span>Stay curious and keep exploring!</span>
          <Leaf size={19} />
          <Rocket size={19} />
        </div>
      </main>
    </div>
  );
}

export default GeneralKnowledge;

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
    marginBottom: 22,
  },

  introIcon: {
    width: 62,
    height: 62,
    borderRadius: 19,
    background: "#EDE3FF",
    color: "#7851B5",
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

  wonderBanner: {
    display: "flex",
    alignItems: "center",
    gap: 15,
    padding: 19,
    borderRadius: 17,
    background: "#F3EDFF",
    marginBottom: 20,
    border: "1px solid #E4D8FF",
  },

  bannerIcon: {
    width: 55,
    height: 55,
    borderRadius: 15,
    background: "#FFFFFF",
    display: "grid",
    placeItems: "center",
    color: "#7851B5",
    flexShrink: 0,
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

  topicRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 17,
  },

  topicDot: {
    width: 34,
    height: 34,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    fontSize: 17,
  },

  exploreCard: {
    background: "#FFFFFF",
    borderRadius: 20,
    padding: 22,
    display: "grid",
    gridTemplateColumns: "minmax(120px, 180px) 1fr",
    gap: 23,
    boxShadow: "0 5px 20px rgba(20,41,75,0.05)",
    marginBottom: 20,
  },

  illustration: {
    minHeight: 190,
    borderRadius: 17,
    display: "grid",
    placeItems: "center",
    position: "relative",
    overflow: "hidden",
  },

  bigEmoji: {
    fontSize: 76,
    zIndex: 1,
  },

  sparkleOne: {
    position: "absolute",
    top: 17,
    right: 20,
    fontSize: 25,
  },

  sparkleTwo: {
    position: "absolute",
    bottom: 18,
    left: 20,
    fontSize: 23,
  },

  exploreContent: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },

  exploreLabel: {
    display: "flex",
    alignItems: "center",
    gap: 7,
    fontSize: 11,
    fontWeight: 800,
    color: "#A17B09",
    letterSpacing: 0.8,
  },

  exploreTitle: {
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
