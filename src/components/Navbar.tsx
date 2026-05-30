import React, { useState } from "react";
import { ShoppingCart, Heart, Globe, Trash2, Home, Sun, Moon } from "lucide-react";
import { Course } from "../types";
import { translations } from "../utils";

interface NavbarProps {
  lang: "ar" | "en";
  setLang: (lang: "ar" | "en") => void;
  favorites: Course[];
  cart: Course[];
  removeFromCart: (courseId: string) => void;
  removeFromFavorites: (courseId: string) => void;
  currentPage: "home" | "admin";
  setCurrentPage: (page: "home" | "admin") => void;
  onOpenCart: () => void;
  onOpenCourse: (course: Course) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  academyNameAr?: string;
  academyNameEn?: string;
}

export default function Navbar({
  lang,
  setLang,
  favorites,
  cart,
  removeFromCart,
  removeFromFavorites,
  currentPage,
  setCurrentPage,
  onOpenCart,
  onOpenCourse,
  darkMode,
  setDarkMode,
  academyNameAr = "أكاديمية مدار",
  academyNameEn = "Madaar Academy"
}: NavbarProps) {
  const [showFavDropdown, setShowFavDropdown] = useState(false);
  const t = translations[lang];
  const isRtl = lang === "ar";

  const handleLogoClick = () => {
    window.history.pushState({}, "", "/");
    setCurrentPage("home");
  };

  return (
    <header className="sticky top-0 z-50 w-full overflow-visible border-b border-slate-200/40 bg-white/75 backdrop-blur-xl dark:border-slate-800/40 dark:bg-slate-950/75 animate-in fade-in duration-300">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Astronomical Orbit Logo & Brand */}
        <button
          onClick={handleLogoClick}
          className="flex items-center gap-3 text-left focus:outline-none group cursor-pointer"
        >
          {/* Nest Orbit Astronomical Vector */}
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 dark:bg-slate-900 border border-white/10 dark:border-slate-800 shadow-lg shadow-blue-500/10 group-hover:rotate-12 transition-all duration-300 relative overflow-hidden">
            <svg className="h-6 w-6 text-white animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" fill="currentColor" className="text-amber-400" />
              <path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0" stroke="currentColor" strokeDasharray="3 3" className="text-blue-400 opacity-60" />
              <ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(-35 12 12)" stroke="currentColor" className="text-indigo-300" strokeWidth="1.5" />
            </svg>
            {/* Ambient inner particle light */}
            <span className="absolute bottom-0 right-0 h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
          </div>

          <div className={`flex flex-col ${isRtl ? "text-right" : "text-left"}`}>
            <span className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white leading-none">
              {isRtl ? academyNameAr : academyNameEn}
            </span>
            <span className="mt-1 text-[10px] text-slate-500 dark:text-slate-400 font-bold">
              {t.logoSubtitle}
            </span>
          </div>
        </button>

        {/* Dynamic Nav Actions */}
        <div className="flex items-center gap-2 sm:gap-3.5">
          
          {/* Main Home Page tab button */}
          <button
            onClick={() => {
              window.history.pushState({}, "", "/");
              setCurrentPage("home");
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              currentPage === "home"
                ? "bg-blue-600/10 text-blue-600 dark:text-blue-400"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Home className="h-4 w-4" />
            <span className="hidden sm:inline">{t.navHome}</span>
          </button>

          {/* Sun vs Moon theme switch */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-650 dark:text-slate-350 transition-all cursor-pointer touch-press-action"
            title={isRtl ? "تبديل المظهر" : "Toggle Dark/Light Mode"}
          >
            {darkMode ? (
              <Sun className="h-4.5 w-4.5 text-amber-400 animate-spin-slow" />
            ) : (
              <Moon className="h-4.5 w-4.5 text-indigo-500" />
            )}
          </button>

          {/* Language option switch toggle */}
          <button
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            className="flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-850 text-xs font-black text-slate-700 dark:text-slate-300 hover:bg-slate-55 dark:hover:bg-slate-900 transition-colors cursor-pointer"
          >
            <Globe className="h-4 w-4 text-blue-500" />
            <span className="text-[10px] sm:text-xs font-bold whitespace-nowrap">{lang === "en" ? "العربية" : "English"}</span>
          </button>

          {/* Bookmarks dropdown trigger list */}
          <div className="relative overflow-visible">
            <button
              onClick={() => setShowFavDropdown(!showFavDropdown)}
              className="relative p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-100 dark:border-slate-850 transition-all cursor-pointer touch-press-action"
            >
              <Heart className={`h-5 w-5 ${favorites.length > 0 ? "fill-rose-500 text-rose-500" : "text-slate-500 dark:text-slate-400"}`} />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-500 text-[9px] font-black text-white shadow-md ring-2 ring-white dark:ring-slate-950">
                  {favorites.length}
                </span>
              )}
            </button>

            {/* Favorite dropdown floating container */}
            {showFavDropdown && (
              <div className={`absolute mt-3 w-80 rounded-2xl border border-slate-150 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xl ring-1 ring-black/5 z-50 animate-in fade-in zoom-in-95 duration-150 ${isRtl ? "left-0" : "right-0"}`}>
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100">{t.navFavorites}</h4>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[9px] font-black text-slate-600 dark:text-slate-350">
                    {favorites.length}
                  </span>
                </div>
                {favorites.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-455">
                    {lang === "ar" ? "المفضلة فارغة حالياً" : "Your favorites list is empty"}
                  </p>
                ) : (
                  <div className="max-h-64 overflow-y-auto space-y-3">
                    {favorites.map(course => (
                      <div
                        key={course.id}
                        className="flex items-center justify-between gap-2 border-b border-slate-50 dark:border-slate-855 pb-2.5 last:border-0 last:pb-0"
                      >
                        <button
                          onClick={() => {
                            onOpenCourse(course);
                            setShowFavDropdown(false);
                          }}
                          className="flex items-center gap-2.5 text-left focus:outline-none flex-1 group cursor-pointer"
                        >
                          <img
                            src={course.image}
                            alt={course.titleEn}
                            className="h-10 w-10 rounded-lg object-cover"
                          />
                          <div className={`flex flex-col min-w-0 ${isRtl ? "text-right" : "text-left"}`}>
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 transition-colors truncate">
                              {isRtl ? course.titleAr : course.titleEn}
                            </span>
                            <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 mt-0.5">
                              ${course.price}
                            </span>
                          </div>
                        </button>
                        <button
                          onClick={() => removeFromFavorites(course.id)}
                          className="p-1 rounded-md text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-rose-500 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Cart and Checkout basket selection toggle button */}
          <button
            onClick={onOpenCart}
            className="relative p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-100 dark:border-slate-850 transition-all cursor-pointer touch-press-action"
          >
            <ShoppingCart className="h-5 w-5 text-slate-650 dark:text-slate-350" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-blue-600 text-[9px] font-black text-white shadow-md ring-2 ring-white dark:ring-slate-950 animate-bounce">
                {cart.length}
              </span>
            )}
          </button>

        </div>
      </div>
    </header>
  );
}
