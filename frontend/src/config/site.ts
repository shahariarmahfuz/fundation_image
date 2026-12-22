export interface PaymentMethodConfig {
  id: "bkash" | "nagad" | "rocket" | "bank";
  label_bn: string;
  label_en: string;
  accountType: string;
  number: string;
  isPlaceholder: boolean;
  instructions_bn: string;
}

export const SITE_CONFIG = {
  nameBn: "ভ্রাতৃত্ব ফাউন্ডেশন",
  nameEn: "Bhratritya Foundation",
  taglineBn: "আল্লাহর সন্তুষ্টির উদ্দেশ্যে মানবতার সেবায়",
  locationBn: "মোগরাপাড়া, সোনারগাঁও, নারায়ণগঞ্জ, বাংলাদেশ",
  locationShortBn: "সোনারগাঁও (মোগরাপাড়া), নারায়ণগঞ্জ",
  descriptionBn:
    "সোনারগাঁও (মোগরাপাড়া), নারায়ণগঞ্জের একটি স্থানীয় মানবিক ও ভ্রাতৃত্বপূর্ণ কল্যাণ সংস্থা। সুদমুক্ত কর্জে হাসানা, চিকিৎসা, বিবাহ, শিক্ষা ও জরুরি সহায়তায় শতভাগ স্বচ্ছ হিসাব।",
  contact: {
    helplinePlaceholder: "[আপনার হেল্পলাইন নম্বর যুক্ত করুন]",
    emailPlaceholder: "contact@bhratritya-placeholder.example",
    officeAddressBn: "মোগরাপাড়া ইউনিয়ন, সোনারগাঁও, নারায়ণগঞ্জ (পূর্ণ ঠিকানা শীঘ্রই যুক্ত হবে)",
    registrationPlaceholder: "[সরকারি নিবন্ধন নম্বর চূড়ান্ত হলে এখানে যুক্ত করা হবে]",
    facebookUrl: "",
    youtubeUrl: "",
  },
  // Plug in real verified payment numbers here before public launch.
  paymentAccounts: {
    bkash: {
      id: "bkash",
      label_bn: "বিকাশ (bKash)",
      label_en: "bKash",
      accountType: "Personal / Send Money (প্লেসহোল্ডার)",
      number: "01XXX-XXXXXX",
      isPlaceholder: true,
      instructions_bn:
        "বিকাশ অ্যাপ থেকে 'Send Money' অপশনে গিয়ে নম্বরে অর্থ পাঠান এবং প্রাপ্ত TrxID নিচের ফর্মে উল্লেখ করুন।",
    },
    nagad: {
      id: "nagad",
      label_bn: "নগদ (Nagad)",
      label_en: "Nagad",
      accountType: "Personal / Send Money (প্লেসহোল্ডার)",
      number: "01XXX-XXXXXX",
      isPlaceholder: true,
      instructions_bn:
        "নগদ অ্যাপ থেকে 'Send Money' করে ট্রানজেকশন আইডি (TrxID) সংরক্ষণ করুন ও নিচে জমা দিন।",
    },
    rocket: {
      id: "rocket",
      label_bn: "রকেট (Rocket)",
      label_en: "Rocket",
      accountType: "Personal (প্লেসহোল্ডার)",
      number: "01XXX-XXXXXX-X",
      isPlaceholder: true,
      instructions_bn:
        "রকেট অ্যাপ বা *322# ডায়াল করে অর্থ পাঠিয়ে প্রাপ্ত TxnId নিচে জমা দিন।",
    },
    bank: {
      bankName: "[ব্যাংকের নাম যুক্ত করুন]",
      accountName: "ভ্রাতৃত্ব ফাউন্ডেশন (Bhratritya Foundation)",
      accountNumber: "[অ্যাকাউন্ট নম্বর যুক্ত করুন]",
      branch: "[শাখার নাম, নারায়ণগঞ্জ]",
      routingNumber: "[রাউটিং নম্বর যুক্ত করুন]",
      isPlaceholder: true,
    },
  },
} as const;
