import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Compass, Route, ShieldCheck } from "lucide-react";
import { useApp } from "../contexts/AppContext";

const copy = {
  about: {
    title: ["About MedVade", "عن MedVade"],
    intro: ["MedVade helps medical graduates make sense of international training pathways.", "تساعد MedVade خريجي الطب على فهم مسارات التدريب الطبي حول العالم."],
    body: ["The platform is designed for medical students and graduates exploring where and how to continue their careers. It brings country comparisons, practical pathway information, and planning tools together in one place. MedVade is an independent educational resource—not a licensing authority and not a substitute for official guidance.", "صُممت المنصة لطلاب الطب وخريجيه الذين يستكشفون فرص متابعة مسيرتهم المهنية. تجمع مقارنات الدول ومعلومات المسارات العملية وأدوات التخطيط في مكان واحد. MedVade مورد تعليمي مستقل، وليست جهة ترخيص أو بديلًا عن الإرشادات الرسمية."],
  },
  how: {
    title: ["How it works", "كيف تعمل المنصة"],
    intro: ["Move from broad comparison to a practical next step.", "انتقل من المقارنة العامة إلى خطوة عملية تالية."],
    body: ["Start by comparing destination countries and reviewing their training and registration pathways. Open a country guide to understand key stages and requirements, then use the Career Roadmap to select a destination, specialty, and application cycle and review the preparation questions. Treat the results as planning guidance, then verify current rules with the relevant official authorities.", "ابدأ بمقارنة الدول والاطلاع على مسارات التدريب والتسجيل فيها. افتح دليل الدولة لفهم المراحل والمتطلبات الرئيسية، ثم استخدم خريطة المسار المهني لاختيار الوجهة والتخصص ودورة التقديم ومراجعة أسئلة الاستعداد. استخدم النتائج للتخطيط، وتحقق من القواعد الحالية لدى الجهات الرسمية المختصة."],
  },
  faq: {
    title: ["Frequently asked questions", "الأسئلة الشائعة"],
    intro: ["A few things to know before you plan.", "إجابات تساعدك قبل البدء بالتخطيط."],
    body: ["Who is MedVade for? Medical students and graduates considering training or medical careers in another country.\n\nDoes MedVade make licensing decisions? No. Only the relevant official authority can confirm eligibility, registration, or licensing requirements.\n\nAre the pathway details guaranteed to be current? Requirements can change and may vary by institution, specialty, and individual circumstances. Always confirm them with official sources.\n\nWhat does the Career Roadmap do? It organizes destination, specialty, and cycle-specific preparation questions to help you identify areas to investigate. Its score is a planning aid, not a guarantee or eligibility decision.", "لمن صُممت MedVade؟ لطلاب الطب وخريجيه الذين يفكرون في التدريب أو العمل الطبي في دولة أخرى.\n\nهل تصدر MedVade قرارات الترخيص؟ لا. الجهة الرسمية المختصة وحدها تؤكد الأهلية ومتطلبات التسجيل أو الترخيص.\n\nهل تفاصيل المسارات مضمونة التحديث؟ قد تتغير المتطلبات وتختلف بحسب المؤسسة والتخصص والظروف الفردية. تحقق دائمًا من المصادر الرسمية.\n\nما وظيفة خريطة المسار المهني؟ تنظم أسئلة الاستعداد بحسب الوجهة والتخصص ودورة التقديم لمساعدتك على تحديد ما تحتاج إلى استكشافه. النتيجة أداة تخطيط وليست ضمانًا أو قرار أهلية."],
  },
};

export default function CompanyInfo() {
  const { pathname } = useLocation();
  const { isArabic } = useApp();
  const key = pathname === "/faq" ? "faq" : pathname === "/how-it-works" ? "how" : "about";
  const page = copy[key];
  const i = isArabic ? 1 : 0;
  const paragraphs = page.body[i].split("\n\n");

  return (
    <article className="mx-auto max-w-4xl">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">
        <ArrowLeft size={16} /> {isArabic ? "العودة إلى MedVade" : "Back to MedVade"}
      </Link>
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
            {key === "about" ? <Compass size={22} /> : key === "how" ? <Route size={22} /> : <ShieldCheck size={22} />}
          </span>
          <div>
            <p className="guide">MedVade</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{page.title[i]}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{page.intro[i]}</p>
          </div>
        </div>
        <div className="mt-8 space-y-5 text-sm leading-7 text-muted-foreground">
          {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
        {key !== "faq" && (
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/" className="btn-primary rounded-lg px-4 py-2 text-sm font-bold">{isArabic ? "استكشف الدول" : "Explore countries"}</Link>
            <Link to="/roadmap" className="btn-quiet rounded-lg px-4 py-2 text-sm font-bold">{isArabic ? "افتح خريطة المسار" : "Open Career Roadmap"}</Link>
          </div>
        )}
      </section>
    </article>
  );
}
