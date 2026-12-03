
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  Users,
  Heart,
  Lightbulb,
  CheckCircle,
  Star,
  Trophy,
  RotateCcw,
  Sparkles,
  HandHeart,
  Landmark,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const civicsQuestions = [
  {
    topic: "Good Citizenship",
    icon: "🤝",
    color: "#DDF3E5",
    title: "Be a helpful citizen!",
    fact:
      "A good citizen respects others, follows fair rules and helps make the community a better place.",
    question: "What is a good way to help someone?",
    options: [
      "Ignore them",
      "Offer help when they need it",
      "Make fun of them",
    ],
    answer: "Offer help when they need it",
    explanation:
      "Helping others with kindness makes our community stronger.",
    funFact:
      "Small acts of kindness can make a big difference in someone's day.",
  },
  {
    topic: "Community Helpers",
    icon: "👩‍🚒",
    color: "#FFE8D8",
    title: "Meet our community helpers!",
    fact:
      "Community helpers work in different jobs to support and protect people.",
    question: "Who helps put out fires?",
    options: ["Firefighter", "Teacher", "Chef"],
    answer: "Firefighter",
    explanation:
      "Firefighters are trained to respond to fires and help people during emergencies.",
    funFact:
      "Community helpers include doctors, teachers, firefighters, farmers and many others.",
  },
  {
    topic: "Public Places",
    icon: "🏞️",
    color: "#E5EEFF",
    title: "Take care of public places!",
    fact:
      "Parks, libraries and roads are shared spaces that many people use.",
    question: "What should you do with waste in a public park?",
    options: [
      "Throw it on the ground",
      "Leave it on a bench",
      "Put it in a dustbin",
    ],
    answer: "Put it in a dustbin",
    explanation:
      "Using a dustbin helps keep public places clean and pleasant for everyone.",
    funFact:
      "Public parks give people places to play, exercise and enjoy nature.",
  },
  {
    topic: "Rules and Safety",
    icon: "🚦",
    color: "#FFF0C7",
    title: "Understand why rules matter!",
    fact:
      "Fair rules help people live and work together safely and respectfully.",
    question: "What does a red traffic light mean?",
    options: ["Go", "Stop", "Run faster"],
    answer: "Stop",
    explanation:
      "A red traffic light tells road users to stop and wait.",
    funFact:
      "Traffic lights help organise vehicles and people at busy road crossings.",
  },
  {
    topic: "Respect and Equality",
    icon: "🌈",
    color: "#F1E7FF",
    title: "Everyone deserves respect!",
    fact:
      "People have different backgrounds, ideas and abilities. Everyone deserves to be treated fairly.",
    question: "How should you treat someone who is different from you?",
    options: [
      "Respect them",
      "Exclude them",
      "Laugh at them",
    ],
    answer: "Respect them",
    explanation:
      "Respect means treating people with kindness and fairness, even when they are different from us.",
    funFact:
      "Different ideas and experiences help communities learn and grow.",
  },
  {
    topic: "Shared Responsibility",
    icon: "🌱",
    color: "#E1F5E8",
    title: "Make your community better!",
    fact:
      "Everyone can contribute to their community through responsible actions.",
    question: "Which action helps your neighbourhood?",
    options: [
      "Damaging public property",
      "Planting and caring for trees",
      "Making public places dirty",
    ],
    answer: "Planting and caring for trees",
    explanation:
      "Caring for trees and shared spaces helps create a healthier neighbourhood.",
    funFact:
      "Community clean-up and tree-planting activities bring people together.",
  },
];

function Civics() {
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

  const current = civicsQuestions[questionIndex];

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
          activityName: "Civics",
          subject: "Civics",
          topic: "Good Citizen Challenge",
          score: scoreRef.current,
          totalQuestions: civicsQuestions.length,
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

    if (questionIndex < civicsQuestions.length - 1) {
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

    if (questionIndex < civicsQuestions.length - 1) {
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
    ((questionIndex + 1) / civicsQuestions.length) * 100;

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

          <div style={styles.celebrate}>🏆 🤝 🎉</div>

          <h1 style={styles.resultTitle}>Good Citizen!</h1>

          <p style={styles.resultText}>
            Wonderful work! You learned how kindness, respect and
            responsibility help our community.
          </p>

          <div style={styles.resultScore}>
            <Star size={25} color="#E5A900" />
            <strong>
              {score} / {civicsQuestions.length} challenges completed
            </strong>
          </div>

          <p style={styles.encouragement}>
            Every kind action helps make the world a better place! 💛
          </p>

          <button
            onClick={restartActivity}
            style={styles.secondaryButton}
          >
            <RotateCcw size={18} />
            Play Again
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
            <ShieldCheck size={31} />
          </div>

          <div>
            <span style={styles.eyebrow}>GENERAL LEARNING</span>
            <h1 style={styles.mainTitle}>
              Civics – Good Citizen Challenge
            </h1>
            <p style={styles.subtitle}>
              Learn about kindness, respect and responsibility!
            </p>
          </div>
        </section>

        <section style={styles.citizenBanner}>
          <div style={styles.bannerIcon}>
            <Users size={35} />
          </div>
          <div>
            <h2>Welcome, Future Good Citizen!</h2>
            <p>
              Explore how we can make our community a better place.
            </p>
          </div>
          <HandHeart
            size={39}
            color="#31845C"
            style={{ marginLeft: "auto" }}
          />
        </section>

        <section style={styles.progressCard}>
          <div style={styles.progressTop}>
            <span>
              Challenge {questionIndex + 1} of {civicsQuestions.length}
            </span>
            <span>{Math.round(progress)}% completed</span>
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
            {civicsQuestions.map((item, index) => (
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
              <Landmark size={15} />
              COMMUNITY DISCOVERY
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
            <Heart size={21} color="#D7A600" />
            <span>Your citizen challenge</span>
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
                    ? "Wonderful choice! 🎉"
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
                ? "Saving your progress..."
                : questionIndex === civicsQuestions.length - 1
                ? "Complete Challenge"
                : "Next Challenge"}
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
              Skip this challenge
            </button>
          )}

          <p style={styles.encouragementSmall}>
            Take your time. Kindness and respect matter! 🌈
          </p>
        </section>

        <div style={styles.bottomNote}>
          <HandHeart size={19} />
          <span>Be kind, be fair and help your community!</span>
          <Sparkles size={19} />
        </div>
      </main>
    </div>
  );
}

export default Civics;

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
    background: "#DDF3E5",
    color: "#31845C",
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

  citizenBanner: {
    display: "flex",
    alignItems: "center",
    gap: 15,
    padding: 19,
    borderRadius: 17,
    background: "#E7F5EB",
    marginBottom: 20,
    border: "1px solid #D1EBD9",
  },

  bannerIcon: {
    width: 55,
    height: 55,
    borderRadius: 15,
    background: "#FFFFFF",
    display: "grid",
    placeItems: "center",
    color: "#31845C",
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
