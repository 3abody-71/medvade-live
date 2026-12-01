import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";

type Mode = "sign-in" | "sign-up" | "reset";
type OAuthProvider = "google" | "apple";
const appBaseUrl = new URL(
  import.meta.env.BASE_URL,
  window.location.origin
).toString();
const authRedirectUrl = new URL("auth", appBaseUrl).toString();

const inputClass =
  "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm font-normal outline-none ring-primary transition focus:ring-2";
const selectClass = `${inputClass} appearance-none`;

export default function Auth() {
  const { user, configured } = useAuth();
  const { setProfile } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const requestedMode = params.get("mode");
  const [mode, setMode] = useState<Mode>(
    requestedMode === "reset"
      ? "reset"
      : requestedMode === "sign-up"
        ? "sign-up"
        : "sign-in"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(
    () => localStorage.getItem("medvade-remember-email") === "true"
  );
  const [recoverySession, setRecoverySession] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [medicalSchool, setMedicalSchool] = useState("");
  const [currentStudyYear, setCurrentStudyYear] = useState("");
  const [countryOfStudy, setCountryOfStudy] = useState("");
  const [nationality, setNationality] = useState("");
  const [expectedGraduationYear, setExpectedGraduationYear] = useState("");
  const [targetCountry, setTargetCountry] = useState("");
  const [mainGoal, setMainGoal] = useState("");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const rememberedEmail =
      localStorage.getItem("medvade-remember-email") === "true"
        ? localStorage.getItem("medvade-auth-email")
        : null;
    if (rememberedEmail) setEmail(rememberedEmail);
  }, []);

  useEffect(() => {
    const callbackError =
      params.get("error_description") ||
      params.get("error") ||
      new URLSearchParams(window.location.hash.slice(1)).get(
        "error_description"
      );
    if (callbackError) setError(callbackError.replace(/\+/g, " "));
  }, [params]);

  useEffect(() => {
    if (requestedMode !== "reset" || !supabase) return;
    let active = true;
    const hasRecoveryHash = window.location.hash.includes("type=recovery");
    void supabase.auth.getSession().then(({ data }) => {
      if (active && data.session && hasRecoveryHash) setRecoverySession(true);
    });
    const { data } = supabase.auth.onAuthStateChange(event => {
      if (active && event === "PASSWORD_RECOVERY") setRecoverySession(true);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [requestedMode]);

  useEffect(() => {
    if (!user) return;
    const raw = localStorage.getItem("medvade-onboarding-draft");
    if (!raw) return;
    try {
      const draft = JSON.parse(raw) as Partial<{
        firstName: string;
        lastName: string;
        email: string;
        medicalSchool: string;
        currentStudyYear: string;
        countryOfStudy: string;
        nationality: string;
        expectedGraduationYear: string;
        targetCountry: string;
        mainGoal: string;
      }>;
      setProfile(previous => ({
        ...previous,
        name: [draft.firstName, draft.lastName].filter(Boolean).join(" "),
        firstName: draft.firstName || previous.firstName,
        lastName: draft.lastName || previous.lastName,
        email: user.email || draft.email || previous.email,
        medicalSchool: draft.medicalSchool || previous.medicalSchool,
        currentStudyYear: draft.currentStudyYear || previous.currentStudyYear,
        currentCountry: draft.countryOfStudy || previous.currentCountry,
        nationality: draft.nationality || previous.nationality,
        graduationYear: draft.expectedGraduationYear || previous.graduationYear,
        targetCountries: draft.targetCountry
          ? [draft.targetCountry]
          : previous.targetCountries,
        mainGoal: draft.mainGoal || previous.mainGoal,
      }));
      localStorage.removeItem("medvade-onboarding-draft");
    } catch {
      localStorage.removeItem("medvade-onboarding-draft");
    }
  }, [user, setProfile]);

  if (user && !(mode === "reset" && recoverySession)) {
    return (
      <section className="mx-auto max-w-xl py-12">
        <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto text-primary" size={42} />
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Signed in
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
            Welcome back to medvade
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">{user.email}</p>
          <button
            className="btn-primary mt-7 rounded-xl px-5 py-3 text-sm"
            onClick={() => navigate("/profile")}
          >
            Open my profile
          </button>
        </div>
      </section>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!supabase) {
      setError(
        "Authentication is not configured yet. Add the Supabase variables to the GitHub Pages workflow."
      );
      return;
    }
    if (mode === "sign-up" && !consent) {
      setError(
        "Please accept the Terms of Use and Privacy Policy to continue."
      );
      return;
    }
    if (mode === "sign-up" && password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "reset") {
        if (recoverySession) {
          const { error: updateError } = await supabase.auth.updateUser({
            password,
          });
          if (updateError) throw updateError;
          setMessage("Your password has been updated securely.");
          navigate("/profile");
        } else {
          const { error: resetError } =
            await supabase.auth.resetPasswordForEmail(email, {
              redirectTo: `${authRedirectUrl}?mode=reset`,
            });
          if (resetError) throw resetError;
          setMessage("Check your email for a secure password reset link.");
        }
      } else if (mode === "sign-up") {
        const fullName = [firstName.trim(), lastName.trim()]
          .filter(Boolean)
          .join(" ");
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: fullName,
              first_name: firstName,
              last_name: lastName,
              medical_school: medicalSchool,
              current_study_year: currentStudyYear,
              country_of_study: countryOfStudy,
              nationality,
              expected_graduation_year: expectedGraduationYear,
              target_country: targetCountry,
              main_goal: mainGoal,
              consent_accepted_at: new Date().toISOString(),
            },
          },
        });
        if (signUpError) throw signUpError;
        setProfile(previous => ({
          ...previous,
          name: fullName,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email,
          medicalSchool,
          currentStudyYear,
          currentCountry: countryOfStudy,
          nationality,
          graduationYear: expectedGraduationYear,
          targetCountries: targetCountry ? [targetCountry] : [],
          mainGoal,
        }));
        setMessage(
          data.session
            ? "Your account is ready. Your pathway profile has been saved."
            : "Check your email to confirm your account, then sign in to continue."
        );
        if (data.session) navigate("/profile");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        if (rememberEmail) localStorage.setItem("medvade-auth-email", email);
        else localStorage.removeItem("medvade-auth-email");
        navigate("/profile");
      }
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const startOAuth = async (provider: OAuthProvider) => {
    if (!supabase) return;
    setError("");
    setMessage("");
    if (mode === "sign-up" && !consent) {
      setError("Please accept the Terms of Use and Privacy Policy first.");
      return;
    }
    if (mode === "sign-up") {
      localStorage.setItem(
        "medvade-onboarding-draft",
        JSON.stringify({
          firstName,
          lastName,
          email,
          medicalSchool,
          currentStudyYear,
          countryOfStudy,
          nationality,
          expectedGraduationYear,
          targetCountry,
          mainGoal,
        })
      );
    }
    setBusy(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: authRedirectUrl },
    });
    if (oauthError) {
      setBusy(false);
      setError(oauthError.message);
    }
  };

  const sendMagicLink = async () => {
    if (!supabase || !email) return;
    setError("");
    setMessage("");
    if (rememberEmail) localStorage.setItem("medvade-auth-email", email);
    else localStorage.removeItem("medvade-auth-email");
    setBusy(true);
    try {
      const { error: linkError } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: authRedirectUrl },
      });
      if (linkError) throw linkError;
      setMessage(
        "Login link sent. Check your email and open the link on this device."
      );
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "We could not send the sign-in link. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const title =
    mode === "sign-up"
      ? "Create your medvade account"
      : mode === "reset"
        ? recoverySession
          ? "Choose a new password"
          : "Reset your password"
        : "Sign in to medvade";
  const subtitle =
    mode === "sign-up"
      ? "Build a private pathway profile so your next steps are easier to plan."
      : mode === "reset"
        ? recoverySession
          ? "Choose a new password to secure your account."
          : "We will send a secure reset link to your email."
        : "Continue planning your medical pathway.";

  return (
    <section className="mx-auto grid max-w-6xl gap-8 py-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:py-12">
      <div className="lg:sticky lg:top-24">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
        >
          <ArrowLeft size={15} /> Back to medvade
        </Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.18em] text-primary">
          MedVade · Global medical careers
        </p>
        <h1 className="mt-3 max-w-xl text-4xl font-extrabold tracking-tight sm:text-5xl">
          Your Medical Career. Your Global Future.
        </h1>
        <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">
          One platform to explore medical opportunities, understand residency
          pathways, and build your future across borders.
        </p>
        <div className="mt-8 grid gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-primary" size={19} />
            Secure account and private profile data
          </div>
          <div className="flex items-center gap-3">
            <KeyRound className="text-primary" size={19} />
            Your plan works across your devices
          </div>
          <div className="flex items-center gap-3">
            <GraduationCap className="text-primary" size={19} />
            Guidance built around your medical journey
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
          Private pathway workspace
        </p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight">{title}</h2>
        <p className="mt-2 mb-6 text-sm leading-6 text-muted-foreground">
          {subtitle}
        </p>
        {mode === "sign-up" && (
          <div className="mb-7 flex items-center gap-3 rounded-2xl bg-secondary/60 p-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              <Check size={17} />
            </span>
            <div>
              <p className="text-sm font-extrabold">
                A few details, a clearer route
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Your answers personalize your pathway workspace.
              </p>
            </div>
          </div>
        )}
        {!configured && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Authentication is waiting for the GitHub Pages environment
            variables.
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}
        {message && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
          >
            {message}
          </div>
        )}

        {(mode === "sign-in" || mode === "sign-up") && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={busy || !configured}
                onClick={() => void startOAuth("google")}
                className="btn-quiet inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.42 38.01 47 31.93 47 24.55Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                  />
                </svg>
                Continue with Google
              </button>
              <button
                type="button"
                disabled={busy || !configured}
                onClick={() => void startOAuth("apple")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-[#111827] px-4 py-3 text-sm font-bold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 18 22"
                  className="h-5 w-4 fill-current"
                >
                  <path d="M14.9 11.7c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.7-1.7-3.3-1.7-1.4-.1-2.7.8-3.4.8-.7 0-1.7-.8-2.9-.8C5.7 6.6 4.2 7.4 3.3 8.8c-1.8 3.1-.5 7.6 1.3 10.1.9 1.2 1.9 2.5 3.2 2.4 1.3-.1 1.8-.8 3.4-.8s2 .8 3.4.8c1.4 0 2.2-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.2-.9-2.2-4.2ZM12.7 5.1c.6-.8 1-1.9.9-3.1-1 .1-2.2.7-2.9 1.5-.6.7-1.1 1.8-1 2.9 1.1.1 2.3-.5 3-1.3Z" />
                </svg>
                Continue with Apple
              </button>
            </div>
            <div className="my-6 flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              or continue with email
              <span className="h-px flex-1 bg-border" />
            </div>
          </>
        )}

        <form onSubmit={submit} className="space-y-7">
          {mode === "sign-up" && (
            <>
              <fieldset className="space-y-4">
                <legend className="flex items-center gap-2 text-base font-extrabold">
                  <UserRound size={18} className="text-primary" /> Basic
                  information
                </legend>
                <p className="text-xs leading-5 text-muted-foreground">
                  Use the name you want to see in your medvade workspace.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-bold">
                    First name
                    <input
                      required
                      className={inputClass}
                      value={firstName}
                      onChange={e => setFirstName(e.target.value)}
                      placeholder="e.g. Sara"
                      autoComplete="given-name"
                    />
                  </label>
                  <label className="block text-sm font-bold">
                    Last name
                    <input
                      required
                      className={inputClass}
                      value={lastName}
                      onChange={e => setLastName(e.target.value)}
                      placeholder="e.g. Ahmed"
                      autoComplete="family-name"
                    />
                  </label>
                </div>
              </fieldset>

              <fieldset className="space-y-4 border-t border-border pt-7">
                <legend className="flex items-center gap-2 text-base font-extrabold">
                  <Mail size={18} className="text-primary" /> Account details
                </legend>
                <label className="block text-sm font-bold">
                  Email address
                  <input
                    required
                    type="email"
                    className={inputClass}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </label>
                <label className="block text-sm font-bold">
                  Create a password
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    At least 6 characters
                  </span>
                  <div className="relative mt-2">
                    <input
                      required
                      minLength={6}
                      type={showPassword ? "text" : "password"}
                      className={`${inputClass} mt-0 pr-12`}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Create a secure password"
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(value => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </label>
                <label className="block text-sm font-bold">
                  Confirm password
                  <input
                    required
                    minLength={6}
                    type={showPassword ? "text" : "password"}
                    className={inputClass}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Enter your password again"
                    autoComplete="new-password"
                  />
                </label>
              </fieldset>

              <fieldset className="space-y-4 border-t border-border pt-7">
                <legend className="flex items-center gap-2 text-base font-extrabold">
                  <GraduationCap size={18} className="text-primary" /> Medical
                  student profile
                </legend>
                <p className="text-xs leading-5 text-muted-foreground">
                  This helps us organize the right pathway context for you.
                </p>
                <label className="block text-sm font-bold">
                  Medical school
                  <input
                    required
                    className={inputClass}
                    value={medicalSchool}
                    onChange={e => setMedicalSchool(e.target.value)}
                    placeholder="University or medical school"
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-bold">
                    Current year
                    <select
                      required
                      className={selectClass}
                      value={currentStudyYear}
                      onChange={e => setCurrentStudyYear(e.target.value)}
                    >
                      <option value="">Select your year</option>
                      <option>Pre-medical / foundation</option>
                      <option>Year 1</option>
                      <option>Year 2</option>
                      <option>Year 3</option>
                      <option>Year 4</option>
                      <option>Year 5</option>
                      <option>Year 6</option>
                      <option>Internship / foundation year</option>
                      <option>Graduated</option>
                    </select>
                  </label>
                  <label className="block text-sm font-bold">
                    Country of study
                    <input
                      required
                      className={inputClass}
                      value={countryOfStudy}
                      onChange={e => setCountryOfStudy(e.target.value)}
                      placeholder="Where you study medicine"
                    />
                  </label>
                  <label className="block text-sm font-bold">
                    Nationality
                    <input
                      required
                      className={inputClass}
                      value={nationality}
                      onChange={e => setNationality(e.target.value)}
                      placeholder="Your nationality"
                      autoComplete="country-name"
                    />
                  </label>
                  <label className="block text-sm font-bold">
                    Expected graduation year
                    <input
                      required
                      inputMode="numeric"
                      pattern="[0-9]{4}"
                      className={inputClass}
                      value={expectedGraduationYear}
                      onChange={e => setExpectedGraduationYear(e.target.value)}
                      placeholder="e.g. 2028"
                    />
                  </label>
                  <label className="block text-sm font-bold sm:col-span-2">
                    Target country
                    <input
                      required
                      className={inputClass}
                      value={targetCountry}
                      onChange={e => setTargetCountry(e.target.value)}
                      placeholder="Where you hope to train or work"
                    />
                  </label>
                  <label className="block text-sm font-bold sm:col-span-2">
                    Main goal
                    <select
                      required
                      className={selectClass}
                      value={mainGoal}
                      onChange={e => setMainGoal(e.target.value)}
                    >
                      <option value="">Choose your main goal</option>
                      <option>Compare countries and choose a pathway</option>
                      <option>Understand licensing and exams</option>
                      <option>Find a residency or training route</option>
                      <option>Plan immigration and relocation steps</option>
                      <option>Build a stronger application profile</option>
                    </select>
                  </label>
                </div>
              </fieldset>

              <label className="flex items-start gap-3 border-t border-border pt-7 text-sm leading-6">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={e => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-primary"
                />
                <span>
                  I agree to the{" "}
                  <Link
                    className="font-bold text-primary hover:underline"
                    to="/privacy#terms"
                  >
                    Terms of Use
                  </Link>{" "}
                  and acknowledge the{" "}
                  <Link
                    className="font-bold text-primary hover:underline"
                    to="/privacy"
                  >
                    Privacy Policy
                  </Link>
                  . I understand that medvade provides educational pathway
                  information, not legal, immigration, employment, financial, or
                  medical advice.
                </span>
              </label>
            </>
          )}

          {mode !== "sign-up" && (
            <>
              {!(mode === "reset" && recoverySession) && (
                <label className="block text-sm font-bold">
                  Email address
                  <input
                    required
                    type="email"
                    className={inputClass}
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </label>
              )}
              {(mode !== "reset" || recoverySession) && (
                <label className="block text-sm font-bold">
                  {mode === "reset" ? "New password" : "Password"}
                  <div className="relative mt-2">
                    <input
                      required
                      minLength={6}
                      type={showPassword ? "text" : "password"}
                      className={`${inputClass} mt-0 pr-12`}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder={
                        mode === "reset"
                          ? "Choose a new password"
                          : "Your password"
                      }
                      autoComplete={
                        mode === "reset" ? "new-password" : "current-password"
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(value => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </label>
              )}
              {mode === "sign-in" && (
                <div className="flex items-center justify-between gap-4 text-xs">
                  <label className="inline-flex items-center gap-2 font-medium text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={rememberEmail}
                      onChange={event => {
                        setRememberEmail(event.target.checked);
                        localStorage.setItem(
                          "medvade-remember-email",
                          String(event.target.checked)
                        );
                        if (!event.target.checked)
                          localStorage.removeItem("medvade-auth-email");
                      }}
                      className="h-4 w-4 rounded accent-primary"
                    />
                    Remember my email on this device
                  </label>
                  <button
                    type="button"
                    className="font-bold text-primary hover:underline"
                    onClick={() => setMode("reset")}
                  >
                    Forgot password?
                  </button>
                </div>
              )}
            </>
          )}

          <button
            disabled={busy || !configured}
            className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
          >
            {busy && <Loader2 size={16} className="animate-spin" />}
            {mode === "sign-up" ? (
              <>
                Create my account <ArrowRight size={16} />
              </>
            ) : mode === "reset" ? (
              recoverySession ? (
                "Update password"
              ) : (
                "Send reset link"
              )
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        <div className="mt-6 flex flex-wrap justify-between gap-3 border-t border-border pt-5 text-sm font-bold">
          {mode === "sign-in" && (
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={() => setMode("sign-up")}
            >
              Don’t have an account? Create one
            </button>
          )}
          {mode === "sign-up" && (
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={() => setMode("sign-in")}
            >
              Already have an account? Sign in
            </button>
          )}
          {mode === "reset" && (
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={() => setMode("sign-in")}
            >
              Back to sign in
            </button>
          )}
        </div>
        {mode === "sign-in" && (
          <button
            type="button"
            disabled={busy || !configured || !email}
            className="btn-quiet mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
            onClick={() => void sendMagicLink()}
          >
            {busy && <Loader2 size={15} className="animate-spin" />}
            Send me a login link
          </button>
        )}
      </div>
    </section>
  );
}
