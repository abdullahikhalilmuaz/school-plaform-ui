"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BriefcaseBusiness,
  GraduationCap,
  Users,
  Search,
  Plus,
  RefreshCw,
  Loader2,
  X,
  School,
  UserRound,
  ShieldCheck,
  Phone,
  Mail,
  Building2,
} from "lucide-react";
import api from "@/lib/api";
import styles from "./staff.module.css";

interface SchoolType {
  _id: string;
  name: string;
  code: string;
}

interface StaffUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive?: boolean;
}

interface StaffMember {
  _id: string;
  schoolId: string;
  userId: StaffUser | string;
  staffNumber: string;
  category: "teaching" | "non_teaching";
  designation: string;
  department?: string;
  phone: string;
  gender?: string;
  dateOfBirth?: string;
  address?: string;
  qualification?: string;
  specialization?: string;
  employmentType: "permanent" | "contract" | "temporary";
  employmentDate?: string;
  status: "active" | "on_leave" | "suspended" | "terminated";
  createdAt?: string;
}

interface StaffForm {
  name: string;
  email: string;
  password: string;
  staffNumber: string;
  category: "teaching" | "non_teaching";
  designation: string;
  department: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  qualification: string;
  specialization: string;
  employmentType: "permanent" | "contract" | "temporary";
  employmentDate: string;
  role: "teacher" | "bursar" | "school_admin";
}

const initialForm: StaffForm = {
  name: "",
  email: "",
  password: "",
  staffNumber: "",
  category: "teaching",
  designation: "",
  department: "",
  phone: "",
  gender: "",
  dateOfBirth: "",
  address: "",
  qualification: "",
  specialization: "",
  employmentType: "permanent",
  employmentDate: new Date().toISOString().slice(0, 10),
  role: "teacher",
};

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "on_leave", label: "On leave" },
  { value: "suspended", label: "Suspended" },
  { value: "terminated", label: "Terminated" },
];

function getError(error: any): string {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "An unexpected error occurred."
  );
}

function getStaffList(response: any): StaffMember[] {
  const data = response?.data?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.staff)) return data.staff;
  if (Array.isArray(data?.items)) return data.items;

  return [];
}

function getUser(staff: StaffMember): StaffUser | null {
  return typeof staff.userId === "object" ? staff.userId : null;
}

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function dateLabel(value?: string) {
  if (!value) return "Not provided";

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not provided"
    : date.toLocaleDateString();
}

export default function StaffPage() {
  const router = useRouter();

  const [schools, setSchools] = useState<SchoolType[]>([]);
  const [schoolId, setSchoolId] = useState("");
  const [userRole, setUserRole] = useState("");

  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState<StaffForm>(initialForm);

  const isAdmin = ["super_admin", "school_admin"].includes(userRole);
  const isSuperAdmin = userRole === "super_admin";

  const headers = useCallback(
    () => ({
      headers: {
        "x-school-id": schoolId,
      },
    }),
    [schoolId]
  );

  const loadStaff = useCallback(async () => {
    if (!schoolId) return;

    setRefreshing(true);
    setError("");

    try {
      const response = await api.get("/staff", headers());
      setStaff(getStaffList(response));
    } catch (err) {
      setError(getError(err));
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [schoolId, headers]);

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

        if (!["super_admin", "school_admin", "teacher", "bursar"].includes(role)) {
          router.replace("/dashboard");
          return;
        }

        if (schoolList.length > 0) {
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
    if (schoolId) {
      loadStaff();
    }
  }, [schoolId, loadStaff]);

  const filteredStaff = useMemo(() => {
    const query = search.trim().toLowerCase();

    return staff.filter((member) => {
      const user = getUser(member);

      const matchesSearch =
        !query ||
        member.staffNumber?.toLowerCase().includes(query) ||
        member.designation?.toLowerCase().includes(query) ||
        member.department?.toLowerCase().includes(query) ||
        member.phone?.toLowerCase().includes(query) ||
        user?.name?.toLowerCase().includes(query) ||
        user?.email?.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "all" || member.category === categoryFilter;

      const matchesStatus =
        statusFilter === "all" || member.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [staff, search, categoryFilter, statusFilter]);

  const activeCount = staff.filter((item) => item.status === "active").length;
  const teachingCount = staff.filter(
    (item) => item.category === "teaching"
  ).length;
  const nonTeachingCount = staff.filter(
    (item) => item.category === "non_teaching"
  ).length;

  const updateForm = <K extends keyof StaffForm>(
    key: K,
    value: StaffForm[K]
  ) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const changeCategory = (category: "teaching" | "non_teaching") => {
    setForm((current) => ({
      ...current,
      category,
      role: category === "teaching" ? "teacher" : "bursar",
    }));
  };

  const submitStaff = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!schoolId) {
      setError("Select a school before registering staff.");
      return;
    }

    if (form.password.length < 8) {
      setError("The staff account password must contain at least 8 characters.");
      return;
    }

    if (form.category === "teaching" && form.role !== "teacher") {
      setError("Teaching staff must have the teacher account role.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        ...form,
        gender: form.gender || undefined,
        dateOfBirth: form.dateOfBirth || undefined,
        employmentDate: form.employmentDate || undefined,
        department: form.department || undefined,
        address: form.address || undefined,
        qualification: form.qualification || undefined,
        specialization: form.specialization || undefined,
      };

      await api.post("/staff", payload, headers());

      setNotice(`${form.name} was successfully registered.`);
      setShowForm(false);
      setForm(initialForm);

      await loadStaff();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (
    member: StaffMember,
    nextStatus: StaffMember["status"]
  ) => {
    if (!isAdmin || member.status === nextStatus) return;

    const user = getUser(member);
    const staffName = user?.name || member.staffNumber;

    setError("");
    setNotice("");

    try {
      await api.patch(
        `/staff/${member._id}/status`,
        { status: nextStatus },
        headers()
      );

      setNotice(`${staffName}'s staff status was updated.`);
      await loadStaff();

      if (selectedStaff?._id === member._id) {
        setSelectedStaff({
          ...member,
          status: nextStatus,
        });
      }
    } catch (err) {
      setError(getError(err));
    }
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setForm(initialForm);
  };

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <Loader2 className={styles.spinner} />
        Loading staff management...
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <GraduationCap size={23} />
          </div>
          <div>
            <strong>Great Achievers</strong>
            <span>Staff Management</span>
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
            <span className={styles.eyebrow}>HUMAN RESOURCE MANAGEMENT</span>
            <h1>Staff and personnel</h1>
            <p>
              Register employees, manage staff records and monitor employment
              status.
            </p>
          </div>

          <button
            className={styles.refreshButton}
            onClick={loadStaff}
            disabled={refreshing || !schoolId}
          >
            <RefreshCw
              size={16}
              className={refreshing ? styles.spinner : ""}
            />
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
              setSelectedStaff(null);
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
            <span>{error}</span>
            <button onClick={() => setError("")} aria-label="Dismiss error">
              <X size={16} />
            </button>
          </div>
        )}

        {notice && (
          <div className={styles.notice}>
            <span>{notice}</span>
            <button onClick={() => setNotice("")} aria-label="Dismiss notice">
              <X size={16} />
            </button>
          </div>
        )}

        {!schoolId && (
          <section className={styles.emptyState}>
            <School size={30} />
            <h2>No school available</h2>
            <p>Your account is not currently assigned to a school.</p>
          </section>
        )}

        {schoolId && (
          <>
            <section className={styles.stats}>
              <article>
                <div className={styles.statIcon}>
                  <Users size={20} />
                </div>
                <span>Total staff records</span>
                <strong>{staff.length}</strong>
              </article>

              <article>
                <div className={styles.statIcon}>
                  <ShieldCheck size={20} />
                </div>
                <span>Active staff</span>
                <strong>{activeCount}</strong>
              </article>

              <article>
                <div className={styles.statIcon}>
                  <GraduationCap size={20} />
                </div>
                <span>Teaching staff</span>
                <strong>{teachingCount}</strong>
              </article>

              <article>
                <div className={styles.statIcon}>
                  <BriefcaseBusiness size={20} />
                </div>
                <span>Non-teaching staff</span>
                <strong>{nonTeachingCount}</strong>
              </article>
            </section>

            <section className={styles.toolbar}>
              <div>
                <h2>Staff directory</h2>
                <p>
                  {filteredStaff.length} of {staff.length} staff record(s)
                </p>
              </div>

              {isAdmin && (
                <button
                  className={styles.primaryButton}
                  onClick={() => {
                    setError("");
                    setNotice("");
                    setShowForm(true);
                  }}
                >
                  <Plus size={17} />
                  Register staff
                </button>
              )}
            </section>

            <section className={styles.filters}>
              <div className={styles.searchBox}>
                <Search size={18} />
                <input
                  placeholder="Search name, staff number, email or designation..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                aria-label="Filter by staff category"
              >
                <option value="all">All categories</option>
                <option value="teaching">Teaching</option>
                <option value="non_teaching">Non-teaching</option>
              </select>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by staff status"
              >
                <option value="all">All statuses</option>
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </section>

            <section className={styles.tablePanel}>
              <div className={styles.tableScroll}>
                <table>
                  <thead>
                    <tr>
                      <th>Staff member</th>
                      <th>Staff number</th>
                      <th>Category</th>
                      <th>Designation</th>
                      <th>Phone</th>
                      <th>Employment</th>
                      <th>Status</th>
                      <th>Account role</th>
                      <th></th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredStaff.map((member) => {
                      const user = getUser(member);

                      return (
                        <tr key={member._id}>
                          <td>
                            <div className={styles.staffCell}>
                              <div className={styles.avatar}>
                                {user?.name?.charAt(0).toUpperCase() || "S"}
                              </div>
                              <div>
                                <strong>{user?.name || "Unknown user"}</strong>
                                <span>{user?.email || "No email available"}</span>
                              </div>
                            </div>
                          </td>

                          <td className={styles.staffNumber}>
                            {member.staffNumber}
                          </td>

                          <td>
                            <span
                              className={
                                member.category === "teaching"
                                  ? styles.teachingBadge
                                  : styles.nonTeachingBadge
                              }
                            >
                              {member.category === "teaching"
                                ? "Teaching"
                                : "Non-teaching"}
                            </span>
                          </td>

                          <td>
                            <strong className={styles.designation}>
                              {member.designation}
                            </strong>
                            <span className={styles.secondaryText}>
                              {member.department || "No department"}
                            </span>
                          </td>

                          <td>{member.phone}</td>

                          <td className={styles.capitalize}>
                            {member.employmentType}
                          </td>

                          <td>
                            {isAdmin ? (
                              <select
                                className={`${styles.statusSelect} ${styles[`status_${member.status}`]}`}
                                value={member.status}
                                onChange={(event) =>
                                  updateStatus(
                                    member,
                                    event.target.value as StaffMember["status"]
                                  )
                                }
                                aria-label={`Change status for ${user?.name || member.staffNumber}`}
                              >
                                {statusOptions.map((option) => (
                                  <option
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <span
                                className={`${styles.statusBadge} ${styles[`status_${member.status}`]}`}
                              >
                                {formatStatus(member.status)}
                              </span>
                            )}
                          </td>

                          <td>
                            <span className={styles.roleBadge}>
                              {user?.role?.replaceAll("_", " ") || "Unknown"}
                            </span>
                          </td>

                          <td>
                            <button
                              className={styles.viewButton}
                              onClick={() => setSelectedStaff(member)}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })}

                    {filteredStaff.length === 0 && (
                      <tr>
                        <td colSpan={9} className={styles.empty}>
                          {staff.length === 0
                            ? "No staff have been registered for this school yet."
                            : "No staff match your search or selected filters."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <footer className={styles.footer}>
              <span>Great Achievers School Management Platform</span>
              <span>
                {schools.find((school) => school._id === schoolId)?.code}
              </span>
            </footer>
          </>
        )}
      </div>

      {showForm && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section className={`${styles.modal} ${styles.largeModal}`}>
            <div className={styles.modalHeading}>
              <div>
                <span className={styles.eyebrow}>NEW EMPLOYEE</span>
                <h2>Register staff member</h2>
                <p>
                  Create the staff record and their login account for this
                  school.
                </p>
              </div>

              <button
                className={styles.closeButton}
                onClick={closeForm}
                type="button"
                aria-label="Close registration form"
              >
                <X />
              </button>
            </div>

            <form onSubmit={submitStaff} className={styles.form}>
              <div className={styles.formSectionTitle}>
                <UserRound size={17} />
                Personal and account information
              </div>

              <div className={styles.formRow}>
                <label>
                  Full name *
                  <input
                    required
                    value={form.name}
                    onChange={(event) => updateForm("name", event.target.value)}
                    placeholder="Enter full name"
                  />
                </label>

                <label>
                  Email address *
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(event) => updateForm("email", event.target.value)}
                    placeholder="staff@example.com"
                  />
                </label>
              </div>

              <div className={styles.formRow}>
                <label>
                  Temporary password *
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={form.password}
                    onChange={(event) =>
                      updateForm("password", event.target.value)
                    }
                    placeholder="Minimum 8 characters"
                  />
                  <small>At least 8 characters.</small>
                </label>

                <label>
                  Phone number *
                  <input
                    required
                    value={form.phone}
                    onChange={(event) => updateForm("phone", event.target.value)}
                    placeholder="080..."
                  />
                </label>
              </div>

              <div className={styles.formRow}>
                <label>
                  Gender
                  <select
                    value={form.gender}
                    onChange={(event) => updateForm("gender", event.target.value)}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </label>

                <label>
                  Date of birth
                  <input
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(event) =>
                      updateForm("dateOfBirth", event.target.value)
                    }
                  />
                </label>
              </div>

              <div className={styles.formSectionTitle}>
                <BriefcaseBusiness size={17} />
                Employment information
              </div>

              <div className={styles.formRow}>
                <label>
                  Staff number *
                  <input
                    required
                    value={form.staffNumber}
                    onChange={(event) =>
                      updateForm("staffNumber", event.target.value.toUpperCase())
                    }
                    placeholder="e.g. DAU-STAFF-001"
                  />
                </label>

                <label>
                  Staff category *
                  <select
                    value={form.category}
                    onChange={(event) =>
                      changeCategory(
                        event.target.value as "teaching" | "non_teaching"
                      )
                    }
                  >
                    <option value="teaching">Teaching staff</option>
                    <option value="non_teaching">Non-teaching staff</option>
                  </select>
                </label>
              </div>

              <div className={styles.formRow}>
                <label>
                  Designation *
                  <input
                    required
                    value={form.designation}
                    onChange={(event) =>
                      updateForm("designation", event.target.value)
                    }
                    placeholder="e.g. Mathematics Teacher"
                  />
                </label>

                <label>
                  Department
                  <input
                    value={form.department}
                    onChange={(event) =>
                      updateForm("department", event.target.value)
                    }
                    placeholder="e.g. Science Department"
                  />
                </label>
              </div>

              <div className={styles.formRow}>
                <label>
                  Employment type *
                  <select
                    value={form.employmentType}
                    onChange={(event) =>
                      updateForm(
                        "employmentType",
                        event.target.value as StaffForm["employmentType"]
                      )
                    }
                  >
                    <option value="permanent">Permanent</option>
                    <option value="contract">Contract</option>
                    <option value="temporary">Temporary</option>
                  </select>
                </label>

                <label>
                  Employment date
                  <input
                    type="date"
                    value={form.employmentDate}
                    onChange={(event) =>
                      updateForm("employmentDate", event.target.value)
                    }
                  />
                </label>
              </div>

              <div className={styles.formRow}>
                <label>
                  Qualification
                  <input
                    value={form.qualification}
                    onChange={(event) =>
                      updateForm("qualification", event.target.value)
                    }
                    placeholder="e.g. B.Ed, NCE, B.Sc"
                  />
                </label>

                <label>
                  Specialization
                  <input
                    value={form.specialization}
                    onChange={(event) =>
                      updateForm("specialization", event.target.value)
                    }
                    placeholder="e.g. Mathematics"
                  />
                </label>
              </div>

              <label>
                Residential address
                <textarea
                  rows={2}
                  value={form.address}
                  onChange={(event) => updateForm("address", event.target.value)}
                  placeholder="Staff residential address"
                />
              </label>

              <div className={styles.formSectionTitle}>
                <ShieldCheck size={17} />
                System access
              </div>

              <div className={styles.formRow}>
                <label>
                  Account role *
                  <select
                    value={form.role}
                    onChange={(event) =>
                      updateForm(
                        "role",
                        event.target.value as StaffForm["role"]
                      )
                    }
                    disabled={form.category === "teaching"}
                  >
                    {form.category === "teaching" ? (
                      <option value="teacher">Teacher</option>
                    ) : (
                      <>
                        <option value="bursar">Bursar</option>
                        {isSuperAdmin && (
                          <option value="school_admin">School administrator</option>
                        )}
                      </>
                    )}
                  </select>
                  <small>
                    {form.category === "teaching"
                      ? "Teaching staff accounts use the teacher role."
                      : isSuperAdmin
                        ? "Choose the level of access required."
                        : "Non-teaching staff can be registered as bursars."}
                  </small>
                </label>

                <div className={styles.accessInfo}>
                  <ShieldCheck size={18} />
                  <span>
                    The account will be created for{" "}
                    <strong>
                      {schools.find((school) => school._id === schoolId)?.name}
                    </strong>
                    . Access is restricted to its assigned school.
                  </span>
                </div>
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={closeForm}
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
                    <>
                      <Loader2 size={16} className={styles.spinner} />
                      Registering...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Register staff
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedStaff && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedStaff(null);
          }}
        >
          <section className={styles.modal}>
            <div className={styles.modalHeading}>
              <div>
                <span className={styles.eyebrow}>STAFF PROFILE</span>
                <h2>{getUser(selectedStaff)?.name || "Staff member"}</h2>
                <p>{selectedStaff.staffNumber}</p>
              </div>

              <button
                className={styles.closeButton}
                onClick={() => setSelectedStaff(null)}
                aria-label="Close staff profile"
              >
                <X />
              </button>
            </div>

            <div className={styles.profileGrid}>
              <div>
                <span>Email address</span>
                <strong>{getUser(selectedStaff)?.email || "Not available"}</strong>
              </div>
              <div>
                <span>Phone number</span>
                <strong>{selectedStaff.phone}</strong>
              </div>
              <div>
                <span>Staff number</span>
                <strong>{selectedStaff.staffNumber}</strong>
              </div>
              <div>
                <span>Category</span>
                <strong className={styles.capitalize}>
                  {formatStatus(selectedStaff.category)}
                </strong>
              </div>
              <div>
                <span>Designation</span>
                <strong>{selectedStaff.designation}</strong>
              </div>
              <div>
                <span>Department</span>
                <strong>{selectedStaff.department || "Not provided"}</strong>
              </div>
              <div>
                <span>Gender</span>
                <strong className={styles.capitalize}>
                  {selectedStaff.gender || "Not provided"}
                </strong>
              </div>
              <div>
                <span>Date of birth</span>
                <strong>{dateLabel(selectedStaff.dateOfBirth)}</strong>
              </div>
              <div>
                <span>Qualification</span>
                <strong>{selectedStaff.qualification || "Not provided"}</strong>
              </div>
              <div>
                <span>Specialization</span>
                <strong>{selectedStaff.specialization || "Not provided"}</strong>
              </div>
              <div>
                <span>Employment type</span>
                <strong className={styles.capitalize}>
                  {selectedStaff.employmentType}
                </strong>
              </div>
              <div>
                <span>Employment date</span>
                <strong>{dateLabel(selectedStaff.employmentDate)}</strong>
              </div>
              <div>
                <span>Account role</span>
                <strong className={styles.capitalize}>
                  {getUser(selectedStaff)?.role?.replaceAll("_", " ") ||
                    "Not available"}
                </strong>
              </div>
              <div>
                <span>Staff status</span>
                <strong className={styles.capitalize}>
                  {formatStatus(selectedStaff.status)}
                </strong>
              </div>
              <div className={styles.fullProfileItem}>
                <span>Address</span>
                <strong>{selectedStaff.address || "Not provided"}</strong>
              </div>
            </div>

            <div className={styles.modalActions}>
              <button
                className={styles.primaryButton}
                onClick={() => setSelectedStaff(null)}
              >
                Close profile
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}