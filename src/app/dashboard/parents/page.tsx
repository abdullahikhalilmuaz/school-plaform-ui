"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  Loader2,
  Link2,
  KeyRound,
  X,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import api from "@/lib/api";
import styles from "./parents.module.css";

interface Guardian {
  _id: string;
  name: string;
  email?: string;
  phone: string;
  alternatePhone?: string;
  address?: string;
  occupation?: string;
  relationship?: string;
}

interface ParentRecord extends Guardian {
  userId?: {
    _id: string;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
  } | null;
  linkedChildren?: number;
}

interface Student {
  _id: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  admissionNumber?: string;
  gender?: string;
  classId?:
    | {
        _id?: string;
        name?: string;
      }
    | string
    | null;
  guardianIds?: string[];
}

type Notice = {
  type: "success" | "error";
  message: string;
} | null;

function getArray<T>(response: any, keys: string[]): T[] {
  const payload = response?.data;

  // Axios response: response.data.data
  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  // Direct array response, if an endpoint uses one
  if (Array.isArray(payload)) {
    return payload;
  }

  // Named response properties
  for (const key of keys) {
    if (Array.isArray(payload?.[key])) {
      return payload[key];
    }

    if (Array.isArray(payload?.data?.[key])) {
      return payload.data[key];
    }
  }

  return [];
}

function getClassName(student: Student) {
  if (student.classId && typeof student.classId === "object") {
    return student.classId.name || "Unassigned";
  }

  return "Unassigned";
}

export default function ParentsPage() {
  const [parents, setParents] = useState<ParentRecord[]>([]);
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const [search, setSearch] = useState("");
  const [selectedParent, setSelectedParent] = useState<ParentRecord | null>(
    null,
  );

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showChildrenModal, setShowChildrenModal] = useState(false);

  const [selectedGuardianId, setSelectedGuardianId] = useState("");
  const [password, setPassword] = useState("");
  const [createStudentIds, setCreateStudentIds] = useState<string[]>([]);
  const [editStudentIds, setEditStudentIds] = useState<string[]>([]);
  const [studentSearch, setStudentSearch] = useState("");

  const [showGuardianModal, setShowGuardianModal] = useState(false);

  const [guardianForm, setGuardianForm] = useState({
    name: "",
    email: "",
    phone: "",
    alternatePhone: "",
    address: "",
    occupation: "",
    relationship: "Parent",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setNotice(null);

    try {
      const [parentsResponse, guardiansResponse, studentsResponse] =
        await Promise.all([
          api.get("/management/parents"),
          api.get("/management/guardians"),
          api.get("/management/students"),
        ]);

      const parentRows = getArray<ParentRecord>(parentsResponse, [
        "parents",
        "guardians",
      ]);
      const guardianRows = getArray<Guardian>(guardiansResponse, ["guardians"]);
      const studentRows = getArray<Student>(studentsResponse, ["students"]);

      setParents(parentRows);
      setGuardians(guardianRows);
      setStudents(studentRows);
    } catch (error: any) {
      setNotice({
        type: "error",
        message:
          error?.response?.data?.message ||
          "Unable to load parent management data.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const availableGuardians = useMemo(() => {
    const linkedGuardianIds = new Set(
      parents.filter((parent) => parent.userId).map((parent) => parent._id),
    );

    return guardians.filter((guardian) => !linkedGuardianIds.has(guardian._id));
  }, [guardians, parents]);

  const filteredParents = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return parents;

    return parents.filter((parent) =>
      [parent.name, parent.email, parent.phone, parent.userId?.email]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [parents, search]);

  const filteredStudents = useMemo(() => {
    const term = studentSearch.trim().toLowerCase();

    if (!term) return students;

    return students.filter((student) => {
      const fullName =
        `${student.firstName} ${student.middleName || ""} ${student.lastName}`.toLowerCase();

      return (
        fullName.includes(term) ||
        student.admissionNumber?.toLowerCase().includes(term) ||
        getClassName(student).toLowerCase().includes(term)
      );
    });
  }, [students, studentSearch]);

  const linkedParents = parents.filter((parent) => parent.userId).length;
  const guardiansWithoutAccounts = availableGuardians.length;
  const totalLinkedChildren = parents.reduce(
    (total, parent) => total + (parent.linkedChildren || 0),
    0,
  );

  const toggleStudent = (
    studentId: string,
    selected: string[],
    setSelected: (value: string[]) => void,
  ) => {
    setSelected(
      selected.includes(studentId)
        ? selected.filter((id) => id !== studentId)
        : [...selected, studentId],
    );
  };

  const openCreateModal = () => {
    setSelectedGuardianId("");
    setPassword("");
    setCreateStudentIds([]);
    setStudentSearch("");
    setShowCreateModal(true);
  };

  const createGuardian = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setNotice(null);

    try {
      await api.post("/management/guardians", guardianForm);

      setShowGuardianModal(false);

      setGuardianForm({
        name: "",
        email: "",
        phone: "",
        alternatePhone: "",
        address: "",
        occupation: "",
        relationship: "Parent",
      });

      await loadData();

      setNotice({
        type: "success",
        message:
          "Parent/guardian registered successfully. You can now create their login account.",
      });
    } catch (error: any) {
      setNotice({
        type: "error",
        message:
          error?.response?.data?.message ||
          "Unable to register parent/guardian.",
      });
    } finally {
      setSaving(false);
    }
  };

  const createAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedGuardianId) {
      setNotice({ type: "error", message: "Select a guardian first." });
      return;
    }

    if (password.length < 8) {
      setNotice({
        type: "error",
        message: "Password must contain at least 8 characters.",
      });
      return;
    }

    setSaving(true);
    setNotice(null);

    try {
      await api.post(`/management/parents/${selectedGuardianId}/account`, {
        password,
        studentIds: createStudentIds,
      });

      setShowCreateModal(false);
      setNotice({
        type: "success",
        message: "Parent login account created successfully.",
      });

      await loadData();
    } catch (error: any) {
      setNotice({
        type: "error",
        message:
          error?.response?.data?.message ||
          "Unable to create the parent account.",
      });
    } finally {
      setSaving(false);
    }
  };

  const openChildrenModal = (parent: ParentRecord) => {
    setSelectedParent(parent);

    const linkedIds = students
      .filter((student) => student.guardianIds?.includes(parent._id))
      .map((student) => student._id);

    setEditStudentIds(linkedIds);
    setStudentSearch("");
    setShowChildrenModal(true);
  };

  const saveChildren = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedParent) return;

    setSaving(true);
    setNotice(null);

    try {
      await api.patch(`/management/parents/${selectedParent._id}/children`, {
        studentIds: editStudentIds,
      });

      setShowChildrenModal(false);
      setSelectedParent(null);
      setNotice({
        type: "success",
        message: "Parent's linked children have been updated.",
      });

      await loadData();
    } catch (error: any) {
      setNotice({
        type: "error",
        message:
          error?.response?.data?.message || "Unable to update linked children.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className={styles.page}>
      <section className={styles.heading}>
        <div>
          <div className={styles.eyebrow}>
            <Users size={15} />
            SCHOOL MANAGEMENT
          </div>
          <h1>Parent Management</h1>
          <p>
            Create parent accounts, manage guardian access and connect parents
            to their children.
          </p>
        </div>

        <div className={styles.headingActions}>
          <button
            className={styles.secondaryButton}
            onClick={() => setShowGuardianModal(true)}
          >
            <UserPlus size={17} />
            Register parent
          </button>

          <button
            className={styles.primaryButton}
            onClick={openCreateModal}
            disabled={availableGuardians.length === 0}
          >
            <KeyRound size={17} />
            Create login account
          </button>
        </div>
      </section>

      {notice && (
        <div
          className={`${styles.notice} ${
            notice.type === "success" ? styles.success : styles.error
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{notice.message}</span>
          <button onClick={() => setNotice(null)} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      <section className={styles.stats}>
        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <Users size={20} />
          </div>
          <div>
            <span>Total guardians</span>
            <strong>{guardians.length}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <ShieldCheck size={20} />
          </div>
          <div>
            <span>Parent accounts</span>
            <strong>{linkedParents}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <UserPlus size={20} />
          </div>
          <div>
            <span>Without accounts</span>
            <strong>{guardiansWithoutAccounts}</strong>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statIcon}>
            <GraduationCap size={20} />
          </div>
          <div>
            <span>Linked children</span>
            <strong>{totalLinkedChildren}</strong>
          </div>
        </article>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Registered parent accounts</h2>
            <p>Manage parent access and student relationships.</p>
          </div>

          <button
            className={styles.refreshButton}
            onClick={loadData}
            disabled={loading}
            title="Refresh"
          >
            <RefreshCw size={16} className={loading ? styles.spin : ""} />
            Refresh
          </button>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by parent name, email or phone..."
            />
          </div>
          <span className={styles.resultCount}>
            {filteredParents.length} account
            {filteredParents.length === 1 ? "" : "s"}
          </span>
        </div>

        {loading ? (
          <div className={styles.loading}>
            <Loader2 className={styles.spin} size={25} />
            <span>Loading parent records...</span>
          </div>
        ) : filteredParents.length === 0 ? (
          <div className={styles.empty}>
            <Users size={34} />
            <h3>No parent accounts found</h3>
            <p>
              {parents.length === 0
                ? "Create a parent account from an existing guardian record."
                : "Try another search term."}
            </p>
            {parents.length === 0 && availableGuardians.length > 0 && (
              <button
                className={styles.primaryButton}
                onClick={openCreateModal}
              >
                <UserPlus size={16} />
                Create first parent account
              </button>
            )}
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Parent / Guardian</th>
                  <th>Contact</th>
                  <th>Linked children</th>
                  <th>Account status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredParents.map((parent) => (
                  <tr key={parent._id}>
                    <td>
                      <div className={styles.person}>
                        <div className={styles.avatar}>
                          {parent.name?.charAt(0)?.toUpperCase() || "P"}
                        </div>
                        <div>
                          <strong>{parent.name}</strong>
                          <span>{parent.relationship || "Guardian"}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className={styles.contact}>
                        {parent.email && (
                          <span>
                            <Mail size={13} />
                            {parent.email}
                          </span>
                        )}
                        <span>
                          <Phone size={13} />
                          {parent.phone}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span className={styles.childCount}>
                        <GraduationCap size={15} />
                        {parent.linkedChildren || 0}
                      </span>
                    </td>

                    <td>
                      {parent.userId ? (
                        <span className={styles.statusActive}>
                          <span />
                          {parent.userId.isActive ? "Active" : "Disabled"}
                        </span>
                      ) : (
                        <span className={styles.statusPending}>
                          No login account
                        </span>
                      )}
                    </td>

                    <td>
                      <button
                        className={styles.actionButton}
                        onClick={() => openChildrenModal(parent)}
                        disabled={!parent.userId}
                      >
                        <Link2 size={15} />
                        Manage children
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showGuardianModal && (
        <div
          className={styles.overlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowGuardianModal(false);
            }
          }}
        >
          <form className={styles.modal} onSubmit={createGuardian}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalIcon}>
                  <Users size={20} />
                </span>
                <h2>Register parent / guardian</h2>
                <p>Register the adult responsible for a student's education.</p>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setShowGuardianModal(false)}
                disabled={saving}
              >
                <X size={19} />
              </button>
            </div>

            <label className={styles.field}>
              <span>Full name *</span>
              <input
                value={guardianForm.name}
                onChange={(e) =>
                  setGuardianForm({ ...guardianForm, name: e.target.value })
                }
                placeholder="Parent's full name"
                required
              />
            </label>

            <label className={styles.field}>
              <span>Phone number *</span>
              <input
                value={guardianForm.phone}
                onChange={(e) =>
                  setGuardianForm({ ...guardianForm, phone: e.target.value })
                }
                placeholder="08012345678"
                required
              />
            </label>

            <label className={styles.field}>
              <span>Email address</span>
              <input
                type="email"
                value={guardianForm.email}
                onChange={(e) =>
                  setGuardianForm({ ...guardianForm, email: e.target.value })
                }
                placeholder="parent@example.com"
                required
              />
            </label>

            <label className={styles.field}>
              <span>Relationship to student</span>
              <select
                value={guardianForm.relationship}
                onChange={(e) =>
                  setGuardianForm({
                    ...guardianForm,
                    relationship: e.target.value,
                  })
                }
              >
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Parent">Parent</option>
                <option value="Guardian">Guardian</option>
                <option value="Uncle">Uncle</option>
                <option value="Aunt">Aunt</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className={styles.field}>
              <span>Alternative phone</span>
              <input
                value={guardianForm.alternatePhone}
                onChange={(e) =>
                  setGuardianForm({
                    ...guardianForm,
                    alternatePhone: e.target.value,
                  })
                }
                placeholder="Optional"
              />
            </label>

            <label className={styles.field}>
              <span>Occupation</span>
              <input
                value={guardianForm.occupation}
                onChange={(e) =>
                  setGuardianForm({
                    ...guardianForm,
                    occupation: e.target.value,
                  })
                }
                placeholder="Optional"
              />
            </label>

            <label className={styles.field}>
              <span>Address</span>
              <textarea
                value={guardianForm.address}
                onChange={(e) =>
                  setGuardianForm({
                    ...guardianForm,
                    address: e.target.value,
                  })
                }
                placeholder="Residential address"
                rows={3}
              />
            </label>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setShowGuardianModal(false)}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className={styles.primaryButton}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 size={17} className={styles.spin} />
                ) : (
                  <UserPlus size={17} />
                )}
                Register parent
              </button>
            </div>
          </form>
        </div>
      )}

      {showCreateModal && (
        <div
          className={styles.overlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowCreateModal(false);
            }
          }}
        >
          <form className={styles.modal} onSubmit={createAccount}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalIcon}>
                  <UserPlus size={20} />
                </span>
                <h2>Create parent account</h2>
                <p>
                  Give an existing guardian secure login access to the parent
                  portal.
                </p>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setShowCreateModal(false)}
                disabled={saving}
              >
                <X size={19} />
              </button>
            </div>

            <label className={styles.field}>
              <span>Select guardian</span>
              <select
                value={selectedGuardianId}
                onChange={(event) => setSelectedGuardianId(event.target.value)}
                required
              >
                <option value="">Choose a guardian</option>
                {availableGuardians.map((guardian) => (
                  <option key={guardian._id} value={guardian._id}>
                    {guardian.name} — {guardian.phone}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.field}>
              <span>Initial password</span>
              <div className={styles.passwordField}>
                <KeyRound size={17} />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                  autoComplete="new-password"
                />
              </div>
              <small>
                Share this temporary password securely with the parent.
              </small>
            </label>

            <div className={styles.field}>
              <span>Link children now (optional)</span>
              <div className={styles.studentPicker}>
                <div className={styles.studentSearch}>
                  <Search size={15} />
                  <input
                    value={studentSearch}
                    onChange={(event) => setStudentSearch(event.target.value)}
                    placeholder="Search students..."
                  />
                </div>

                <div className={styles.studentList}>
                  {filteredStudents.map((student) => (
                    <label className={styles.studentOption} key={student._id}>
                      <input
                        type="checkbox"
                        checked={createStudentIds.includes(student._id)}
                        onChange={() =>
                          toggleStudent(
                            student._id,
                            createStudentIds,
                            setCreateStudentIds,
                          )
                        }
                      />
                      <span>
                        <strong>
                          {student.firstName} {student.middleName || ""}{" "}
                          {student.lastName}
                        </strong>
                        <small>
                          {student.admissionNumber || "No admission number"} ·{" "}
                          {getClassName(student)}
                        </small>
                      </span>
                    </label>
                  ))}

                  {filteredStudents.length === 0 && (
                    <p className={styles.noStudents}>No students found.</p>
                  )}
                </div>
                <small>
                  {createStudentIds.length} student
                  {createStudentIds.length === 1 ? "" : "s"} selected
                </small>
              </div>
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setShowCreateModal(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={styles.primaryButton}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 size={17} className={styles.spin} />
                ) : (
                  <UserPlus size={17} />
                )}
                Create account
              </button>
            </div>
          </form>
        </div>
      )}

      {showChildrenModal && selectedParent && (
        <div
          className={styles.overlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowChildrenModal(false);
            }
          }}
        >
          <form className={styles.modal} onSubmit={saveChildren}>
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.modalIcon}>
                  <Link2 size={20} />
                </span>
                <h2>Manage linked children</h2>
                <p>Select the students this parent is authorized to access.</p>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setShowChildrenModal(false)}
                disabled={saving}
              >
                <X size={19} />
              </button>
            </div>

            <div className={styles.selectedParent}>
              <div className={styles.avatar}>
                {selectedParent.name?.charAt(0)?.toUpperCase() || "P"}
              </div>
              <div>
                <strong>{selectedParent.name}</strong>
                <span>{selectedParent.userId?.email}</span>
              </div>
            </div>

            <div className={styles.studentSearch}>
              <Search size={15} />
              <input
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                placeholder="Search students..."
              />
            </div>

            <div className={styles.studentList}>
              {filteredStudents.map((student) => (
                <label className={styles.studentOption} key={student._id}>
                  <input
                    type="checkbox"
                    checked={editStudentIds.includes(student._id)}
                    onChange={() =>
                      toggleStudent(
                        student._id,
                        editStudentIds,
                        setEditStudentIds,
                      )
                    }
                  />
                  <span>
                    <strong>
                      {student.firstName} {student.middleName || ""}{" "}
                      {student.lastName}
                    </strong>
                    <small>
                      {student.admissionNumber || "No admission number"} ·{" "}
                      {getClassName(student)}
                    </small>
                  </span>
                </label>
              ))}

              {filteredStudents.length === 0 && (
                <p className={styles.noStudents}>No students found.</p>
              )}
            </div>

            <div className={styles.selectionSummary}>
              {editStudentIds.length} student
              {editStudentIds.length === 1 ? "" : "s"} selected
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setShowChildrenModal(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={styles.primaryButton}
                disabled={saving}
              >
                {saving ? (
                  <Loader2 size={17} className={styles.spin} />
                ) : (
                  <CheckCircle2 size={17} />
                )}
                Save relationships
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
