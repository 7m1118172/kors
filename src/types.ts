export enum Category {
  TimeManagement = "TimeManagement",
  SelfDiscipline = "SelfDiscipline",
  DeepFocus = "DeepFocus",
  PersonalGrowth = "PersonalGrowth",
  InPerson = "InPerson"
}

export interface Review {
  id: string;
  courseId: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Course {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  longDescriptionAr: string;
  longDescriptionEn: string;
  instructorAr: string;
  instructorEn: string;
  price: number;
  image: string;
  category: Category;
  featuresAr: string[];
  featuresEn: string[];
  syllabusAr: string[];
  syllabusEn: string[];
  durationAr: string;
  durationEn: string;
  languageAr: string;
  languageEn: string;
  rating: number;
  reviewsCount: number;
}

export interface Coupon {
  code: string;
  discountPercentage: number;
  expiryDate: string;
  isActive: boolean;
  descriptionAr: string;
  descriptionEn: string;
}

export interface Transaction {
  id: string;
  userEmail: string;
  userName: string;
  courseIds: string[];
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  couponCodeUsed?: string;
  paymentMethod: string;
  date: string;
  status: "Completed" | "Pending" | "Failed";
}

export interface RegisteredUser {
  email: string;
  name: string;
  joinedAt: string;
  purchasedCourseIds: string[];
}

export interface EmailCampaign {
  subject: string;
  content: string;
  sentAt: string;
  targetCount: number;
}

export interface AcademySettings {
  academyNameAr: string;
  academyNameEn: string;
  contactEmail: string;
  activePaymentMethods: string[];
  allowGuestReviews: boolean;
}
