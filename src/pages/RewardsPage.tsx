import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/useAuth';
import { CoinTransaction } from '../types';
import { 
  GiftIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  UserGroupIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';

const RewardsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const { userProfile } = useAuth();

  useEffect(() => {
    if (userProfile) {
      fetchCoinHistory();
    }
  }, [userProfile]);

  const fetchCoinHistory = async () => {
    if (!userProfile) return;

    try {
      const historyQuery = query(
        collection(db, 'users', userProfile.id, 'coinHistory'),
        orderBy('createdAt', 'desc')
      );
      
      const snapshot = await getDocs(historyQuery);
      const historyData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt.toDate()
      })) as CoinTransaction[];
      
      setTransactions(historyData);
    } catch (error) {
      console.error('Error fetching coin history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'earned':
        return <ArrowUpIcon className="w-5 h-5 text-green-400" />;
      case 'spent':
        return <ArrowDownIcon className="w-5 h-5 text-red-400" />;
      case 'referral':
        return <UserGroupIcon className="w-5 h-5 text-blue-400" />;
      default:
        return <GiftIcon className="w-5 h-5 text-gray-400" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'earned':
        return 'text-green-400';
      case 'spent':
        return 'text-red-400';
      case 'referral':
        return 'text-blue-400';
      default:
        return 'text-gray-400';
    }
  };

  const totalEarned = transactions
    .filter(t => t.type === 'earned' || t.type === 'referral')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalSpent = transactions
    .filter(t => t.type === 'spent')
    .reduce((sum, t) => sum + t.amount, 0);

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
        <h1 className="text-2xl font-bold text-white">Rewards & Coins</h1>
        <p className="text-gray-400">Track your earnings and spending</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Current Balance</p>
              <p className="text-2xl font-bold text-white">{userProfile?.coins || 0}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <GiftIcon className="w-6 h-6 text-yellow-500" />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Earned</p>
              <p className="text-2xl font-bold text-green-400">{totalEarned}</p>
            </div>
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
              <ArrowUpIcon className="w-6 h-6 text-green-500" />
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Spent</p>
              <p className="text-2xl font-bold text-red-400">{totalSpent}</p>
            </div>
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
              <ArrowDownIcon className="w-6 h-6 text-red-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-gray-800 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-gray-700">
          <h2 className="text-lg font-semibold text-white">Transaction History</h2>
        </div>

        {transactions.length === 0 ? (
          <div className="p-6 text-center">
            <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <GiftIcon className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">No Transactions Yet</h3>
            <p className="text-gray-400">Start engaging with content to earn coins!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-700">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="p-6 hover:bg-gray-750 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                      {getTransactionIcon(transaction.type)}
                    </div>
                    <div>
                      <p className="text-white font-medium">{transaction.description}</p>
                      <div className="flex items-center space-x-2 text-sm text-gray-400">
                        <CalendarIcon className="w-4 h-4" />
                        <span>{format(transaction.createdAt, 'MMM dd, yyyy HH:mm')}</span>
                      </div>
                    </div>
                  </div>
                  <div className={`text-lg font-semibold ${getTransactionColor(transaction.type)}`}>
                    {transaction.type === 'spent' ? '-' : '+'}{transaction.amount}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RewardsPage;