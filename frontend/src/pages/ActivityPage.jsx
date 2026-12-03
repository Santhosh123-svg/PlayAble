
import { lazy, Suspense } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
} from "lucide-react";

import ActivityFeedback from "../components/ActivityFeedback";

const API = import.meta.env.VITE_API_BASE_URL;

// ==========================================
// FOCUS ACTIVITY COMPONENTS
// Existing Focus Activities - unchanged
// ==========================================

const SpotAndTap = lazy(() => import("../activities/focus/SpotAndTap"));
const FindDifference = lazy(() => import("../activities/focus/FindDifference"));
const OddOneOut = lazy(() => import("../activities/focus/OddOneOut"));
const TargetFinder = lazy(() => import("../activities/focus/TargetFinder"));
const StopAndGo = lazy(() => import("../activities/focus/StopAndGo"));
const WaitAndChoose = lazy(() => import("../activities/focus/WaitAndChoose"));
const RedLightGreenLight = lazy(() => import("../activities/focus/RedLightGreenLight"));
const FollowTheRule = lazy(() => import("../activities/focus/FollowTheRule"));
const FollowTheSequence = lazy(() => import("../activities/focus/FollowTheSequence"));
const RememberTheCards = lazy(() => import("../activities/focus/RememberTheCards"));
const NumberRecall = lazy(() => import("../activities/focus/NumberRecall"));
const PictureRecall = lazy(() => import("../activities/focus/PictureRecall"));
const ListenAndReact = lazy(() => import("../activities/focus/ListenAndReact"));
const SoundMatch = lazy(() => import("../activities/focus/SoundMatch"));
const PatternFocus = lazy(() => import("../activities/focus/PatternFocus"));
const CompleteThePattern = lazy(() => import("../activities/focus/CompleteThePattern"));

// ==========================================
// FOCUS ACTIVITY MAPPING
// ==========================================

const focusActivities = {
  "Spot & Tap": SpotAndTap,
  "Find the Difference": FindDifference,
  "Odd One Out": OddOneOut,
  "Target Finder": TargetFinder,
  "Stop & Go": StopAndGo,
  "Wait and Choose": WaitAndChoose,
  "Red Light Green Light": RedLightGreenLight,
  "Follow the Rule": FollowTheRule,
  "Follow the Sequence": FollowTheSequence,
  "Remember the Cards": RememberTheCards,
  "Number Recall": NumberRecall,
  "Picture Recall": PictureRecall,
  "Listen & React": ListenAndReact,
  "Sound Match": SoundMatch,
  "Pattern Focus": PatternFocus,
  "Complete the Pattern": CompleteThePattern,
};

// ==========================================
// GENERAL LEARNING COMPONENTS
// 10 Separate Learning Activities
// ==========================================

const Science = lazy(() => import("../activities/learning/Science"));
const History = lazy(() => import("../activities/learning/History"));
const WorldExplorer = lazy(() => import("../activities/learning/WorldExplorer"));
const SmartShop = lazy(() => import("../activities/learning/SmartShop"));
const Civics = lazy(() => import("../activities/learning/Civics"));
const GeneralKnowledge = lazy(() => import("../activities/learning/GeneralKnowledge"));
const Mathematics = lazy(() => import("../activities/learning/Mathematics"));
const WordAdventure = lazy(() => import("../activities/learning/WordAdventure"));
const EcoHero = lazy(() => import("../activities/learning/EcoHero"));
const TechExplorer = lazy(() => import("../activities/learning/TechExplorer"));

// ==========================================
// GENERAL LEARNING MAPPING
// Dashboard category name -> Component
// ==========================================

const learningActivities = {
  Science: Science,
  History: History,
  Geography: WorldExplorer,
  Economics: SmartShop,
  Civics: Civics,
  "General Knowledge": GeneralKnowledge,
  Mathematics: Mathematics,
  English: WordAdventure,
  Environment: EcoHero,
  Technology: TechExplorer,
};

// ==========================================
// LOADING COMPONENT
// ==========================================

function ActivityLoading({ activityName }) {
  return (
    <div style={styles.loading}>
      Loading {activityName}...
    </div>
  );
}

// ==========================================
// ACTIVITY NOT FOUND
// ==========================================

function ActivityNotFound({ activityName, activityType }) {
  const navigate = useNavigate();

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <button
          onClick={() => navigate("/student/dashboard")}
          style={styles.back}
        >
          <ArrowLeft size={19} />
          Dashboard
        </button>

        <strong style={styles.logo}>PlayAble</strong>
      </header>

      <main style={styles.card}>
        <h1>Activity Not Found</h1>

        <p style={styles.error}>
          The requested {activityType === "focus" ? "Focus" : "Learning"}{" "}
          activity "{activityName}" could not be found.
          Please return to the dashboard and try again.
        </p>

        <button
          onClick={() => navigate("/student/dashboard")}
          style={styles.primary}
        >
          Back to Dashboard
        </button>
      </main>
    </div>
  );
}

// ==========================================
// MAIN ACTIVITY PAGE
// ==========================================

export default function ActivityPage() {
  const { type, activityId } = useParams();

  const activityName = decodeURIComponent(
    activityId || "Activity"
  );

  const activityType =
    type === "focus" ? "focus" : "learning";

  // ----------------------------------------
  // FOCUS ACTIVITY
  // Existing Focus logic preserved
  // ----------------------------------------

  if (activityType === "focus") {
    const FocusActivity = focusActivities[activityName];

    if (!FocusActivity) {
      return (
        <ActivityNotFound
          activityName={activityName}
          activityType="focus"
        />
      );
    }

    return (
      <>
        <Suspense
          fallback={
            <ActivityLoading activityName={activityName} />
          }
        >
          <FocusActivity />
        </Suspense>

        <ActivityFeedback />
      </>
    );
  }

  // ----------------------------------------
  // GENERAL LEARNING ACTIVITY
  // No difficulty levels
  // No compulsory timer
  // Separate learning components
  // ----------------------------------------

  const LearningActivity = learningActivities[activityName];

  if (!LearningActivity) {
    return (
      <ActivityNotFound
        activityName={activityName}
        activityType="learning"
      />
    );
  }

  return (
    <>
      <Suspense
        fallback={
          <ActivityLoading activityName={activityName} />
        }
      >
        <LearningActivity />
      </Suspense>

      <ActivityFeedback />
    </>
  );
}

// ==========================================
// COMMON STYLES
// ==========================================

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

  error: {
    color: "#b42318",
    background: "#fff0f0",
    padding: 10,
    borderRadius: 8,
    lineHeight: 1.5,
  },

  loading: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    color: "#14294B",
    background: "#f7f8fb",
    fontSize: 18,
  },
};
