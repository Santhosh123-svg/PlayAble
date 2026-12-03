
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Brain,
  BookOpen,
  Star,
  Clock3,
  LogOut,
  Menu,
  Eye,
  Hand,
  ListOrdered,
  Headphones,
  Shapes,
  Search,
  Lightbulb,
  Globe,
  Landmark,
  Calculator,
  Languages,
  Leaf,
  Cpu,
  FlaskConical,
  History,
  Coins,
  ShieldCheck,
  GraduationCap,
  ChevronRight,
  UserCircle,
  ChevronDown,
  X,
} from "lucide-react";

const focusActivities = [
  { id: 1, name: "Spot & Tap", skill: "Visual Attention", description: "Look carefully and find the target.", icon: Eye },
  { id: 2, name: "Find the Difference", skill: "Visual Attention", description: "Find what is different in two pictures.", icon: Search },
  { id: 3, name: "Odd One Out", skill: "Visual Attention", description: "Find the item that does not belong.", icon: Shapes },
  { id: 4, name: "Target Finder", skill: "Visual Attention", description: "Find the correct target among objects.", icon: Star },
  { id: 5, name: "Stop & Go", skill: "Impulse Control", description: "Follow the stop and go instructions.", icon: Hand },
  { id: 6, name: "Wait and Choose", skill: "Impulse Control", description: "Take a moment and choose carefully.", icon: Clock3 },
  { id: 7, name: "Red Light Green Light", skill: "Impulse Control", description: "Respond to the correct signal.", icon: Lightbulb },
  { id: 8, name: "Follow the Rule", skill: "Impulse Control", description: "Remember and follow a simple rule.", icon: ShieldCheck },
  { id: 9, name: "Follow the Sequence", skill: "Working Memory", description: "Remember and repeat a sequence.", icon: ListOrdered },
  { id: 10, name: "Remember the Cards", skill: "Working Memory", description: "Remember the cards you have seen.", icon: Brain },
  { id: 11, name: "Number Recall", skill: "Working Memory", description: "Remember a short number sequence.", icon: Calculator },
  { id: 12, name: "Picture Recall", skill: "Working Memory", description: "Look at pictures and remember them.", icon: Eye },
  { id: 13, name: "Listen & React", skill: "Listening Attention", description: "Listen to a sound and choose the answer.", icon: Headphones },
  { id: 14, name: "Sound Match", skill: "Listening Attention", description: "Match sounds with the correct item.", icon: Headphones },
  { id: 15, name: "Pattern Focus", skill: "Pattern Recognition", description: "Find what comes next in a pattern.", icon: Shapes },
  { id: 16, name: "Complete the Pattern", skill: "Pattern Recognition", description: "Complete a simple picture or number pattern.", icon: ListOrdered },
];

const learningCategories = [
  { id: 1, name: "Science", description: "Explore the world around you.", icon: FlaskConical },
  { id: 2, name: "History", description: "Discover people and events from the past.", icon: History },
  { id: 3, name: "Geography", description: "Explore places, maps and our planet.", icon: Globe },
  { id: 4, name: "Economics", description: "Learn about money and resources.", icon: Coins },
  { id: 5, name: "Civics", description: "Understand communities and government.", icon: Landmark },
  { id: 6, name: "General Knowledge", description: "Discover interesting facts.", icon: Lightbulb },
  { id: 7, name: "Mathematics", description: "Explore numbers and simple problems.", icon: Calculator },
  { id: 8, name: "English", description: "Learn words, reading and language.", icon: Languages },
  { id: 9, name: "Environment", description: "Learn how to care for nature.", icon: Leaf },
  { id: 10, name: "Technology", description: "Discover computers and inventions.", icon: Cpu },
];

function getDailyActivities() {
  const groups = [
    focusActivities.filter((a) => a.skill === "Visual Attention"),
    focusActivities.filter((a) => a.skill === "Impulse Control"),
    focusActivities.filter((a) => a.skill === "Working Memory"),
    focusActivities.filter((a) => a.skill === "Listening Attention"),
    focusActivities.filter((a) => a.skill === "Pattern Recognition"),
  ];

  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (now - startOfYear) / (1000 * 60 * 60 * 24)
  );

  const rotation = dayOfYear % 4;

  return [
    groups[0][rotation],
    groups[1][rotation],
    groups[2][rotation],
    groups[rotation % 2 === 0 ? 3 : 4][rotation % 2],
  ];
}

function StudentDashboard() {
  const navigate = useNavigate();

  const [activeMenu, setActiveMenu] = useState("home");
  const [showLogout, setShowLogout] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const dailyActivities = useMemo(() => getDailyActivities(), []);

  const user = JSON.parse(
    sessionStorage.getItem("playableUser") || "null"
  );

  const studentName = user?.name || "Student";

  const handleLogout = () => {
    sessionStorage.removeItem("playableToken");
    sessionStorage.removeItem("playableUser");
    navigate("/", { replace: true });
  };

  // Opens the same confirmation popup for every Logout button.
  const confirmLogout = () => {
    setShowProfile(false);
    setShowLogout(true);
  };

  const selectMenu = (menu) => {
    setActiveMenu(menu);
    setMobileMenu(false);
  };

  const openFocusActivity = (activity) => {
    navigate(
      `/activity/focus/${encodeURIComponent(activity.name)}`
    );
  };

  const openLearningCategory = (category) => {
    navigate(
      `/activity/learning/${encodeURIComponent(category.name)}`
    );
  };

  return (
    <div className="student-page">
      <style>{`
        * { box-sizing: border-box; }

        .student-page {
          min-height: 100vh;
          background: #f7f9fc;
          color: #142b4a;
          font-family: Arial, sans-serif;
        }

        .student-layout { display: flex; min-height: 100vh; }

        .student-sidebar {
          width: 255px;
          background: #102b4e;
          color: white;
          padding: 25px 18px;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
        }

        .student-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 5px 10px 28px;
          font-size: 25px;
          font-weight: 800;
        }

        .student-brand-icon {
          width: 42px;
          height: 42px;
          border-radius: 13px;
          background: #ffdc65;
          color: #102b4e;
          display: grid;
          place-items: center;
        }

        .student-menu-label {
          color: #bdcbe0;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.2px;
          padding: 12px;
        }

        .student-nav { display: flex; flex-direction: column; gap: 8px; }

        .student-nav button {
          width: 100%;
          border: 0;
          border-radius: 11px;
          padding: 13px 14px;
          display: flex;
          align-items: center;
          gap: 12px;
          background: transparent;
          color: #e5edf7;
          text-align: left;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .student-nav button:hover,
        .student-nav button.active {
          background: #ffdc65;
          color: #102b4e;
        }

        .student-sidebar-bottom { margin-top: auto; padding-top: 25px; }

        .student-main {
          min-width: 0;
          flex: 1;
          padding: 28px 34px 45px;
        }

        .student-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 28px;
        }

        .student-topbar h1 {
          font-size: 25px;
          margin: 0;
          color: #102b4e;
        }

        .student-topbar p {
          color: #66758a;
          margin: 7px 0 0;
          font-size: 14px;
        }

        .student-profile-button {
          display: flex;
          align-items: center;
          gap: 9px;
          background: white;
          border: 1px solid #e7ebf1;
          padding: 9px 13px;
          border-radius: 12px;
          cursor: pointer;
          color: #102b4e;
          font-weight: 700;
        }

        .student-avatar {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          background: #ffdc65;
          display: grid;
          place-items: center;
        }

        .student-profile-wrap { position: relative; }

        .student-profile-popup {
          position: absolute;
          right: 0;
          top: 52px;
          width: 270px;
          background: white;
          border: 1px solid #e5eaf1;
          box-shadow: 0 10px 30px rgba(0,0,0,.12);
          border-radius: 15px;
          padding: 20px;
          z-index: 30;
        }

        .student-profile-popup h3 {
          margin: 10px 0 5px;
          overflow-wrap: anywhere;
        }

        .student-profile-popup p {
          margin: 0 0 12px;
          color: #66758a;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .student-profile-role {
          display: inline-block;
          padding: 6px 13px;
          border-radius: 20px;
          background: #fff0bd;
          color: #6a4b00;
          font-size: 12px;
          text-transform: capitalize;
        }

        .student-profile-logout {
          width: 100%;
          margin-top: 17px;
          padding: 11px;
          background: #102b4e;
          color: white;
          border: 0;
          border-radius: 9px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }

        .student-welcome {
          background: #ffdf78;
          border-radius: 20px;
          padding: 25px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 28px;
        }

        .student-welcome h2 {
          color: #102b4e;
          font-size: 24px;
          margin: 0 0 9px;
        }

        .student-welcome p {
          color: #354b67;
          line-height: 1.6;
          margin: 0;
          max-width: 540px;
          font-size: 14px;
        }

        .student-welcome-icon {
          width: 75px;
          height: 75px;
          border-radius: 22px;
          background: white;
          display: grid;
          place-items: center;
          color: #102b4e;
          flex-shrink: 0;
        }

        .student-section { margin-top: 30px; }

        .student-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 15px;
        }

        .student-section-heading h2 {
          color: #102b4e;
          font-size: 20px;
          margin: 0;
        }

        .student-section-heading p {
          color: #6b7789;
          font-size: 13px;
          margin: 6px 0 0;
        }

        .student-count {
          background: #fff0bd;
          color: #6a4b00;
          border-radius: 30px;
          padding: 7px 12px;
          font-size: 12px;
          font-weight: 700;
          white-space: nowrap;
        }

        .student-focus-grid,
        .student-learning-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .student-activity-card,
        .student-learning-card {
          width: 100%;
          min-height: 125px;
          border: 1px solid #e5eaf1;
          border-radius: 16px;
          padding: 17px;
          background: white;
          display: flex;
          align-items: flex-start;
          gap: 14px;
          text-align: left;
          cursor: pointer;
          color: #102b4e;
          transition: border .2s ease, transform .2s ease;
        }

        .student-activity-card:hover,
        .student-learning-card:hover {
          border-color: #e2b92d;
          transform: translateY(-2px);
        }

        .student-card-icon {
          width: 45px;
          height: 45px;
          border-radius: 13px;
          background: #fff2c8;
          color: #102b4e;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .student-card-content { flex: 1; min-width: 0; }

        .student-card-content h3 { margin: 2px 0 7px; font-size: 15px; }

        .student-card-content p {
          color: #68778b;
          font-size: 12px;
          line-height: 1.5;
          margin: 0;
        }

        .student-card-skill {
          color: #8a6500;
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 5px;
        }

        .student-note {
          background: #fff8e3;
          border: 1px solid #f3df9d;
          border-radius: 13px;
          padding: 14px 16px;
          margin-top: 18px;
          color: #5d4a16;
          font-size: 13px;
          line-height: 1.6;
        }

        .student-menu-toggle {
          display: none;
          border: 0;
          background: #102b4e;
          color: white;
          border-radius: 10px;
          padding: 9px;
          cursor: pointer;
        }

        .student-overlay { display: none; }

        .student-logout-modal {
          position: fixed;
          inset: 0;
          background: rgba(10,25,45,.48);
          display: grid;
          place-items: center;
          padding: 20px;
          z-index: 40;
        }

        .student-logout-box {
          width: 100%;
          max-width: 360px;
          background: white;
          border-radius: 18px;
          padding: 25px;
          text-align: center;
          box-shadow: 0 15px 45px rgba(0,0,0,.18);
        }

        .student-logout-box h3 {
          margin: 0 0 9px;
          color: #102b4e;
        }

        .student-logout-box p {
          color: #68778b;
          font-size: 14px;
          line-height: 1.5;
        }

        .student-logout-actions {
          display: flex;
          gap: 10px;
          margin-top: 20px;
        }

        .student-logout-actions button {
          flex: 1;
          border: 0;
          border-radius: 10px;
          padding: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .student-cancel { background: #edf1f6; color: #102b4e; }
        .student-confirm { background: #102b4e; color: white; }

        .student-confirm:hover { background: #1c416e; }
        .student-cancel:hover { background: #dfe6ef; }

        @media (max-width: 850px) {
          .student-sidebar {
            position: fixed;
            z-index: 12;
            top: 0;
            bottom: 0;
            left: 0;
            transform: translateX(-100%);
            transition: transform .25s ease;
          }

          .student-sidebar.open { transform: translateX(0); }

          .student-overlay.visible {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(10,25,45,.4);
            z-index: 11;
          }

          .student-menu-toggle { display: grid; place-items: center; }
          .student-main { padding: 22px 20px 35px; }
        }

        @media (max-width: 560px) {
          .student-main { padding: 18px 14px 30px; }
          .student-topbar { align-items: flex-start; }
          .student-topbar h1 { font-size: 20px; }
          .student-profile-button > span { display: none; }
          .student-welcome { padding: 20px; }
          .student-welcome h2 { font-size: 20px; }
          .student-welcome-icon { width: 55px; height: 55px; }
          .student-focus-grid,
          .student-learning-grid { grid-template-columns: 1fr; }
          .student-section-heading { align-items: flex-start; }
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            scroll-behavior: auto !important;
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>

      <div className="student-layout">
        <div
          className={`student-overlay ${mobileMenu ? "visible" : ""}`}
          onClick={() => setMobileMenu(false)}
        />

        <aside className={`student-sidebar ${mobileMenu ? "open" : ""}`}>
          <div className="student-brand">
            <div className="student-brand-icon">
              <GraduationCap size={25} />
            </div>
            PlayAble
          </div>

          <div className="student-menu-label">MAIN MENU</div>

          <nav className="student-nav">
            <button
              className={activeMenu === "home" ? "active" : ""}
              onClick={() => selectMenu("home")}
            >
              <BookOpen size={19} />
              My Dashboard
            </button>

            <button
              className={activeMenu === "focus" ? "active" : ""}
              onClick={() => selectMenu("focus")}
            >
              <Brain size={19} />
              Focus Activities
            </button>

            <button
              className={activeMenu === "learning" ? "active" : ""}
              onClick={() => selectMenu("learning")}
            >
              <Lightbulb size={19} />
              General Learning
            </button>
          </nav>

          <div className="student-sidebar-bottom">
            <button
              onClick={confirmLogout}
              style={{
                width: "100%",
                border: 0,
                borderRadius: 11,
                padding: "13px 14px",
                display: "flex",
                alignItems: "center",
                gap: 12,
                background: "transparent",
                color: "#e5edf7",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              <LogOut size={19} />
              Logout
            </button>
          </div>
        </aside>

        <main className="student-main">
          <header className="student-topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                className="student-menu-toggle"
                onClick={() => setMobileMenu(true)}
                aria-label="Open menu"
              >
                <Menu size={21} />
              </button>

              <div>
                <h1>
                  {activeMenu === "home"
                    ? "My Dashboard"
                    : activeMenu === "focus"
                    ? "Focus Activities"
                    : "General Learning"}
                </h1>
                <p>One step at a time. You are doing great!</p>
              </div>
            </div>

            <div className="student-profile-wrap">
              <button
                className="student-profile-button"
                onClick={() => setShowProfile((previous) => !previous)}
                aria-expanded={showProfile}
              >
                <div className="student-avatar">
                  <GraduationCap size={19} />
                </div>
                <span>{studentName}</span>
                <ChevronDown size={16} />
              </button>

              {showProfile && (
                <div className="student-profile-popup">
                  <button
                    onClick={() => setShowProfile(false)}
                    style={{
                      float: "right",
                      border: 0,
                      background: "transparent",
                      cursor: "pointer",
                    }}
                    aria-label="Close profile"
                  >
                    <X size={17} />
                  </button>

                  <UserCircle size={38} color="#102b4e" />
                  <h3>{user?.name || "Student"}</h3>
                  <p>{user?.email || "Email not available"}</p>
                  <span className="student-profile-role">
                    {user?.role || "student"}
                  </span>

                  <button
                    className="student-profile-logout"
                    onClick={confirmLogout}
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </header>

          {activeMenu === "home" && (
            <>
              <section className="student-welcome">
                <div>
                  <h2>Hello, {studentName}! 👋</h2>
                  <p>
                    Welcome to PlayAble. Choose one activity and enjoy
                    learning at your own pace. You can take a break whenever
                    you need.
                  </p>
                </div>

                <div className="student-welcome-icon">
                  <Brain size={38} />
                </div>
              </section>

              <section className="student-section">
                <div className="student-section-heading">
                  <div>
                    <h2>Today's Focus Activities</h2>
                    <p>Try these 4 activities at your own pace.</p>
                  </div>
                  <span className="student-count">4 activities</span>
                </div>

                <div className="student-focus-grid">
                  {dailyActivities.map((activity) => {
                    const Icon = activity.icon;

                    return (
                      <button
                        className="student-activity-card"
                        key={activity.id}
                        onClick={() => openFocusActivity(activity)}
                      >
                        <div className="student-card-icon">
                          <Icon size={23} />
                        </div>
                        <div className="student-card-content">
                          <div className="student-card-skill">{activity.skill}</div>
                          <h3>{activity.name}</h3>
                          <p>{activity.description}</p>
                        </div>
                        <ChevronRight size={18} />
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="student-section">
                <div className="student-section-heading">
                  <div>
                    <h2>General Learning</h2>
                    <p>Choose any subject you want to explore.</p>
                  </div>
                  <span className="student-count">10 categories</span>
                </div>

                <div className="student-learning-grid">
                  {learningCategories.map((category) => {
                    const Icon = category.icon;

                    return (
                      <button
                        className="student-learning-card"
                        key={category.id}
                        onClick={() => openLearningCategory(category)}
                      >
                        <div className="student-card-icon">
                          <Icon size={23} />
                        </div>
                        <div className="student-card-content">
                          <h3>{category.name}</h3>
                          <p>{category.description}</p>
                        </div>
                        <ChevronRight size={18} />
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {activeMenu === "focus" && (
            <section className="student-section">
              <div className="student-section-heading">
                <div>
                  <h2>All Focus Activities</h2>
                  <p>Choose any of the 16 activities to get started.</p>
                </div>
                <span className="student-count">
                  {focusActivities.length} activities
                </span>
              </div>

              <div className="student-focus-grid">
                {focusActivities.map((activity) => {
                  const Icon = activity.icon;

                  return (
                    <button
                      className="student-activity-card"
                      key={activity.id}
                      onClick={() => openFocusActivity(activity)}
                    >
                      <div className="student-card-icon">
                        <Icon size={23} />
                      </div>
                      <div className="student-card-content">
                        <div className="student-card-skill">{activity.skill}</div>
                        <h3>{activity.name}</h3>
                        <p>{activity.description}</p>
                      </div>
                      <ChevronRight size={18} />
                    </button>
                  );
                })}
              </div>

              <div className="student-note">
                Take your time. You can pause or take a break between activities.
              </div>
            </section>
          )}

          {activeMenu === "learning" && (
            <section className="student-section">
              <div className="student-section-heading">
                <div>
                  <h2>Explore General Learning</h2>
                  <p>All 10 categories are available anytime.</p>
                </div>
                <span className="student-count">Always available</span>
              </div>

              <div className="student-learning-grid">
                {learningCategories.map((category) => {
                  const Icon = category.icon;

                  return (
                    <button
                      className="student-learning-card"
                      key={category.id}
                      onClick={() => openLearningCategory(category)}
                    >
                      <div className="student-card-icon">
                        <Icon size={23} />
                      </div>
                      <div className="student-card-content">
                        <h3>{category.name}</h3>
                        <p>{category.description}</p>
                      </div>
                      <ChevronRight size={18} />
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>

      {showLogout && (
        <div className="student-logout-modal">
          <div className="student-logout-box">
            <h3>Are you sure you want to log out?</h3>
            <p>Your saved activity records will remain in your account.</p>

            <div className="student-logout-actions">
              <button
                className="student-cancel"
                onClick={() => setShowLogout(false)}
              >
                No, stay
              </button>

              <button
                className="student-confirm"
                onClick={handleLogout}
              >
                Yes, logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;
