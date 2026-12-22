"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Building2,
  LogOut,
  Loader2,
  GraduationCap,
  BookOpen,
  CircleDollarSign,
  ClipboardCheck,
  Users,
  Sparkles,
  ShieldCheck,
  Layers3,
} from "lucide-react";
import api from "@/lib/api";
import { setActiveSchool } from "@/lib/school-context";

interface School {
  _id: string;
  name: string;
  slug: string;
  code: string;
  primaryColor: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [schools, setSchools] = useState<School[]>([]);
  const [activeSchoolId, setActiveSchoolId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [userResponse, schoolResponse] = await Promise.all([
          api.get("/auth/me"),
          api.get("/schools/my-schools"),
        ]);

        setUser(userResponse.data.data);
        setSchools(schoolResponse.data.data || []);

        if (typeof window !== "undefined") {
          const stored = window.localStorage.getItem(
            "great-achievers:selected-school-id",
          );
          setActiveSchoolId(stored);
        }
      } catch {
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [router]);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      router.replace("/login");
    }
  };

  const role = user?.role || "";

  const isSuperAdmin = role === "super_admin";
  const isSchoolAdmin = role === "school_admin";
  const isBursar = role === "bursar";
  const isTeacher = role === "teacher";

  const canManageSchool = isSuperAdmin || isSchoolAdmin;

  const activeSchool =
    schools.find((school) => school._id === activeSchoolId) || null;

  const handleOpenSchool = (school: School) => {
    // Persist active school ID + code using the existing storage key
    setActiveSchool({ _id: school._id, code: school.code });

    // Immediate UI feedback (full reload follows)
    setActiveSchoolId(school._id);

    // Redirect to the existing dashboard route (or attendance for teachers)
    // and hard-refresh so every module remounts and refetches with the new
    // x-school-id header. No duplicate pages/components are introduced.
    const target = isTeacher ? "/dashboard/attendance" : "/dashboard";

    if (typeof window !== "undefined") {
      window.location.assign(target);
    } else {
      router.push(target);
      router.refresh();
    }
  };

  const modules = user
    ? [
        ...(canManageSchool
          ? [
              {
                label: "Academic Management",
                description: "Classes, subjects, sessions & terms",
                icon: <BookOpen size={19} />,
                path: "/dashboard/academic",
              },
              {
                label: "Student Management",
                description: "Student records, profiles & enrolment",
                icon: <GraduationCap size={19} />,
                path: "/dashboard/students",
              },
              {
                label: "Staff Management",
                description: "Staff accounts, roles & assignments",
                icon: <Users size={19} />,
                path: "/dashboard/staff",
              },
            ]
          : []),

        ...(canManageSchool || isBursar
          ? [
              {
                label: "Finance Management",
                description: "Fees, payments & financial records",
                icon: <CircleDollarSign size={19} />,
                path: "/dashboard/finance",
              },
            ]
          : []),

        ...(canManageSchool || isTeacher
          ? [
              {
                label: "Attendance Management",
                description: "Daily attendance & records",
                icon: <ClipboardCheck size={19} />,
                path: "/dashboard/attendance",
              },
            ]
          : []),
      ]
    : [];

  const roleLabel = role ? role.replaceAll("_", " ").toUpperCase() : "";

  return (
    <main className="dashboard-page">
      <div className="orb orb-one" aria-hidden="true" />
      <div className="orb orb-two" aria-hidden="true" />
      <div className="orb orb-three" aria-hidden="true" />

      <div className="dashboard-container">
        {loading ? (
          <div className="glass-panel loading-card">
            <Loader2 size={24} className="spin" />
            <span>Loading dashboard...</span>
          </div>
        ) : user ? (
          <>
            <header className="glass-panel topbar">
              <div className="brand">
                <span className="brand-icon" aria-hidden="true">
                  <GraduationCap size={22} />
                </span>
                <div className="brand-copy">
                  <strong>Great Achievers</strong>
                  <span>School Management Platform</span>
                </div>
              </div>

              <button type="button" className="logout-button" onClick={logout}>
                <LogOut size={16} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </header>

            <section className="glass-panel welcome-panel">
              <div className="welcome-left">
                <p className="welcome-eyebrow">
                  <Sparkles size={14} aria-hidden="true" />
                  DASHBOARD OVERVIEW
                </p>
                <p className="welcome-greeting">Welcome back,</p>
                <h1 className="welcome-name">{user.name}</h1>
                <div className="welcome-meta">
                  <span className="role-pill">
                    <ShieldCheck size={13} aria-hidden="true" />
                    {roleLabel}
                  </span>
                  <span className="user-email">{user.email}</span>
                </div>

                {activeSchool && (
                  <div className="active-school-banner">
                    <Building2 size={14} aria-hidden="true" />
                    <span>
                      Active school: <strong>{activeSchool.name}</strong>
                    </span>
                  </div>
                )}
              </div>

              <div className="welcome-stats">
                <div className="stat-card">
                  <span className="stat-icon" aria-hidden="true">
                    <Building2 size={19} />
                  </span>
                  <div className="stat-copy">
                    <strong>{schools.length}</strong>
                    <span>
                      {schools.length === 1
                        ? "Authorised school"
                        : "Authorised schools"}
                    </span>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="stat-icon stat-icon-alt" aria-hidden="true">
                    <Layers3 size={19} />
                  </span>
                  <div className="stat-copy">
                    <strong>{modules.length}</strong>
                    <span>
                      {modules.length === 1
                        ? "Available module"
                        : "Available modules"}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {modules.length > 0 && (
              <section className="modules-section">
                <div className="section-heading">
                  <div>
                    <p className="section-eyebrow">QUICK ACCESS</p>
                    <h2 className="section-title">Management modules</h2>
                  </div>
                  <span className="count-pill">
                    <Layers3 size={14} aria-hidden="true" />
                    {modules.length}{" "}
                    {modules.length === 1 ? "module" : "modules"}
                  </span>
                </div>

                <div className="modules-grid">
                  {modules.map((module) => (
                    <button
                      key={module.path}
                      type="button"
                      onClick={() => router.push(module.path)}
                      className="module-card"
                    >
                      <span className="module-icon" aria-hidden="true">
                        {module.icon}
                      </span>
                      <span className="module-copy">
                        <strong>{module.label}</strong>
                        <small>{module.description}</small>
                      </span>
                      <span className="module-arrow" aria-hidden="true">
                        <ArrowUpRight size={16} />
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section className="schools-section">
              <div className="section-heading">
                <div>
                  <p className="section-eyebrow">WORKSPACES</p>
                  <h2 className="section-title">Your Schools</h2>
                </div>
                <span className="count-pill">
                  <Building2 size={14} aria-hidden="true" />
                  {schools.length} {schools.length === 1 ? "school" : "schools"}
                </span>
              </div>

              {schools.length === 0 ? (
                <div className="glass-panel empty-state">
                  <span className="empty-icon" aria-hidden="true">
                    <Building2 size={24} />
                  </span>
                  <h3>No schools assigned yet</h3>
                  <p>
                    Your account does not currently have any authorised schools.
                    Contact a platform administrator if you believe this is an
                    error.
                  </p>
                </div>
              ) : (
                <div className="schools-grid">
                  {schools.map((school) => {
                    const accent = school.primaryColor || "#7c3aed";
                    const isActive = activeSchool?._id === school._id;

                    return (
                      <article
                        key={school._id}
                        className={`glass-panel school-card${
                          isActive ? " school-card-active" : ""
                        }`}
                        style={{ "--school-accent": accent } as CSSProperties}
                      >
                        <span
                          className="school-accent-line"
                          aria-hidden="true"
                        />

                        <div className="school-card-top">
                          <span
                            className="school-icon"
                            aria-hidden="true"
                            style={{
                              background: `${accent}18`,
                              color: accent,
                              borderColor: `${accent}38`,
                            }}
                          >
                            <Building2 size={22} />
                          </span>
                          <span className="school-card-tag">
                            {isActive ? "ACTIVE SCHOOL" : "SCHOOL"}
                          </span>
                        </div>

                        <h3 className="school-name">{school.name}</h3>

                        <p className="school-code">
                          <span>School code:</span>{" "}
                          <strong>{school.code}</strong>
                        </p>

                        <button
                          type="button"
                          className="open-school-button"
                          onClick={() => handleOpenSchool(school)}
                          style={{
                            background: accent,
                            boxShadow: `0 10px 24px ${accent}42`,
                          }}
                        >
                          <span>
                            {isTeacher ? "Open attendance" : "Open school"}
                          </span>
                          <ArrowUpRight size={16} aria-hidden="true" />
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>

      <style jsx>{`
        .dashboard-page {
          position: relative;
          isolation: isolate;
          width: auto;
          min-height: 100vh;
          margin: -28px;
          padding: 30px 22px 70px;
          color: #172033;
          background:
            radial-gradient(
              circle at 8% 2%,
              rgba(192, 132, 252, 0.18),
              transparent 32%
            ),
            radial-gradient(
              circle at 95% 18%,
              rgba(147, 51, 234, 0.12),
              transparent 30%
            ),
            radial-gradient(
              circle at 55% 55%,
              rgba(168, 85, 247, 0.05),
              transparent 52%
            ),
            linear-gradient(180deg, #fbf9ff 0%, #f7f4fd 55%, #f4f1fb 100%);
          overflow: hidden;
          font-family: Arial, Helvetica, sans-serif;
        }

        .dashboard-container {
          position: relative;
          z-index: 1;
          width: min(100%, 1180px);
          margin: 0 auto;
          display: grid;
          gap: 22px;
        }

        .orb {
          position: absolute;
          z-index: -1;
          border-radius: 999px;
          pointer-events: none;
          filter: blur(4px);
        }

        .orb-one {
          width: 320px;
          height: 320px;
          top: 180px;
          right: -160px;
          background: radial-gradient(
            circle,
            rgba(192, 132, 252, 0.16),
            transparent 70%
          );
        }

        .orb-two {
          width: 260px;
          height: 260px;
          top: 720px;
          left: -150px;
          background: radial-gradient(
            circle,
            rgba(124, 58, 237, 0.11),
            transparent 70%
          );
        }

        .orb-three {
          width: 200px;
          height: 200px;
          top: 460px;
          left: 48%;
          background: radial-gradient(
            circle,
            rgba(168, 85, 247, 0.07),
            transparent 70%
          );
        }

        .glass-panel {
          position: relative;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.74) 0%,
            rgba(255, 255, 255, 0.44) 100%
          );
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 24px;
          box-shadow:
            0 24px 70px rgba(35, 24, 70, 0.09),
            0 3px 12px rgba(35, 24, 70, 0.04),
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            inset 0 -1px 0 rgba(255, 255, 255, 0.35);
          backdrop-filter: blur(28px) saturate(180%);
          -webkit-backdrop-filter: blur(28px) saturate(180%);
        }

        .loading-card {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 150px;
          padding: 35px 15px;
          color: #7c8494;
          font-size: 12.5px;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* TOPBAR */
        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 14px 20px;
          border-radius: 20px;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .brand-icon {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          flex: 0 0 42px;
          border-radius: 13px;
          color: #fff;
          background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%);
          box-shadow:
            0 8px 20px rgba(124, 58, 237, 0.28),
            inset 0 1px 0 rgba(255, 255, 255, 0.35);
        }

        .brand-copy {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }

        .brand-copy strong {
          color: #201632;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: -0.2px;
        }

        .brand-copy span {
          color: #7b738c;
          font-size: 10.5px;
          letter-spacing: 0.2px;
        }

        .logout-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 10px 15px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 12px;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.82),
            rgba(255, 255, 255, 0.5)
          );
          color: #4c3d68;
          font-family: inherit;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
          box-shadow:
            0 4px 14px rgba(36, 26, 65, 0.07),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(16px) saturate(160%);
          -webkit-backdrop-filter: blur(16px) saturate(160%);
          transition:
            transform 0.16s ease,
            border-color 0.16s ease,
            color 0.16s ease,
            background 0.16s ease,
            box-shadow 0.16s ease;
        }

        .logout-button:hover {
          transform: translateY(-1.5px);
          color: #b42335;
          border-color: rgba(248, 190, 197, 0.9);
          background: #fff5f6;
          box-shadow:
            0 8px 20px rgba(185, 28, 45, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .logout-button:focus-visible {
          outline: 3px solid rgba(147, 51, 234, 0.22);
          outline-offset: 2px;
        }

        /* WELCOME */
        .welcome-panel {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          padding: 28px;
        }

        .welcome-left {
          min-width: 0;
        }

        .welcome-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin: 0 0 12px;
          color: #7c3aed;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 1.4px;
        }

        .welcome-greeting {
          margin: 0;
          color: #7b738c;
          font-size: 13px;
        }

        .welcome-name {
          margin: 5px 0 12px;
          font-size: clamp(27px, 3.2vw, 38px);
          line-height: 1.12;
          letter-spacing: -1.1px;
          font-weight: 850;
          background: linear-gradient(135deg, #1e1b2e 0%, #4c1d95 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          overflow-wrap: anywhere;
        }

        .welcome-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }

        .role-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 11px;
          border: 1px solid rgba(196, 181, 253, 0.6);
          border-radius: 999px;
          background: linear-gradient(
            135deg,
            rgba(243, 232, 255, 0.95),
            rgba(233, 213, 255, 0.6)
          );
          color: #6d28d9;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 0.5px;
        }

        .user-email {
          color: #7b738c;
          font-size: 11.5px;
          overflow-wrap: anywhere;
        }

        .active-school-banner {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 12px;
          padding: 7px 11px;
          border-radius: 999px;
          border: 1px solid rgba(167, 139, 250, 0.6);
          background: rgba(243, 232, 255, 0.7);
          color: #5b21b6;
          font-size: 11px;
          font-weight: 650;
          line-height: 1.4;
        }

        .active-school-banner :global(svg) {
          flex: 0 0 auto;
          color: #7c3aed;
        }

        .active-school-banner strong {
          font-weight: 850;
          overflow-wrap: anywhere;
        }

        .welcome-stats {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          flex: 0 0 auto;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 150px;
          padding: 13px 14px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 15px;
          background: linear-gradient(
            135deg,
            rgba(250, 247, 255, 0.92),
            rgba(243, 232, 255, 0.55)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            0 4px 12px rgba(124, 58, 237, 0.06);
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 36px;
          height: 36px;
          flex: 0 0 36px;
          border-radius: 11px;
          color: #7c3aed;
          background: rgba(124, 58, 237, 0.11);
        }

        .stat-icon-alt {
          color: #9333ea;
          background: rgba(168, 85, 247, 0.12);
        }

        .stat-copy {
          display: flex;
          flex-direction: column;
          gap: 1px;
          min-width: 0;
        }

        .stat-copy strong {
          color: #2a1e40;
          font-size: 18px;
          line-height: 1.1;
          font-weight: 850;
        }

        .stat-copy span {
          color: #7b738c;
          font-size: 9.5px;
          font-weight: 650;
          line-height: 1.35;
        }

        /* SECTION HEADINGS */
        .modules-section,
        .schools-section {
          display: grid;
          gap: 15px;
        }

        .section-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 14px;
        }

        .section-eyebrow {
          margin: 0 0 4px;
          color: #7c3aed;
          font-size: 9.5px;
          font-weight: 850;
          letter-spacing: 1.4px;
        }

        .section-title {
          margin: 0;
          font-size: clamp(20px, 2.4vw, 25px);
          line-height: 1.2;
          letter-spacing: -0.6px;
          font-weight: 850;
          color: #201632;
        }

        .count-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 11px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 999px;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.8),
            rgba(255, 255, 255, 0.5)
          );
          color: #6e5b91;
          font-size: 10.5px;
          font-weight: 750;
          white-space: nowrap;
          box-shadow:
            0 6px 16px rgba(37, 24, 65, 0.05),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }

        /* MODULES */
        .modules-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .module-card {
          display: flex;
          align-items: center;
          gap: 13px;
          width: 100%;
          padding: 16px;
          border: 1px solid rgba(255, 255, 255, 0.88);
          border-radius: 18px;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.8) 0%,
            rgba(255, 255, 255, 0.48) 100%
          );
          color: #30384a;
          font-family: inherit;
          text-align: left;
          cursor: pointer;
          box-shadow:
            0 10px 28px rgba(35, 24, 70, 0.055),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(22px) saturate(170%);
          -webkit-backdrop-filter: blur(22px) saturate(170%);
          transition:
            transform 0.18s cubic-bezier(0.4, 0, 0.2, 1),
            border-color 0.18s ease,
            box-shadow 0.18s ease,
            background 0.18s ease;
        }

        .module-card:hover {
          transform: translateY(-2.5px);
          border-color: rgba(196, 181, 253, 0.9);
          background: #fff;
          box-shadow:
            0 18px 42px rgba(124, 58, 237, 0.11),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .module-card:active {
          transform: translateY(0);
        }

        .module-card:focus-visible {
          outline: 3px solid rgba(147, 51, 234, 0.22);
          outline-offset: 2px;
        }

        .module-icon {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          flex: 0 0 42px;
          border-radius: 13px;
          color: #7c3aed;
          background: linear-gradient(
            145deg,
            rgba(243, 232, 255, 0.98),
            rgba(233, 213, 255, 0.65)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.9),
            0 4px 10px rgba(124, 58, 237, 0.08);
        }

        .module-copy {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
          flex: 1;
        }

        .module-copy strong {
          color: #261d38;
          font-size: 12.5px;
          font-weight: 800;
          line-height: 1.3;
          overflow-wrap: anywhere;
        }

        .module-copy small {
          color: #7f788f;
          font-size: 10px;
          line-height: 1.45;
          overflow-wrap: anywhere;
        }

        .module-arrow {
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          flex: 0 0 30px;
          border-radius: 9px;
          color: #8b73c4;
          background: rgba(243, 232, 255, 0.7);
          transition:
            transform 0.18s ease,
            color 0.18s ease,
            background 0.18s ease;
        }

        .module-card:hover .module-arrow {
          transform: translate(2px, -2px);
          color: #6d28d9;
          background: rgba(233, 213, 255, 0.95);
        }

        /* SCHOOLS */
        .schools-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 14px;
        }

        .school-card {
          display: flex;
          flex-direction: column;
          padding: 22px;
          overflow: hidden;
          transition:
            transform 0.2s cubic-bezier(0.4, 0, 0.2, 1),
            box-shadow 0.2s ease,
            border-color 0.2s ease;
        }

        .school-card:hover {
          transform: translateY(-3px);
          border-color: rgba(196, 181, 253, 0.85);
          box-shadow:
            0 28px 70px rgba(35, 24, 70, 0.11),
            0 4px 14px rgba(124, 58, 237, 0.06),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .school-card-active {
          border-color: rgba(167, 139, 250, 0.95);
          box-shadow:
            0 22px 60px rgba(124, 58, 237, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .school-accent-line {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(
            90deg,
            var(--school-accent, #7c3aed),
            transparent 85%
          );
          opacity: 0.85;
        }

        .school-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .school-icon {
          display: grid;
          place-items: center;
          width: 46px;
          height: 46px;
          flex: 0 0 46px;
          border: 1px solid;
          border-radius: 14px;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.75),
            0 6px 16px rgba(35, 24, 70, 0.06);
        }

        .school-card-tag {
          padding: 5px 9px;
          border: 1px solid rgba(196, 181, 253, 0.5);
          border-radius: 999px;
          background: rgba(250, 245, 255, 0.85);
          color: #7c3aed;
          font-size: 8.5px;
          font-weight: 850;
          letter-spacing: 0.9px;
        }

        .school-name {
          margin: 16px 0 8px;
          color: #201632;
          font-size: 17px;
          line-height: 1.38;
          font-weight: 820;
          letter-spacing: -0.25px;
          overflow-wrap: anywhere;
        }

        .school-code {
          margin: 0 0 18px;
          color: #7b738c;
          font-size: 11.5px;
          line-height: 1.5;
        }

        .school-code strong {
          color: #4c3d68;
          font-weight: 800;
          letter-spacing: 0.3px;
        }

        .open-school-button {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          width: 100%;
          min-height: 44px;
          margin-top: auto;
          padding: 10px 15px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 12px;
          color: #fff;
          font-family: inherit;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.1px;
          cursor: pointer;
          transition:
            transform 0.16s ease,
            filter 0.16s ease,
            box-shadow 0.16s ease;
        }

        .open-school-button:hover {
          transform: translateY(-1.5px);
          filter: brightness(1.06);
        }

        .open-school-button:active {
          transform: translateY(0);
        }

        .open-school-button:focus-visible {
          outline: 3px solid rgba(147, 51, 234, 0.25);
          outline-offset: 2px;
        }

        /* EMPTY */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 44px 22px;
          text-align: center;
        }

        .empty-icon {
          display: grid;
          place-items: center;
          width: 56px;
          height: 56px;
          border-radius: 18px;
          color: #7c3aed;
          background: linear-gradient(145deg, #f3e8ff, #e9d5ff);
          box-shadow:
            0 10px 24px rgba(124, 58, 237, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
        }

        .empty-state h3 {
          margin: 15px 0 0;
          color: #201632;
          font-size: 16px;
          font-weight: 800;
        }

        .empty-state p {
          max-width: 400px;
          margin: 8px 0 0;
          color: #7b738c;
          font-size: 12px;
          line-height: 1.65;
        }

        /* RESPONSIVE */
        @media (max-width: 980px) {
          .modules-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .welcome-panel {
            flex-direction: column;
            align-items: stretch;
          }

          .welcome-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .stat-card {
            min-width: 0;
          }
        }

        @media (max-width: 900px) {
          .dashboard-page {
            margin: -18px;
            min-height: calc(100vh - 60px);
            padding: 24px 18px 60px;
          }
        }

        @media (max-width: 640px) {
          .dashboard-page {
            padding: 18px 13px 50px;
          }

          .dashboard-container {
            gap: 18px;
          }

          .topbar {
            padding: 12px 14px;
            border-radius: 18px;
          }

          .brand-icon {
            width: 38px;
            height: 38px;
            flex-basis: 38px;
            border-radius: 11px;
          }

          .brand-copy strong {
            font-size: 13.5px;
          }

          .brand-copy span {
            font-size: 9.5px;
          }

          .logout-button {
            min-width: 42px;
            padding: 9px 11px;
            font-size: 0;
            gap: 0;
          }

          .logout-button :global(svg) {
            width: 17px;
            height: 17px;
          }

          .welcome-panel {
            padding: 20px 16px;
            border-radius: 20px;
            gap: 18px;
          }

          .welcome-eyebrow {
            font-size: 9px;
          }

          .welcome-name {
            font-size: 28px;
          }

          .welcome-stats {
            gap: 8px;
          }

          .stat-card {
            padding: 11px;
            gap: 9px;
            border-radius: 13px;
          }

          .stat-icon {
            width: 32px;
            height: 32px;
            flex-basis: 32px;
            border-radius: 10px;
          }

          .stat-copy strong {
            font-size: 16px;
          }

          .stat-copy span {
            font-size: 8.5px;
          }

          .section-heading {
            align-items: flex-start;
          }

          .section-title {
            font-size: 21px;
          }

          .count-pill {
            padding: 7px 9px;
            font-size: 9.5px;
          }

          .modules-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 9px;
          }

          .module-card {
            padding: 13px 14px;
            border-radius: 16px;
            gap: 11px;
          }

          .module-icon {
            width: 38px;
            height: 38px;
            flex-basis: 38px;
            border-radius: 11px;
          }

          .module-copy strong {
            font-size: 12.5px;
          }

          .module-copy small {
            font-size: 10px;
          }

          .schools-grid {
            grid-template-columns: minmax(0, 1fr);
          }

          .school-card {
            padding: 18px 16px;
            border-radius: 20px;
          }

          .school-name {
            font-size: 16px;
          }

          .open-school-button {
            min-height: 46px;
          }
        }

        @media (max-width: 480px) {
          .dashboard-page {
            margin: -14px;
            padding: 16px 12px 45px;
          }
        }

        @media (max-width: 380px) {
          .dashboard-page {
            padding-right: 10px;
            padding-left: 10px;
          }

          .welcome-stats {
            grid-template-columns: minmax(0, 1fr);
          }

          .school-card-tag {
            display: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .module-card,
          .module-arrow,
          .school-card,
          .open-school-button,
          .logout-button {
            transition: none;
          }

          .spin {
            animation-duration: 2s;
          }
        }
      `}</style>
    </main>
  );
}
