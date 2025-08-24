import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/useAuth';
import { 
  UserGroupIcon,
  ClipboardDocumentIcon,
  GiftIcon,
  ShareIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const ReferralsPage: React.FC = () => {
  const [referralStats, setReferralStats] = useState({
    totalReferrals: 0,
    totalEarnings: 0
  });
  const [loading, setLoading] = useState(true);
  const { userProfile } = useAuth();

  useEffect(() => {
    if (userProfile) {
      fetchReferralStats();
    }
  }, [userProfile]);

  const fetchReferralStats = async () => {
    if (!userProfile) return;

    try {
      // Get users referred by this user
      const referredQuery = query(
        collection(db, 'users'),
        where('referredBy', '==', userProfile.id)
      );
      
      const snapshot = await getDocs(referredQuery);
      const totalReferrals = snapshot.size;
      
      // Get referral earnings from coin history
      const historyQuery = query(
        collection(db, 'users', userProfile.id, 'coinHistory'),
        where('type', '==', 'referral')
      );
      
      const historySnapshot = await getDocs(historyQuery);
      const totalEarnings = historySnapshot.docs.reduce((sum, doc) => {
        return sum + doc.data().amount;
      }, 0);
      
      setReferralStats({ totalReferrals, totalEarnings });
    } catch (error) {
      console.error('Error fetching referral stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyReferralCode = async () => {
    if (!userProfile?.referralCode) return;
    
    try {
      await navigator.clipboard.writeText(userProfile.referralCode);
      toast.success('Referral code copied!');
    } catch (error) {
      toast.error('Failed to copy referral code');
    }
  };

  const shareReferral = async () => {
    if (!userProfile?.referralCode) return;
    
    const shareData = {
      title: 'Join PromoTune',
      text: `Use my referral code ${userProfile.referralCode} to get bonus coins when you sign up!`,
      url: window.location.origin
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback to copying the referral link
      const referralLink = `${window.location.origin}?ref=${userProfile.referralCode}`;
      try {
        await navigator.clipboard.writeText(referralLink);
        toast.success('Referral link copied!');
      } catch (error) {
        toast.error('Failed to copy referral link');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Referrals</h1>
        <p className="text-gray-400">Invite friends and earn bonus coins together</p>
      </div>

      {/* Referral Code Card */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-white text-lg font-semibold mb-2">Your Referral Code</h2>
            <div className="flex items-center space-x-4">
              <div className="bg-white/20 backdrop-blur-sm rounded-lg px-4 py-2">
                <span className="text-white font-mono text-lg tracking-wider">
                  {userProfile?.referralCode}
                </span>
              </div>
              <button
                onClick={copyReferralCode}
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-2 rounded-lg transition-colors"
              >
                <ClipboardDocumentIcon className="w-5 h-5" />
              </button>
              <button
                onClick={shareReferral}
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white p-2 rounded-lg transition-colors"
              >
                <ShareIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <UserGroupIcon className="w-8 h-8 text-white" />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Referrals</p>
              <p className="text-2xl font-bold text-white">{referralStats.totalReferrals}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <UserGroupIcon className="w-6 h-6 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Referral Earnings</p>
              <p className="text-2xl font-bold text-green-400">{referralStats.totalEarnings}</p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <GiftIcon className="w-6 h-6 text-green-500" />
            </div>
          </div>
        </div>
      </div>

      {/* How it Works */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">How Referrals Work</h3>
        
        <div className="space-y-4">
          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              1
            </div>
            <div>
              <h4 className="text-white font-medium">Share Your Code</h4>
              <p className="text-gray-400">Send your referral code to friends and family</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              2
            </div>
            <div>
              <h4 className="text-white font-medium">They Sign Up</h4>
              <p className="text-gray-400">Your friend creates an account using your referral code</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-4">
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              3
            </div>
            <div>
              <h4 className="text-white font-medium">Both Earn Coins</h4>
              <p className="text-gray-400">You both receive bonus coins as a reward</p>
            </div>
          </div>
        </div>
      </div>

      {/* Benefits */}
      <div className="bg-gray-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Referral Benefits</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                <GiftIcon className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <h4 className="text-white font-medium">You Earn</h4>
                <p className="text-green-400 text-sm">25 coins per referral</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <UserGroupIcon className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <h4 className="text-white font-medium">They Get</h4>
                <p className="text-blue-400 text-sm">50 bonus coins on signup</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReferralsPage;