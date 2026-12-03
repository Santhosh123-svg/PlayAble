
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShoppingBag,
  ShoppingCart,
  Coins,
  Wallet,
  Lightbulb,
  CheckCircle,
  Star,
  Trophy,
  RotateCcw,
  Sparkles,
  Store,
  Gift,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL;

const shopQuestions = [
  {
    topic: "Understanding Money",
    icon: "💰",
    color: "#FFF0C7",
    title: "Welcome to the Smart Shop!",
    fact:
      "Money is used to buy goods and services. We use coins, notes and digital payments.",
    question: "Which of these is used to pay for things?",
    options: ["A leaf", "Money", "A stone"],
    answer: "Money",
    explanation:
      "Money helps people pay for the things they buy.",
    funFact:
      "Different countries use different currencies. India uses the Indian Rupee (₹).",
  },
  {
    topic: "Shopping",
    icon: "🛍️",
    color: "#FCE4EC",
    title: "Let's go shopping!",
    fact:
      "A shop is a place where people can buy different products.",
    question: "Where would you usually buy vegetables?",
    options: ["Vegetable shop", "Bookshop", "Toy shop"],
    answer: "Vegetable shop",
    explanation:
      "A vegetable shop or market sells vegetables like carrots, tomatoes and potatoes.",
    funFact:
      "Farmers grow vegetables and bring them to markets for people to buy.",
  },
  {
    topic: "Price and Value",
    icon: "🏷️",
    color: "#DDF3E5",
    title: "Check the price tags!",
    fact:
      "A price tag tells us how much an item costs.",
    question:
      "A pencil costs ₹5. How much do 2 pencils cost?",
    options: ["₹5", "₹10", "₹15"],
    answer: "₹10",
    explanation:
      "₹5 + ₹5 = ₹10. Two pencils cost ten rupees.",
    funFact:
      "A price tag helps shoppers know the cost before buying an item.",
  },
  {
    topic: "Saving Money",
    icon: "🐷",
    color: "#FCE4D6",
    title: "Save for something special!",
    fact:
      "Saving means keeping some money for something we may need or want in the future.",
    question:
      "Where can you keep money safely to save it?",
    options: ["Piggy bank", "On the road", "In a puddle"],
    answer: "Piggy bank",
    explanation:
      "A piggy bank is a simple way to collect and save money.",
    funFact:
      "Saving a little regularly can help us reach a bigger goal later.",
  },
  {
    topic: "Needs and Wants",
    icon: "🍎",
    color: "#E5EEFF",
    title: "Needs or wants?",
    fact:
      "Needs are things we require for everyday life. Wants are extra things we would like to have.",
    question: "Which one is a basic need?",
    options: ["Video game", "Water", "Toy car"],
    answer: "Water",
    explanation:
      "Water is essential for life, so it is a basic need.",
    funFact:
      "Food, water, shelter and clothing are examples of basic human needs.",
  },
  {
    topic: "Smart Budget",
    icon: "🧮",
    color: "#EDE3FF",
    title: "Become a smart shopper!",
    fact:
      "A budget is a plan for how to use money. It helps us make thoughtful spending choices.",
    question:
      "You have ₹20. A notebook costs ₹12. How much money will remain?",
    options: ["₹5", "₹8", "₹12"],
    answer: "₹8",
    explanation:
      "₹20 − ₹12 = ₹8. You will have eight rupees left.",
    funFact:
      "A simple shopping list and budget can help people plan their spending.",
  },
];

function Economics() {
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

  const current = shopQuestions[questionIndex];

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
          activityName: "Economics",
          subject: "Economics",
          topic: "Smart Shop",
          score: scoreRef.current,
          totalQuestions: shopQuestions.length,
          durationSeconds,
          status: "completed",
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save your shopping progress."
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

    if (questionIndex < shopQuestions.length - 1) {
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

    if (questionIndex < shopQuestions.length - 1) {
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
    ((questionIndex + 1) / shopQuestions.length) * 100;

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

          <div style={styles.celebrate}>🛒 💰 🎉</div>

          <h1 style={styles.resultTitle}>Smart Shopper!</h1>

          <p style={styles.resultText}>
            Great shopping journey! You learned about money, saving
            and making thoughtful choices.
          </p>

          <div style={styles.resultScore}>
            <Star size={25} color="#E5A900" />
            <strong>
              {score} / {shopQuestions.length} shop discoveries
            </strong>
          </div>

          <p style={styles.encouragement}>
            Every smart choice is a new thing learned! 💛
          </p>

          <button
            onClick={restartActivity}
            style={styles.secondaryButton}
          >
            <RotateCcw size={18} />
            Shop Again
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
            <ShoppingBag size={31} />
          </div>

          <div>
            <span style={styles.eyebrow}>GENERAL LEARNING</span>
            <h1 style={styles.mainTitle}>
              Economics – Smart Shop
            </h1>
            <p style={styles.subtitle}>
              Learn about money, shopping and saving!
            </p>
          </div>
        </section>

        <section style={styles.shopBanner}>
          <div style={styles.shopBannerIcon}>
            <Store size={35} />
          </div>
          <div>
            <h2>Welcome to PlayAble Mini Mart!</h2>
            <p>
              Explore the shop and discover how money works.
            </p>
          </div>
          <ShoppingCart
            size={40}
            color="#B17A14"
            style={{ marginLeft: "auto" }}
          />
        </section>

        <section style={styles.progressCard}>
          <div style={styles.progressTop}>
            <span>
              Shop stop {questionIndex + 1} of {shopQuestions.length}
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
            {shopQuestions.map((item, index) => (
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
              <ShoppingBag size={15} />
              SMART SHOPPING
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
            <Coins size={21} color="#D7A600" />
            <span>Your shopping challenge</span>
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
                    ? "Excellent shopping choice! 🎉"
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
                ? "Saving your shopping journey..."
                : questionIndex === shopQuestions.length - 1
                ? "Complete Shopping"
                : "Next Shop Stop"}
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
            Take your time. Smart shopping starts with learning! 🌈
          </p>
        </section>

        <div style={styles.bottomNote}>
          <Wallet size={19} />
          <span>Learn, save and make thoughtful choices!</span>
          <Gift size={19} />
          <Sparkles size={19} />
        </div>
      </main>
    </div>
  );
}

export default Economics;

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
    background: "#FFF0C7",
    color: "#B17A14",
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

  shopBanner: {
    display: "flex",
    alignItems: "center",
    gap: 15,
    padding: 19,
    borderRadius: 17,
    background: "#FFF3D8",
    marginBottom: 20,
    border: "1px solid #F6E1AE",
  },

  shopBannerIcon: {
    width: 55,
    height: 55,
    borderRadius: 15,
    background: "#FFFFFF",
    display: "grid",
    placeItems: "center",
    color: "#B17A14",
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
