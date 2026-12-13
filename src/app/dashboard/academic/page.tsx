"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  GitCompare,
  GraduationCap,
  Layers3,
  Loader2,
  Plus,
  RefreshCw,
  School as SchoolIcon,
  Search,
  Users,
} from "lucide-react";
import api, { SCHOOL_STORAGE_KEY } from "@/lib/api";
import styles from "./academic.module.css";

interface School {
  _id: string;
  name: string;
  slug: string;
  code: string;
  primaryColor: string;
}

interface AcademicSession {
  _id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  isActive: boolean;
}

interface AcademicTerm {
  _id: string;
  name: string;
  academicSessionId: string | { _id: string; name: string };
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  isActive: boolean;
}

interface Subject {
  _id: string;
  name: string;
  code: string;
  category: string;
  isActive: boolean;
}

interface SchoolClass {
  _id: string;
  name: string;
  level: string;
  arm: string;
  classTeacher?:
    | {
        _id: string;
        name: string;
        email: string;
      }
    | string;
}

interface Teacher {
  _id: string;
  staffNumber: string;
  designation: string;
  userId: {
    _id: string;
    name: string;
    email: string;
  };
}

interface Assignment {
  _id: string;
  classId: SchoolClass | string;
  subjectId: Subject | string;
  academicSessionId: AcademicSession | string;
  teacherId?:
    | {
        _id: string;
        name: string;
        email: string;
      }
    | string;
}

type Section = "classes" | "sessions" | "terms" | "subjects" | "assignments";

const sections: { id: Section; label: string; icon: typeof CalendarDays }[] = [
  { id: "classes", label: "Classes", icon: Users },
  { id: "sessions", label: "Sessions", icon: CalendarDays },
  { id: "terms", label: "Terms", icon: Layers3 },
  { id: "subjects", label: "Subjects", icon: BookOpen },
  { id: "assignments", label: "Class subjects", icon: GraduationCap },
];

function getData<T>(response: { data: { data?: T } }): T {
  return response.data.data as T;
}

function getError(error: unknown): string {
  const e = error as {
    response?: { data?: { message?: string; error?: string } };
    message?: string;
  };

  return (
    e.response?.data?.message ||
    e.response?.data?.error ||
    e.message ||
    "Something went wrong. Please try again."
  );
}

function formatDate(value: string) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString();
}

export default function AcademicPage() {
  const router = useRouter();

  const [schools, setSchools] = useState<School[]>([]);
  const [schoolId, setSchoolId] = useState("");
  const [section, setSection] = useState<Section>("sessions");

  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [terms, setTerms] = useState<AcademicTerm[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);

  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [sessionForm, setSessionForm] = useState({
    name: "",
    startDate: "",
    endDate: "",
  });

  const [termForm, setTermForm] = useState({
    academicSessionId: "",
    name: "",
    startDate: "",
    endDate: "",
  });

  const [subjectForm, setSubjectForm] = useState({
    name: "",
    code: "",
    category: "core",
  });

  const [assignmentForm, setAssignmentForm] = useState({
    classId: "",
    subjectId: "",
    academicSessionId: "",
    teacherId: "",
  });

  const [classTeacherForm, setClassTeacherForm] = useState({
    classId: "",
    teacherId: "",
  });

  const [classForm, setClassForm] = useState({
    name: "",
    level: "Primary",
    arm: "A",
    capacity: "40",
  });

  const [classSearch, setClassSearch] = useState("");
  const [classLevelFilter, setClassLevelFilter] = useState("All");

  useEffect(() => {
    if (schoolId) {
      localStorage.setItem(SCHOOL_STORAGE_KEY, schoolId);
    }
  }, [schoolId]);

  const schoolHeaders = useCallback(
    () => ({
      headers: { "x-school-id": schoolId },
    }),
    [schoolId],
  );

  const loadSchools = useCallback(async () => {
    const [userResponse, schoolResponse] = await Promise.all([
      api.get("/auth/me"),
      api.get("/schools/my-schools"),
    ]);

    const user = getData<{ role: string }>(userResponse);
    const schoolList = getData<School[]>(schoolResponse);

    setSchools(schoolList);

    if (!["super_admin", "school_admin"].includes(user.role)) {
      setError("You do not have permission to manage academic settings.");
      return;
    }

    if (schoolList.length > 0) {
      const savedSchoolId =
        typeof window !== "undefined"
          ? localStorage.getItem(SCHOOL_STORAGE_KEY)
          : null;

      const validSavedSchool = schoolList.find(
        (school) => school._id === savedSchoolId,
      );

      setSchoolId(
        (current) => current || validSavedSchool?._id || schoolList[0]._id,
      );
    }
  }, []);

  const loadAcademicData = useCallback(async () => {
    if (!schoolId) return;

    setLoading(true);
    setError("");

    try {
      const config = schoolHeaders();

      const [
        sessionResponse,
        termResponse,
        subjectResponse,
        classResponse,
        assignmentResponse,
        teacherResponse,
      ] = await Promise.all([
        api.get("/academic/sessions", config),
        api.get("/academic/terms", config),
        api.get("/academic/subjects", config),
        api.get("/management/classes", config),
        api.get("/academic/class-subjects", config),
        api.get("/staff/teachers", config),
      ]);

      const sessionData = getData<AcademicSession[]>(sessionResponse) || [];
      const termData = getData<AcademicTerm[]>(termResponse) || [];
      const subjectData = getData<Subject[]>(subjectResponse) || [];
      const classData = getData<SchoolClass[]>(classResponse) || [];
      const assignmentData = getData<Assignment[]>(assignmentResponse) || [];
      const teacherData = getData<Teacher[]>(teacherResponse) || [];

      setSessions(sessionData);
      setTerms(termData);
      setSubjects(subjectData);
      setClasses(classData);
      setAssignments(assignmentData);
      setTeachers(teacherData);

      setTermForm((current) => ({
        ...current,
        academicSessionId: sessionData.some(
          (item) => item._id === current.academicSessionId,
        )
          ? current.academicSessionId
          : sessionData.find((item) => item.isCurrent)?._id ||
            sessionData[0]?._id ||
            "",
      }));

      setAssignmentForm((current) => ({
        ...current,
        academicSessionId: sessionData.some(
          (item) => item._id === current.academicSessionId,
        )
          ? current.academicSessionId
          : sessionData.find((item) => item.isCurrent)?._id ||
            sessionData[0]?._id ||
            "",
        classId: classData.some((item) => item._id === current.classId)
          ? current.classId
          : classData[0]?._id || "",
        subjectId: subjectData.some((item) => item._id === current.subjectId)
          ? current.subjectId
          : subjectData[0]?._id || "",
      }));

      setClassTeacherForm((current) => ({
        ...current,
        classId: classData.some((item) => item._id === current.classId)
          ? current.classId
          : classData[0]?._id || "",
      }));
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, [schoolId, schoolHeaders]);

  useEffect(() => {
    loadSchools().catch((err) => {
      setError(getError(err));
      setInitialLoading(false);

      if (
        (err as { response?: { status?: number } }).response?.status === 401
      ) {
        router.replace("/login");
      }
    });
  }, [loadSchools, router]);

  useEffect(() => {
    if (schoolId) loadAcademicData();
  }, [schoolId, loadAcademicData]);

  const submit = async (
    event: FormEvent<HTMLFormElement>,
    endpoint: string,
    payload: Record<string, unknown>,
    successMessage: string,
  ) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await api.post(endpoint, payload, schoolHeaders());
      setNotice(successMessage);
      await loadAcademicData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const setCurrent = async (endpoint: string, label: string) => {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await api.patch(endpoint, {}, schoolHeaders());
      setNotice(`${label} successfully set as current.`);
      await loadAcademicData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const assignClassTeacher = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!classTeacherForm.classId) {
      setError("Select a class first.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await api.patch(
        `/management/classes/${classTeacherForm.classId}/teacher`,
        { teacherId: classTeacherForm.teacherId || null },
        schoolHeaders(),
      );

      setNotice(
        classTeacherForm.teacherId
          ? "Class teacher assigned successfully."
          : "Class teacher assignment removed.",
      );

      await loadAcademicData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const createClass = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await api.post(
        "/management/classes",
        {
          name: classForm.name.trim(),
          level: classForm.level,
          arm: classForm.arm.trim(),
          capacity: Number(classForm.capacity) || 40,
        },
        schoolHeaders(),
      );

      setClassForm({
        name: "",
        level: "Primary",
        arm: "A",
        capacity: "40",
      });

      setNotice("Class created successfully.");
      await loadAcademicData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const sessionName = (id: string | { _id: string; name: string }) =>
    typeof id === "string"
      ? sessions.find((session) => session._id === id)?.name || "Session"
      : id?.name || "Session";

  const className = (id: string | SchoolClass) =>
    typeof id === "string"
      ? classes.find((item) => item._id === id)?.name || "Class"
      : id.name;

  const subjectName = (id: string | Subject) =>
    typeof id === "string"
      ? subjects.find((item) => item._id === id)?.name || "Subject"
      : id.name;

  const teacherName = (id?: Assignment["teacherId"]) =>
    typeof id === "object" && id ? id.name : "Not assigned";

  const filteredClasses = classes.filter((item) => {
    const search = classSearch.trim().toLowerCase();

    const matchesSearch =
      !search ||
      item.name.toLowerCase().includes(search) ||
      item.level.toLowerCase().includes(search) ||
      item.arm.toLowerCase().includes(search);

    const matchesLevel =
      classLevelFilter === "All" || item.level === classLevelFilter;

    return matchesSearch && matchesLevel;
  });

  const classLevels = Array.from(
    new Set(classes.map((item) => item.level)),
  ).sort();

  if (initialLoading) {
    return (
      <main className={styles.loadingPage}>
        <Loader2 className={styles.spinner} />
        Loading academic management...
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <SchoolIcon size={22} />
          </div>
          <div>
            <strong>Great Achievers</strong>
            <span>Academic Management</span>
          </div>
        </div>

        <button
          className={styles.backButton}
          onClick={() => router.push("/dashboard")}
        >
          Back to dashboard
        </button>
      </header>

      <div className={styles.content}>
        <div className={styles.pageHeading}>
          <div>
            <span className={styles.eyebrow}>SCHOOL ADMINISTRATION</span>
            <h1>Academic management</h1>
            <p>Manage academic calendars, subjects and class assignments.</p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Link
              href="/dashboard/academic/class-reconciliation"
              className={styles.refreshButton}
              style={{ textDecoration: "none" }}
            >
              <GitCompare size={16} />
              Class Reconciliation
            </Link>

            <button
              className={styles.refreshButton}
              onClick={loadAcademicData}
              disabled={loading || !schoolId}
            >
              <RefreshCw size={16} className={loading ? styles.spinning : ""} />
              Refresh
            </button>
          </div>
        </div>

        <section className={styles.schoolPanel}>
          <div className={styles.schoolIcon}>
            <SchoolIcon size={21} />
          </div>
          <div className={styles.schoolInfo}>
            <span>Currently managing</span>
            <strong>
              {schools.find((school) => school._id === schoolId)?.name ||
                "Select a school"}
            </strong>
          </div>
          <select
            value={schoolId}
            onChange={(event) => {
              const selectedId = event.target.value;

              setSchoolId(selectedId);
              localStorage.setItem(SCHOOL_STORAGE_KEY, selectedId);

              setNotice("");
              setError("");
            }}
            aria-label="Select school"
          >
            {schools.map((school) => (
              <option key={school._id} value={school._id}>
                {school.name}
              </option>
            ))}
          </select>
        </section>

        {error && <div className={styles.error}>{error}</div>}
        {notice && <div className={styles.notice}>{notice}</div>}

        <nav className={styles.tabs}>
          {sections.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`${styles.tab} ${section === id ? styles.activeTab : ""}`}
              onClick={() => setSection(id)}
            >
              <Icon size={17} />
              {label}
            </button>
          ))}
        </nav>

        {loading && (
          <div className={styles.loadingBar}>
            <Loader2 className={styles.spinner} size={17} />
            Updating school records...
          </div>
        )}

        {section === "classes" && (
          <div className={styles.classesLayout}>
            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Create a class</h2>
                  <p>Add a class to the selected school's directory.</p>
                </div>
                <Plus size={21} />
              </div>

              <form className={styles.form} onSubmit={createClass}>
                <label>
                  Class name
                  <input
                    required
                    placeholder="e.g. Primary 1"
                    value={classForm.name}
                    onChange={(event) =>
                      setClassForm({
                        ...classForm,
                        name: event.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Education level
                  <select
                    required
                    value={classForm.level}
                    onChange={(event) =>
                      setClassForm({
                        ...classForm,
                        level: event.target.value,
                      })
                    }
                  >
                    <option value="Nursery">Nursery</option>
                    <option value="Primary">Primary</option>
                    <option value="Secondary">Secondary</option>
                  </select>
                </label>

                <label>
                  Arm
                  <input
                    required
                    placeholder="e.g. A"
                    value={classForm.arm}
                    onChange={(event) =>
                      setClassForm({
                        ...classForm,
                        arm: event.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Student capacity
                  <input
                    type="number"
                    min="1"
                    max="500"
                    required
                    value={classForm.capacity}
                    onChange={(event) =>
                      setClassForm({
                        ...classForm,
                        capacity: event.target.value,
                      })
                    }
                  />
                </label>

                <button className={styles.primaryButton} disabled={saving}>
                  <Plus size={17} />
                  {saving ? "Creating class..." : "Create class"}
                </button>
              </form>

              <div className={styles.classSetupNote}>
                <strong>School's official class register</strong>
                <p>
                  Use Class Reconciliation to load the official 28 Daura
                  classes. This form is for adding individual classes when
                  needed.
                </p>
                <Link
                  href="/dashboard/academic/class-reconciliation"
                  className={styles.reconcileLink}
                >
                  <GitCompare size={16} />
                  Open class reconciliation
                </Link>
              </div>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Class directory</h2>
                  <p>
                    {filteredClasses.length} of {classes.length} classes
                    displayed.
                  </p>
                </div>
                <span className={styles.count}>{classes.length}</span>
              </div>

              <div className={styles.classFilters}>
                <div className={styles.classSearch}>
                  <Search size={17} />
                  <input
                    type="search"
                    placeholder="Search class name..."
                    value={classSearch}
                    onChange={(event) => setClassSearch(event.target.value)}
                  />
                </div>

                <select
                  value={classLevelFilter}
                  onChange={(event) => setClassLevelFilter(event.target.value)}
                  aria-label="Filter classes by level"
                >
                  <option value="All">All levels</option>
                  {classLevels.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              {filteredClasses.length === 0 ? (
                <div className={styles.classEmpty}>
                  <Users size={30} />
                  <strong>
                    {classes.length === 0
                      ? "No classes registered"
                      : "No matching classes"}
                  </strong>
                  <p>
                    {classes.length === 0
                      ? "Create a class or use class reconciliation to load the official class register."
                      : "Try another search term or select a different level."}
                  </p>
                </div>
              ) : (
                <div className={styles.classDirectory}>
                  {filteredClasses.map((item) => (
                    <article className={styles.classCard} key={item._id}>
                      <div className={styles.classCardIcon}>
                        <GraduationCap size={19} />
                      </div>

                      <div className={styles.classCardInfo}>
                        <strong>{item.name}</strong>
                        <span>{item.level}</span>
                        <small>
                          Class teacher:{" "}
                          {typeof item.classTeacher === "object" &&
                          item.classTeacher
                            ? item.classTeacher.name
                            : "Not assigned"}
                        </small>
                      </div>

                      <span className={styles.classArm}>{item.arm}</span>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {section === "sessions" && (
          <div className={styles.layout}>
            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Create academic session</h2>
                  <p>Add a new school year.</p>
                </div>
                <CalendarDays size={21} />
              </div>

              <form
                onSubmit={(event) =>
                  submit(
                    event,
                    "/academic/sessions",
                    sessionForm,
                    "Academic session created.",
                  )
                }
                className={styles.form}
              >
                <label>
                  Session name
                  <input
                    required
                    placeholder="e.g. 2026/2027"
                    value={sessionForm.name}
                    onChange={(e) =>
                      setSessionForm({ ...sessionForm, name: e.target.value })
                    }
                  />
                </label>
                <div className={styles.formRow}>
                  <label>
                    Start date
                    <input
                      required
                      type="date"
                      value={sessionForm.startDate}
                      onChange={(e) =>
                        setSessionForm({
                          ...sessionForm,
                          startDate: e.target.value,
                        })
                      }
                    />
                  </label>
                  <label>
                    End date
                    <input
                      required
                      type="date"
                      value={sessionForm.endDate}
                      onChange={(e) =>
                        setSessionForm({
                          ...sessionForm,
                          endDate: e.target.value,
                        })
                      }
                    />
                  </label>
                </div>
                <button className={styles.primaryButton} disabled={saving}>
                  <Plus size={17} /> {saving ? "Saving..." : "Create session"}
                </button>
              </form>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Academic sessions</h2>
                  <p>{sessions.length} session(s) recorded.</p>
                </div>
                <span className={styles.count}>{sessions.length}</span>
              </div>

              <div className={styles.recordList}>
                {sessions.length === 0 && (
                  <p className={styles.empty}>No sessions created yet.</p>
                )}
                {sessions.map((session) => (
                  <article className={styles.record} key={session._id}>
                    <div className={styles.recordMain}>
                      <strong>{session.name}</strong>
                      <span>
                        {formatDate(session.startDate)} –{" "}
                        {formatDate(session.endDate)}
                      </span>
                    </div>
                    <div className={styles.recordActions}>
                      {session.isCurrent ? (
                        <span className={styles.currentBadge}>
                          Current session
                        </span>
                      ) : (
                        <button
                          className={styles.smallButton}
                          disabled={saving}
                          onClick={() =>
                            setCurrent(
                              `/academic/sessions/${session._id}/current`,
                              "Session",
                            )
                          }
                        >
                          Set current
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {section === "terms" && (
          <div className={styles.layout}>
            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Create academic term</h2>
                  <p>Organize terms within an academic session.</p>
                </div>
                <Layers3 size={21} />
              </div>

              <form
                onSubmit={(event) =>
                  submit(
                    event,
                    "/academic/terms",
                    termForm,
                    "Academic term created.",
                  )
                }
                className={styles.form}
              >
                <label>
                  Academic session
                  <select
                    required
                    value={termForm.academicSessionId}
                    onChange={(e) =>
                      setTermForm({
                        ...termForm,
                        academicSessionId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select session</option>
                    {sessions.map((session) => (
                      <option key={session._id} value={session._id}>
                        {session.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Term name
                  <select
                    required
                    value={termForm.name}
                    onChange={(e) =>
                      setTermForm({ ...termForm, name: e.target.value })
                    }
                  >
                    <option value="">Select term</option>
                    <option value="First Term">First Term</option>
                    <option value="Second Term">Second Term</option>
                    <option value="Third Term">Third Term</option>
                  </select>
                </label>
                <div className={styles.formRow}>
                  <label>
                    Start date
                    <input
                      required
                      type="date"
                      value={termForm.startDate}
                      onChange={(e) =>
                        setTermForm({ ...termForm, startDate: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    End date
                    <input
                      required
                      type="date"
                      value={termForm.endDate}
                      onChange={(e) =>
                        setTermForm({ ...termForm, endDate: e.target.value })
                      }
                    />
                  </label>
                </div>
                <button
                  className={styles.primaryButton}
                  disabled={saving || sessions.length === 0}
                >
                  <Plus size={17} /> {saving ? "Saving..." : "Create term"}
                </button>
              </form>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Academic terms</h2>
                  <p>{terms.length} term(s) recorded.</p>
                </div>
                <span className={styles.count}>{terms.length}</span>
              </div>

              <div className={styles.recordList}>
                {terms.length === 0 && (
                  <p className={styles.empty}>No terms created yet.</p>
                )}
                {terms.map((term) => (
                  <article className={styles.record} key={term._id}>
                    <div className={styles.recordMain}>
                      <strong>{term.name}</strong>
                      <span>{sessionName(term.academicSessionId)}</span>
                      <span>
                        {formatDate(term.startDate)} –{" "}
                        {formatDate(term.endDate)}
                      </span>
                    </div>
                    {term.isCurrent ? (
                      <span className={styles.currentBadge}>Current term</span>
                    ) : (
                      <button
                        className={styles.smallButton}
                        disabled={saving}
                        onClick={() =>
                          setCurrent(
                            `/academic/terms/${term._id}/current`,
                            "Term",
                          )
                        }
                      >
                        Set current
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {section === "subjects" && (
          <div className={styles.layout}>
            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Create subject</h2>
                  <p>Add a subject to this school's catalogue.</p>
                </div>
                <BookOpen size={21} />
              </div>

              <form
                onSubmit={(event) =>
                  submit(
                    event,
                    "/academic/subjects",
                    subjectForm,
                    "Subject created.",
                  )
                }
                className={styles.form}
              >
                <label>
                  Subject name
                  <input
                    required
                    placeholder="e.g. Mathematics"
                    value={subjectForm.name}
                    onChange={(e) =>
                      setSubjectForm({ ...subjectForm, name: e.target.value })
                    }
                  />
                </label>
                <label>
                  Subject code
                  <input
                    required
                    placeholder="e.g. MTH101"
                    value={subjectForm.code}
                    onChange={(e) =>
                      setSubjectForm({ ...subjectForm, code: e.target.value })
                    }
                  />
                </label>
                <label>
                  Subject category
                  <select
                    value={subjectForm.category}
                    onChange={(e) =>
                      setSubjectForm({
                        ...subjectForm,
                        category: e.target.value,
                      })
                    }
                  >
                    <option value="core">Core</option>
                    <option value="elective">Elective</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <button className={styles.primaryButton} disabled={saving}>
                  <Plus size={17} /> {saving ? "Saving..." : "Create subject"}
                </button>
              </form>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Subject catalogue</h2>
                  <p>{subjects.length} subject(s) recorded.</p>
                </div>
                <span className={styles.count}>{subjects.length}</span>
              </div>

              <div className={styles.subjectGrid}>
                {subjects.length === 0 && (
                  <p className={styles.empty}>No subjects created yet.</p>
                )}
                {subjects.map((subject) => (
                  <article className={styles.subjectCard} key={subject._id}>
                    <div className={styles.subjectIcon}>
                      <BookOpen size={18} />
                    </div>
                    <div>
                      <strong>{subject.name}</strong>
                      <span>{subject.code}</span>
                    </div>
                    <span className={styles.category}>{subject.category}</span>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {section === "assignments" && (
          <div className={styles.layout}>
            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Assign subject to class</h2>
                  <p>Connect a subject to a class and session.</p>
                </div>
                <GraduationCap size={21} />
              </div>

              <form
                onSubmit={(event) =>
                  submit(
                    event,
                    "/academic/class-subjects",
                    {
                      ...assignmentForm,
                      teacherId: assignmentForm.teacherId || undefined,
                    },
                    "Subject assigned to class.",
                  )
                }
                className={styles.form}
              >
                <label>
                  Academic session
                  <select
                    required
                    value={assignmentForm.academicSessionId}
                    onChange={(e) =>
                      setAssignmentForm({
                        ...assignmentForm,
                        academicSessionId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select session</option>
                    {sessions.map((session) => (
                      <option key={session._id} value={session._id}>
                        {session.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Class
                  <select
                    required
                    value={assignmentForm.classId}
                    onChange={(e) =>
                      setAssignmentForm({
                        ...assignmentForm,
                        classId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select class</option>
                    {classes.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name} — {item.level}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Subject
                  <select
                    required
                    value={assignmentForm.subjectId}
                    onChange={(e) =>
                      setAssignmentForm({
                        ...assignmentForm,
                        subjectId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select subject</option>
                    {subjects.map((subject) => (
                      <option key={subject._id} value={subject._id}>
                        {subject.name} ({subject.code})
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Assign teacher{" "}
                  <span className={styles.optional}>(optional)</span>
                  <select
                    value={assignmentForm.teacherId}
                    onChange={(e) =>
                      setAssignmentForm({
                        ...assignmentForm,
                        teacherId: e.target.value,
                      })
                    }
                  >
                    <option value="">No teacher assigned</option>
                    {teachers.map((teacher) => (
                      <option key={teacher._id} value={teacher.userId._id}>
                        {teacher.userId.name} — {teacher.staffNumber}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className={styles.primaryButton}
                  disabled={
                    saving ||
                    !classes.length ||
                    !subjects.length ||
                    !sessions.length
                  }
                >
                  <Plus size={17} /> {saving ? "Saving..." : "Assign subject"}
                </button>
              </form>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Class teacher assignment</h2>
                  <p>Assign a teacher to oversee a particular class.</p>
                </div>
                <GraduationCap size={21} />
              </div>

              <form className={styles.form} onSubmit={assignClassTeacher}>
                <label>
                  Select class
                  <select
                    required
                    value={classTeacherForm.classId}
                    onChange={(e) =>
                      setClassTeacherForm({
                        ...classTeacherForm,
                        classId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select class</option>
                    {classes.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name} — {item.level}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Select class teacher
                  <select
                    value={classTeacherForm.teacherId}
                    onChange={(e) =>
                      setClassTeacherForm({
                        ...classTeacherForm,
                        teacherId: e.target.value,
                      })
                    }
                  >
                    <option value="">
                      No class teacher / Remove assignment
                    </option>
                    {teachers.map((teacher) => (
                      <option key={teacher._id} value={teacher.userId._id}>
                        {teacher.userId.name} — {teacher.staffNumber}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className={styles.primaryButton}
                  disabled={saving || !classes.length}
                >
                  {saving ? "Saving..." : "Save class teacher"}
                </button>
                {teachers.length === 0 && (
                  <p className={styles.empty}>
                    No active teaching staff found. Register teaching staff
                    first.
                  </p>
                )}
              </form>

              <div className={styles.recordList}>
                <h3>Current class teachers</h3>
                {classes.map((item) => (
                  <article className={styles.record} key={item._id}>
                    <div className={styles.recordMain}>
                      <strong>
                        {item.name} — {item.level}
                      </strong>
                      <span>
                        {typeof item.classTeacher === "object" &&
                        item.classTeacher
                          ? item.classTeacher.name
                          : "No class teacher assigned"}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className={styles.panel}>
              <div className={styles.panelHeading}>
                <div>
                  <h2>Class subject assignments</h2>
                  <p>{assignments.length} assignment(s) recorded.</p>
                </div>
                <span className={styles.count}>{assignments.length}</span>
              </div>

              <div className={styles.recordList}>
                {assignments.length === 0 && (
                  <p className={styles.empty}>
                    No class-subject assignments yet.
                  </p>
                )}
                {assignments.map((assignment) => (
                  <article className={styles.record} key={assignment._id}>
                    <div className={styles.recordMain}>
                      <strong>{subjectName(assignment.subjectId)}</strong>
                      <span>{className(assignment.classId)}</span>
                      <span>{sessionName(assignment.academicSessionId)}</span>
                      <span>Teacher: {teacherName(assignment.teacherId)}</span>
                    </div>
                    <span className={styles.assignedBadge}>Assigned</span>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        <footer className={styles.footer}>
          <span>Great Achievers School Management Platform</span>
          <span>
            {schools.find((school) => school._id === schoolId)?.code || ""}
          </span>
        </footer>
      </div>
    </main>
  );
}
