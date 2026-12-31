
"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Users } from "lucide-react";
import api from "@/lib/api";

const field: React.CSSProperties = {
  width: "100%",
  padding: 11,
  border: "1px solid #dbe1ea",
  borderRadius: 8,
  boxSizing: "border-box",
};

type BulkQuestion = {
  type: "mcq" | "true_false" | "multiple_select";
  prompt: string;
  options: { id: string; text: string }[];
  correctOptionIds: string[];
  marks: number;
  topic?: string;
  difficulty?: "easy" | "medium" | "hard";
  explanation?: string;
};

export default function ExamQuestionsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [exam, setExam] = useState<any>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const [bulkQuestions, setBulkQuestions] = useState<BulkQuestion[]>([]);
  const [bulkFileName, setBulkFileName] = useState("");
  const [bulkError, setBulkError] = useState("");
  const [bulkMessage, setBulkMessage] = useState("");
  const [uploading, setUploading] = useState(false);

  const [q, setQ] = useState<any>({
    type: "mcq",
    prompt: "",
    marks: 1,
    options: ["", "", "", ""],
    correct: "0",
    topic: "",
    difficulty: "medium",
  });

  const load = async () => {
    try {
      setLoading(true);
      const r = await api.get(`/examinations/${id}`);
      setExam(r.data.data);
      setError("");
    } catch (e: any) {
      setError(e.response?.data?.message || "Unable to load examination.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [id]);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const options = q.options
        .filter((x: string) => x.trim())
        .map((text: string, i: number) => ({
          id: String(i + 1),
          text,
        }));

      const correctOptionIds = q.correct
        .split(",")
        .map((x: string) => String(Number(x.trim()) + 1));

      await api.post(`/examinations/${id}/questions`, {
        type: q.type,
        prompt: q.prompt,
        marks: Number(q.marks),
        options,
        correctOptionIds,
        topic: q.topic,
        difficulty: q.difficulty,
      });

      setMessage("Question added successfully.");
      setQ({ ...q, prompt: "" });
      await load();
    } catch (e: any) {
      setError(e.response?.data?.message || "Could not add question.");
    }
  };

  const handleBulkFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    setBulkError("");
    setBulkMessage("");
    setBulkQuestions([]);
    setBulkFileName("");

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
      setBulkError("Please select a JSON file.");
      e.target.value = "";
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);

      const questions = Array.isArray(parsed) ? parsed : parsed.questions;

      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error('The JSON must contain a non-empty "questions" array.');
      }

      if (questions.length > 500) {
        throw new Error("Maximum upload size is 500 questions.");
      }

      const allowedTypes = ["mcq", "true_false", "multiple_select"];

      questions.forEach((item: any, index: number) => {
        const number = index + 1;

        if (!item || !allowedTypes.includes(item.type)) {
          throw new Error(`Question ${number}: Invalid question type.`);
        }

        if (typeof item.prompt !== "string" || !item.prompt.trim()) {
          throw new Error(`Question ${number}: Question text is required.`);
        }

        if (
          typeof item.marks !== "number" ||
          !Number.isFinite(item.marks) ||
          item.marks < 0.5
        ) {
          throw new Error(`Question ${number}: Marks must be at least 0.5.`);
        }

        if (item.type === "theory") return;

        if (!Array.isArray(item.options) || item.options.length < 2) {
          throw new Error(
            `Question ${number}: At least two options are required.`,
          );
        }

        if (
          item.options.some(
            (option: any) =>
              !option ||
              typeof option.id !== "string" ||
              !option.id.trim() ||
              typeof option.text !== "string" ||
              !option.text.trim(),
          )
        ) {
          throw new Error(
            `Question ${number}: Every option needs an ID and text.`,
          );
        }

        const optionIds = item.options.map((option: any) => option.id);

        if (new Set(optionIds).size !== optionIds.length) {
          throw new Error(`Question ${number}: Option IDs must be unique.`);
        }

        if (item.type === "true_false" && item.options.length !== 2) {
          throw new Error(
            `Question ${number}: True/false requires exactly two options.`,
          );
        }

        if (
          !Array.isArray(item.correctOptionIds) ||
          item.correctOptionIds.length === 0
        ) {
          throw new Error(`Question ${number}: Correct answers are required.`);
        }

        if (
          item.correctOptionIds.some(
            (answer: string) => !optionIds.includes(answer),
          )
        ) {
          throw new Error(
            `Question ${number}: A correct answer does not match an option ID.`,
          );
        }

        if (
          item.type !== "multiple_select" &&
          item.correctOptionIds.length !== 1
        ) {
          throw new Error(
            `Question ${number}: Select exactly one correct answer.`,
          );
        }
      });

      setBulkQuestions(questions);
      setBulkFileName(file.name);
      setBulkMessage(
        `${questions.length} questions loaded and validated. Review the preview before importing.`,
      );
    } catch (err: any) {
      setBulkError(
        err instanceof SyntaxError
          ? "Invalid JSON file. Check the JSON syntax and try again."
          : err.message || "Could not read this file.",
      );
      e.target.value = "";
    }
  };

  const importBulkQuestions = async () => {
    if (!bulkQuestions.length) {
      setBulkError("Select a valid JSON file first.");
      return;
    }

    setUploading(true);
    setBulkError("");
    setBulkMessage("");

    try {
      const response = await api.post(`/examinations/${id}/questions/bulk`, {
        questions: bulkQuestions,
      });

      const result = response.data.data;

      setBulkMessage(
        response.data.message ||
          `${result.imported} questions imported successfully.`,
      );

      setBulkQuestions([]);
      setBulkFileName("");

      await load();
    } catch (e: any) {
      const data = e.response?.data;

      const details = Array.isArray(data?.errors)
        ? data.errors.slice(0, 10).join(" ")
        : "";

      setBulkError(
        [data?.message || "Bulk import failed.", details]
          .filter(Boolean)
          .join(" "),
      );
    } finally {
      setUploading(false);
    }
  };

  const clearBulk = () => {
    setBulkQuestions([]);
    setBulkFileName("");
    setBulkError("");
    setBulkMessage("");
  };

  const totalBulkMarks = bulkQuestions.reduce(
    (sum, question) => sum + question.marks,
    0,
  );

  if (loading && !exam) {
    return <main style={{ padding: 30 }}>Loading examination...</main>;
  }

  if (!exam) {
    return (
      <main style={{ padding: 30, color: "#b91c1c" }}>
        {error || "Examination not found."}
      </main>
    );
  }

  return (
    <main
      style={{
        maxWidth: 1000,
        margin: "0 auto",
        padding: 24,
        color: "#1e293b",
      }}
    >
      <Link
        href="/dashboard/examinations"
        style={{ color: "#7c3aed", textDecoration: "none" }}
      >
        ← Examinations
      </Link>

      <Link
        href={`/dashboard/examinations/${id}/codes`}
        style={{
          color: "#7c3aed",
          textDecoration: "none",
          marginLeft: 16,
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          fontWeight: 600,
        }}
      >
        <Users size={16} />
        View Student Codes
      </Link>

      <h1 style={{ fontSize: 28, marginBottom: 8 }}>{exam.title}</h1>

      <p style={{ color: "#64748b", marginTop: 0 }}>
        Question bank: {exam.questions?.length || 0} / {exam.questionCount}{" "}
        minimum selected per student · {exam.totalMarks} total exam marks
      </p>

      {error && <p style={{ color: "#b91c1c", marginBottom: 15 }}>{error}</p>}

      {message && (
        <p style={{ color: "#166534", marginBottom: 15 }}>{message}</p>
      )}

      {exam.status === "draft" && (
        <>
          {/* BULK JSON UPLOAD */}
          <section
            style={{
              padding: 20,
              border: "1px solid #ddd6fe",
              background: "#faf8ff",
              borderRadius: 14,
              marginBottom: 24,
            }}
          >
            <h2 style={{ marginTop: 0, fontSize: 21 }}>
              Bulk upload questions
            </h2>

            <p style={{ color: "#64748b", lineHeight: 1.6 }}>
              Upload a JSON file containing multiple questions. You can import
              up to 500 questions at once. All questions are validated before
              they are saved.
            </p>

            <label
              style={{
                display: "block",
                fontWeight: 600,
                marginBottom: 8,
              }}
            >
              Select JSON file
            </label>

            <input
              type="file"
              accept=".json,application/json"
              onChange={handleBulkFile}
              style={{
                ...field,
                background: "white",
              }}
            />

            {bulkFileName && (
              <p style={{ color: "#475569", fontSize: 14 }}>
                Selected file: <strong>{bulkFileName}</strong>
              </p>
            )}

            {bulkError && (
              <p
                style={{
                  color: "#b91c1c",
                  background: "#fee2e2",
                  padding: 12,
                  borderRadius: 8,
                }}
              >
                {bulkError}
              </p>
            )}

            {bulkMessage && (
              <p
                style={{
                  color: "#166534",
                  background: "#dcfce7",
                  padding: 12,
                  borderRadius: 8,
                }}
              >
                {bulkMessage}
              </p>
            )}

            {bulkQuestions.length > 0 && (
              <div
                style={{
                  background: "white",
                  border: "1px solid #e2e8f0",
                  padding: 15,
                  borderRadius: 10,
                  marginTop: 15,
                }}
              >
                <h3 style={{ marginTop: 0 }}>Import preview</h3>

                <div
                  style={{
                    display: "flex",
                    gap: 20,
                    flexWrap: "wrap",
                    marginBottom: 15,
                  }}
                >
                  <div>
                    <strong>{bulkQuestions.length}</strong>
                    <p style={{ margin: 0, color: "#64748b" }}>Questions</p>
                  </div>

                  <div>
                    <strong>{totalBulkMarks}</strong>
                    <p style={{ margin: 0, color: "#64748b" }}>
                      Combined marks
                    </p>
                  </div>

                  <div>
                    <strong>Objective only</strong>
                    <p style={{ margin: 0, color: "#64748b" }}>
                      CBT question types
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    maxHeight: 280,
                    overflowY: "auto",
                    borderTop: "1px solid #e2e8f0",
                  }}
                >
                  {bulkQuestions.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        padding: "12px 0",
                        borderBottom: "1px solid #f1f5f9",
                      }}
                    >
                      <strong>
                        {index + 1}. {item.prompt}
                      </strong>

                      <p
                        style={{
                          margin: "5px 0 0",
                          fontSize: 13,
                          color: "#64748b",
                        }}
                      >
                        {item.type.replace("_", " ")} · {item.marks} marks
                      </p>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 10,
                    marginTop: 16,
                  }}
                >
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={importBulkQuestions}
                    style={{
                      padding: "12px 18px",
                      border: 0,
                      borderRadius: 8,
                      background: "#7c3aed",
                      color: "white",
                      cursor: uploading ? "not-allowed" : "pointer",
                      opacity: uploading ? 0.6 : 1,
                    }}
                  >
                    {uploading
                      ? "Importing questions..."
                      : `Import ${bulkQuestions.length} questions`}
                  </button>

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={clearBulk}
                    style={{
                      padding: "12px 18px",
                      border: "1px solid #cbd5e1",
                      borderRadius: 8,
                      background: "white",
                      cursor: "pointer",
                    }}
                  >
                    Clear selection
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* SINGLE QUESTION FORM */}
          <form
            onSubmit={add}
            style={{
              display: "grid",
              gap: 12,
              padding: 18,
              border: "1px solid #e5e7eb",
              borderRadius: 12,
            }}
          >
            <h2 style={{ margin: 0 }}>Add individual question</h2>

            <select
              style={field}
              value={q.type}
              onChange={(e) => setQ({ ...q, type: e.target.value })}
            >
              <option value="mcq">Multiple choice</option>
              <option value="true_false">True / False</option>
              <option value="multiple_select">Multiple select</option>
            </select>

            <textarea
              required
              placeholder="Question text"
              style={{ ...field, minHeight: 100 }}
              value={q.prompt}
              onChange={(e) => setQ({ ...q, prompt: e.target.value })}
            />

            <input
              type="number"
              min="0.5"
              step="0.5"
              style={field}
              value={q.marks}
              onChange={(e) => setQ({ ...q, marks: e.target.value })}
              placeholder="Marks"
            />

            {q.type !== "theory" && (
              <>
                <p style={{ margin: 0 }}>
                  Enter answer options. For multiple select, enter correct
                  option numbers separated by commas (e.g. 0,2).
                </p>

                {q.options.map((v: string, i: number) => (
                  <input
                    key={i}
                    style={field}
                    placeholder={`Option ${i + 1}`}
                    value={v}
                    onChange={(e) =>
                      setQ({
                        ...q,
                        options: q.options.map((x: string, j: number) =>
                          j === i ? e.target.value : x,
                        ),
                      })
                    }
                  />
                ))}

                <input
                  style={field}
                  value={q.correct}
                  onChange={(e) => setQ({ ...q, correct: e.target.value })}
                  placeholder="Correct option index (0-based); multiple: 0,2"
                />
              </>
            )}

            <input
              style={field}
              placeholder="Topic (optional)"
              value={q.topic}
              onChange={(e) => setQ({ ...q, topic: e.target.value })}
            />

            <button
              style={{
                padding: 12,
                border: 0,
                borderRadius: 8,
                background: "#7c3aed",
                color: "white",
                cursor: "pointer",
              }}
            >
              Save question
            </button>
          </form>
        </>
      )}

      <h2 style={{ marginTop: 28 }}>CBT objective question bank</h2>
      <p style={{ color: "#64748b", lineHeight: 1.6 }}>Only multiple-choice, true/false and multiple-select questions belong here. The written examination is conducted separately on paper and marked by teachers from the Written Assessment Marking page.</p>
      {exam.questions?.some((item: any) => item.type === "theory") && (
        <p style={{ color: "#92400e", background: "#fffbeb", padding: 12, borderRadius: 8, lineHeight: 1.5 }}>Legacy CBT written-response questions are retained for historical attempts. New examinations use objective-only CBT questions; the paper-based written assessment is marked separately.</p>
      )}

      {(exam.questions || []).map((item: any, i: number) => (
        <article
          key={item._id || i}
          style={{
            padding: 14,
            border: "1px solid #e5e7eb",
            borderRadius: 10,
            marginBottom: 9,
          }}
        >
          <strong>
            {i + 1}. {item.prompt}
          </strong>

          <p style={{ color: "#64748b", margin: "5px 0" }}>
            {item.type} · {item.marks} marks
          </p>
        </article>
      ))}
    </main>
  );
}
