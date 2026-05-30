import React from "react";
import { Sparkles, Users, Award, PlayCircle, ArrowLeft, ArrowRight } from "lucide-react";
import { translations } from "../utils";

interface HeroProps {
  lang: "ar" | "en";
  onBrowseCourses: () => void;
  onShowDemoAlert: () => void;
  academyNameAr?: string;
  academyNameEn?: string;
}

export default function Hero({
  lang,
  onBrowseCourses,
  onShowDemoAlert,
  academyNameAr = "أكاديمية مدار",
  academyNameEn = "Madaar Academy"
}: HeroProps) {
  const t = translations[lang];
  const isRtl = lang === "ar";

  return (
    <div className="relative overflow-hidden bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white py-16 sm:py-24 transition-colors duration-300">
      {/* Decorative background grid and ambient glows */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30 dark:opacity-20" />
      <div className="absolute -top-40 left-1/2 -z-10 h-96 w-[1000px] -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="absolute top-10 right-10 -z-10 h-72 w-72 rounded-full bg-indigo-500/10 blur-2xl" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Main Hero Header Text content */}
          <div className={`col-span-1 lg:col-span-7 flex flex-col ${isRtl ? "text-right items-start" : "text-left items-start"}`}>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 border border-blue-500/25 mb-6">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              <span>{isRtl ? "منصة التعليم الأكثر نمواً وتأثيراً لعام 2026" : "E-Learning Platform of the Year 2026"}</span>
            </div>
            
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-slate-900 dark:text-white leading-tight">
              {isRtl ? (
                <>
                  ارتقِ بحياتك وسلامك المِهني مع <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">{academyNameAr}</span>
                </>
              ) : (
                <>
                  Accelerate Your Potential with <span className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">{academyNameEn}</span>
                </>
              )}
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-650 dark:text-slate-300 leading-relaxed max-w-2xl">
              {t.heroSubtitle}
            </p>

            {/* Call to Actions buttons */}
            <div className="mt-10 flex flex-wrap gap-4 items-center">
              <button
                onClick={onBrowseCourses}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-500/10 hover:bg-blue-500 hover:scale-102 transition-all cursor-pointer"
              >
                <span>{t.heroCTA}</span>
                {isRtl ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </button>
              
              <button
                onClick={onShowDemoAlert}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-750 bg-slate-100 dark:bg-slate-800/40 px-6 py-3.5 text-sm font-medium text-slate-705 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer"
              >
                <PlayCircle className="h-4 w-4 text-blue-550 dark:text-blue-400" />
                <span>{isRtl ? "شاهد عرض الفيديو التوضيحي" : "Watch Intro Video"}</span>
              </button>
            </div>

            {/* Quick trust metrics */}
            <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800/60 w-full grid grid-cols-3 gap-6">
              <div>
                <dt className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">45K+</dt>
                <dd className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-medium">{t.heroStatsStudents}</dd>
              </div>
              <div>
                <dt className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                  <span>4.9</span>
                  <span className="text-amber-400 text-lg">★</span>
                </dt>
                <dd className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-medium">{t.heroStatsRating}</dd>
              </div>
              <div>
                <dt className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">12,000+</dt>
                <dd className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-medium">{t.heroStatsVideos}</dd>
              </div>
            </div>
          </div>

          {/* Decorative Presentation Column */}
          <div className="col-span-1 lg:col-span-5 relative mt-6 lg:mt-0 flex justify-center">
            <div className="relative w-full max-w-sm sm:max-w-md lg:max-w-none">
              
              {/* Main Card graphic with glowing layout details */}
              <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-gradient-to-b dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-750 p-6 sm:p-8 shadow-2xl transition-all">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 dark:bg-blue-500/20">
                    <Award className="h-5.5 w-5.5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-red-400 animate-ping" />
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 leading-snug">
                  {isRtl ? "دبلوم هندسة التفاعل والذكاء الاصطناعي الشامل" : "Certified Interactive AI Engineering Diploma"}
                </h3>
                
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                  {isRtl ? "منهج عملي لتأهيل الشباب لشغل وظائف هندسة الذكاء والوكلاء البرمجية المستحدثة في الأسواق العالمية." : "Practical syllabus preparing graduates to land global senior engineering roles easily."}
                </p>

                {/* Simulated course user profile group */}
                <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-blue-500 dark:text-blue-400" />
                      <span>{isRtl ? "+350 طالب مسجل اليوم" : "+350 enrolled today"}</span>
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-405 font-bold">{isRtl ? "نشط الآن" : "Active"}</span>
                  </div>
                  
                  <div className="flex -space-x-2.5 overflow-hidden rtl:space-x-reverse">
                    <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-900" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop" alt="avatar" />
                    <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-900" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop" alt="avatar" />
                    <img className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-900" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop" alt="avatar" />
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 ring-2 ring-white dark:ring-slate-900">
                      +12k
                    </div>
                  </div>
                </div>

                {/* Floating ambient element */}
                <div className="absolute -bottom-6 -right-6 h-28 w-28 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 blur-xl" />
              </div>

              {/* Floating badges around the card */}
              <div className="absolute -top-4 -left-4 sm:-left-6 rounded-xl bg-white/90 dark:bg-white/10 backdrop-blur-md border border-slate-200 dark:border-white/10 p-3 shadow-lg flex items-center gap-3 animate-bounce" style={{ animationDuration: "3s" }}>
                <span className="text-2xl">🏆</span>
                <div className="text-xs text-left">
                  <p className="font-bold text-slate-900 dark:text-white">{isRtl ? "المحتوى الأقوى عربياً" : "Top Tier Curriculums"}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-350">{isRtl ? "مصداقية عالية وتحديث مستمر" : "100% Industry Vetted"}</p>
                </div>
              </div>

              <div className="absolute -bottom-4 -left-2 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-xl flex items-center gap-1.5">
                <span>⚡</span>
                <span>{isRtl ? "خصومات تصل لـ 50%!" : "Up to 50% Discounts!"}</span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
