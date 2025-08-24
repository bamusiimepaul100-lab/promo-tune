export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  subscriptionStatus: 'active' | 'pending' | 'none';
  coins: number;
  referrals: string[];
  accountStatus: 'active' | 'suspended';
  createdAt: Date;
  lastActive: Date;
  referralCode?: string;
}

export type ContentType = 'video' | 'article' | 'flyer' | 'audio' | 'make_a_bet' | 'youtube' | 'tiktok' | 'chat_foreigner' | 'survey';

export interface Match {
  teamA: string;
  teamB: string;
  matchTime: string;
  oddsA: string;
  oddsB: string;
  drawOdd: string;
  overOdd: string;
  underOdd: string;
}

export interface ContentOfTheDay {
  id: string;
  title: string;
  description: string;
  contentType: ContentType;
  reward: number;
  scheduledDate: Date;
  status: 'active' | 'expired';
  isPinned: boolean;
  link: string;
  thumbnail?: string;
  createdAt: Date;
  matches?: Match[];
}

export interface WatchlistItem {
  id: string;
  contentId: string;
  savedAt: Date;
  content: ContentOfTheDay;
}

export interface Notification {
  id: string;
  message: string;
  type: 'payment' | 'content' | 'referral' | 'system';
  read: boolean;
  createdAt: Date;
}

export interface Payment {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  merchantCode: string;
  proofScreenshot: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: Date;
  processedAt?: Date;
}

export interface CoinTransaction {
  id: string;
  amount: number;
  type: 'earned' | 'spent' | 'referral';
  description: string;
  contentId?: string;
  createdAt: Date;
}

export type ForeignerProfile = {
  name: string;
  country: string;
  avatarUrl: string;
  description: string;
};

export interface ChatForeignerContent extends ContentOfTheDay {
  foreigner: ForeignerProfile;
}