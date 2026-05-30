import React, { useState } from "react";
import { X, Trash2, ShoppingBag, Percent, ShieldCheck, Mail, CreditCard, ChevronRight, CheckCircle, Apple, AlertCircle } from "lucide-react";
import { Course, Coupon } from "../types";
import { translations } from "../utils";

interface CartAndCheckoutProps {
  lang: "ar" | "en";
  cart: Course[];
  coupons: Coupon[];
  removeFromCart: (courseId: string) => void;
  onClearCart: () => void;
  onClose: () => void;
  activePaymentMethods?: string[];
  onSubmitTransaction: (txData: {
    userEmail: string;
    userName: string;
    courseIds: string[];
    originalAmount: number;
    discountAmount: number;
    finalAmount: number;
    couponCodeUsed?: string;
    paymentMethod: string;
  }) => Promise<{ success: boolean; transaction: any; receiptEmailTriggered: any }>;
}

export default function CartAndCheckout({
  lang,
  cart,
  coupons,
  removeFromCart,
  onClearCart,
  onClose,
  activePaymentMethods = ["Credit Card", "PayPal", "Apple Pay"],
  onSubmitTransaction
}: CartAndCheckoutProps) {
  const t = translations[lang];
  const isRtl = lang === "ar";

  // Coupon states
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState("");

  // Billing details
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(() => {
    return activePaymentMethods.includes("Credit Card")
      ? "Credit Card"
      : activePaymentMethods.length > 0
        ? activePaymentMethods[0]
        : "Credit Card";
  });

  // Multi-step checkouts or loadings
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedResult, setProcessedResult] = useState<any | null>(null);

  // Math equations
  const originalAmount = cart.reduce((sum, item) => sum + item.price, 0);
  const discountAmount = appliedCoupon
    ? Math.round(originalAmount * (appliedCoupon.discountPercentage / 100))
    : 0;
  const finalAmount = Math.max(originalAmount - discountAmount, 0);

  // Verification handling
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    const code = couponInput.toUpperCase().trim();
    if (!code) return;

    const matched = coupons.find(c => c.code === code);
    if (matched) {
      if (!matched.isActive) {
        setCouponError(isRtl ? "شرفنا بخصم آخر، هذا الكوبون معطل مؤقتاً" : "This promotion coupon is momentarily offline.");
        setAppliedCoupon(null);
      } else {
        const todayStr = "2026-05-30";
        if (matched.expiryDate && matched.expiryDate < todayStr) {
          setCouponError(isRtl ? "عذراً، هذا الكوبون منتهي الصلاحية" : "This coupon has exceeded its expiry date limit.");
          setAppliedCoupon(null);
        } else {
          setAppliedCoupon(matched);
        }
      }
    } else {
      setCouponError(t.couponInvalid);
      setAppliedCoupon(null);
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim() || !customerEmail.trim()) {
      alert(isRtl ? "من فضلك املأ الاسم والبريد الإلكتروني لإتمام طلبك الفاخر" : "Please provide full billing details to lock your seat");
      return;
    }

    setIsProcessing(true);
    setCouponError("");

    try {
      // Premium realistic payment simulation delay for prestige feel
      await new Promise(resolve => setTimeout(resolve, 2000));

      const payload = {
        userEmail: customerEmail.trim(),
        userName: customerName.trim(),
        courseIds: cart.map(c => c.id),
        originalAmount,
        discountAmount,
        finalAmount,
        couponCodeUsed: appliedCoupon?.code,
        paymentMethod
      };

      const result = await onSubmitTransaction(payload);
      if (result && result.success) {
        setProcessedResult(result);
        onClearCart();
      }
    } catch (e) {
      console.error(e);
      alert(isRtl ? "عذراً! حدث خطأ تقني مؤقت أثناء تشفير عملية الدفع" : "An unexpected decryption error occurred during validation processes");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-300">
      
      {/* Click outside to close drawer */}
      <div className="absolute inset-0 z-10 cursor-pointer" onClick={onClose} />

      {/* Main Glassmorphic Side Drawer */}
      <div 
        className="relative z-20 w-full max-w-lg glass-panel-heavy text-slate-900 dark:text-slate-100 flex flex-col h-full shadow-[0_0_80px_rgba(0,0,0,0.5)] border-l border-white/20 dark:border-slate-800/60 animate-in slide-in-from-right duration-350"
        id="cart-sheet-container"
      >
        
        {/* Header Block */}
        <div className="p-5 border-b border-white/10 dark:border-slate-800/40 flex items-center justify-between bg-gradient-to-r from-blue-600/10 via-indigo-600/5 to-transparent">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-black tracking-tight">{t.cartTitle}</h3>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                {isRtl ? "خطوتك الحقيقية نحو الإنجاز والتميز" : "Your deliberate path toward professional success"}
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-all touch-press-action cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Dynamic State: Success Screen */}
        {processedResult ? (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-6 text-center my-auto py-8">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-500 to-teal-500 text-white shadow-xl shadow-emerald-500/20 animate-bounce">
                <CheckCircle className="h-9 w-9" />
              </div>
              
              <div className="space-y-2">
                <h4 className="text-xl font-extrabold text-slate-900 dark:text-white leading-relaxed">
                  {t.successPaymentTitle}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed max-w-sm mx-auto">
                  {t.successPaymentBody}
                </p>
              </div>

              {/* simulated email view */}
              {processedResult.receiptEmailTriggered && (
                <div className="text-right border border-white/10 dark:border-slate-800/60 rounded-2xl bg-white/50 dark:bg-slate-900/45 p-5 relative overflow-hidden shadow-inner max-w-md mx-auto">
                  <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-blue-500/20 text-blue-600 dark:text-blue-300 px-2.5 py-1 rounded-full text-[9px] font-black tracking-wider">
                    <Mail className="h-3 w-3" />
                    <span>EMAIL LIVE ENGINE</span>
                  </div>
                  
                  <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-3 border-b border-slate-200/40 dark:border-slate-800/40 pb-1.5">
                    {t.successReceiptPreview}
                  </p>
                  
                  <div 
                    className="text-[12px] prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-200 font-sans" 
                    dangerouslySetInnerHTML={{ __html: processedResult.receiptEmailTriggered.html }}
                  />
                </div>
              )}
            </div>

            <button
              onClick={onClose}
              className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold py-4 text-xs transition-all tracking-wider shadow-lg shadow-blue-500/20 touch-press-action cursor-pointer"
            >
              {t.closeBtn}
            </button>
          </div>
        ) : (
          /* Normal mode */
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* Scrollable list items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center space-y-4 h-full">
                  <div className="h-16 w-16 bg-blue-500/5 dark:bg-blue-500/10 rounded-full flex items-center justify-center text-3xl animate-pulse">🛒</div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">{t.cartEmpty}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map(item => (
                    <div
                      key={item.id}
                      className="group relative flex items-center gap-3.5 border border-white/20 dark:border-slate-800/40 rounded-2xl p-3.5 bg-white/40 dark:bg-slate-900/30 hover:shadow-lg hover:bg-white/80 dark:hover:bg-slate-900/60 transition-all duration-300"
                    >
                      <img
                        src={item.image}
                        alt={item.titleEn}
                        className="h-14 w-14 rounded-xl object-cover flex-shrink-0 border border-white/20"
                      />
                      
                      <div className={`flex-1 min-w-0 ${isRtl ? "text-right" : "text-left"}`}>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-black tracking-wider text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md">
                            {t[item.category] || item.category}
                          </span>
                        </div>
                        <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate mt-1">
                          {isRtl ? item.titleAr : item.titleEn}
                        </p>
                        <p className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 mt-1">${item.price}</p>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-all touch-press-action cursor-pointer"
                        title={isRtl ? "حذف من السلة" : "Delete item"}
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Checkout Area Panel */}
            {cart.length > 0 && (
              <div className="border-t border-white/10 dark:border-slate-800/40 bg-white/30 dark:bg-slate-950/40 p-5 space-y-4 flex-shrink-0 overflow-y-auto max-h-[60%] shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
                
                {/* 1. Coupon Form */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2.5">
                  <div className="relative flex-1">
                    <Percent className="absolute top-3 left-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder={t.couponPlaceholder}
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className={`w-full rounded-xl border bg-white/60 dark:bg-slate-900/60 py-2.5 pl-9 pr-3 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 ${
                        appliedCoupon
                          ? "border-emerald-500 focus:ring-emerald-500 bg-emerald-500/5"
                          : "border-white/20 dark:border-slate-800/40 focus:border-blue-500 focus:ring-blue-500"
                      }`}
                    />
                  </div>
                  
                  <button
                    type="submit"
                    className="rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold px-5 text-xs hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer touch-press-action h-10"
                  >
                    {t.applyCouponBtn}
                  </button>
                </form>

                {couponError && <p className="text-[11px] font-bold text-red-500">{couponError}</p>}
                
                {appliedCoupon && (
                  <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 animate-pulse flex items-center gap-1.5">
                    🚀 {t.couponAppliedSuccess} ({appliedCoupon.code}) - {appliedCoupon.discountPercentage}%
                  </p>
                )}

                {/* 2. Bill ledger */}
                <div className="space-y-2 border-b border-dashed border-slate-200 dark:border-slate-800 pb-3 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex justify-between">
                    <span>{t.originalPrice}</span>
                    <span className="font-semibold text-slate-850 dark:text-slate-100">${originalAmount}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>{t.discountLabel}</span>
                      <span>-${discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-black text-slate-950 dark:text-white pt-1.5">
                    <span>{t.finalPricePayable}</span>
                    <span className="text-blue-600 dark:text-blue-400">${finalAmount}</span>
                  </div>
                </div>

                {/* 3. Customer Info Form */}
                <form onSubmit={handlePaymentSubmit} className="space-y-3 pt-1">
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <span>{t.checkoutFormTitle}</span>
                  </h4>

                  <div>
                    <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 mb-1">{t.fullNameLabel}</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={isRtl ? "عبدالمحسن الحربي" : "e.g. John Doe"}
                      className="w-full rounded-xl border border-white/20 dark:border-slate-800/40 bg-white/50 dark:bg-slate-900/50 px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 mb-1">{t.emailLabel}</label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="client@madaar.com"
                      className="w-full rounded-xl border border-white/20 dark:border-slate-800/40 bg-white/50 dark:bg-slate-900/50 px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
                    />
                    
                    {/* Demo and secure deployment email service badges requested by the client */}
                    <div className="mt-1.5 p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/40 dark:border-blue-800/20 text-[10px] space-y-1.5">
                      <p className="text-blue-750 dark:text-blue-400 leading-normal font-bold">
                        {isRtl 
                          ? "✦ هذا النظام تجريبي لعرض كفاءة العمل. في موقعك الخاص، يتم الإرسال أوتوماتيكياً." 
                          : "✦ This is a preview demo. On your live system, email delivery executes fully autonomously."}
                      </p>
                      <p className="text-slate-600 dark:text-slate-400 leading-normal text-[9.5px]">
                        {isRtl 
                          ? "🛡️ سيتم ربط موقعك بالكامل بإيميل رسمي مخصص باسم موقعك يرسل الكورسات والروابط بشكل آمن وتشفير تام في نفس اللحظة تلقائياً، لمنع أي سرقة أو تداول غير مصرح به للمواد." 
                          : "🛡️ We will connect your real web domain with a dedicated mail dispatcher sending secure receipts with direct access keys to prevent material piracy."}
                      </p>
                    </div>
                  </div>

                  {/* Payment selection */}
                  {activePaymentMethods.length > 0 && (
                    <div>
                      <label className="block text-[10px] font-black text-slate-500 dark:text-slate-400 mb-2">{t.paymentMethodLabel}</label>
                      <div className="grid grid-cols-3 gap-2">
                        {activePaymentMethods.includes("Credit Card") && (
                          <button
                            type="button"
                            onClick={() => setPaymentMethod("Credit Card")}
                            className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-[10px] font-black transition-all cursor-pointer touch-press-action ${
                              paymentMethod === "Credit Card"
                                ? "bg-blue-600/10 border-blue-500 text-blue-600 dark:text-blue-400 shadow-md"
                                : "border-white/20 dark:border-slate-800/40 text-slate-600 dark:text-slate-400 bg-white/40 dark:bg-slate-900/40"
                            }`}
                          >
                            <CreditCard className="h-4 w-4" />
                            <span>{isRtl ? "بطاقة دفع" : "Card"}</span>
                          </button>
                        )}
                        {activePaymentMethods.includes("PayPal") && (
                          <button
                            type="button"
                            onClick={() => setPaymentMethod("PayPal")}
                            className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-[10px] font-black transition-all cursor-pointer touch-press-action ${
                              paymentMethod === "PayPal"
                                ? "bg-blue-600/10 border-blue-500 text-blue-600 dark:text-blue-400 shadow-md"
                                : "border-white/20 dark:border-slate-800/40 text-slate-600 dark:text-slate-400 bg-white/40 dark:bg-slate-900/40"
                            }`}
                          >
                            <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400">PP</span>
                            <span>PayPal</span>
                          </button>
                        )}
                        {activePaymentMethods.includes("Apple Pay") && (
                          <button
                            type="button"
                            onClick={() => setPaymentMethod("Apple Pay")}
                            className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-[10px] font-black transition-all cursor-pointer touch-press-action ${
                              paymentMethod === "Apple Pay"
                                ? "bg-blue-600/10 border-blue-500 text-blue-600 dark:text-blue-400 shadow-md"
                                : "border-white/20 dark:border-slate-800/40 text-slate-600 dark:text-slate-400 bg-white/40 dark:bg-slate-900/40"
                            }`}
                          >
                            <Apple className="h-4 w-4" />
                            <span>Apple Pay</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Locked Simulation Badge */}
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-2.5 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    <p className="text-[10px] text-amber-700 dark:text-amber-400 leading-normal">
                      {isRtl 
                        ? "خيار دفع محاكي وتجريبي لتأكيد كفاءة الإرسال والأنظمة ونماذج الفواتير قبل الإطلاق الفعلي." 
                        : "Simulated payment loop triggered to verify system triggers and transaction email notifications ahead of official release."}
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full rounded-2xl bg-blue-600 text-white font-extrabold py-4 text-xs hover:bg-blue-500 disabled:opacity-50 transition-all cursor-pointer shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        <span>{t.processingPayment}</span>
                      </>
                    ) : (
                      <>
                        <span>{t.completePaymentBtn}</span>
                        <span className="bg-white/20 px-2.5 py-0.5 rounded-md text-[10px] font-black">${finalAmount}</span>
                      </>
                    )}
                  </button>
                </form>

              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
