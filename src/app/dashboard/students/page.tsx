"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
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

          <button
            className={styles.refreshButton}
            onClick={loadSchoolData}
            disabled={refreshing}
          >
            <RefreshCw size={16} className={refreshing ? styles.spinner : ""} />
            Refresh
          </button>
        </section>

        <section className={styles.schoolSelector}>
          <div className={styles.schoolIcon}>
            <School size={21} />
          </div>

          <div className={styles.schoolInfo}>
            <span>Managing school</span>
            <strong>
              {schools.find((school) => school._id === schoolId)?.name ||
                "No school selected"}
            </strong>
          </div>

          <select
            value={schoolId}
            onChange={(event) => {
              setSchoolId(event.target.value);
              setSelectedStudent(null);
              setStudentForClass(null);
              setShowClassModal(false);
              setError("");
              setNotice("");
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
                <p>Enter the student's registration information.</p>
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
                <p>Add a parent or guardian to the school's records.</p>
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
                  />
                </label>

                <label>
                  Address
                  <input
                    value={guardianForm.address}
                    onChange={(e) =>
                      setGuardianForm({
                        ...guardianForm,
                        address: e.target.value,
                      })
                    }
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
                  {saving ? "Saving..." : "Register guardian"}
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
                <span className={styles.eyebrow}>CLASS MANAGEMENT</span>
                <h2>
                  {getClassId(studentForClass.classId)
                    ? "Change student class"
                    : "Assign student class"}
                </h2>
                <p>
                  {studentForClass.firstName} {studentForClass.lastName} ·{" "}
                  {studentForClass.admissionNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={closeClassAssignment}
                disabled={assigning}
              >
                <X />
              </button>
            </div>

            <form onSubmit={submitClassAssignment} className={styles.form}>
              <div className={styles.profileGrid}>
                <div>
                  <span>Current class</span>
                  <strong>{getClassName(studentForClass.classId)}</strong>
                </div>

                <div>
                  <span>Student status</span>
                  <strong>{studentForClass.status || "Active"}</strong>
                </div>
              </div>

              <label>
                Select class *
                <select
                  required
                  value={newClassId}
                  onChange={(event) => setNewClassId(event.target.value)}
                >
                  <option value="">Choose a class</option>

                  {classes.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name} ({item.level} {item.arm})
                    </option>
                  ))}
                </select>
              </label>

              {classes.length === 0 && (
                <p className={styles.empty}>
                  No active classes are available for this school.
                </p>
              )}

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
                  type="submit"
                  className={styles.primaryButton}
                  disabled={
                    assigning ||
                    !newClassId ||
                    newClassId === getClassId(studentForClass.classId) ||
                    classes.length === 0
                  }
                >
                  {assigning ? (
                    <>
                      <Loader2 size={16} className={styles.spinner} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      Save class assignment
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedStudent && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedStudent(null);
            }
          }}
        >
          <section className={styles.modal}>
            <div className={styles.modalHeading}>
              <div>
                <span className={styles.eyebrow}>STUDENT PROFILE</span>
                <h2>
                  {selectedStudent.firstName} {selectedStudent.lastName}
                </h2>
                <p>{selectedStudent.admissionNumber}</p>
              </div>

              <button onClick={() => setSelectedStudent(null)}>
                <X />
              </button>
            </div>

            <div className={styles.profileGrid}>
              <div>
                <span>First name</span>
                <strong>{selectedStudent.firstName}</strong>
              </div>

              <div>
                <span>Middle name</span>
                <strong>{selectedStudent.middleName || "—"}</strong>
              </div>

              <div>
                <span>Last name</span>
                <strong>{selectedStudent.lastName}</strong>
              </div>

              <div>
                <span>Gender</span>
                <strong className={styles.capitalize}>
                  {selectedStudent.gender}
                </strong>
              </div>

              <div>
                <span>Class</span>
                <strong>{getClassName(selectedStudent.classId)}</strong>
              </div>

              <div>
                <span>Date of birth</span>
                <strong>{dateLabel(selectedStudent.dateOfBirth)}</strong>
              </div>

              <div>
                <span>Admission date</span>
                <strong>{dateLabel(selectedStudent.admissionDate)}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{selectedStudent.status || "Active"}</strong>
              </div>
            </div>

            {isAdmin && (
              <button
                className={styles.primaryButton}
                onClick={() => openClassAssignment(selectedStudent)}
              >
                <Pencil size={16} />
                {getClassId(selectedStudent.classId)
                  ? "Change class"
                  : "Assign class"}
              </button>
            )}

            <button
              className={styles.cancelButton}
              onClick={() => setSelectedStudent(null)}
            >
              Close profile
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
