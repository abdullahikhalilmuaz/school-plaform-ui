import { SCHOOL_STORAGE_KEY } from "@/lib/api";

const SCHOOL_CODE_STORAGE_KEY = "great-achievers:selected-school-code";

export function setActiveSchool(school: { _id: string; code?: string }) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SCHOOL_STORAGE_KEY, school._id);
  if (school.code) {
    window.localStorage.setItem(SCHOOL_CODE_STORAGE_KEY, school.code);
  } else {
    window.localStorage.removeItem(SCHOOL_CODE_STORAGE_KEY);
  }
}

export function getActiveSchoolId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(SCHOOL_STORAGE_KEY);
}

export function getActiveSchoolCode(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(SCHOOL_CODE_STORAGE_KEY);
}

export function clearActiveSchool() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SCHOOL_STORAGE_KEY);
  window.localStorage.removeItem(SCHOOL_CODE_STORAGE_KEY);
}