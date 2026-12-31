
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Loader2,
  LogOut,
  Send,
  ShieldCheck,
} from "lucide-react";
import api from "@/lib/api";

type Option = {
  id: string;
  text: string;
};

type Question = {
  questionId: string;
  type: "mcq" | "true_false" | "multiple_select" | "theory";
  prompt: string;
  marks: number;
  options: Option[];
  topic?: string;
};

type ExamInfo = {
  examinationId: string;
  title: string;
  student: string;
  admissionNumber: string;
  status: string;
  durationMinutes: number;
  questionCount: number;
  totalMarks: number;
  startWindowAt: string;
  startWindowEnd: string;
  instructions?: string;
};

type Attempt = {
  id: string;
  questions: Question[];
  answers: Record<string, string | string[]>;
  startedAt: string;
  deadlineAt: string;
  status: string;
};

type Screen = "code" | "instructions" | "exam" | "submitted";

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f6f7fb",
    color: "#172033",
    fontFamily: "Arial, sans-serif",
    padding: "24px 16px",
  } as React.CSSProperties,
  card: {
    width: "100%",
    maxWidth: 760,
    margin: "35px auto",
    padding: "32px",
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 18,
    boxShadow: "0 12px 35px rgba(15,23,42,0.05)",
  } as React.CSSProperties,
  label: {
    display: "block",
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 8,
    color: "#344054",
  } as React.CSSProperties,
  input: {
    width: "100%",
    padding: "15px",
    border: "1px solid #d0d5dd",
    borderRadius: 10,
    fontSize: 17,
    outlineColor: "#9333ea",
    boxSizing: "border-box",
  } as React.CSSProperties,
  primary: {
    width: "100%",
    border: 0,
    background: "#7c3aed",
    color: "#fff",
    padding: "14px 18px",
    borderRadius: 10,
    fontWeight: 700,
    cursor: "pointer",
    fontSize: 15,
  } as React.CSSProperties,
  secondary: {
    border: "1px solid #dbe1ea",
    background: "#fff",
    color: "#344054",
    padding: "11px 15px",
    borderRadius: 9,
    cursor: "pointer",
    fontWeight: 600,
  } as React.CSSProperties,
};

export default function StudentExamPage() {
  const [screen, setScreen] = useState<Screen>("code");
  const [code, setCode] = useState("");
  const [exam, setExam] = useState<ExamInfo | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [token, setToken] = useState("");
  const [answers, setAnswers] = useState<
    Record<string, string | string[]>
  >({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestAnswers = useRef<Record<string, string | string[]>>({});
  const submittingRef = useRef(false);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  const saveAnswers = useCallback(
    async (values: Record<string, string | string[]>) => {
      if (!token || !attempt || attempt.status !== "in_progress") return;

      setSaving(true);

      try {
        await api.put(
          "/examinations/student/attempt/answers",
          { answers: values },
          { headers: { Authorization: `Bearer ${token}` } },
        );

        setNotice("All answers saved.");
      } catch {
        setNotice("Unable to save answers. Check your connection.");
      } finally {
        setSaving(false);
      }
    },
    [token, attempt],
  );

  const submitExam = useCallback(
    async (automatic = false) => {
      if (!token || submittingRef.current) return;

      submittingRef.current = true;
      setSubmitting(true);
      setError("");

      // Cancel a delayed autosave. Its latest value is included below.
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
        saveTimer.current = null;
      }

      // Capture the exact answers currently displayed to the student.
      const finalAnswers = { ...latestAnswers.current };

      try {
        // Finish any autosave already in progress before submitting.
        await saveQueue.current.catch(() => undefined);

        // The backend validates and saves this final answer payload.
        await api.post(
          "/examinations/student/attempt/submit",
          { answers: finalAnswers },
          { headers: { Authorization: `Bearer ${token}` } },
        );

        setScreen("submitted");
        setNotice(
          automatic
            ? "Your examination time has ended. Your attempt was submitted."
            : "Your examination has been submitted successfully.",
        );
        setToken("");
      } catch (err: any) {
        setError(
          err.response?.data?.message || "Unable to submit examination.",
        );
        submittingRef.current = false;
      } finally {
        setSubmitting(false);
      }
    },
    [token],
  );
  const verifyCode = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const response = await api.post(
        "/examinations/student/validate-code",
        { code: code.trim().toUpperCase() },
      );

      const data = response.data.data;

      const verifiedExam: ExamInfo = {
        ...data,
        examinationId: data.examinationId,
      };

      setExam(verifiedExam);
      setScreen("instructions");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Invalid examination code. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const startExam = async () => {
    if (!exam) return;

    setLoading(true);
    setError("");

    try {
      const response = await api.post(
        "/examinations/student/start",
        { code: code.trim().toUpperCase() },
      );

      const data = response.data.data;
      const startedAttempt: Attempt = data.attempt;

      setToken(data.token);
      setAttempt(startedAttempt);
      setAnswers(startedAttempt.answers || {});
      latestAnswers.current = startedAttempt.answers || {};

      if (startedAttempt.status !== "in_progress") {
        setScreen("submitted");
        setNotice("This examination attempt has already been submitted.");
        return;
      }

      setScreen("exam");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to start examination.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (screen !== "exam" || !attempt) return;

    const updateTimer = () => {
      const deadline = new Date(attempt.deadlineAt).getTime();
      const seconds = Math.max(
        0,
        Math.floor((deadline - Date.now()) / 1000),
      );

      setRemaining(seconds);

      if (seconds <= 0 && !submittingRef.current) {
        void submitExam(true);
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [screen, attempt, submitExam]);

  useEffect(() => {
    if (screen !== "exam" || !token || !attempt) return;

    const interval = setInterval(() => {
      void api.get("/examinations/student/attempt", {
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {
        setNotice("Connection interrupted. Reconnect to continue saving.");
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [screen, token, attempt]);

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  const updateAnswer = (
    questionId: string,
    value: string | string[],
  ) => {
    const next = {
      ...latestAnswers.current,
      [questionId]: value,
    };

    latestAnswers.current = next;
    setAnswers(next);
    setNotice("Saving answers...");

    if (saveTimer.current) clearTimeout(saveTimer.current);

    saveTimer.current = setTimeout(() => {
      saveQueue.current = saveQueue.current
        .catch(() => undefined)
        .then(() => saveAnswers(next));
    }, 700);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [hours, minutes, secs]
      .map((value) => String(value).padStart(2, "0"))
      .join(":");
  };

  const currentQuestion = attempt?.questions[currentIndex];
  const answeredCount = attempt
    ? attempt.questions.filter((question) => {
        const value = answers[question.questionId];

        return Array.isArray(value)
          ? value.length > 0
          : Boolean(value?.trim());
      }).length
    : 0;

  const renderQuestion = () => {
    if (!currentQuestion) return null;

    const question = currentQuestion;
    const answer = answers[question.questionId];

    if (question.type === "theory") {
      return (
        <textarea
          value={typeof answer === "string" ? answer : ""}
          onChange={(event) =>
            updateAnswer(question.questionId, event.target.value)
          }
          rows={9}
          placeholder="Write your answer here..."
          style={{
            ...styles.input,
            minHeight: 180,
            resize: "vertical",
            lineHeight: 1.6,
            fontSize: 15,
          }}
        />
      );
    }

    return (
      <div style={{ display: "grid", gap: 12 }}>
        {question.options.map((option) => {
          const selected = Array.isArray(answer)
            ? answer.includes(option.id)
            : answer === option.id;

          return (
            <label
              key={option.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: 15,
                border: `1px solid ${selected ? "#9333ea" : "#e2e8f0"}`,
                background: selected ? "#f5f0ff" : "#fff",
                borderRadius: 10,
                cursor: "pointer",
                lineHeight: 1.5,
              }}
            >
              <input
                type={
                  question.type === "multiple_select"
                    ? "checkbox"
                    : "radio"
                }
                name={question.questionId}
                checked={selected}
                onChange={() => {
                  if (question.type === "multiple_select") {
                    const current = Array.isArray(answer) ? answer : [];

                    updateAnswer(
                      question.questionId,
                      selected
                        ? current.filter((id) => id !== option.id)
                        : [...current, option.id],
                    );
                  } else {
                    updateAnswer(question.questionId, option.id);
                  }
                }}
                style={{
                  width: 18,
                  height: 18,
                  accentColor: "#7c3aed",
                  flexShrink: 0,
                }}
              />
              <span>{option.text}</span>
            </label>
          );
        })}
      </div>
    );
  };

  return (
    <main style={styles.page}>
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: "#ede9fe",
              display: "grid",
              placeItems: "center",
              color: "#7c3aed",
            }}
          >
            <GraduationCap size={24} />
          </div>
          <div>
            <strong style={{ display: "block", fontSize: 16 }}>
              Great Achievers
            </strong>
            <span style={{ fontSize: 12, color: "#64748b" }}>
              Student Examination Portal
            </span>
          </div>
        </div>

        {screen === "exam" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 14px",
              borderRadius: 10,
              background: remaining < 300 ? "#fee2e2" : "#ede9fe",
              color: remaining < 300 ? "#991b1b" : "#6b21a8",
              fontWeight: 800,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <Clock3 size={18} />
            {formatTime(remaining)}
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          style={{
            maxWidth: 760,
            margin: "20px auto 0",
            padding: 13,
            background: "#fef2f2",
            color: "#991b1b",
            border: "1px solid #fecaca",
            borderRadius: 10,
            display: "flex",
            gap: 9,
            alignItems: "center",
          }}
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {screen === "code" && (
        <section style={styles.card}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <ShieldCheck
              size={46}
              color="#7c3aed"
              style={{ margin: "0 auto 15px" }}
            />
            <h1 style={{ fontSize: 26, margin: "0 0 10px" }}>
              Examination Login
            </h1>
            <p style={{ color: "#64748b", lineHeight: 1.6 }}>
              Enter the unique examination code provided by your school.
            </p>
          </div>

          <form onSubmit={verifyCode}>
            <label style={styles.label} htmlFor="exam-code">
              Examination Code
            </label>

            <input
              id="exam-code"
              autoComplete="off"
              autoCapitalize="characters"
              value={code}
              onChange={(event) =>
                setCode(event.target.value.toUpperCase())
              }
              placeholder="E.G. A1B2C3D4E5"
              style={{
                ...styles.input,
                textAlign: "center",
                letterSpacing: 4,
                fontWeight: 800,
                textTransform: "uppercase",
              }}
              required
            />

            <button
              type="submit"
              disabled={loading || !code.trim()}
              style={{
                ...styles.primary,
                marginTop: 18,
                opacity: loading || !code.trim() ? 0.65 : 1,
              }}
            >
              {loading ? (
                <>
                  <Loader2
                    size={17}
                    className="exam-spin"
                    style={{ verticalAlign: "middle" }}
                  />{" "}
                  Verifying...
                </>
              ) : (
                "Verify Examination Code"
              )}
            </button>
          </form>

          <p
            style={{
              marginTop: 22,
              fontSize: 12,
              color: "#64748b",
              textAlign: "center",
              lineHeight: 1.6,
            }}
          >
            Your examination code is unique to you. Do not share it with
            another student.
          </p>
        </section>
      )}

      {screen === "instructions" && exam && (
        <section style={styles.card}>
          <div style={{ marginBottom: 25 }}>
            <span
              style={{
                color: "#7c3aed",
                fontSize: 12,
                fontWeight: 800,
                textTransform: "uppercase",
              }}
            >
              Examination verified
            </span>
            <h1 style={{ fontSize: 26, margin: "10px 0" }}>
              {exam.title}
            </h1>
            <p style={{ color: "#64748b" }}>
              Welcome, {exam.student}
            </p>
            <p style={{ color: "#64748b", fontSize: 13 }}>
              Admission number: {exam.admissionNumber}
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
              gap: 12,
              marginBottom: 25,
            }}
          >
            {[
              ["Duration", `${exam.durationMinutes} minutes`],
              ["Questions", String(exam.questionCount)],
              ["Total marks", String(exam.totalMarks)],
            ].map(([label, value]) => (
              <div
                key={label}
                style={{
                  background: "#f8fafc",
                  padding: 16,
                  borderRadius: 10,
                }}
              >
                <div style={{ color: "#64748b", fontSize: 12 }}>
                  {label}
                </div>
                <strong style={{ display: "block", marginTop: 6 }}>
                  {value}
                </strong>
              </div>
            ))}
          </div>

          <h3 style={{ marginBottom: 10 }}>Instructions</h3>

          <div
            style={{
              padding: 17,
              background: "#f8fafc",
              borderRadius: 10,
              whiteSpace: "pre-wrap",
              lineHeight: 1.8,
              color: "#475569",
              fontSize: 14,
            }}
          >
            {exam.instructions || "Follow the instructions given by your school."}
          </div>

          <ul
            style={{
              paddingLeft: 20,
              lineHeight: 1.9,
              fontSize: 13,
              color: "#475569",
              marginTop: 20,
            }}
          >
            <li>Your examination timer starts when you click Start Examination.</li>
            <li>Your answers are saved automatically when connected.</li>
            <li>Refreshing the page does not reset your examination time.</li>
            <li>Submit your answers before the countdown reaches zero.</li>
          </ul>

          <button
            type="button"
            onClick={startExam}
            disabled={loading || exam.status !== "active"}
            style={{
              ...styles.primary,
              marginTop: 15,
              opacity: loading || exam.status !== "active" ? 0.6 : 1,
            }}
          >
            {loading ? "Starting..." : "Start Examination"}
          </button>

          {exam.status !== "active" && (
            <p style={{ color: "#b45309", fontSize: 13, marginTop: 12 }}>
              This examination is not currently open for new attempts.
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              setScreen("code");
              setExam(null);
              setError("");
            }}
            style={{
              ...styles.secondary,
              width: "100%",
              marginTop: 12,
            }}
          >
            <ArrowLeft size={15} style={{ verticalAlign: "middle" }} /> Back
          </button>
        </section>
      )}

      {screen === "exam" && attempt && currentQuestion && (
        <section
          style={{
            maxWidth: 1100,
            margin: "25px auto",
            display: "grid",
            gridTemplateColumns: "minmax(0,1fr) 250px",
            gap: 18,
          }}
        >
          <div
            style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: 16,
              padding: 25,
              minWidth: 0,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                marginBottom: 25,
                flexWrap: "wrap",
              }}
            >
              <div>
                <span style={{ color: "#7c3aed", fontSize: 12, fontWeight: 800 }}>
                  QUESTION {currentIndex + 1} OF {attempt.questions.length}
                </span>
                <h1 style={{ fontSize: 19, margin: "8px 0" }}>
                  {exam?.title || "Examination"}
                </h1>
              </div>

              <span style={{ color: "#64748b", fontSize: 13 }}>
                {currentQuestion.marks} mark(s)
              </span>
            </div>

            <div
              style={{
                padding: 20,
                background: "#f8fafc",
                borderRadius: 12,
                marginBottom: 22,
                lineHeight: 1.7,
                fontSize: 16,
                fontWeight: 600,
              }}
            >
              {currentQuestion.prompt}
            </div>

            {currentQuestion.type === "multiple_select" && (
              <p style={{ fontSize: 12, color: "#7c3aed", marginBottom: 12 }}>
                Select all applicable answers.
              </p>
            )}

            {renderQuestion()}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                marginTop: 30,
              }}
            >
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((value) => value - 1)}
                style={{
                  ...styles.secondary,
                  opacity: currentIndex === 0 ? 0.45 : 1,
                }}
              >
                <ArrowLeft size={15} style={{ verticalAlign: "middle" }} /> Previous
              </button>

              {currentIndex < attempt.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((value) => value + 1)}
                  style={{
                    ...styles.primary,
                    width: "auto",
                  }}
                >
                  Next Question <ArrowRight size={15} style={{ verticalAlign: "middle" }} />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void submitExam()}
                  style={{
                    ...styles.primary,
                    width: "auto",
                    background: "#15803d",
                  }}
                >
                  <Send size={15} style={{ verticalAlign: "middle" }} />{" "}
                  {submitting ? "Submitting..." : "Submit Examination"}
                </button>
              )}
            </div>
          </div>

          <aside
            style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: 16,
              padding: 18,
              height: "fit-content",
            }}
          >
            <h3 style={{ fontSize: 15, marginTop: 0 }}>Question Navigator</h3>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4,1fr)",
                gap: 8,
              }}
            >
              {attempt.questions.map((question, index) => {
                const value = answers[question.questionId];
                const isAnswered = Array.isArray(value)
                  ? value.length > 0
                  : Boolean(value?.trim());

                return (
                  <button
                    key={question.questionId}
                    type="button"
                    onClick={() => setCurrentIndex(index)}
                    style={{
                      height: 39,
                      borderRadius: 8,
                      border: index === currentIndex
                        ? "2px solid #7c3aed"
                        : "1px solid #e2e8f0",
                      background: isAnswered ? "#dcfce7" : "#f8fafc",
                      color: isAnswered ? "#166534" : "#475569",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: 20, fontSize: 12, color: "#64748b" }}>
              <p>
                <span style={{ color: "#16a34a" }}>●</span> Answered: {answeredCount}
              </p>
              <p>
                <span style={{ color: "#94a3b8" }}>●</span> Unanswered:{" "}
                {attempt.questions.length - answeredCount}
              </p>
              <p>
                <span style={{ color: "#7c3aed" }}>●</span> Current question
              </p>
            </div>

            <div
              style={{
                borderTop: "1px solid #e5e7eb",
                paddingTop: 14,
                marginTop: 14,
                fontSize: 12,
                color: "#64748b",
              }}
            >
              {saving ? (
                <>
                  <Loader2 size={14} style={{ verticalAlign: "middle" }} /> Saving...
                </>
              ) : (
                <>
                  <CheckCircle2
                    size={14}
                    color="#16a34a"
                    style={{ verticalAlign: "middle" }}
                  />{" "}
                  {notice || "Answers are saved automatically."}
                </>
              )}
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                const confirmed = window.confirm(
                  `You have answered ${answeredCount} of ${attempt.questions.length} questions. Are you sure you want to submit?`,
                );

                if (confirmed) void submitExam();
              }}
              style={{
                ...styles.primary,
                background: "#15803d",
                marginTop: 20,
                fontSize: 13,
              }}
            >
              Submit Examination
            </button>
          </aside>
        </section>
      )}

      {screen === "submitted" && (
        <section style={{ ...styles.card, textAlign: "center" }}>
          <CheckCircle2
            size={62}
            color="#16a34a"
            style={{ margin: "0 auto 20px" }}
          />
          <h1 style={{ fontSize: 25 }}>Examination Submitted</h1>
          <p style={{ color: "#64748b", lineHeight: 1.7 }}>
            {notice ||
              "Your examination attempt has been recorded successfully."}
          </p>
          <p style={{ fontSize: 13, color: "#64748b", marginTop: 20 }}>
            Your result will be available after the school completes marking
            and publishes the examination results.
          </p>
        </section>
      )}

      <footer
        style={{
          maxWidth: 1100,
          margin: "35px auto 0",
          textAlign: "center",
          color: "#94a3b8",
          fontSize: 12,
        }}
      >
        Great Achievers Examination Portal · Secure Student Access
      </footer>

      <style jsx global>{`
        .exam-spin {
          animation: exam-spin 1s linear infinite;
        }
        @keyframes exam-spin {
          to {
            transform: rotate(360deg);
          }
        }
        @media (max-width: 760px) {
          section[style*="grid-template-columns: minmax(0px, 1fr) 250px"] {
            grid-template-columns: minmax(0, 1fr) !important;
          }
        }
      `}</style>
    </main>
  );
}
