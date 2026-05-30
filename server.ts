import express, { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { Category, Course, Coupon, Transaction, RegisteredUser, Review } from "./src/types";

const PORT = Number(process.env.PORT) || 3000;
const DB_FILE = path.join(process.cwd(), "db_sim.json");

// Helper interface for our simulated database state
interface MockDB {
  courses: Course[];
  coupons: Coupon[];
  transactions: Transaction[];
  users: RegisteredUser[];
  reviews: Review[];
  sentCampaigns: { subject: string; content: string; date: string; recipientCount: number }[];
  settings?: any;
}

// Initial Mock Datasets
const defaultCourses: Course[] = [
  {
    id: "course-time-mgmt",
    titleAr: "إتقان إدارة الوقت وهندسة الإنتاجية الشخصية التنفيذية",
    titleEn: "Executive Time Management & Peak Productivity Masterclass",
    descriptionAr: "احترف أساليب التخطيط الذكي، هندسة العادات اليومية، قياس المنجزات الشخصية وتطهير وقتك من المشتتات.",
    descriptionEn: "Master cognitive time scheduling, habits architecture, executive energy mapping, and distraction-free deep work layouts.",
    longDescriptionAr: "الوقت هو أصلك الثمين الوحيد. هذا البرنامج التدريبي المتميز يسعى لبناء أنماط فعالة لإدارة وقتك وتصفيته بالكامل من المهددات والمشتتات. ستتعلم نظريات دقيقة وتطبيقية مثل مصفوفة أيزنهاور المتطورة، وقاعدة التخطيط الثلاثي الرشيق، وكيفية تنظيم طاقتك الكلية والإدراكية للحصول على إنتاجية توازي 10 أضعاف العمل المشتت وبأقل مجهود يذكر.",
    longDescriptionEn: "Time is your only truly scarce currency. This executive-level program re-engineers your daily lifestyle. Discover highly mathematical time-boxing models, task prioritization systems (Advanced Eisenhower Matrix, ABCDE scheduling), flow-state design, and active mitigation of chronic digital distraction to scale your career outcomes by 10x.",
    instructorAr: "البروفيسور عبدالمحسن الحربي",
    instructorEn: "Prof. Abdulmohsen Al-Harbi",
    price: 119,
    image: "https://images.unsplash.com/photo-1508962914676-134849a727f0?q=80&w=600&auto=format&fit=crop",
    category: Category.TimeManagement,
    featuresAr: [
      "تطبيقات تفاعلية لجدولة المهام ومراقبة الوقت اليومي",
      "أوراق عمل تنزيلية ومذكرات تتبع الإنتاجية الشخصية",
      "شهادة معتمدة دولياً في الكفاءة الإدارية وإجازة الأعمال",
      "دخول حصري لمجتمع السادة والرواد لتبادل الخبرات"
    ],
    featuresEn: [
      "Interactive widgets for tracking calendars and daily velocity",
      "High-fidelity downloadable templates and priority planners",
      "Globally recognized certification in Administrative Efficiency",
      "Exclusive lifetime access to the elite peer growth community"
    ],
    syllabusAr: [
      "فلسفة الزمن وعلم السلوك والإنجاز البشري وعلم اتخاذ القرار",
      "تقنيات الجدولة الزمنية والمحاذاة التلقائية لأهداف ريادة الأعمال",
      "أدوات تسيير الأجندة الرقمية وتصميم بيئة عمل مريحة خالية من التشتيت",
      "منهجية الفوز بالصباح وإدارة الأسبوع ومراجعة المحاذاة الدورية"
    ],
    syllabusEn: [
      "The philosophy of time, cognitive behavior, and executive selection",
      "Time budgeting methodologies and alignment with business targets",
      "Digital agenda tracking tools and setting up focused work environments",
      "Morning mastery protocols, calendar blocking, and weekly retro audits"
    ],
    durationAr: "28 ساعة",
    durationEn: "28 Hours",
    languageAr: "العربية",
    languageEn: "Arabic & English",
    rating: 4.95,
    reviewsCount: 145
  },
  {
    id: "course-energy-focus",
    titleAr: "جسر الأداء الفائق والتركيز العميق وتخطيط العادات الكبرى",
    titleEn: "Peak Human Performance, Deep Focus & Habits Re-Engineering",
    descriptionAr: "ادخل في مرحلة التركيز المطلق كلياً، وتحكم في دورة طاقتك الشخصية، وصمم روتينك اليومي المقاوم للفوضى.",
    descriptionEn: "Enter deep creative flow state, optimize circadian energy rhythms, and code high-impact daily routines.",
    longDescriptionAr: "إن عدم القدرة على الحفاظ على التركيز هو الثقب الأسود الذي يبتلع ساعات يومك. في هذا الكوس المتقدم، ستنتقل برحلة علمية ونفسية ملهمة لتفكيك ميكانيكية التركيز البشري وعلم الأعصاب الخاص به. ستتعلم كيف تهيئ عقلك للدخول الفوري في الـ Flow State، وكيف تعيد تهيئة هاتفك وجهازك الحاسوبي ليكونوا في خدمتك وليس لتشتيتك، وكيف تشيد عادات راسخة تدوم لسنوات وتدير بها نموك المهني بمنتهى الانضباط.",
    longDescriptionEn: "The inability to lock focus is the gravity well dragging down your absolute potential. In this neuro-backed design program, learn the cellular mechanics of human concentration and behavioral loops. Discover how to prime your cognitive faculties for seamless deep work entries, redesign your computer/phone interfaces into focus sanctuaries, and deploy long-term self-sustaining execution systems.",
    instructorAr: "الدكتور رائد العنزي",
    instructorEn: "Dr. Raed Al-Anazi",
    price: 89,
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop",
    category: Category.DeepFocus,
    featuresAr: [
      "أكثر من 18 تمريناً عملياً لزيادة التركيز وتصفية الذهن",
      "خرائط ذهنية مفصلة لاستراتيجيات مواجهة ملهيات الهاتف",
      "جلسات تتبع أسبوعية تفاعلية مع الدكتور وفريق المحتوى",
      "شهادة متميزة تثبت تقدمك وانضباطك المهني"
    ],
    featuresEn: [
      "Over 18 practical cognitive drills for intense mindfulness",
      "Bespoke mindmaps to dismantle phone screen time addiction",
      "Direct live support and coaching audits on progress trackers",
      "Stately completion certificate representing your focused commitment"
    ],
    syllabusAr: [
      "كيمياء الدماغ وعلم الدوبامين: فك لغز الرغبة بالتشتت الفوري",
      "تكتيك 'مساحة العمل المقدسة' – التأسيس المادي لبيئة التركيز",
      "صناعة الروتينات الصباحية والمسائية وتفادي الإجهاد الذهني المتتابع",
      "استراتيجية البتر الرقمي وحظر الإخطارات واستعادة قيادة يومك"
    ],
    syllabusEn: [
      "Brain neuro-circuits, dopamine spikes, and the distraction reflex",
      "The 'focused sanctuary' protocol: Material workspace conditioning",
      "Morning and evening behavioral structures to offset executive fatigue",
      "Digital detox techniques: Restricting notifications to win back control"
    ],
    durationAr: "16 ساعة",
    durationEn: "16 Hours",
    languageAr: "العربية",
    languageEn: "Arabic",
    rating: 4.88,
    reviewsCount: 98
  },
  {
    id: "course-self-discipline",
    titleAr: "قوانين الانضباط الذاتي وبناء قوة الإرادة الحديدية",
    titleEn: "Laws of Self-Discipline & Unshakable Willpower",
    descriptionAr: "المستند العلمي المتكامل لمحاربة التسويف كلياً، وبناء مرونة نفسية وعادات يومية فائقة الالتزام.",
    descriptionEn: "Dismantle chronic procrastination, foster premium psychological resilience, and design high-commitment behaviors.",
    longDescriptionAr: "الانضباط الذاتي هو الجسر الفعلي بين صياغة أهدافك والوصول الحقيقي إليها. يعلمك هذا الكورس التدريبي المتقدم القواعد التطبيقية لزيادة قوة إرادتك بمقدار 5 أضعاف بالاعتماد على دراسات علم النفس السلوكي والتحفيز الذاتي العصبي. ستتعلم كيف تبرمج ذاتك وتتخلص من التكاسل الفوري والنفور من المذاكرة والمشاريع الثقيلة، وكيف تحافظ على التزام صلب يدوم لسنوات حتى في أصعب تقلباتك الحياتية والعائلية.",
    longDescriptionEn: "Self-discipline is the physical highway connecting your blueprints with execution. This intensive course teaches you scientific systems to multiply your willpower by 5x using modern neuroscience and behavioral psychology indicators. Break out of procrastination patterns, overcome cognitive resistance to challenging workloads, and establish a bulletproof routine that endures regardless of external life perturbations.",
    instructorAr: "الدكتور عبدالله بن خليفة",
    instructorEn: "Dr. Abdullah Bin Khalifa",
    price: 129,
    image: "https://images.unsplash.com/photo-1447069387593-a5de0862481e?q=80&w=600&auto=format&fit=crop",
    category: Category.SelfDiscipline,
    featuresAr: [
      "تمارين عملية مخصصة لكبح جموح الرغبات المشتتة وتأجيل اللذة",
      "تحدي الانضباط الذاتي لمدته 30 يوماً متتابعاً لمراقبة المنجزات",
      "أدوات تتبع ومقاييس جودة العادات اليومية وتصميم اليوم الممتع",
      "جلسات تواصل ومراجعة جماعية شهرياً مع الدكتور"
    ],
    featuresEn: [
      "Interactive behavioral drills to curb instant gratification defaults",
      "A 30-day habits and willpower streak building challenge dashboard",
      "Fully printable worksheets and priority maps for habit pacing",
      "Monthly sync and evaluation checkups directly with the physician"
    ],
    syllabusAr: [
      "علم الانضباط: كيف تجاهد التسويف والمماطلة من منظور الأعصاب والفسيولوجيا",
      "إستراتيجية 'تأجيل الاستجابة' السلوكية لمواجهة رغبة اللهو العبثي",
      "هندسة البداية السريعة وقاعدة الـ 5 ثوان والخطوة الصفرية الصارمة",
      "المثابرة الذهنية والتعامل الذكي مع الفشل وإعادة تهيئة بيئة القرار"
    ],
    syllabusEn: [
      "The neurology of self-regulation and beating executive function delays",
      "Deliberate response pauses to deactivate instant-pleasure cravings",
      "Micro-starts protocols: Utilizing physical triggers to launch deep workflows",
      "Mental stamina, dynamic recovery from failure, and reasserting control"
    ],
    durationAr: "20 ساعة",
    durationEn: "20 Hours",
    languageAr: "العربية والإنجليزية",
    languageEn: "Arabic & English",
    rating: 4.93,
    reviewsCount: 122
  },
  {
    id: "course-overcoming-procrastination",
    titleAr: "دبلوم التغلب الاحترافي على المماطلة وتطوير عقلية الإنجاز",
    titleEn: "Professional Overcoming Procrastination & Achievement Mindset",
    descriptionAr: "العلاجات التطبيقية لإفرازات الدوبامين الزائفة واستبدالها بنظام كفاءة وإنتاجية شخصية متكامل.",
    descriptionEn: "Harness clinical systems to neutralize daily procrastination, structure clean schedules, and build focus.",
    longDescriptionAr: "المماطلة ليست دليلاً على كسل الشخص، بل هي آلية دماغية للتعامل مع مشاعر القلق والخوف والضغط النفسي المصاحب للمهام الضخمة. يعالج هذا البرنامج التدريبي الأسباب العميقة خلف المماطلة ويقدم لك تكتيكات فورية لتبسيط المهام وتنظيم وقتك الشخصي والعملي لتغدو شخصاً حاسماً، ينهي أعماله قبل مواعيدها بهدوء وسلاسة.",
    longDescriptionEn: "Procrastination is often not a choice of laziness, but a cognitive defense loop to manage stress and anxiety centered around massive goals. This masterclass targets the neuro-emotional triggers of resistance, equipping you with robust execution structures, micro-task partitioning models, and immediate schedule stabilizers to transform you into a decisive peak performer.",
    instructorAr: "الأخصائي ياسر المطيري",
    instructorEn: "Specialist Yasser Al-Mutairi",
    price: 95,
    image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=600&auto=format&fit=crop",
    category: Category.PersonalGrowth,
    featuresAr: [
      "اختبارات تقييم مستوى وأنماط المماطلة الشخصية الستة وتفسيرها",
      "أوراق تخطيط 'مصفوفة الرغبة ومسار القرار' الحصرية الميسرة",
      "خرائط ذهنية وتنبيهات أوتوماتيكية مبرمجة لليوم الإنتاجي السليم",
      "شهادة مهنية في إدارة المشاعر الموجهة للعمل وتفوق المهام"
    ],
    featuresEn: [
      "Diagnostic audits assessing your procrastination subtype profile",
      "Exclusive downloadable templates for commitment pacing and willpower",
      "Step-by-step mental loops and interactive routine flow maps",
      "Stately professional developer certificate in task alignment and metrics"
    ],
    syllabusAr: [
      "تشريح المماطلة: الأبعاد النفسية والفسيولوجية للهروب المؤقت",
      "صناعة المهام المجهرية 'Micro-Slicing' للتغلب على رهبة البدايات",
      "تقنية الفوطة والطماطم المتطورة وإدارة ترويض انتباه العقول المشتتة",
      "كيف تصنع نظام حوافز داخلي يغنيك كلياً عن الاعتماد الكولونيالي للتحفيز الخارجي"
    ],
    syllabusEn: [
      "Anatomy of delay loops: Neuro-biological processes of mental escapes",
      "Micro-Slicing workflows: Restructuring daunting projects into easy actions",
      "Advanced focus gating techniques and taming hyper-active attention spans",
      "Establishing internal motivation loops to trigger autonomous drive"
    ],
    durationAr: "15 ساعة",
    durationEn: "15 Hours",
    languageAr: "العربية الشائقة",
    languageEn: "Arabic with English terminologies",
    rating: 4.86,
    reviewsCount: 88
  },
  {
    id: "course-inperson-willpower",
    titleAr: "المعسكر الحضوري المكثف: هندسة الأيام والسيطرة على الذات",
    titleEn: "Intensive On-Site Camp: Daily Habits Architecture & Self-Command",
    descriptionAr: "دورة حضورية تفاعلية بالكامل لتدريب عملي، ومراجعة جداولك وهيكلة عاداتك وجهاً لوجه مع المدرب.",
    descriptionEn: "A premium 2-day on-site training workshop focusing on direct time scheduling audits, group productivity drills, and interactive feedback.",
    longDescriptionAr: "لحسم الصراعات الداخلية المتكررة وإبراء ذمتك مع الإنجاز، ندعوكم للانضمام إلى معسكر مدار الحضوري التدريبي بقاعاتنا المجهزة بالكامل. هذا ليس مجرد إلقاء، بل هو ورشة حضورية حتمية تضع فيها جدول أسبوعك، وهيكل عاداتك لعام ممتد، وفهم أساليب التركيز تحت إشراف مباشر وربط اجتماعي رائد مع زملاء وشبكة تنموية رائعة تشجعك على استدامة الإرادة الفولاذية.",
    longDescriptionEn: "Resolve chronic lifestyle imbalances in person. Join the elite Madaar Training Camp hosted at our physical training rooms. This fully offline, highly engaging 2-day masterclass guides you to blueprint your annual progress calendars, design physical workspaces resistant to devices, and run mock execution sprints with active feedback and direct peer support.",
    instructorAr: "المستشار هشام الهاشمي والبروفيسور عبدالمحسن الحربي",
    instructorEn: "Advisor Hisham Al-Hashemi & Prof. Abdulmohsen",
    price: 349,
    image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=600&auto=format&fit=crop",
    category: Category.InPerson,
    featuresAr: [
      "حضور فعلي يومين كاملين بقاعات الأكاديمية الفاخرة شامل الضيافة",
      "جلسات تخطيط وتوزيع مهام ثنائية وجماعية مع تدقيق مباشر من المستشار",
      "حقيبة ورقية حصرية مجهزة كلياً بأدوات مادية ومذكرات انضباط فاخرة",
      "شهادة معتمدة مختومة حضورياً وفرصة للانضمام لفريق الخبراء"
    ],
    featuresEn: [
      "2 full days of on-site intense sessions in deluxe corporate suites",
      "1-on-1 personalized schedule auditing to iron out efficiency bottlenecks",
      "A stately physical planner toolkit, execution calendars, and leather journals",
      "Official Physical Stamped Certificate from the Registry Board"
    ],
    syllabusAr: [
      "الاستقبال والافتتاح الفكري وتفكيك الأماني والانفعالات المرتجلة لقوى التركيز",
      "العيادة الحية: جلسات تشخيص وتعديل خطايا إدارة الوقت الفردية لكل مشترك",
      "ورشة التأسيس المادي: تحويل المشتتات والبيئة المحيطة لأدوات إنجاز وصدم الأفكار",
      "العقيدة العملية: كتابة وصياغة وثيقة الالتزام الشخصي الخماسية وبناء مجتمعات الدعم"
    ],
    syllabusEn: [
      "Arrival, setup, and deconstruction of cognitive myths holding back focus",
      "The Schedule Audit Clinic: 1-on-1 evaluation of daily time leaks with peer reviews",
      "Workspace engineering workshop: Designing offline layouts for severe productivity",
      "The Covenant of Action: Draft and seal your 5-point action manifesto"
    ],
    durationAr: "يومين حضورين (18 ساعة عملي)",
    durationEn: "2 Days On-site (18 hours practical labs)",
    languageAr: "العربية وجهاً لوجه",
    languageEn: "Arabic In-Person",
    rating: 4.98,
    reviewsCount: 162
  },
  {
    id: "course-executive-control",
    titleAr: "إدارة الأولويات الاستراتيجية وصناعة القرارات الرشيدة للمديرين",
    titleEn: "Strategic Priority Mapping & Mindful Decision Models for Executives",
    descriptionAr: "فلترة المهام الكبرى وإدارتها بكفاءة لتخفيف ضغط العمل ومنع الاحتراق النفسي والوظيفي.",
    descriptionEn: "Sort key initiatives, optimize time allocations, and build psychological pathways to offset executive burnout.",
    longDescriptionAr: "كلما ارتفعت المسؤولية المهنية، تزايدت المهام والمسؤوليات والتنقلات بصورة تشتت التركيز وتؤدي للاحتراق التدريجي. هذا البرنامج الموجه للمدراء التنفيذيين، المستشارين والرواد يعلمك كيفية فرز الأولويات، وتفويض الأعباء بذكاء من خلال مصفوفات اتخاذ القرار السليم، وصناعة حدود صارمة تحمي طاقتك الإدراكية واستقرارك الذهني لتقود بنمو وثبات.",
    longDescriptionEn: "As you climb the leadership ladder, incoming decisions and urgent requests can dilute your true focus. This elite administrative syllabus teaches senior managers, advisors, and corporate leaders how to apply high-fidelity sorting matrices, delegate effectively, and define boundaries to safeguard mental reserves, prevent burnout, and command businesses with calm vision.",
    instructorAr: "الدكتور يوسف الكندري",
    instructorEn: "Dr. Yousif Al-Kandari",
    price: 189,
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=600&auto=format&fit=crop",
    category: Category.PersonalGrowth,
    featuresAr: [
      "دراسة حالات إعتاق وموازنة وقت حقيقية لكبار المدراء في وادي السيليكون",
      "أوراق تخطيط استراتيجية وأدوات التفويض الرشيق للموظفين والوكلاء",
      "تنبيهات واستشارات دورية إلكترونية لمراقبة الالتزام ومؤشرات النمو",
      "شهادة متميزة عالية التأثير في الإدارة الاستراتيجية الشخصية"
    ],
    featuresEn: [
      "In-depth analysis of how elite executives design focus-oriented schedules",
      "Interactive templates for active delegation, automation, and core focus sorting",
      "Personalized tracking sheets to measure alignment with strategic priorities",
      "Stately leadership certificate in Personal Strategic Administration"
    ],
    syllabusAr: [
      "فخ الانشغال الوثوقي وجدلية الفوز بالمبادرات الاستراتيجية العميقة",
      "مصفوفة 'مورجان' المتطورة لتسليط الضوء على الأنشطة ذات التأثير العشري",
      "علم النفس القيادي وتجنب تشتيت الانتباه وتحصين الإجازات السنوية",
      "التطبيق العملي للتفويض الرشيق ومراقبة مستويات الضغط النفسي الذاتي"
    ],
    syllabusEn: [
      "The busy-ness trap: Differentiating high-impact initiatives from active noise",
      "The Morgan Priority Grid for scaling high-leverage organizational habits",
      "Leadership psychology: Securing time blocks and establishing deep weekends",
      "Operationalizing delegation frameworks and proactive monitoring of stress metrics"
    ],
    durationAr: "24 ساعة",
    durationEn: "24 Hours",
    languageAr: "العربية الفصحى مع مصطلحات إدارية عالمية",
    languageEn: "Arabic with English corporate terminology",
    rating: 4.91,
    reviewsCount: 115
  }
];

const defaultCoupons: Coupon[] = [
  {
    code: "AFAQ50",
    discountPercentage: 50,
    expiryDate: "2026-12-31",
    isActive: true,
    descriptionAr: "خصم خاص 50% على جميع الكورسات بمناسبة التأسيس",
    descriptionEn: "Special founders discount. Get 50% off all catalog courses!"
  },
  {
    code: "WELCOME10",
    discountPercentage: 10,
    expiryDate: "2026-11-30",
    isActive: true,
    descriptionAr: "عرض ترحيبي للطلاب الجدد بخصم 10% على السعر الإجمالي",
    descriptionEn: "Welcome coupon for new students. Receive 10% off entire order!"
  },
  {
    code: "LIMITLESS",
    discountPercentage: 30,
    expiryDate: "2026-07-01",
    isActive: true,
    descriptionAr: "كوبون تسويقي محدود المدة بخصم 30%",
    descriptionEn: "Limited validity campaign. Activate 30% reduction instantly!"
  }
];

const defaultReviews: Review[] = [
  {
    id: "rev-1",
    courseId: "course-1",
    userName: "عبدالرحمن الشمري",
    userEmail: "abood@example.com",
    rating: 5,
    comment: "هذا الكورس غير طريقتي بالكامل في برمجة البوتات والتعامل مع الذكاء الاصطناعي.. الشرح رائع ومبسط ومباشر!",
    date: "2026-05-15"
  },
  {
    id: "rev-2",
    courseId: "course-1",
    userName: "Sarah Smith",
    userEmail: "sarah.s@test.com",
    rating: 4,
    comment: "Extremely informative and extremely detailed. Applied prompts are golden and actual agents work flawlessly.",
    date: "2026-05-20"
  },
  {
    id: "rev-3",
    courseId: "course-2",
    userName: "فيصل الحربي",
    userEmail: "faisal@example.com",
    rating: 5,
    comment: "أفضل كورس عربي على الإطلاق لتطوير الويب الكامل. دقة الشرح والاهتمام بجودة الكود وتأمين السيرفر رائع جداً.",
    date: "2026-05-24"
  }
];

const defaultUsers: RegisteredUser[] = [
  { email: "hussainbanijamra@gmail.com", name: "Hussain Al-Bani", joinedAt: "2026-05-01", purchasedCourseIds: ["course-1", "course-2"] },
  { email: "ali.ahmed@example.com", name: "علي أحمد", joinedAt: "2026-05-10", purchasedCourseIds: ["course-3"] },
  { email: "maryam@gmail.com", name: "مريم عبد الله", joinedAt: "2026-05-21", purchasedCourseIds: [] }
];

const defaultTransactions: Transaction[] = [
  {
    id: "trans-001",
    userEmail: "hussainbanijamra@gmail.com",
    userName: "Hussain Al-Bani",
    courseIds: ["course-1", "course-2"],
    originalAmount: 348,
    discountAmount: 174,
    finalAmount: 174,
    couponCodeUsed: "AFAQ50",
    paymentMethod: "Credit Card",
    date: "2026-05-05",
    status: "Completed"
  },
  {
    id: "trans-002",
    userEmail: "ali.ahmed@example.com",
    userName: "علي أحمد",
    courseIds: ["course-3"],
    originalAmount: 99,
    discountAmount: 0,
    finalAmount: 99,
    paymentMethod: "Apple Pay",
    date: "2026-05-18",
    status: "Completed"
  }
];

const defaultCampaigns = [
  {
    subject: "🔥 انطلاقة كورس جديد: الذكاء الاصطناعي الشامل!",
    content: "مرحباً طلابنا الأوفياء، يسعدنا أن نعلن عن تدشين الكورس الأقوى في الشرق الأوسط لهندسة الذكاء والوكلاء البرمجية المستقلة بخصم هائل لمدة أسبوع فقط. بادر بالتسجيل الآن وارتق بمستقبلك المهني!",
    date: "2026-05-25",
    recipientCount: 3
  }
];

// Load or Setup DB simulating system
function loadDB(): MockDB {
  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(content);
    } catch (e) {
      console.error("Error reading database fallback state. Resetting state.", e);
    }
  }
  const db: MockDB = {
    courses: defaultCourses,
    coupons: defaultCoupons,
    transactions: defaultTransactions,
    users: defaultUsers,
    reviews: defaultReviews,
    sentCampaigns: defaultCampaigns
  };
  saveDB(db);
  return db;
}

function saveDB(db: MockDB) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing simulated fallback database onto workspace path:", e);
  }
}

// Instantiate internal Express server middleware
async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize and load persistent system database content
  let db_state = loadDB();

  // Root Server API Health and State
  app.get("/api/health", (req, res) => {
    res.json({ status: "online", time: new Date().toISOString() });
  });

  // ---------------------------------------------
  // COURSE ENDPOINTS
  // ---------------------------------------------
  
  // GET: All Courses
  app.get("/api/courses", (req: Request, res: Response) => {
    res.json(db_state.courses);
  });

  // POST: Add new course (Secret Admin)
  app.post("/api/courses", (req: Request, res: Response) => {
    const newCourse: Course = {
      id: "course-" + Math.floor(Math.random() * 1000000),
      rating: 5.0,
      reviewsCount: 0,
      ...req.body
    };

    if (!newCourse.titleAr || !newCourse.titleEn || !newCourse.price) {
       res.status(400).json({ error: "Missing required core parameters: titleAr, titleEn, price are requested." });
       return;
    }

    db_state.courses.push(newCourse);
    saveDB(db_state);
    res.status(201).json(newCourse);
  });

  // PUT: Update exciting course
  app.put("/api/courses/:id", (req: Request, res: Response) => {
    const { id } = req.params;
    const index = db_state.courses.findIndex(c => c.id === id);

    if (index === -1) {
       res.status(404).json({ error: "No course found targeting this specific key ID." });
       return;
    }

    db_state.courses[index] = {
      ...db_state.courses[index],
      ...req.body
    };
    saveDB(db_state);
    res.json(db_state.courses[index]);
  });

  // DELETE: Remove course
  app.delete("/api/courses/:id", (req: Request, res: Response) => {
    const { id } = req.params;
    const startCount = db_state.courses.length;
    db_state.courses = db_state.courses.filter(c => c.id !== id);

    if (db_state.courses.length === startCount) {
       res.status(404).json({ error: "No course matches this lookup ID to remove." });
       return;
    }

    saveDB(db_state);
    res.json({ message: "Course was removed safely from the catalog.", success: true });
  });

  // ---------------------------------------------
  // REVIEWS ENDPOINTS
  // ---------------------------------------------

  // GET: All Reviews
  app.get("/api/reviews", (req: Request, res: Response) => {
    res.json(db_state.reviews);
  });

  // POST: Submit review
  app.post("/api/reviews", (req: Request, res: Response) => {
    const { courseId, userName, userEmail, rating, comment } = req.body;
    if (!courseId || !userName || !userEmail || !rating || !comment) {
       res.status(400).json({ error: "Incomplete details. Provide courseId, userName, userEmail, rating, and comment text." });
       return;
    }

    const newReview: Review = {
      id: "rev-" + Math.floor(Math.random() * 1000000),
      courseId,
      userName,
      userEmail,
      rating: Number(rating),
      comment,
      date: new Date().toISOString().split("T")[0]
    };

    db_state.reviews.unshift(newReview);

    // Dynamic updating rating and counts on the course object itself as real integration
    const courseIndex = db_state.courses.findIndex(c => c.id === courseId);
    if (courseIndex !== -1) {
      const course = db_state.courses[courseIndex];
      const matchingReviews = db_state.reviews.filter(r => r.courseId === courseId);
      const avgRating = matchingReviews.reduce((sum, r) => sum + r.rating, 0) / matchingReviews.length;
      course.rating = parseFloat(avgRating.toFixed(1));
      course.reviewsCount = matchingReviews.length;
    }

    saveDB(db_state);
    res.status(201).json(newReview);
  });

  // DELETE: Delete review (Secret Admin UI)
  app.delete("/api/reviews/:id", (req: Request, res: Response) => {
    const { id } = req.params;
    const reviewToDelete = db_state.reviews.find(r => r.id === id);
    if (!reviewToDelete) {
       res.status(404).json({ error: "Review not found" });
       return;
    }

    db_state.reviews = db_state.reviews.filter(r => r.id !== id);

    // Sync course rating metrics as well after deletion
    const courseIndex = db_state.courses.findIndex(c => c.id === reviewToDelete.courseId);
    if (courseIndex !== -1) {
      const course = db_state.courses[courseIndex];
      const matchingReviews = db_state.reviews.filter(r => r.courseId === course.id);
      if (matchingReviews.length > 0) {
        const avgRating = matchingReviews.reduce((sum, r) => sum + r.rating, 0) / matchingReviews.length;
        course.rating = parseFloat(avgRating.toFixed(1));
        course.reviewsCount = matchingReviews.length;
      } else {
        course.rating = 5.0;
        course.reviewsCount = 0;
      }
    }

    saveDB(db_state);
    res.json({ success: true, message: "Review deleted successfully and catalog average was synced." });
  });

  // ---------------------------------------------
  // COUPON ENDPOINTS
  // ---------------------------------------------

  app.get("/api/coupons", (req: Request, res: Response) => {
    res.json(db_state.coupons);
  });

  app.post("/api/coupons", (req: Request, res: Response) => {
    const { code, discountPercentage, expiryDate, descriptionAr, descriptionEn } = req.body;
    if (!code || !discountPercentage || !expiryDate) {
       res.status(400).json({ error: "Please enter code, discountPercentage, and expiryDate." });
       return;
    }

    // Check duplicate
    const uppercaseCode = code.toUpperCase().trim();
    if (db_state.coupons.some(c => c.code === uppercaseCode)) {
       res.status(400).json({ error: "Coupon code has already been registered." });
       return;
    }

    const newCoupon: Coupon = {
      code: uppercaseCode,
      discountPercentage: Number(discountPercentage),
      expiryDate,
      isActive: true,
      descriptionAr: descriptionAr || `خصم بقيمة ${discountPercentage}%`,
      descriptionEn: descriptionEn || `Special code for ${discountPercentage}% discount`
    };

    db_state.coupons.push(newCoupon);
    saveDB(db_state);
    res.status(201).json(newCoupon);
  });

  app.put("/api/coupons/:code", (req: Request, res: Response) => {
    const code = req.params.code.toUpperCase();
    const index = db_state.coupons.findIndex(c => c.code === code);
    if (index === -1) {
       res.status(404).json({ error: "No such coupon found" });
       return;
    }

    db_state.coupons[index] = {
      ...db_state.coupons[index],
      ...req.body
    };
    saveDB(db_state);
    res.json(db_state.coupons[index]);
  });

  app.delete("/api/coupons/:code", (req: Request, res: Response) => {
    const code = req.params.code.toUpperCase();
    db_state.coupons = db_state.coupons.filter(c => c.code !== code);
    saveDB(db_state);
    res.json({ success: true, message: "Coupon deleted successfully." });
  });

  // ---------------------------------------------
  // USER ACCOUNTS / LEADS DATABASE
  // ---------------------------------------------

  app.get("/api/users", (req: Request, res: Response) => {
    res.json(db_state.users);
  });

  app.post("/api/users/register", (req: Request, res: Response) => {
    const { email, name } = req.body;
    if (!email || !name) {
       res.status(400).json({ error: "Email and name must both be configured." });
       return;
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = db_state.users.find(u => u.email === normalizedEmail);

    if (existingUser) {
      res.json(existingUser);
      return;
    }

    const newUser: RegisteredUser = {
      email: normalizedEmail,
      name: name.trim(),
      joinedAt: new Date().toISOString().split("T")[0],
      purchasedCourseIds: []
    };

    db_state.users.push(newUser);
    saveDB(db_state);
    res.status(201).json(newUser);
  });

  // ---------------------------------------------
  // SIMULATED TRANSACTIONS AND FAKE EMAILS
  // ---------------------------------------------

  app.get("/api/sales", (req: Request, res: Response) => {
    res.json(db_state.transactions);
  });

  // Purchase Execution & simulated automatic receipt email
  app.post("/api/transactions", (req: Request, res: Response) => {
    const { userEmail, userName, courseIds, originalAmount, discountAmount, finalAmount, couponCodeUsed, paymentMethod } = req.body;

    if (!userEmail || !courseIds || courseIds.length === 0 || finalAmount === undefined) {
       res.status(400).json({ error: "Transaction payload lacks essential information such as email, items or amount." });
       return;
    }

    const normalizedEmail = userEmail.toLowerCase().trim();
    const txId = "trans-" + Math.floor(Math.random() * 10000000);

    const newTx: Transaction = {
      id: txId,
      userEmail: normalizedEmail,
      userName: userName || "Visitor",
      courseIds,
      originalAmount: Number(originalAmount),
      discountAmount: Number(discountAmount),
      finalAmount: Number(finalAmount),
      couponCodeUsed,
      paymentMethod: paymentMethod || "Mock Wallet",
      date: new Date().toISOString().split("T")[0],
      status: "Completed"
    };

    // 1. Save Transaction to state lists
    db_state.transactions.unshift(newTx);

    // 2. Add or sync the registered user database base
    const userIndex = db_state.users.findIndex(u => u.email === normalizedEmail);
    if (userIndex !== -1) {
      // User exists, append newly purchased items avoiding repetition
      const uniqueIds = Array.from(new Set([...db_state.users[userIndex].purchasedCourseIds, ...courseIds]));
      db_state.users[userIndex].purchasedCourseIds = uniqueIds;
      if (!db_state.users[userIndex].name && userName) {
        db_state.users[userIndex].name = userName;
      }
    } else {
      // Store user
      db_state.users.push({
        email: normalizedEmail,
        name: userName || "Student",
        joinedAt: new Date().toISOString().split("T")[0],
        purchasedCourseIds: courseIds
      });
    }

    saveDB(db_state);

    // 3. Prepare visual mock order confirmation structure representing email notification triggered immediately
    const purchasedCourses = db_state.courses.filter(c => courseIds.includes(c.id));
    const coursesSummary = purchasedCourses.map(c => `• ${c.titleAr} / ${c.titleEn} ($${c.price})`).join("\n");
    const emailSubject = `🎓 تم تأكيد اشتراكك! مرحباً بك في أكاديمية مدار | Madaar Academy`;
    const emailHTMLPreview = `
      <div style="font-family: 'Inter', sans-serif, Arial; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; direction: rtl; text-align: right; background-color: #fbfbfc;">
        <h2 style="color: #0f172a; border-bottom: 2px solid #3b82f6; padding-bottom: 12px;">تهانينا، تم تأكيد تسجيلك بنجاح! 🎉</h2>
        <p>مرحباً <strong>${userName || 'طالبنا العزيز'}</strong>،</p>
        <p>نحن متحمسون جداً لانضمامك إلينا. تم بنجاح معالجة طلباً لتفعيل الكورسات التعليمية واشتراكك نشط الآن بالكامل متاح للدراسة!</p>
        
        <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0;">
          <h4 style="margin: 0 0 10px 0; color: #1e293b;">تفاصيل الفاتورة والطلب (#${txId}):</h4>
          <p style="margin: 4px 0; font-size: 14px;"><strong>الكورسات المشتراة:</strong></p>
          <pre style="margin: 4px 0; font-family: sans-serif; font-size: 14px; background: #f8fafc; padding: 10px; border-radius: 6px;">${coursesSummary}</pre>
          <p style="margin: 6px 0 4px 0; font-size: 14px;"><strong>طريقة الدفع:</strong> ${paymentMethod}</p>
          <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 12px 0;">
          <p style="margin: 4px 0; font-size: 15px; color: #1e3a8a;"><strong>المجموع النهائي المدفوع:</strong> $${finalAmount.toFixed(2)}</p>
        </div>
        
        <p style="font-size: 14px; color: #64748b;">سنرسل لك رابط دخول مجموعات الدعم والمناقشات وحضور المحاضرات المباشرة قريباً. بالتوفيق في مسيرتك العلمية والمهنية!</p>
        <p style="margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px; font-size: 12px; color: #94a3b8; text-align: center;">حقوق الطبع والنشر © 2026 أكاديمية مدار التعليمية. جميع الحقوق محفوظة.</p>
      </div>
    `;

    res.status(201).json({
      success: true,
      transaction: newTx,
      receiptEmailTriggered: {
        to: normalizedEmail,
        subject: emailSubject,
        html: emailHTMLPreview
      }
    });
  });

  // ---------------------------------------------
  // MARKETING BULK EMAILS SIMULATION
  // ---------------------------------------------

  app.post("/api/marketing/send-email", (req: Request, res: Response) => {
    const { subject, content } = req.body;
    if (!subject || !content) {
       res.status(400).json({ error: "Missing subject or content." });
       return;
    }

    const recipients = db_state.users.map(u => u.email);
    if (recipients.length === 0) {
       res.status(400).json({ error: "No users exist in the registered list to deliver emails." });
       return;
    }

    const campaign = {
      subject,
      content,
      date: new Date().toISOString().split("T")[0],
      recipientCount: recipients.length
    };

    db_state.sentCampaigns.unshift(campaign);
    saveDB(db_state);

    res.json({
      success: true,
      recipientsSent: recipients,
      message: `Successfully broadcasted campaign to ${recipients.length} registered students in database!`,
      deliveryLog: campaign
    });
  });

  // GET Sent campaigns list
  app.get("/api/marketing/sent-campaigns", (req: Request, res: Response) => {
    res.json(db_state.sentCampaigns || []);
  });

  // ---------------------------------------------
  // ANALYTICS AND METRICS GENERATOR
  // ---------------------------------------------

  app.get("/api/analytics", (req: Request, res: Response) => {
    const txs = db_state.transactions;
    const courses = db_state.courses;
    
    // Core KPIs
    const totalRevenue = txs.reduce((sum, t) => sum + t.finalAmount, 0);
    const originalPreDiscountTotal = txs.reduce((sum, t) => sum + t.originalAmount, 0);
    const totalDiscountGiven = txs.reduce((sum, t) => sum + t.discountAmount, 0);
    const totalTransactions = txs.length;
    const averageOrderValue = totalTransactions > 0 ? (totalRevenue / totalTransactions) : 0;
    
    // Enrollment distribution by category
    const categoryDistribution: { [key: string]: number } = {};
    for (const cat in Category) {
      categoryDistribution[cat] = 0;
    }

    // Dynamic sales tracking by course
    const courseSales: { [courseId: string]: { amount: number; salesCount: number } } = {};
    courses.forEach(c => {
      courseSales[c.id] = { amount: 0, salesCount: 0 };
    });

    txs.forEach(t => {
      t.courseIds.forEach(id => {
        const matchingCourse = courses.find(c => c.id === id);
        if (matchingCourse) {
          categoryDistribution[matchingCourse.category] = (categoryDistribution[matchingCourse.category] || 0) + 1;
        }
        if (courseSales[id]) {
          courseSales[id].salesCount += 1;
          // Approximate share of individual course final calculation
          const cPrice = matchingCourse ? matchingCourse.price : 100;
          courseSales[id].amount += cPrice;
        }
      });
    });

    // Formatting category data for custom charts
    const formattedCategories = Object.keys(categoryDistribution).map(key => ({
      name: key,
      arabicName: key === "Development" ? "تطوير ويب وبرمجة" : 
                  key === "Design" ? "تصميم وتجربة مستخدم" :
                  key === "Marketing" ? "تسويق رقمي" : 
                  key === "Cybersecurity" ? "أمن سيبراني" : "إدارة أعمال",
      count: categoryDistribution[key]
    }));

    // Dynamic growth history by date (last 7 recorded dates/purchases inside month)
    const dateSales: { [date: string]: number } = {};
    // Seed some dates if transactions list is light
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split("T")[0];
    }).reverse();

    last7Days.forEach(day => {
      dateSales[day] = 0;
    });

    txs.forEach(t => {
      if (dateSales[t.date] !== undefined) {
        dateSales[t.date] += t.finalAmount;
      } else {
        dateSales[t.date] = t.finalAmount;
      }
    });

    const growthHistory = Object.keys(dateSales).sort().map(d => ({
      date: d,
      renderedDate: d.split("-").slice(1).join("/"), 
      revenue: dateSales[d]
    }));

    res.json({
      totalRevenue,
      originalPreDiscountTotal,
      totalDiscountGiven,
      averageOrderValue,
      totalTransactions,
      totalUsers: db_state.users.length,
      categoryShare: formattedCategories,
      growthHistory,
      coursePerformances: Object.keys(courseSales).map(cid => {
        const c = courses.find(item => item.id == cid);
        return {
          id: cid,
          titleEn: c ? c.titleEn : cid,
          titleAr: c ? c.titleAr : cid,
          salesCount: courseSales[cid].salesCount,
          revenueGenerated: courseSales[cid].amount
        };
      })
    });
  });


  // ---------------------------------------------
  // ACADEMY SETTINGS ENDPOINTS - SECRET ADMIN
  // ---------------------------------------------
  app.get("/api/settings", (req: Request, res: Response) => {
    const settings = db_state.settings || {
      academyNameAr: "أكاديمية مدار",
      academyNameEn: "Madaar Academy",
      contactEmail: "contact@madaar.com",
      activePaymentMethods: ["Credit Card", "PayPal", "Apple Pay"],
      allowGuestReviews: true
    };
    res.json(settings);
  });

  app.put("/api/settings", (req: Request, res: Response) => {
    db_state.settings = {
      academyNameAr: req.body.academyNameAr || "أكاديمية مدار",
      academyNameEn: req.body.academyNameEn || "Madaar Academy",
      contactEmail: req.body.contactEmail || "contact@madaar.com",
      activePaymentMethods: req.body.activePaymentMethods || ["Credit Card", "PayPal", "Apple Pay"],
      allowGuestReviews: req.body.allowGuestReviews !== undefined ? req.body.allowGuestReviews : true
    };
    saveDB(db_state);
    res.json(db_state.settings);
  });

  // DB Seed Reset for Testing
  app.post("/api/admin/reset-db", (req: Request, res: Response) => {
    db_state = {
      courses: defaultCourses,
      coupons: defaultCoupons,
      transactions: defaultTransactions,
      users: defaultUsers,
      reviews: defaultReviews,
      sentCampaigns: defaultCampaigns,
      settings: {
        academyNameAr: "أكاديمية مدار",
        academyNameEn: "Madaar Academy",
        contactEmail: "contact@madaar.com",
        activePaymentMethods: ["Credit Card", "PayPal", "Apple Pay"],
        allowGuestReviews: true
      }
    };
    saveDB(db_state);
    res.json({ success: true, message: "Database re-seeded successfully." });
  });

  // ---------------------------------------------
  // VITE DEVELOPMENT AND PRODUCTION STATIC FALLBACKS
  // ---------------------------------------------

  if (process.env.NODE_ENV !== "production") {
    // Development routing using modern automatic asset reloads
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving statically bundled assets natively compiled under dist/ directory
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Fire listener on active reverse-proxy port
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[MADAR] Full-stack application online and running on port ${PORT}`);
  });
}

startServer();
