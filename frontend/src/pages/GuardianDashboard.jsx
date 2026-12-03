import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import {
  LayoutDashboard, Users, BookOpen, Trophy, LogOut, ShieldCheck,
  GraduationCap, Sparkles, RefreshCw, Menu, X, Mail,
  ChartNoAxesCombined, ChevronRight, LockKeyhole, AlertCircle,
  Clock3, Target, CalendarDays, Gamepad2, Award, Star,
  Medal, MessageCircle, CheckCircle2, BookMarked
} from "lucide-react";

function GuardianDashboard() {
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_BASE_URL;

  const [user, setUser] = useState(null);
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [error, setError] = useState("");
  const [activitiesError, setActivitiesError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const logout = () => {
    sessionStorage.removeItem("playableToken");
    sessionStorage.removeItem("playableUser");
    navigate("/", { replace: true });
  };

  const fetchChildren = async () => {
    const token = sessionStorage.getItem("playableToken");
    if (!token) return navigate("/");

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/guardian/children`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (response.status === 401) return logout();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load children");
      }

      const list = data.children || [];
      setChildren(list);

      setSelectedChild(current =>
        list.find(child => child._id === current?._id) || list[0] || null
      );
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const fetchActivities = async studentId => {
    const token = sessionStorage.getItem("playableToken");
    if (!token || !studentId) return;

    try {
      setActivitiesLoading(true);
      setActivitiesError("");

      const response = await fetch(
        `${API_URL}/api/activities/student/${studentId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const data = await response.json();

      if (response.status === 401) return logout();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load activity report");
      }

      setActivities(data.activities || []);
    } catch (err) {
      setActivities([]);
      setActivitiesError(err.message || "Unable to load activities");
    } finally {
      setActivitiesLoading(false);
    }
  };

  useEffect(() => {
    const token = sessionStorage.getItem("playableToken");
    const storedUser = sessionStorage.getItem("playableUser");

    if (!token || !storedUser) return navigate("/");

    try {
      const parsed = JSON.parse(storedUser);

      if (parsed.role !== "guardian") return navigate("/");
      if (parsed.mustChangePassword) return navigate("/change-password");

      setUser(parsed);
      fetchChildren();
    } catch {
      sessionStorage.removeItem("playableToken");
      sessionStorage.removeItem("playableUser");
      navigate("/");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  useEffect(() => {
    if (selectedChild?._id) {
      fetchActivities(selectedChild._id);
    } else {
      setActivities([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChild?._id]);

  const changeSection = section => {
    setActiveSection(section);
    setSidebarOpen(false);
  };

  const firstName = user?.name?.split(" ")[0] || "Guardian";

  const completed = activities.filter(
    item => item.status === "completed"
  );

  const focusActivities = completed.filter(
    item => item.activityType === "focus"
  );

  const learningActivities = completed.filter(
    item => item.activityType === "learning"
  );

  const averageAccuracy = completed.length
    ? Math.round(
        completed.reduce(
          (sum, item) => sum + (Number(item.accuracy) || 0),
          0
        ) / completed.length
      )
    : 0;

  const totalSeconds = completed.reduce(
    (sum, item) => sum + (Number(item.durationSeconds) || 0),
    0
  );

  const formatDuration = seconds => {
    const value = Math.max(0, Number(seconds) || 0);
    const mins = Math.floor(value / 60);
    const secs = value % 60;

    return mins
      ? (secs ? `${mins} min ${secs}s` : `${mins} min`)
      : `${secs}s`;
  };

  const formatDate = value => {
    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Date unavailable"
      : date.toLocaleString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit"
        });
  };

  const buildSubjectChartData = activityList => {
    const grouped = activityList.reduce((result, activity) => {
      const subject = activity.subject || "Other";

      if (!result[subject]) {
        result[subject] = {
          subject,
          count: 0,
          totalAccuracy: 0
        };
      }

      result[subject].count += 1;
      result[subject].totalAccuracy += Number(activity.accuracy) || 0;

      return result;
    }, {});

    return Object.values(grouped).map(item => ({
      subject: item.subject,
      activities: item.count,
      accuracy: Math.round(item.totalAccuracy / item.count)
    }));
  };

  const focusChartData = buildSubjectChartData(focusActivities);

  const learningChartData = buildSubjectChartData(learningActivities);

  const focusAverageAccuracy = focusActivities.length
    ? Math.round(
        focusActivities.reduce(
          (sum, item) => sum + (Number(item.accuracy) || 0),
          0
        ) / focusActivities.length
      )
    : 0;

  const learningAverageAccuracy = learningActivities.length
    ? Math.round(
        learningActivities.reduce(
          (sum, item) => sum + (Number(item.accuracy) || 0),
          0
        ) / learningActivities.length
      )
    : 0;

  const focusTotalSeconds = focusActivities.reduce(
    (sum, item) => sum + (Number(item.durationSeconds) || 0),
    0
  );

  const learningTotalSeconds = learningActivities.reduce(
    (sum, item) => sum + (Number(item.durationSeconds) || 0),
    0
  );

  // Achievement progress is calculated from actual saved activity records.
  const achievementList = [
    {
      id: "first-step",
      title: "First Steps",
      description: "Complete your first activity.",
      icon: Star,
      progress: Math.min(completed.length, 1),
      target: 1
    },
    {
      id: "curious-explorer",
      title: "Curious Explorer",
      description: "Complete 5 activities.",
      icon: Sparkles,
      progress: Math.min(completed.length, 5),
      target: 5
    },
    {
      id: "learning-champion",
      title: "Learning Champion",
      description: "Complete 10 activities.",
      icon: Trophy,
      progress: Math.min(completed.length, 10),
      target: 10
    },
    {
      id: "focus-hero",
      title: "Focus Hero",
      description: "Complete 5 Focus activities.",
      icon: Target,
      progress: Math.min(focusActivities.length, 5),
      target: 5
    },
    {
      id: "knowledge-seeker",
      title: "Knowledge Seeker",
      description: "Complete 5 General Learning activities.",
      icon: BookMarked,
      progress: Math.min(learningActivities.length, 5),
      target: 5
    },
    {
      id: "accuracy-star",
      title: "Accuracy Star",
      description: "Reach 80% average accuracy across 5 completed activities.",
      icon: Medal,
      progress: Math.min(completed.length, 5),
      target: 5,
      condition: completed.length >= 5 && averageAccuracy >= 80
    }
  ].map(item => ({
    ...item,
    earned: item.id === "accuracy-star"
      ? Boolean(item.condition)
      : item.progress >= item.target
  }));

  const earnedAchievements = achievementList.filter(
    item => item.earned
  );

  const sortedActivities = [...activities].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  const recentActivities = sortedActivities.slice(0, 8);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "children", label: "My Children", icon: Users },
    { id: "progress", label: "Progress Reports", icon: ChartNoAxesCombined },
    { id: "learning", label: "Learning Overview", icon: BookOpen },
    { id: "achievements", label: "Achievements", icon: Trophy }
  ];

  const profileModal = (
    <div
      className="guardian-profile-overlay"
      onClick={() => setShowProfile(false)}
    >
      <div
        className="guardian-profile-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-title"
        onClick={e => e.stopPropagation()}
      >
        <button
          className="guardian-profile-close"
          onClick={() => setShowProfile(false)}
          aria-label="Close profile"
        >
          <X size={20} />
        </button>

        <div className="guardian-profile-large-avatar">
          {user?.name?.charAt(0).toUpperCase() || "G"}
        </div>

        <h2 id="profile-title">{user?.name || "Guardian"}</h2>
        <p className="guardian-profile-email">
          {user?.email || "Email not available"}
        </p>

        <div className="guardian-profile-details">
          <div>
            <span>Account Role</span>
            <strong>Guardian</strong>
          </div>
          <div>
            <span>Account Status</span>
            <strong>Active</strong>
          </div>
        </div>

        <button
          className="guardian-profile-password-button"
          onClick={() => navigate("/change-password")}
        >
          <LockKeyhole size={17} />
          Change Password
        </button>

        <button
          className="guardian-profile-logout-button"
          onClick={() => {
            setShowProfile(false);
            setShowLogoutModal(true);
          }}
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </div>
  );

  const renderChildren = () => {
    if (loading) {
      return (
        <div className="guardian-state-box">
          <RefreshCw className="guardian-spin" size={25} />
          <p>Loading children's information...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="guardian-state-box guardian-error-box">
          <AlertCircle size={28} />
          <p>{error}</p>
          <button className="guardian-primary-button" onClick={fetchChildren}>
            Try Again
          </button>
        </div>
      );
    }

    if (!children.length) {
      return (
        <div className="guardian-state-box">
          <Users size={32} />
          <h3>No children linked yet</h3>
          <p>
            Please contact the platform administrator to link a student account.
          </p>
        </div>
      );
    }

    return (
      <div className="guardian-children-grid">
        {children.map(child => (
          <article className="guardian-child-card" key={child._id}>
            <div className="guardian-child-top">
              <div className="guardian-child-avatar">
                {child.name?.charAt(0).toUpperCase() || "S"}
              </div>
              <span className="guardian-child-role">Student</span>
            </div>

            <h3>{child.name}</h3>

            <div className="guardian-child-email">
              <Mail size={15} />
              <span>{child.email}</span>
            </div>

            <div className="guardian-child-footer">
              <span className="guardian-status">
                <span className="guardian-status-dot" />
                {child.accountStatus || "active"}
              </span>
              <span className="guardian-child-id">
                ID: {child._id.slice(-6)}
              </span>
            </div>

            <button
              className="guardian-child-report-button"
              onClick={() => {
                setSelectedChild(child);
                changeSection("progress");
              }}
            >
              View Progress <ChevronRight size={15} />
            </button>
          </article>
        ))}
      </div>
    );
  };

  const renderActivityReport = () => {
    if (activitiesLoading) {
      return (
        <div className="guardian-state-box">
          <RefreshCw className="guardian-spin" size={25} />
          <p>Loading activity report...</p>
        </div>
      );
    }

    if (activitiesError) {
      return (
        <div className="guardian-state-box guardian-error-box">
          <AlertCircle size={27} />
          <p>{activitiesError}</p>
          <button
            className="guardian-primary-button"
            onClick={() => selectedChild && fetchActivities(selectedChild._id)}
          >
            Try Again
          </button>
        </div>
      );
    }

    if (!selectedChild) {
      return (
        <div className="guardian-state-box">
          <Users size={30} />
          <h3>No student selected</h3>
          <p>Select a linked student to view the activity report.</p>
        </div>
      );
    }

    if (!activities.length) {
      return (
        <div className="guardian-state-box">
          <Gamepad2 size={30} />
          <h3>No activities completed yet</h3>
          <p>
            Activity results for {selectedChild.name} will appear here after
            the student completes an activity.
          </p>
        </div>
      );
    }

    return (
      <>
        <div className="guardian-report-stats">
          <div className="guardian-report-stat">
            <div className="guardian-stat-icon">
              <Gamepad2 size={21} />
            </div>
            <div>
              <p>Completed Activities</p>
              <h3>{completed.length}</h3>
            </div>
          </div>

          <div className="guardian-report-stat">
            <div className="guardian-stat-icon">
              <Target size={21} />
            </div>
            <div>
              <p>Average Accuracy</p>
              <h3>{averageAccuracy}%</h3>
            </div>
          </div>

          <div className="guardian-report-stat">
            <div className="guardian-stat-icon">
              <Clock3 size={21} />
            </div>
            <div>
              <p>Total Time</p>
              <h3>{formatDuration(totalSeconds)}</h3>
            </div>
          </div>
        </div>

        <div className="guardian-activity-panel">
          <div className="guardian-section-heading">
            <div>
              <h2>Activity History</h2>
              <p>Recorded activities for {selectedChild.name}</p>
            </div>

            <button
              className="guardian-outline-button"
              onClick={() => fetchActivities(selectedChild._id)}
              disabled={activitiesLoading}
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          <div className="guardian-activity-list">
            {activities.map(activity => (
              <article className="guardian-activity-card" key={activity._id}>
                <div className="guardian-activity-icon">
                  {activity.activityType === "focus"
                    ? <Target size={20} />
                    : <BookOpen size={20} />}
                </div>

                <div className="guardian-activity-main">
                  <h3>{activity.activityName}</h3>
                  <p>
                    {activity.activityType === "focus"
                      ? "Focus Activity"
                      : "General Learning"}
                    {activity.subject ? ` · ${activity.subject}` : ""}
                    {activity.topic ? ` · ${activity.topic}` : ""}
                  </p>

                  <span className="guardian-activity-date">
                    <CalendarDays size={13} />
                    {formatDate(activity.createdAt)}
                  </span>
                </div>

                <div className="guardian-activity-result">
                  <strong>
                    {activity.score}/{activity.totalQuestions}
                  </strong>
                  <span>{Number(activity.accuracy) || 0}% accuracy</span>
                  <small>{formatDuration(activity.durationSeconds)}</small>
                </div>

                <span
                  className={`guardian-activity-status ${
                    activity.status === "completed" ? "completed" : "skipped"
                  }`}
                >
                  {activity.status}
                </span>
              </article>
            ))}
          </div>
        </div>
      </>
    );
  };

  const renderProgress = () => (
    <section className="guardian-section guardian-page-section">
      <div className="guardian-section-heading">
        <div>
          <h2>Progress Reports</h2>
          <p>Track your child's activity performance and progress</p>
        </div>

        <button
          className="guardian-outline-button"
          onClick={fetchChildren}
          disabled={loading}
        >
          <RefreshCw size={14} />
          Refresh Children
        </button>
      </div>

      {loading ? (
        <div className="guardian-state-box">
          <RefreshCw className="guardian-spin" size={25} />
          <p>Loading students...</p>
        </div>
      ) : error ? (
        <div className="guardian-state-box guardian-error-box">
          <AlertCircle size={27} />
          <p>{error}</p>
          <button className="guardian-primary-button" onClick={fetchChildren}>
            Try Again
          </button>
        </div>
      ) : !children.length ? (
        <div className="guardian-state-box">
          <Users size={30} />
          <h3>No children linked yet</h3>
          <p>Link a student account to view progress reports.</p>
        </div>
      ) : (
        <>
          <div className="guardian-child-selector">
            <label htmlFor="guardian-child-select">Select Student</label>
            <select
              id="guardian-child-select"
              value={selectedChild?._id || ""}
              onChange={e =>
                setSelectedChild(
                  children.find(child => child._id === e.target.value) || null
                )
              }
            >
              {children.map(child => (
                <option key={child._id} value={child._id}>
                  {child.name}
                </option>
              ))}
            </select>
          </div>

          {renderActivityReport()}
        </>
      )}
    </section>
  );

  // Rewards and Achievements section
  const renderAchievements = () => {
    if (loading) {
      return (
        <div className="guardian-state-box">
          <RefreshCw className="guardian-spin" size={25} />
          <p>Loading students...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="guardian-state-box guardian-error-box">
          <AlertCircle size={27} />
          <p>{error}</p>
          <button className="guardian-primary-button" onClick={fetchChildren}>
            Try Again
          </button>
        </div>
      );
    }

    if (!children.length) {
      return (
        <div className="guardian-state-box">
          <Users size={30} />
          <h3>No children linked yet</h3>
          <p>Link a student account to view achievements.</p>
        </div>
      );
    }

    return (
      <section className="guardian-section guardian-page-section">
        <div className="guardian-section-heading">
          <div>
            <h2>Rewards & Achievements</h2>
            <p>
              Celebrate every step in your child's learning journey.
            </p>
          </div>

          <button
            className="guardian-outline-button"
            onClick={() => selectedChild && fetchActivities(selectedChild._id)}
            disabled={activitiesLoading || !selectedChild}
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>

        <div className="guardian-child-selector">
          <label htmlFor="achievement-child-select">Select Student</label>
          <select
            id="achievement-child-select"
            value={selectedChild?._id || ""}
            onChange={e =>
              setSelectedChild(
                children.find(child => child._id === e.target.value) || null
              )
            }
          >
            {children.map(child => (
              <option key={child._id} value={child._id}>
                {child.name}
              </option>
            ))}
          </select>
        </div>

        {!selectedChild ? (
          <div className="guardian-state-box">
            <Users size={30} />
            <h3>No student selected</h3>
          </div>
        ) : activitiesLoading ? (
          <div className="guardian-state-box">
            <RefreshCw className="guardian-spin" size={25} />
            <p>Loading {selectedChild.name}'s achievements...</p>
          </div>
        ) : activitiesError ? (
          <div className="guardian-state-box guardian-error-box">
            <AlertCircle size={27} />
            <p>{activitiesError}</p>
            <button
              className="guardian-primary-button"
              onClick={() => fetchActivities(selectedChild._id)}
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="guardian-achievement-welcome">
              <div className="guardian-achievement-welcome-icon">
                <Trophy size={38} />
              </div>
              <div>
                <span>CELEBRATING PROGRESS</span>
                <h2>Well done, {selectedChild.name}!</h2>
                <p>
                  Every activity is a new opportunity to explore, learn and grow.
                </p>
              </div>
            </div>

            <div className="guardian-achievement-summary">
              <div className="guardian-achievement-summary-card">
                <div className="guardian-achievement-summary-icon">
                  <Award size={23} />
                </div>
                <div>
                  <p>Badges Earned</p>
                  <h3>{earnedAchievements.length}/{achievementList.length}</h3>
                </div>
              </div>

              <div className="guardian-achievement-summary-card">
                <div className="guardian-achievement-summary-icon">
                  <Gamepad2 size={23} />
                </div>
                <div>
                  <p>Activities Completed</p>
                  <h3>{completed.length}</h3>
                </div>
              </div>

              <div className="guardian-achievement-summary-card">
                <div className="guardian-achievement-summary-icon">
                  <Target size={23} />
                </div>
                <div>
                  <p>Average Accuracy</p>
                  <h3>{averageAccuracy}%</h3>
                </div>
              </div>
            </div>

            <div className="guardian-achievement-panel">
              <div className="guardian-section-heading">
                <div>
                  <h2>Achievement Badges</h2>
                  <p>Badges are earned by completing learning activities.</p>
                </div>
                <span className="guardian-badge-count">
                  {earnedAchievements.length} Earned
                </span>
              </div>

              <div className="guardian-badges-grid">
                {achievementList.map(badge => {
                  const Icon = badge.icon;

                  return (
                    <article
                      className={`guardian-badge-card ${
                        badge.earned ? "earned" : "locked"
                      }`}
                      key={badge.id}
                    >
                      <div className="guardian-badge-icon">
                        {badge.earned
                          ? <Icon size={28} />
                          : <LockKeyhole size={25} />}
                      </div>

                      <div className="guardian-badge-details">
                        <span className="guardian-badge-status">
                          {badge.earned ? "UNLOCKED" : "IN PROGRESS"}
                        </span>
                        <h3>{badge.title}</h3>
                        <p>{badge.description}</p>

                        {badge.id === "accuracy-star" ? (
                          <div className="guardian-badge-progress-text">
                            {Math.min(completed.length, 5)}/5 activities
                            {completed.length >= 5
                              ? ` · ${averageAccuracy}% average accuracy`
                              : ""}
                          </div>
                        ) : (
                          <div className="guardian-badge-progress-text">
                            {badge.progress}/{badge.target} completed
                          </div>
                        )}

                        <div className="guardian-badge-progress-track">
                          <div
                            className="guardian-badge-progress-fill"
                            style={{
                              width: `${
                                badge.id === "accuracy-star"
                                  ? Math.min(
                                      100,
                                      (Math.min(completed.length, 5) / 5) * 100
                                    )
                                  : (badge.progress / badge.target) * 100
                              }%`
                            }}
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="guardian-achievement-panel">
              <div className="guardian-section-heading">
                <div>
                  <h2>Learning Progress</h2>
                  <p>Completed activities across both learning modes.</p>
                </div>
              </div>

              <div className="guardian-progress-graph">
                <div className="guardian-progress-graph-item">
                  <div className="guardian-progress-graph-heading">
                    <span>
                      <Target size={17} />
                      Focus Activities
                    </span>
                    <strong>{focusActivities.length}</strong>
                  </div>

                  <div className="guardian-graph-track">
                    <div
                      className="guardian-graph-fill focus-fill"
                      style={{
                        width: `${
                          completed.length
                            ? (focusActivities.length / completed.length) * 100
                            : 0
                        }%`
                      }}
                    />
                  </div>

                  <p>
                    {completed.length
                      ? Math.round(
                          (focusActivities.length / completed.length) * 100
                        )
                      : 0}% of completed activities
                  </p>
                </div>

                <div className="guardian-progress-graph-item">
                  <div className="guardian-progress-graph-heading">
                    <span>
                      <BookOpen size={17} />
                      General Learning
                    </span>
                    <strong>{learningActivities.length}</strong>
                  </div>

                  <div className="guardian-graph-track">
                    <div
                      className="guardian-graph-fill learning-fill"
                      style={{
                        width: `${
                          completed.length
                            ? (learningActivities.length / completed.length) * 100
                            : 0
                        }%`
                      }}
                    />
                  </div>

                  <p>
                    {completed.length
                      ? Math.round(
                          (learningActivities.length / completed.length) * 100
                        )
                      : 0}% of completed activities
                  </p>
                </div>

                <div className="guardian-progress-graph-item">
                  <div className="guardian-progress-graph-heading">
                    <span>
                      <Star size={17} />
                      Average Accuracy
                    </span>
                    <strong>{averageAccuracy}%</strong>
                  </div>

                  <div className="guardian-graph-track">
                    <div
                      className="guardian-graph-fill accuracy-fill"
                      style={{ width: `${averageAccuracy}%` }}
                    />
                  </div>

                  <p>Average across completed activities</p>
                </div>
              </div>
            </div>

            <div className="guardian-achievement-panel guardian-chat-panel">
              <div className="guardian-section-heading">
                <div>
                  <h2>
                    <MessageCircle size={19} />
                    Learning Journey
                  </h2>
                  <p>
                    A timeline of {selectedChild.name}'s recent activities.
                  </p>
                </div>
              </div>

              {!recentActivities.length ? (
                <div className="guardian-chat-empty">
                  <div className="guardian-chat-empty-icon">
                    <Sparkles size={28} />
                  </div>
                  <h3>The learning journey starts here!</h3>
                  <p>
                    When {selectedChild.name} completes an activity, the
                    updates will appear here.
                  </p>
                </div>
              ) : (
                <div className="guardian-chat-timeline">
                  {recentActivities.map((activity, index) => {
                    const isCompleted = activity.status === "completed";
                    const isFocus = activity.activityType === "focus";

                    return (
                      <div
                        className="guardian-chat-message"
                        key={activity._id}
                      >
                        <div className="guardian-chat-avatar">
                          {isFocus
                            ? <Target size={17} />
                            : <BookOpen size={17} />}
                        </div>

                        <div className="guardian-chat-content">
                          <div className="guardian-chat-meta">
                            <strong>
                              {isFocus ? "Focus Adventure" : "Learning Adventure"}
                            </strong>
                            <span>{formatDate(activity.createdAt)}</span>
                          </div>

                          <div className="guardian-chat-bubble">
                            <p>
                              {isCompleted
                                ? `Completed ${activity.activityName}!`
                                : `Tried ${activity.activityName}.`}
                            </p>

                            {activity.subject && (
                              <span className="guardian-chat-topic">
                                {activity.subject}
                                {activity.topic ? ` · ${activity.topic}` : ""}
                              </span>
                            )}

                            {isCompleted && (
                              <div className="guardian-chat-result">
                                <span>
                                  <CheckCircle2 size={14} />
                                  {activity.score}/{activity.totalQuestions} correct
                                </span>
                                <strong>
                                  {Number(activity.accuracy) || 0}% accuracy
                                </strong>
                              </div>
                            )}
                          </div>
                        </div>

                        {index === 0 && (
                          <span className="guardian-chat-latest">LATEST</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    );
  };

  const renderLearningOverview = () => {
    if (loading) {
      return (
        <div className="guardian-state-box">
          <RefreshCw className="guardian-spin" size={25} />
          <p>Loading students...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="guardian-state-box guardian-error-box">
          <AlertCircle size={27} />
          <p>{error}</p>
          <button className="guardian-primary-button" onClick={fetchChildren}>
            Try Again
          </button>
        </div>
      );
    }

    if (!children.length) {
      return (
        <div className="guardian-state-box">
          <Users size={30} />
          <h3>No children linked yet</h3>
          <p>Link a student account to view the Learning Overview.</p>
        </div>
      );
    }

    return (
      <section className="guardian-section guardian-page-section">
        <div className="guardian-section-heading">
          <div>
            <h2>Learning Overview</h2>
            <p>Explore your child's Focus and General Learning progress.</p>
          </div>

          <button
            className="guardian-outline-button"
            onClick={() => selectedChild && fetchActivities(selectedChild._id)}
            disabled={activitiesLoading || !selectedChild}
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>

        <div className="guardian-child-selector">
          <label htmlFor="learning-child-select">Select Student</label>

          <select
            id="learning-child-select"
            value={selectedChild?._id || ""}
            onChange={e =>
              setSelectedChild(
                children.find(child => child._id === e.target.value) || null
              )
            }
          >
            {children.map(child => (
              <option key={child._id} value={child._id}>
                {child.name}
              </option>
            ))}
          </select>
        </div>

        {!selectedChild ? (
          <div className="guardian-state-box">
            <Users size={30} />
            <h3>No student selected</h3>
          </div>
        ) : activitiesLoading ? (
          <div className="guardian-state-box">
            <RefreshCw className="guardian-spin" size={25} />
            <p>Loading {selectedChild.name}'s learning data...</p>
          </div>
        ) : activitiesError ? (
          <div className="guardian-state-box guardian-error-box">
            <AlertCircle size={27} />
            <p>{activitiesError}</p>
            <button
              className="guardian-primary-button"
              onClick={() => fetchActivities(selectedChild._id)}
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="guardian-learning-welcome">
              <div className="guardian-learning-welcome-icon">
                <BookOpen size={35} />
              </div>
              <div>
                <span>LEARNING OVERVIEW</span>
                <h2>{selectedChild.name}'s Learning Journey</h2>
                <p>
                  Track Focus and General Learning progress through clear,
                  subject-wise charts.
                </p>
              </div>
            </div>

            <div className="guardian-learning-summary">
              <div className="guardian-learning-summary-card">
                <div className="guardian-learning-summary-icon">
                  <Target size={23} />
                </div>
                <div>
                  <p>Focus Activities</p>
                  <h3>{focusActivities.length}</h3>
                  <span>{focusAverageAccuracy}% average accuracy</span>
                </div>
              </div>

              <div className="guardian-learning-summary-card">
                <div className="guardian-learning-summary-icon">
                  <BookOpen size={23} />
                </div>
                <div>
                  <p>General Learning Activities</p>
                  <h3>{learningActivities.length}</h3>
                  <span>{learningAverageAccuracy}% average accuracy</span>
                </div>
              </div>

              <div className="guardian-learning-summary-card">
                <div className="guardian-learning-summary-icon">
                  <Clock3 size={23} />
                </div>
                <div>
                  <p>Total Learning Time</p>
                  <h3>{formatDuration(totalSeconds)}</h3>
                  <span>
                    Focus: {formatDuration(focusTotalSeconds)} · General:{" "}
                    {formatDuration(learningTotalSeconds)}
                  </span>
                </div>
              </div>
            </div>

            <div className="guardian-chart-panel">
              <div className="guardian-chart-panel-heading">
                <div>
                  <span>FOCUS ACTIVITIES</span>
                  <h2>Subject-wise Completed Activities</h2>
                  <p>
                    Number of Focus activities completed in each subject.
                  </p>
                </div>
              </div>

              {focusChartData.length ? (
                <div className="guardian-chart-box">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={focusChartData}>
                      <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke="#e5eaf0"
                      />
                      <XAxis
                        dataKey="subject"
                        tick={{ fill: "#142B4A", fontSize: 11 }}
                        axisLine={{ stroke: "#e5eaf0" }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: "#758399", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: "#fff8d9" }}
                        contentStyle={{
                          background: "#ffffff",
                          border: "1px solid #e5eaf0",
                          borderRadius: "10px",
                          fontSize: "12px",
                          color: "#142B4A"
                        }}
                      />
                      <Bar
                        dataKey="activities"
                        name="Completed Activities"
                        fill="#142B4A"
                        radius={[6, 6, 0, 0]}
                        barSize={34}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="guardian-chart-empty">
                  <Target size={30} />
                  <h3>No Focus activities yet</h3>
                  <p>
                    Focus activity progress will appear after{" "}
                    {selectedChild.name} completes Focus activities.
                  </p>
                </div>
              )}
            </div>

            <div className="guardian-chart-panel">
              <div className="guardian-chart-panel-heading">
                <div>
                  <span>FOCUS ACTIVITIES</span>
                  <h2>Subject-wise Average Accuracy</h2>
                  <p>
                    Average accuracy achieved in each Focus subject.
                  </p>
                </div>
              </div>

              {focusChartData.length ? (
                <div className="guardian-chart-box">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={focusChartData}>
                      <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke="#e5eaf0"
                      />
                      <XAxis
                        dataKey="subject"
                        tick={{ fill: "#142B4A", fontSize: 11 }}
                        axisLine={{ stroke: "#e5eaf0" }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fill: "#758399", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: "#fff8d9" }}
                        formatter={value => [`${value}%`, "Average Accuracy"]}
                        contentStyle={{
                          background: "#ffffff",
                          border: "1px solid #e5eaf0",
                          borderRadius: "10px",
                          fontSize: "12px",
                          color: "#142B4A"
                        }}
                      />
                      <Bar
                        dataKey="accuracy"
                        name="Average Accuracy"
                        fill="#FFD93D"
                        radius={[6, 6, 0, 0]}
                        barSize={34}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="guardian-chart-empty">
                  <Target size={30} />
                  <h3>No Focus accuracy data yet</h3>
                  <p>
                    Accuracy details will appear after Focus activities are
                    completed.
                  </p>
                </div>
              )}
            </div>

            <div className="guardian-chart-panel">
              <div className="guardian-chart-panel-heading">
                <div>
                  <span>GENERAL LEARNING</span>
                  <h2>Subject-wise Completed Activities</h2>
                  <p>
                    Number of General Learning activities completed in each
                    subject.
                  </p>
                </div>
              </div>

              {learningChartData.length ? (
                <div className="guardian-chart-box">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={learningChartData}>
                      <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke="#e5eaf0"
                      />
                      <XAxis
                        dataKey="subject"
                        tick={{ fill: "#142B4A", fontSize: 11 }}
                        axisLine={{ stroke: "#e5eaf0" }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: "#758399", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: "#fff8d9" }}
                        contentStyle={{
                          background: "#ffffff",
                          border: "1px solid #e5eaf0",
                          borderRadius: "10px",
                          fontSize: "12px",
                          color: "#142B4A"
                        }}
                      />
                      <Bar
                        dataKey="activities"
                        name="Completed Activities"
                        fill="#142B4A"
                        radius={[6, 6, 0, 0]}
                        barSize={34}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="guardian-chart-empty">
                  <BookOpen size={30} />
                  <h3>No General Learning activities yet</h3>
                  <p>
                    General Learning progress will appear after{" "}
                    {selectedChild.name} completes learning activities.
                  </p>
                </div>
              )}
            </div>

            <div className="guardian-chart-panel">
              <div className="guardian-chart-panel-heading">
                <div>
                  <span>GENERAL LEARNING</span>
                  <h2>Subject-wise Average Accuracy</h2>
                  <p>
                    Average accuracy achieved in each General Learning subject.
                  </p>
                </div>
              </div>

              {learningChartData.length ? (
                <div className="guardian-chart-box">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={learningChartData}>
                      <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke="#e5eaf0"
                      />
                      <XAxis
                        dataKey="subject"
                        tick={{ fill: "#142B4A", fontSize: 11 }}
                        axisLine={{ stroke: "#e5eaf0" }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fill: "#758399", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: "#fff8d9" }}
                        formatter={value => [`${value}%`, "Average Accuracy"]}
                        contentStyle={{
                          background: "#ffffff",
                          border: "1px solid #e5eaf0",
                          borderRadius: "10px",
                          fontSize: "12px",
                          color: "#142B4A"
                        }}
                      />
                      <Bar
                        dataKey="accuracy"
                        name="Average Accuracy"
                        fill="#FFD93D"
                        radius={[6, 6, 0, 0]}
                        barSize={34}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="guardian-chart-empty">
                  <BookOpen size={30} />
                  <h3>No General Learning accuracy data yet</h3>
                  <p>
                    Accuracy details will appear after General Learning
                    activities are completed.
                  </p>
                </div>
              )}
            </div>

            <div className="guardian-achievement-panel">
              <div className="guardian-section-heading">
                <div>
                  <h2>Recent Learning Activities</h2>
                  <p>
                    Recently completed Focus and General Learning activities for{" "}
                    {selectedChild.name}.
                  </p>
                </div>
              </div>

              {!completed.length ? (
                <div className="guardian-chat-empty">
                  <Sparkles size={30} />
                  <h3>No learning activities yet</h3>
                  <p>Completed activities will appear here.</p>
                </div>
              ) : (
                <div className="guardian-activity-list">
                  {completed
                    .slice()
                    .sort(
                      (a, b) =>
                        new Date(b.createdAt) - new Date(a.createdAt)
                    )
                    .slice(0, 10)
                    .map(activity => (
                      <article
                        className="guardian-activity-card"
                        key={activity._id}
                      >
                        <div className="guardian-activity-icon">
                          {activity.activityType === "focus"
                            ? <Target size={20} />
                            : <BookOpen size={20} />}
                        </div>

                        <div className="guardian-activity-main">
                          <h3>{activity.activityName}</h3>
                          <p>
                            {activity.activityType === "focus"
                              ? "Focus Activity"
                              : "General Learning"}
                            {activity.subject ? ` · ${activity.subject}` : ""}
                            {activity.topic ? ` · ${activity.topic}` : ""}
                          </p>

                          <span className="guardian-activity-date">
                            <CalendarDays size={13} />
                            {formatDate(activity.createdAt)}
                          </span>
                        </div>

                        <div className="guardian-activity-result">
                          <strong>
                            {activity.score}/{activity.totalQuestions}
                          </strong>
                          <span>
                            {Number(activity.accuracy) || 0}% accuracy
                          </span>
                          <small>
                            {formatDuration(activity.durationSeconds)}
                          </small>
                        </div>
                      </article>
                    ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    );
  };

  const renderSection = () => {
    if (activeSection === "dashboard") {
      return (
        <>
          <section className="guardian-welcome">
            <div className="guardian-welcome-text">
              <div className="guardian-welcome-tag">
                <Sparkles size={14} />
                YOUR FAMILY LEARNING SPACE
              </div>

              <h1>Hello, {firstName}!</h1>

              <p>
                Welcome to your PlayAble dashboard. Stay connected with your
                child's learning journey and celebrate every achievement.
              </p>

              <button
                className="guardian-welcome-button"
                onClick={() => changeSection("children")}
              >
                View My Children
                <ChevronRight size={17} />
              </button>
            </div>

            <div className="guardian-welcome-art">
              <GraduationCap size={78} />
            </div>
          </section>

          <section className="guardian-stats">
            <div className="guardian-stat-card">
              <div className="guardian-stat-icon">
                <Users size={23} />
              </div>
              <div>
                <p>Linked Children</p>
                <h2>{loading ? "..." : children.length}</h2>
              </div>
            </div>

            <div className="guardian-stat-card">
              <div className="guardian-stat-icon">
                <ShieldCheck size={23} />
              </div>
              <div>
                <p>Account Status</p>
                <h2>Active</h2>
              </div>
            </div>

            <div className="guardian-stat-card">
              <div className="guardian-stat-icon">
                <GraduationCap size={23} />
              </div>
              <div>
                <p>Your Role</p>
                <h2>Guardian</h2>
              </div>
            </div>
          </section>

          <section className="guardian-section">
            <div className="guardian-section-heading">
              <div>
                <h2>My Children</h2>
                <p>Students connected to your account</p>
              </div>

              <button
                className="guardian-outline-button"
                onClick={() => changeSection("children")}
              >
                View All
                <ChevronRight size={15} />
              </button>
            </div>

            {renderChildren()}
          </section>
        </>
      );
    }

    if (activeSection === "children") {
      return (
        <section className="guardian-section guardian-page-section">
          <div className="guardian-section-heading">
            <div>
              <h2>My Children</h2>
              <p>View all students linked to your account</p>
            </div>

            <button
              className="guardian-outline-button"
              onClick={fetchChildren}
              disabled={loading}
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          {renderChildren()}
        </section>
      );
    }

    if (activeSection === "progress") return renderProgress();

    if (activeSection === "learning") return renderLearningOverview();

    if (activeSection === "achievements") return renderAchievements();

    return null;
  };

  const currentTitle =
    navItems.find(item => item.id === activeSection)?.label || "Dashboard";

  return (
    <div className="guardian-app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&display=swap');

        .guardian-app{--navy:#142B4A;--navy-light:#203e63;--yellow:#FFD93D;--yellow-soft:#fff8d9;--page:#f5f7fa;--text:#24344a;--muted:#758399;--border:#e5eaf0;min-height:100vh;display:flex;background:var(--page);color:var(--text);font-family:'DM Sans',sans-serif}
        .guardian-app *{box-sizing:border-box}
        .guardian-sidebar{width:255px;background:var(--navy);color:white;padding:26px 17px;display:flex;flex-direction:column;position:fixed;inset:0 auto 0 0;z-index:20;transition:transform .3s}
        .guardian-brand{display:flex;align-items:center;gap:11px;padding:0 10px;margin-bottom:42px}
        .guardian-brand-icon{width:43px;height:43px;border-radius:13px;display:grid;place-items:center;background:var(--yellow);color:var(--navy)}
        .guardian-brand-name{font:800 25px Outfit,sans-serif;color:white}
        .guardian-brand-name span{color:var(--yellow)}
        .guardian-nav-label{padding:0 13px;margin-bottom:13px;color:#aebbd0;font-size:10px;font-weight:800;letter-spacing:1.5px}
        .guardian-nav{display:flex;flex-direction:column;gap:7px}
        .guardian-nav-item{width:100%;display:flex;align-items:center;gap:13px;padding:13px 14px;background:transparent;border:1px solid transparent;color:#d1dbea;border-radius:11px;font-size:13px;font-weight:600;text-align:left;cursor:pointer}
        .guardian-nav-item.active{color:var(--navy);background:var(--yellow);font-weight:800}
        .guardian-nav-item:hover:not(.active){background:#ffffff16;color:white}
        .guardian-sidebar-bottom{margin-top:auto}
        .guardian-help-card{background:#ffffff12;border:1px solid #ffffff20;padding:16px;border-radius:14px;margin-bottom:17px}
        .guardian-help-card svg{color:var(--yellow)}
        .guardian-help-card h4{font-size:13px;margin:10px 0 5px}
        .guardian-help-card p{font-size:11px;line-height:1.6;color:#c5d0df;margin:0}
        .guardian-logout{width:100%;display:flex;align-items:center;gap:12px;padding:13px 14px;border:1px solid #ffffff30;border-radius:11px;background:#ffffff12;color:white;font-size:13px;font-weight:700;cursor:pointer}
        .guardian-main{margin-left:255px;width:calc(100% - 255px);min-height:100vh}
        .guardian-topbar{height:78px;background:white;border-bottom:1px solid var(--border);padding:0 36px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:10}
        .guardian-topbar-left{display:flex;align-items:center;gap:13px}
        .guardian-page-heading{font:700 20px Outfit,sans-serif;color:var(--navy)}
        .guardian-page-subtitle{font-size:11px;color:var(--muted);margin-top:3px}
        .guardian-profile{display:flex;align-items:center;gap:10px;background:transparent;border:0;padding:0;cursor:pointer}
        .guardian-profile-avatar{width:39px;height:39px;display:grid;place-items:center;border-radius:12px;background:var(--yellow);color:var(--navy);font-size:15px;font-weight:800}
        .guardian-profile-name{font-size:12px;font-weight:700;color:var(--navy)}
        .guardian-profile-role{color:var(--muted);font-size:10px;margin-top:3px}
        .guardian-content{max-width:1450px;margin:auto;padding:34px 36px 50px}
        .guardian-welcome{min-height:225px;padding:34px 38px;border-radius:19px;background:var(--navy);color:white;display:flex;align-items:center;justify-content:space-between;position:relative;overflow:hidden}
        .guardian-welcome-text{position:relative;z-index:2}
        .guardian-welcome-tag{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;background:#ffffff18;border:1px solid #ffffff35;border-radius:30px;font-size:10px;font-weight:700;margin-bottom:15px}
        .guardian-welcome-tag svg{color:var(--yellow)}
        .guardian-welcome h1{font:700 clamp(26px,3vw,34px) Outfit,sans-serif;margin:0 0 10px}
        .guardian-welcome p{color:#dce5f0;font-size:13px;line-height:1.8;max-width:490px;margin:0}
        .guardian-welcome-button{margin-top:19px;padding:10px 15px;display:inline-flex;align-items:center;gap:8px;border:0;border-radius:9px;background:var(--yellow);color:var(--navy);font-size:12px;font-weight:800;cursor:pointer}
        .guardian-welcome-art{width:135px;height:135px;border-radius:35px;background:#ffffff12;border:1px solid #ffffff30;display:grid;place-items:center;margin-right:35px;color:var(--yellow)}
        .guardian-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:17px;margin-top:23px}
        .guardian-stat-card,.guardian-report-stat{background:white;border:1px solid var(--border);padding:21px;border-radius:15px;display:flex;align-items:center;gap:14px}
        .guardian-stat-icon{width:47px;height:47px;border-radius:13px;display:grid;place-items:center;flex-shrink:0;color:var(--navy);background:var(--yellow-soft)}
        .guardian-stat-card p,.guardian-report-stat p{font-size:11px;color:var(--muted);margin:0 0 6px}
        .guardian-stat-card h2,.guardian-report-stat h3{font:700 21px Outfit,sans-serif;color:var(--navy);margin:0}
        .guardian-section{margin-top:34px}
        .guardian-page-section{margin-top:0}
        .guardian-section-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
        .guardian-section-heading h2{font:700 21px Outfit,sans-serif;color:var(--navy);margin:0}
        .guardian-section-heading p{color:var(--muted);font-size:11px;margin:5px 0 0}
        .guardian-outline-button{display:inline-flex;align-items:center;gap:7px;padding:10px 13px;background:white;border:1px solid var(--border);color:var(--navy);border-radius:9px;font-size:11px;font-weight:700;cursor:pointer}
        .guardian-outline-button:disabled{opacity:.5;cursor:not-allowed}
        .guardian-children-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}
        .guardian-child-card{background:white;border:1px solid var(--border);border-radius:16px;padding:22px;border-top:4px solid var(--yellow)}
        .guardian-child-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:17px}
        .guardian-child-avatar{width:55px;height:55px;display:grid;place-items:center;border-radius:16px;background:var(--yellow);color:var(--navy);font:800 22px Outfit,sans-serif}
        .guardian-child-role{color:var(--navy);font-size:10px;font-weight:700;background:#eef2f7;padding:7px 10px;border-radius:20px}
        .guardian-child-card h3{font:700 18px Outfit,sans-serif;color:var(--navy);margin:0 0 10px}
        .guardian-child-email{display:flex;align-items:flex-start;gap:7px;color:var(--muted);font-size:11px;overflow-wrap:anywhere}
        .guardian-child-footer{border-top:1px solid var(--border);margin-top:19px;padding-top:14px;display:flex;justify-content:space-between;align-items:center;gap:8px}
        .guardian-status{display:inline-flex;align-items:center;gap:6px;color:#285b43;background:#edf7ef;padding:7px 10px;border-radius:20px;font-size:10px;font-weight:700;text-transform:capitalize}
        .guardian-status-dot{width:6px;height:6px;background:#3c8b5d;border-radius:50%}
        .guardian-child-id{color:#9aa5b5;font-size:10px}
        .guardian-child-report-button{width:100%;margin-top:17px;padding:10px;border:1px solid var(--yellow);border-radius:9px;background:var(--yellow-soft);color:var(--navy);display:flex;align-items:center;justify-content:center;gap:7px;font-size:11px;font-weight:800;cursor:pointer}
        .guardian-state-box{padding:35px 20px;text-align:center;background:white;border:1px solid var(--border);border-radius:15px;color:var(--muted);font-size:13px}
        .guardian-state-box h3{color:var(--navy);margin-bottom:5px}
        .guardian-state-box p{line-height:1.6}
        .guardian-error-box{color:#a33b3b}
        .guardian-primary-button{margin-top:10px;padding:10px 16px;display:inline-flex;align-items:center;gap:8px;border:0;border-radius:9px;background:var(--navy);color:white;font-size:12px;font-weight:700;cursor:pointer}
        .guardian-footer{text-align:center;color:#98a3b3;font-size:10px;padding:35px 10px 10px}
        .guardian-mobile-menu{display:none;width:38px;height:38px;border:1px solid var(--border);border-radius:9px;background:white;color:var(--navy);place-items:center;cursor:pointer}
        .guardian-sidebar-overlay{display:none}
        .guardian-profile-overlay,.guardian-modal-overlay{position:fixed;inset:0;background:#101e32a8;display:grid;place-items:center;padding:20px;z-index:90}
        .guardian-profile-modal,.guardian-modal{width:100%;max-width:390px;background:white;border-radius:18px;padding:30px;text-align:center;position:relative;box-shadow:0 20px 70px #00000030}
        .guardian-profile-close{position:absolute;top:15px;right:15px;width:34px;height:34px;border:1px solid var(--border);border-radius:9px;background:white;color:var(--navy);display:grid;place-items:center;cursor:pointer}
        .guardian-profile-large-avatar{width:75px;height:75px;margin:5px auto 15px;border-radius:22px;background:var(--yellow);color:var(--navy);display:grid;place-items:center;font-size:30px;font-weight:800}
        .guardian-profile-modal h2,.guardian-modal h2{color:var(--navy);font-family:Outfit,sans-serif;margin:0 0 6px}
        .guardian-profile-email{color:var(--muted);font-size:12px;overflow-wrap:anywhere}
        .guardian-profile-details{margin:22px 0;padding:15px;background:var(--page);border-radius:12px;text-align:left}
        .guardian-profile-details div{display:flex;justify-content:space-between;gap:12px;padding:10px 0;font-size:12px}
        .guardian-profile-details div+div{border-top:1px solid var(--border)}
        .guardian-profile-details span{color:var(--muted)}
        .guardian-profile-details strong{color:var(--navy)}
        .guardian-profile-password-button,.guardian-profile-logout-button{width:100%;padding:12px;margin-top:10px;border-radius:9px;display:flex;justify-content:center;align-items:center;gap:9px;font-weight:700;font-size:12px;cursor:pointer}
        .guardian-profile-password-button{background:var(--yellow);color:var(--navy);border:1px solid var(--yellow)}
        .guardian-profile-logout-button{background:white;color:var(--navy);border:1px solid var(--border)}
        .guardian-modal-overlay{z-index:100}
        .guardian-modal{padding:28px}
        .guardian-modal-icon{width:61px;height:61px;margin:0 auto 16px;display:grid;place-items:center;border-radius:18px;background:var(--yellow-soft);color:var(--navy)}
        .guardian-modal h2{font-size:22px;margin:0 0 9px}
        .guardian-modal p{font-size:13px;color:var(--muted);line-height:1.7;margin:0}
        .guardian-modal-actions{display:flex;gap:11px;margin-top:24px}
        .guardian-modal-actions button{flex:1;padding:12px;border-radius:9px;font-size:13px;font-weight:800;cursor:pointer}
        .guardian-modal-no{background:white;color:var(--navy);border:1px solid var(--border)}
        .guardian-modal-yes{background:var(--yellow);color:var(--navy);border:1px solid var(--yellow)}
        .guardian-report-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin:18px 0 24px}
        .guardian-report-stat{padding:17px}
        .guardian-child-selector{display:flex;align-items:center;gap:13px;margin:15px 0 20px;padding:16px;background:white;border:1px solid var(--border);border-radius:12px}
        .guardian-child-selector label{font-size:12px;font-weight:700;color:var(--navy)}
        .guardian-child-selector select{min-width:190px;padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:white;color:var(--navy);font:inherit;font-size:12px}
        .guardian-activity-panel{background:white;border:1px solid var(--border);border-radius:15px;padding:22px;margin-top:20px}
        .guardian-activity-list{display:flex;flex-direction:column;gap:12px}
        .guardian-activity-card{display:flex;align-items:center;gap:15px;padding:16px;border:1px solid var(--border);border-radius:12px}
        .guardian-activity-icon{width:43px;height:43px;flex-shrink:0;display:grid;place-items:center;background:var(--yellow-soft);color:var(--navy);border-radius:12px}
        .guardian-activity-main{flex:1;min-width:0}
        .guardian-activity-main h3{font:700 14px Outfit,sans-serif;color:var(--navy);margin:0 0 5px}
        .guardian-activity-main p{font-size:11px;color:var(--muted);margin:0 0 7px}
        .guardian-activity-date{display:flex;align-items:center;gap:5px;color:#929eae;font-size:10px}
        .guardian-activity-result{display:flex;flex-direction:column;align-items:flex-end;gap:3px;white-space:nowrap}
        .guardian-activity-result strong{font-size:14px;color:var(--navy)}
        .guardian-activity-result span,.guardian-activity-result small{font-size:10px;color:var(--muted)}
        .guardian-activity-status{font-size:10px;font-weight:700;text-transform:capitalize;padding:6px 9px;border-radius:20px}
        .guardian-activity-status.completed{background:#edf7ef;color:#285b43}
        .guardian-activity-status.skipped{background:#f1f2f4;color:#667085}

        /* Rewards and Achievements */
        .guardian-achievement-welcome{display:flex;align-items:center;gap:20px;padding:25px 28px;border-radius:17px;background:var(--navy);color:white;margin:20px 0}
        .guardian-achievement-welcome-icon{width:70px;height:70px;flex-shrink:0;border-radius:20px;background:#ffffff16;color:var(--yellow);display:grid;place-items:center}
        .guardian-achievement-welcome span{font-size:10px;letter-spacing:1.3px;font-weight:800;color:var(--yellow)}
        .guardian-achievement-welcome h2{font:700 23px Outfit,sans-serif;margin:7px 0}
        .guardian-achievement-welcome p{font-size:12px;color:#dce5f0;margin:0;line-height:1.7}
        .guardian-achievement-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin-bottom:22px}
        .guardian-achievement-summary-card{display:flex;align-items:center;gap:13px;background:white;border:1px solid var(--border);border-radius:14px;padding:18px}
        .guardian-achievement-summary-icon{width:45px;height:45px;flex-shrink:0;display:grid;place-items:center;border-radius:13px;background:var(--yellow-soft);color:var(--navy)}
        .guardian-achievement-summary-card p{margin:0 0 5px;color:var(--muted);font-size:11px}
        .guardian-achievement-summary-card h3{margin:0;color:var(--navy);font:700 21px Outfit,sans-serif}
        .guardian-achievement-panel{background:white;border:1px solid var(--border);border-radius:15px;padding:22px;margin-bottom:20px}
        .guardian-badge-count{font-size:11px;font-weight:800;color:var(--navy);background:var(--yellow-soft);padding:8px 12px;border-radius:20px;white-space:nowrap}
        .guardian-badges-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
        .guardian-badge-card{display:flex;gap:14px;padding:17px;border:1px solid var(--border);border-radius:13px;min-width:0}
        .guardian-badge-card.earned{background:#fffdf4;border-color:#f2df8b}
        .guardian-badge-card.locked{background:#fafbfc}
        .guardian-badge-icon{width:53px;height:53px;flex-shrink:0;border-radius:15px;display:grid;place-items:center;background:#f0f2f5;color:#a1aab7}
        .guardian-badge-card.earned .guardian-badge-icon{background:var(--yellow);color:var(--navy)}
        .guardian-badge-details{flex:1;min-width:0}
        .guardian-badge-status{font-size:9px;font-weight:800;letter-spacing:1px;color:#929eae}
        .guardian-badge-card.earned .guardian-badge-status{color:#967100}
        .guardian-badge-details h3{font:700 15px Outfit,sans-serif;color:var(--navy);margin:5px 0}
        .guardian-badge-details p{font-size:11px;line-height:1.5;color:var(--muted);margin:0 0 9px}
        .guardian-badge-progress-text{font-size:10px;color:var(--muted);margin-bottom:7px}
        .guardian-badge-progress-track,.guardian-graph-track{height:7px;background:#edf0f4;border-radius:20px;overflow:hidden}
        .guardian-badge-progress-fill{height:100%;background:var(--yellow);border-radius:20px;transition:width .3s}
        .guardian-progress-graph{display:grid;grid-template-columns:1fr;gap:22px}
        .guardian-progress-graph-item{min-width:0}
        .guardian-progress-graph-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
        .guardian-progress-graph-heading span{display:flex;align-items:center;gap:9px;color:var(--navy);font-size:12px;font-weight:700}
        .guardian-progress-graph-heading strong{font:700 16px Outfit,sans-serif;color:var(--navy)}
        .guardian-graph-track{height:12px}
        .guardian-graph-fill{height:100%;border-radius:20px;transition:width .3s}
        .focus-fill{background:#f2c94c}
        .learning-fill{background:#6b9bd2}
        .accuracy-fill{background:#65b98a}
        .guardian-progress-graph-item p{font-size:10px;color:var(--muted);margin:7px 0 0}
        .guardian-chat-panel .guardian-section-heading h2{display:flex;align-items:center;gap:9px}
        .guardian-chat-timeline{display:flex;flex-direction:column;gap:19px}
        .guardian-chat-message{display:flex;align-items:flex-start;gap:12px;position:relative}
        .guardian-chat-avatar{width:37px;height:37px;flex-shrink:0;display:grid;place-items:center;border-radius:12px;background:var(--yellow-soft);color:var(--navy)}
        .guardian-chat-content{flex:1;min-width:0}
        .guardian-chat-meta{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:7px}
        .guardian-chat-meta strong{font-size:11px;color:var(--navy)}
        .guardian-chat-meta span{font-size:10px;color:#929eae}
        .guardian-chat-bubble{background:#f5f7fa;border:1px solid var(--border);border-radius:4px 13px 13px 13px;padding:13px 15px}
        .guardian-chat-bubble p{font-size:12px;color:var(--text);line-height:1.6;margin:0}
        .guardian-chat-topic{display:inline-block;font-size:10px;color:var(--muted);margin-top:5px}
        .guardian-chat-result{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--border);padding-top:9px;margin-top:10px}
        .guardian-chat-result span{display:flex;align-items:center;gap:5px;font-size:10px;color:#397a55}
        .guardian-chat-result strong{font-size:10px;color:var(--navy)}
        .guardian-chat-latest{font-size:8px;letter-spacing:.8px;font-weight:800;color:#8b6b00;background:var(--yellow-soft);padding:5px 7px;border-radius:10px;white-space:nowrap}
        .guardian-chat-empty{text-align:center;padding:35px 15px}
        .guardian-chat-empty-icon{width:58px;height:58px;margin:0 auto 13px;display:grid;place-items:center;border-radius:18px;background:var(--yellow-soft);color:var(--navy)}
        .guardian-chat-empty h3{font:700 16px Outfit,sans-serif;color:var(--navy);margin:0 0 7px}
        .guardian-chat-empty p{max-width:380px;margin:auto;color:var(--muted);font-size:11px;line-height:1.7}

        /* Learning Overview */
        .guardian-learning-welcome{
          display:flex;
          align-items:center;
          gap:18px;
          padding:24px;
          margin:20px 0;
          border-radius:16px;
          background:var(--navy);
          color:white;
        }

        .guardian-learning-welcome-icon{
          width:65px;
          height:65px;
          flex-shrink:0;
          display:grid;
          place-items:center;
          border-radius:18px;
          background:#ffffff18;
          color:var(--yellow);
        }

        .guardian-learning-welcome span{
          color:var(--yellow);
          font-size:10px;
          font-weight:800;
          letter-spacing:1.2px;
        }

        .guardian-learning-welcome h2{
          margin:7px 0;
          font:700 22px Outfit,sans-serif;
        }

        .guardian-learning-welcome p{
          margin:0;
          color:#dce5f0;
          font-size:12px;
          line-height:1.6;
        }

        .guardian-learning-summary{
          display:grid;
          grid-template-columns:repeat(3,minmax(0,1fr));
          gap:15px;
          margin-bottom:22px;
        }

        .guardian-learning-summary-card{
          display:flex;
          align-items:center;
          gap:13px;
          background:white;
          border:1px solid var(--border);
          border-radius:14px;
          padding:18px;
        }

        .guardian-learning-summary-icon{
          width:45px;
          height:45px;
          flex-shrink:0;
          display:grid;
          place-items:center;
          border-radius:13px;
          background:var(--yellow-soft);
          color:var(--navy);
        }

        .guardian-learning-summary-card p{
          margin:0 0 5px;
          color:var(--muted);
          font-size:11px;
        }

        .guardian-learning-summary-card h3{
          margin:0;
          color:var(--navy);
          font:700 21px Outfit,sans-serif;
        }

        .guardian-learning-summary-card span{
          display:block;
          margin-top:4px;
          color:var(--muted);
          font-size:10px;
        }

        .guardian-chart-panel{
          background:white;
          border:1px solid var(--border);
          border-radius:15px;
          padding:22px;
          margin-bottom:20px;
        }

        .guardian-chart-panel-heading{
          margin-bottom:18px;
        }

        .guardian-chart-panel-heading span{
          color:var(--navy);
          font-size:10px;
          font-weight:800;
          letter-spacing:1.2px;
        }

        .guardian-chart-panel-heading h2{
          margin:7px 0;
          font:700 20px Outfit,sans-serif;
          color:var(--navy);
        }

        .guardian-chart-panel-heading p{
          margin:0;
          color:var(--muted);
          font-size:11px;
        }

        .guardian-chart-box{
          width:100%;
          min-height:280px;
        }

        .guardian-chart-empty{
          text-align:center;
          padding:35px 15px;
          color:var(--muted);
        }

        .guardian-chart-empty h3{
          color:var(--navy);
          margin:10px 0 6px;
        }

        .guardian-chart-empty p{
          max-width:420px;
          margin:auto;
          font-size:11px;
          line-height:1.7;
        }

        @media(max-width:760px){
          .guardian-learning-summary{
            grid-template-columns:1fr;
          }
        }

        .guardian-spin{animation:guardianSpin 1s linear infinite}
        @keyframes guardianSpin{to{transform:rotate(360deg)}}

        @media(max-width:1050px){
          .guardian-content{padding:28px 24px}
          .guardian-topbar{padding:0 24px}
          .guardian-welcome-art{margin-right:0}
        }

        @media(max-width:760px){
          .guardian-sidebar{transform:translateX(-100%);box-shadow:10px 0 30px #142b4a25}
          .guardian-sidebar.open{transform:translateX(0)}
          .guardian-sidebar-overlay.open{display:block;position:fixed;inset:0;background:#142b4a70;z-index:15}
          .guardian-main{width:100%;margin-left:0}
          .guardian-mobile-menu{display:grid}
          .guardian-topbar{height:70px;padding:0 16px}
          .guardian-content{padding:22px 16px 35px}
          .guardian-welcome{min-height:205px;padding:25px}
          .guardian-welcome-art{width:95px;height:95px}
          .guardian-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
          .guardian-stat-card{padding:15px;gap:10px}
          .guardian-report-stats{grid-template-columns:1fr}
          .guardian-achievement-summary{grid-template-columns:1fr}
          .guardian-badges-grid{grid-template-columns:1fr}
        }

        @media(max-width:520px){
          .guardian-welcome-art{display:none}
          .guardian-profile-name,.guardian-profile-role{display:none}
          .guardian-stats{grid-template-columns:1fr 1fr}
          .guardian-stat-card{flex-direction:column;align-items:flex-start}
          .guardian-section-heading h2{font-size:18px}
          .guardian-children-grid{grid-template-columns:1fr}
          .guardian-modal,.guardian-profile-modal{padding:23px}
          .guardian-child-selector{align-items:flex-start;flex-direction:column}
          .guardian-child-selector select{width:100%}
          .guardian-activity-card{align-items:flex-start;flex-wrap:wrap}
          .guardian-activity-result{margin-left:58px;align-items:flex-start}
          .guardian-achievement-welcome{align-items:flex-start;padding:20px;gap:13px}
          .guardian-achievement-welcome-icon{width:52px;height:52px}
          .guardian-achievement-welcome h2{font-size:19px}
          .guardian-achievement-panel{padding:16px}
          .guardian-badge-card{padding:13px}
          .guardian-chat-meta{align-items:flex-start;flex-direction:column;gap:3px}
          .guardian-chat-latest{display:none}
          .guardian-chat-result{align-items:flex-start;flex-direction:column}
          .guardian-learning-welcome{align-items:flex-start;padding:18px;gap:12px}
          .guardian-learning-welcome-icon{width:48px;height:48px}
          .guardian-learning-welcome h2{font-size:18px}
          .guardian-chart-panel{padding:16px}
        }

        @media(prefers-reduced-motion:reduce){
          .guardian-app *,.guardian-app *:before,.guardian-app *:after{
            animation-duration:.01ms!important;
            animation-iteration-count:1!important;
            transition-duration:.01ms!important
          }
        }
      `}</style>

      <div
        className={`guardian-sidebar-overlay ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`guardian-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="guardian-brand">
          <div className="guardian-brand-icon">
            <GraduationCap size={25} />
          </div>
          <div className="guardian-brand-name">
            Play<span>Able</span>
          </div>
        </div>

        <p className="guardian-nav-label">MAIN MENU</p>

        <nav className="guardian-nav">
          {navItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`guardian-nav-item ${
                  activeSection === item.id ? "active" : ""
                }`}
                onClick={() => changeSection(item.id)}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="guardian-sidebar-bottom">
          <div className="guardian-help-card">
            <Sparkles size={21} />
            <h4>Growing Together!</h4>
            <p>
              Every little step in learning makes a big difference.
            </p>
          </div>

          <button
            className="guardian-logout"
            onClick={() => setShowLogoutModal(true)}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="guardian-main">
        <header className="guardian-topbar">
          <div className="guardian-topbar-left">
            <button
              className="guardian-mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation"
            >
              {sidebarOpen ? <X size={19} /> : <Menu size={19} />}
            </button>

            <div>
              <div className="guardian-page-heading">{currentTitle}</div>
              <div className="guardian-page-subtitle">
                Your child's learning journey
              </div>
            </div>
          </div>

          <button
            type="button"
            className="guardian-profile"
            onClick={() => setShowProfile(true)}
            aria-label="Open profile"
          >
            <div className="guardian-profile-avatar">
              {user?.name?.charAt(0).toUpperCase() || "G"}
            </div>
            <div>
              <div className="guardian-profile-name">
                {user?.name || "Guardian"}
              </div>
              <div className="guardian-profile-role">Guardian Account</div>
            </div>
          </button>
        </header>

        <div className="guardian-content">
          {renderSection()}
          <footer className="guardian-footer">
            © 2026 PlayAble · Learn · Play · Grow
          </footer>
        </div>
      </main>

      {showProfile && profileModal}

      {showLogoutModal && (
        <div
          className="guardian-modal-overlay"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            className="guardian-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            onClick={e => e.stopPropagation()}
          >
            <div className="guardian-modal-icon">
              <LogOut size={27} />
            </div>

            <h2 id="logout-title">Confirm Logout</h2>

            <p>
              Are you sure you want to logout from your PlayAble Guardian account?
            </p>

            <div className="guardian-modal-actions">
              <button
                className="guardian-modal-no"
                onClick={() => setShowLogoutModal(false)}
              >
                No, Stay
              </button>

              <button className="guardian-modal-yes" onClick={logout}>
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GuardianDashboard;