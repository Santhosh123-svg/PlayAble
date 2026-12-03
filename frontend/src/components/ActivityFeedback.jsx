
import React, { useEffect, useState } from "react";

export default function ActivityFeedback() {
  const [activityId, setActivityId] = useState(null);
  const [rating, setRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const originalFetch = window.fetch;

    window.fetch = async (...args) => {
      const response = await originalFetch(...args);

      try {
        const request = args[0];
        const options = args[1] || {};

        const url =
          typeof request === "string" ? request : request.url;

        const method = (
          options.method ||
          (request instanceof Request ? request.method : "GET")
        ).toUpperCase();

        const isActivitySave =
          url.includes("/api/activities") &&
          !url.includes("/feedback") &&
          method === "POST";

        if (isActivitySave && response.ok) {
          const data = await response.clone().json();

          if (data?.success && data?.activity?._id) {
            setActivityId(data.activity._id);
            setRating(0);
            setSubmitted(false);
            setError("");
          }
        }
      } catch (err) {
        console.error("Feedback detection error:", err);
      }

      return response;
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  const submitFeedback = async () => {
    if (!rating || !activityId) return;

    try {
      setSubmitting(true);
      setError("");

      const token = sessionStorage.getItem("playableToken");
      const API = import.meta.env.VITE_API_BASE_URL;

      const response = await fetch(
        `${API}/api/activities/${activityId}/feedback`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ rating })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Feedback submission failed");
      }

      setSubmitted(true);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (!activityId) return null;

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        {submitted ? (
          <>
            <h2>Thank You!</h2>
            <p>Your feedback has been saved.</p>
            <button
              style={styles.button}
              onClick={() => setActivityId(null)}
            >
              Continue
            </button>
          </>
        ) : (
          <>
            <h2>How was this activity?</h2>
            <p>Tap a star to share your feedback.</p>

            <div style={styles.stars}>
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  style={{
                    ...styles.star,
                    color: value <= rating ? "#F5B400" : "#BDBDBD"
                  }}
                  aria-label={`${value} star rating`}
                >
                  ★
                </button>
              ))}
            </div>

            {error && <p style={styles.error}>{error}</p>}

            <button
              style={{
                ...styles.button,
                opacity: rating && !submitting ? 1 : 0.5
              }}
              disabled={!rating || submitting}
              onClick={submitFeedback}
            >
              {submitting ? "Saving..." : "Submit"}
            </button>

            <button
              style={styles.skip}
              onClick={() => setActivityId(null)}
              disabled={submitting}
            >
              Skip
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 99999,
    background: "rgba(0,0,0,0.55)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px"
  },
  card: {
    width: "100%",
    maxWidth: "380px",
    background: "#FFFFFF",
    borderRadius: "20px",
    padding: "30px 20px",
    textAlign: "center",
    boxShadow: "0 10px 35px rgba(0,0,0,0.2)"
  },
  stars: {
    display: "flex",
    justifyContent: "center",
    gap: "8px",
    margin: "20px 0"
  },
  star: {
    border: "none",
    background: "transparent",
    fontSize: "42px",
    cursor: "pointer"
  },
  button: {
    width: "100%",
    padding: "12px",
    border: "none",
    borderRadius: "10px",
    background: "#172B5B",
    color: "white",
    fontSize: "16px",
    cursor: "pointer"
  },
  skip: {
    marginTop: "12px",
    border: "none",
    background: "transparent",
    color: "#555",
    cursor: "pointer"
  },
  error: {
    color: "#D32F2F",
    fontSize: "13px"
  }
};
