"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
  ChevronDown,
  Check,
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
  const [schoolMenuOpen, setSchoolMenuOpen] = useState(false);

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

  const schoolDropdownRef = useRef<HTMLDivElement | null>(null);

  const isAdmin = ["super_admin", "school_admin"].includes(userRole);
  const isSuperAdmin = userRole === "super_admin";

  const selectedSchool =
    schools.find((school) => school._id === schoolId) || null;
  const selectedSchoolName = selectedSchool
    ? selectedSchool.name
    : "No school selected";

  const headers = useCallback(
    () => ({
      headers: {
        "x-school-id": schoolId,
      },
    }),
    [schoolId],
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

        if (
          !["super_admin", "school_admin", "teacher", "bursar"].includes(role)
        ) {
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
    setSelectedStaff(null);
    setError("");
    setNotice("");
    setSchoolMenuOpen(false);
  };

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
    (item) => item.category === "teaching",
  ).length;
  const nonTeachingCount = staff.filter(
    (item) => item.category === "non_teaching",
  ).length;

  const updateForm = <K extends keyof StaffForm>(
    key: K,
    value: StaffForm[K],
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
      setError(
        "The staff account password must contain at least 8 characters.",
      );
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
    nextStatus: StaffMember["status"],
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
        headers(),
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
              onClick={loadStaff}
              disabled={refreshing || !schoolId}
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
                                <span>
                                  {user?.email || "No email available"}
                                </span>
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
                                    event.target.value as StaffMember["status"],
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
                    onChange={(event) =>
                      updateForm("email", event.target.value)
                    }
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
                    onChange={(event) =>
                      updateForm("phone", event.target.value)
                    }
                    placeholder="080..."
                  />
                </label>
              </div>

              <div className={styles.formRow}>
                <label>
                  Gender
                  <select
                    value={form.gender}
                    onChange={(event) =>
                      updateForm("gender", event.target.value)
                    }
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
                      updateForm(
                        "staffNumber",
                        event.target.value.toUpperCase(),
                      )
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
                        event.target.value as "teaching" | "non_teaching",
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
                        event.target.value as StaffForm["employmentType"],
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
                  onChange={(event) =>
                    updateForm("address", event.target.value)
                  }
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
                        event.target.value as StaffForm["role"],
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
                          <option value="school_admin">
                            School administrator
                          </option>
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
                <strong>
                  {getUser(selectedStaff)?.email || "Not available"}
                </strong>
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
                <strong>
                  {selectedStaff.specialization || "Not provided"}
                </strong>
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
