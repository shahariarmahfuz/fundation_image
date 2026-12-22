export type FundStatus = "active" | "completed" | "paused";
export type DonationFrequency = "once" | "monthly";
export type PaymentMethod = "bkash" | "nagad" | "rocket" | "bank";
export type DonationStatus = "pending" | "verified" | "rejected";
export type MessageType = "contact" | "volunteer";

export interface AdminPublic {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  admin: AdminPublic;
}

export interface FundWithStats {
  id: string;
  slug: string;
  title_bn: string;
  title_en: string;
  summary_bn: string;
  description_bn: string;
  cover_image_url: string | null;
  preset_amounts_json: number[];
  target_amount: string | null;
  sort_order: number;
  status: FundStatus;
  raised_amount: string;
  disbursed_amount: string;
  donor_count: number;
  created_at: string;
  updated_at: string;
}

export interface FundRecord {
  id: string;
  slug: string;
  title_bn: string;
  title_en: string;
  summary_bn: string;
  description_bn: string;
  cover_image_url: string | null;
  preset_amounts_json: number[];
  target_amount: string | null;
  sort_order: number;
  status: FundStatus;
  created_at: string;
  updated_at: string;
}

export interface ActivityRecord {
  id: string;
  fund_id: string | null;
  fund_slug: string | null;
  fund_title_bn: string | null;
  slug: string;
  title_bn: string;
  title_en: string;
  category_bn: string;
  summary_bn: string;
  body_bn: string;
  location_bn: string;
  activity_date: string;
  beneficiary_count: number;
  amount_spent: string;
  cover_image_url: string | null;
  og_image_url: string | null;
  gallery_urls: string[];
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface FundDetailResponse extends FundWithStats {
  recent_activities: ActivityRecord[];
}

export interface ActivityListResponse {
  items: ActivityRecord[];
  total: number;
  limit: number;
  offset: number;
  categories: string[];
}

export interface PublicDonationRecord {
  id: string;
  reference_code: string;
  fund_slug: string | null;
  fund_title_bn: string | null;
  donor_name: string;
  is_anonymous: boolean;
  amount: string;
  currency: string;
  frequency: DonationFrequency;
  payment_method: PaymentMethod;
  verified_at: string | null;
  created_at: string;
}

export interface AdminDonationRecord {
  id: string;
  reference_code: string;
  fund_id: string | null;
  fund_title_bn: string | null;
  donor_name: string;
  donor_contact: string;
  is_anonymous: boolean;
  amount: string;
  currency: string;
  frequency: DonationFrequency;
  payment_method: PaymentMethod;
  transaction_ref: string;
  note: string | null;
  status: DonationStatus;
  verified_by: string | null;
  verified_by_name: string | null;
  verified_at: string | null;
  created_at: string;
}

export interface CreateDonationRequest {
  fund_id: string | null;
  donor_name: string;
  donor_contact: string;
  is_anonymous: boolean;
  amount: string;
  frequency: DonationFrequency;
  payment_method: PaymentMethod;
  transaction_ref: string;
  note?: string;
}

export interface CreateDonationResponse {
  reference_code: string;
  status: DonationStatus;
  message_bn: string;
}

export interface DisbursementRecord {
  id: string;
  fund_id: string | null;
  fund_slug: string | null;
  fund_title_bn: string | null;
  title_bn: string;
  category_bn: string;
  recipient_summary_bn: string;
  amount: string;
  disbursed_date: string;
  receipt_url: string | null;
  notes: string | null;
  created_at: string;
}

export interface TransparencySummary {
  total_raised: string;
  total_disbursed: string;
  available_balance: string;
  verified_donation_count: number;
  disbursement_count: number;
}

export interface FundBreakdownRow {
  slug: string;
  title_bn: string;
  raised_amount: string;
  disbursed_amount: string;
}

export interface TransparencyResponse {
  summary: TransparencySummary;
  recent_verified_donations: PublicDonationRecord[];
  disbursements: DisbursementRecord[];
  fund_breakdown: FundBreakdownRow[];
}

export interface MessageRecord {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  message_type: MessageType;
  body: string;
  is_read: boolean;
  created_at: string;
}

export interface CreateMessageRequest {
  name: string;
  phone?: string;
  email?: string;
  message_type: MessageType;
  body: string;
}

export interface CreateMessageResponse {
  id: string;
  message_bn: string;
}

export interface HeroSlideSetting {
  title_bn: string;
  subtitle_bn: string;
  cta_label_bn: string;
  cta_href: string;
  image_url?: string;
}

export interface MobileAccountSetting {
  label?: string;
  account_type?: string;
  number?: string;
}

export interface BankAccountSetting {
  label?: string;
  bank_name?: string;
  account_name?: string;
  account_number?: string;
  branch?: string;
  routing_number?: string;
  swift_code?: string;
}

export interface PaymentAccountsSetting {
  bkash?: MobileAccountSetting;
  nagad?: MobileAccountSetting;
  rocket?: MobileAccountSetting;
  bank?: BankAccountSetting;
}

export interface SiteSettingsMap {
  brand?: {
    name_bn?: string;
    name_en?: string;
    tagline_bn?: string;
  };
  contact?: {
    helpline?: string;
    email?: string;
    address_bn?: string;
  };
  registration?: {
    status?: string;
    label_bn?: string;
    reg_no?: string;
  };
  hero_slides?: HeroSlideSetting[];
  payment_accounts?: PaymentAccountsSetting;
  social_links?: {
    facebook?: string;
    youtube?: string;
    linkedin?: string;
  };
  [key: string]: unknown;
}

export interface OverviewResponse {
  total_raised: string;
  total_disbursed: string;
  available_balance: string;
  total_beneficiaries: number;
  total_activities: number;
  featured_funds: FundWithStats[];
  latest_activities: ActivityRecord[];
  site_settings: SiteSettingsMap;
}

export interface ApiErrorPayload {
  error: string;
  code?: string;
}
