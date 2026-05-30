import React, { useState, useEffect } from "react";
import { 
  TrendingUp, BarChart2, BookOpen, Percent, Mail, MessageSquare, Plus, Save, Trash2, 
  ToggleLeft, ToggleRight, CheckCircle, Download, Send, Globe, ChevronLeft, ShieldCheck, Award
} from "lucide-react";
import { Course, Coupon, RegisteredUser, Review, Category } from "../types";
import { translations } from "../utils";

interface AdminDashboardProps {
  lang: "ar" | "en";
  courses: Course[];
  coupons: Coupon[];
  users: RegisteredUser[];
  reviews: Review[];
  analytics: any;
  onRefreshData: () => Promise<void>;
  onCreateCourse: (courseData: Omit<Course, "id" | "rating" | "reviewsCount">) => Promise<void>;
  onUpdateCourse: (courseId: string, courseData: Partial<Course>) => Promise<void>;
  onDeleteCourse: (courseId: string) => Promise<void>;
  onCreateCoupon: (couponData: Omit<Coupon, "isActive">) => Promise<void>;
  onUpdateCoupon: (code: string, couponData: Partial<Coupon>) => Promise<void>;
  onDeleteCoupon: (code: string) => Promise<void>;
  onDeleteReview: (reviewId: string) => Promise<void>;
  onSendNewsletter: (subject: string, content: string) => Promise<{ success: boolean; message: string }>;
  onBackToHome: () => void;
  darkMode?: boolean;
  setDarkMode?: (dark: boolean) => void;
  setLang?: (l: "ar" | "en") => void;
}

export default function AdminDashboard({
  lang,
  courses,
  coupons,
  users,
  reviews,
  analytics,
  onRefreshData,
  onCreateCourse,
  onUpdateCourse,
  onDeleteCourse,
  onCreateCoupon,
  onUpdateCoupon,
  onDeleteCoupon,
  onDeleteReview,
  onSendNewsletter,
  onBackToHome,
  darkMode,
  setDarkMode,
  setLang
}: AdminDashboardProps) {
  const t = translations[lang];
  const isRtl = lang === "ar";

  const [activeTab, setActiveTab] = useState<"analytics" | "courses" | "coupons" | "users" | "reviews" | "settings">("analytics");

  // Academy Settings states dynamically fetched
  const [settings, setSettings] = useState({
    academyNameAr: "أكاديمية مدار",
    academyNameEn: "Madaar Academy",
    contactEmail: "contact@madaar.com",
    activePaymentMethods: ["Credit Card", "PayPal", "Apple Pay"],
    allowGuestReviews: true
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsFeedback, setSettingsFeedback] = useState("");

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    setSettingsFeedback("");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setSettingsFeedback(isRtl ? "تم حفظ إعدادات الأكاديمية بنجاح!" : "Academy configurations saved successfully!");
        setTimeout(() => setSettingsFeedback(""), 4000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleResetDatabase = async () => {
    const confirmMsg = isRtl 
      ? "هل أنت متأكد من رغبتك في إعادة تعيين قاعدة البيانات وضبط الإعدادات؟ سيقوم هذا بإرجاع مصفوفة الكورسات المنضبطة التي أسستها وتهيئة النظام بالكامل."
      : "Are you sure you want to reset the simulated database to original configurations? This action will seed original focus & self-discipline courses.";
    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await fetch("/api/admin/reset-db", { method: "POST" });
      if (res.ok) {
        alert(isRtl ? "تمت إعادة تصفير وبذر قاعدة البيانات بنجاح!" : "Simulated database re-seeded and adjusted successfully!");
        onRefreshData();
        fetchSettings();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Outbound campaign states
  const [emailSubject, setEmailSubject] = useState("");
  const [emailContent, setEmailContent] = useState("");
  const [isSendingMail, setIsSendingMail] = useState(false);
  const [mailFeedback, setMailFeedback] = useState("");
  const [pastCampaigns, setPastCampaigns] = useState<any[]>([]);

  // Courses forms state
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState({
    titleAr: "",
    titleEn: "",
    descriptionAr: "",
    descriptionEn: "",
    longDescriptionAr: "",
    longDescriptionEn: "",
    instructorAr: "",
    instructorEn: "",
    price: 99,
    image: "",
    category: Category.TimeManagement,
    featuresArStr: "",
    featuresEnStr: "",
    syllabusArStr: "",
    syllabusEnStr: "",
    durationAr: "",
    durationEn: "",
    languageAr: "العربية",
    languageEn: "Arabic"
  });

  // Coupon forms state
  const [couponForm, setCouponForm] = useState({
    code: "",
    discountPercentage: 20,
    expiryDate: "2026-12-31",
    descriptionAr: "",
    descriptionEn: ""
  });

  // Pull past Campaigns list on bootstrap
  const fetchCampaignLogs = async () => {
    try {
      const response = await fetch("/api/marketing/sent-campaigns");
      if (response.ok) {
        const logs = await response.json();
        setPastCampaigns(logs);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCampaignLogs();
  }, []);

  // Exporter: download sales as json format
  const handleDownloadJsonReport = () => {
    if (!analytics) return;
    const jsonStr = JSON.stringify(analytics, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Madaar_Growth_Ledger_2026.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Exporter: download category performance as CSV
  const handleDownloadCsvReport = () => {
    if (!analytics || !analytics.categoryShare) return;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Category,Arabic Name,Active Enrollments Count\n";
    
    analytics.categoryShare.forEach((item: any) => {
      csvContent += `"${item.name}","${item.arabicName}",${item.count}\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.href = encodedUri;
    link.download = `Madaar_Audience_Distribution_2026.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Submit Course action handler
  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      titleAr: courseForm.titleAr,
      titleEn: courseForm.titleEn,
      descriptionAr: courseForm.descriptionAr,
      descriptionEn: courseForm.descriptionEn,
      longDescriptionAr: courseForm.longDescriptionAr,
      longDescriptionEn: courseForm.longDescriptionEn,
      instructorAr: courseForm.instructorAr,
      instructorEn: courseForm.instructorEn,
      price: Number(courseForm.price),
      image: courseForm.image || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop",
      category: courseForm.category,
      featuresAr: courseForm.featuresArStr.split("\n").filter(s => s.trim()),
      featuresEn: courseForm.featuresEnStr.split("\n").filter(s => s.trim()),
      syllabusAr: courseForm.syllabusArStr.split("\n").filter(s => s.trim()),
      syllabusEn: courseForm.syllabusEnStr.split("\n").filter(s => s.trim()),
      durationAr: courseForm.durationAr || "30 ساعة",
      durationEn: courseForm.durationEn || "30 Hours",
      languageAr: courseForm.languageAr,
      languageEn: courseForm.languageEn
    };

    try {
      if (editingCourseId) {
        await onUpdateCourse(editingCourseId, payload);
        setEditingCourseId(null);
      } else {
        await onCreateCourse(payload);
      }
      onRefreshData();
      // Reset
      setCourseForm({
        titleAr: "",
        titleEn: "",
        descriptionAr: "",
        descriptionEn: "",
        longDescriptionAr: "",
        longDescriptionEn: "",
        instructorAr: "",
        instructorEn: "",
        price: 99,
        image: "",
        category: Category.TimeManagement,
        featuresArStr: "",
        featuresEnStr: "",
        syllabusArStr: "",
        syllabusEnStr: "",
        durationAr: "",
        durationEn: "",
        languageAr: "العربية",
        languageEn: "Arabic"
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditCourseClick = (course: Course) => {
    setEditingCourseId(course.id);
    setCourseForm({
      titleAr: course.titleAr,
      titleEn: course.titleEn,
      descriptionAr: course.descriptionAr,
      descriptionEn: course.descriptionEn,
      longDescriptionAr: course.longDescriptionAr,
      longDescriptionEn: course.longDescriptionEn,
      instructorAr: course.instructorAr,
      instructorEn: course.instructorEn,
      price: course.price,
      image: course.image,
      category: course.category,
      featuresArStr: course.featuresAr.join("\n"),
      featuresEnStr: course.featuresEn.join("\n"),
      syllabusArStr: course.syllabusAr.join("\n"),
      syllabusEnStr: course.syllabusEn.join("\n"),
      durationAr: course.durationAr,
      durationEn: course.durationEn,
      languageAr: course.languageAr,
      languageEn: course.languageEn
    });
  };

  // Submit Coupon action handler
  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponForm.code.trim()) return;

    try {
      await onCreateCoupon({
        code: couponForm.code.toUpperCase().trim(),
        discountPercentage: Number(couponForm.discountPercentage),
        expiryDate: couponForm.expiryDate,
        descriptionAr: couponForm.descriptionAr || `خصم متميز بقيمة ${couponForm.discountPercentage}%`,
        descriptionEn: couponForm.descriptionEn || `Limited coupon providing ${couponForm.discountPercentage}% off`
      });
      onRefreshData();
      setCouponForm({
        code: "",
        discountPercentage: 20,
        expiryDate: "2026-12-31",
        descriptionAr: "",
        descriptionEn: ""
      });
    } catch (e) {
      alert(isRtl ? "رمز الكود مسجل مسبقاً أو غير صالح" : "Code is registered already or invalid.");
    }
  };

  // Submit Outbound Newsletter Marketing
  const handleBlastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSubject || !emailContent) return;

    setIsSendingMail(true);
    setMailFeedback("");
    try {
      // Slow beautiful deliver animations (1.5s) to guarantee realism
      await new Promise(resolve => setTimeout(resolve, 1500));
      const response = await onSendNewsletter(emailSubject, emailContent);
      setMailFeedback(response.message);
      setEmailSubject("");
      setEmailContent("");
      fetchCampaignLogs();
      onRefreshData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSendingMail(false);
    }
  };

  return (
    <div className={`mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-100 ${isRtl ? "text-right" : "text-left"}`}>
      
      {/* Header Backer */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-250 dark:border-slate-800/60 pb-5 mb-8">
        <div className="space-y-1">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-500 cursor-pointer mb-2"
          >
            <ChevronLeft className={`h-4.5 w-4.5 ${isRtl ? "rotate-180" : ""}`} />
            <span>{isRtl ? "الرجوع للموقع وتصفح الكورسات" : "Back to Catalog Store"}</span>
          </button>
          
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span className="text-amber-500">⚜</span>
            <span>{t.adminWelcome}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.adminSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {setLang && (
            <button
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-all shadow-xs"
            >
              {lang === "ar" ? "English 🌐" : "العربية 🌐"}
            </button>
          )}

          {setDarkMode && darkMode !== undefined && (
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-all shadow-xs flex items-center justify-center min-w-[36px] min-h-[36px]"
              aria-label="Toggle Theme"
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
          )}

          <span className="flex items-center gap-1.5 bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 px-3.5 py-1.5 rounded-xl border border-amber-200 dark:border-amber-800/40 text-xs font-bold shadow-xs">
            <ShieldCheck className="h-4 w-4" />
            <span>{isRtl ? "أدمن موثّق بالكامل" : "Authenticated Secret Session"}</span>
          </span>
        </div>
      </div>

      {/* KPI Core Tiles Dashboard Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        
        {/* Metric 1 */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t.adminKpiRevenue}</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">${analytics?.totalRevenue || 0}</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium font-mono">
              {isRtl ? `بدون خصومات $${analytics?.originalPreDiscountTotal || 0}` : `Pre-discount $${analytics?.originalPreDiscountTotal || 0}`}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100/50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t.adminKpiOrders}</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{analytics?.totalTransactions || 0}</p>
            <p className="text-[10px] text-emerald-500 font-bold">{isRtl ? "معدل نمو +35% هذا الشهر" : "+35% Growth this month"}</p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100/50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Award className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t.adminKpiAvgTicket}</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">${analytics?.averageOrderValue ? Math.round(analytics.averageOrderValue) : 0}</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">{isRtl ? "الدعم نشط لجميع عمليات السلة" : "Cart multi purchases active"}</p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100/50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t.adminKpiTotalUsers}</p>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{analytics?.totalUsers || 0}</p>
            <p className="text-[10px] text-blue-500 font-bold">{isRtl ? "مؤهل للاستهداف بالإعلانات" : "Qualified for marketing runs"}</p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100/50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <Mail className="h-6 w-6" />
          </div>
        </div>

      </div>

      {/* Admin Module Panel Switchers tabs */}
      <div className="flex border border-slate-200 dark:border-slate-800/65 bg-slate-100 dark:bg-slate-900/60 p-1 rounded-2xl gap-1.5 overflow-x-auto pb-px mb-8">
        <button
          onClick={() => setActiveTab("analytics")}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-3.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "analytics"
              ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/50 dark:hover:bg-slate-800/30"
          }`}
        >
          <BarChart2 className="h-4.5 w-4.5" />
          <span>{t.adminTabAnalytics}</span>
        </button>

        <button
          onClick={() => setActiveTab("courses")}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-3.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "courses"
              ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/50 dark:hover:bg-slate-800/30"
          }`}
        >
          <BookOpen className="h-4.5 w-4.5" />
          <span>{t.adminTabCourses}</span>
        </button>

        <button
          onClick={() => setActiveTab("coupons")}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-3.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "coupons"
              ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/50 dark:hover:bg-slate-800/30"
          }`}
        >
          <Percent className="h-4.5 w-4.5" />
          <span>{t.adminTabCoupons}</span>
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-3.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "users"
              ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/50 dark:hover:bg-slate-800/30"
          }`}
        >
          <Mail className="h-4.5 w-4.5" />
          <span>{t.navFavorites === "المفضلة" ? "قاعدة الإيميلات" : "Email Database"}</span>
        </button>

        <button
          onClick={() => setActiveTab("reviews")}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-3.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "reviews"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
          }`}
        >
          <MessageSquare className="h-4.5 w-4.5" />
          <span>{t.adminTabReviews}</span>
        </button>

        <button
          onClick={() => setActiveTab("settings")}
          className={`flex-1 min-w-[100px] flex items-center justify-center gap-1.5 py-3.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "settings"
              ? "bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-sm"
              : "text-slate-500 hover:text-slate-900 hover:bg-white/50 dark:hover:bg-slate-800/30"
          }`}
        >
          <Globe className="h-4.5 w-4.5" />
          <span>{isRtl ? "إعدادات الأكاديمية" : "Academy Parameters"}</span>
        </button>
      </div>

      {/* CORE ACTIVE MODULE CONTAINER VIEW */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800/60 p-6 shadow-sm overflow-hidden min-h-[500px]">
        
        {/* 1. Analytics & Exporters Dashboard */}
        {activeTab === "analytics" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Dynamic Pure SVG Income Line Growth charts */}
              <div className="border border-slate-150 rounded-2xl p-5 bg-slate-50/20">
                <h3 className="text-sm font-black text-slate-800 mb-6 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  <span>{t.adminChartRevenuesTitle}</span>
                </h3>
                
                {analytics?.growthHistory && analytics.growthHistory.length > 0 ? (
                  <div className="space-y-4">
                    {/* SVG Graphic Area */}
                    <div className="h-64 w-full bg-white rounded-xl border border-slate-100 p-4 relative overflow-visible">
                      <svg viewBox="0 0 500 240" className="w-full h-full overflow-visible">
                        <defs>
                          <linearGradient id="glow-area" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        
                        {/* Horizontal grid lines */}
                        <line x1="10" y1="40" x2="490" y2="40" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="10" y1="90" x2="490" y2="90" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="10" y1="140" x2="490" y2="140" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="10" y1="190" x2="490" y2="190" stroke="#f1f5f9" strokeWidth="1" />

                        {/* Area Polygon and Polyline representing points */}
                        {(() => {
                          const maxRev = Math.max(...analytics.growthHistory.map((g: any) => g.revenue), 100);
                          const points = analytics.growthHistory.map((g: any, i: number) => {
                            const x = 10 + (i * (480 / (analytics.growthHistory.length - 1 || 1)));
                            const y = 200 - ((g.revenue / maxRev) * 160);
                            return { x, y, rev: g.revenue, date: g.renderedDate };
                          });

                          const pathStr = points.map((p: any) => `${p.x},${p.y}`).join(" ");
                          const areaPathStr = `10,200 ${pathStr} 490,200`;

                          return (
                            <>
                              <polygon points={areaPathStr} fill="url(#glow-area)" />
                              <polyline points={pathStr} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                              
                              {/* Draw points & labels */}
                              {points.map((p: any, i: number) => (
                                <g key={i} className="group cursor-pointer">
                                  <circle cx={p.x} cy={p.y} r="5" fill="#ffffff" stroke="#2563eb" strokeWidth="2.5" />
                                  <text x={p.x} y={p.y - 12} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1e3a8a">
                                    ${p.rev}
                                  </text>
                                  <text x={p.x} y="222" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#64748b">
                                    {p.date}
                                  </text>
                                </g>
                              ))}
                            </>
                          );
                        })()}
                      </svg>
                    </div>
                  </div>
                ) : (
                  <p className="text-center py-10 text-xs text-slate-400">Loading charts...</p>
                )}
              </div>

              {/* Dynamic Pure SVG Category distribution Bar charts */}
              <div className="border border-slate-150 rounded-2xl p-5 bg-slate-50/20">
                <h3 className="text-sm font-black text-slate-800 mb-6 flex items-center gap-2">
                  <BarChart2 className="h-5 w-5 text-indigo-600" />
                  <span>{t.adminChartCategoryTitle}</span>
                </h3>

                {analytics?.categoryShare && analytics.categoryShare.length > 0 ? (
                  <div className="space-y-4">
                    <div className="bg-white rounded-xl border border-slate-100 p-5 space-y-4">
                      {analytics.categoryShare.map((item: any, i: number) => {
                        const total = analytics.categoryShare.reduce((s: number, c: any) => s + c.count, 0);
                        const pct = total > 0 ? (item.count / total) * 100 : 0;
                        return (
                          <div key={i} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-slate-800">{isRtl ? item.arabicName : item.name}</span>
                              <span className="font-semibold text-slate-400">({item.count} enrollments - {Math.round(pct)}%)</span>
                            </div>
                            <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="text-center py-10 text-xs text-slate-400">Generating analytics...</p>
                )}
              </div>

            </div>

            {/* Ranked course performance ledger */}
            <div className="border border-slate-150 rounded-2xl p-5">
              <h3 className="text-sm font-black text-slate-800 mb-4">{t.adminRankedCoursesTitle}</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-slate-600">
                  <thead className="bg-slate-50 text-slate-500 uppercase font-black">
                    <tr>
                      <th className="p-3 text-center">{t.courseTitleCol}</th>
                      <th className="p-3 text-center">{t.courseSalesCol}</th>
                      <th className="p-3 text-center">{t.courseRevenueCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analytics?.coursePerformances?.map((c: any) => (
                      <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-bold text-slate-800">{isRtl ? c.titleAr : c.titleEn}</td>
                        <td className="p-3 text-center font-bold text-blue-600">{c.salesCount} purchases</td>
                        <td className="p-3 text-center font-bold text-slate-950">${c.revenueGenerated}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Reports generation utilities */}
            <div className="border-t border-slate-100 pt-6 flex flex-wrap gap-4 items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900">{t.adminReportsTitle}</h4>
                <p className="text-[10px] text-slate-400 font-medium">Download complete transaction and analytical spreadsheets</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleDownloadJsonReport}
                  className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold px-4 py-2.5 text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{t.downloadJsonReport}</span>
                </button>
                <button
                  onClick={handleDownloadCsvReport}
                  className="rounded-xl bg-slate-900 text-white font-bold px-4 py-2.5 text-xs flex items-center gap-1.5 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>{t.downloadCsvReport}</span>
                </button>
              </div>
            </div>

          </div>
        )}

        {/* 2. Course Catalog Manager Sheet */}
        {activeTab === "courses" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            
            {/* Split layout: Catalog on left, Form on right */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              
              {/* Add / Edit Form panel */}
              <div className="xl:col-span-4 border border-slate-200 rounded-2xl p-5 bg-slate-50/40 relative">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
                  {editingCourseId ? t.editCourseTitle : t.addNewCourseBtn}
                </h3>

                <form onSubmit={handleCourseSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.courseTitleArLabel}</label>
                    <input
                      type="text"
                      required
                      value={courseForm.titleAr}
                      onChange={(e) => setCourseForm({ ...courseForm, titleAr: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.courseTitleEnLabel}</label>
                    <input
                      type="text"
                      required
                      value={courseForm.titleEn}
                      onChange={(e) => setCourseForm({ ...courseForm, titleEn: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.coursePriceLabel}</label>
                      <input
                        type="number"
                        required
                        value={courseForm.price}
                        onChange={(e) => setCourseForm({ ...courseForm, price: Number(e.target.value) })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Category</label>
                      <select
                        value={courseForm.category}
                        onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value as Category })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                      >
                        {Object.values(Category).map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.courseImgLabel}</label>
                    <input
                      type="text"
                      placeholder="https://unsplash..."
                      value={courseForm.image}
                      onChange={(e) => setCourseForm({ ...courseForm, image: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.courseDurationArLabel}</label>
                      <input
                        type="text"
                        placeholder="35 ساعة"
                        value={courseForm.durationAr}
                        onChange={(e) => setCourseForm({ ...courseForm, durationAr: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.courseDurationEnLabel}</label>
                      <input
                        type="text"
                        placeholder="35 Hours"
                        value={courseForm.durationEn}
                        onChange={(e) => setCourseForm({ ...courseForm, durationEn: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.courseInstructorArLabel}</label>
                      <input
                        type="text"
                        value={courseForm.instructorAr}
                        onChange={(e) => setCourseForm({ ...courseForm, instructorAr: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.courseInstructorEnLabel}</label>
                      <input
                        type="text"
                        value={courseForm.instructorEn}
                        onChange={(e) => setCourseForm({ ...courseForm, instructorEn: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.courseDescArLabel}</label>
                    <textarea
                      rows={2}
                      value={courseForm.descriptionAr}
                      onChange={(e) => setCourseForm({ ...courseForm, descriptionAr: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.courseDescEnLabel}</label>
                    <textarea
                      rows={2}
                      value={courseForm.descriptionEn}
                      onChange={(e) => setCourseForm({ ...courseForm, descriptionEn: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.courseLongDescArLabel}</label>
                    <textarea
                      rows={3}
                      value={courseForm.longDescriptionAr}
                      onChange={(e) => setCourseForm({ ...courseForm, longDescriptionAr: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.courseLongDescEnLabel}</label>
                    <textarea
                      rows={3}
                      value={courseForm.longDescriptionEn}
                      onChange={(e) => setCourseForm({ ...courseForm, longDescriptionEn: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">
                      {isRtl ? "الميزات بالعربية (سلسلة أسطر منفردة)" : "Features in English (one per line)"}
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Excellent projects&#10;Certificate"
                      value={courseForm.featuresEnStr}
                      onChange={(e) => setCourseForm({ ...courseForm, featuresEnStr: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">
                      {isRtl ? "الميزات بالإنجليزية (سلسلة أسطر منفردة)" : "Features in Arabic (one per line)"}
                    </label>
                    <textarea
                      rows={3}
                      placeholder="شهادة معتمدة&#10;شرح مبسط"
                      value={courseForm.featuresArStr}
                      onChange={(e) => setCourseForm({ ...courseForm, featuresArStr: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">
                      {isRtl ? "منهج الكورس بالإنجليزية (سطر لكل وحدة)" : "Syllabus in English (one per line)"}
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Unit 1: Introduction&#10;Unit 2: Architecture"
                      value={courseForm.syllabusEnStr}
                      onChange={(e) => setCourseForm({ ...courseForm, syllabusEnStr: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">
                      {isRtl ? "منهج الكورس بالعربية (سطر لكل وحدة)" : "Syllabus in Arabic (one per line)"}
                    </label>
                    <textarea
                      rows={3}
                      placeholder="الوحدة الأولى: البداية&#10;الوحدة الثانية: البرمجة"
                      value={courseForm.syllabusArStr}
                      onChange={(e) => setCourseForm({ ...courseForm, syllabusArStr: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Save className="h-4 w-4" />
                      <span>{t.saveCourseBtn}</span>
                    </button>
                    {editingCourseId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCourseId(null);
                          setCourseForm({
                            titleAr: "", titleEn: "", descriptionAr: "", descriptionEn: "",
                            longDescriptionAr: "", longDescriptionEn: "", instructorAr: "", instructorEn: "",
                            price: 99, image: "", category: Category.TimeManagement, featuresArStr: "",
                            featuresEnStr: "", syllabusArStr: "", syllabusEnStr: "", durationAr: "", durationEn: "",
                            languageAr: "العربية", languageEn: "Arabic"
                          });
                        }}
                        className="rounded-xl border border-slate-200 text-slate-500 px-4 py-2.5 hover:bg-slate-150 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Course Catalog list table */}
              <div className="xl:col-span-8 border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-slate-600">
                    <thead className="bg-slate-50 font-black text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th className="p-3 text-center">{t.courseTitleCol}</th>
                        <th className="p-3 text-center">{t.courseCategoryCol}</th>
                        <th className="p-3 text-center">{t.coursePriceCol}</th>
                        <th className="p-3 text-center">{t.actionsCol}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {courses.map(course => (
                        <tr key={course.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <img src={course.image} className="h-8 w-8 rounded object-cover" />
                              <div className="min-w-0">
                                <p className="font-bold text-slate-800 truncate">{isRtl ? course.titleAr : course.titleEn}</p>
                                <p className="text-[10px] text-slate-400">ID: {course.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 text-center font-semibold text-slate-500">{course.category}</td>
                          <td className="p-3 text-center font-bold text-slate-900">${course.price}</td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => handleEditCourseClick(course)}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold transition-all cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                onClick={async () => {
                                  if (confirm(t.deleteConfirm)) {
                                    await onDeleteCourse(course.id);
                                    onRefreshData();
                                  }
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-650 transition-all cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* 3. Promo Coupons Manager */}
        {activeTab === "coupons" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              
              {/* Add Promo Coupon code controller */}
              <div className="xl:col-span-4 border border-slate-200 bg-slate-50/40 rounded-2xl p-5">
                <h3 className="text-xs font-black text-slate-800 mb-4">{t.addNewCouponBtn}</h3>
                
                <form onSubmit={handleCouponSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.couponCodeInput}</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. HALA30"
                      value={couponForm.code}
                      onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs uppercase focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.couponDiscountInput}</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={100}
                      value={couponForm.discountPercentage}
                      onChange={(e) => setCouponForm({ ...couponForm, discountPercentage: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.couponExpiryInput}</label>
                    <input
                      type="date"
                      required
                      value={couponForm.expiryDate}
                      onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">وصف الكوبون بالعربية</label>
                    <input
                      type="text"
                      placeholder="خصم 30% لطلاب الويب"
                      value={couponForm.descriptionAr}
                      onChange={(e) => setCouponForm({ ...couponForm, descriptionAr: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Coupon description in English</label>
                    <input
                      type="text"
                      placeholder="Receive 30% off modern web development"
                      value={couponForm.descriptionEn}
                      onChange={(e) => setCouponForm({ ...couponForm, descriptionEn: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="h-4.5 w-4.5" />
                    <span>{t.addNewCouponBtn}</span>
                  </button>
                </form>
              </div>

              {/* Coupons table ledger */}
              <div className="xl:col-span-8 border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-black">
                      <tr>
                        <th className="p-3 text-center">{t.couponCodeCol}</th>
                        <th className="p-3 text-center">{t.couponDiscountCol}</th>
                        <th className="p-3 text-center">{t.couponExpiryCol}</th>
                        <th className="p-3 text-center">{t.couponStatusCol}</th>
                        <th className="p-3 text-center">{t.actionsCol}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {coupons.map((c, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 text-center">
                            <span className="font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded">
                              {c.code}
                            </span>
                          </td>
                          <td className="p-3 text-center font-bold text-slate-900">{c.discountPercentage}% off</td>
                          <td className="p-3 text-center font-semibold text-slate-500">{c.expiryDate}</td>
                          <td className="p-3 text-center">
                            <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                              c.isActive ? "bg-emerald-50 text-emerald-600 border border-emerald-150" : "bg-red-50 text-red-600 border border-red-150"
                            }`}>
                              {c.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              {/* Toggle Active status */}
                              <button
                                onClick={async () => {
                                  await onUpdateCoupon(c.code, { isActive: !c.isActive });
                                  onRefreshData();
                                }}
                                className="p-1 text-slate-500 hover:text-blue-600 cursor-pointer"
                                title={t.couponBtnToggleActive}
                              >
                                {c.isActive ? <ToggleRight className="h-6 w-6 text-blue-600" /> : <ToggleLeft className="h-6 w-6 text-slate-400" />}
                              </button>

                              <button
                                onClick={async () => {
                                  if (confirm(t.deleteConfirm)) {
                                    await onDeleteCoupon(c.code);
                                    onRefreshData();
                                  }
                                }}
                                className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* 4. Audience registered listings & promotional Newsletter Blast console */}
        {activeTab === "users" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              
              {/* Campaign creation Console panel */}
              <div className="xl:col-span-5 border border-slate-200 bg-slate-50/40 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                  <Mail className="h-5 w-5 text-blue-600" />
                  <span>{t.blastCampaignBtn}</span>
                </h3>

                <p className="text-[10px] leading-relaxed text-slate-500">
                  {isRtl 
                    ? `سيقوم هذا النظام المتطور بإرسال بريد إلكتروني ترويجي منسق بالكامل دفعة واحدة إلى كافة الطلاب المسجلين بقاعدتك الإعلانية (${users.length} إيميل نشط حالياً).`
                    : `This feature schedules and broadcasts customized promotional campaigns instantly into the e-mails of all registered clients (${users.length} active students currently in database).`}
                </p>

                {mailFeedback && (
                  <div className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-150 rounded-xl text-xs font-semibold flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    <span>{mailFeedback}</span>
                  </div>
                )}

                <form onSubmit={handleBlastSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.campaignSubjectLabel}</label>
                    <input
                      type="text"
                      required
                      placeholder={t.campaignSubjectPlaceholder}
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">{t.campaignContentLabel}</label>
                    <textarea
                      rows={6}
                      required
                      placeholder={t.campaignContentPlaceholder}
                      value={emailContent}
                      onChange={(e) => setEmailContent(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500 leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingMail || users.length === 0}
                    className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-blue-500/10"
                  >
                    {isSendingMail ? (
                      <>
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        <span>Sending campaign bulletins...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>{t.sendCampaignBtn}</span>
                      </>
                    )}
                  </button>
                </form>

                {/* Arvhive table listing logs of past outbound mails */}
                {pastCampaigns.length > 0 && (
                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                      {t.marketingLogsTitle}
                    </h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {pastCampaigns.map((log, lIdx) => (
                        <div key={lIdx} className="rounded-lg border border-slate-150 p-2.5 bg-white text-[10px]">
                          <p className="font-bold text-slate-800">{log.subject}</p>
                          <div className="flex items-center justify-between text-slate-400 mt-1 font-medium">
                            <span>Sent on: {log.date}</span>
                            <span className="text-blue-500 font-bold">{log.recipientCount} targets reached</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Users tables listings */}
              <div className="xl:col-span-7 border border-slate-200 rounded-2xl overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <h4 className="text-xs font-black text-slate-800">{t.usersDbTitle}</h4>
                  <span className="bg-blue-100/60 text-blue-800 font-bold text-[10px] px-2 py-0.5 rounded-full">
                    {users.length} active leads
                  </span>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-slate-650">
                    <thead className="bg-slate-50 font-black text-slate-500 uppercase tracking-wider">
                      <tr>
                        <th className="p-3 text-center">{t.reviewName}</th>
                        <th className="p-3 text-center">{t.usersEmailCol}</th>
                        <th className="p-3 text-center">{t.usersJoinedCol}</th>
                        <th className="p-3 text-center">{t.usersPurchasedCountCol}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map((u, uIdx) => (
                        <tr key={uIdx} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="h-7 w-7 rounded-sm bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
                                {u.name.charAt(0)}
                              </div>
                              <span className="font-bold text-slate-800">{u.name}</span>
                            </div>
                          </td>
                          <td className="p-3 text-center font-bold text-slate-600">{u.email}</td>
                          <td className="p-3 text-center font-semibold text-slate-400">{u.joinedAt}</td>
                          <td className="p-3 text-center">
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-bold text-slate-700 text-[10px]">
                              {u.purchasedCourseIds?.length || 0} courses
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* 5. Course Appraisals Moderation segment */}
        {activeTab === "reviews" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <h3 className="text-sm font-black text-slate-800">{t.adminTabReviews}</h3>
            
            <div className="grid grid-cols-1 gap-4">
              {reviews.length === 0 ? (
                <p className="text-center py-12 text-xs text-slate-450">No reviews found in the system matrix.</p>
              ) : (
                reviews.map((rev) => {
                  const course = courses.find(c => c.id === rev.courseId);
                  return (
                    <div key={rev.id} className="border border-slate-150 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-slate-50/20">
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-slate-800">{rev.userName}</span>
                          <span className="text-[10px] text-slate-400">{rev.userEmail}</span>
                          <span className="text-slate-200">|</span>
                          <span className="text-xs font-bold text-blue-600 truncate max-w-xs">{course ? (isRtl ? course.titleAr : course.titleEn) : "Unknown Course"}</span>
                        </div>
                        
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <span key={i} className={`text-sm ${i < rev.rating ? "text-amber-400" : "text-slate-200"}`}>★</span>
                          ))}
                        </div>
 
                        <p className="text-xs text-slate-600 italic">"{rev.comment}"</p>
                      </div>
 
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            await onDeleteReview(rev.id);
                            onRefreshData();
                            alert(t.feedbackCommentDeleted);
                          }}
                          className="rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-bold px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* 6. Academy Configuration & Database Resets Panel */}
        {activeTab === "settings" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-sm font-black text-slate-900">{isRtl ? "المعاملات والإعدادات العامة للأكاديمية" : "Academy Parameters & Controls"}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">{isRtl ? "إدارة هوية الأكاديمية وبوابات الدفع وقاعدة بيانات المحاكاة" : "Manage campus identity, gateway modules, and simulation environments"}</p>
              </div>
            </div>

            {settingsFeedback && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-600 animate-pulse">
                ✓ {settingsFeedback}
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Academy Name Arabic */}
                <div className="space-y-1.5 text-right">
                  <label className="block text-[11px] font-black text-slate-450 capitalize">{isRtl ? "اسم الأكاديمية (بالعربية)" : "Academy Name (Arabic)"}</label>
                  <input
                    type="text"
                    required
                    value={settings.academyNameAr}
                    onChange={(e) => setSettings({ ...settings, academyNameAr: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Academy Name English */}
                <div className="space-y-1.5 text-left">
                  <label className="block text-[11px] font-black text-slate-450 capitalize">{isRtl ? "اسم الأكاديمية (بالإنجليزية)" : "Academy Name (English)"}</label>
                  <input
                    type="text"
                    required
                    value={settings.academyNameEn}
                    onChange={(e) => setSettings({ ...settings, academyNameEn: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Contact Email */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-black text-slate-455 capitalize">{isRtl ? "البريد الإلكتروني للتواصل والدعم" : "Contact & Support Email"}</label>
                  <input
                    type="email"
                    required
                    value={settings.contactEmail}
                    onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Review Mode Check */}
                <div className="space-y-1.5 flex flex-col justify-end">
                  <label className="block text-[11px] font-black text-slate-455 capitalize">{isRtl ? "خيارات التقييمات العامة" : "Public Reviews Policy"}</label>
                  <label className="flex items-center gap-2.5 rounded-xl border border-slate-150 p-3 h-[42px] cursor-pointer hover:bg-slate-50 transition-colors bg-white">
                    <input
                      type="checkbox"
                      checked={settings.allowGuestReviews}
                      onChange={(e) => setSettings({ ...settings, allowGuestReviews: e.target.checked })}
                      className="rounded border-slate-300 h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs font-bold text-slate-700">{isRtl ? "السماح للزوار بوضع تقييمات مكتوبة" : "Allow guests and students to write course appraisals"}</span>
                  </label>
                </div>
              </div>

              {/* Payment Gateways Selection */}
              <div className="space-y-2 border-t border-slate-100 pt-5">
                <label className="block text-[11px] font-black text-slate-455 capitalize">{isRtl ? "بوابات وطرق الدفع النشطة في المتجر" : "Active Client Payment Gateway Modules"}</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {["Credit Card", "PayPal", "Apple Pay"].map((gateway) => {
                    const isActive = settings.activePaymentMethods.includes(gateway);
                    return (
                      <button
                        key={gateway}
                        type="button"
                        onClick={() => {
                          const updated = isActive
                            ? settings.activePaymentMethods.filter(g => g !== gateway)
                            : [...settings.activePaymentMethods, gateway];
                          setSettings({ ...settings, activePaymentMethods: updated });
                        }}
                        className={`flex items-center justify-between p-3.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          isActive
                            ? "border-blue-500 bg-blue-50/20 text-blue-600"
                            : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                        }`}
                      >
                        <span>{gateway}</span>
                        <div className={`h-2.5 w-2.5 rounded-full ${isActive ? "bg-blue-600 shadow shadow-blue-500" : "bg-slate-300"}`} />
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-slate-400 mt-1">{isRtl ? "يمكنك تعطيل/تمكين أي وسيلة، وسيتم تحديث خيارات العميل في سلة الشراء تلقائياً في نفس اللحظة." : "Toggling any framework here updates student-facing payment selection panels instantaneously."}</p>
              </div>

              {/* Save settings trigger */}
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingSettings}
                  className="rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-6 py-3 text-xs tracking-wider transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5 shadow-lg shadow-blue-500/10 active:scale-95"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSavingSettings ? (isRtl ? "جاري الحفظ..." : "Saving...") : (isRtl ? "حفظ وتثبيت التغييرات" : "Save and Deploy Configuration")}</span>
                </button>
              </div>
            </form>

            {/* Simulated Database Management Utility Container */}
            <div className="mt-10 border-t border-dashed border-slate-200 pt-8">
              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-red-750 flex items-center gap-1.5 uppercase">
                    <span>⚠️</span>
                    <span>{isRtl ? "المنطقة الأكثر خطورة في النظام (إعادة تهيئة البيئة)" : "Critical Environment Seeding Engine"}</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
                    {isRtl 
                      ? "هل قمت بالتعديل على الكورسات والتقييمات وتريد استرجاع النسخة المقررة من قبلك تلقائياً؟ هذا الأداة ستعيد كتابة قاعدة البيانات وحذف سجلات التجربة بالكامل." 
                      : "Reset the workspace to the pristine baseline of your high-fidelity, behavioral self-discipline & schedules syllabus."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleResetDatabase}
                  className="rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-650 font-bold px-4 py-2.5 text-xs transition-all cursor-pointer shadow-sm active:scale-95 whitespace-nowrap flex items-center gap-1.5"
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                  <span>{isRtl ? "إعادة ضبط قاعدة البيانات للبداية" : "Reset simulated Database State"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
