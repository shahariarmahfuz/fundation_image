import type { OverviewResponse, SiteSettingsMap } from "@/types/api";

export const DEFAULT_SETTINGS: SiteSettingsMap = {
  brand: {
    name_bn: "ভ্রাতৃত্ব ফাউন্ডেশন",
    name_en: "Bhratritya Foundation",
    tagline_bn: "মানবতার সেবায়, স্বচ্ছতার সাথে",
  },
  contact: {
    helpline: "+880 1700-000000 (Demo)",
    email: "info@bhratritya.example",
    address_bn: "[নমুনা ঠিকানা] বাড়ি ১২, রোড ৪, ধানমন্ডি, ঢাকা-১২০৫",
  },
  registration: {
    status: "demo_placeholder",
    label_bn: "[নমুনা নিবন্ধন নম্বর — চূড়ান্ত হলে হালনাগাদ করা হবে]",
    reg_no: "PENDING-DEMO-0000",
  },
  hero_slides: [
    {
      title_bn: "একসাথে গড়ি সহমর্মিতার বাংলাদেশ",
      subtitle_bn:
        "[নমুনা তথ্য] প্রতিটি অনুদানের স্বচ্ছ হিসাব ও মাঠপর্যায়ের প্রতিবেদন সবার জন্য উন্মুক্ত।",
      cta_label_bn: "অনুদান দিন",
      cta_href: "/donate",
      image_url: "/images/hero-1.jpg",
    },
    {
      title_bn: "বিশুদ্ধ পানি ও সাদাকায়ে জারিয়াহ",
      subtitle_bn:
        "[নমুনা তথ্য] গ্রামীণ জনপদে নিরাপদ পানির গভীর নলকূপ ও দীর্ঘস্থায়ী কল্যাণমূলক প্রকল্প।",
      cta_label_bn: "তহবিলসমূহ দেখুন",
      cta_href: "/funds/sadaqah-jariah",
      image_url: "/images/hero-2.jpg",
    },
    {
      title_bn: "শীতার্ত ও অসহায় মানুষের পাশে",
      subtitle_bn:
        "[নমুনা তথ্য] যাচাইকৃত পরিবারগুলোর হাতে পৌঁছে যায় আপনার আমানতের অর্থ ও সহায়তা।",
      cta_label_bn: "স্বচ্ছতা খাতা দেখুন",
      cta_href: "/transparency",
      image_url: "/images/hero-3.jpg",
    },
  ],
  payment_accounts: {
    bkash: {
      label: "bKash (Demo)",
      account_type: "Personal / Send Money",
      number: "01700-000001",
    },
    nagad: {
      label: "Nagad (Demo)",
      account_type: "Personal / Send Money",
      number: "01700-000002",
    },
    rocket: {
      label: "Rocket (Demo)",
      account_type: "Personal",
      number: "01700-000003-0",
    },
    bank: {
      label: "Bank Transfer (Demo)",
      bank_name: "[Demo Bank Bangladesh]",
      account_name: "Bhratritya Foundation (Placeholder)",
      account_number: "0000-0000-0000",
      branch: "Dhanmondi Branch, Dhaka",
      routing_number: "000000000",
      swift_code: "DEMOBDDH",
    },
  },
  social_links: {
    facebook: "https://facebook.com/example-placeholder",
    youtube: "https://youtube.com/@example-placeholder",
    linkedin: "",
  },
};

export const FALLBACK_OVERVIEW: OverviewResponse = {
  total_raised: "0.00",
  total_disbursed: "0.00",
  available_balance: "0.00",
  total_beneficiaries: 0,
  total_activities: 0,
  featured_funds: [],
  latest_activities: [],
  site_settings: DEFAULT_SETTINGS,
};
