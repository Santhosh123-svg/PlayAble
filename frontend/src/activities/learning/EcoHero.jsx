
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Leaf,
  Recycle,
  Droplets,
  TreePine,
  Lightbulb,
  CheckCircle,
  Trophy,
  RotateCcw,
  Sparkles,
  PawPrint,
  Earth,
} from "lucide-react";

const questions = [
  {
    title: "Recycling Hero",
    topic: "Recycling",
    icon: Recycle,
    color: "#DDF5E5",
    visual: "♻️",
    question: "Which bin should we use for paper that can be recycled?",
    options: ["Recycling bin", "Food plate", "Water bucket", "Toy box"],
    answer: "Recycling bin",
    fact: "Recycling helps reduce waste and save resources.",
    explanation: "Clean paper can be placed in the appropriate recycling bin.",
  },
  {
    title: "Plant Protector",
    topic: "Plants",
    icon: TreePine,
    color: "#E5F5DC",
    visual: "🌱",
    question: "What do plants need to grow?",
    options: ["Plastic", "Sunlight and water", "Smoke", "Chocolates"],
    answer: "Sunlight and water",
    fact: "Plants also need air and nutrients to grow.",
    explanation: "Sunlight and water help plants make food and grow.",
  },
  {
    title: "Water Saver",
    topic: "Water Conservation",
    icon: Droplets,
    color: "#DDF0FF",
    visual: "💧",
    question: "Which action helps save water?",
    options: [
      "Leave the tap running",
      "Play with running water",
      "Turn off the tap while brushing",
      "Waste drinking water",
    ],
    answer: "Turn off the tap while brushing",
    fact: "Small actions can save lots of water.",
    explanation: "Turning off the tap while brushing avoids wasting water.",
  },
  {
    title: "Animal Friend",
    topic: "Animals and Habitats",
    icon: PawPrint,
    color: "#FFE8D9",
    visual: "🐘",
    question: "Where does a fish naturally live?",
    options: ["Desert", "Water", "Tree", "Mountain top"],
    answer: "Water",
    fact: "A habitat is the natural home of an animal.",
    explanation: "Fish live in water, such as rivers, lakes and oceans.",
  },
  {
    title: "Pollution Detective",
    topic: "Pollution",
    icon: Earth,
    color: "#E9E2FF",
    visual: "🌍",
    question: "Which action helps keep the air clean?",
    options: [
      "Burning plastic",
      "Throwing waste on roads",
      "Planting trees",
      "Making more smoke",
    ],
    answer: "Planting trees",
    fact: "Trees absorb carbon dioxide and help improve air quality.",
    explanation: "Planting and protecting trees helps our environment.",
  },
  {
    title: "The 3R Challenge",
    topic: "Reduce, Reuse, Recycle",
    icon: Leaf,
    color: "#FFF1C9",
    visual: "🌿",
    question: "What does REUSE mean?",
    options: [
      "Throw something away",
      "Use something again",
      "Waste more things",
      "Break everything",
    ],
    answer: "Use something again",
    fact: "The 3Rs are Reduce, Reuse and Recycle.",
    explanation: "Reuse means using an item again instead of throwing it away.",
  },
];

export default function EcoHero() {
  const navigate = useNavigate();

  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState("");
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const scoreRef = useRef(0);
  const startedAt = useRef(Date.now());
  const saveLock = useRef(false);

  const question = questions[current];
  const Icon = question.icon;

  const handleAnswer = (option) => {
    if (answered) return;

    setSelected(option);
    setAnswered(true);

    if (option === question.answer) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
    }
  };

  const saveResult = async () => {
    if (saveLock.current) return;

    saveLock.current = true;
    setSaving(true);
    setSaveError("");

    try {
      const token = sessionStorage.getItem("playableToken");

      if (!token) {
        throw new Error("Please login again to save your activity.");
      }

      const durationSeconds = Math.max(
        0,
        Math.floor((Date.now() - startedAt.current) / 1000)
      );

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/activities`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            activityType: "learning",
            activityName: "Environment",
            subject: "Environment",
            topic: "Eco Hero",
            score: scoreRef.current,
            totalQuestions: questions.length,
            durationSeconds,
            status: "completed",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save activity.");
      }

      setSaving(false);
    } catch (error) {
      saveLock.current = false;
      setSaveError(error.message || "Something went wrong.");
      setSaving(false);
    }
  };

  const nextQuestion = () => {
    if (current < questions.length - 1) {
      setCurrent((prev) => prev + 1);
      setSelected("");
      setAnswered(false);
    } else {
      setFinished(true);
      saveResult();
    }
  };

  const restartActivity = () => {
    scoreRef.current = 0;
    startedAt.current = Date.now();
    saveLock.current = false;

    setCurrent(0);
    setSelected("");
    setAnswered(false);
    setScore(0);
    setFinished(false);
    setSaving(false);
    setSaveError("");
  };

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#FFFDF5",
      padding: "28px 16px",
      fontFamily: "Arial, sans-serif",
      color: "#172554",
    },
    container: {
      maxWidth: "760px",
      margin: "0 auto",
    },
    backButton: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      border: "none",
      background: "transparent",
      color: "#172554",
      cursor: "pointer",
      fontSize: "15px",
      marginBottom: "24px",
    },
    card: {
      background: "#FFFFFF",
      borderRadius: "22px",
      padding: "28px 22px",
      boxShadow: "0 5px 22px rgba(23,37,84,0.08)",
      border: "1px solid #F0EAD6",
    },
    title: {
      fontSize: "28px",
      fontWeight: "800",
      margin: "0 0 8px",
      textAlign: "center",
    },
    subtitle: {
      textAlign: "center",
      color: "#64748B",
      marginBottom: "24px",
    },
    progressTrack: {
      height: "9px",
      background: "#E9EDF5",
      borderRadius: "20px",
      overflow: "hidden",
      marginBottom: "24px",
    },
    progressFill: {
      height: "100%",
      background: "#F5C542",
      borderRadius: "20px",
      transition: "width 0.3s ease",
    },
    questionBox: {
      background: question.color,
      borderRadius: "18px",
      padding: "22px 16px",
      textAlign: "center",
      marginBottom: "22px",
    },
    visual: {
      fontSize: "55px",
      margin: "16px 0",
    },
    questionText: {
      fontSize: "19px",
      fontWeight: "700",
      lineHeight: "1.5",
      margin: "12px 0 0",
    },
    optionGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gap: "12px",
    },
    option: {
      padding: "16px 10px",
      borderRadius: "13px",
      border: "2px solid #E2E8F0",
      background: "#FFFFFF",
      color: "#172554",
      fontSize: "16px",
      fontWeight: "700",
      cursor: "pointer",
    },
    primaryButton: {
      width: "100%",
      padding: "15px",
      borderRadius: "13px",
      border: "none",
      background: "#172554",
      color: "#FFFFFF",
      fontSize: "16px",
      fontWeight: "700",
      cursor: "pointer",
      marginTop: "20px",
    },
    secondaryButton: {
      padding: "12px 18px",
      borderRadius: "12px",
      border: "1px solid #CBD5E1",
      background: "#FFFFFF",
      color: "#172554",
      fontWeight: "600",
      cursor: "pointer",
    },
  };

  if (finished) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={{ ...styles.card, textAlign: "center" }}>
            <Trophy size={58} color="#E5A900" />

            <h1 style={styles.title}>Eco Hero!</h1>

            <p style={styles.subtitle}>
              You completed your environment adventure!
            </p>

            <h2 style={{ fontSize: "34px", margin: "20px 0 5px" }}>
              {score} / {questions.length}
            </h2>

            <p style={{ color: "#64748B" }}>Correct answers</p>

            <div
              style={{
                background: "#E5F5DC",
                padding: "16px",
                borderRadius: "14px",
                marginTop: "20px",
              }}
            >
              <Sparkles size={22} />
              <p style={{ marginBottom: 0 }}>
                Every small action can help protect our planet!
              </p>
            </div>

            {saving && <p>Saving your activity...</p>}

            {saveError && (
              <div style={{ marginTop: "18px", color: "#B91C1C" }}>
                <p>{saveError}</p>
                <button style={styles.secondaryButton} onClick={saveResult}>
                  Try Saving Again
                </button>
              </div>
            )}

            {!saving && !saveError && (
              <p style={{ color: "#15803D" }}>
                <CheckCircle size={17} style={{ verticalAlign: "middle" }} />{" "}
                Activity saved successfully!
              </p>
            )}

            <button style={styles.primaryButton} onClick={restartActivity}>
              <RotateCcw size={17} style={{ verticalAlign: "middle" }} />{" "}
              Play Again
            </button>

            <button
              style={{
                ...styles.secondaryButton,
                width: "100%",
                marginTop: "12px",
              }}
              onClick={() => navigate("/student-dashboard")}
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <button
          style={styles.backButton}
          onClick={() => navigate("/student-dashboard")}
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div style={styles.card}>
          <div style={{ textAlign: "center", marginBottom: "22px" }}>
            <div
              style={{
                width: "62px",
                height: "62px",
                borderRadius: "18px",
                background: "#DDF5E5",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 12px",
              }}
            >
              <Leaf size={34} color="#172554" />
            </div>

            <h1 style={styles.title}>Eco Hero</h1>

            <p style={styles.subtitle}>
              Learn how to care for nature and our planet!
            </p>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontWeight: "700" }}>
              Round {current + 1} of {questions.length}
            </span>
            <span style={{ color: "#64748B" }}>Score: {score}</span>
          </div>

          <div style={styles.progressTrack}>
            <div
              style={{
                ...styles.progressFill,
                width: `${((current + 1) / questions.length) * 100}%`,
              }}
            />
          </div>

          <div style={styles.questionBox}>
            <Icon size={34} color="#172554" />

            <h2 style={{ margin: "10px 0 0", fontSize: "21px" }}>
              {question.title}
            </h2>

            <p style={{ color: "#475569", marginBottom: 0 }}>
              {question.topic}
            </p>

            <div style={styles.visual}>{question.visual}</div>

            <p style={styles.questionText}>{question.question}</p>
          </div>

          <div style={styles.optionGrid}>
            {question.options.map((option) => {
              const isSelected = selected === option;
              const isCorrect = option === question.answer;

              let background = "#FFFFFF";
              let borderColor = "#E2E8F0";

              if (answered && isSelected && isCorrect) {
                background = "#DCFCE7";
                borderColor = "#22C55E";
              } else if (answered && isSelected && !isCorrect) {
                background = "#FEE2E2";
                borderColor = "#EF4444";
              }

              return (
                <button
                  key={option}
                  disabled={answered}
                  onClick={() => handleAnswer(option)}
                  style={{
                    ...styles.option,
                    background,
                    borderColor,
                    cursor: answered ? "default" : "pointer",
                  }}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {answered && (
            <div
              style={{
                padding: "16px",
                borderRadius: "14px",
                marginTop: "20px",
                background:
                  selected === question.answer ? "#E4F8E9" : "#FFF1DD",
                color: "#172554",
                lineHeight: "1.5",
              }}
            >
              <strong>
                {selected === question.answer
                  ? "Correct! Well done!"
                  : "Good try! Keep learning!"}
              </strong>

              <p style={{ margin: "8px 0" }}>{question.explanation}</p>

              <p style={{ margin: 0, fontSize: "14px" }}>
                <Lightbulb
                  size={16}
                  style={{ verticalAlign: "middle" }}
                />{" "}
                {question.fact}
              </p>

              <button style={styles.primaryButton} onClick={nextQuestion}>
                {current === questions.length - 1
                  ? "Finish Activity"
                  : "Next Round"}
              </button>
            </div>
          )}

          {!answered && (
            <button
              style={{
                ...styles.secondaryButton,
                width: "100%",
                marginTop: "20px",
              }}
              onClick={nextQuestion}
            >
              Skip This Round
            </button>
          )}

          <p
            style={{
              textAlign: "center",
              color: "#64748B",
              fontSize: "13px",
              marginTop: "22px",
            }}
          >
            Take your time. Every little action matters!
          </p>
        </div>
      </div>
    </div>
  );
}
