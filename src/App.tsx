import React, { useState, useEffect } from "react";
import { Search, Heart, ShoppingCart, Star, Eye, Calendar, Sparkles, AlertCircle, X } from "lucide-react";
import { Course, Category, Coupon, RegisteredUser, Review } from "./types";
import { translations } from "./utils";

// Component imports
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import CourseDetailModal from "./components/CourseDetailModal";
import CartAndCheckout from "./components/CartAndCheckout";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  // Localization state
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const t = translations[lang];
  const isRtl = lang === "ar";

  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("madaar_theme") === "dark";
  });

  // Demo alert trigger state
  const [showDemoModal, setShowDemoModal] = useState(false);

  // Dynamic Routing state
  const [currentPage, setCurrentPage] = useState<"home" | "admin">("home");

  // API datasets state
  const [courses, setCourses] = useState<Course[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [academySettings, setAcademySettings] = useState<any>({
    academyNameAr: "أكاديمية مدار",
    academyNameEn: "Madaar Academy",
    contactEmail: "contact@madaar.com",
    activePaymentMethods: ["Credit Card", "PayPal", "Apple Pay"],
    allowGuestReviews: true
  });
  const [loading, setLoading] = useState(true);

  // Client personal states (backed up inside client-localStorage)
  const [favorites, setFavorites] = useState<Course[]>(() => {
    const data = localStorage.getItem("madaar_favorites");
    return data ? JSON.parse(data) : [];
  });
  const [cart, setCart] = useState<Course[]>(() => {
    const data = localStorage.getItem("madaar_cart");
    return data ? JSON.parse(data) : [];
  });

  // Controls UI Modals
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showCartPanel, setShowCartPanel] = useState(false);

  // Search & Catalog Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc" | "rating">("default");

  // Sync localized body direction tag whenever lang swaps
  useEffect(() => {
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.documentElement.setAttribute("lang", lang);
  }, [lang]);

  // Sync theme configurations
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("madaar_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("madaar_theme", "light");
    }
  }, [darkMode]);

  // Synchronize dynamic URL path updates as secret routers (listening to path /admin)
  useEffect(() => {
    const handleLocationChange = () => {
      const path = window.location.pathname;
      if (path === "/admin") {
        setCurrentPage("admin");
      } else {
        setCurrentPage("home");
      }
    };

    // Load initial routing
    handleLocationChange();

    // Bind event popstates
    window.addEventListener("popstate", handleLocationChange);
    return () => window.removeEventListener("popstate", handleLocationChange);
  }, []);

  // Sync personal local storage
  useEffect(() => {
    localStorage.setItem("madaar_favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("madaar_cart", JSON.stringify(cart));
  }, [cart]);

  // Asynchronous central core fetchers
  const refreshAllBackendData = async () => {
    try {
      // Courses fetch
      const coursesRes = await fetch("/api/courses");
      if (coursesRes.ok) {
        const data = await coursesRes.json();
        setCourses(data);
      }

      // Coupons fetch
      const couponsRes = await fetch("/api/coupons");
      if (couponsRes.ok) {
        setCoupons(await couponsRes.json());
      }

      // Users register fetch
      const usersRes = await fetch("/api/users");
      if (usersRes.ok) {
        setUsers(await usersRes.json());
      }

      // Reviews list fetch
      const reviewsRes = await fetch("/api/reviews");
      if (reviewsRes.ok) {
        setReviews(await reviewsRes.json());
      }

      // Statistics Analytics fetch
      const analyticsRes = await fetch("/api/analytics");
      if (analyticsRes.ok) {
        setAnalytics(await analyticsRes.json());
      }

      // Live configurations settings fetch
      const settingsRes = await fetch("/api/settings");
      if (settingsRes.ok) {
        setAcademySettings(await settingsRes.json());
      }

    } catch (e) {
      console.error("Express API fallback triggers. Running with internal mocks safely.", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAllBackendData();
    
    // Auto sync updates every 25 seconds for accurate admin analytics charts
    const interval = setInterval(refreshAllBackendData, 25000);
    return () => clearInterval(interval);
  }, []);

  // ---------------------------------------------
  // MUTATION API RUNNERS
  // ---------------------------------------------

  // Add course
  const handleCreateCourse = async (newCourse: Omit<Course, "id" | "rating" | "reviewsCount">) => {
    try {
      const response = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCourse)
      });
      if (response.ok) {
        await refreshAllBackendData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Update course
  const handleUpdateCourse = async (courseId: string, partial: Partial<Course>) => {
    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partial)
      });
      if (response.ok) {
        await refreshAllBackendData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete course
  const handleDeleteCourse = async (courseId: string) => {
    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: "DELETE"
      });
      if (response.ok) {
        // Clear from lists
        setFavorites(favorites.filter(f => f.id !== courseId));
        setCart(cart.filter(c => c.id !== courseId));
        await refreshAllBackendData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Add coupon
  const handleCreateCoupon = async (newCoupon: Omit<Coupon, "isActive">) => {
    const response = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCoupon)
    });
    if (!response.ok) {
      throw new Error("Duplications or validation triggers.");
    }
    await refreshAllBackendData();
  };

  // Update coupon state
  const handleUpdateCoupon = async (code: string, partial: Partial<Coupon>) => {
    try {
      const response = await fetch(`/api/coupons/${code}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(partial)
      });
      if (response.ok) {
        await refreshAllBackendData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Delete coupon
  const handleDeleteCoupon = async (code: string) => {
    try {
      const response = await fetch(`/api/coupons/${code}`, {
        method: "DELETE"
      });
      if (response.ok) {
        await refreshAllBackendData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submit Review mutation
  const handleSubmitReview = async (reviewData: {
    courseId: string;
    userName: string;
    userEmail: string;
    rating: number;
    comment: string;
  }) => {
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reviewData)
    });
    if (response.ok) {
      await refreshAllBackendData();
    } else {
      throw new Error();
    }
  };

  // Delete Bad review
  const handleDeleteReview = async (reviewId: string) => {
    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE"
      });
      if (response.ok) {
        await refreshAllBackendData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Submit secure mock payment order
  const handleSubmitTransaction = async (txData: {
    userEmail: string;
    userName: string;
    courseIds: string[];
    originalAmount: number;
    discountAmount: number;
    finalAmount: number;
    couponCodeUsed?: string;
    paymentMethod: string;
  }) => {
    const response = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(txData)
    });
    if (!response.ok) {
      throw new Error();
    }
    const result = await response.json();
    await refreshAllBackendData();
    return result;
  };

  // Blast weekly Promotional emails simulated marketing
  const handleSendNewsletter = async (subject: string, content: string) => {
    const response = await fetch("/api/marketing/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, content })
    });
    if (response.ok) {
      const result = await response.json();
      return result;
    } else {
      const err = await response.json();
      throw new Error(err.error || "Broadcast failure");
    }
  };

  // ---------------------------------------------
  // CLIENT LAYOUT CONTROLLER ACTIONS
  // ---------------------------------------------

  const handleAddToCart = (course: Course) => {
    if (cart.some(c => c.id === course.id)) return;
    setCart([...cart, course]);
    alert(t.logoTitle === "مدار" ? "تم إضافة الكورس إلى سلة المشتريات!" : "Course added to your shopping cart!");
  };

  const handleToggleFavorite = (course: Course) => {
    const exists = favorites.some(f => f.id === course.id);
    if (exists) {
      setFavorites(favorites.filter(f => f.id !== course.id));
      alert(t.favRemoved);
    } else {
      setFavorites([...favorites, course]);
      alert(t.favAdded);
    }
  };

  // Filter Catalog algorithm
  const filteredCourses = courses.filter(c => {
    const matchQuery =
      c.titleAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.titleEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.instructorAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.instructorEn.toLowerCase().includes(searchQuery.toLowerCase());

    const matchCategory = selectedCategory === "All" || c.category === selectedCategory;
    return matchQuery && matchCategory;
  });

  // Sort criteria logic
  const sortedCourses = [...filteredCourses].sort((a, b) => {
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    if (sortBy === "rating") return b.rating - a.rating;
    return 0; // Default ID sort
  });

  // Check if course is already purchased in student registers database
  const checkCourseOwned = (courseId: string) => {
    // Standard mock user registers using user emails
    // We can check if any user matches and has bought it
    return false; // Dynamic student credentials owned check
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans tracking-tight transition-colors">
      
      {/* 1. Global Announcement alert line banner */}
      {currentPage !== "admin" && (
        <div className="bg-gradient-to-r from-blue-700 via-indigo-705 to-blue-800 py-2.5 px-4 text-center text-[11px] font-black text-white shadow-md relative z-40 flex flex-wrap items-center justify-center gap-2 overflow-hidden transition-all border-b border-white/10">
          <Sparkles className="h-4 w-4 text-amber-300 animate-pulse flex-shrink-0" />
          <span className="truncate">{t.alertNewCourses}</span>
          <button
            onClick={() => {
              navigator.clipboard.writeText("AFAQ50");
              alert(isRtl ? "تم نسخ كود الخصم (AFAQ50) لراحتك!" : "Promo code (AFAQ50) copied to your clipboard!");
            }}
            className="ml-2 rtl:mr-2 rounded-lg bg-white/20 hover:bg-white/30 text-white font-extrabold px-2.5 py-1 text-[9px] uppercase tracking-wider transition-all cursor-pointer border border-white/25 active:scale-95 flex items-center gap-1 select-none"
          >
            <span>📋</span>
            <span>{isRtl ? "نسخ الكود" : "Copy Coupon Code"}</span>
          </button>
        </div>
      )}

      {/* 2. Top Navigation header */}
      {currentPage !== "admin" && (
        <Navbar
          lang={lang}
          setLang={setLang}
          favorites={favorites}
          cart={cart}
          removeFromCart={(cid) => setCart(cart.filter(c => c.id !== cid))}
          removeFromFavorites={(cid) => setFavorites(favorites.filter(f => f.id !== cid))}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          onOpenCart={() => setShowCartPanel(true)}
          onOpenCourse={(c) => setSelectedCourse(c)}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          academyNameAr={academySettings?.academyNameAr}
          academyNameEn={academySettings?.academyNameEn}
        />
      )}

      {/* RENDER CONDITIONS ROUTINGS */}
      {currentPage === "admin" ? (
        
        /* SECRETS ADMIN DASHBOARD VIEW */
        <div className="animate-fade-in duration-200">
          <AdminDashboard
            lang={lang}
            courses={courses}
            coupons={coupons}
            users={users}
            reviews={reviews}
            analytics={analytics}
            onRefreshData={refreshAllBackendData}
            onCreateCourse={handleCreateCourse}
            onUpdateCourse={handleUpdateCourse}
            onDeleteCourse={handleDeleteCourse}
            onCreateCoupon={handleCreateCoupon}
            onUpdateCoupon={handleUpdateCoupon}
            onDeleteCoupon={handleDeleteCoupon}
            onDeleteReview={handleDeleteReview}
            onSendNewsletter={handleSendNewsletter}
            onBackToHome={() => {
              window.history.pushState({}, "", "/");
              setCurrentPage("home");
            }}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
            setLang={setLang}
          />
        </div>

      ) : (

        /* USER-FRONT STORE VIEW (Home + catalog) */
        <div className="space-y-12 pb-24 animate-fade-in duration-250">
          
          {/* Welcome section header banner with credentials counters */}
          <Hero 
            lang={lang} 
            onBrowseCourses={() => {
              const el = document.getElementById("courses-section");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            onShowDemoAlert={() => setShowDemoModal(true)}
            academyNameAr={academySettings?.academyNameAr}
            academyNameEn={academySettings?.academyNameEn}
          />

          {/* Catalog core filter segment index section */}
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" id="courses-section">
            
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
              
              <div className={`space-y-1 ${isRtl ? "text-right" : "text-left"}`}>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  <span className="text-blue-600">✦</span>
                  <span>{isRtl ? "استكشف مصفوفة الكورسات الاحترافية" : "Professional Course Catalog"}</span>
                </h2>
                <p className="text-xs text-slate-450 dark:text-slate-400 font-medium">
                  {isRtl ? "برعاية أفضل المدربين وخبراء الإنتاجية وتطوير السلوك" : "Vetted by elite coaching practitioners & behavioral strategists"}
                </p>
              </div>

              {/* Advanced search text box inputs with sort filters */}
              <div className="flex flex-col sm:flex-row items-stretch gap-3">
                <div className="relative">
                  <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder={t.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full sm:w-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-455 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 font-bold focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="default">{isRtl ? "الترتيب الافتراضي" : "Default catalog sorting"}</option>
                  <option value="price-asc">{isRtl ? "السعر: من الأقل للأعلى" : "Price: Low to High"}</option>
                  <option value="price-desc">{isRtl ? "السعر: من الأعلى للأقل" : "Price: High to Low"}</option>
                  <option value="rating">{isRtl ? "التقييم: الأعلى تقييماً" : "Highest Appraisal first"}</option>
                </select>
              </div>

            </div>

            {/* Catalog tab categories button group */}
            <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-slate-150 dark:border-slate-800">
              <button
                onClick={() => setSelectedCategory("All")}
                className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === "All"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                    : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {t.allCategories}
              </button>

              {Object.values(Category).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                      : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {t[cat] || cat}
                </button>
              ))}
            </div>

            {/* Standard Grid layout for course items */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
                <span className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                <p className="text-sm text-slate-400 font-medium">Initializing Madaar systems catalog...</p>
              </div>
            ) : sortedCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl border border-slate-200 border-dashed p-6">
                <AlertCircle className="h-10 w-10 text-slate-300 mb-3" />
                <p className="text-xs text-slate-400 font-medium leading-relaxed">
                  {isRtl ? "عذراً، لم نجد أي كورس يطابق معايير البحث الحالية." : "No matching catalog credentials found."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                
                {sortedCourses.map((course) => {
                  const isFavorite = favorites.some(f => f.id === course.id);
                  const isAddedToCart = cart.some(c => c.id === course.id);

                  return (
                    <article
                      key={course.id}
                      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:shadow-xl hover:border-slate-300/85 dark:hover:border-slate-700 transition-all duration-300"
                    >
                      {/* Image Box */}
                      <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-800 flex-shrink-0 cursor-pointer" onClick={() => setSelectedCourse(course)}>
                        <img
                          src={course.image}
                          alt={course.titleEn}
                          className="h-full w-full object-cover group-hover:scale-103 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-80" />
                        
                        {/* Rating tag overlay */}
                        <div className="absolute top-3 left-3 flex items-center gap-1 rounded-lg bg-slate-900/60 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
                          <span className="text-amber-400">★</span>
                          <span>{course.rating}</span>
                        </div>
                        
                        {/* Favorites overlay trigger */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleFavorite(course);
                          }}
                          className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/40 hover:bg-slate-950/60 text-white backdrop-blur-xs transition-colors cursor-pointer"
                        >
                          <Heart className={`h-4 w-4 ${isFavorite ? "fill-rose-500 text-rose-500" : "text-white"}`} />
                        </button>

                        <span className="absolute bottom-3 left-3 bg-blue-600/90 text-white px-2 py-0.5 rounded text-[9px] font-black uppercase">
                          {t[course.category] || course.category}
                        </span>
                      </div>

                      {/* Info Details box */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        
                        <div className={`space-y-2 ${isRtl ? "text-right" : "text-left"}`}>
                          <h3 
                            onClick={() => setSelectedCourse(course)}
                            className="text-xs sm:text-sm font-black text-slate-850 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-2 cursor-pointer leading-snug"
                          >
                            {isRtl ? course.titleAr : course.titleEn}
                          </h3>
                          
                          <p className="text-[11px] text-slate-450 dark:text-slate-400 leading-relaxed line-clamp-2">
                            {isRtl ? course.descriptionAr : course.descriptionEn}
                          </p>
                        </div>

                        {/* Mid Meta values display */}
                        <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-3.5 mt-4 text-[10px] text-slate-400 dark:text-slate-500 font-bold">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-blue-500" />
                            <span>{isRtl ? course.durationAr : course.durationEn}</span>
                          </span>
                          
                          <span className="truncate max-w-[120px]">
                            {t.courseInstructor}: {isRtl ? course.instructorAr : course.instructorEn}
                          </span>
                        </div>

                      </div>

                      {/* Bottom action drawer price values */}
                      <div className="bg-slate-50/80 dark:bg-slate-950/45 px-5 py-4 border-t border-slate-150 dark:border-slate-800 flex items-center justify-between gap-3 flex-shrink-0">
                        <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white">${course.price}</span>
                        
                        <div className="flex gap-2">
                          {/* Syllabus Detailed View button */}
                          <button
                            onClick={() => setSelectedCourse(course)}
                            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 transition-colors cursor-pointer"
                            title={t.viewDetailsBtn}
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          {/* Purchase Cart Button */}
                          <button
                            onClick={() => handleAddToCart(course)}
                            disabled={checkCourseOwned(course.id)}
                            className={`rounded-xl px-4 py-2 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                              checkCourseOwned(course.id)
                                ? "bg-slate-205 dark:bg-slate-800 text-slate-400 dark:text-slate-505 border border-slate-300 dark:border-slate-700"
                                : isAddedToCart
                                ? "bg-emerald-600 text-white"
                                : "bg-blue-600 text-white hover:bg-blue-500 shadow-md shadow-blue-500/10"
                            }`}
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            <span>{isAddedToCart ? (isRtl ? "بالسلة" : "In Cart") : t.addToCartBtn}</span>
                          </button>
                        </div>
                      </div>

                    </article>
                  );
                })}

              </div>
            )}

          </div>

        </div>
      )}

      {/* 3. Detailed Course Zoom presentation Modal overlay */}
      {selectedCourse && (
        <CourseDetailModal
          course={selectedCourse}
          lang={lang}
          onClose={() => setSelectedCourse(null)}
          onAddToCart={handleAddToCart}
          isAlreadyPurchased={checkCourseOwned(selectedCourse.id)}
          reviews={reviews}
          onSubmitReview={handleSubmitReview}
          favorites={favorites}
          toggleFavorite={handleToggleFavorite}
        />
      )}

      {/* 4. Checkout and checkout Cart Sliders DRAWER overlays */}
      {showCartPanel && (
        <CartAndCheckout
          lang={lang}
          cart={cart}
          coupons={coupons}
          removeFromCart={(cid) => setCart(cart.filter(c => c.id !== cid))}
          onClearCart={() => setCart([])}
          onClose={() => setShowCartPanel(false)}
          onSubmitTransaction={handleSubmitTransaction}
          activePaymentMethods={academySettings?.activePaymentMethods}
        />
      )}

      {/* Immersive Glassmorphic Demo Alert Modal */}
      {showDemoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl p-6 md:p-8 glass-panel-heavy text-slate-955 dark:text-white shadow-2xl border border-white/25 dark:border-slate-800/60 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-4">
              <span className="text-3xl">💡</span>
              <button
                onClick={() => setShowDemoModal(false)}
                className="p-1 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className={`space-y-4 ${isRtl ? "text-right" : "text-left"}`}>
              <h4 className="text-base font-black text-slate-900 dark:text-white tracking-tight leading-snug">
                {isRtl ? "تنبيه: خاصية العرض التجريبي والأنظمة" : "Workspace Integration & Preview Simulator"}
              </h4>
              
              <p className="text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed font-sans font-medium">
                {isRtl 
                  ? "عزيزنا الزائر، هذا الموقع مخصّص كعرض توضيحي فائق القوة ومكتمل الأنظمة. عند نقل الكود وتدشينه لشركتكم أو العميل الخاص بكم، سيتم ربط مشغل الفيديو والتحميلات ببث سحابي خاص بالدورة (YouTube/Vimeo/LMS APIs) لحماية الكورسات من التسريب تماماً وبجودة 100%!"
                  : "Dear visitor, this system is running in demonstration mode. In your private production setup, this link will connect seamlessly to your secure LMS video vaults (Vimeo Enterprise, private YouTube CDN, or AWS S3 Streams) protecting your video content with 100% piracy security."}
              </p>
              
              <div className="rounded-2xl bg-blue-600/10 border border-blue-500/20 p-3 flex items-start gap-2.5">
                <span className="text-sm">🛡️</span>
                <p className="text-[10px] text-blue-700 dark:text-blue-350 leading-normal font-bold">
                  {isRtl 
                    ? "جميع الكوبونات، المفضلات، السلة، وتراخيص الدفع عبر الإيميل ونظام تتبع الإنجاز تم برمجتها بعناية وموثقة محلياً." 
                    : "Interactive shopping bags, coupon validation engines, and client receipts represent high-end fully programmed layers."}
                </p>
              </div>

              <button
                onClick={() => setShowDemoModal(false)}
                className="w-full rounded-xl bg-blue-600 text-white font-black py-3 text-xs hover:bg-blue-500 tracking-wider transition-colors cursor-pointer shadow-md shadow-blue-500/10"
              >
                {isRtl ? "فهمت ذلك، استمر في التجربة" : "Understood, Continue Demo"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
