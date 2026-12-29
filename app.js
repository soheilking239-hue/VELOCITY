(() => {
  "use strict";

  const app = document.getElementById("app");
  const mainNav = document.getElementById("main-nav");
  const searchForm = document.getElementById("header-search");
  const searchInput = document.getElementById("global-search");
  const toastNode = document.getElementById("toast");
  const galleryModal = document.getElementById("gallery-modal");
  const languageKey = "velocity-language";
  const favoriteKey = "velocity-guest-favorites";
  const compareKey = "velocity-compare";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    language: localStorage.getItem(languageKey) === "fa" ? "fa" : "en",
    vehicles: [],
    articles: [],
    brands: [],
    user: null,
    favorites: new Set(readArray(favoriteKey)),
    compare: readArray(compareKey).slice(0, 3),
    route: "home",
    filter: { q: "", brand: "", minPrice: "", maxPrice: "", year: "", mileage: "", fuel: "", transmission: "", bodyStyle: "", condition: "", horsepower: "", country: "", sort: "featured", view: "grid", page: 1 },
    gallery: [],
    galleryIndex: 0,
    authMode: "login",
    adminTab: "overview",
    adminVehicles: [],
    adminInquiries: [],
    adminArticles: [],
    editingVehicle: null,
    editingArticle: null
  };
  let toastTimer;
  let routeSequence = 0;

  const translations = {
    en: {
      demoBanner: "Independent automotive journal & demo marketplace — listings are illustrative", learnMore: "Our approach ↗",
      home: "Home", discover: "Discover", brands: "Brands", compare: "Compare", journal: "Journal", about: "About", account: "Account",
      searchPlaceholder: "Search the collection", footerLine: "DRIVE BEYOND ORDINARY.", privacy: "Privacy", terms: "Terms", contact: "Contact", demoOnly: "Demonstration marketplace; sample inventory is not offered for sale.",
      curated: "CURATED AUTOMOTIVE COLLECTION / 2026", heroTitle: "NOT JUST A CAR.<br><span>A WAY OF LIFE.</span>",
      heroIntro: "Discover exceptional machines, remarkable engineering, and automotive design without compromise.",
      exploreCollection: "EXPLORE THE COLLECTION", discoverWorld: "DISCOVER OUR WORLD", heroLabel: "EDITORIAL SELECTION / 01",
      ticker: "DESIGN / PERFORMANCE / CRAFT / MOVEMENT /", featured: "Exceptional by nature.", featuredIntro: "A considered collection of remarkable machines. Every listing is demonstration content, not a live offer.",
      viewCollection: "View all vehicles ↗", details: "Explore vehicle", demo: "DEMO LISTING", featuredTag: "CURATED", lowKey: "EDITORIAL SELECTION",
      beautyEyebrow: "THE BEAUTY OF ENGINEERING", beautyTitle: "FORM WITH A POINT OF VIEW.", beautyBody: "Every line has a reason. Discover the ideas, materials and engineering decisions behind the world's most memorable machines.",
      madeTitle: "MADE TO<br>MOVE YOU.", madeBody: "A great drive is more than a destination. It is the feeling of a machine responding exactly when you ask.",
      beyondEyebrow: "BEYOND THE ORDINARY", beyondTitle: "Find your next perspective.", beyondBody: "From analogue icons to electric grand tourers, make room for a different kind of journey.",
      latestJournal: "The art of the drive.", journalIntro: "Stories about performance, design, technology and the people who bring it to life.",
      readStory: "Read story", editorial: "EDITORIAL", collection: "COLLECTION", ourWorld: "DISCOVER OUR WORLD",
      browseTitle: "Discover cars.", browseIntro: "Search a considered collection of performance, touring and everyday icons.", filters: "Refine the collection", clear: "Clear all",
      search: "Keyword or model", manufacturer: "Manufacturer", price: "Price (USD)", min: "Min", max: "Max", year: "Year from", mileage: "Mileage max", fuel: "Fuel", transmission: "Transmission", bodyStyle: "Body style", condition: "Condition", horsepower: "Horsepower min", country: "Location",
      any: "Any", apply: "Apply filters", results: "vehicles", sort: "Sort by", sortFeatured: "Curated", sortPriceAsc: "Price: low to high", sortPriceDesc: "Price: high to low", sortNewest: "Newest", sortMileage: "Lowest mileage",
      grid: "Grid view", list: "List view", removeFilter: "Remove filter", noResults: "No vehicles found", noResultsBody: "Try a different search or clear some filters.", previous: "Previous", next: "Next",
      yearLabel: "YEAR", mileageLabel: "MILEAGE", powerLabel: "POWER", fuelLabel: "FUEL", transmissionLabel: "TRANSMISSION", locationLabel: "LOCATION", conditionLabel: "CONDITION", bodyLabel: "BODY STYLE",
      priceOnRequest: "Price", demoNotice: "Demo inventory only. These vehicles are fictional sample listings and are not available for purchase. Images are editorial references, not verified photos of the listed vehicles.",
      compareAdd: "Compare", save: "Save", unsave: "Saved", compareLimit: "Comparison holds up to three vehicles.", compareEmpty: "Choose two or three vehicles to see their differences.",
      remove: "Remove", compareTitle: "Compare the details.", compareBody: "A side-by-side look at the details that shape the drive.", noCompare: "Your comparison is empty.", browseCars: "Browse the collection",
      favoritesTitle: "Your saved collection.", favoritesBody: "Machines you want to come back to.", favoritesEmpty: "No saved vehicles yet.", favoriteEmptyBody: "Keep the ones that make you look twice.",
      brandsTitle: "A world of marques.", brandsBody: "Independent editorial guide to makers whose ideas shape automotive culture.", brandCount: "sample listings", affiliation: "Independent guide. No manufacturer affiliation is implied.",
      aboutTitle: "Drive beyond ordinary.", aboutBody: "VELOCITY is an independent editorial concept for discovering the design, engineering and culture of exceptional automobiles.",
      principles: "What we believe", principleOne: "Curiosity first", principleOneBody: "We look beyond a badge to understand the choices that make a machine memorable.", principleTwo: "Clarity over hype", principleTwoBody: "Demo inventory is always identified. We never imply a car is actually for sale.", principleThree: "Respect the craft", principleThreeBody: "Our journal explores the people, materials and ideas behind thoughtful engineering.",
      journalTitle: "The VELOCITY journal.", journalBody: "A point of view on performance, design, technology, culture and the art of choosing well.",
      contactTitle: "Start a conversation.", contactBody: "Questions about the collection, editorial collaboration or a viewing? Send a note. Demo requests are stored securely for the administrator to review; no email is sent until a provider is configured.",
      name: "Full name", email: "Email address", phone: "Phone", countryField: "Country", preferredContact: "Preferred contact", emailContact: "Email", phoneContact: "Phone", inquiryType: "I'm interested in", generalInquiry: "General question", vehicleInquiry: "Vehicle information", viewingInquiry: "Schedule a viewing", callbackInquiry: "Request a callback", vehicleField: "Selected vehicle", preferredDate: "Preferred viewing date", message: "Message", description: "Description", startConversation: "Talk about a car, a story or an idea.", sendInquiry: "SEND INQUIRY", sending: "SENDING…", inquirySaved: "Your inquiry was saved for administrator review. Email delivery is not configured.", inquiryFailed: "The inquiry could not be saved. Please try again.",
      profile: "Profile", profileSaved: "Profile saved.", newPassword: "New password", currentPassword: "Current password", journalArticle: "Journal article", articleId: "Article slug", articleTitle: "Title", articleCategory: "Category", excerpt: "Excerpt", author: "Author", readingMinutes: "Reading time (minutes)", publishedDate: "Publication date", imagePath: "Local image path", publishedState: "Visible to readers", createArticle: "Create article", editArticle: "Edit article", articleSaved: "Article saved.", articleDeleted: "Article deleted.", noArticlesAdmin: "No journal articles yet.",
      signIn: "Sign in", createAccount: "Create account", password: "Password", passwordHint: "At least 12 characters", forgotPassword: "Forgot password?", recoveryUnavailable: "Password reset email is not configured. Contact the site administrator for account help.", welcomeBack: "Welcome back.", accountIntro: "Sign in to keep your saved collection and inquiry history together.", registerIntro: "Create an account to sync saved vehicles and follow your inquiries.", authError: "We couldn't complete sign in. Check your details and try again.", authSuccess: "You are signed in.", accountDashboard: "Your garage.", signOut: "Sign out", inquiries: "Inquiries", savedCars: "Saved vehicles", accountRequired: "Sign in to see your personal dashboard.", inquiryHistoryEmpty: "Your inquiry history is empty.",
      adminTitle: "Studio control.", adminIntro: "Inventory and customer inquiries are managed here.", adminOnly: "This area is only available to a signed-in administrator.", adminSignIn: "Sign in as administrator", adminOverview: "Overview", adminInventory: "Inventory", adminInquiries: "Inquiries", totalListings: "Total listings", publishedListings: "Published", totalInquiries: "Inquiries", newInquiries: "Needs review",
      addVehicle: "Add demonstration listing", editVehicle: "Edit listing", publish: "Publish", unpublish: "Unpublish", delete: "Delete", saveChanges: "Save changes", cancel: "Cancel", listingSaved: "Listing saved.", listingDeleted: "Listing deleted.", listingError: "Listing could not be saved.", status: "Status", internalNote: "Internal note", update: "Update", noInquiries: "No inquiries have been received.", noVehicles: "There are no listings yet.", adminDemoNote: "All catalogue entries are demo content. Never represent them as confirmed sale inventory.",
      brandField: "Brand", modelField: "Model", engine: "Engine", horsepowerField: "Horsepower", acceleration: "0–60 mph", topSpeed: "Top speed (mph)", drivetrain: "Drivetrain", dimensions: "Dimensions", features: "Features (comma separated)", images: "Local image paths (comma separated)", description: "Description", featuredField: "Feature on home", publishedField: "Published",
      formError: "Please review the highlighted fields.", loginRequired: "Please sign in first.", unauthorized: "You do not have permission to access this area.", networkError: "The service could not be reached. Please check that the local server is running.", notFound: "This page could not be found.", backHome: "Back to home",
      privacyTitle: "Privacy, with care.", privacyBody: "This demonstration app stores only the data needed to operate the features you choose.", privacyList: "Account credentials are stored as salted, iterated password hashes. Session identifiers are random, HttpOnly cookies. Inquiry submissions are saved in the local SQLite database. Guest favorites and comparisons live in this browser's local storage. Do not enter sensitive personal or payment information in this demo.",
      termsTitle: "Terms of use.", termsBody: "VELOCITY is an independent concept demonstration. Listings, prices, specifications and imagery are sample content only; they are not offers, warranties, or representations of vehicle availability. Vehicle names and trademarks belong to their respective owners; no affiliation or endorsement is implied. Verify all vehicle facts and documentation independently before any real-world transaction.",
      notForSale: "DEMO ONLY · NOT FOR SALE", localImageNote: "EDITORIAL REFERENCE IMAGE", articleMinutes: "min read", share: "Share", requestInfo: "Request information", schedule: "Schedule viewing", contactSeller: "Contact", copied: "Link copied.", imageOf: "Image",
      legalUpdated: "Last updated: December 2026", dashboard: "Dashboard", pageNotFound: "We couldn't find that road.", detailsMissing: "This demo listing may have been removed or is unpublished.", addToCompare: "Add to compare", removeFromCompare: "Remove from compare", compareNow: "Compare selected",
      allCategories: "All", performance: "Performance", design: "Design", technology: "Technology", lifestyle: "Lifestyle", news: "Automotive news", buyingGuides: "Buying guides", noArticles: "No stories in this category.",
      listingCreated: "Demo listing created.", loggedOut: "You have signed out.", adminStatusUpdated: "Inquiry updated.", adminOnlyDemo: "Create an administrator with the local setup command before using this area.", recommended: "Curated selection", model: "Model", demoLabel: "Illustrative listing",
    },
    fa: {
      demoBanner: "مجله مستقل خودرو و بازار نمایشی — آگهی‌ها صرفاً نمونه هستند", learnMore: "رویکرد ما ↗",
      home: "خانه", discover: "کشف خودروها", brands: "برندها", compare: "مقایسه", journal: "مجله", about: "درباره ما", account: "حساب کاربری",
      searchPlaceholder: "جست‌وجو در مجموعه", footerLine: "فراتر از معمول بران.", privacy: "حریم خصوصی", terms: "شرایط استفاده", contact: "تماس",
      demoOnly: "بازار نمایشی است؛ خودروهای نمونه برای فروش عرضه نمی‌شوند.", curated: "مجموعه منتخب خودرو / ۲۰۲۶",
      heroTitle: "فقط یک خودرو نیست.<br><span>یک سبک زندگی است.</span>", heroIntro: "ماشین‌های خاص، مهندسی چشمگیر و طراحی خودرو را بی‌مصالحه کشف کن.",
      exploreCollection: "کشف مجموعه", discoverWorld: "دنیای ما را ببین", heroLabel: "انتخاب تحریریه / ۰۱",
      ticker: "طراحی / عملکرد / ساخت / حرکت /", featured: "خاص، به ذات.", featuredIntro: "مجموعه‌ای گزیده از ماشین‌های چشمگیر. تمام آگهی‌ها نمونه نمایشی هستند و پیشنهاد فروش واقعی نیستند.",
      viewCollection: "دیدن همه خودروها ↗", details: "بررسی خودرو", demo: "آگهی نمایشی", featuredTag: "منتخب", lowKey: "انتخاب تحریریه",
      beautyEyebrow: "زیبایی مهندسی", beautyTitle: "فرمی با نگاه مستقل.", beautyBody: "هر خط دلیلی دارد. ایده‌ها، مواد و تصمیم‌های مهندسی پشت ماشین‌های ماندگار را کشف کن.",
      madeTitle: "برای به حرکت<br>درآوردن تو.", madeBody: "رانندگی خوب فقط رسیدن به مقصد نیست؛ حس هماهنگی کامل ماشین با خواسته توست.",
      beyondEyebrow: "فراتر از معمول", beyondTitle: "نگاه بعدی‌ات را پیدا کن.", beyondBody: "از نمادهای آنالوگ تا خودروهای برقی مسافرتی، جا برای سفری متفاوت باز کن.",
      latestJournal: "هنر رانندگی.", journalIntro: "داستان‌هایی از عملکرد، طراحی، فناوری و آدم‌هایی که آن را ممکن می‌کنند.",
      readStory: "خواندن داستان", editorial: "مجله", collection: "مجموعه", ourWorld: "دنیای ما",
      browseTitle: "کشف خودروها.", browseIntro: "مجموعه‌ای گزیده از خودروهای عملکردی، مسافرتی و روزمره را جست‌وجو کن.", filters: "فیلتر مجموعه", clear: "پاک‌کردن همه",
      search: "واژه یا مدل", manufacturer: "سازنده", price: "قیمت (دلار)", min: "حداقل", max: "حداکثر", year: "حداقل سال", mileage: "حداکثر کارکرد", fuel: "سوخت", transmission: "گیربکس", bodyStyle: "بدنه", condition: "وضعیت", horsepower: "حداقل اسب‌بخار", country: "موقعیت",
      any: "همه", apply: "اعمال فیلتر", results: "خودرو", sort: "مرتب‌سازی", sortFeatured: "منتخب", sortPriceAsc: "قیمت: کم به زیاد", sortPriceDesc: "قیمت: زیاد به کم", sortNewest: "جدیدترین", sortMileage: "کمترین کارکرد",
      grid: "نمای شبکه‌ای", list: "نمای فهرست", removeFilter: "حذف فیلتر", noResults: "خودرویی پیدا نشد", noResultsBody: "عبارت جست‌وجو را عوض کن یا فیلترها را پاک کن.", previous: "قبلی", next: "بعدی",
      yearLabel: "سال", mileageLabel: "کارکرد", powerLabel: "قدرت", fuelLabel: "سوخت", transmissionLabel: "گیربکس", locationLabel: "موقعیت", conditionLabel: "وضعیت", bodyLabel: "نوع بدنه",
      priceOnRequest: "قیمت", demoNotice: "موجودی نمایشی است. خودروها نمونه فرضی‌اند و برای فروش عرضه نمی‌شوند. تصاویر مرجع تحریریه هستند و عکس تأییدشده خودروهای آگهی‌شده نیستند.",
      compareAdd: "مقایسه", save: "ذخیره", unsave: "ذخیره‌شده", compareLimit: "حداکثر سه خودرو قابل مقایسه هستند.", compareEmpty: "برای دیدن تفاوت‌ها دو یا سه خودرو انتخاب کن.",
      remove: "حذف", compareTitle: "جزئیات را کنار هم ببین.", compareBody: "مقایسه‌ای رو در رو از نکاتی که تجربه رانندگی را شکل می‌دهند.", noCompare: "فهرست مقایسه خالی است.", browseCars: "دیدن مجموعه",
      favoritesTitle: "مجموعه ذخیره‌شده تو.", favoritesBody: "ماشین‌هایی که می‌خواهی دوباره ببینی.", favoritesEmpty: "هنوز خودرویی ذخیره نکرده‌ای.", favoriteEmptyBody: "ماشین‌هایی را که نظرت را جلب می‌کنند نگه دار.",
      brandsTitle: "جهانی از سازندگان.", brandsBody: "راهنمای تحریریه مستقل از سازندگانی که ایده‌هایشان فرهنگ خودرو را شکل می‌دهد.", brandCount: "آگهی نمونه", affiliation: "راهنمای مستقل؛ هیچ وابستگی رسمی به سازندگان ادعا نمی‌شود.",
      aboutTitle: "فراتر از معمول بران.", aboutBody: "VELOCITY مفهومی تحریریه و مستقل برای کشف طراحی، مهندسی و فرهنگ خودروهای خاص است.",
      principles: "باورهای ما", principleOne: "اول کنجکاوی", principleOneBody: "فراتر از نشان خودرو می‌رویم تا انتخاب‌هایی را بشناسیم که آن را ماندگار می‌کنند.", principleTwo: "شفافیت، نه اغراق", principleTwoBody: "موجودی نمایشی همیشه مشخص است؛ وانمود نمی‌کنیم خودرو واقعاً برای فروش است.", principleThree: "احترام به ساخت", principleThreeBody: "مجله درباره آدم‌ها، مواد و ایده‌های پشت مهندسی دقیق است.",
      journalTitle: "مجله VELOCITY.", journalBody: "نگاهی به عملکرد، طراحی، فناوری، فرهنگ و هنر انتخاب درست.",
      contactTitle: "گفت‌وگو را شروع کنیم.", contactBody: "درباره مجموعه، همکاری تحریریه یا بازدید سؤال داری؟ پیام بفرست. درخواست‌های نمایشی برای بررسی مدیر در پایگاه داده ذخیره می‌شوند؛ تا زمان اتصال سرویس، ایمیلی ارسال نمی‌شود.",
      name: "نام و نام خانوادگی", email: "ایمیل", phone: "تلفن", countryField: "کشور", preferredContact: "روش تماس ترجیحی", emailContact: "ایمیل", phoneContact: "تلفن", inquiryType: "موضوع درخواست", generalInquiry: "سؤال عمومی", vehicleInquiry: "اطلاعات خودرو", viewingInquiry: "هماهنگی بازدید", callbackInquiry: "درخواست تماس", vehicleField: "خودروی موردنظر", preferredDate: "تاریخ پیشنهادی بازدید", message: "پیام", description: "توضیحات", startConversation: "درباره خودرو، داستان یا ایده‌ای صحبت کنیم.", sendInquiry: "ارسال درخواست", sending: "در حال ارسال…", inquirySaved: "درخواست برای بررسی مدیر ذخیره شد. ارسال ایمیل پیکربندی نشده است.", inquiryFailed: "ذخیره درخواست ناموفق بود. دوباره تلاش کن.",
      profile: "مشخصات حساب", profileSaved: "مشخصات حساب ذخیره شد.", newPassword: "رمز عبور جدید", currentPassword: "رمز عبور فعلی", journalArticle: "مقاله مجله", articleId: "شناسه مقاله", articleTitle: "عنوان", articleCategory: "دسته‌بندی", excerpt: "خلاصه", author: "نویسنده", readingMinutes: "زمان مطالعه (دقیقه)", publishedDate: "تاریخ انتشار", imagePath: "مسیر تصویر محلی", publishedState: "نمایش برای خوانندگان", createArticle: "ساخت مقاله", editArticle: "ویرایش مقاله", articleSaved: "مقاله ذخیره شد.", articleDeleted: "مقاله حذف شد.", noArticlesAdmin: "هنوز مقاله‌ای ثبت نشده است.",
      signIn: "ورود", createAccount: "ساخت حساب", password: "رمز عبور", passwordHint: "حداقل ۱۲ نویسه", forgotPassword: "رمز را فراموش کرده‌ای؟", recoveryUnavailable: "ارسال ایمیل بازیابی پیکربندی نشده است. برای راهنمایی با مدیر سایت تماس بگیر.", welcomeBack: "خوش برگشتی.", accountIntro: "وارد شو تا خودروهای ذخیره‌شده و سابقه درخواست‌هایت یک‌جا باشد.", registerIntro: "حساب بساز تا خودروهای ذخیره‌شده و پیگیری درخواست‌ها همگام شوند.", authError: "ورود انجام نشد. اطلاعات را بررسی و دوباره امتحان کن.", authSuccess: "وارد حساب شدی.", accountDashboard: "گاراژ تو.", signOut: "خروج", inquiries: "درخواست‌ها", savedCars: "خودروهای ذخیره‌شده", accountRequired: "برای دیدن داشبورد شخصی وارد شو.", inquiryHistoryEmpty: "هنوز درخواست ثبت‌شده‌ای نداری.",
      adminTitle: "مدیریت استودیو.", adminIntro: "موجودی و درخواست‌های مشتریان از اینجا مدیریت می‌شوند.", adminOnly: "این بخش فقط برای مدیر واردشده در دسترس است.", adminSignIn: "ورود مدیر", adminOverview: "نمای کلی", adminInventory: "موجودی", adminInquiries: "درخواست‌ها", totalListings: "کل آگهی‌ها", publishedListings: "منتشرشده", totalInquiries: "درخواست‌ها", newInquiries: "نیازمند بررسی",
      addVehicle: "افزودن آگهی نمایشی", editVehicle: "ویرایش آگهی", publish: "انتشار", unpublish: "لغو انتشار", delete: "حذف", saveChanges: "ذخیره تغییرات", cancel: "لغو", listingSaved: "آگهی ذخیره شد.", listingDeleted: "آگهی حذف شد.", listingError: "ذخیره آگهی ناموفق بود.", status: "وضعیت", internalNote: "یادداشت داخلی", update: "به‌روزرسانی", noInquiries: "هنوز درخواستی دریافت نشده است.", noVehicles: "هنوز آگهی‌ای وجود ندارد.", adminDemoNote: "تمام خودروهای کاتالوگ نمایشی هستند. آن‌ها را موجودی قطعی فروش معرفی نکن.",
      brandField: "برند", modelField: "مدل", engine: "پیشرانه", horsepowerField: "اسب‌بخار", acceleration: "۰ تا ۶۰ مایل", topSpeed: "حداکثر سرعت (مایل)", drivetrain: "محور محرک", dimensions: "ابعاد", features: "امکانات (با ویرگول جدا کن)", images: "مسیر تصاویر محلی (با ویرگول)", description: "توضیحات", featuredField: "نمایش در خانه", publishedField: "منتشرشده",
      formError: "فیلدهای مشخص‌شده را بررسی کن.", loginRequired: "ابتدا وارد حساب شو.", unauthorized: "اجازه دسترسی به این بخش را نداری.", networkError: "سرویس در دسترس نیست؛ اجرای سرور محلی را بررسی کن.", notFound: "این صفحه پیدا نشد.", backHome: "بازگشت به خانه",
      privacyTitle: "حریم خصوصی، با دقت.", privacyBody: "این برنامه نمایشی فقط داده‌های لازم برای امکانات انتخابی تو را نگه می‌دارد.", privacyList: "رمزهای حساب با salt و تکرارهای رمزنگاری‌شده ذخیره می‌شوند. شناسه نشست تصادفی و کوکی HttpOnly است. درخواست‌ها در پایگاه SQLite محلی ذخیره می‌شوند. علاقه‌مندی مهمان و مقایسه در حافظه همین مرورگر می‌ماند. اطلاعات حساس شخصی یا پرداخت را در این نسخه وارد نکن.",
      termsTitle: "شرایط استفاده.", termsBody: "VELOCITY یک نمونه مفهومی مستقل است. آگهی‌ها، قیمت‌ها، مشخصات و تصاویر صرفاً محتوای نمونه‌اند و پیشنهاد فروش، ضمانت یا تأیید موجودی خودرو نیستند. نام‌ها و نشان‌های تجاری متعلق به صاحبانشان است؛ هیچ وابستگی یا تأییدی ادعا نمی‌شود. پیش از هر معامله واقعی، اطلاعات و مدارک خودرو را مستقل بررسی کن.",
      legalUpdated: "آخرین به‌روزرسانی: دسامبر ۲۰۲۶", articleMinutes: "دقیقه مطالعه", share: "اشتراک‌گذاری", requestInfo: "درخواست اطلاعات", schedule: "هماهنگی بازدید", contactSeller: "تماس", copied: "پیوند کپی شد.", imageOf: "تصویر",
      dashboard: "داشبورد", pageNotFound: "این مسیر پیدا نشد.", detailsMissing: "ممکن است این آگهی نمایشی حذف یا از انتشار خارج شده باشد.", addToCompare: "افزودن به مقایسه", removeFromCompare: "حذف از مقایسه", compareNow: "مقایسه انتخاب‌ها",
      allCategories: "همه", performance: "عملکرد", design: "طراحی", technology: "فناوری", lifestyle: "سبک زندگی", news: "اخبار خودرو", buyingGuides: "راهنمای خرید", noArticles: "در این دسته داستانی نیست.",
      listingCreated: "آگهی نمایشی ساخته شد.", loggedOut: "از حساب خارج شدی.", adminStatusUpdated: "درخواست به‌روزرسانی شد.", adminOnlyDemo: "برای این بخش ابتدا با دستور راه‌اندازی محلی یک مدیر بساز.", recommended: "انتخاب تحریریه", model: "مدل", demoLabel: "آگهی نمونه",
    }
  };
  const categories = ["Performance", "Design", "Technology", "Lifestyle", "Automotive News", "Buying Guides"];
  const categoryFa = { Performance: "عملکرد", Design: "طراحی", Technology: "فناوری", Lifestyle: "سبک زندگی", "Automotive News": "اخبار خودرو", "Buying Guides": "راهنمای خرید" };
  const faBrands = {
    Porsche: "پورشه", Ferrari: "فراری", Lamborghini: "لامبورگینی", McLaren: "مک‌لارن", Bentley: "بنتلی",
    "Rolls-Royce": "رولزرویس", "Aston Martin": "استون مارتین", "Mercedes-Benz": "مرسدس‌بنز", BMW: "ب‌ام‌و", Audi: "آئودی"
  };
  const faModels = {
    "porsche-911-gt3-2024": "۹۱۱ جی‌تی۳ تورینگ", "ferrari-296-gtb-2023": "۲۹۶ جی‌تی‌بی",
    "lamborghini-huracan-sto-2022": "هوراکان اس‌تی‌او", "mclaren-720s-spider-2021": "۷۲۰‌اس اسپایدر",
    "bentley-continental-gt-2022": "کانتیننتال جی‌تی اسپید", "rolls-royce-ghost-2021": "گوست",
    "aston-martin-db12-2024": "دی‌بی۱۲", "mercedes-amg-gt-2023": "ای‌ام‌جی جی‌تی ۶۳",
    "bmw-m4-csl-2023": "ام۴ سی‌اس‌ال", "audi-rs6-performance-2024": "آر‌اس۶ آوانت پرفورمنس",
    "porsche-taycan-turbo-2023": "تایکان توربو اس", "ferrari-roma-spider-2024": "روما اسپایدر"
  };
  const categoryLabel = (category) => state.language === "fa" ? (categoryFa[category] || category) : category;
  const tr = (key) => translations[state.language][key] || translations.en[key] || key;
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const fa = (value) => String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
  const number = (value, maxDigits = 0) => new Intl.NumberFormat(state.language === "fa" ? "fa-IR" : "en-US", { maximumFractionDigits: maxDigits }).format(value);
  const price = (value) => state.language === "fa" ? `$${number(value)}` : `$${number(value)}`;
  const carName = (car) => state.language === "fa" ? `${faBrands[car.brand] || car.brand} ${faModels[car.id] || car.model}` : `${car.brand} ${car.model}`;
  const imagePath = (path) => path && /^assets\/[a-z0-9._-]+$/i.test(path) ? `/${path}` : "/assets/studio-coupe.jpg";
  const imageAlt = (car) => `${carName(car)} — ${tr("demoLabel")}`;

  function readArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  async function api(path, options = {}) {
    const response = await fetch(path, {
      credentials: "same-origin",
      ...options,
      headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) }
    });
    let payload;
    try { payload = await response.json(); } catch { payload = {}; }
    if (!response.ok) {
      const error = new Error(payload.error || tr("networkError"));
      error.status = response.status;
      throw error;
    }
    return payload;
  }

  function showToast(message, error = false) {
    toastNode.textContent = message;
    toastNode.classList.toggle("toast-error", error);
    toastNode.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastNode.classList.remove("show"), 2800);
  }

  function titleForVehicle(car) {
    return state.language === "fa" ? carName(car) : carName(car);
  }

  function cardMarkup(car, index = 0) {
    const saved = state.favorites.has(car.id);
    const compared = state.compare.includes(car.id);
    const image = car.images?.[0] || "assets/studio-coupe.jpg";
    return `<article class="vehicle-card reveal" style="--card-order:${index}">
      <div class="vehicle-card-image">
        <img src="${esc(imagePath(image))}" alt="${esc(imageAlt(car))}" loading="lazy">
        <span class="vehicle-flag">${car.featured ? esc(tr("featuredTag")) : esc(car.condition)}</span>
        <span class="vehicle-flag demo-flag">${esc(tr("demo"))}</span>
        <button class="favorite-toggle ${saved ? "is-saved" : ""}" type="button" data-favorite="${esc(car.id)}" aria-label="${esc(saved ? tr("unsave") : tr("save"))}" aria-pressed="${saved}">${saved ? "♥" : "♡"}</button>
        <button class="compare-toggle ${compared ? "is-compared" : ""}" type="button" data-compare="${esc(car.id)}" aria-label="${esc(tr(compared ? "removeFromCompare" : "addToCompare"))}" aria-pressed="${compared}">⇄</button>
      </div>
      <div class="vehicle-card-info">
        <div class="vehicle-card-top"><span>${esc(car.brand.toUpperCase())}</span><span>${number(car.year)}</span></div>
        <h3>${esc(titleForVehicle(car))}</h3>
        <div class="vehicle-card-details"><span>${number(car.mileage)} mi</span><span>${number(car.horsepower)} hp</span><span>${esc(car.bodyStyle)}</span></div>
        <div class="vehicle-card-bottom"><div class="vehicle-price"><small>${esc(tr("price"))}</small><strong>${price(car.price)}</strong><em>${esc(car.location)}</em></div><a class="card-detail-link" href="#/vehicle/${encodeURIComponent(car.id)}">${esc(tr("details"))} ↗</a></div>
      </div>
    </article>`;
  }

  function attachReveal() {
    if (reducedMotion || !("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal").forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((node) => observer.observe(node));
  }

  function updateHeader() {
    document.documentElement.lang = state.language;
    document.documentElement.dir = state.language === "fa" ? "rtl" : "ltr";
    document.body.dir = state.language === "fa" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((element) => { element.textContent = tr(element.dataset.i18n); });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => { element.placeholder = tr(element.dataset.i18nPlaceholder); });
    document.getElementById("language-switch").textContent = state.language === "en" ? "FA" : "EN";
    document.getElementById("favorite-count").textContent = number(state.favorites.size);
    document.querySelectorAll(".main-nav a").forEach((link) => link.removeAttribute("aria-current"));
    const navKey = state.route === "vehicle" ? "discover" : state.route === "article" ? "journal" : state.route;
    const active = [...mainNav.querySelectorAll("a")].find((link) => link.hash === `#/${navKey}`);
    active?.setAttribute("aria-current", "page");
  }

  function localizePage() {
    updateHeader();
    const route = parseRoute();
    routeSequence += 1;
    const sequence = routeSequence;
    state.route = route.name;
    updateHeader();
    const titleKey = route.name === "discover" || route.name === "vehicle" ? "discover"
      : route.name === "journal" || route.name === "story" ? "journal"
        : route.name === "brands" || route.name === "about" || route.name === "contact"
          || route.name === "compare" || route.name === "favorites" ? route.name
          : route.name === "dashboard" || route.name === "account" || route.name === "admin" ? "account"
            : "account";
    document.title = route.name === "home"
      ? "VELOCITY — Drive Beyond Ordinary"
      : `${tr(titleKey === "favorites" ? "favoritesTitle" : titleKey)} — VELOCITY`;
    renderRoute(route, sequence);
    closeMobileMenu();
    window.scrollTo({ top: 0, behavior: reducedMotion ? "instant" : "smooth" });
  }

  function parseRoute() {
    const hash = window.location.hash.replace(/^#\/?/, "");
    const [path, queryString = ""] = hash.split("?");
    const parts = path.split("/").filter(Boolean);
    return { name: parts[0] || "home", id: parts[1] || "", query: new URLSearchParams(queryString) };
  }

  async function renderRoute(route, sequence) {
    app.innerHTML = '<div class="route-loading" aria-label="Loading"><span></span><span></span><span></span></div>';
    try {
      if (!state.vehicles.length) {
        const [vehicleResponse, articleResponse, brandResponse, accountResponse] = await Promise.all([
          api("/api/vehicles"), api("/api/journal"), api("/api/brands"), api("/api/auth/me")
        ]);
        if (sequence !== routeSequence) return;
        state.vehicles = vehicleResponse.vehicles;
        state.articles = articleResponse.articles;
        state.brands = brandResponse.brands;
        state.user = accountResponse.user;
        if (state.user?.role === "user") {
          try {
            const saved = await api("/api/favorites");
            state.favorites = new Set(saved.vehicles.map((car) => car.id));
          } catch { /* guest favorites remain available if the account request expires */ }
        }
      } else if (state.user === null) {
        const accountResponse = await api("/api/auth/me");
        if (sequence !== routeSequence) return;
        state.user = accountResponse.user;
      }
      if (sequence !== routeSequence) return;
      updateHeader();
      switch (route.name) {
        case "home": renderHome(); break;
        case "discover": renderDiscover(route.query); break;
        case "vehicle": await renderVehicle(route.id, sequence); break;
        case "compare": renderCompare(); break;
        case "favorites": renderFavorites(); break;
        case "brands": renderBrands(); break;
        case "about": renderAbout(); break;
        case "journal": renderJournal(); break;
        case "story": await renderStory(route.id, sequence); break;
        case "contact": renderContact(route.query); break;
        case "account": renderAccount(); break;
        case "dashboard": await renderDashboard(sequence); break;
        case "admin": await renderAdmin(sequence); break;
        case "privacy": renderLegal("privacy"); break;
        case "terms": renderLegal("terms"); break;
        default: renderNotFound();
      }
      attachReveal();
      bindPageActions();
    } catch (error) {
      if (sequence !== routeSequence) return;
      app.innerHTML = `<section class="page-shell page-intro"><p class="eyebrow">VELOCITY / LOCAL SERVICE</p><h1>${esc(tr("networkError"))}</h1><p>${esc(error.message || tr("networkError"))}</p><button class="button button-primary" type="button" data-retry>${esc(tr("backHome"))}</button></section>`;
      app.querySelector("[data-retry]")?.addEventListener("click", () => { state.vehicles = []; localizePage(); });
    }
  }

  function renderHome() {
    const featured = state.vehicles.filter((car) => car.featured).slice(0, 3);
    const articles = state.articles.slice(0, 3);
    const firstArticle = articles[0];
    app.innerHTML = `
      <section class="home-hero">
        <div class="hero-copy">
          <p class="eyebrow">${esc(tr("curated"))}</p>
          <h1>${tr("heroTitle")}</h1>
          <p>${esc(tr("heroIntro"))}</p>
          <div class="hero-cta"><a class="button button-primary" href="#/discover">${esc(tr("exploreCollection"))}<span aria-hidden="true">↗</span></a><a class="button button-outline" href="#/about">${esc(tr("discoverWorld"))}</a></div>
          <div class="hero-editorial-note"><i></i><span>${esc(tr("heroLabel"))}</span></div>
        </div>
        <div class="hero-image-panel"><img src="/assets/velocity-hero.jpg" alt="${esc(tr("localImageNote"))}" fetchpriority="high"><span class="hero-orbit">V / 01</span><span class="hero-vertical">VELOCITY · DRIVE BEYOND ORDINARY</span><div class="hero-image-caption"><strong>Exceptional machines.<br>Considered differently.</strong><span>EDITORIAL COLLECTION / 2026</span></div></div>
      </section>
      <div class="brand-ticker" aria-label="Featured marques"><div class="ticker-track">${Array.from({ length: 2 }, () => state.brands.map((brand) => `<span>${esc(brand.brand.toUpperCase())}</span><i></i>`).join("")).join("")}</div></div>
      <section class="page-shell featured-section">
        <div class="section-heading"><div><span class="section-label">${esc(tr("collection"))} / 01</span><h2>${esc(tr("featured"))}</h2></div><p>${esc(tr("featuredIntro"))}</p><a class="text-link" href="#/discover">${esc(tr("viewCollection"))}</a></div>
        <div class="vehicle-grid">${featured.map(cardMarkup).join("")}</div>
      </section>
      <section class="beauty-section">
        <div class="beauty-image"><img src="/assets/sculpted-form.jpg" alt="${esc(tr("localImageNote"))}" loading="lazy"></div>
        <div class="beauty-copy"><p class="eyebrow">${esc(tr("beautyEyebrow"))}</p><h2>${esc(tr("beautyTitle"))}</h2><p>${esc(tr("beautyBody"))}</p><a class="text-link" href="#/journal">${esc(tr("readStory"))} ↗</a></div>
      </section>
      <section class="move-section">
        <div class="move-copy"><p class="eyebrow">${esc(tr("editorial"))} / 02</p><h2>${tr("madeTitle")}</h2><p>${esc(tr("madeBody"))}</p><a class="button button-light" href="#/discover">${esc(tr("exploreCollection"))} ↗</a></div>
        <div class="move-image"><img src="/assets/electric-blue.jpg" alt="${esc(tr("localImageNote"))}" loading="lazy"></div><span class="move-index">FORM / FUNCTION / FEELING</span>
      </section>
      <section class="beyond-section"><span class="beyond-ring" aria-hidden="true"></span><p class="eyebrow">${esc(tr("beyondEyebrow"))} / 03</p><h2>${esc(tr("beyondTitle"))}</h2><p>${esc(tr("beyondBody"))}</p><a class="text-link" href="#/brands">${esc(tr("brands"))} ↗</a></section>
      <section class="page-shell journal-section">
        <div class="section-heading"><div><span class="section-label">${esc(tr("journal"))} / 04</span><h2>${esc(tr("latestJournal"))}</h2></div><p>${esc(tr("journalIntro"))}</p><a class="text-link" href="#/journal">${esc(tr("viewCollection"))}</a></div>
        ${firstArticle ? `<a class="journal-feature" href="#/story/${encodeURIComponent(firstArticle.id)}"><div class="journal-feature-image"><img src="${esc(imagePath(firstArticle.image))}" alt="${esc(firstArticle.title)}" loading="lazy"></div><div class="journal-feature-copy"><span class="section-label">${esc(categoryLabel(firstArticle.category))} / ${esc(tr("editorial"))}</span><h3>${esc(firstArticle.title)}</h3><div class="journal-meta"><span>${esc(firstArticle.author)}</span><span>${esc(firstArticle.published)}</span><span>${number(firstArticle.readingMinutes)} ${esc(tr("articleMinutes"))}</span></div><p>${esc(firstArticle.excerpt)}</p><span class="text-link">${esc(tr("readStory"))} ↗</span></div></a>` : ""}
        <div class="journal-grid">${articles.slice(1).map(articleCard).join("")}</div>
      </section>`;
  }

  function articleCard(article) {
    return `<article class="journal-card"><a class="journal-card-image" href="#/story/${encodeURIComponent(article.id)}"><img src="${esc(imagePath(article.image))}" alt="${esc(article.title)}" loading="lazy"></a><div class="journal-card-copy"><div class="journal-meta"><span>${esc(categoryLabel(article.category))}</span><span>${number(article.readingMinutes)} ${esc(tr("articleMinutes"))}</span></div><h3><a href="#/story/${encodeURIComponent(article.id)}">${esc(article.title)}</a></h3><p>${esc(article.excerpt)}</p><a class="text-link" href="#/story/${encodeURIComponent(article.id)}">${esc(tr("readStory"))} ↗</a></div></article>`;
  }

  function renderDiscover(query = new URLSearchParams()) {
    if (query.has("q")) state.filter.q = query.get("q") || "";
    if (query.has("brand")) state.filter.brand = query.get("brand") || "";
    const brands = [...new Set(state.vehicles.map((car) => car.brand))].sort();
    const fuelTypes = [...new Set(state.vehicles.map((car) => car.fuel))].sort();
    const transmissions = [...new Set(state.vehicles.map((car) => car.transmission))].sort();
    const bodyStyles = [...new Set(state.vehicles.map((car) => car.bodyStyle))].sort();
    const conditions = [...new Set(state.vehicles.map((car) => car.condition))].sort();
    const countries = [...new Set(state.vehicles.map((car) => car.location))].sort();
    app.innerHTML = `<section class="page-shell">
      <div class="page-intro"><p class="eyebrow">${esc(tr("collection"))}</p><h1>${esc(tr("browseTitle"))}</h1><p>${esc(tr("browseIntro"))}</p></div>
      <div class="notice blue">${esc(tr("demoNotice"))}</div>
      <div class="discover-layout">
        <aside class="filter-panel"><div class="filter-top"><h2>${esc(tr("filters"))}</h2><button class="filter-reset" type="button" data-clear-filters>${esc(tr("clear"))}</button></div>
          <form id="filters-form"><div class="filter-groups">
            ${filterInput("q", "search", state.filter.q)}
            ${filterSelect("brand", "manufacturer", brands)}
            <div class="filter-group"><span class="filter-label">${esc(tr("price"))}</span><div class="filter-pair"><input name="minPrice" type="number" min="0" placeholder="${esc(tr("min"))}" value="${esc(state.filter.minPrice)}" aria-label="${esc(tr("min"))} ${esc(tr("price"))}"><input name="maxPrice" type="number" min="0" placeholder="${esc(tr("max"))}" value="${esc(state.filter.maxPrice)}" aria-label="${esc(tr("max"))} ${esc(tr("price"))}"></div></div>
            ${filterInput("year", "year", state.filter.year, "number", "1900")}
            ${filterInput("mileage", "mileage", state.filter.mileage, "number", "0")}
            ${filterSelect("fuel", "fuel", fuelTypes)}
            ${filterSelect("transmission", "transmission", transmissions)}
            ${filterSelect("bodyStyle", "bodyStyle", bodyStyles)}
            ${filterSelect("condition", "condition", conditions)}
            ${filterInput("horsepower", "horsepower", state.filter.horsepower, "number", "0")}
            ${filterSelect("country", "country", countries)}
          </div><button class="button button-primary" type="submit">${esc(tr("apply"))}</button></form>
        </aside>
        <div class="discover-results"><div class="results-toolbar"><strong id="result-count"></strong><div class="toolbar-actions"><label class="sr-only" for="sort-vehicles">${esc(tr("sort"))}</label><select id="sort-vehicles"><option value="featured">${esc(tr("sortFeatured"))}</option><option value="price-low">${esc(tr("sortPriceAsc"))}</option><option value="price-high">${esc(tr("sortPriceDesc"))}</option><option value="newest">${esc(tr("sortNewest"))}</option><option value="mileage">${esc(tr("sortMileage"))}</option></select><div class="view-toggle"><button type="button" data-view="grid" aria-pressed="${state.filter.view === "grid"}" aria-label="${esc(tr("grid"))}">▦</button><button type="button" data-view="list" aria-pressed="${state.filter.view === "list"}" aria-label="${esc(tr("list"))}">☰</button></div></div></div>
          <div id="filter-chips" class="filter-chips"></div><div id="discover-grid" class="discover-grid ${state.filter.view === "list" ? "list-view" : ""}"></div><div id="pagination" class="pagination"></div>
        </div>
      </div></section>`;
    document.getElementById("sort-vehicles").value = state.filter.sort;
    updateDiscoverResults();
  }

  function filterInput(name, labelKey, value, type = "search", step) {
    const min = type === "number" ? 'min="0"' : "";
    return `<div class="filter-group"><label class="filter-label" for="filter-${name}">${esc(tr(labelKey))}</label><input id="filter-${name}" name="${name}" type="${type}" value="${esc(value)}" ${min} ${type === "search" ? `placeholder="${esc(tr("searchPlaceholder"))}"` : `placeholder="${esc(tr("any"))}"`} ${step ? `step="${esc(step)}"` : ""}></div>`;
  }

  function filterSelect(name, labelKey, values) {
    const selected = state.filter[name];
    return `<div class="filter-group"><label class="filter-label" for="filter-${name}">${esc(tr(labelKey))}</label><select id="filter-${name}" name="${name}"><option value="">${esc(tr("any"))}</option>${values.map((value) => `<option value="${esc(value)}" ${selected === value ? "selected" : ""}>${esc(value)}</option>`).join("")}</select></div>`;
  }

  function filteredVehicles() {
    const f = state.filter;
    const query = f.q.trim().toLocaleLowerCase();
    return state.vehicles.filter((car) => {
      if (f.brand && car.brand !== f.brand) return false;
      if (query && !`${car.brand} ${car.model} ${car.year} ${car.location} ${car.bodyStyle}`.toLocaleLowerCase().includes(query)) return false;
      if (f.minPrice && car.price < Number(f.minPrice)) return false;
      if (f.maxPrice && car.price > Number(f.maxPrice)) return false;
      if (f.year && car.year < Number(f.year)) return false;
      if (f.mileage && car.mileage > Number(f.mileage)) return false;
      if (f.horsepower && car.horsepower < Number(f.horsepower)) return false;
      if (f.fuel && car.fuel !== f.fuel) return false;
      if (f.transmission && car.transmission !== f.transmission) return false;
      if (f.bodyStyle && car.bodyStyle !== f.bodyStyle) return false;
      if (f.condition && car.condition !== f.condition) return false;
      return !f.country || car.location === f.country;
    }).sort((a, b) => {
      if (f.sort === "price-low") return a.price - b.price;
      if (f.sort === "price-high") return b.price - a.price;
      if (f.sort === "newest") return b.year - a.year || a.mileage - b.mileage;
      if (f.sort === "mileage") return a.mileage - b.mileage;
      return Number(b.featured) - Number(a.featured) || b.year - a.year;
    });
  }

  function updateDiscoverResults() {
    const list = filteredVehicles();
    const pageSize = 9;
    const pages = Math.max(1, Math.ceil(list.length / pageSize));
    state.filter.page = Math.min(state.filter.page, pages);
    const start = (state.filter.page - 1) * pageSize;
    const visible = list.slice(start, start + pageSize);
    const count = document.getElementById("result-count");
    const grid = document.getElementById("discover-grid");
    if (!count || !grid) return;
    count.textContent = `${number(list.length)} ${tr("results")}`;
    grid.classList.toggle("list-view", state.filter.view === "list");
    grid.innerHTML = visible.length ? visible.map(cardMarkup).join("") : `<div class="empty-state"><span aria-hidden="true">⌕</span><h2>${esc(tr("noResults"))}</h2><p>${esc(tr("noResultsBody"))}</p><button type="button" class="button button-outline" data-clear-filters>${esc(tr("clear"))}</button></div>`;
    const chips = [];
    Object.entries(state.filter).forEach(([key, value]) => {
      if (["sort", "view", "page"].includes(key) || value === "") return;
      const label = key === "q" ? value : key === "brand" ? value : `${tr(key === "minPrice" || key === "maxPrice" ? "price" : key)}: ${value}`;
      chips.push(`<button type="button" class="filter-chip" data-remove-filter="${esc(key)}">${esc(label)} ×</button>`);
    });
    document.getElementById("filter-chips").innerHTML = chips.join("");
    document.getElementById("pagination").innerHTML = pages > 1
      ? `<button type="button" data-page="${Math.max(1, state.filter.page - 1)}" ${state.filter.page === 1 ? "disabled" : ""}>${esc(tr("previous"))}</button>${Array.from({ length: pages }, (_, index) => `<button type="button" data-page="${index + 1}" ${state.filter.page === index + 1 ? 'aria-current="page"' : ""}>${number(index + 1)}</button>`).join("")}<button type="button" data-page="${Math.min(pages, state.filter.page + 1)}" ${state.filter.page === pages ? "disabled" : ""}>${esc(tr("next"))}</button>`
      : "";
    attachReveal();
  }

  async function renderVehicle(id, sequence) {
    let car = state.vehicles.find((vehicle) => vehicle.id === id);
    try {
      const result = await api(`/api/vehicles/${encodeURIComponent(id)}`);
      car = result.vehicle;
    } catch (error) {
      if (error.status !== 404) throw error;
    }
    if (sequence !== routeSequence) return;
    if (!car) return renderNotFound(tr("detailsMissing"));
    document.title = `${carName(car)} — VELOCITY`;
    const photos = car.images?.length ? car.images : ["assets/studio-coupe.jpg"];
    app.innerHTML = `<section class="page-shell detail-page">
      <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="#/home">${esc(tr("home"))}</a><span>›</span><a href="#/discover">${esc(tr("discover"))}</a><span>›</span><span>${esc(carName(car))}</span></nav>
      <div class="detail-title-row"><div><span class="section-label">${esc(car.brand)} / ${number(car.year)} / ${esc(tr("demo"))}</span><h1>${esc(carName(car))}</h1></div><div class="detail-actions"><button type="button" data-favorite="${esc(car.id)}">${state.favorites.has(car.id) ? "♥ " + esc(tr("unsave")) : "♡ " + esc(tr("save"))}</button><button type="button" data-compare="${esc(car.id)}">⇄ ${esc(tr("compareAdd"))}</button><button type="button" data-share="${esc(car.id)}">${esc(tr("share"))} ↗</button></div></div>
      <div class="notice">${esc(tr("demoNotice"))}</div>
      <div class="detail-layout"><div><div class="detail-gallery-main"><img id="detail-main-image" src="${esc(imagePath(photos[0]))}" alt="${esc(imageAlt(car))}" data-open-gallery></div><div class="detail-thumbs">${photos.map((photo, index) => `<button type="button" data-detail-image="${index}" aria-pressed="${index === 0}"><img src="${esc(imagePath(photo))}" alt="${esc(tr("imageOf"))} ${number(index + 1)}" loading="lazy"></button>`).join("")}</div>
        <section class="detail-description"><h2>${esc(tr("description"))}</h2><p>${esc(car.description)}</p><div class="detail-features">${car.features.map((feature) => `<span>${esc(feature)}</span>`).join("")}</div></section>
      </div><aside class="detail-sticky"><span class="section-label">${esc(tr("demoLabel"))} / ${esc(car.condition)}</span><h2>${esc(carName(car))}</h2><div class="vehicle-price"><strong>${price(car.price)}</strong></div><p>${esc(tr("notForSale"))}. ${esc(tr("demoNotice"))}</p>
        <div class="detail-specs">${detailSpec("yearLabel", number(car.year))}${detailSpec("mileageLabel", `${number(car.mileage)} mi`)}${detailSpec("powerLabel", `${number(car.horsepower)} hp`)}${detailSpec("fuelLabel", car.fuel)}${detailSpec("transmissionLabel", car.transmission)}${detailSpec("locationLabel", car.location)}${detailSpec("conditionLabel", car.condition)}${detailSpec("bodyLabel", car.bodyStyle)}${detailSpec("engine", car.engine)}${detailSpec("drivetrain", car.drivetrain)}${detailSpec("acceleration", `${number(car.acceleration, 1)} sec`)}${detailSpec("topSpeed", `${number(car.topSpeed)} mph`)}</div>
        <a class="button button-primary" href="#/contact?type=vehicle&vehicle=${encodeURIComponent(car.id)}">${esc(tr("requestInfo"))} ↗</a><a class="button button-outline" href="#/contact?type=viewing&vehicle=${encodeURIComponent(car.id)}">${esc(tr("schedule"))}</a>
      </aside></div>
      <section class="related-section"><div class="section-heading"><div><span class="section-label">${esc(tr("collection"))}</span><h2>${esc(tr("recommended"))}</h2></div></div><div class="vehicle-grid">${state.vehicles.filter((item) => item.id !== car.id && (item.brand === car.brand || item.bodyStyle === car.bodyStyle)).slice(0, 3).map(cardMarkup).join("")}</div></section>
    </section>`;
    state.gallery = photos;
  }

  function detailSpec(key, value) {
    return `<div class="spec-item"><span>${esc(tr(key))}</span><strong>${esc(value)}</strong></div>`;
  }

  function renderCompare() {
    const cars = state.compare.map((id) => state.vehicles.find((car) => car.id === id)).filter(Boolean);
    app.innerHTML = `<section class="page-shell"><div class="page-intro"><p class="eyebrow">${esc(tr("collection"))}</p><h1>${esc(tr("compareTitle"))}</h1><p>${esc(tr("compareBody"))}</p></div><div class="notice blue">${esc(tr("demoNotice"))}</div>
      ${cars.length < 2 ? `<div class="empty-state"><h2>${esc(tr("noCompare"))}</h2><p>${esc(tr("compareEmpty"))}</p><a class="button button-primary" href="#/discover">${esc(tr("browseCars"))}</a></div>` : `<div class="compare-wrap"><table class="compare-table"><thead><tr><th>${esc(tr("model"))}</th>${cars.map((car) => `<th><img src="${esc(imagePath(car.images[0]))}" alt="${esc(imageAlt(car))}"><strong>${esc(carName(car))}</strong><button class="compare-remove" type="button" data-remove-compare="${esc(car.id)}">${esc(tr("remove"))}</button></th>`).join("")}</tr></thead><tbody>${comparisonRows(cars)}</tbody></table></div>`}
    </section>`;
  }

  function comparisonRows(cars) {
    const rows = [
      ["price", car => price(car.price)], ["yearLabel", car => number(car.year)], ["mileageLabel", car => `${number(car.mileage)} mi`],
      ["engine", car => car.engine], ["powerLabel", car => `${number(car.horsepower)} hp`], ["acceleration", car => `${number(car.acceleration, 1)} sec`],
      ["topSpeed", car => `${number(car.topSpeed)} mph`], ["transmissionLabel", car => car.transmission], ["fuelLabel", car => car.fuel],
      ["bodyLabel", car => car.bodyStyle], ["drivetrain", car => car.drivetrain], ["dimensions", car => car.dimensions],
      ["conditionLabel", car => car.condition], ["locationLabel", car => car.location]
    ];
    return rows.map(([key, value]) => `<tr><th scope="row">${esc(tr(key))}</th>${cars.map((car) => `<td>${esc(value(car))}</td>`).join("")}</tr>`).join("");
  }

  function renderFavorites() {
    const cars = state.vehicles.filter((car) => state.favorites.has(car.id));
    app.innerHTML = `<section class="page-shell"><div class="page-intro"><p class="eyebrow">${esc(tr("collection"))}</p><h1>${esc(tr("favoritesTitle"))}</h1><p>${esc(tr("favoritesBody"))}</p></div>${cars.length ? `<div class="vehicle-grid">${cars.map(cardMarkup).join("")}</div>` : `<div class="empty-state"><h2>${esc(tr("favoritesEmpty"))}</h2><p>${esc(tr("favoriteEmptyBody"))}</p><a class="button button-primary" href="#/discover">${esc(tr("browseCars"))}</a></div>`}<div class="notice blue">${esc(tr("demoNotice"))}</div></section>`;
  }

  function renderBrands() {
    const counts = new Map(state.brands.map((item) => [item.brand, item.count]));
    const intro = state.language === "fa" ? tr("brandsIntroFa") : tr("brandsBody");
    app.innerHTML = `<section class="page-shell"><div class="page-intro"><p class="eyebrow">VELOCITY / ${esc(tr("editorial"))}</p><h1>${esc(tr("brandsTitle"))}</h1><p>${esc(intro)} ${esc(tr("affiliation"))}</p></div><div class="brand-grid">${state.brands.map(({ brand }) => `<a class="brand-card" href="#/discover?brand=${encodeURIComponent(brand)}"><span class="brand-monogram">${esc(brand.split(/[-\s]/).map((part) => part[0]).join("").slice(0, 2))}</span><h2>${esc(brand)}</h2><p>${number(counts.get(brand))} ${esc(tr("brandCount"))}</p></a>`).join("")}</div><div class="notice">${esc(tr("demoNotice"))}</div></section>`;
  }

  function renderAbout() {
    app.innerHTML = `<section class="page-shell"><div class="editorial-hero"><img src="/assets/sculpted-form.jpg" alt="${esc(tr("localImageNote"))}" loading="lazy"><div><p class="eyebrow">${esc(tr("ourWorld"))} / 2026</p><h1>${esc(tr("aboutTitle"))}</h1><p>${esc(tr("aboutBody"))}</p></div></div>
      <div class="section-heading"><div><span class="section-label">VELOCITY / POINT OF VIEW</span><h2>${esc(tr("principles"))}</h2></div></div><div class="brand-grid">
      ${[1, 2, 3].map((n) => `<article class="brand-card"><span class="brand-monogram">0${n}</span><h2>${esc(tr(`principle${n === 1 ? "One" : n === 2 ? "Two" : "Three"}`))}</h2><p>${esc(tr(`principle${n === 1 ? "One" : n === 2 ? "Two" : "Three"}Body`))}</p></article>`).join("")}
      </div><div class="notice blue">${esc(tr("demoNotice"))}</div></section>`;
  }

  function renderJournal() {
    const requestedCategory = new URLSearchParams(window.location.hash.split("?")[1] || "").get("category") || "";
    const filtered = requestedCategory ? state.articles.filter((article) => article.category === requestedCategory) : state.articles;
    app.innerHTML = `<section class="page-shell"><div class="page-intro"><p class="eyebrow">VELOCITY / ${esc(tr("editorial"))}</p><h1>${esc(tr("journalTitle"))}</h1><p>${esc(tr("journalBody"))}</p></div><div class="admin-tabs">${["", ...categories].map((category) => `<a class="button ${category === requestedCategory ? "button-primary" : "button-outline"}" href="#/journal${category ? `?category=${encodeURIComponent(category)}` : ""}">${esc(category ? categoryLabel(category) : tr("allCategories"))}</a>`).join("")}</div><div class="journal-list">${filtered.length ? filtered.map(articleCard).join("") : `<div class="empty-state"><h2>${esc(tr("noArticles"))}</h2></div>`}</div></section>`;
  }

  async function renderStory(id, sequence) {
    let article = state.articles.find((entry) => entry.id === id);
    try {
      const result = await api(`/api/journal/${encodeURIComponent(id)}`);
      article = result.article;
    } catch (error) {
      if (error.status !== 404) throw error;
    }
    if (sequence !== routeSequence) return;
    if (!article) return renderNotFound();
    document.title = `${article.title} — VELOCITY`;
    app.innerHTML = `<article class="page-shell article-page"><nav class="breadcrumbs"><a href="#/journal">${esc(tr("journal"))}</a><span>›</span><span>${esc(categoryLabel(article.category))}</span></nav><img class="article-cover" src="${esc(imagePath(article.image))}" alt="${esc(article.title)}"><div class="article-content"><span class="section-label">${esc(categoryLabel(article.category))}</span><h1>${esc(article.title)}</h1><div class="journal-meta"><span>${esc(article.author)}</span><span>${esc(article.published)}</span><span>${number(article.readingMinutes)} ${esc(tr("articleMinutes"))}</span></div><p>${esc(article.excerpt)}</p><p>${esc(article.body)}</p><div class="notice blue">${esc(tr("demoNotice"))}</div><p><a class="text-link" href="#/journal">← ${esc(tr("journal"))}</a></p></div></article>`;
  }

  function renderContact(query = new URLSearchParams()) {
    const vehicleId = query.get("vehicle") || "";
    const type = query.get("type") || "general";
    const vehicle = state.vehicles.find((car) => car.id === vehicleId);
    const typeOptions = [["general", "generalInquiry"], ["vehicle", "vehicleInquiry"], ["viewing", "viewingInquiry"], ["callback", "callbackInquiry"]];
    app.innerHTML = `<section class="page-shell"><div class="page-intro"><p class="eyebrow">VELOCITY / ${esc(tr("contact"))}</p><h1>${esc(tr("contactTitle"))}</h1><p>${esc(tr("contactBody"))}</p></div>
      <div class="contact-layout"><aside class="contact-aside"><p class="eyebrow">${esc(tr("editorial"))} / PRIVATE LINE</p><h2>${esc(tr("startConversation") || tr("contactTitle"))}</h2><p>${esc(tr("demoNotice"))}</p><p>${esc(tr("affiliation"))}</p></aside>
        <form class="contact-form" id="contact-form" novalidate>
          ${formField("name", "name", "text", true, "autocomplete=\"name\"")}
          ${formField("email", "email", "email", true, "autocomplete=\"email\"")}
          ${formField("phone", "phone", "tel", false, "autocomplete=\"tel\"")}
          ${formField("country", "countryField", "text", false, "autocomplete=\"country-name\"")}
          <div class="form-field"><label for="contact-type">${esc(tr("inquiryType"))}</label><select id="contact-type" name="type">${typeOptions.map(([value, key]) => `<option value="${value}" ${type === value ? "selected" : ""}>${esc(tr(key))}</option>`).join("")}</select></div>
          <div class="form-field"><label for="preferred-contact">${esc(tr("preferredContact"))}</label><select id="preferred-contact" name="preferredContact"><option value="email">${esc(tr("emailContact"))}</option><option value="phone">${esc(tr("phoneContact"))}</option></select></div>
          <div class="form-field full"><label for="contact-vehicle">${esc(tr("vehicleField"))}</label><select id="contact-vehicle" name="vehicleId"><option value="">${esc(tr("any"))}</option>${state.vehicles.map((car) => `<option value="${esc(car.id)}" ${car.id === vehicleId ? "selected" : ""}>${esc(carName(car))}</option>`).join("")}</select></div>
          <div class="form-field"><label for="contact-date">${esc(tr("preferredDate"))}</label><input id="contact-date" type="date" name="preferredDate" min="${new Date().toISOString().slice(0,10)}" ${type === "viewing" ? "required" : ""}></div>
          <div class="form-field full"><label for="contact-message">${esc(tr("message"))}</label><textarea id="contact-message" name="message" minlength="10" maxlength="3000" required placeholder="${esc(tr("contactBody"))}"></textarea></div>
          <p class="form-status full" id="contact-status" role="status" aria-live="polite"></p><button class="button button-primary form-submit" type="submit">${esc(tr("sendInquiry"))} ↗</button>
        </form></div></section>`;
    if (vehicle) document.getElementById("contact-message").value = `${tr("vehicleInquiry")}: ${carName(vehicle)}`;
  }

  function formField(name, labelKey, type, required, extra = "") {
    const isRequired = required ? "required" : "";
    return `<div class="form-field"><label for="field-${name}">${esc(tr(labelKey))}${required ? " *" : ""}</label><input id="field-${name}" name="${name}" type="${type}" ${isRequired} maxlength="${name === "email" ? "254" : "100"}" ${extra}></div>`;
  }

  function renderAccount() {
    if (state.user) {
      window.location.hash = "#/dashboard";
      return;
    }
    app.innerHTML = `<section class="page-shell"><div class="page-intro"><p class="eyebrow">VELOCITY / ${esc(tr("account"))}</p><h1>${esc(tr("welcomeBack"))}</h1></div><div class="auth-layout"><aside class="auth-promo"><span class="eyebrow">${esc(tr("collection"))}</span><h2>${esc(tr("accountIntro"))}</h2><p>${esc(tr("demoNotice"))}</p></aside><div class="auth-content"><div class="auth-tabs"><button type="button" data-auth-mode="login" aria-pressed="${state.authMode === "login"}">${esc(tr("signIn"))}</button><button type="button" data-auth-mode="register" aria-pressed="${state.authMode === "register"}">${esc(tr("createAccount"))}</button></div><p class="auth-description">${esc(tr(state.authMode === "login" ? "accountIntro" : "registerIntro"))}</p><form class="auth-form" id="auth-form">${state.authMode === "register" ? formField("name", "name", "text", true, "autocomplete=\"name\"") : ""}${formField("email", "email", "email", true, "autocomplete=\"email\"")}<div class="form-field"><label for="auth-password">${esc(tr("password"))}</label><input id="auth-password" name="password" type="password" required minlength="12" maxlength="200" autocomplete="${state.authMode === "login" ? "current-password" : "new-password"}"><small class="filter-note">${esc(tr("passwordHint"))}</small></div><button class="forgot-button" type="button" data-forgot>${esc(tr("forgotPassword"))}</button><p class="form-status" id="auth-status" role="status" aria-live="polite"></p><button class="button button-primary form-submit" type="submit">${esc(tr(state.authMode === "login" ? "signIn" : "createAccount"))} ↗</button></form></div></div></section>`;
  }

  async function renderDashboard(sequence) {
    if (!state.user) {
      app.innerHTML = `<section class="page-shell"><div class="page-intro"><h1>${esc(tr("accountDashboard"))}</h1><p>${esc(tr("accountRequired"))}</p><a class="button button-primary" href="#/account">${esc(tr("signIn"))}</a></div></section>`;
      return;
    }
    const account = await api("/api/account");
    if (sequence !== routeSequence) return;
    app.innerHTML = `<section class="page-shell"><div class="page-intro"><p class="eyebrow">VELOCITY / ${esc(tr("dashboard"))}</p><h1>${esc(tr("accountDashboard"))}</h1><p>${esc(account.user.name)} · ${esc(account.user.email)}</p></div><div class="dashboard-layout"><aside class="dashboard-sidebar"><h2>${esc(account.user.name)}</h2><p>${esc(account.user.email)}</p><button type="button" class="button button-outline" data-sign-out>${esc(tr("signOut"))}</button>    </aside><section class="dashboard-panel"><div class="dashboard-stats"><div class="dashboard-stat"><strong>${number(account.favorites.length)}</strong><span>${esc(tr("savedCars"))}</span></div><div class="dashboard-stat"><strong>${number(account.inquiries.length)}</strong><span>${esc(tr("inquiries"))}</span></div><div class="dashboard-stat"><strong>${esc(account.user.role)}</strong><span>${esc(tr("account"))}</span></div></div><h2>${esc(tr("profile"))}</h2><form class="auth-form" id="profile-form">${formField("name","name","text",true,`value="${esc(account.user.name)}"`)}${formField("email","email","email",true,`value="${esc(account.user.email)}"`)}<div class="form-field"><label for="profile-password">${esc(tr("password"))} / ${esc(tr("newPassword"))}</label><input id="profile-password" type="password" name="newPassword" minlength="12" maxlength="200" autocomplete="new-password"></div><div class="form-field"><label for="current-password">${esc(tr("currentPassword"))}</label><input id="current-password" type="password" name="currentPassword" autocomplete="current-password"></div><p class="form-status" id="profile-status" role="status" aria-live="polite"></p><button class="button button-primary form-submit" type="submit">${esc(tr("saveChanges"))}</button></form><h2>${esc(tr("savedCars"))}</h2>${account.favorites.length ? `<div class="vehicle-grid">${account.favorites.map(cardMarkup).join("")}</div>` : `<p class="filter-note">${esc(tr("favoritesEmpty"))}</p>`}<h2>${esc(tr("inquiries"))}</h2>${account.inquiries.length ? `<div class="admin-list">${account.inquiries.map((item) => `<div class="admin-row"><strong>#${number(item.id)}</strong><span>${esc(item.type)}</span><span>${esc(item.status)}</span><span>${esc(item.createdAt.slice(0,10))}</span></div>`).join("")}</div>` : `<p class="filter-note">${esc(tr("inquiryHistoryEmpty"))}</p>`}</section></div></section>`;
  }

  async function renderAdmin(sequence) {
    if (!state.user) {
      app.innerHTML = `<section class="page-shell admin-panel"><div class="page-intro"><p class="eyebrow">VELOCITY / ${esc(tr("adminTitle"))}</p><h1>${esc(tr("adminTitle"))}</h1><p>${esc(tr("adminOnly"))}</p></div><div class="admin-denied"><h2>${esc(tr("adminOnlyDemo"))}</h2><p>${esc(tr("adminIntro"))}</p><a class="button button-primary" href="#/account">${esc(tr("adminSignIn"))}</a></div></section>`;
      return;
    }
    if (state.user.role !== "admin") {
      app.innerHTML = `<section class="page-shell admin-panel"><div class="page-intro"><h1>${esc(tr("adminTitle"))}</h1></div><div class="admin-denied"><h2>${esc(tr("unauthorized"))}</h2><a class="button button-outline" href="#/dashboard">${esc(tr("dashboard"))}</a></div></section>`;
      return;
    }
    const [overview, inventory, inquiryResult, articleResult] = await Promise.all([
      api("/api/admin/overview"), api("/api/admin/vehicles"), api("/api/admin/inquiries"), api("/api/admin/articles")
    ]);
    if (sequence !== routeSequence) return;
    state.adminVehicles = inventory.vehicles;
    state.adminInquiries = inquiryResult.inquiries;
    state.adminArticles = articleResult.articles;
    app.innerHTML = `<section class="page-shell admin-panel"><div class="page-intro"><p class="eyebrow">VELOCITY / ${esc(tr("adminTitle"))}</p><h1>${esc(tr("adminTitle"))}</h1><p>${esc(tr("adminIntro"))} ${esc(tr("adminDemoNote"))}</p></div><div class="admin-kpis"><div class="admin-kpi"><strong>${number(overview.totalListings)}</strong><span>${esc(tr("totalListings"))}</span></div><div class="admin-kpi"><strong>${number(overview.publishedListings)}</strong><span>${esc(tr("publishedListings"))}</span></div><div class="admin-kpi"><strong>${number(overview.totalInquiries)}</strong><span>${esc(tr("totalInquiries"))}</span></div><div class="admin-kpi"><strong>${number(overview.newInquiries)}</strong><span>${esc(tr("newInquiries"))}</span></div></div><div class="admin-tabs"><button type="button" data-admin-tab="overview" aria-pressed="${state.adminTab === "overview"}">${esc(tr("adminOverview"))}</button><button type="button" data-admin-tab="vehicles" aria-pressed="${state.adminTab === "vehicles"}">${esc(tr("adminInventory"))}</button><button type="button" data-admin-tab="inquiries" aria-pressed="${state.adminTab === "inquiries"}">${esc(tr("adminInquiries"))}</button><button type="button" data-admin-tab="stories" aria-pressed="${state.adminTab === "stories"}">${esc(tr("journal"))}</button></div><div id="admin-view"></div></section>`;
    renderAdminTab();
  }

  function renderAdminTab() {
    const host = document.getElementById("admin-view");
    if (!host) return;
    if (state.adminTab === "overview") {
      host.innerHTML = `<div class="notice blue">${esc(tr("adminDemoNote"))}</div><div class="admin-list">${state.adminVehicles.slice(0, 8).map((car) => `<div class="admin-row"><strong>${esc(carName(car))}</strong><span>${esc(car.brand)}</span><span>${price(car.price)}</span><span>${car.published ? esc(tr("publish")) : esc(tr("unpublish"))}</span></div>`).join("")}</div>`;
    } else if (state.adminTab === "vehicles") {
      host.innerHTML = `<h2>${esc(state.editingVehicle ? tr("editVehicle") : tr("addVehicle"))}</h2>${adminVehicleForm(state.editingVehicle)}<h2>${esc(tr("adminInventory"))} (${number(state.adminVehicles.length)})</h2><div class="admin-list">${state.adminVehicles.map((car) => `<div class="admin-row"><strong>${esc(carName(car))}</strong><span>${esc(car.brand)} · ${number(car.year)}</span><span>${price(car.price)}</span><span>${car.published ? esc(tr("publish")) : esc(tr("unpublish"))}</span><button type="button" data-admin-edit="${esc(car.id)}">${esc(tr("editVehicle"))}</button><button type="button" data-admin-publish="${esc(car.id)}">${esc(car.published ? tr("unpublish") : tr("publish"))}</button><button type="button" data-admin-delete="${esc(car.id)}">${esc(tr("delete"))}</button></div>`).join("") || `<p>${esc(tr("noVehicles"))}</p>`}</div>`;
    } else if (state.adminTab === "inquiries") {
      host.innerHTML = `<h2>${esc(tr("adminInquiries"))}</h2><div class="admin-list">${state.adminInquiries.map((item) => `<article class="admin-row"><strong>#${number(item.id)} · ${esc(item.name)}</strong><span>${esc(item.email)}</span><span>${esc(item.type)}</span><span>${esc(item.message)}</span><select data-inquiry-status="${item.id}"><option value="new" ${item.status === "new" ? "selected" : ""}>new</option><option value="contacted" ${item.status === "contacted" ? "selected" : ""}>contacted</option><option value="closed" ${item.status === "closed" ? "selected" : ""}>closed</option></select><input data-inquiry-note="${item.id}" value="${esc(item.internalNote)}" placeholder="${esc(tr("internalNote"))}"><button type="button" data-inquiry-update="${item.id}">${esc(tr("update"))}</button></article>`).join("") || `<p>${esc(tr("noInquiries"))}</p>`}</div>`;
    } else {
      host.innerHTML = `<h2>${esc(state.editingArticle ? tr("editArticle") : tr("createArticle"))}</h2>${adminArticleForm(state.editingArticle)}<h2>${esc(tr("journal"))} (${number(state.adminArticles.length)})</h2><div class="admin-list">${state.adminArticles.map((article) => `<div class="admin-row"><strong>${esc(article.title)}</strong><span>${esc(article.category)}</span><span>${esc(article.published)}</span><span>${article.publishedState ? esc(tr("publishedState")) : esc(tr("unpublish"))}</span><button type="button" data-article-edit="${esc(article.id)}">${esc(tr("editArticle"))}</button><button type="button" data-article-delete="${esc(article.id)}">${esc(tr("delete"))}</button></div>`).join("") || `<p>${esc(tr("noArticlesAdmin"))}</p>`}</div>`;
    }
  }

  function adminArticleForm(article = null) {
    const data = article || { id: "", category: "", title: "", excerpt: "", body: "", author: "", readingMinutes: 5, published: new Date().toISOString().slice(0, 10), image: "", publishedState: true };
    const input = (name, type = "text", required = true) => `<div class="form-field"><label for="article-${name}">${esc(tr(({ id: "articleId", category: "articleCategory", title: "articleTitle", excerpt: "excerpt", author: "author", readingMinutes: "readingMinutes", published: "publishedDate", image: "imagePath" })[name]))}</label><input id="article-${name}" name="${name}" type="${type}" value="${esc(data[name])}" ${name === "id" && article ? "readonly" : ""} ${required ? "required" : ""} ${name === "readingMinutes" ? 'min="1" max="60"' : ""}></div>`;
    return `<form class="admin-vehicle-form" id="admin-article-form">${input("id")}${input("category")}${input("title")}${input("excerpt")}${input("author")}${input("readingMinutes","number")}${input("published","date")}${input("image")}<div class="form-field full"><label for="article-body">${esc(tr("message"))}</label><textarea id="article-body" name="body" required>${esc(data.body)}</textarea></div><label class="form-field"><span>${esc(tr("publishedState"))}</span><input name="publishedState" type="checkbox" ${data.publishedState ? "checked" : ""}></label><button class="button button-primary" type="submit">${esc(article ? tr("saveChanges") : tr("createArticle"))}</button>${article ? `<button class="button button-outline" type="button" data-article-cancel>${esc(tr("cancel"))}</button>` : ""}</form>`;
  }

  function adminVehicleForm(car = null) {
    const c = car || { brand: "", model: "", year: 2024, price: 100000, mileage: 0, engine: "", horsepower: 400, acceleration: 4, topSpeed: 180, transmission: "", fuel: "", drivetrain: "", bodyStyle: "", dimensions: "", condition: "Excellent", location: "", description: "", features: [], images: [SAMPLE_IMAGE], featured: false, published: true };
    const field = (name, label, value, type = "text", required = true) => `<div class="form-field"><label for="admin-${name}">${esc(tr(label))}</label><input id="admin-${name}" name="${name}" type="${type}" value="${esc(Array.isArray(value) ? value.join(", ") : value)}" ${required ? "required" : ""}></div>`;
    return `<form class="admin-vehicle-form" id="admin-vehicle-form">
      ${field("brand","brandField",c.brand)}${field("model","modelField",c.model)}${field("year","year",c.year,"number")}
      ${field("price","price",c.price,"number")}${field("mileage","mileage",c.mileage,"number")}${field("engine","engine",c.engine)}
      ${field("horsepower","horsepowerField",c.horsepower,"number")}${field("acceleration","acceleration",c.acceleration,"number")}${field("topSpeed","topSpeed",c.topSpeed,"number")}
      ${field("transmission","transmission",c.transmission)}${field("fuel","fuel",c.fuel)}${field("drivetrain","drivetrain",c.drivetrain)}
      ${field("bodyStyle","bodyStyle",c.bodyStyle)}${field("dimensions","dimensions",c.dimensions)}${field("condition","condition",c.condition)}
      ${field("location","location",c.location)}${field("features","features",c.features,false ? "text" : "text")}${field("images","images",c.images,"text")}
      <div class="form-field"><label for="admin-description">${esc(tr("description"))}</label><textarea id="admin-description" name="description" required>${esc(c.description)}</textarea></div>
      <label class="form-field"><span>${esc(tr("featuredField"))}</span><input name="featured" type="checkbox" ${c.featured ? "checked" : ""}></label>
      <label class="form-field"><span>${esc(tr("publishedField"))}</span><input name="published" type="checkbox" ${c.published ? "checked" : ""}></label>
      <button class="button button-primary" type="submit">${esc(tr(car ? "saveChanges" : "addVehicle"))}</button>${car ? `<button class="button button-outline" type="button" data-admin-cancel>${esc(tr("cancel"))}</button>` : ""}</form>`;
  }

  function renderLegal(type) {
    const key = type === "privacy" ? "privacy" : "terms";
    const titleKey = type === "privacy" ? "privacyTitle" : "termsTitle";
    const bodyKey = type === "privacy" ? "privacyBody" : "termsBody";
    const copyKey = type === "privacy" ? "privacyList" : "termsBody";
    app.innerHTML = `<article class="page-shell"><div class="page-intro"><p class="eyebrow">VELOCITY / ${esc(tr(key))}</p><h1>${esc(tr(titleKey))}</h1><p>${esc(tr("legalUpdated"))}</p></div><div class="legal-copy"><p>${esc(tr(bodyKey))}</p><h2>${esc(tr(type === "privacy" ? "privacy" : "terms"))}</h2><p>${esc(tr(copyKey))}</p></div></article>`;
  }

  function renderNotFound(message = tr("pageNotFound")) {
    app.innerHTML = `<section class="page-shell page-intro"><p class="eyebrow">VELOCITY / 404</p><h1>${esc(tr("pageNotFound"))}</h1><p>${esc(message)}</p><a class="button button-primary" href="#/home">${esc(tr("backHome"))}</a></section>`;
  }

  function closeMobileMenu() {
    mainNav.classList.remove("is-open");
    const button = document.getElementById("mobile-menu-button");
    button?.setAttribute("aria-expanded", "false");
    button?.setAttribute("aria-label", "Open navigation");
  }

  function persistCompare() {
    localStorage.setItem(compareKey, JSON.stringify(state.compare));
  }

  async function toggleFavorite(id) {
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    localStorage.setItem(favoriteKey, JSON.stringify([...state.favorites]));
    updateHeader();
    if (state.user) {
      try {
        await api("/api/favorites", { method: "PUT", body: JSON.stringify({ vehicleId: id, saved: state.favorites.has(id) }) });
      } catch (error) {
        showToast(error.message, true);
      }
    }
    if (state.route === "favorites" || state.route === "dashboard") localizePage();
    else {
      document.querySelectorAll(`[data-favorite="${CSS.escape(id)}"]`).forEach((button) => {
        const saved = state.favorites.has(id);
        button.classList.toggle("is-saved", saved);
        button.setAttribute("aria-pressed", String(saved));
        button.textContent = saved ? "♥" : "♡";
        button.setAttribute("aria-label", tr(saved ? "unsave" : "save"));
      });
    }
    showToast(tr(state.favorites.has(id) ? "unsave" : "save"));
  }

  function toggleCompare(id) {
    if (state.compare.includes(id)) state.compare = state.compare.filter((item) => item !== id);
    else if (state.compare.length >= 3) {
      showToast(tr("compareLimit"), true);
      return;
    } else state.compare.push(id);
    persistCompare();
    updateHeader();
    if (state.route === "compare") renderCompare();
    else {
      document.querySelectorAll(`[data-compare="${CSS.escape(id)}"]`).forEach((button) => {
        const compared = state.compare.includes(id);
        button.classList.toggle("is-compared", compared);
        button.setAttribute("aria-pressed", String(compared));
        button.setAttribute("aria-label", tr(compared ? "removeFromCompare" : "addToCompare"));
      });
    }
    showToast(state.compare.includes(id) ? tr("addToCompare") : tr("removeFromCompare"));
  }

  function showGallery(photos, index) {
    state.gallery = photos;
    state.galleryIndex = (index + photos.length) % photos.length;
    const photo = photos[state.galleryIndex];
    document.getElementById("gallery-modal-image").src = imagePath(photo);
    document.getElementById("gallery-modal-image").alt = `${tr("imageOf")} ${number(state.galleryIndex + 1)} / ${number(photos.length)}`;
    document.getElementById("gallery-modal-caption").textContent = `${number(state.galleryIndex + 1)} / ${number(photos.length)}`;
    if (!galleryModal.open) galleryModal.showModal();
  }

  function bindPageActions() {
    document.querySelectorAll("[data-favorite]").forEach((button) => {
      button.addEventListener("click", () => toggleFavorite(button.dataset.favorite));
    });
    document.querySelectorAll("[data-compare]").forEach((button) => {
      button.addEventListener("click", () => toggleCompare(button.dataset.compare));
    });
    document.querySelectorAll("[data-share]").forEach((button) => {
      button.addEventListener("click", async () => {
        const url = `${location.origin}${location.pathname}#/vehicle/${encodeURIComponent(button.dataset.share)}`;
        try {
          if (navigator.share) await navigator.share({ title: "VELOCITY", url });
          else {
            await navigator.clipboard.writeText(url);
            showToast(tr("copied"));
          }
        } catch (error) {
          if (error.name !== "AbortError") showToast(error.message, true);
        }
      });
    });
    document.querySelectorAll("[data-clear-filters]").forEach((button) => button.addEventListener("click", clearFilters));
    document.querySelectorAll("[data-remove-filter]").forEach((button) => button.addEventListener("click", () => {
      state.filter[button.dataset.removeFilter] = "";
      state.filter.page = 1;
      renderDiscover();
    }));
    document.querySelectorAll("[data-page]").forEach((button) => button.addEventListener("click", () => {
      state.filter.page = Number(button.dataset.page);
      updateDiscoverResults();
      document.getElementById("discover-grid").scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "start" });
    }));
    document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => {
      state.filter.view = button.dataset.view;
      document.querySelectorAll("[data-view]").forEach((view) => view.setAttribute("aria-pressed", String(view === button)));
      document.getElementById("discover-grid")?.classList.toggle("list-view", state.filter.view === "list");
    }));
    document.querySelectorAll("[data-remove-compare]").forEach((button) => button.addEventListener("click", () => {
      state.compare = state.compare.filter((id) => id !== button.dataset.removeCompare);
      persistCompare();
      renderCompare();
    }));
    document.querySelectorAll("[data-detail-image]").forEach((button) => button.addEventListener("click", () => {
      const index = Number(button.dataset.detailImage);
      const image = document.getElementById("detail-main-image");
      image.src = imagePath(state.gallery[index]);
      document.querySelectorAll("[data-detail-image]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    }));
    document.querySelector("[data-open-gallery]")?.addEventListener("click", () => showGallery(state.gallery, 0));
    document.querySelectorAll("[data-auth-mode]").forEach((button) => button.addEventListener("click", () => {
      state.authMode = button.dataset.authMode;
      renderAccount();
      bindPageActions();
    }));
    document.querySelector("[data-forgot]")?.addEventListener("click", () => showToast(tr("recoveryUnavailable"), true));
    document.querySelector("[data-sign-out]")?.addEventListener("click", signOut);
    document.querySelectorAll("[data-admin-tab]").forEach((button) => button.addEventListener("click", () => {
      state.adminTab = button.dataset.adminTab;
      document.querySelectorAll("[data-admin-tab]").forEach((tab) => tab.setAttribute("aria-pressed", String(tab === button)));
      renderAdminTab();
      bindAdminActions();
    }));
    bindAdminActions();
    document.getElementById("filters-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      for (const [key, value] of form.entries()) state.filter[key] = String(value).trim();
      state.filter.page = 1;
      state.filter.sort = document.getElementById("sort-vehicles").value;
      renderDiscover();
    });
    document.getElementById("sort-vehicles")?.addEventListener("change", (event) => {
      state.filter.sort = event.target.value;
      state.filter.page = 1;
      updateDiscoverResults();
    });
    document.getElementById("contact-form")?.addEventListener("submit", submitInquiry);
    document.getElementById("auth-form")?.addEventListener("submit", submitAuth);
    document.getElementById("profile-form")?.addEventListener("submit", submitProfile);
    document.getElementById("profile-password")?.addEventListener("input", (event) => {
      document.getElementById("current-password").required = Boolean(event.currentTarget.value);
    });
  }

  function clearFilters() {
    state.filter = { q: "", brand: "", minPrice: "", maxPrice: "", year: "", mileage: "", fuel: "", transmission: "", bodyStyle: "", condition: "", horsepower: "", country: "", sort: "featured", view: state.filter.view, page: 1 };
    renderDiscover();
  }

  async function submitInquiry(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = document.getElementById("contact-status");
    const button = form.querySelector(".form-submit");
    status.classList.remove("error");
    if (!form.reportValidity()) {
      status.textContent = tr("formError");
      status.classList.add("error");
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    button.disabled = true;
    button.textContent = tr("sending");
    status.textContent = "";
    try {
      await api("/api/inquiries", { method: "POST", body: JSON.stringify(data) });
      status.textContent = tr("inquirySaved");
      form.reset();
    } catch (error) {
      status.textContent = error.message || tr("inquiryFailed");
      status.classList.add("error");
    } finally {
      button.disabled = false;
      button.textContent = tr("sendInquiry");
    }
  }

  async function submitAuth(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = document.getElementById("auth-status");
    const button = form.querySelector(".form-submit");
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    button.disabled = true;
    status.textContent = "";
    try {
      const endpoint = state.authMode === "login" ? "/api/auth/login" : "/api/auth/register";
      const result = await api(endpoint, { method: "POST", body: JSON.stringify(data) });
      state.user = result.user;
      state.favorites = new Set(readArray(favoriteKey));
      localizePage();
      showToast(tr("authSuccess"));
    } catch (error) {
      status.textContent = error.message || tr("authError");
      status.classList.add("error");
    } finally {
      button.disabled = false;
    }
  }

  async function submitProfile(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const status = document.getElementById("profile-status");
    const button = form.querySelector(".form-submit");
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    button.disabled = true;
    status.classList.remove("error");
    status.textContent = "";
    try {
      const result = await api("/api/account", { method: "PATCH", body: JSON.stringify(data) });
      state.user = result.user;
      updateHeader();
      document.querySelectorAll(".page-intro p").forEach((node) => {
        if (node.textContent.includes("@")) node.textContent = `${result.user.name} · ${result.user.email}`;
      });
      form.elements.newPassword.value = "";
      form.elements.currentPassword.value = "";
      form.elements.currentPassword.required = false;
      status.textContent = tr("profileSaved");
    } catch (error) {
      status.textContent = error.message;
      status.classList.add("error");
    } finally {
      button.disabled = false;
    }
  }

  async function signOut() {
    try {
      await api("/api/auth/logout", { method: "POST", body: "{}" });
      state.user = null;
      state.favorites = new Set(readArray(favoriteKey));
      updateHeader();
      window.location.hash = "#/home";
      showToast(tr("loggedOut"));
    } catch (error) {
      showToast(error.message, true);
    }
  }

  function bindAdminActions() {
    document.getElementById("admin-vehicle-form")?.addEventListener("submit", submitVehicle);
    document.getElementById("admin-article-form")?.addEventListener("submit", submitArticle);
    document.querySelector("[data-admin-cancel]")?.addEventListener("click", () => {
      state.editingVehicle = null;
      renderAdminTab();
      bindAdminActions();
    });
    document.querySelectorAll("[data-admin-edit]").forEach((button) => button.addEventListener("click", () => {
      state.editingVehicle = state.adminVehicles.find((car) => car.id === button.dataset.adminEdit) || null;
      renderAdminTab();
      bindAdminActions();
      document.getElementById("admin-vehicle-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    document.querySelectorAll("[data-admin-publish]").forEach((button) => button.addEventListener("click", async () => {
      const vehicle = state.adminVehicles.find((car) => car.id === button.dataset.adminPublish);
      if (!vehicle) return;
      try {
        await api(`/api/admin/vehicles/${encodeURIComponent(vehicle.id)}`, { method: "PUT", body: JSON.stringify({ published: !vehicle.published }) });
        await refreshAdmin();
      } catch (error) { showToast(error.message, true); }
    }));
    document.querySelectorAll("[data-admin-delete]").forEach((button) => button.addEventListener("click", async () => {
      const vehicle = state.adminVehicles.find((car) => car.id === button.dataset.adminDelete);
      if (!vehicle || !window.confirm(`${tr("delete")}: ${carName(vehicle)}?`)) return;
      try {
        await api(`/api/admin/vehicles/${encodeURIComponent(vehicle.id)}`, { method: "DELETE" });
        state.adminVehicles = state.adminVehicles.filter((car) => car.id !== vehicle.id);
        renderAdminTab();
        bindAdminActions();
        showToast(tr("listingDeleted"));
      } catch (error) { showToast(error.message, true); }
    }));
    document.querySelectorAll("[data-inquiry-update]").forEach((button) => button.addEventListener("click", async () => {
      const id = button.dataset.inquiryUpdate;
      const status = document.querySelector(`[data-inquiry-status="${CSS.escape(id)}"]`).value;
      const internalNote = document.querySelector(`[data-inquiry-note="${CSS.escape(id)}"]`).value;
      try {
        await api(`/api/admin/inquiries/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status, internalNote }) });
        await refreshAdmin();
        showToast(tr("adminStatusUpdated"));
      } catch (error) { showToast(error.message, true); }
    }));
    document.querySelector("[data-article-cancel]")?.addEventListener("click", () => {
      state.editingArticle = null;
      renderAdminTab();
      bindAdminActions();
    });
    document.querySelectorAll("[data-article-edit]").forEach((button) => button.addEventListener("click", () => {
      state.editingArticle = state.adminArticles.find((article) => article.id === button.dataset.articleEdit) || null;
      renderAdminTab();
      bindAdminActions();
      document.getElementById("admin-article-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    document.querySelectorAll("[data-article-delete]").forEach((button) => button.addEventListener("click", async () => {
      const article = state.adminArticles.find((item) => item.id === button.dataset.articleDelete);
      if (!article || !window.confirm(`${tr("delete")}: ${article.title}?`)) return;
      try {
        await api(`/api/admin/articles/${encodeURIComponent(article.id)}`, { method: "DELETE" });
        state.adminArticles = state.adminArticles.filter((item) => item.id !== article.id);
        renderAdminTab();
        bindAdminActions();
        showToast(tr("articleDeleted"));
      } catch (error) { showToast(error.message, true); }
    }));
  }

  async function submitArticle(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    const data = Object.fromEntries(fd.entries());
    data.readingMinutes = Number(data.readingMinutes);
    data.publishedState = fd.has("publishedState");
    const article = state.editingArticle;
    try {
      await api(article ? `/api/admin/articles/${encodeURIComponent(article.id)}` : "/api/admin/articles", {
        method: article ? "PUT" : "POST",
        body: JSON.stringify(data)
      });
      const response = await api("/api/admin/articles");
      state.adminArticles = response.articles;
      state.editingArticle = null;
      renderAdminTab();
      bindAdminActions();
      showToast(tr("articleSaved"));
    } catch (error) { showToast(error.message, true); }
  }

  async function submitVehicle(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    const data = Object.fromEntries(fd.entries());
    for (const key of ["year", "price", "mileage", "horsepower", "acceleration", "topSpeed"]) data[key] = Number(data[key]);
    data.features = String(data.features).split(",").map((value) => value.trim()).filter(Boolean);
    data.images = String(data.images).split(",").map((value) => value.trim()).filter(Boolean);
    data.featured = fd.has("featured");
    data.published = fd.has("published");
    const vehicle = state.editingVehicle;
    try {
      const result = vehicle
        ? await api(`/api/admin/vehicles/${encodeURIComponent(vehicle.id)}`, { method: "PUT", body: JSON.stringify(data) })
        : await api("/api/admin/vehicles", { method: "POST", body: JSON.stringify(data) });
      if (vehicle) state.adminVehicles = state.adminVehicles.map((car) => car.id === vehicle.id ? result.vehicle : car);
      else state.adminVehicles.unshift(result.vehicle);
      state.editingVehicle = null;
      renderAdminTab();
      bindAdminActions();
      showToast(vehicle ? tr("listingSaved") : tr("listingCreated"));
    } catch (error) { showToast(error.message || tr("listingError"), true); }
  }

  async function refreshAdmin() {
    const [overview, inventory, inquiryResult, articleResult] = await Promise.all([
      api("/api/admin/overview"), api("/api/admin/vehicles"), api("/api/admin/inquiries"), api("/api/admin/articles")
    ]);
    state.adminVehicles = inventory.vehicles;
    state.adminInquiries = inquiryResult.inquiries;
    state.adminArticles = articleResult.articles;
    const kpis = document.querySelectorAll(".admin-kpi strong");
    [overview.totalListings, overview.publishedListings, overview.totalInquiries, overview.newInquiries].forEach((value, index) => { if (kpis[index]) kpis[index].textContent = number(value); });
    renderAdminTab();
    bindAdminActions();
  }

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.filter.q = searchInput.value.trim();
    state.filter.page = 1;
    window.location.hash = `#/discover${state.filter.q ? `?q=${encodeURIComponent(state.filter.q)}` : ""}`;
  });
  document.addEventListener("change", (event) => {
    if (event.target.id === "contact-type") {
      document.getElementById("contact-date").required = event.target.value === "viewing";
    }
  });
  document.getElementById("language-switch").addEventListener("click", () => {
    state.language = state.language === "en" ? "fa" : "en";
    localStorage.setItem(languageKey, state.language);
    const route = parseRoute();
    localizePage();
    if (route.name === "discover") renderDiscover(route.query);
  });
  document.getElementById("mobile-menu-button").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    mainNav.classList.toggle("is-open", open);
  });
  document.addEventListener("click", (event) => {
    const searchButton = event.target.closest(".header-search button");
    if (searchButton && window.matchMedia("(max-width: 760px)").matches) {
      event.preventDefault();
      searchForm.classList.toggle("is-open");
      if (searchForm.classList.contains("is-open")) searchInput.focus();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileMenu();
    if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      searchForm.classList.add("is-open");
      searchInput.focus();
    }
  });
  document.querySelectorAll("[data-gallery-close]").forEach((button) => button.addEventListener("click", () => galleryModal.close()));
  document.querySelectorAll("[data-gallery-step]").forEach((button) => button.addEventListener("click", () => showGallery(state.gallery, state.galleryIndex + Number(button.dataset.galleryStep))));
  galleryModal.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      galleryModal.close();
      return;
    }
    if (event.key === "ArrowRight") showGallery(state.gallery, state.galleryIndex + 1);
    if (event.key === "ArrowLeft") showGallery(state.gallery, state.galleryIndex - 1);
  });
  galleryModal.addEventListener("click", (event) => {
    if (event.target === galleryModal) galleryModal.close();
  });
  window.addEventListener("hashchange", localizePage);
  window.addEventListener("storage", (event) => {
    if (event.key !== languageKey && event.key !== favoriteKey && event.key !== compareKey) return;
    if (event.key === languageKey && event.newValue) state.language = event.newValue;
    if (event.key === favoriteKey) state.favorites = new Set(readArray(favoriteKey));
    if (event.key === compareKey) state.compare = readArray(compareKey).slice(0, 3);
    localizePage();
  });

  updateHeader();
  localizePage();
})();
