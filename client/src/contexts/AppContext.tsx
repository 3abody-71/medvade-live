import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import { supabase } from "../lib/supabase";

export interface Profile {
  name: string;
  avatarUrl: string;
  firstName: string;
  lastName: string;
  email: string;
  medicalSchool: string;
  medicalSchoolCountry: string;
  currentCountry: string;
  nationality: string;
  currentStudyYear: string;
  residenceCost: string;
  graduationYear: string;
  graduationStatus: string;
  internshipStatus: string;
  internshipCountry: string;
  targetCountries: string[];
  mainGoal: string;
  targetSpecialty: string;
  languageProficiency: string;
  completedLicensingExams: string;
  professionalQualifications: string;
  careerTimeline: string;
  residencyCycle: string;
  roadmapResults: Record<
    string,
    {
      percentage: number;
      gatesMet: number;
      gatesTotal: number;
      specialty: string;
      cycle: string;
      savedAt: string;
    }
  >;
  residencyEvidence: Record<string, string>;
  residencyEvidenceStatuses: Record<
    string,
    "verified" | "in-progress" | "not-met" | "unknown" | "not-applicable"
  >;
  eligibilityStatuses: Record<
    string,
    | "verified"
    | "completed"
    | "in-progress"
    | "missing"
    | "not-applicable"
    | "needs-verification"
  >;
  roadmapRequirementStatuses: Record<
    string,
    "completed" | "in-progress" | "not-started" | "not-applicable"
  >;
  interests: string[];
  priorities: string[];
  workStyle: string;
}

export const GRADUATION_STATUSES = [
  "Medical student",
  "Intern / foundation year",
  "Final year",
  "Graduate, not yet licensed",
  "Licensed doctor",
];
export const INTERESTS = [
  "Acute care",
  "Longitudinal care",
  "Procedures",
  "Mental health",
  "Child health",
  "Diagnostics",
  "Research",
];
export const PRIORITIES = [
  "Training length",
  "Work-life balance",
  "Earning potential",
  "Visa clarity",
  "Breadth of practice",
  "Location flexibility",
];
export const WORK_STYLES = [
  "Analytical and reflective",
  "Hands-on and decisive",
  "People-centred and varied",
  "Fast-paced and collaborative",
  "Visual and technology-led",
];

export const DEFAULT_PROFILE: Profile = {
  name: "",
  avatarUrl: "",
  firstName: "",
  lastName: "",
  email: "",
  medicalSchool: "",
  medicalSchoolCountry: "",
  currentCountry: "",
  nationality: "",
  currentStudyYear: "",
  residenceCost: "",
  graduationYear: "",
  graduationStatus: "",
  internshipStatus: "",
  internshipCountry: "",
  targetCountries: [],
  mainGoal: "",
  targetSpecialty: "",
  languageProficiency: "",
  completedLicensingExams: "",
  professionalQualifications: "",
  careerTimeline: "",
  residencyCycle: "",
  roadmapResults: {},
  residencyEvidence: {},
  residencyEvidenceStatuses: {},
  eligibilityStatuses: {},
  roadmapRequirementStatuses: {},
  interests: [],
  priorities: [],
  workStyle: "",
};

export type Language = "en" | "ar";

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: "English",
  ar: "العربية",
};

interface AppContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  isArabic: boolean;
  profile: Profile;
  setProfile: React.Dispatch<React.SetStateAction<Profile>>;
  saveProfile: () => void;
  savedSpecialtyIds: string[];
  toggleSpecialty: (id: string) => void;
  savedCountryIds: string[];
  toggleCountry: (id: string) => void;
  compareIds: string[];
  setCompareIds: React.Dispatch<React.SetStateAction<string[]>>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function loadLanguage(): Language {
  const storedLanguage = localStorage.getItem("medvade-language");
  return storedLanguage === "ar" ? "ar" : "en";
}

function localSnapshot(
  profile: Profile,
  savedSpecialtyIds: string[],
  savedCountryIds: string[],
  compareIds: string[]
) {
  return { profile, savedSpecialtyIds, savedCountryIds, compareIds };
}

function normalizeProfile(stored: Partial<Profile>, email = ""): Profile {
  const legacyName = stored.name?.trim() || "";
  const legacyParts = legacyName.split(/\s+/).filter(Boolean);
  const firstName = stored.firstName?.trim() || legacyParts[0] || "";
  const lastName = stored.lastName?.trim() || legacyParts.slice(1).join(" ");
  const roadmapRequirementStatuses =
    stored.roadmapRequirementStatuses &&
    typeof stored.roadmapRequirementStatuses === "object"
      ? stored.roadmapRequirementStatuses
      : {};
  const residencyEvidence =
    stored.residencyEvidence && typeof stored.residencyEvidence === "object"
      ? stored.residencyEvidence
      : {};
  const residencyEvidenceStatuses =
    stored.residencyEvidenceStatuses &&
    typeof stored.residencyEvidenceStatuses === "object"
      ? stored.residencyEvidenceStatuses
      : {};
  const eligibilityStatuses =
    stored.eligibilityStatuses &&
    typeof stored.eligibilityStatuses === "object"
      ? stored.eligibilityStatuses
      : {};
  const roadmapResults =
    stored.roadmapResults && typeof stored.roadmapResults === "object"
      ? stored.roadmapResults
      : {};
  return {
    ...DEFAULT_PROFILE,
    ...stored,
    firstName,
    lastName,
    name: [firstName, lastName].filter(Boolean).join(" "),
    email: stored.email || email,
    residencyEvidence,
    residencyEvidenceStatuses,
    roadmapResults,
    eligibilityStatuses,
    roadmapRequirementStatuses,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [language, setLanguage] = useState<Language>(loadLanguage);
  const [profile, setProfile] = useState<Profile>(() =>
    normalizeProfile(loadJson<Partial<Profile>>("medvade-profile", {}))
  );
  const [savedSpecialtyIds, setSavedSpecialtyIds] = useState<string[]>(() =>
    loadJson("medvade-saved-specialties", [])
  );
  const [savedCountryIds, setSavedCountryIds] = useState<string[]>(() =>
    loadJson("medvade-saved-countries", [])
  );
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    loadJson("medvade-compare", [])
  );
  const [syncReady, setSyncReady] = useState(false);
  const activeUserId = useRef<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persistToCloud = async (
    snapshot: ReturnType<typeof localSnapshot>,
    userId: string
  ) => {
    if (!supabase) return;
    await supabase.from("medweg_user_data").upsert({
      user_id: userId,
      profile: snapshot.profile,
      saved_specialty_ids: snapshot.savedSpecialtyIds,
      saved_country_ids: snapshot.savedCountryIds,
      compare_ids: snapshot.compareIds,
      updated_at: new Date().toISOString(),
    });
  };

  useEffect(() => {
    let cancelled = false;
    setSyncReady(false);

    if (!user || !supabase) {
      activeUserId.current = null;
      return;
    }

    activeUserId.current = user.id;
    (async () => {
      const { data, error } = await supabase
        .from("medweg_user_data")
        .select("profile, saved_specialty_ids, saved_country_ids, compare_ids")
        .eq("user_id", user.id)
        .maybeSingle();
      if (cancelled) return;

      if (!error && data) {
        setProfile(
          normalizeProfile(data.profile as Partial<Profile>, user.email || "")
        );
        setSavedSpecialtyIds(
          Array.isArray(data.saved_specialty_ids)
            ? data.saved_specialty_ids
            : []
        );
        setSavedCountryIds(
          Array.isArray(data.saved_country_ids) ? data.saved_country_ids : []
        );
        setCompareIds(Array.isArray(data.compare_ids) ? data.compare_ids : []);
      } else {
        const nextProfile = normalizeProfile({
          ...profile,
          email: profile.email || user.email || "",
        });
        setProfile(nextProfile);
        await persistToCloud(
          localSnapshot(
            nextProfile,
            savedSpecialtyIds,
            savedCountryIds,
            compareIds
          ),
          user.id
        );
      }
      setSyncReady(true);
    })();

    return () => {
      cancelled = true;
    };
    // Load once per authenticated user. State values are intentionally captured as the anonymous local snapshot for first-time migration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    localStorage.setItem("medvade-profile", JSON.stringify(profile));
  }, [profile]);
  useEffect(() => {
    localStorage.setItem(
      "medvade-saved-specialties",
      JSON.stringify(savedSpecialtyIds)
    );
  }, [savedSpecialtyIds]);
  useEffect(() => {
    localStorage.setItem(
      "medvade-saved-countries",
      JSON.stringify(savedCountryIds)
    );
  }, [savedCountryIds]);
  useEffect(() => {
    localStorage.setItem("medvade-compare", JSON.stringify(compareIds));
  }, [compareIds]);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    localStorage.setItem("medvade-language", language);
  }, [language]);

  useEffect(() => {
    if (!syncReady || !activeUserId.current) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    const snapshot = localSnapshot(
      profile,
      savedSpecialtyIds,
      savedCountryIds,
      compareIds
    );
    saveTimer.current = setTimeout(() => {
      void persistToCloud(snapshot, activeUserId.current!);
    }, 450);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [profile, savedSpecialtyIds, savedCountryIds, compareIds, syncReady]);

  const toggleSpecialty = (id: string) =>
    setSavedSpecialtyIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  const toggleCountry = (id: string) =>
    setSavedCountryIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  const saveProfile = () => {
    localStorage.setItem("medvade-profile", JSON.stringify(profile));
    if (activeUserId.current)
      void persistToCloud(
        localSnapshot(profile, savedSpecialtyIds, savedCountryIds, compareIds),
        activeUserId.current
      );
  };

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      isArabic: language === "ar",
      profile,
      setProfile,
      saveProfile,
      savedSpecialtyIds,
      toggleSpecialty,
      savedCountryIds,
      toggleCountry,
      compareIds,
      setCompareIds,
    }),
    [language, profile, savedSpecialtyIds, savedCountryIds, compareIds]
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
