import React, { useState } from "react";
import { X, Calendar, Star, BookOpen, Globe, PenTool, CheckCircle, Flame, DollarSign, ArrowRight, ArrowLeft, Heart, Shield, Award, Users, BookOpenCheck, Hourglass } from "lucide-react";
import { Course, Review } from "../types";
import { translations } from "../utils";

interface CourseDetailModalProps {
  course: Course;
  lang: "ar" | "en";
  onClose: () => void;
  onAddToCart: (course: Course) => void;
  isAlreadyPurchased: boolean;
  reviews: Review[];
  onSubmitReview: (reviewData: {
    courseId: string;
    userName: string;
    userEmail: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
  favorites: Course[];
  toggleFavorite: (course: Course) => void;
}

export default function CourseDetailModal({
  course,
  lang,
  onClose,
  onAddToCart,
  isAlreadyPurchased,
  reviews,
  onSubmitReview,
  favorites,
  toggleFavorite
}: CourseDetailModalProps) {
  const t = translations[lang];
  const isRtl = lang === "ar";

  const [activeTab, setActiveTab] = useState<"details" | "syllabus" | "reviews">("details");
  const [reviewName, setReviewName] = useState("");
  const [reviewEmail, setReviewEmail] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const matchedReviews = reviews.filter(r => r.courseId === course.id);
  const isFavorite = favorites.some(f => f.id === course.id);

  const handleReviewFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName || !reviewEmail || !reviewComment) {
      alert(isRtl ? "من فضلك املأ جميع الحقول لتقديم التقييم" : "Please complete all fields to submit your review");
      return;
    }

    setSubmitLoading(true);
    try {
      await onSubmitReview({
        courseId: course.id,
        userName: reviewName,
        userEmail: reviewEmail,
        rating: reviewRating,
        comment: reviewComment
      });
      setSubmitSuccess(true);
      setReviewName("");
      setReviewEmail("");
      setReviewComment("");
      setReviewRating(5);
      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-lg flex flex-col justify-start animate-in fade-in duration-300">
      
      {/* Immersive Dedicated Header Bar */}
      <header className="sticky top-0 z-30 w-full bg-slate-950/80 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between text-white">
        <button
          onClick={onClose}
          className="flex items-center gap-2 group text-slate-350 hover:text-white transition-all cursor-pointer touch-press-action"
        >
          {isRtl ? <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" /> : <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />}
          <span className="text-sm font-black tracking-tight">{isRtl ? "العودة لتصفح الكورسات" : "Back to Catalog"}</span>
        </button>

        <div className="flex items-center gap-3">
          {/* Favorite Trigger Action */}
          <button
            onClick={() => toggleFavorite(course)}
            className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors cursor-pointer touch-press-action"
            title={t.navFavorites}
          >
            <Heart className={`h-5 w-5 ${isFavorite ? "fill-rose-500 text-rose-500" : "text-white"}`} />
          </button>
          
          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer touch-press-action"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main Page scrollable body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-12 text-slate-800 dark:text-slate-150">
        
        {/* Left Column: Extensive Course Details (Spans 8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Landing Media Banner */}
          <div className="relative rounded-3xl overflow-hidden shadow-2xl h-64 sm:h-96 w-full group border border-white/15">
            <img
              src={course.image}
              alt={course.titleEn}
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
            
            {/* Sector Tags overlay */}
            <div className="absolute top-4 inset-x-4 flex items-center justify-between">
              <span className="rounded-xl bg-blue-600/90 text-white font-extrabold px-3 py-1.5 text-xs uppercase tracking-wider backdrop-blur-sm border border-white/10">
                {t[course.category] || course.category}
              </span>
            </div>

            {/* Immersive bottom title overlay */}
            <div className={`absolute bottom-6 inset-x-6 text-white ${isRtl ? "text-right" : "text-left"} space-y-3`}>
              <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
                {isRtl ? course.titleAr : course.titleEn}
              </h1>
              
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-200">
                <span className="flex items-center gap-1 font-bold text-amber-400">
                  <Star className="h-4 w-4 fill-amber-400" />
                  <span>{course.rating}</span>
                  <span className="text-slate-350">({course.reviewsCount} {isRtl ? "طالب مقيّم" : "reviews"})</span>
                </span>
                <span className="h-1 w-1 rounded-full bg-slate-500" />
                <span className="flex items-center gap-1 font-bold">
                  <Calendar className="h-4 w-4 text-blue-400" />
                  <span>{isRtl ? course.durationAr : course.durationEn}</span>
                </span>
                <span className="h-1 w-1 rounded-full bg-slate-500" />
                <span className="flex items-center gap-1 font-bold">
                  <Globe className="h-4 w-4 text-blue-400" />
                  <span>{isRtl ? course.languageAr : course.languageEn}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Premium Segmented Navigation Tabs */}
          <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-6 scroll overflow-x-auto pb-1">
            <button
              onClick={() => setActiveTab("details")}
              className={`pb-4 text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap border-b-2 relative ${
                activeTab === "details"
                  ? "border-blue-600 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {isRtl ? "نظرة عامة متكاملة" : "Immersive Overview"}
            </button>
            <button
              onClick={() => setActiveTab("syllabus")}
              className={`pb-4 text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap border-b-2 relative ${
                activeTab === "syllabus"
                  ? "border-blue-600 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {isRtl ? "منهج التدريب المفصل" : "Curriculum Modules"}
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={`pb-4 text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap border-b-2 relative ${
                activeTab === "reviews"
                  ? "border-blue-600 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {isRtl ? `آراء الطلاب ومراجعاتهم (${matchedReviews.length})` : `Appraisal Feeds (${matchedReviews.length})`}
            </button>
          </div>

          {/* Tab Outputs */}
          <div className="bg-white/40 dark:bg-slate-900/40 rounded-3xl p-6 border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md">
            
            {/* Overview Detail */}
            {activeTab === "details" && (
              <div className={`space-y-8 ${isRtl ? "text-right" : "text-left"}`}>
                
                {/* Long detailed description */}
                <div className="space-y-3">
                  <h3 className="text-sm font-black tracking-tight text-slate-900 dark:text-white uppercase">
                    {isRtl ? "عن هذا البرنامج المتكامل" : "About This Premium Program"}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-350">
                    {isRtl ? course.longDescriptionAr : course.longDescriptionEn}
                  </p>
                </div>

                {/* What is included features list */}
                <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="text-sm font-black tracking-tight text-slate-900 dark:text-white uppercase flex items-center gap-1.5">
                    <BookOpenCheck className="h-5 w-5 text-blue-500" />
                    <span>{t.featuresLabel}</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(isRtl ? course.featuresAr : course.featuresEn).map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800/40 hover:scale-102 transition-transform">
                        <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-350">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Highly Trusted Instructor Card */}
                <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    {isRtl ? "المحاضر المعتمد والموجه التدريبي" : "Your Vetted Program Director"}
                  </h3>
                  <div className="flex flex-col sm:flex-row items-center gap-4 p-5 rounded-2xl bg-gradient-to-r from-blue-600/5 to-indigo-600/5 border border-blue-500/10">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-xl shadow-lg ring-4 ring-blue-500/10">
                      {course.instructorEn.charAt(0)}
                    </div>
                    <div className={`flex-1 text-center sm:text-left ${isRtl ? "sm:text-right" : ""}`}>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.courseInstructor}</p>
                      <p className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">{isRtl ? course.instructorAr : course.instructorEn}</p>
                      <p className="text-[11px] text-blue-600 dark:text-blue-400 font-bold mt-1">
                        {isRtl ? "مستشار إداري دولي معتمد وخبير تطوير الأنظمة" : "Certified Management Analyst & Systems Architect"}
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* Syllabus Detail */}
            {activeTab === "syllabus" && (
              <div className={`space-y-6 ${isRtl ? "text-right" : "text-left"}`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase">
                    {t.syllabusLabel}
                  </h3>
                  <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 px-2.5 py-1 rounded-full font-bold">
                    {(isRtl ? course.syllabusAr : course.syllabusEn).length} {isRtl ? "وحدات رئيسية" : "detailed modules"}
                  </span>
                </div>
                
                <div className="space-y-3.5">
                  {(isRtl ? course.syllabusAr : course.syllabusEn).map((lesson, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-4 p-4 rounded-2xl border border-slate-150 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-inner"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-black shadow-inner">
                        {idx + 1}
                      </span>
                      <div className="flex-1">
                        <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 leading-snug">
                          {lesson}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">{isRtl ? "كفاءة تطبيقية + واجب عملي مفصل" : "Applied laboratory case + interactive quiz feedback"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Student Appraisals */}
            {activeTab === "reviews" && (
              <div className={`space-y-8 ${isRtl ? "text-right" : "text-left"}`}>
                
                {/* Submit review */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800/60 p-5 bg-white/40 dark:bg-slate-900/40">
                  <h4 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white mb-1 flex items-center gap-1.5">
                    <PenTool className="h-4.5 w-4.5 text-blue-500" />
                    <span>{t.writeReviewTitle}</span>
                  </h4>
                  
                  {submitSuccess ? (
                    <div className="rounded-xl bg-emerald-500/10 p-4 border border-emerald-500/20 flex items-center gap-2 mt-4 text-emerald-700 dark:text-emerald-400 font-bold text-xs animate-pulse">
                      <CheckCircle className="h-5 w-5" />
                      <span>{isRtl ? "تم توثيق تقييمك للمجلس بنجاح! شكراً لك." : "Review registered successfully! Highly appreciated."}</span>
                    </div>
                  ) : (
                    <form onSubmit={handleReviewFormSubmit} className="mt-4 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">{t.reviewName}</label>
                          <input
                            type="text"
                            required
                            value={reviewName}
                            onChange={(e) => setReviewName(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 px-3.5 py-2.5 text-xs text-slate-850 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">{t.reviewEmail}</label>
                          <input
                            type="email"
                            required
                            value={reviewEmail}
                            onChange={(e) => setReviewEmail(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 px-3.5 py-2.5 text-xs text-slate-850 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      {/* Stars */}
                      <div>
                        <span className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">{t.reviewRating}</span>
                        <div className="flex gap-1.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setReviewRating(s)}
                              className="p-1 focus:outline-none transform hover:scale-115 transition-all cursor-pointer"
                            >
                              <Star className={`h-6 w-6 ${s <= reviewRating ? "fill-amber-400 text-amber-400" : "text-slate-350"}`} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">{t.reviewComment}</label>
                        <textarea
                          rows={3}
                          required
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 px-3.5 py-2.5 text-xs text-slate-850 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitLoading}
                        className="rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-900 font-extrabold px-6 py-3 text-xs tracking-wide transition-colors disabled:opacity-50 cursor-pointer touch-press-action"
                      >
                        {submitLoading ? (isRtl ? "جاري الحفظ والتوثيق..." : "Publishing...") : t.submitReviewBtn}
                      </button>
                    </form>
                  )}
                </div>

                {/* Review Feeds List */}
                <div className="space-y-4">
                  {matchedReviews.length === 0 ? (
                    <p className="text-center py-10 text-xs text-slate-500 dark:text-slate-400">
                      {isRtl ? "لا توجد أي تعليقات مسجلة حالياً لهذا المساق. شاركنا تجربتك كأول الملتحقين!" : "No student appraisals registered yet. Be the first to share your thoughts!"}
                    </p>
                  ) : (
                    matchedReviews.map((r) => (
                      <div key={r.id} className="border border-slate-150 dark:border-slate-800/40 rounded-2xl p-4.5 space-y-3 bg-white/50 dark:bg-slate-900/50 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-slate-200 to-slate-250 dark:from-slate-800 dark:to-slate-850 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-350 shadow-inner">
                              {r.userName.charAt(0)}
                            </div>
                            <div>
                              <p className="text-xs font-black text-slate-855 dark:text-slate-100">{r.userName}</p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500">{r.date}</p>
                            </div>
                          </div>

                          <div className="flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-slate-650 dark:text-slate-300 leading-relaxed pr-11 rtl:pr-0 rtl:pl-11">
                          {r.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>

              </div>
            )}

          </div>

        </div>

        {/* Right Column: Premium Sticky purchase Widget (Spans 4 cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-28 h-fit space-y-6">
          
          <div className="rounded-3xl bg-white/60 dark:bg-slate-900/60 p-6 border border-slate-250/50 dark:border-slate-800/50 backdrop-blur-md shadow-2xl space-y-6">
            
            {/* Price section */}
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-extrabold">{isRtl ? "قيمة الاستثمار الكامل للمساق" : "Syllabus Tuition Price"}</span>
              <span className="text-3xl font-black text-slate-900 dark:text-white flex items-center">
                <DollarSign className="h-6 w-6 text-blue-600 dark:text-blue-400 -mr-1" />
                <span>{course.price}</span>
              </span>
            </div>

            {/* Dynamic visual indicator - Limited Time Seat */}
            <div className="rounded-xl bg-orange-500/10 border border-orange-500/20 p-3.5 flex items-start gap-2 text-orange-700 dark:text-orange-400 text-xs">
              <Hourglass className="h-4 w-4 animate-spin text-orange-500 mt-0.5 flex-shrink-0" style={{ animationDuration: "12s" }} />
              <div>
                <p className="font-extrabold">{isRtl ? "عرض محدود لعام 2026!" : "Summer Admission 2026 Spot!"}</p>
                <p className="text-[10px] opacity-90 mt-0.5">{isRtl ? "المقاعد محدودة للغاية لضمان المتابعة الفردية مع المدرب" : "Extremely limited cohorts active to enable intimate tutoring schedules."}</p>
              </div>
            </div>

            {/* Features check items */}
            <div className="space-y-3.5 text-xs font-semibold text-slate-700 dark:text-slate-300 pb-2 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span>{isRtl ? "وصول أبدي وغير محدود شامل التحديثات" : "Lifetime complete access to curriculum library"}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span>{isRtl ? "أدوات مرافقة ومسودات تتبع ملفات المعرفة" : "Resource templates, checklist, and notebooks"}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span>{isRtl ? "شهادة كفاءه تخرج دولية قابلة للمشاركة" : "Shareable completion credentials & badge file"}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span>{isRtl ? "خيار دعم ورد مباشر من المدرب على مدار الساعة" : "Direct Q&A answers with the head coordinator"}</span>
              </div>
            </div>

            {/* Purchase CTA buttons */}
            <div className="space-y-3 pt-1">
              {isAlreadyPurchased ? (
                <div className="w-full text-center rounded-2xl bg-slate-100 dark:bg-slate-800/80 px-6 py-4.5 text-xs font-extrabold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700/60 shadow-inner">
                  {t.alreadyPurchased}
                </div>
              ) : (
                <button
                  onClick={() => {
                    onAddToCart(course);
                    onClose();
                  }}
                  className="w-full rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-6 py-4 text-xs shadow-lg shadow-blue-500/20 transition-all transform hover:scale-102 cursor-pointer touch-press-action flex items-center justify-center gap-2"
                >
                  <Flame className="h-5 w-5 text-amber-300 animate-pulse" />
                  <span>{t.addToCartBtn}</span>
                </button>
              )}
              
              <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 font-medium">
                {isRtl ? "حماية كاملة 100% مع ضمان استرداد فوري لمدة 14 يوم" : "Backed up by a complete, zero-risk 14-day tuition guarantee"}
              </p>
            </div>

          </div>

          {/* Secure details badges */}
          <div className="rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/50 flex items-center gap-3.5 text-slate-500 dark:text-slate-400">
            <Award className="h-9 w-9 text-blue-600 dark:text-blue-400 flex-shrink-0" />
            <div className="text-left rtl:text-right">
              <p className="text-xs font-black text-slate-800 dark:text-slate-200">{isRtl ? "شهادة معتمدة موثقة" : "Accredited Knowledge Standard"}</p>
              <p className="text-[10px] mt-0.5 leading-normal">{isRtl ? "تحصل على ترخيص ورقم تسجيل دولي فور تخطي متطلبات المنهج" : "Receive a registered, certified transcript on passing curriculum criteria."}</p>
            </div>
          </div>

        </div>

      </main>

    </div>
  );
}
