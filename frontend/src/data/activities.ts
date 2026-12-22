export type ActivityCategory =
  | "কর্জে হাসানা"
  | "বিবাহ সহায়তা"
  | "চিকিৎসা সহায়তা"
  | "ইফতার সামগ্রী"
  | "বিধবা ও অসহায় সহায়তা"
  | "শীতবস্ত্র"
  | "শিক্ষা সহায়তা";

export type FilterTab =
  | "সব"
  | "কর্জে হাসানা"
  | "চিকিৎসা"
  | "বিবাহ"
  | "শিক্ষা ও ত্রাণ";

export interface VerifiedActivity {
  id: string;
  caseCode: string;
  slug: string;
  category: ActivityCategory;
  filterGroup: Exclude<FilterTab, "সব">;
  village: string;
  areaDetail?: string;
  dateLabel: string;
  isoDate: string;
  titleBn: string;
  summaryBn: string;
  storyBn: string[];
  amount: number;
  image: string;
  privacyNote: string;
  isRepeatLoan?: boolean;
  beneficiaryLabel: string;
}

export interface CommunityEvent {
  id: string;
  slug: string;
  titleBn: string;
  locationBn: string;
  dateLabel: string;
  summaryBn: string;
  image: string;
}

export const VILLAGES = [
  "দুর্গাপ্রসাদ",
  "চান্দের চক",
  "দুধঘাটা",
  "মঙ্গলের গাঁও",
  "কুরবানপুর",
  "কাজির গাও",
  "কাফরদী",
] as const;

export const VERIFIED_ACTIVITIES: VerifiedActivity[] = [
  {
    id: "act-01",
    caseCode: "BF-01",
    slug: "durgaprasad-widow-business-qard-1",
    category: "কর্জে হাসানা",
    filterGroup: "কর্জে হাসানা",
    village: "দুর্গাপ্রসাদ",
    dateLabel: "যাচাইকৃত উদ্যোগ",
    isoDate: "2026-01-15",
    titleBn: "বিধবা মহিলার ব্যবসায় স্বাবলম্বী হতে সুদমুক্ত সহায়তা",
    summaryBn:
      "দুর্গাপ্রসাদের একজন অসহায় বিধবা বোনের ছোট ব্যবসা শুরু ও সচল রাখতে কর্জে হাসানা প্রদান।",
    storyBn: [
      "স্থানীয় যাচাইয়ের ভিত্তিতে দুর্গাপ্রসাদ গ্রামের একজন বিধবা মহিলার স্বনির্ভর আয়ের পথ তৈরি করতে ভ্রাতৃত্ব ফাউন্ডেশন থেকে ৩,০০০৳ সুদমুক্ত কর্জে হাসানা প্রদান করা হয়।",
      "দান-নির্ভরতার বদলে নিজের পরিশ্রমে সম্মানজনকভাবে সংসার চালানোর সুযোগ তৈরি করাই কর্জে হাসানা উদ্যোগের মূল লক্ষ্য।",
    ],
    amount: 3000,
    image: "/images/self-reliance.jpg",
    privacyNote: "সম্মানজনক গোপনীয়তা রক্ষিত • যাচাইকৃত কেস",
    beneficiaryLabel: "একজন বিধবা বোন (দুর্গাপ্রসাদ)",
  },
  {
    id: "act-02",
    caseCode: "BF-02",
    slug: "chander-chak-orphan-school-dues",
    category: "শিক্ষা সহায়তা",
    filterGroup: "শিক্ষা ও ত্রাণ",
    village: "চান্দের চক",
    dateLabel: "যাচাইকৃত উদ্যোগ",
    isoDate: "2026-02-01",
    titleBn: "এতিম শিক্ষার্থীর স্কুলের বকেয়া বেতন পরিশোধ",
    summaryBn:
      "চান্দের চক গ্রামের একজন এতিম ছাত্রের পড়াশোনা অব্যাহত রাখতে বকেয়া স্কুল ফি পরিশোধ করা হয়েছে।",
    storyBn: [
      "অর্থের অভাবে যেন কোনো এতিম সন্তানের পড়াশোনা বন্ধ না হয়ে যায় — এই মানবিক দায়িত্ববোধ থেকে চান্দের চক গ্রামের এক শিক্ষার্থীর বকেয়া বেতন ২,০০০৳ পরিশোধ করা হয়।",
      "স্থানীয় প্রতিনিধিদের মাধ্যমে সরাসরি শিক্ষাপ্রতিষ্ঠানের হিসাব যাচাই করে সহায়তাটি নিশ্চিত করা হয়েছে।",
    ],
    amount: 2000,
    image: "/images/education-aid.jpg",
    privacyNote: "শিশুর মর্যাদা ও গোপনীয়তা রক্ষিত",
    beneficiaryLabel: "একজন এতিম শিক্ষার্থী (চান্দের চক)",
  },
  {
    id: "act-03",
    caseCode: "BF-03",
    slug: "durgaprasad-watermelon-vendor-qard",
    category: "কর্জে হাসানা",
    filterGroup: "কর্জে হাসানা",
    village: "দুর্গাপ্রসাদ",
    dateLabel: "যাচাইকৃত উদ্যোগ",
    isoDate: "2026-02-20",
    titleBn: "ক্ষুদ্র তরমুজ ব্যবসায়ীর ব্যবসা চলমান রাখতে সুদমুক্ত ঋণ",
    summaryBn:
      "মৌসুমি পুঁজির অভাবে ব্যবসা থেমে যাওয়া রোধে দুর্গাপ্রসাদের এক পরিশ্রমী ব্যবসায়ীকে কর্জে হাসানা প্রদান।",
    storyBn: [
      "পুঁজির সংকটে পড়ে মৌসুমি তরমুজ ব্যবসা টিকিয়ে রাখতে হিমশিম খাচ্ছিলেন দুর্গাপ্রসাদের একজন অসচ্ছল ক্ষুদ্র ব্যবসায়ী।",
      "সুদের বোঝা ছাড়াই তার ব্যবসা সচল রাখতে ফাউন্ডেশনের পক্ষ থেকে ৯,০০০৳ কর্জে হাসানা দেওয়া হয়েছে, যাতে তিনি আয় করে ধীরে ধীরে তা পরিশোধ করতে পারেন।",
    ],
    amount: 9000,
    image: "/images/hero-1.jpg",
    privacyNote: "যাচাইকৃত স্থানীয় উদ্যোগ • গোপনীয়তা রক্ষিত",
    beneficiaryLabel: "একজন ক্ষুদ্র ব্যবসায়ী (দুর্গাপ্রসাদ)",
  },
  {
    id: "act-04",
    caseCode: "BF-04",
    slug: "winter-blanket-distribution-25",
    category: "শীতবস্ত্র",
    filterGroup: "শিক্ষা ও ত্রাণ",
    village: "সব গ্রাম",
    dateLabel: "শীতকালীন কর্মসূচি",
    isoDate: "2026-01-10",
    titleBn: "২৫ জন অসহায় ও প্রবীণ ব্যক্তির মাঝে কম্বল বিতরণ",
    summaryBn:
      "সোনারগাঁওয়ের বিভিন্ন গ্রামের ২৫ জন শীতার্ত মানুষের হাতে শীতবস্ত্র (কম্বল) পৌঁছে দেওয়া হয়েছে।",
    storyBn: [
      "শীতের তীব্রতায় কষ্টে থাকা প্রবীণ ও ছিন্নমূল মানুষদের পাশে দাঁড়াতে সব গ্রামের তালিকা যাচাই করে ২৫ জনের হাতে মানসম্মত কম্বল তুলে দেওয়া হয়।",
      "সদস্যদের সম্মিলিত তহবিল থেকে মোট ২,৫০০৳ ব্যয়ে এই কর্মসূচি সফলভাবে সম্পন্ন হয়েছে।",
    ],
    amount: 2500,
    image: "/images/hero-3.jpg",
    privacyNote: "সম্মিলিত কমিউনিটি বিতরণ • ২৫ জন উপকারভোগী",
    beneficiaryLabel: "২৫ জন শীতার্ত ব্যক্তি",
  },
  {
    id: "act-05",
    caseCode: "BF-05",
    slug: "ramadan-iftar-distribution-25-families",
    category: "ইফতার সামগ্রী",
    filterGroup: "শিক্ষা ও ত্রাণ",
    village: "সব গ্রাম",
    dateLabel: "রমজান কর্মসূচি",
    isoDate: "2026-03-08",
    titleBn: "রমজান মাসে ২৫টি পরিবারে ইফতার সামগ্রী বিতরণ",
    summaryBn:
      "পবিত্র রমজানে অসচ্ছল ২৫টি পরিবারের ঘরে সম্মানের সাথে ইফতার সামগ্রী পৌঁছে দেওয়া হয়েছে।",
    storyBn: [
      "পবিত্র রমজান মাসের বরকত ও ভ্রাতৃত্ববোধ ভাগাভাগি করে নিতে আশপাশের গ্রামগুলোর ২৫টি অসচ্ছল পরিবারে ইফতার সামগ্রী বিতরণ করা হয়।",
      "মোট ৫,০০০৳ ব্যয়ে প্রয়োজনীয় নিত্যপণ্য ক্রয় করে সদস্যরা সরাসরি পরিবারগুলোর বাড়িতে পৌঁছে দেন।",
    ],
    amount: 5000,
    image: "/images/hero-1.jpg",
    privacyNote: "সম্মিলিত কমিউনিটি বিতরণ • ২৫টি পরিবার",
    beneficiaryLabel: "২৫টি অসচ্ছল পরিবার",
  },
  {
    id: "act-06",
    caseCode: "BF-06",
    slug: "dudhghata-stroke-patient-medical-aid",
    category: "চিকিৎসা সহায়তা",
    filterGroup: "চিকিৎসা",
    village: "দুধঘাটা",
    dateLabel: "যাচাইকৃত উদ্যোগ",
    isoDate: "2026-03-22",
    titleBn: "নিঃসন্তান বিধবা স্ট্রোক রোগীকে চিকিৎসা সহায়তা",
    summaryBn:
      "দুধঘাটা গ্রামের একজন নিঃসন্তান ও অসুস্থ বিধবা বোনের ওষুধ ও চিকিৎসার জন্য আর্থিক সহায়তা।",
    storyBn: [
      "স্ট্রোকে আক্রান্ত হয়ে শয্যাশায়ী হয়ে পড়া দুধঘাটার একজন নিঃসন্তান বিধবা মহিলার তাৎক্ষণিক ওষুধ ও চিকিৎসাসেবার জন্য ১,৫০০৳ সহায়তা প্রদান করা হয়েছে।",
      "স্থানীয়দের মাধ্যমে পরিবারের সার্বিক অবস্থা যাচাই করে এই অর্থ পৌঁছে দেওয়া হয়।",
    ],
    amount: 1500,
    image: "/images/medical-aid.jpg",
    privacyNote: "রোগীর মর্যাদা ও গোপনীয়তা রক্ষিত",
    beneficiaryLabel: "একজন বিধবা রোগী (দুধঘাটা)",
  },
  {
    id: "act-07",
    caseCode: "BF-07",
    slug: "durgaprasad-orphan-marriage-support",
    category: "বিবাহ সহায়তা",
    filterGroup: "বিবাহ",
    village: "দুর্গাপ্রসাদ",
    dateLabel: "যাচাইকৃত উদ্যোগ",
    isoDate: "2026-04-05",
    titleBn: "অসহায় এতিম মেয়ের বিয়ের অনুষ্ঠান সম্পন্ন করতে সহায়তা",
    summaryBn:
      "দুর্গাপ্রসাদের একজন এতিম মেয়ের বিবাহ সুন্দর ও মর্যাদাপূর্ণভাবে সম্পন্ন করতে আর্থিক সহযোগিতা।",
    storyBn: [
      "পরিবারের আর্থিক অসচ্ছলতায় আটকে থাকা একটি এতিম মেয়ের বিয়ের আয়োজন সম্পন্ন করতে ভ্রাতৃত্ব ফাউন্ডেশন ৩,০০০৳ অনুদান প্রদান করেছে।",
      "সম্পূর্ণ প্রক্রিয়াটি স্থানীয় মুরুব্বি ও স্বেচ্ছাসেবকদের তত্ত্বাবধানে নীরবে ও সম্মানের সাথে সম্পন্ন করা হয়।",
    ],
    amount: 3000,
    image: "/images/hero-1.jpg",
    privacyNote: "পরিবারের গোপনীয়তা রক্ষিত • যাচাইকৃত কেস",
    beneficiaryLabel: "একটি এতিম পরিবার (দুর্গাপ্রসাদ)",
  },
  {
    id: "act-08",
    caseCode: "BF-08",
    slug: "durgaprasad-widow-cesarean-medical-aid",
    category: "চিকিৎসা সহায়তা",
    filterGroup: "চিকিৎসা",
    village: "দুর্গাপ্রসাদ",
    dateLabel: "যাচাইকৃত উদ্যোগ",
    isoDate: "2026-04-28",
    titleBn: "অসহায় বিধবা মহিলার সিজার ডেলিভারিতে চিকিৎসা সহায়তা",
    summaryBn:
      "জরুরি প্রসূতি অস্ত্রোপচারের (সিজার) সময় দুর্গাপ্রসাদের এক অসহায় বিধবা পরিবারকে আর্থিক সহযোগিতা।",
    storyBn: [
      "জরুরি সিজারিয়ান ডেলিভারির খরচ মেটাতে অক্ষম হয়ে পড়া দুর্গাপ্রসাদের এক বিধবা মহিলার পাশে দাঁড়িয়ে ফাউন্ডেশন ২,০০০৳ চিকিৎসা সহায়তা প্রদান করে।",
      "মা ও নবজাতকের সুস্থতার খোঁজখবর স্থানীয় স্বেচ্ছাসেবকের মাধ্যমে রাখা হয়েছে।",
    ],
    amount: 2000,
    image: "/images/medical-aid.jpg",
    privacyNote: "রোগীর মর্যাদা ও গোপনীয়তা রক্ষিত",
    beneficiaryLabel: "একজন বিধবা মা (দুর্গাপ্রসাদ)",
  },
  {
    id: "act-09",
    caseCode: "BF-09",
    slug: "durgaprasad-self-reliance-qard-20000",
    category: "কর্জে হাসানা",
    filterGroup: "কর্জে হাসানা",
    village: "দুর্গাপ্রসাদ",
    dateLabel: "বৃহত্তম কর্জে হাসানা",
    isoDate: "2026-05-14",
    titleBn: "শারীরিক প্রতিবন্ধী ভাইকে স্বাবলম্বী করতে সুদমুক্ত ঋণ",
    summaryBn:
      "ব্যবসা ও স্থায়ী স্বাবলম্বিতার লক্ষ্যে দুর্গাপ্রসাদের একজন শারীরিক প্রতিবন্ধী ব্যক্তিকে ২০,০০০৳ কর্জে হাসানা প্রদান।",
    storyBn: [
      "ফাউন্ডেশনের এ যাবৎকালের বৃহত্তম একক কর্জে হাসানা হিসেবে দুর্গাপ্রসাদের একজন শারীরিক প্রতিবন্ধী ভাইকে ২০,০০০৳ সুদমুক্ত পুঁজি প্রদান করা হয়েছে।",
      "শারীরিক সীমাবদ্ধতাকে জয় করে তিনি যেন কারও মুখাপেক্ষী না হয়ে নিজ উদ্যোগে ব্যবসা পরিচালনা ও পরিবারকে সচ্ছল করতে পারেন — এটিই আমাদের অন্যতম প্রধান লক্ষ্য।",
    ],
    amount: 20000,
    image: "/images/self-reliance.jpg",
    privacyNote: "যাচাইকৃত কমিউনিটি কেস • সম্মানজনক গোপনীয়তা রক্ষিত",
    beneficiaryLabel: "একজন শারীরিক প্রতিবন্ধী ভাই (দুর্গাপ্রসাদ)",
  },
  {
    id: "act-10",
    caseCode: "BF-10",
    slug: "mongoler-gaon-stomach-operation-aid",
    category: "চিকিৎসা সহায়তা",
    filterGroup: "চিকিৎসা",
    village: "মঙ্গলের গাঁও",
    dateLabel: "১৯ জুন ২০২৬",
    isoDate: "2026-06-19",
    titleBn: "পাকস্থলীর অপারেশনজনিত রোগীকে চিকিৎসা সহায়তা",
    summaryBn:
      "১৯ জুন ২০২৬ তারিখে মঙ্গলের গাঁওয়ের একজন পাকস্থলীর অস্ত্রোপচারে প্রয়োজনীয় রোগীকে আর্থিক সহায়তা।",
    storyBn: [
      "পাকস্থলীর জটিল অস্ত্রোপচারের চিকিৎসা ব্যয় বহনে অক্ষম মঙ্গলের গাঁওয়ের একজন রোগীকে ১৯ জুন ২০২৬ তারিখে ৪,০০০৳ আর্থিক সহায়তা প্রদান করা হয়।",
      "জরুরি চিকিৎসা ক্ষেত্রে দ্রুত যাচাই করে সহায়তা পৌঁছে দেওয়া ভ্রাতৃত্ব ফাউন্ডেশনের অন্যতম অঙ্গীকার।",
    ],
    amount: 4000,
    image: "/images/medical-aid.jpg",
    privacyNote: "রোগীর গোপনীয়তা রক্ষিত • ১৯ জুন ২০২৬",
    beneficiaryLabel: "একজন রোগী (মঙ্গলের গাঁও)",
  },
  {
    id: "act-11",
    caseCode: "BF-11",
    slug: "kurbanpur-kidney-patient-aid",
    category: "চিকিৎসা সহায়তা",
    filterGroup: "চিকিৎসা",
    village: "কুরবানপুর",
    dateLabel: "১৯ জুন ২০২৬",
    isoDate: "2026-06-19",
    titleBn: "উভয় কিডনি আক্রান্ত রোগীকে আর্থিক চিকিৎসা সহায়তা",
    summaryBn:
      "১৯ জুন ২০২৬ তারিখে কুরবানপুর গ্রামের গুরুতর অসুস্থ একজন কিডনি রোগীকে ৫,০০০৳ সহায়তা।",
    storyBn: [
      "উভয় কিডনি ক্ষতিগ্রস্ত হওয়ায় নিয়মিত চিকিৎসা ও ওষুধ চালিয়ে যাওয়া অত্যন্ত ব্যয়বহুল হয়ে পড়েছিল কুরবানপুরের এই পরিবারের জন্য।",
      "১৯ জুন ২০২৬ তারিখে ভ্রাতৃত্ব ফাউন্ডেশনের তহবিল থেকে ৫,০০০৳ জরুরি সহায়তা হস্তান্তর করা হয়েছে।",
    ],
    amount: 5000,
    image: "/images/medical-aid.jpg",
    privacyNote: "রোগীর গোপনীয়তা রক্ষিত • ১৯ জুন ২০২৬",
    beneficiaryLabel: "একজন কিডনি রোগী (কুরবানপুর)",
  },
  {
    id: "act-12",
    caseCode: "BF-12",
    slug: "mongoler-gaon-widow-two-children-aid",
    category: "বিধবা ও অসহায় সহায়তা",
    filterGroup: "শিক্ষা ও ত্রাণ",
    village: "মঙ্গলের গাঁও",
    areaDetail: "দক্ষিণ পাড়া",
    dateLabel: "১৯ জুন ২০২৬",
    isoDate: "2026-06-19",
    titleBn: "দুই ছোট সন্তানসহ অসহায় বিধবা পরিবারকে সহায়তা",
    summaryBn:
      "মঙ্গলের গাঁও (দক্ষিণ পাড়া)-এ দুই ছোট সন্তান নিয়ে কঠিন সময় পার করা একটি বিধবা পরিবারকে ৪,০০০৳ সহায়তা।",
    storyBn: [
      "স্বামীকে হারিয়ে দুই ছোট সন্তানের ভরণপোষণ চালাতে অসহায় হয়ে পড়েছিল মঙ্গলের গাঁও দক্ষিণ পাড়ার এই পরিবারটি।",
      "১৯ জুন ২০২৬ তারিখে সরাসরি পরিবারটির হাতে ৪,০০০৳ আর্থিক সহায়তা পৌঁছে দেওয়া হয়।",
    ],
    amount: 4000,
    image: "/images/hero-1.jpg",
    privacyNote: "পরিবারের মর্যাদা ও গোপনীয়তা রক্ষিত",
    beneficiaryLabel: "একটি বিধবা পরিবার (মঙ্গলের গাঁও)",
  },
  {
    id: "act-13",
    caseCode: "BF-13",
    slug: "kazir-gaon-medical-aid-july-2026",
    category: "চিকিৎসা সহায়তা",
    filterGroup: "চিকিৎসা",
    village: "কাজির গাও",
    dateLabel: "১২ জুলাই ২০২৬",
    isoDate: "2026-07-12",
    titleBn: "কাজির গাওয়ের অসুস্থ প্রবীণ ব্যক্তিকে চিকিৎসা সহায়তা",
    summaryBn:
      "১২ জুলাই ২০২৬ তারিখে কাজির গাও গ্রামের একজন অসুস্থ ব্যক্তির চিকিৎসার জন্য ৪,০০০৳ আর্থিক সহায়তা।",
    storyBn: [
      "অসুস্থতার কারণে কর্মক্ষমতা হারিয়ে ফেলা কাজির গাও গ্রামের একজন প্রবীণ ব্যক্তির চিকিৎসা ও ওষুধের জন্য ১২ জুলাই ২০২৬ তারিখে ৪,০০০৳ সহায়তা প্রদান করা হয়েছে।",
      "মাসিক আলোচনা সভার পরপরই স্বেচ্ছাসেবকদের মাধ্যমে সহায়তাটি পৌঁছে দেওয়া হয়।",
    ],
    amount: 4000,
    image: "/images/medical-aid.jpg",
    privacyNote: "রোগীর গোপনীয়তা রক্ষিত • ১২ জুলাই ২০২৬",
    beneficiaryLabel: "একজন অসুস্থ প্রবীণ ব্যক্তি (কাজির গাও)",
  },
  {
    id: "act-14",
    caseCode: "BF-14",
    slug: "durgaprasad-shahida-repeat-qard-e-hasana",
    category: "কর্জে হাসানা",
    filterGroup: "কর্জে হাসানা",
    village: "দুর্গাপ্রসাদ",
    dateLabel: "পুনঃঋণ সাফল্য",
    isoDate: "2026-07-15",
    titleBn: "শাহিদা (বিধবা) — পূর্বের ঋণ পরিশোধের পর পুনরায় কর্জে হাসানা",
    summaryBn:
      "প্রথম কর্জে হাসানা সততার সাথে সম্পূর্ণ পরিশোধ করায় দুর্গাপ্রসাদের শাহিদাকে পুনরায় ৫,০০০৳ সুদমুক্ত ঋণ প্রদান।",
    storyBn: [
      "ভ্রাতৃত্ব ফাউন্ডেশনের কর্জে হাসানা মডেলের সবচেয়ে অনুপ্রেরণাদায়ক উদাহরণ শাহিদার এই সাফল্যের গল্প। তিনি প্রথম দফার সুদমুক্ত ঋণ গ্রহণ করে ক্ষুদ্র আয়ের মাধ্যমে সততার সাথে সম্পূর্ণ পরিশোধ করেছেন।",
      "তার এই দায়িত্বশীলতা ও স্বনির্ভরতার ধারাবাহিকতা বজায় রাখতে ফাউন্ডেশন থেকে পুনরায় ৫,০০০৳ কর্জে হাসানা প্রদান করা হয়েছে।",
    ],
    amount: 5000,
    image: "/images/self-reliance.jpg",
    privacyNote: "অনুপ্রেরণাদায়ক পুনঃঋণ সাফল্য • যাচাইকৃত",
    isRepeatLoan: true,
    beneficiaryLabel: "শাহিদা (পুনঃঋণ — দুর্গাপ্রসাদ)",
  },
  {
    id: "act-15",
    caseCode: "BF-15",
    slug: "kafardi-orphan-visually-impaired-marriage-support",
    category: "বিবাহ সহায়তা",
    filterGroup: "বিবাহ",
    village: "কাফরদী",
    areaDetail: "মোগরাপাড়া, সোনারগাঁও",
    dateLabel: "যাচাইকৃত উদ্যোগ",
    isoDate: "2026-07-18",
    titleBn: "এতিম ও দৃষ্টি প্রতিবন্ধী বোনের বিবাহে আর্থিক সহায়তা",
    summaryBn:
      "কাফরদী (মোগরাপাড়া, সোনারগাঁও)-এর একজন এতিম ও দৃষ্টি প্রতিবন্ধী বোনের বিবাহ সম্পন্ন করতে ১৬,৫০০৳ সহায়তা।",
    storyBn: [
      "মোগরাপাড়া ইউনিয়নের কাফরদী গ্রামে একজন এতিম ও দৃষ্টি প্রতিবন্ধী বোনের বিয়ের আয়োজন সম্পন্ন করতে এলাকাবাসীর সহযোগিতার পাশাপাশি ভ্রাতৃত্ব ফাউন্ডেশন ১৬,৫০০৳ সহায়তা প্রদান করেছে।",
      "ফাউন্ডেশনের ইতিহাসে এটি বিবাহ সহায়তা খাতের সবচেয়ে বড় সম্মিলিত উদ্যোগ।",
    ],
    amount: 16500,
    image: "/images/hero-1.jpg",
    privacyNote: "সম্মানজনক গোপনীয়তা রক্ষিত • যাচাইকৃত কেস",
    beneficiaryLabel: "একজন এতিম ও দৃষ্টি প্রতিবন্ধী বোন (কাফরদী)",
  },
  {
    id: "act-16",
    caseCode: "BF-16",
    slug: "chander-chak-small-business-qard-10000",
    category: "কর্জে হাসানা",
    filterGroup: "কর্জে হাসানা",
    village: "চান্দের চক",
    dateLabel: "২০ জুলাই ২০২৬",
    isoDate: "2026-07-20",
    titleBn: "ছোট ব্যবসা সচল রাখতে সুদমুক্ত কর্জে হাসানা (চান্দের চক)",
    summaryBn:
      "২০ জুলাই ২০২৬ তারিখে চান্দের চক গ্রামের একজন ক্ষুদ্র ব্যবসায়ীকে ব্যবসা সচল রাখতে ১০,০০০৳ সুদমুক্ত ঋণ।",
    storyBn: [
      "পুঁজি সংকটে বন্ধ হওয়ার উপক্রম হওয়া একটি ছোট ব্যবসাকে নতুন করে দাঁড় করাতে ২০ জুলাই ২০২৬ তারিখে চান্দের চক গ্রামের একজন পরিশ্রমী ভাইকে ১০,০০০৳ কর্জে হাসানা প্রদান করা হয়েছে।",
      "পরিশোধিত এই অর্থ পরবর্তীতে আরেকটি অসচ্ছল পরিবারের সহায়তায় পুনরায় ব্যবহৃত হবে।",
    ],
    amount: 10000,
    image: "/images/hero-2.jpg",
    privacyNote: "যাচাইকৃত স্থানীয় উদ্যোগ • ২০ জুলাই ২০২৬",
    beneficiaryLabel: "একজন ক্ষুদ্র ব্যবসায়ী (চান্দের চক)",
  },
];

export const COMMUNITY_EVENTS: CommunityEvent[] = [
  {
    id: "evt-01",
    slug: "eid-reunion-durgaprasad",
    titleBn: "ঈদ পুনর্মিলনী",
    locationBn: "দুর্গাপ্রসাদ (পার্টি সেন্টার)",
    dateLabel: "সম্প্রতি সম্পন্ন",
    summaryBn:
      "ভ্রাতৃত্ব ফাউন্ডেশনের সদস্য, শুভাকাঙ্ক্ষী ও স্থানীয় গণ্যমান্য ব্যক্তিদের উপস্থিতিতে আন্তরিক ঈদ পুনর্মিলনী অনুষ্ঠিত হয়েছে।",
    image: "/images/hero-1.jpg",
  },
  {
    id: "evt-02",
    slug: "monthly-meeting-11-july-2026",
    titleBn: "মাসিক আলোচনা সভার কার্যবিবরণী",
    locationBn: "দুর্গাপ্রসাদ",
    dateLabel: "১১ জুলাই ২০২৬",
    summaryBn:
      "আয়-ব্যয়ের পর্যালোচনা, চলমান কর্জে হাসানা কিস্তি এবং আসন্ন মানবিক সহায়তা পরিকল্পনা নিয়ে মাসিক আলোচনা সভা অনুষ্ঠিত হয়।",
    image: "/images/hero-2.jpg",
  },
];

export interface CategorySummary {
  category: ActivityCategory;
  amount: number;
  count: number;
  percentage: number;
}

export function getTotalDistributed(): number {
  return VERIFIED_ACTIVITIES.reduce((sum, item) => sum + item.amount, 0);
}

export function getInitiativeCount(): number {
  return VERIFIED_ACTIVITIES.length;
}

export function getUniqueVillages(): string[] {
  return Array.from(
    new Set(
      VERIFIED_ACTIVITIES.map((a) => a.village).filter((v) => v !== "সব গ্রাম"),
    ),
  );
}

export function getCategoryBreakdown(): CategorySummary[] {
  const total = getTotalDistributed();
  const map = new Map<ActivityCategory, { amount: number; count: number }>();

  for (const item of VERIFIED_ACTIVITIES) {
    const prev = map.get(item.category) ?? { amount: 0, count: 0 };
    map.set(item.category, {
      amount: prev.amount + item.amount,
      count: prev.count + 1,
    });
  }

  return Array.from(map.entries())
    .map(([category, stats]) => ({
      category,
      amount: stats.amount,
      count: stats.count,
      percentage: total > 0 ? Number(((stats.amount / total) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function getActivityBySlug(slug: string): VerifiedActivity | undefined {
  return VERIFIED_ACTIVITIES.find((item) => item.slug === slug);
}

export function getRecentActivities(limit = 6): VerifiedActivity[] {
  return [...VERIFIED_ACTIVITIES]
    .sort((a, b) => b.isoDate.localeCompare(a.isoDate))
    .slice(0, limit);
}

export function getFilteredActivities(options: {
  tab?: FilterTab;
  village?: string;
  search?: string;
}): VerifiedActivity[] {
  const tab = options.tab ?? "সব";
  const village = (options.village ?? "").trim();
  const q = (options.search ?? "").trim().toLowerCase();

  return VERIFIED_ACTIVITIES.filter((item) => {
    if (tab !== "সব" && item.filterGroup !== tab) return false;
    if (village && village !== "সব" && item.village !== village) return false;
    if (q) {
      const hay =
        `${item.caseCode} ${item.category} ${item.village} ${item.titleBn} ${item.summaryBn} ${item.dateLabel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
