"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  BriefcaseBusiness,
  BookOpen,
  Wallet,
  FileText,
  ClipboardCheck,
  BarChart3,
  Menu,
  X,
  LogOut,
  School,
  ChevronRight,
  CalendarDays,
  ClipboardList,
} from "lucide-react";
import api, { SCHOOL_STORAGE_KEY } from "@/lib/api";
import "./dashboard-layout.css";

interface CurrentUser {
  _id: string;
  name?: string;
  email?: string;
  role: string;
  schoolIds?: string[];
}

const navigation = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["super_admin", "school_admin", "bursar", "teacher"],
  },
  {
    label: "Students",
    href: "/dashboard/students",
    icon: GraduationCap,
    roles: ["super_admin", "school_admin", "teacher"],
  },
  {
    label: "Staff",
    href: "/dashboard/staff",
    icon: BriefcaseBusiness,
    roles: ["super_admin", "school_admin"],
  },
  {
    label: "Academic Management",
    href: "/dashboard/academic",
    icon: BookOpen,
    roles: ["super_admin", "school_admin", "teacher"],
  },
  {
    label: "Examinations",
    href: "/dashboard/examinations",
    icon: ClipboardList,
    roles: ["super_admin", "school_admin", "teacher"],
  },
  {
    label: "Examination Marking",
    href: "/dashboard/examinations/marking-center",
    icon: ClipboardCheck,
    roles: ["super_admin", "school_admin", "teacher"],
  },
  {
    label: "Finance",
    href: "/dashboard/finance",
    icon: Wallet,
    roles: ["super_admin", "school_admin", "bursar"],
  },
  {
    label: "Invoice Coverage",
    href: "/dashboard/finance/coverage",
    icon: FileText,
    roles: ["super_admin", "school_admin", "bursar"],
  },
  {
    label: "Financial Reports",
    href: "/dashboard/finance/reports",
    icon: BarChart3,
    roles: ["super_admin", "school_admin", "bursar"],
  },
  {
    label: "Attendance",
    href: "/dashboard/attendance",
    icon: ClipboardCheck,
    roles: ["super_admin", "school_admin", "teacher"],
  },
  {
    label: "Parents",
    href: "/dashboard/parents",
    icon: Users,
    roles: ["super_admin", "school_admin"],
  },
  {
    label: "Parent Overview",
    href: "/dashboard/parent",
    icon: LayoutDashboard,
    roles: ["parent"],
  },
  {
    label: "My Children",
    href: "/dashboard/parent/children",
    icon: GraduationCap,
    roles: ["parent"],
  },
  {
    label: "School Fees",
    href: "/dashboard/parent/fees",
    icon: Wallet,
    roles: ["parent"],
  },
  {
    label: "Payment History",
    href: "/dashboard/parent/payments",
    icon: ClipboardCheck,
    roles: ["parent"],
  },
  {
    label: "Attendance",
    href: "/dashboard/parent/attendance",
    icon: CalendarDays,
    roles: ["parent"],
  },
  {
    label: "Examination Results",
    href: "/dashboard/parent/results",
    icon: ClipboardCheck,
    roles: ["parent"],
  },
];

export default function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [schoolName, setSchoolName] = useState("");
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      try {
        const response = await api.get("/auth/me");

        const currentUser =
          response.data?.data?.user ??
          response.data?.user ??
          response.data?.data;

        if (!active) return;

        setUser(currentUser);

        if (currentUser?.role === "parent") {
          const parentSchoolId = currentUser?.schoolIds?.[0];

          if (parentSchoolId && typeof window !== "undefined") {
            window.localStorage.setItem(SCHOOL_STORAGE_KEY, parentSchoolId);
          }

          if (active) setSchoolName("Parent Portal");
        } else {
          const schoolsResponse = await api.get("/schools/my-schools");

          const schools =
            schoolsResponse.data?.data ?? schoolsResponse.data?.schools ?? [];

          if (active && Array.isArray(schools) && schools.length) {
            const storedSchoolId =
              typeof window !== "undefined"
                ? window.localStorage.getItem(SCHOOL_STORAGE_KEY)
                : null;

            const activeSchool = storedSchoolId
              ? schools.find(
                  (s: any) =>
                    s._id === storedSchoolId || s.id === storedSchoolId,
                )
              : null;

            if (activeSchool) {
              setSchoolName(activeSchool.name);
            } else if (schools.length === 1) {
              if (typeof window !== "undefined") {
                window.localStorage.setItem(
                  SCHOOL_STORAGE_KEY,
                  schools[0]._id || schools[0].id,
                );
              }
              setSchoolName(schools[0].name);
            } else {
              setSchoolName("Select a school");
            }
          } else if (active) {
            setSchoolName("No school assigned");
          }
        }
      } catch {
        if (active) router.replace("/login");
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadUser();

    return () => {
      active = false;
    };
  }, [router]);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };

  const visibleNavigation = navigation.filter((item) =>
    user ? item.roles.includes(user.role) : false,
  );

  const activeLink = (href: string) => {
    if (href === "/dashboard") return pathname === href;

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-loader" />
        <span>Loading workspace...</span>
      </div>
    );
  }

  return (
    <div className="dashboard-shell">
      {mobileOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`dashboard-sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <School size={22} />
          </div>

          <div className="sidebar-brand-text">
            <strong>Great Achievers</strong>
            <span>Management System</span>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-school">
          <span className="sidebar-school-label">WORKSPACE</span>
          <strong>{schoolName || "School workspace"}</strong>
        </div>

        <nav className="sidebar-navigation">
          <span className="sidebar-section-label">MAIN MENU</span>

          {visibleNavigation.map((item) => {
            const Icon = item.icon;
            const active = activeLink(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`sidebar-link ${active ? "active" : ""}`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {active && <ChevronRight size={16} />}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
            </div>

            <div className="sidebar-user-info">
              <strong>{user?.name || "Account user"}</strong>
              <span>{user?.role?.replaceAll("_", " ")}</span>
            </div>
          </div>

          <button className="sidebar-logout" onClick={logout}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-mobile-header">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>
          <strong>Great Achievers</strong>
        </header>

        <div className="dashboard-content">{children}</div>
      </main>
    </div>
  );
}
