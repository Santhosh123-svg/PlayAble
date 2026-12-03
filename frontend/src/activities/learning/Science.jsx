
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle,
  Star,
  Sparkles,
  Lightbulb,
  Trophy,
  RotateCcw,
  Leaf,
  Globe,
  Heart,
  Droplets,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const scienceQuestions = [
  {
    topic: "Solar System",
    icon: "🪐",
    color: "#EDE7FF",
    title: "Let's explore space!",
    fact: "Our solar system has eight planets. They travel around the Sun.",
    question: "Which planet is known as the Red Planet?",
    options: ["Earth", "Mars", "Jupiter"],
    answer: "Mars",
    explanation:
      "Mars is called the Red Planet because its surface contains reddish dust.",
    funFact: "Mars has the tallest volcano in our solar system!",
  },
  {
    topic: "Plant World",
    icon: "🌱",
    color: "#E1F7E8",
    title: "Discover the plant world!",
    fact: "Plants use sunlight, water and air to make their own food.",
    question: "Which part of a plant usually absorbs water from the soil?",
    options: ["Flower", "Roots", "Leaves"],
    answer: "Roots",
    explanation:
      "Roots absorb water and minerals from the soil and help the plant stay in place.",
    funFact: "Some trees can live for thousands of years!",
  },
  {
    topic: "Human Body",
    icon: "❤️",
    color: "#FFE5E8",
    title: "Discover your body!",
    fact: "Your body has many organs. Each organ has an important job.",
    question: "Which organ pumps blood around your body?",
    options: ["Brain", "Heart", "Stomach"],
    answer: "Heart",
    explanation:
      "The heart pumps blood throughout your body, carrying oxygen and nutrients.",
    funFact: "Your heart works continuously, even when you sleep!",
  },
  {
    topic: "Water Cycle",
    icon: "💧",
    color: "#DFF3FF",
    title: "Let's explore water!",
    fact: "Water moves around Earth through evaporation, condensation and precipitation.",
    question: "What happens when the Sun heats water and it turns into vapour?",
    options: ["Freezing", "Evaporation", "Melting"],
    answer: "Evaporation",
    explanation:
      "Evaporation happens when liquid water changes into water vapour because of heat.",
    funFact: "The water you drink today may have been part of a cloud long ago!",
  },
  {
    topic: "Animals & Nature",
    icon: "🦋",
    color: "#FFF0D9",
    title: "Meet amazing nature!",
    fact: "Animals and plants are living things. They need resources to survive.",
    question: "Which animal is known for changing its colour?",
    options: ["Chameleon", "Elephant", "Rabbit"],
    answer: "Chameleon",
    explanation:
      "Chameleons are famous for their ability to change skin colour.",
    funFact: "A chameleon's eyes can move in different directions!",
  },
  {
    topic: "Our Environment",
    icon: "🌍",
    color: "#E0F4E9",
    title: "Take care of our Earth!",
    fact: "Our environment includes air, water, land, plants, animals and people.",
    question: "Which action helps reduce plastic waste?",
    options: [
      "Use reusable bags",
      "Throw plastic everywhere",
      "Use more plastic bags",
    ],
    answer: "Use reusable bags",
    explanation:
      "Reusable bags can be used many times, helping reduce plastic waste.",
    funFact: "Trees help clean the air by absorbing carbon dioxide!",
  },
];

function Science() {
  const navigate = useNavigate();

  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [saving, setSaving] = useState(false);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");

  const scoreRef = useRef(0);
  const saveLockRef = useRef(false);
  const startTimeRef = useRef(Date.now());

  const current = scienceQuestions[questionIndex];

  const goBack = () => {
    navigate("/student/dashboard");
  };

  const checkAnswer = () => {
    if (!selected || answered) return;

    if (selected === current.answer) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setAnswered(true);
    } else {
      setError("Not quite! That's okay. Try another answer. 💛");
    }
  };

  const nextQuestion = () => {
    if (!answered) return;

    setSelected("");
    setAnswered(false);
    setError("");

    setQuestionIndex((previous) => previous + 1);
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
          activityName: "Science",
          subject: "Science",
          topic: "Explore & Discover",
          score: scoreRef.current,
          totalQuestions: scienceQuestions.length,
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

  const handleContinue = () => {
    if (questionIndex < scienceQuestions.length - 1) {
      nextQuestion();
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
    setFinished(false);
    setError("");
  };

  const progress =
    ((questionIndex + 1) / scienceQuestions.length) * 100;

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

          <div style={styles.celebrate}>🎉 🌟 🎉</div>

          <h1 style={styles.resultTitle}>
            Science Explorer!
          </h1>

          <p style={styles.resultText}>
            Amazing work! You explored the wonderful world of science.
          </p>

          <div style={styles.resultScore}>
            <Star size={25} color="#E5A900" />
            <strong>
              {score} / {scienceQuestions.length} discoveries
            </strong>
          </div>

          <p style={styles.encouragement}>
            Every new thing you learn is a wonderful discovery! 💛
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
        <div style={styles.intro}>
          <div style={styles.introIcon}>
            <Sparkles size={30} />
          </div>

          <div>
            <span style={styles.eyebrow}>GENERAL LEARNING</span>
            <h1 style={styles.mainTitle}>
              Science – Explore & Discover
            </h1>
            <p style={styles.subtitle}>
              Learn something amazing about our world!
            </p>
          </div>
        </div>

        <div style={styles.progressCard}>
          <div style={styles.progressTop}>
            <span>Discovery {questionIndex + 1} of {scienceQuestions.length}</span>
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
            {scienceQuestions.map((item, index) => (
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
        </div>

        <section style={styles.lessonCard}>
          <div
            style={{
              ...styles.lessonIllustration,
              background: current.color,
            }}
          >
            <span style={styles.bigEmoji}>{current.icon}</span>
            <span style={styles.sparkleOne}>✨</span>
            <span style={styles.sparkleTwo}>⭐</span>
          </div>

          <div style={styles.lessonContent}>
            <span style={styles.lessonLabel}>
              <BookOpen size={15} />
              DISCOVER SOMETHING NEW
            </span>

            <h2 style={styles.lessonTitle}>
              {current.title}
            </h2>

            <p style={styles.factText}>
              {current.fact}
            </p>

            <div style={styles.funFact}>
              <Lightbulb size={20} color="#D99B00" />
              <div>
                <strong>Did you know?</strong>
                <p>{current.funFact}</p>
              </div>
            </div>
          </div>
        </section>

        <section style={styles.questionCard}>
          <div style={styles.questionHeader}>
            <Sparkles size={21} color="#D7A600" />
            <span>Let's discover the answer!</span>
          </div>

          <h2 style={styles.question}>
            {current.question}
          </h2>

          <div style={styles.options}>
            {current.options.map((option, index) => {
              const isSelected = selected === option;
              const isCorrect = answered && option === current.answer;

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
            <div style={styles.correctFeedback}>
              <CheckCircle size={22} color="#16834A" />
              <div>
                <strong>Wonderful! That's correct! 🎉</strong>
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
              onClick={handleContinue}
              disabled={saving}
              style={styles.primaryButton}
            >
              {saving
                ? "Saving your progress..."
                : questionIndex === scienceQuestions.length - 1
                ? "Finish Discovery"
                : "Next Discovery"}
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

          <p style={styles.encouragementSmall}>
            Take your time. Learning is an adventure! 🌈
          </p>
        </section>

        <div style={styles.bottomNote}>
          <Leaf size={19} color="#278B57" />
          <span>Keep exploring. Every discovery matters!</span>
          <Globe size={19} color="#278B57" />
        </div>
      </main>
    </div>
  );
}

export default Science;

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #FFFDF4 0%, #F1F6FF 100%)",
    color: "#14294B",
    padding: "20px",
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
    color: "#14294B",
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

  lessonCard: {
    background: "#FFFFFF",
    borderRadius: 20,
    padding: 22,
    display: "grid",
    gridTemplateColumns: "minmax(120px, 180px) 1fr",
    gap: 23,
    boxShadow: "0 5px 20px rgba(20,41,75,0.05)",
    marginBottom: 20,
  },

  lessonIllustration: {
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

  lessonContent: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
  },

  lessonLabel: {
    display: "flex",
    alignItems: "center",
    gap: 7,
    fontSize: 11,
    fontWeight: 800,
    color: "#A17B09",
    letterSpacing: 0.8,
  },

  lessonTitle: {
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
    transition: "all 0.2s ease",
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

  correctFeedback: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    background: "#EAF8EF",
    padding: 15,
    borderRadius: 12,
    marginTop: 18,
    color: "#17663C",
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

