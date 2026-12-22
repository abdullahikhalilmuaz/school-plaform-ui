"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  GraduationCap,
  Users,
  Search,
  Plus,
  RefreshCw,
  Loader2,
  UserPlus,
  X,
  School,
  Pencil,
  CheckCircle2,
  ChevronDown,
  Check,
} from "lucide-react";
import api from "@/lib/api";
import styles from "./students.module.css";

interface SchoolType {
  _id: string;
  name: string;
  code: string;
}

interface SchoolClass {
  _id: string;
  name: string;
  level: string;
  arm: string;
}

interface Guardian {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  relationship?: string;
}

interface Student {
  _id: string;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  gender: string;
  dateOfBirth?: string;
  admissionDate?: string;
  status?: string;
  classId?: SchoolClass | string | null;
  guardianIds?: Guardian[] | string[];
}

function getList<T>(response: any): T[] {
  const data = response?.data?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.students)) return data.students;
  if (Array.isArray(data?.guardians)) return data.guardians;
  if (Array.isArray(data?.classes)) return data.classes;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

function getError(error: any): string {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "An unexpected error occurred."
  );
}

function dateLabel(value?: string) {
  if (!value) return "Not provided";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not provided"
    : date.toLocaleDateString();
}

export default function StudentsPage() {
  const router = useRouter();

  const [schools, setSchools] = useState<SchoolType[]>([]);
  const [schoolId, setSchoolId] = useState("");
  const [userRole, setUserRole] = useState("");
  const [schoolMenuOpen, setSchoolMenuOpen] = useState(false);

  const [students, setStudents] = useState<Student[]>([]);
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const [activeTab, setActiveTab] = useState<"students" | "guardians">(
    "students",
  );
  const [showAdmission, setShowAdmission] = useState(false);
  const [showGuardianForm, setShowGuardianForm] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const [studentForClass, setStudentForClass] = useState<Student | null>(null);
  const [newClassId, setNewClassId] = useState("");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [studentForm, setStudentForm] = useState({
    admissionNumber: "",
    firstName: "",
    middleName: "",
    lastName: "",
    gender: "male",
    dateOfBirth: "",
    admissionDate: new Date().toISOString().slice(0, 10),
    classId: "",
  });

  const [selectedGuardians, setSelectedGuardians] = useState<string[]>([]);

  const [guardianForm, setGuardianForm] = useState({
    name: "",
    phone: "",
    email: "",
    alternatePhone: "",
    address: "",
    occupation: "",
    relationship: "Parent",
  });

  const schoolDropdownRef = useRef<HTMLDivElement | null>(null);

  const selectedSchool =
    schools.find((school) => school._id === schoolId) || null;
  const selectedSchoolName = selectedSchool
    ? selectedSchool.name
    : "No school selected";

  const headers = useCallback(
    () => ({ headers: { "x-school-id": schoolId } }),
    [schoolId],
  );

  const loadSchoolData = useCallback(async () => {
    if (!schoolId) return;

    setRefreshing(true);
    setError("");

    try {
      const config = headers();

      const [studentResponse, guardianResponse, classResponse] =
        await Promise.all([
          api.get("/management/students", {
            ...config,
            params: {
              search: search.trim() || undefined,
              classId: classFilter || undefined,
            },
          }),
          api.get("/management/guardians", config),
          api.get("/management/classes", config),
        ]);

      setStudents(getList<Student>(studentResponse));
      setGuardians(getList<Guardian>(guardianResponse));
      setClasses(getList<SchoolClass>(classResponse));
    } catch (err) {
      setError(getError(err));
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [schoolId, headers, search, classFilter]);

  useEffect(() => {
    const initialize = async () => {
      try {
        const [userResponse, schoolResponse] = await Promise.all([
          api.get("/auth/me"),
          api.get("/schools/my-schools"),
        ]);

        const role = userResponse.data.data.role;
        const schoolList = schoolResponse.data.data || [];

        setUserRole(role);
        setSchools(schoolList);

        if (
          !["super_admin", "school_admin", "teacher", "bursar"].includes(role)
        ) {
          router.replace("/dashboard");
          return;
        }

        if (schoolList.length) {
          setSchoolId(schoolList[0]._id);
        } else {
          setLoading(false);
        }
      } catch {
        router.replace("/login");
      }
    };

    initialize();
  }, [router]);

  useEffect(() => {
    if (schoolId) loadSchoolData();
  }, [schoolId, loadSchoolData]);

  useEffect(() => {
    if (!schoolMenuOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        schoolDropdownRef.current &&
        !schoolDropdownRef.current.contains(event.target as Node)
      ) {
        setSchoolMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSchoolMenuOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [schoolMenuOpen]);

  const handleSchoolChange = (nextSchoolId: string) => {
    if (!nextSchoolId || nextSchoolId === schoolId) {
      setSchoolMenuOpen(false);
      return;
    }

    setSchoolId(nextSchoolId);
    setSelectedStudent(null);
    setStudentForClass(null);
    setShowClassModal(false);
    setError("");
    setNotice("");
    setSchoolMenuOpen(false);
  };

  const submitStudent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!studentForm.classId) {
      setError("Please select a class.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await api.post(
        "/management/students",
        {
          ...studentForm,
          guardianIds: selectedGuardians,
        },
        headers(),
      );

      setNotice("Student successfully admitted.");
      setShowAdmission(false);
      setSelectedGuardians([]);

      setStudentForm({
        admissionNumber: "",
        firstName: "",
        middleName: "",
        lastName: "",
        gender: "male",
        dateOfBirth: "",
        admissionDate: new Date().toISOString().slice(0, 10),
        classId: "",
      });

      await loadSchoolData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const submitGuardian = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await api.post("/management/guardians", guardianForm, headers());

      setNotice("Guardian successfully registered.");
      setShowGuardianForm(false);

      setGuardianForm({
        name: "",
        phone: "",
        email: "",
        alternatePhone: "",
        address: "",
        occupation: "",
        relationship: "Parent",
      });

      await loadSchoolData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleGuardian = (id: string) => {
    setSelectedGuardians((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const getClassId = (value?: SchoolClass | string | null): string => {
    if (!value) return "";
    return typeof value === "string" ? value : value._id;
  };

  const getClassName = (value?: SchoolClass | string | null) => {
    if (!value) return "Unassigned";

    if (typeof value === "string") {
      const found = classes.find((item) => item._id === value);
      return found
        ? `${found.level} ${found.arm || found.name}`
        : "Class not found";
    }

    return `${value.level} ${value.arm || value.name}`;
  };

  const openClassAssignment = (student: Student) => {
    setError("");
    setNotice("");
    setStudentForClass(student);
    setNewClassId(getClassId(student.classId));
    setShowClassModal(true);
  };

  const closeClassAssignment = () => {
    if (assigning) return;

    setShowClassModal(false);
    setStudentForClass(null);
    setNewClassId("");
  };

  const submitClassAssignment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!studentForClass || !newClassId) {
      setError("Please select a class.");
      return;
    }

    if (newClassId === getClassId(studentForClass.classId)) {
      setError("The student is already assigned to this class.");
      return;
    }

    setAssigning(true);
    setError("");
    setNotice("");

    try {
      const response = await api.patch(
        `/management/students/${studentForClass._id}/class`,
        { classId: newClassId },
        headers(),
      );

      const updatedStudent: Student | undefined = response?.data?.data;

      if (updatedStudent?._id) {
        setStudents((current) =>
          current.map((student) =>
            student._id === updatedStudent._id ? updatedStudent : student,
          ),
        );

        setSelectedStudent((current) =>
          current?._id === updatedStudent._id ? updatedStudent : current,
        );
      }

      const selectedClass = classes.find((item) => item._id === newClassId);

      setNotice(
        `${studentForClass.firstName} ${studentForClass.lastName} successfully assigned to ${
          selectedClass
            ? `${selectedClass.level} ${selectedClass.arm || selectedClass.name}`
            : "the selected class"
        }.`,
      );

      setShowClassModal(false);
      setStudentForClass(null);
      setNewClassId("");

      await loadSchoolData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setAssigning(false);
    }
  };

  const isAdmin = ["super_admin", "school_admin"].includes(userRole);

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <Loader2 className={styles.spinner} />
        Loading student management...
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <GraduationCap size={22} />
          </div>
          <div>
            <strong>Great Achievers</strong>
            <span>Student Management</span>
          </div>
        </div>

        <button
          className={styles.backButton}
          onClick={() => router.push("/dashboard")}
        >
          <ArrowLeft size={16} />
          Dashboard
        </button>
      </header>

      <div className={styles.content}>
        <section className={styles.heading}>
          <div>
            <span className={styles.eyebrow}>STUDENT ADMINISTRATION</span>
            <h1>Students and guardians</h1>
            <p>Manage admissions, student records and parent information.</p>
          </div>

          <div className="header-controls">
            <div className="school-selector" ref={schoolDropdownRef}>
              <button
                type="button"
                className="school-selector-trigger"
                onClick={() => setSchoolMenuOpen((open) => !open)}
                disabled={!schools.length}
                aria-haspopup="listbox"
                aria-expanded={schoolMenuOpen}
                title={selectedSchoolName}
              >
                <span className="school-selector-icon">
                  <School size={18} />
                </span>
                <span className="school-selector-copy">
                  <small>ACTIVE SCHOOL</small>
                  <strong>{selectedSchoolName}</strong>
                </span>
                <ChevronDown
                  size={16}
                  className={`school-selector-chevron ${
                    schoolMenuOpen ? "open" : ""
                  }`}
                />
              </button>

              {schoolMenuOpen && schools.length > 0 && (
                <div
                  className="school-dropdown"
                  role="listbox"
                  aria-label="Select school"
                >
                  <div className="school-dropdown-header">
                    <span>Switch school</span>
                    <small>
                      {schools.length}{" "}
                      {schools.length === 1 ? "authorised" : "authorised"}
                    </small>
                  </div>

                  <div className="school-dropdown-list">
                    {schools.map((school) => {
                      const active = school._id === schoolId;

                      return (
                        <button
                          key={school._id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          className={`school-dropdown-item ${
                            active ? "active" : ""
                          }`}
                          onClick={() => handleSchoolChange(school._id)}
                        >
                          <span className="school-option-icon">
                            <School size={15} />
                          </span>
                          <span className="school-option-name">
                            {school.name}
                          </span>
                          {active && (
                            <span className="school-option-check">
                              <Check size={14} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              className={styles.refreshButton}
              onClick={loadSchoolData}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={refreshing ? styles.spinner : ""}
              />
              Refresh
            </button>
          </div>
        </section>

        {error && (
          <div className={styles.error}>
            {error}
            <button onClick={() => setError("")}>
              <X size={15} />
            </button>
          </div>
        )}

        {notice && (
          <div className={styles.notice}>
            <CheckCircle2 size={16} />
            {notice}
            <button onClick={() => setNotice("")}>
              <X size={15} />
            </button>
          </div>
        )}

        <section className={styles.stats}>
          <article>
            <div className={styles.statIcon}>
              <GraduationCap />
            </div>
            <span>Total students loaded</span>
            <strong>{students.length}</strong>
          </article>

          <article>
            <div className={styles.statIcon}>
              <Users />
            </div>
            <span>Registered guardians</span>
            <strong>{guardians.length}</strong>
          </article>

          <article>
            <div className={styles.statIcon}>
              <School />
            </div>
            <span>Available classes</span>
            <strong>{classes.length}</strong>
          </article>
        </section>

        <div className={styles.toolbar}>
          <div className={styles.tabs}>
            <button
              className={activeTab === "students" ? styles.activeTab : ""}
              onClick={() => setActiveTab("students")}
            >
              Students
            </button>

            <button
              className={activeTab === "guardians" ? styles.activeTab : ""}
              onClick={() => setActiveTab("guardians")}
            >
              Guardians
            </button>
          </div>

          <div className={styles.actions}>
            {activeTab === "students" && isAdmin && (
              <button
                className={styles.primaryButton}
                onClick={() => setShowAdmission(true)}
              >
                <Plus size={17} />
                Admit student
              </button>
            )}

            {activeTab === "guardians" && (
              <button
                className={styles.primaryButton}
                onClick={() => setShowGuardianForm(true)}
              >
                <UserPlus size={17} />
                Add guardian
              </button>
            )}
          </div>
        </div>

        {activeTab === "students" && (
          <>
            <section className={styles.filters}>
              <div className={styles.searchBox}>
                <Search size={18} />
                <input
                  placeholder="Search by name or admission number..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                value={classFilter}
                onChange={(event) => setClassFilter(event.target.value)}
                aria-label="Filter by class"
              >
                <option value="">All classes</option>

                {classes.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name} ({item.level} {item.arm})
                  </option>
                ))}
              </select>
            </section>

            <section className={styles.tablePanel}>
              <div className={styles.tableHeading}>
                <div>
                  <h2>Student directory</h2>
                  <p>{students.length} student record(s) returned.</p>
                </div>
              </div>

              <div className={styles.tableScroll}>
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Admission number</th>
                      <th>Class</th>
                      <th>Gender</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {students.map((student) => (
                      <tr key={student._id}>
                        <td>
                          <div className={styles.studentCell}>
                            <div className={styles.avatar}>
                              {student.firstName?.charAt(0)}
                              {student.lastName?.charAt(0)}
                            </div>

                            <div>
                              <strong>
                                {student.firstName} {student.middleName || ""}{" "}
                                {student.lastName}
                              </strong>
                              <span>Student</span>
                            </div>
                          </div>
                        </td>

                        <td>{student.admissionNumber}</td>

                        <td>{getClassName(student.classId)}</td>

                        <td className={styles.capitalize}>{student.gender}</td>

                        <td>
                          <span className={styles.status}>
                            {student.status || "active"}
                          </span>
                        </td>

                        <td>
                          <div className={styles.actions}>
                            <button
                              className={styles.viewButton}
                              onClick={() => setSelectedStudent(student)}
                            >
                              View
                            </button>

                            {isAdmin && (
                              <button
                                className={styles.viewButton}
                                onClick={() => openClassAssignment(student)}
                                title={
                                  getClassId(student.classId)
                                    ? "Change student class"
                                    : "Assign student class"
                                }
                              >
                                <Pencil size={14} />
                                {getClassId(student.classId)
                                  ? "Change class"
                                  : "Assign class"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}

                    {students.length === 0 && (
                      <tr>
                        <td colSpan={6} className={styles.empty}>
                          No students found. Try changing your search or class
                          filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activeTab === "guardians" && (
          <section className={styles.guardianGrid}>
            {guardians.map((guardian) => (
              <article className={styles.guardianCard} key={guardian._id}>
                <div className={styles.guardianAvatar}>
                  {guardian.name?.charAt(0).toUpperCase()}
                </div>

                <div>
                  <strong>{guardian.name}</strong>
                  <span>{guardian.relationship || "Guardian"}</span>
                  <p>{guardian.phone}</p>
                  {guardian.email && <p>{guardian.email}</p>}
                </div>
              </article>
            ))}

            {guardians.length === 0 && (
              <div className={styles.empty}>No guardians registered yet.</div>
            )}
          </section>
        )}

        <footer className={styles.footer}>
          <span>Great Achievers School Management Platform</span>
          <span>{schools.find((school) => school._id === schoolId)?.code}</span>
        </footer>
      </div>

      {showAdmission && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowAdmission(false);
            }
          }}
        >
          <section className={styles.modal}>
            <div className={styles.modalHeading}>
              <div>
                <span className={styles.eyebrow}>NEW STUDENT</span>
                <h2>Student admission</h2>
                <p>Enter the student&apos;s registration information.</p>
              </div>

              <button onClick={() => setShowAdmission(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={submitStudent} className={styles.form}>
              <div className={styles.formRow}>
                <label>
                  Admission number *
                  <input
                    required
                    value={studentForm.admissionNumber}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        admissionNumber: e.target.value,
                      })
                    }
                    placeholder="e.g. DAURA-2026-001"
                  />
                </label>

                <label>
                  Class *
                  <select
                    required
                    value={studentForm.classId}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        classId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select class</option>

                    {classes.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.name} ({item.level} {item.arm})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className={styles.formRow}>
                <label>
                  First name *
                  <input
                    required
                    value={studentForm.firstName}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        firstName: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Last name *
                  <input
                    required
                    value={studentForm.lastName}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        lastName: e.target.value,
                      })
                    }
                  />
                </label>
              </div>

              <div className={styles.formRow}>
                <label>
                  Middle name
                  <input
                    value={studentForm.middleName}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        middleName: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Gender *
                  <select
                    required
                    value={studentForm.gender}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        gender: e.target.value,
                      })
                    }
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </label>
              </div>

              <div className={styles.formRow}>
                <label>
                  Date of birth
                  <input
                    type="date"
                    value={studentForm.dateOfBirth}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        dateOfBirth: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Admission date
                  <input
                    type="date"
                    value={studentForm.admissionDate}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        admissionDate: e.target.value,
                      })
                    }
                  />
                </label>
              </div>

              <div className={styles.guardianSelection}>
                <strong>Link guardians (optional)</strong>
                <span>Select any existing guardians for this student.</span>

                {guardians.length === 0 && (
                  <p className={styles.empty}>
                    Create a guardian first, or continue without one.
                  </p>
                )}

                {guardians.map((guardian) => (
                  <label key={guardian._id} className={styles.guardianOption}>
                    <input
                      type="checkbox"
                      checked={selectedGuardians.includes(guardian._id)}
                      onChange={() => toggleGuardian(guardian._id)}
                    />
                    <span>
                      {guardian.name} — {guardian.phone}
                    </span>
                  </label>
                ))}
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => setShowAdmission(false)}
                >
                  Cancel
                </button>

                <button
                  className={styles.primaryButton}
                  disabled={saving || classes.length === 0}
                >
                  {saving ? "Registering..." : "Register student"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {showGuardianForm && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowGuardianForm(false);
            }
          }}
        >
          <section className={styles.modal}>
            <div className={styles.modalHeading}>
              <div>
                <span className={styles.eyebrow}>PARENT INFORMATION</span>
                <h2>Register guardian</h2>
                <p>Add a parent or guardian to the school&apos;s records.</p>
              </div>

              <button onClick={() => setShowGuardianForm(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={submitGuardian} className={styles.form}>
              <label>
                Full name *
                <input
                  required
                  value={guardianForm.name}
                  onChange={(e) =>
                    setGuardianForm({
                      ...guardianForm,
                      name: e.target.value,
                    })
                  }
                  placeholder="Guardian's full name"
                />
              </label>

              <div className={styles.formRow}>
                <label>
                  Phone number *
                  <input
                    required
                    value={guardianForm.phone}
                    onChange={(e) =>
                      setGuardianForm({
                        ...guardianForm,
                        phone: e.target.value,
                      })
                    }
                    placeholder="080..."
                  />
                </label>

                <label>
                  Alternate phone
                  <input
                    value={guardianForm.alternatePhone}
                    onChange={(e) =>
                      setGuardianForm({
                        ...guardianForm,
                        alternatePhone: e.target.value,
                      })
                    }
                  />
                </label>
              </div>

              <div className={styles.formRow}>
                <label>
                  Email
                  <input
                    type="email"
                    value={guardianForm.email}
                    onChange={(e) =>
                      setGuardianForm({
                        ...guardianForm,
                        email: e.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Relationship
                  <select
                    value={guardianForm.relationship}
                    onChange={(e) =>
                      setGuardianForm({
                        ...guardianForm,
                        relationship: e.target.value,
                      })
                    }
                  >
                    <option>Parent</option>
                    <option>Father</option>
                    <option>Mother</option>
                    <option>Uncle</option>
                    <option>Aunt</option>
                    <option>Other</option>
                  </select>
                </label>
              </div>

              <div className={styles.formRow}>
                <label>
                  Occupation
                  <input
                    value={guardianForm.occupation}
                    onChange={(e) =>
                      setGuardianForm({
                        ...guardianForm,
                        occupation: e.target.value,
                      })
                    }
                    placeholder="Occupation"
                  />
                </label>

                <label>
                  Residential address
                  <input
                    value={guardianForm.address}
                    onChange={(e) =>
                      setGuardianForm({
                        ...guardianForm,
                        address: e.target.value,
                      })
                    }
                    placeholder="House address"
                  />
                </label>
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => setShowGuardianForm(false)}
                >
                  Cancel
                </button>

                <button className={styles.primaryButton} disabled={saving}>
                  {saving ? "Registering..." : "Register guardian"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {showClassModal && studentForClass && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeClassAssignment();
            }
          }}
        >
          <section className={styles.modal}>
            <div className={styles.modalHeading}>
              <div>
                <span className={styles.eyebrow}>CLASS ASSIGNMENT</span>
                <h2>
                  {getClassId(studentForClass.classId)
                    ? "Change student class"
                    : "Assign student class"}
                </h2>
                <p>
                  {studentForClass.firstName} {studentForClass.middleName || ""}{" "}
                  {studentForClass.lastName} ({studentForClass.admissionNumber})
                </p>
              </div>

              <button onClick={closeClassAssignment}>
                <X />
              </button>
            </div>

            <form onSubmit={submitClassAssignment} className={styles.form}>
              <label>
                Class *
                <select
                  required
                  value={newClassId}
                  onChange={(e) => setNewClassId(e.target.value)}
                >
                  <option value="">Select class</option>
                  {classes.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name} ({item.level} {item.arm})
                    </option>
                  ))}
                </select>
              </label>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={closeClassAssignment}
                  disabled={assigning}
                >
                  Cancel
                </button>

                <button
                  className={styles.primaryButton}
                  disabled={assigning || !newClassId}
                >
                  {assigning ? "Assigning..." : "Save class"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <style jsx>{`
        .header-controls {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 0 1 auto;
        }

        .school-selector {
          position: relative;
          flex: 0 1 340px;
          min-width: 260px;
        }

        .school-selector-trigger {
          display: flex;
          align-items: center;
          gap: 11px;
          width: 100%;
          min-height: 56px;
          padding: 9px 13px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 16px;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.82) 0%,
            rgba(250, 245, 255, 0.55) 100%
          );
          box-shadow:
            0 10px 28px rgba(35, 24, 70, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            inset 0 -1px 0 rgba(255, 255, 255, 0.35);
          backdrop-filter: blur(22px) saturate(170%);
          -webkit-backdrop-filter: blur(22px) saturate(170%);
          cursor: pointer;
          text-align: left;
          transition:
            border-color 0.18s ease,
            box-shadow 0.18s ease,
            transform 0.14s ease;
        }

        .school-selector-trigger:hover:not(:disabled) {
          border-color: rgba(196, 181, 253, 0.9);
          box-shadow:
            0 14px 34px rgba(124, 58, 237, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          transform: translateY(-1px);
        }

        .school-selector-trigger:focus-visible {
          outline: 3px solid rgba(147, 51, 234, 0.22);
          outline-offset: 2px;
        }

        .school-selector-trigger:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .school-selector-icon {
          display: grid;
          place-items: center;
          width: 36px;
          height: 36px;
          flex: 0 0 36px;
          border-radius: 11px;
          color: #fff;
          background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%);
          box-shadow:
            0 6px 14px rgba(124, 58, 237, 0.26),
            inset 0 1px 0 rgba(255, 255, 255, 0.35);
        }

        .school-selector-copy {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
          flex: 1;
        }

        .school-selector-copy small {
          color: #8a7fa3;
          font-size: 8.5px;
          font-weight: 850;
          letter-spacing: 1px;
        }

        .school-selector-copy strong {
          overflow: hidden;
          color: #2a2040;
          font-size: 12.5px;
          font-weight: 800;
          line-height: 1.3;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .school-selector-chevron {
          flex: 0 0 auto;
          color: #8b73c4;
          transition: transform 0.2s ease;
        }

        .school-selector-chevron.open {
          transform: rotate(180deg);
        }

        .school-dropdown {
          position: absolute;
          top: calc(100% + 9px);
          right: 0;
          z-index: 60;
          width: min(100%, 360px);
          min-width: 280px;
          padding: 8px;
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 18px;
          background: linear-gradient(
            145deg,
            rgba(255, 255, 255, 0.94) 0%,
            rgba(247, 243, 255, 0.86) 100%
          );
          box-shadow:
            0 24px 64px rgba(35, 24, 70, 0.18),
            0 4px 14px rgba(124, 58, 237, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(28px) saturate(180%);
          -webkit-backdrop-filter: blur(28px) saturate(180%);
          animation: dropdownIn 0.16s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes dropdownIn {
          from {
            opacity: 0;
            transform: translateY(-6px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .school-dropdown-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 8px 10px 7px;
          color: #7c3aed;
          font-size: 9px;
          font-weight: 850;
          letter-spacing: 0.9px;
          text-transform: uppercase;
        }

        .school-dropdown-header small {
          color: #8a91a0;
          font-size: 8.5px;
          font-weight: 750;
          letter-spacing: 0.4px;
        }

        .school-dropdown-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
          max-height: 270px;
          overflow: auto;
          padding: 1px;
        }

        .school-dropdown-item {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 10px 11px;
          border: 1px solid transparent;
          border-radius: 12px;
          background: transparent;
          color: #30384a;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          line-height: 1.35;
          text-align: left;
          cursor: pointer;
          transition:
            background 0.15s ease,
            border-color 0.15s ease,
            color 0.15s ease,
            box-shadow 0.15s ease;
        }

        .school-dropdown-item:hover {
          border-color: rgba(196, 181, 253, 0.55);
          background: rgba(243, 232, 255, 0.7);
          color: #5b21b6;
        }

        .school-dropdown-item.active {
          border-color: rgba(167, 139, 250, 0.8);
          background: linear-gradient(
            135deg,
            rgba(243, 232, 255, 0.96),
            rgba(233, 213, 255, 0.68)
          );
          color: #4c1d95;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.9),
            0 4px 12px rgba(124, 58, 237, 0.08);
        }

        .school-option-icon {
          display: grid;
          place-items: center;
          width: 28px;
          height: 28px;
          flex: 0 0 28px;
          border-radius: 9px;
          background: rgba(124, 58, 237, 0.1);
          color: #7c3aed;
        }

        .school-option-name {
          flex: 1;
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .school-option-check {
          display: grid;
          place-items: center;
          width: 22px;
          height: 22px;
          flex: 0 0 22px;
          border-radius: 50%;
          background: rgba(124, 58, 237, 0.14);
          color: #7c3aed;
        }

        @media (max-width: 760px) {
          .header-controls {
            width: 100%;
            align-items: stretch;
            gap: 9px;
          }
          .school-selector {
            flex: 1 1 auto;
            min-width: 0;
          }
          .school-selector-trigger {
            min-height: 54px;
            padding: 8px 11px;
            gap: 9px;
            border-radius: 15px;
          }
          .school-selector-icon {
            width: 34px;
            height: 34px;
            flex-basis: 34px;
            border-radius: 10px;
          }
          .school-selector-copy strong {
            font-size: 12px;
          }
          .school-dropdown {
            left: 0;
            right: 0;
            width: 100%;
            min-width: 0;
            border-radius: 16px;
          }
          .school-dropdown-list {
            max-height: 240px;
          }
          .school-dropdown-item {
            min-height: 50px;
            padding: 11px 12px;
            font-size: 12.5px;
          }
          .school-option-icon {
            width: 30px;
            height: 30px;
            flex-basis: 30px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .school-selector-trigger,
          .school-dropdown,
          .school-selector-chevron {
            transition: none;
            animation: none;
          }
        }
      `}</style>
    </main>
  );
}
