import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  User,
  Mail,
  Menu,
  X,
  Moon,
  Sun,
  Stethoscope,
  Users,
  Info,
  ShieldCheck,
  Compass,
  HelpCircle,
  GraduationCap,
  Languages,
  Route,
} from "lucide-react";
import { assetPath } from "../lib/assetPath";
import { useAuth } from "../contexts/AuthContext";
import { LANGUAGE_LABELS, useApp } from "../contexts/AppContext";
import { FEATURE_VISIBILITY } from "../config/featureVisibility";

const NAV_ITEMS = [
  { href: "/", label: "Countries", icon: Stethoscope, enabled: true },
  {
    href: "/explore",
    label: "Specialties",
    icon: Compass,
    enabled: FEATURE_VISIBILITY.specialties,
  },
  {
    href: "/questions",
    label: "Questions",
    icon: HelpCircle,
    enabled: FEATURE_VISIBILITY.questions,
  },
  {
    href: "/mentors",
    label: "Mentors",
    icon: GraduationCap,
    enabled: FEATURE_VISIBILITY.mentors,
  },
  {
    href: "/roadmap",
    label: "Career Roadmap",
    icon: Route,
    enabled: true,
  },
  { href: "/community", label: "Community", icon: Users, enabled: true },
];

const NAV_LABELS: Record<string, string> = {
  Countries: "الدول",
  Specialties: "التخصصات",
  Questions: "الأسئلة",
  Mentors: "المرشدون",
  "Career Roadmap": "خريطة المسار المهني",
  Community: "المجتمع",
};

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => window.localStorage.getItem("medvade-theme") === "dark",
  );
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { language, setLanguage, isArabic } = useApp();
  const text = (english: string, arabic: string) =>
    isArabic ? arabic : english;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    window.localStorage.setItem("medvade-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const isActive = (path: string) =>
    path === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(path);

  const changeLanguage = (nextLanguage: "en" | "ar") => {
    localStorage.setItem("medvade-language", nextLanguage);
    setLanguage(nextLanguage);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header
        className={`topbar ${scrolled ? "shadow-sm" : ""}`}
        data-testid="topbar"
      >
        <div className="mx-auto flex min-h-[68px] max-w-[1450px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
          <Link
            to="/"
            className="topbar-brand flex items-center gap-3"
            data-testid="link-logo"
          >
            <img
              src={assetPath("/assets/media/medvade-logo-v2.png")}
              alt="medvade"
              className="topbar-brand-logo notranslate h-10 w-auto max-w-[190px] object-contain"
            />
          </Link>

          <nav className="hidden items-center gap-4 xl:flex 2xl:gap-7">
            {NAV_ITEMS.filter(item => item.enabled).map(
              ({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  to={href}
                  className={`topbar-link inline-flex items-center gap-2 ${isActive(href) ? "active" : ""}`}
                  data-testid={`link-nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <span className="nav-icon grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-secondary/70">
                    <Icon size={15} strokeWidth={2} />
                  </span>
                  {isArabic ? NAV_LABELS[label] : label}
                </Link>
              )
            )}
          </nav>

          <div className="topbar-header-actions flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              className="notranslate inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-bold text-muted-foreground hover:border-primary hover:text-primary sm:px-3"
              onClick={() => changeLanguage(language === "en" ? "ar" : "en")}
              aria-label={text("Switch to Arabic", "التبديل إلى الإنجليزية")}
              title={text("Switch to Arabic", "التبديل إلى الإنجليزية")}
              data-testid="button-language-toggle"
            >
              <Languages size={15} />
              <span className="topbar-language-label">
                {language === "en" ? LANGUAGE_LABELS.ar : LANGUAGE_LABELS.en}
              </span>
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => setDarkMode(value => !value)}
              aria-label={
                darkMode
                  ? text("Switch to light mode", "التبديل إلى الوضع الفاتح")
                  : text("Switch to dark mode", "التبديل إلى الوضع الداكن")
              }
              aria-pressed={darkMode}
              title={
                darkMode
                  ? text("Switch to light mode", "التبديل إلى الوضع الفاتح")
                  : text("Switch to dark mode", "التبديل إلى الوضع الداكن")
              }
              data-testid="button-theme-toggle"
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="btn-quiet hidden items-center gap-2 rounded-lg px-4 py-2 text-sm sm:inline-flex"
                >
                  <User size={15} />
                  {text("My profile", "ملفي الشخصي")}
                </Link>
                <button
                  className="btn-quiet hidden items-center gap-2 rounded-lg px-4 py-2 text-sm sm:inline-flex"
                  onClick={() => void signOut()}
                >
                  {text("Sign out", "تسجيل الخروج")}
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="btn-quiet hidden items-center gap-2 rounded-lg px-4 py-2 text-sm sm:inline-flex"
              >
                <User size={15} />
                {text("Sign in", "تسجيل الدخول")}
              </Link>
            )}
            <button
              className="icon-button xl:hidden"
              data-testid="button-mobile-menu"
              onClick={() => setMobileOpen(v => !v)}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-border bg-card xl:hidden">
            <nav className="mx-auto flex max-w-[1450px] flex-col px-4 py-3">
              {NAV_ITEMS.filter(item => item.enabled).map(
                ({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    to={href}
                    className={`topbar-link flex items-center gap-3 rounded-lg px-3 py-3 ${isActive(href) ? "active" : ""}`}
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-secondary/70">
                      <Icon size={16} strokeWidth={2} />
                    </span>
                    {isArabic ? NAV_LABELS[label] : label}
                  </Link>
                )
              )}
              <Link
                to={user ? "/profile" : "/auth"}
                className="topbar-link flex items-center gap-3 rounded-lg px-3 py-3"
              >
                <User size={16} />
                {user
                  ? text("My account", "حسابي")
                  : text(
                      "Sign in / Create account",
                      "تسجيل الدخول / إنشاء حساب"
                    )}
              </Link>
              {user && (
                <button
                  onClick={() => void signOut()}
                  className="topbar-link flex items-center gap-3 rounded-lg px-3 py-3 text-left"
                >
                  {text("Sign out", "تسجيل الخروج")}
                </button>
              )}
              <button
                type="button"
                onClick={() => setDarkMode(value => !value)}
                className="topbar-link flex items-center gap-3 rounded-lg px-3 py-3 text-left"
                aria-pressed={darkMode}
              >
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
                {darkMode
                  ? text("Light mode", "الوضع الفاتح")
                  : text("Dark mode", "الوضع الداكن")}
              </button>
              <button
                type="button"
                onClick={() => changeLanguage(language === "en" ? "ar" : "en")}
                className="notranslate topbar-link flex items-center gap-3 rounded-lg px-3 py-3 text-left"
                aria-label={text("Switch to Arabic", "التبديل إلى الإنجليزية")}
              >
                <Languages size={16} />
                {text("العربية", "English")}
              </button>
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1450px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        {children}
      </main>

      <footer className="footer-navy border-t border-border">
        <div className="mx-auto flex max-w-[1450px] flex-col px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" aria-label="medvade home" className="inline-flex">
                <img
                  src={assetPath("/assets/media/medvade-logo-v2.png")}
                  alt="medvade"
                  className="notranslate h-10 w-auto max-w-[170px] object-contain"
                />
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
                {text(
                  "Clearer country pathways for medical graduates, from first comparison to the next practical step.",
                  "مسارات أوضح للأطباء والخريجين الطبيين، من المقارنة الأولى إلى الخطوة العملية التالية."
                )}
              </p>
              <div className="footer-socials" aria-label={text("Social media links to be added", "روابط التواصل الاجتماعي ستضاف لاحقًا")}>
                <span className="footer-social-item" title="LinkedIn link to be added"><span className="footer-social-mark">in</span>LinkedIn</span>
                <span className="footer-social-item" title="Instagram link to be added"><span className="footer-social-mark">◎</span>Instagram</span>
                <span className="footer-social-item" title="Facebook link to be added"><span className="footer-social-mark">f</span>Facebook</span>
                <span className="footer-social-item" title="X link to be added"><span className="footer-social-mark">X</span>X</span>
              </div>
            </div>

            <div className="footer-column">
              <h2 className="footer-heading"><Compass size={15} /> {text("Explore", "استكشف")}</h2>
              <Link to="/" className="footer-link">{text("Countries", "الدول")}</Link>
              {FEATURE_VISIBILITY.specialties && <Link to="/explore" className="footer-link">{text("Specialties", "التخصصات")}</Link>}
              <Link to="/roadmap" className="footer-link">{text("Career Roadmaps", "مسارات مهنية")}</Link>
              <Link to="/community" className="footer-link">{text("Join the community", "انضم إلى المجتمع")}</Link>
            </div>

            <div className="footer-column">
              <h2 className="footer-heading"><Info size={15} /> {text("Company", "عن المنصة")}</h2>
              <Link to="/about" className="footer-link">{text("About us", "من نحن")}</Link>
              <Link to="/how-it-works" className="footer-link">{text("How it works", "كيف تعمل المنصة")}</Link>
              <Link to="/faq" className="footer-link">{text("FAQ", "الأسئلة الشائعة")}</Link>
            </div>

            <div className="footer-column">
              <h2 className="footer-heading"><Mail size={15} /> {text("Contact", "تواصل معنا")}</h2>
              <a href="mailto:abodysaif2005@gmail.com" className="footer-link break-all">{text("Email us", "راسلنا عبر البريد")}</a>
              <a href="tel:+201203298818" className="footer-link">{text("Call us", "اتصل بنا")}</a>
            </div>

            <div className="footer-column">
              <h2 className="footer-heading"><ShieldCheck size={15} /> {text("Legal", "قانوني")}</h2>
              <Link to="/privacy" className="footer-link">{text("Privacy policy", "سياسة الخصوصية")}</Link>
              <Link to="/privacy#terms" className="footer-link">{text("Terms of service", "شروط الاستخدام")}</Link>
              <Link to="/privacy#disclaimer" className="footer-link">{text("Educational disclaimer", "إخلاء المسؤولية التعليمية")}</Link>
            </div>
          </div>

          <div className="footer-bottom mt-10 border-t border-border pt-5">
            <p className="footer-disclaimer">{text("For educational purposes only. Always verify licensing requirements with official authorities.", "لأغراض تعليمية فقط. تحقق دائمًا من متطلبات الترخيص لدى الجهات الرسمية.")}</p>
            <div className="footer-bottom-row">
              <span>© 2026 MedVade. {text("All rights reserved.", "جميع الحقوق محفوظة.")}</span>
              <nav aria-label={text("Legal links", "روابط قانونية")} className="footer-legal-links">
                <Link to="/privacy">{text("Privacy", "الخصوصية")}</Link>
                <Link to="/privacy#terms">{text("Terms", "الشروط")}</Link>
                <Link to="/privacy#disclaimer">{text("Disclaimer", "إخلاء المسؤولية")}</Link>
              </nav>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
