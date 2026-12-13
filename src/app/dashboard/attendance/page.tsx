"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  Clock3,
  Download,
  GraduationCap,
  Loader2,
  RefreshCw,
  Save,
  Search,
  Users,
  X,
} from "lucide-react";
import api from "@/lib/api";
import styles from "./attendance.module.css";

type AttendanceStatus = "present" | "absent" | "late" | "excused";

interface School {
  _id: string;
  name: string;
  code: string;
  primaryColor?: string;
}

interface SchoolClass {
  _id: string;
  name: string;
  level: string;
  arm: string;
  classTeacher?: {
    _id: string;
    name: string;
    email: string;
  } | null;
}

interface Student {
  _id: string;
  admissionNumber: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  gender: string;
  attendance: {
    _id: string;
    status: AttendanceStatus;
    remarks: string;
  } | null;
}

interface RegisterRow {
  studentId: string;
  student: Student;
  status: AttendanceStatus;
  remarks: string;
}

interface Summary {
  total: number;
  marked: number;
  unmarked: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
}

interface MonthlySummary {
  month: string;
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number;
}

interface HistoryRecord {
  _id: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string;
  markedBy?: {
    name: string;
  };
}

const statusOptions: {
  value: AttendanceStatus;
  label: string;
}[] = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "excused", label: "Excused" },
];

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getCurrentMonth = () => getToday().slice(0, 7);

const getSchoolConfig = (schoolId: string) => ({
  headers: { "x-school-id": schoolId },
});

const getErrorMessage = (error: any, fallback: string) =>
  error?.response?.data?.message || fallback;

const formatDate = (date: string) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const fullName = (student: Student) =>
  [student.firstName, student.middleName, student.lastName]
    .filter(Boolean)
    .join(" ");

const emptySummary: Summary = {
  total: 0,
  marked: 0,
  unmarked: 0,
  present: 0,
  absent: 0,
  late: 0,
  excused: 0,
};

export default function AttendancePage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchool, setSelectedSchool] = useState("");
  const [user, setUser] = useState<any>(null);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedDate, setSelectedDate] = useState(getToday());

  const [rows, setRows] = useState<RegisterRow[]>([]);
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary | null>(
    null,
  );
  const [month, setMonth] = useState(getCurrentMonth());

  const [loading, setLoading] = useState(true);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [classesLoading, setClassesLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [historyStudent, setHistoryStudent] = useState<Student | null>(null);
  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>([]);
  const [historySummary, setHistorySummary] = useState<any>(null);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<"register" | "overview">(
    "register",
  );

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [userResponse, schoolResponse] = await Promise.all([
        api.get("/auth/me"),
        api.get("/schools/my-schools"),
      ]);

      setUser(userResponse.data.data);
      const schoolList: School[] = schoolResponse.data.data || [];
      setSchools(schoolList);

      if (schoolList.length > 0) {
        setSelectedSchool((current) => {
          if (current && schoolList.some((s) => s._id === current)) {
            return current;
          }
          return schoolList[0]._id;
        });
      } else {
        setError("No schools are assigned to your account.");
      }
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load your dashboard."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const loadClasses = useCallback(async () => {
    if (!selectedSchool) return;

    setClassesLoading(true);
    setError("");

    try {
      const response = await api.get(
        "/attendance/classes",
        getSchoolConfig(selectedSchool),
      );

      const classList: SchoolClass[] = response.data.data || [];
      setClasses(classList);

      setSelectedClass((current) => {
        if (current && classList.some((item) => item._id === current)) {
          return current;
        }
        return classList[0]?._id || "";
      });
    } catch (err) {
      setClasses([]);
      setSelectedClass("");
      setError(getErrorMessage(err, "Unable to load classes."));
    } finally {
      setClassesLoading(false);
    }
  }, [selectedSchool]);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  const loadRegister = useCallback(async () => {
    if (!selectedSchool || !selectedClass || !selectedDate) {
      setRows([]);
      setSummary(emptySummary);
      return;
    }

    setRegisterLoading(true);
    setError("");

    try {
      const response = await api.get(`/attendance/class/${selectedClass}`, {
        ...getSchoolConfig(selectedSchool),
        params: { date: selectedDate },
      });

      const data = response.data.data;
      const students: Student[] = data.students || [];

      setRows(
        students.map((student) => ({
          studentId: student._id,
          student,
          status: student.attendance?.status || "present",
          remarks: student.attendance?.remarks || "",
        })),
      );

      setSummary(data.summary || emptySummary);
    } catch (err) {
      setRows([]);
      setSummary(emptySummary);
      setError(getErrorMessage(err, "Unable to load the attendance register."));
    } finally {
      setRegisterLoading(false);
    }
  }, [selectedSchool, selectedClass, selectedDate]);

  useEffect(() => {
    loadRegister();
  }, [loadRegister]);

  const loadMonthlySummary = useCallback(async () => {
    if (!selectedSchool) return;

    try {
      const response = await api.get("/attendance/summary", {
        ...getSchoolConfig(selectedSchool),
        params: {
          month,
          ...(selectedClass ? { classId: selectedClass } : {}),
        },
      });

      setMonthlySummary(response.data.data);
    } catch {
      setMonthlySummary(null);
    }
  }, [selectedSchool, selectedClass, month]);

  useEffect(() => {
    loadMonthlySummary();
  }, [loadMonthlySummary]);

  const updateRow = (
    studentId: string,
    changes: Partial<Pick<RegisterRow, "status" | "remarks">>,
  ) => {
    setRows((current) =>
      current.map((row) =>
        row.studentId === studentId ? { ...row, ...changes } : row,
      ),
    );
  };

  const markAll = (status: AttendanceStatus) => {
    setRows((current) => current.map((row) => ({ ...row, status })));
  };

  const saveAttendance = async () => {
    if (!selectedSchool || !selectedClass || rows.length === 0) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.post(
        `/attendance/class/${selectedClass}/mark`,
        {
          date: selectedDate,
          attendance: rows.map((row) => ({
            studentId: row.studentId,
            status: row.status,
            remarks: row.remarks.trim(),
          })),
        },
        getSchoolConfig(selectedSchool),
      );

      setMessage("Attendance saved successfully.");
      await Promise.all([loadRegister(), loadMonthlySummary()]);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save attendance."));
    } finally {
      setSaving(false);
    }
  };

  const openHistory = async (student: Student) => {
    setHistoryStudent(student);
    setHistoryRecords([]);
    setHistorySummary(null);
    setHistoryLoading(true);

    try {
      const response = await api.get(
        `/attendance/students/${student._id}/history`,
        getSchoolConfig(selectedSchool),
      );

      setHistoryRecords(response.data.data.records || []);
      setHistorySummary(response.data.data.summary);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load student history."));
      setHistoryStudent(null);
    } finally {
      setHistoryLoading(false);
    }
  };

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesSearch =
        !query ||
        fullName(row.student).toLowerCase().includes(query) ||
        row.student.admissionNumber.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || row.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [rows, search, statusFilter]);

  const liveCounts = useMemo(() => {
    const counts = {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0,
    };

    rows.forEach((row) => {
      counts[row.status] += 1;
    });

    return counts;
  }, [rows]);

  const selectedClassInfo = classes.find((item) => item._id === selectedClass);

  const exportCsv = () => {
    const header = ["Admission Number", "Student Name", "Status", "Remarks"];

    const data = rows.map((row) => [
      row.student.admissionNumber,
      fullName(row.student),
      row.status,
      row.remarks,
    ]);

    const csv = [header, ...data]
      .map((line) =>
        line.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `attendance-${selectedDate}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const closeHistory = () => {
    setHistoryStudent(null);
    setHistoryRecords([]);
    setHistorySummary(null);
  };

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <Loader2 className={styles.spinner} size={28} />
        <p>Loading attendance management...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className={styles.loadingPage}>
        <AlertCircle size={28} />
        <p>{error || "Unable to load your account."}</p>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <button
              className={styles.backButton}
              onClick={() => (window.location.href = "/dashboard")}
              aria-label="Back to dashboard"
            >
              <ArrowLeft size={18} />
            </button>

            <div>
              <div className={styles.eyebrow}>SCHOOL MANAGEMENT</div>
              <h1>Attendance Management</h1>
              <p>Track daily attendance and monitor student participation.</p>
            </div>
          </div>

          <div className={styles.headerActions}>
            <span className={styles.roleLabel}>
              {user.role?.replaceAll("_", " ")}
            </span>
            <button
              className={styles.refreshButton}
              onClick={() => {
                loadClasses();
                loadRegister();
                loadMonthlySummary();
              }}
              title="Refresh attendance"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </header>

        {error && (
          <div className={styles.errorBanner}>
            <AlertCircle size={17} />
            <span>{error}</span>
            <button onClick={() => setError("")} aria-label="Dismiss error">
              <X size={16} />
            </button>
          </div>
        )}

        {message && (
          <div className={styles.successBanner}>
            <Check size={17} />
            <span>{message}</span>
            <button onClick={() => setMessage("")} aria-label="Dismiss message">
              <X size={16} />
            </button>
          </div>
        )}

        <section className={styles.selectorPanel}>
          <div className={styles.selectorHeading}>
            <div className={styles.selectorIcon}>
              <CalendarDays size={19} />
            </div>
            <div>
              <h2>Attendance register</h2>
              <p>Select your school, class and attendance date.</p>
            </div>
          </div>

          <div className={styles.selectorGrid}>
            <label className={styles.field}>
              <span>School</span>
              <div className={styles.selectWrap}>
                <GraduationCap size={17} />
                <select
                  value={selectedSchool}
                  onChange={(event) => {
                    setSelectedSchool(event.target.value);
                    setRows([]);
                    setClasses([]);
                    setSelectedClass("");
                    setMessage("");
                    setError("");
                  }}
                >
                  {schools.map((school) => (
                    <option key={school._id} value={school._id}>
                      {school.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </div>
            </label>

            <label className={styles.field}>
              <span>Class</span>
              <div className={styles.selectWrap}>
                <Users size={17} />
                <select
                  value={selectedClass}
                  onChange={(event) => setSelectedClass(event.target.value)}
                  disabled={classesLoading || classes.length === 0}
                >
                  {classes.length === 0 && (
                    <option value="">No assigned classes</option>
                  )}
                  {classes.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name} ({item.level} {item.arm})
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} />
              </div>
            </label>

            <label className={styles.field}>
              <span>Attendance date</span>
              <div className={styles.dateWrap}>
                <CalendarDays size={17} />
                <input
                  type="date"
                  value={selectedDate}
                  max={getToday()}
                  onChange={(event) => {
                    setSelectedDate(event.target.value);
                    setMessage("");
                  }}
                />
              </div>
            </label>
          </div>

          {selectedClassInfo && (
            <div className={styles.classMeta}>
              <span>
                <Users size={14} />
                {selectedClassInfo.name} · {selectedClassInfo.level}{" "}
                {selectedClassInfo.arm}
              </span>
              {selectedClassInfo.classTeacher && (
                <span>
                  Class teacher: {selectedClassInfo.classTeacher.name}
                </span>
              )}
            </div>
          )}
        </section>

        <section className={styles.statsGrid}>
          <article className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.statPurple}`}>
              <Users size={20} />
            </div>
            <div>
              <span>Total students</span>
              <strong>{summary.total}</strong>
              <small>Active students in class</small>
            </div>
          </article>

          <article className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.statGreen}`}>
              <CheckCheck size={20} />
            </div>
            <div>
              <span>Present</span>
              <strong>{liveCounts.present}</strong>
              <small>Marked present</small>
            </div>
          </article>

          <article className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.statRed}`}>
              <X size={20} />
            </div>
            <div>
              <span>Absent</span>
              <strong>{liveCounts.absent}</strong>
              <small>Marked absent</small>
            </div>
          </article>

          <article className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.statOrange}`}>
              <Clock3 size={20} />
            </div>
            <div>
              <span>Late / Excused</span>
              <strong>{liveCounts.late + liveCounts.excused}</strong>
              <small>
                {liveCounts.late} late · {liveCounts.excused} excused
              </small>
            </div>
          </article>
        </section>

        <nav className={styles.tabs}>
          <button
            className={activeTab === "register" ? styles.activeTab : ""}
            onClick={() => setActiveTab("register")}
          >
            <Users size={16} />
            Daily register
          </button>
          <button
            className={activeTab === "overview" ? styles.activeTab : ""}
            onClick={() => setActiveTab("overview")}
          >
            <Activity size={16} />
            Monthly overview
          </button>
        </nav>

        {activeTab === "register" ? (
          <section className={styles.registerPanel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Student register</h2>
                <p>
                  {formatDate(selectedDate)} · {summary.total} students
                </p>
              </div>

              <button
                className={styles.exportButton}
                onClick={exportCsv}
                disabled={rows.length === 0}
              >
                <Download size={16} />
                Export CSV
              </button>
            </div>

            <div className={styles.toolbar}>
              <div className={styles.searchBox}>
                <Search size={17} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or admission number..."
                />
              </div>

              <select
                className={styles.filterSelect}
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All statuses</option>
                {statusOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.bulkToolbar}>
              <span>Quick actions</span>
              <div>
                <button onClick={() => markAll("present")}>
                  <Check size={15} />
                  Mark all present
                </button>
                <button onClick={() => markAll("absent")}>
                  <X size={15} />
                  Mark all absent
                </button>
              </div>
            </div>

            {registerLoading || classesLoading ? (
              <div className={styles.emptyState}>
                <Loader2 className={styles.spinner} size={26} />
                <p>Loading student register...</p>
              </div>
            ) : !selectedClass ? (
              <div className={styles.emptyState}>
                <Users size={32} />
                <h3>No class available</h3>
                <p>
                  No classes are currently assigned or available for this
                  school.
                </p>
              </div>
            ) : rows.length === 0 ? (
              <div className={styles.emptyState}>
                <GraduationCap size={32} />
                <h3>No active students found</h3>
                <p>This class has no active students for attendance.</p>
              </div>
            ) : filteredRows.length === 0 ? (
              <div className={styles.emptyState}>
                <Search size={30} />
                <h3>No matching students</h3>
                <p>Try changing your search or status filter.</p>
              </div>
            ) : (
              <div className={styles.tableScroll}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Admission number</th>
                      <th>Attendance status</th>
                      <th>Remarks</th>
                      <th>History</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row, index) => (
                      <tr key={row.studentId}>
                        <td>
                          <div className={styles.studentCell}>
                            <div className={styles.avatar}>
                              {row.student.firstName.charAt(0)}
                              {row.student.lastName.charAt(0)}
                            </div>
                            <div>
                              <strong>{fullName(row.student)}</strong>
                              <small>Student {index + 1}</small>
                            </div>
                          </div>
                        </td>

                        <td className={styles.admissionNumber}>
                          {row.student.admissionNumber}
                        </td>

                        <td>
                          <select
                            className={`${styles.statusSelect} ${styles[`status_${row.status}`]}`}
                            value={row.status}
                            onChange={(event) =>
                              updateRow(row.studentId, {
                                status: event.target.value as AttendanceStatus,
                              })
                            }
                          >
                            {statusOptions.map((item) => (
                              <option key={item.value} value={item.value}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td>
                          <input
                            className={styles.remarksInput}
                            value={row.remarks}
                            maxLength={300}
                            placeholder="Add remark..."
                            onChange={(event) =>
                              updateRow(row.studentId, {
                                remarks: event.target.value,
                              })
                            }
                          />
                        </td>

                        <td>
                          <button
                            className={styles.historyButton}
                            onClick={() => openHistory(row.student)}
                            title="View student attendance history"
                          >
                            <Activity size={16} />
                            History
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className={styles.registerFooter}>
              <div className={styles.footerSummary}>
                <span>
                  <i className={styles.dotGreen} /> Present:{" "}
                  <strong>{liveCounts.present}</strong>
                </span>
                <span>
                  <i className={styles.dotRed} /> Absent:{" "}
                  <strong>{liveCounts.absent}</strong>
                </span>
                <span>
                  <i className={styles.dotOrange} /> Late:{" "}
                  <strong>{liveCounts.late}</strong>
                </span>
                <span>
                  <i className={styles.dotGray} /> Excused:{" "}
                  <strong>{liveCounts.excused}</strong>
                </span>
              </div>

              <button
                className={styles.saveButton}
                onClick={saveAttendance}
                disabled={saving || registerLoading || rows.length === 0}
              >
                {saving ? (
                  <Loader2 className={styles.buttonSpinner} size={17} />
                ) : (
                  <Save size={17} />
                )}
                {saving ? "Saving attendance..." : "Save attendance"}
              </button>
            </div>
          </section>
        ) : (
          <section className={styles.overviewPanel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Monthly attendance overview</h2>
                <p>Review attendance records for the selected month.</p>
              </div>

              <label className={styles.monthPicker}>
                <CalendarDays size={16} />
                <input
                  type="month"
                  value={month}
                  onChange={(event) => setMonth(event.target.value)}
                />
              </label>
            </div>

            {monthlySummary ? (
              <>
                <div className={styles.rateCard}>
                  <div>
                    <span>Overall attendance rate</span>
                    <strong>{monthlySummary.attendanceRate}%</strong>
                    <small>
                      Based on {monthlySummary.total} recorded attendance
                      entries
                    </small>
                  </div>
                  <div className={styles.rateCircle}>
                    <span>{monthlySummary.attendanceRate}%</span>
                  </div>
                </div>

                <div className={styles.monthlyStats}>
                  <div>
                    <span>Present</span>
                    <strong>{monthlySummary.present}</strong>
                  </div>
                  <div>
                    <span>Absent</span>
                    <strong>{monthlySummary.absent}</strong>
                  </div>
                  <div>
                    <span>Late</span>
                    <strong>{monthlySummary.late}</strong>
                  </div>
                  <div>
                    <span>Excused</span>
                    <strong>{monthlySummary.excused}</strong>
                  </div>
                </div>
              </>
            ) : (
              <div className={styles.emptyState}>
                <Activity size={32} />
                <h3>No monthly records available</h3>
                <p>
                  Attendance statistics will appear after records are saved.
                </p>
              </div>
            )}
          </section>
        )}

        <footer className={styles.pageFooter}>
          <span>Great Achievers International Schools</span>
          <span>Attendance Management</span>
        </footer>
      </div>

      {historyStudent && (
        <div className={styles.modalBackdrop} onClick={closeHistory}>
          <section
            className={styles.historyModal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <span>STUDENT RECORD</span>
                <h2>Attendance history</h2>
              </div>
              <button onClick={closeHistory} aria-label="Close history">
                <X size={20} />
              </button>
            </div>

            <div className={styles.historyStudent}>
              <div className={styles.avatarLarge}>
                {historyStudent.firstName.charAt(0)}
                {historyStudent.lastName.charAt(0)}
              </div>
              <div>
                <strong>{fullName(historyStudent)}</strong>
                <span>{historyStudent.admissionNumber}</span>
              </div>
            </div>

            {historyLoading ? (
              <div className={styles.emptyState}>
                <Loader2 className={styles.spinner} size={25} />
                <p>Loading attendance history...</p>
              </div>
            ) : (
              <>
                {historySummary && (
                  <div className={styles.historyStats}>
                    <div>
                      <span>Attendance rate</span>
                      <strong>{historySummary.attendanceRate}%</strong>
                    </div>
                    <div>
                      <span>Present</span>
                      <strong>{historySummary.present}</strong>
                    </div>
                    <div>
                      <span>Absent</span>
                      <strong>{historySummary.absent}</strong>
                    </div>
                  </div>
                )}

                <div className={styles.historyList}>
                  {historyRecords.length === 0 ? (
                    <div className={styles.emptyState}>
                      <CalendarDays size={28} />
                      <p>No attendance history recorded yet.</p>
                    </div>
                  ) : (
                    historyRecords.map((record) => (
                      <div className={styles.historyItem} key={record._id}>
                        <div>
                          <strong>
                            {formatDate(record.date.slice(0, 10))}
                          </strong>
                          <small>{record.remarks || "No remarks"}</small>
                        </div>
                        <span
                          className={`${styles.historyStatus} ${styles[`status_${record.status}`]}`}
                        >
                          {record.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}

            <button className={styles.modalClose} onClick={closeHistory}>
              Close
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
