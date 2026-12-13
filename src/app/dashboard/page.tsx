"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  LogOut,
  Loader2,
  GraduationCap,
  BookOpen,
  CircleDollarSign,
  ClipboardCheck,
  Users,
} from "lucide-react";
import api from "@/lib/api";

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

  if (loading) {
    return (
      <main style={{ padding: 40 }}>
        <Loader2 className="dashboard-spinner" />
        Loading dashboard...
      </main>
    );
  }

  if (!user) return null;

  const role = user.role;

  const isSuperAdmin = role === "super_admin";
  const isSchoolAdmin = role === "school_admin";
  const isBursar = role === "bursar";
  const isTeacher = role === "teacher";

  const canManageSchool = isSuperAdmin || isSchoolAdmin;

  const modules = [
    ...(canManageSchool
      ? [
          {
            label: "Academic Management",
            icon: <BookOpen size={16} />,
            path: "/dashboard/academic",
          },
          {
            label: "Student Management",
            icon: <GraduationCap size={16} />,
            path: "/dashboard/students",
          },
          {
            label: "Staff Management",
            icon: <Users size={16} />,
            path: "/dashboard/staff",
          },
        ]
      : []),

    ...(canManageSchool || isBursar
      ? [
          {
            label: "Finance Management",
            icon: <CircleDollarSign size={16} />,
            path: "/dashboard/finance",
          },
        ]
      : []),

    ...(canManageSchool || isTeacher
      ? [
          {
            label: "Attendance Management",
            icon: <ClipboardCheck size={16} />,
            path: "/dashboard/attendance",
          },
        ]
      : []),
  ];

  const roleLabel = role.replaceAll("_", " ").toUpperCase();

  return (
    <main style={{ minHeight: "100vh", background: "#f8fafc" }}>
      <header
        style={{
          padding: "22px 5%",
          background: "#fff",
          borderBottom: "1px solid #e5e7eb",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <strong>Great Achievers</strong>
          <p style={{ color: "#64748b", fontSize: 12 }}>
            School Management Platform
          </p>
        </div>

        <button onClick={logout}>
          <LogOut size={16} /> Sign out
        </button>
      </header>

      <section style={{ padding: "45px 5%" }}>
        <p style={{ color: "#64748b" }}>Welcome back,</p>

        <h1 style={{ fontSize: 30, marginTop: 5 }}>{user.name}</h1>

        <p style={{ color: "#64748b", marginTop: 8 }}>{roleLabel}</p>

        {modules.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: 12,
              marginTop: 30,
              flexWrap: "wrap",
            }}
          >
            {modules.map((module) => (
              <button
                key={module.path}
                onClick={() => router.push(module.path)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "12px 18px",
                  border: "1px solid #e5e7eb",
                  borderRadius: 9,
                  background: "#fff",
                  cursor: "pointer",
                }}
              >
                {module.icon}
                {module.label}
              </button>
            ))}
          </div>
        )}

        <h2 style={{ marginTop: 45, marginBottom: 20 }}>Your Schools</h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 20,
          }}
        >
          {schools.map((school) => (
            <article
              key={school._id}
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 16,
                padding: 25,
                boxShadow: "0 5px 20px rgba(15,23,42,0.04)",
              }}
            >
              <div
                style={{
                  width: 45,
                  height: 45,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 12,
                  background: `${school.primaryColor}18`,
                  color: school.primaryColor,
                }}
              >
                <Building2 />
              </div>

              <h3 style={{ marginTop: 20 }}>{school.name}</h3>

              <p style={{ color: "#64748b", marginTop: 8 }}>
                School code: {school.code}
              </p>

              <button
                onClick={() =>
                  router.push(
                    isTeacher
                      ? "/dashboard/attendance"
                      : `/dashboard/schools/${school.slug}`,
                  )
                }
                style={{
                  marginTop: 22,
                  padding: "11px 17px",
                  border: 0,
                  borderRadius: 8,
                  background: school.primaryColor,
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                {isTeacher ? "Open attendance" : "Open school"}
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
