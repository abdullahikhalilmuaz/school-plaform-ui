"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  RefreshCw,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import api, { SCHOOL_STORAGE_KEY } from "@/lib/api";

type ExaminationInfo = {
  _id: string;
  title: string;
  status: "draft" | "active" | "closed" | "published" | string;
  totalMarks: number;
  questionCount: number;
  objectiveWeight: number;
  theoryWeight: number;
  writtenMaximumMarks: number;
  classIds?: Array<{ _id: string; name: string; level?: string; arm?: string }>;
};

type StaffTeacher = {
  _id: string;
  status?: string;
  category?: string;
  designation?: string;
  userId?: {
    _id: string;
    name?: string;
    email?: string;
    role?: string;
    isActive?: boolean;
  } | string;
};

type MarkerAssignment = {
  _id: string;
  teacherId?: { _id: string; name?: string; email?: string } | string;
  classIds?: Array<{ _id: string; name?: string; level?: string; arm?: string } | string>;
};

type MarkingScript = {
  _id: string;
  student?: {
    firstName?: string;
    lastName?: string;
    admissionNumber?: string;
  } | null;
  status: string;
  submittedAt?: string;
  objectiveScore: number;
  writtenMark: number | null;
  writtenMaximumMarks: number;
  writtenFeedback: string;
  writtenContribution: number;
  totalScore: number;
  writtenMarked: boolean;
  writtenMarkRequired: boolean;
  published: boolean;
};

const formatScore = (value: number) =>
  Number.isFinite(value) ? Number(value.toFixed(2)).toString() : "0";

export default function ExamMarkingPage() {
  const params = useSearchParams();
  const examId = params.get("exam") || "";
  const [examination, setExamination] = useState<ExaminationInfo | null>(null);
  const [scripts, setScripts] = useState<MarkingScript[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [canPublish, setCanPublish] = useState(false);
  const [canManageAssignments, setCanManageAssignments] = useState(false);
  const [teachers, setTeachers] = useState<StaffTeacher[]>([]);
  const [assignments, setAssignments] = useState<MarkerAssignment[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [selectedClassIds, setSelectedClassIds] = useState<string[]>([]);
  const [assigning, setAssigning] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentMessage, setAssignmentMessage] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    if (!examId) {
      setError("No examination was selected. Open Written Assessment Marks from an examination.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setAssignmentError("");
    try {
      const [response, userResponse] = await Promise.all([
        api.get(`/examinations/${examId}/marking`),
        api.get("/auth/me"),
      ]);
      const data = response.data?.data || {};
      const examData = data.examination || null;
      setExamination(examData);
      setScripts(Array.isArray(data.scripts) ? data.scripts : []);

      const user =
        userResponse.data?.data?.user ??
        userResponse.data?.user ??
        userResponse.data?.data;
      const isAdministrator = ["super_admin", "school_admin"].includes(
        String(user?.role || ""),
      );
      setCanPublish(isAdministrator);
      setCanManageAssignments(isAdministrator);

      const classes = Array.isArray(examData?.classIds) ? examData.classIds : [];
      const availableClassIds = classes
        .map((item: any) => String(item?._id || ""))
        .filter(Boolean);
      setSelectedClassIds((current) => {
        const stillAllowed = current.filter((id) => availableClassIds.includes(id));
        return stillAllowed.length ? stillAllowed : availableClassIds;
      });

      if (isAdministrator) {
        try {
          const selectedSchoolId = window.localStorage.getItem(SCHOOL_STORAGE_KEY) || "";
          const staffConfig = selectedSchoolId
            ? { headers: { "x-school-id": selectedSchoolId } }
            : undefined;
          const [staffResponse, assignmentResponse] = await Promise.all([
            api.get("/staff", staffConfig),
            api.get(`/examinations/${examId}/marking-assignments`),
          ]);

          const staffData = staffResponse.data?.data;
          const staffRows: StaffTeacher[] = Array.isArray(staffData)
            ? staffData
            : Array.isArray(staffData?.data)
              ? staffData.data
              : Array.isArray(staffData?.staff)
                ? staffData.staff
                : Array.isArray(staffData?.items)
                  ? staffData.items
                  : [];
          const activeTeachers = staffRows.filter((member) => {
            const linkedUser = typeof member.userId === "object" ? member.userId : null;
            return (
              member.status === "active" &&
              member.category === "teaching" &&
              Boolean(linkedUser?._id) &&
              linkedUser?.role === "teacher" &&
              linkedUser?.isActive !== false
            );
          });
          setTeachers(activeTeachers);
          const assignmentData = assignmentResponse.data?.data;
          setAssignments(Array.isArray(assignmentData) ? assignmentData : []);
        } catch (assignmentLoadError: any) {
          setTeachers([]);
          setAssignments([]);
          setAssignmentError(
            assignmentLoadError.response?.data?.message ||
              "Unable to load teacher assignments. You can still mark students as an administrator.",
          );
        }
      } else {
        setTeachers([]);
        setAssignments([]);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load submitted students.");
      setCanPublish(false);
      setCanManageAssignments(false);
    } finally {
      setLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    void load();
  }, [load]);

  const writtenWeight = Number(examination?.theoryWeight ?? 0);
  const objectiveWeight = Number(examination?.objectiveWeight ?? 100);
  const totalMarks = Number(examination?.totalMarks ?? 100);
  const writtenMaximumMarks = Number(examination?.writtenMaximumMarks ?? 100);
  const objectiveMaximumContribution = (totalMarks * objectiveWeight) / 100;
  const writtenMaximumContribution = (totalMarks * writtenWeight) / 100;

  const markedCount = useMemo(
    () => scripts.filter((script) => !script.writtenMarkRequired || script.writtenMarked).length,
    [scripts],
  );
  const pendingCount = scripts.length - markedCount;
  const allWrittenMarksComplete = pendingCount === 0;
  const canPublishNow =
    Boolean(examination) &&
    examination?.status === "closed" &&
    allWrittenMarksComplete &&
    !publishing;

  const toggleAssignedClass = (classId: string) => {
    setSelectedClassIds((current) =>
      current.includes(classId)
        ? current.filter((id) => id !== classId)
        : [...current, classId],
    );
  };

  const assignTeacher = async () => {
    if (!selectedTeacherId || selectedClassIds.length === 0) {
      setAssignmentError("Select an active teacher and at least one examination class.");
      return;
    }
    setAssigning(true);
    setAssignmentError("");
    setAssignmentMessage("");
    try {
      await api.post(`/examinations/${examId}/marking-assignments`, {
        teacherId: selectedTeacherId,
        classIds: selectedClassIds,
      });
      const response = await api.get(`/examinations/${examId}/marking-assignments`);
      const rows = response.data?.data;
      setAssignments(Array.isArray(rows) ? rows : []);
      setAssignmentMessage("Teacher assignment saved. The teacher can now open Written Assessment Marks for the assigned classes.");
    } catch (err: any) {
      setAssignmentError(err.response?.data?.message || "Could not save the teacher assignment.");
    } finally {
      setAssigning(false);
    }
  };

  const saveMark = async (
    attemptId: string,
    writtenMark: number,
    feedback: string,
  ) => {
    setSavingId(attemptId);
    setError("");
    setMessage("");
    try {
      const response = await api.put(
        `/examinations/${examId}/marking/${attemptId}`,
        { writtenMark, feedback },
      );
      setMessage(
        response.data?.message || "Written assessment mark saved and total recalculated.",
      );
      await load();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not save the written mark.");
    } finally {
      setSavingId(null);
    }
  };

  const publishResults = async () => {
    if (!examination || examination.status !== "closed") {
      setError("Close the examination from the Examinations dashboard before publishing results.");
      return;
    }
    if (!allWrittenMarksComplete) {
      setError(`Enter written marks for all students first. ${pendingCount} student(s) are still pending.`);
      return;
    }
    if (!window.confirm("Publish the final scores for this examination? Published results cannot be changed.")) {
      return;
    }

    setPublishing(true);
    setError("");
    setMessage("");
    try {
      const response = await api.post(`/examinations/${examId}/publish`);
      setMessage(response.data?.message || "Results published successfully.");
      await load();
    } catch (err: any) {
      setError(err.response?.data?.message || "Results could not be published.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <main style={pageStyle}>
      <Link href="/dashboard/examinations" style={backLink}>
        ← Back to examinations
      </Link>

      <header style={headerStyle}>
        <div>
          <div style={eyebrowStyle}>EXAMINATION ASSESSMENT</div>
          <h1 style={{ margin: "6px 0 5px", fontSize: 28, color: "#172033" }}>
            Written assessment marking
          </h1>
          <p style={{ margin: 0, color: "#64748b" }}>
            {examination?.title || "Loading examination..."}
          </p>
        </div>
        <div style={headerActions}>
          <button type="button" onClick={() => void load()} style={secondaryButton} disabled={loading}>
            <RefreshCw size={15} /> Refresh
          </button>
          {canPublish && examination?.status !== "published" && (
            <button
              type="button"
              onClick={() => void publishResults()}
              style={{ ...primaryButton, opacity: canPublishNow ? 1 : 0.55 }}
              disabled={!canPublishNow}
              title={examination?.status !== "closed" ? "Close the examination before publishing" : pendingCount > 0 ? "Complete all written marks first" : "Publish final examination results"}
            >
              {publishing ? <Loader2 size={15} className="spin" /> : <Send size={15} />}
              {publishing ? "Publishing..." : "Publish results"}
            </button>
          )}
        </div>
      </header>

      {error && <div role="alert" style={errorBox}><AlertCircle size={18} />{error}</div>}
      {message && <div role="status" style={successBox}><CheckCircle2 size={18} />{message}</div>}

      {examination && (
        <>
          <section style={summaryGrid}>
            <Summary label="CBT contribution" value={`${objectiveWeight}%`} detail={`Maximum ${formatScore(objectiveMaximumContribution)} / ${totalMarks}`} />
            <Summary label="Written paper" value={`${writtenWeight}%`} detail={`Teacher enters marks out of ${formatScore(writtenMaximumMarks)}`} />
            <Summary label="Submitted students" value={String(scripts.length)} detail="Submitted or expired attempts" />
            <Summary label="Written marks completed" value={`${markedCount} / ${scripts.length}`} detail={pendingCount ? `${pendingCount} still need marking` : "All submitted students marked"} />
          </section>

          <section style={instructionCard}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <ShieldCheck size={20} color="#7c3aed" />
              <div>
                <strong style={{ color: "#312e81" }}>How final scoring works</strong>
                <p style={{ margin: "5px 0 0", color: "#475569", lineHeight: 1.6, fontSize: 13 }}>
                  The CBT score is already marked automatically. Enter each student's separate paper-based written examination mark. The system converts it to the written percentage and adds both contributions into the final score out of {totalMarks}.
                </p>
                <p style={{ margin: "5px 0 0", color: "#475569", fontSize: 13 }}>
                  Example: with a 50/50 split, a written mark of 100/100 contributes 50 marks to the final result.
                </p>
              </div>
            </div>
          </section>

          {examination.status === "active" && (
            <div style={warningBox}>
              <AlertCircle size={18} />
              <span>The examination is still active. You can mark submitted students now, but close the examination from the Examinations dashboard before publishing results.</span>
            </div>
          )}
          {examination.status === "published" && (
            <div style={successBox}><CheckCircle2 size={18} />Final results have been published. Marks are read-only.</div>
          )}
        </>
      )}

      {canManageAssignments && examination && examination.status !== "published" && (
        <section style={assignmentPanel}>
          <div style={{ marginBottom: 14 }}>
            <h2 style={{ margin: 0, color: "#172033", fontSize: 19 }}>Assign written-assessment markers</h2>
            <p style={{ margin: "5px 0 0", color: "#64748b", fontSize: 13, lineHeight: 1.5 }}>
              Assign an active teacher to one or more classes in this examination. Teachers will only see and mark students in their assigned classes.
            </p>
          </div>
          {assignmentError && <div role="alert" style={errorBox}><AlertCircle size={17} />{assignmentError}</div>}
          {assignmentMessage && <div role="status" style={successBox}><CheckCircle2 size={17} />{assignmentMessage}</div>}
          <div style={assignmentFormGrid}>
            <label style={{ display: "grid", gap: 6, color: "#334155", fontSize: 13, fontWeight: 700 }}>
              Teacher
              <select value={selectedTeacherId} onChange={(event) => setSelectedTeacherId(event.target.value)} style={assignmentSelect}>
                <option value="">Select active teacher</option>
                {teachers.map((member) => {
                  const linkedUser = typeof member.userId === "object" ? member.userId : null;
                  if (!linkedUser) return null;
                  return <option key={linkedUser._id} value={linkedUser._id}>{linkedUser.name || linkedUser.email || member.designation || "Teacher"}{member.designation ? ` · ${member.designation}` : ""}</option>;
                })}
              </select>
            </label>
            <div>
              <div style={{ color: "#334155", fontSize: 13, fontWeight: 700, marginBottom: 7 }}>Classes this teacher will mark</div>
              <div style={classCheckGrid}>
                {(examination.classIds || []).map((classItem) => (
                  <label key={classItem._id} style={classCheckLabel}>
                    <input type="checkbox" checked={selectedClassIds.includes(classItem._id)} onChange={() => toggleAssignedClass(classItem._id)} />
                    <span>{classItem.name}{classItem.level ? ` · ${classItem.level}` : ""}{classItem.arm ? ` ${classItem.arm}` : ""}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <button type="button" onClick={() => void assignTeacher()} disabled={assigning || !selectedTeacherId || selectedClassIds.length === 0} style={{ ...primaryButton, marginTop: 13, opacity: assigning || !selectedTeacherId || selectedClassIds.length === 0 ? 0.55 : 1 }}>
            {assigning ? <Loader2 size={15} className="spin" /> : <Users size={15} />}
            {assigning ? "Saving assignment..." : "Assign teacher"}
          </button>
          <div style={{ marginTop: 18, borderTop: "1px solid #e5e7eb", paddingTop: 14 }}>
            <strong style={{ color: "#172033", fontSize: 14 }}>Current assignments</strong>
            {assignments.length === 0 ? (
              <p style={{ color: "#64748b", fontSize: 13, marginBottom: 0 }}>No teachers have been assigned yet. Administrators can still mark all submitted students.</p>
            ) : (
              <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
                {assignments.map((assignment) => {
                  const teacher = typeof assignment.teacherId === "object" ? assignment.teacherId : null;
                  const assignedClasses = (assignment.classIds || []).map((item) => typeof item === "string" ? item : item.name || "Class");
                  return <div key={assignment._id} style={assignmentRow}>
                    <div><strong>{teacher?.name || teacher?.email || "Assigned teacher"}</strong><small style={{ display: "block", color: "#64748b", marginTop: 3 }}>{teacher?.email || ""}</small></div>
                    <span style={{ color: "#475569", fontSize: 12 }}>{assignedClasses.join(", ") || "No classes returned"}</span>
                  </div>;
                })}
              </div>
            )}
          </div>
          {teachers.length === 0 && <p style={{ color: "#92400e", fontSize: 12, marginBottom: 0 }}>No active teaching staff with an active teacher login were found for the selected school.</p>}
        </section>
      )}

      <section style={{ marginTop: 22 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 12 }}>
          <h2 style={{ margin: 0, color: "#172033", fontSize: 19 }}>Submitted students</h2>
          <span style={{ color: "#64748b", fontSize: 12 }}><Users size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }} />{scripts.length} records</span>
        </div>

        {loading ? (
          <div style={emptyCard}><Loader2 className="spin" size={22} />Loading submitted examination attempts...</div>
        ) : scripts.length === 0 ? (
          <div style={emptyCard}><ClipboardCheck size={28} /><strong>No submitted attempts yet</strong><span>Students will appear here after they submit their CBT examination.</span></div>
        ) : (
          <div style={{ display: "grid", gap: 13 }}>
            {scripts.map((script) => (
              <WrittenMarkCard
                key={script._id}
                script={script}
                totalMarks={totalMarks}
                objectiveMaximumContribution={objectiveMaximumContribution}
                writtenMaximumContribution={writtenMaximumContribution}
                writtenMaximumMarks={writtenMaximumMarks}
                readOnly={examination?.status === "published" || script.published}
                saving={savingId === script._id}
                onSave={saveMark}
              />
            ))}
          </div>
        )}
      </section>

      {canPublish && examination?.status !== "published" && (
        <section style={publishPanel}>
          <div>
            <strong style={{ color: "#172033" }}>Final result publication</strong>
            <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 13 }}>
              {examination?.status !== "closed"
                ? "First close the examination from the Examinations dashboard."
                : pendingCount > 0
                  ? `${pendingCount} student(s) still need written marks.`
                  : "All submitted students are marked. You can publish the final scores."}
            </p>
          </div>
          <button type="button" onClick={() => void publishResults()} style={{ ...primaryButton, opacity: canPublishNow ? 1 : 0.55 }} disabled={!canPublishNow}>
            {publishing ? "Publishing..." : "Publish results"}
          </button>
        </section>
      )}
    </main>
  );
}

function Summary({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div style={summaryCard}>
      <span style={{ color: "#64748b", fontSize: 12 }}>{label}</span>
      <strong style={{ display: "block", marginTop: 7, fontSize: 23, color: "#312e81" }}>{value}</strong>
      <small style={{ display: "block", marginTop: 5, color: "#64748b", lineHeight: 1.4 }}>{detail}</small>
    </div>
  );
}

function WrittenMarkCard({
  script,
  totalMarks,
  objectiveMaximumContribution,
  writtenMaximumContribution,
  writtenMaximumMarks,
  readOnly,
  saving,
  onSave,
}: {
  script: MarkingScript;
  totalMarks: number;
  objectiveMaximumContribution: number;
  writtenMaximumContribution: number;
  writtenMaximumMarks: number;
  readOnly: boolean;
  saving: boolean;
  onSave: (attemptId: string, mark: number, feedback: string) => Promise<void>;
}) {
  const [mark, setMark] = useState(script.writtenMark === null ? "" : String(script.writtenMark));
  const [feedback, setFeedback] = useState(script.writtenFeedback || "");
  const hasWrittenMark = script.writtenMark !== null && script.writtenMark !== undefined;
  const parsedMark = mark.trim() === "" ? null : Number(mark);
  const previewWrittenContribution =
    parsedMark !== null && Number.isFinite(parsedMark) && writtenMaximumMarks > 0
      ? Math.round((parsedMark / writtenMaximumMarks) * writtenMaximumContribution * 100) / 100
      : null;
  const previewTotal = previewWrittenContribution === null
    ? script.totalScore
    : Math.round((script.objectiveScore + previewWrittenContribution) * 100) / 100;
  const valid = parsedMark !== null && Number.isFinite(parsedMark) && parsedMark >= 0 && parsedMark <= writtenMaximumMarks;
  const studentName = [script.student?.firstName, script.student?.lastName].filter(Boolean).join(" ") || "Student record unavailable";

  useEffect(() => {
    setMark(script.writtenMark === null || script.writtenMark === undefined ? "" : String(script.writtenMark));
    setFeedback(script.writtenFeedback || "");
  }, [script.writtenMark, script.writtenFeedback]);

  return (
    <article style={studentCard}>
      <div style={studentHead}>
        <div>
          <h3 style={{ margin: 0, color: "#172033", fontSize: 16 }}>{studentName}</h3>
          <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 12 }}>
            Admission number: {script.student?.admissionNumber || "Not available"} · {script.status}
          </p>
        </div>
        <span style={hasWrittenMark || !script.writtenMarkRequired ? markedPill : pendingPill}>
          {hasWrittenMark || !script.writtenMarkRequired ? "Written mark saved" : "Awaiting written mark"}
        </span>
      </div>

      <div style={scoreGrid}>
        <ScoreBlock label="CBT contribution" value={`${formatScore(script.objectiveScore)} / ${formatScore(objectiveMaximumContribution)}`} />
        <ScoreBlock label="Written contribution" value={`${formatScore(script.writtenContribution)} / ${formatScore(writtenMaximumContribution)}`} />
        <ScoreBlock label="Current final score" value={`${formatScore(script.totalScore)} / ${formatScore(totalMarks)}`} />
        <ScoreBlock label="Preview after entry" value={`${formatScore(previewTotal)} / ${formatScore(totalMarks)}`} />
      </div>

      {script.writtenMarkRequired ? (
        <div style={markForm}>
          <label style={labelStyle} htmlFor={`written-mark-${script._id}`}>Written paper mark (out of {formatScore(writtenMaximumMarks)})</label>
          <div style={inputRow}>
            <input
              id={`written-mark-${script._id}`}
              type="number"
              min="0"
              max={writtenMaximumMarks}
              step="0.5"
              value={mark}
              onChange={(event) => setMark(event.target.value)}
              disabled={readOnly || saving}
              placeholder={`Enter 0 – ${formatScore(writtenMaximumMarks)}`}
              style={markInput}
            />
            <input
              value={feedback}
              onChange={(event) => setFeedback(event.target.value)}
              disabled={readOnly || saving}
              maxLength={2000}
              placeholder="Teacher feedback (optional)"
              style={feedbackInput}
            />
            {!readOnly && (
              <button
                type="button"
                onClick={() => valid && void onSave(script._id, parsedMark as number, feedback)}
                disabled={!valid || saving}
                style={{ ...primaryButton, opacity: !valid || saving ? 0.55 : 1 }}
              >
                {saving ? <Loader2 size={15} className="spin" /> : <CheckCircle2 size={15} />}
                {saving ? "Saving..." : "Save mark"}
              </button>
            )}
          </div>
          <small style={{ color: "#64748b" }}>
            {previewWrittenContribution === null
              ? `This mark contributes up to ${formatScore(writtenMaximumContribution)} points to the final score.`
              : `This written mark contributes ${formatScore(previewWrittenContribution)} points to the final score.`}
          </small>
        </div>
      ) : (
        <p style={{ color: "#64748b", fontSize: 13, marginBottom: 0 }}>No written assessment mark is required for this examination.</p>
      )}
    </article>
  );
}

function ScoreBlock({ label, value }: { label: string; value: string }) {
  return (
    <div style={scoreBlock}>
      <small style={{ color: "#64748b" }}>{label}</small>
      <strong style={{ display: "block", marginTop: 5, color: "#1e293b" }}>{value}</strong>
    </div>
  );
}

const pageStyle: React.CSSProperties = { maxWidth: 1180, margin: "0 auto", padding: "28px 18px 70px", color: "#172033" };
const backLink: React.CSSProperties = { display: "inline-block", color: "#7c3aed", textDecoration: "none", fontWeight: 700, marginBottom: 20, fontSize: 13 };
const headerStyle: React.CSSProperties = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 20 };
const eyebrowStyle: React.CSSProperties = { color: "#7c3aed", letterSpacing: 1.2, fontSize: 11, fontWeight: 800 };
const headerActions: React.CSSProperties = { display: "flex", gap: 8, flexWrap: "wrap" };
const summaryGrid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12, marginBottom: 15 };
const summaryCard: React.CSSProperties = { border: "1px solid #e8e4f2", borderRadius: 12, padding: 16, background: "#fff", boxShadow: "0 4px 15px rgba(31,41,55,.04)" };
const instructionCard: React.CSSProperties = { background: "#faf8ff", border: "1px solid #e9d5ff", borderRadius: 12, padding: 15, marginBottom: 14 };
const warningBox: React.CSSProperties = { display: "flex", gap: 10, alignItems: "center", background: "#fffbeb", color: "#92400e", border: "1px solid #fde68a", borderRadius: 10, padding: 13, marginTop: 12, fontSize: 13 };
const errorBox: React.CSSProperties = { display: "flex", gap: 9, alignItems: "center", background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", borderRadius: 9, padding: 12, marginBottom: 12, fontSize: 13 };
const successBox: React.CSSProperties = { display: "flex", gap: 9, alignItems: "center", background: "#f0fdf4", color: "#166534", border: "1px solid #bbf7d0", borderRadius: 9, padding: 12, marginBottom: 12, fontSize: 13 };
const studentCard: React.CSSProperties = { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 18, boxShadow: "0 4px 15px rgba(31,41,55,.035)" };
const studentHead: React.CSSProperties = { display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 15 };
const scoreGrid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))", gap: 9, marginBottom: 16 };
const scoreBlock: React.CSSProperties = { background: "#f8fafc", borderRadius: 9, padding: 11, fontSize: 12 };
const markForm: React.CSSProperties = { borderTop: "1px solid #edf0f4", paddingTop: 14 };
const labelStyle: React.CSSProperties = { display: "block", fontWeight: 700, fontSize: 13, marginBottom: 7, color: "#334155" };
const inputRow: React.CSSProperties = { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 7 };
const markInput: React.CSSProperties = { flex: "0 0 190px", minWidth: 150, border: "1px solid #cbd5e1", borderRadius: 8, padding: "10px 12px", fontSize: 14 };
const feedbackInput: React.CSSProperties = { flex: "1 1 240px", minWidth: 180, border: "1px solid #cbd5e1", borderRadius: 8, padding: "10px 12px", fontSize: 14 };
const primaryButton: React.CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, border: 0, borderRadius: 8, padding: "10px 14px", background: "#7c3aed", color: "#fff", fontWeight: 700, cursor: "pointer" };
const secondaryButton: React.CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 14px", background: "#fff", color: "#334155", fontWeight: 700, cursor: "pointer" };
const markedPill: React.CSSProperties = { background: "#dcfce7", color: "#166534", padding: "6px 10px", borderRadius: 30, fontSize: 11, fontWeight: 800 };
const pendingPill: React.CSSProperties = { background: "#fef3c7", color: "#92400e", padding: "6px 10px", borderRadius: 30, fontSize: 11, fontWeight: 800 };
const emptyCard: React.CSSProperties = { display: "grid", justifyItems: "center", gap: 8, padding: 34, color: "#64748b", border: "1px dashed #cbd5e1", borderRadius: 12, background: "#fff", textAlign: "center" };
const assignmentPanel: React.CSSProperties = { marginTop: 22, padding: 18, background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, boxShadow: "0 4px 15px rgba(31,41,55,.035)" };
const assignmentFormGrid: React.CSSProperties = { display: "grid", gridTemplateColumns: "minmax(220px, 1fr) minmax(280px, 1.4fr)", gap: 16, alignItems: "start" };
const assignmentSelect: React.CSSProperties = { width: "100%", border: "1px solid #cbd5e1", borderRadius: 8, padding: "10px 12px", color: "#172033", background: "#fff", fontSize: 14 };
const classCheckGrid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 8 };
const classCheckLabel: React.CSSProperties = { display: "flex", alignItems: "center", gap: 7, border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 10px", color: "#475569", fontSize: 12, cursor: "pointer" };
const assignmentRow: React.CSSProperties = { display: "grid", gridTemplateColumns: "minmax(160px, .8fr) minmax(180px, 1.2fr)", gap: 10, border: "1px solid #eef2f7", borderRadius: 9, padding: 11, alignItems: "center" };
const publishPanel: React.CSSProperties = { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, flexWrap: "wrap", marginTop: 22, padding: 16, background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12 };
