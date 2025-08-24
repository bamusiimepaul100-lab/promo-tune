import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/useAuth';
import { useNavigate } from 'react-router-dom';
import { ContentOfTheDay, ChatForeignerContent } from '../types';
import MakeABetMatches from './MakeABetMatches';
import ForeignersList from '../components/ForeignersList';
import ForeignerChat from '../components/ForeignerChat';
import {
  PlayIcon,
  BookmarkIcon,
  EyeIcon,
  ClockIcon,
  GiftIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  GlobeAltIcon,
  FilmIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const HomePage: React.FC = () => {
  const [content, setContent] = useState<ContentOfTheDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimedRewards, setClaimedRewards] = useState<Set<string>>(new Set());
  const { userProfile, updateUserProfile } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (userProfile && userProfile.subscriptionStatus !== 'active') {
      navigate('/subscription');
    }
  }, [userProfile, navigate]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeForeigner, setActiveForeigner] = useState<import('../types').ForeignerProfile | null>(null);

  useEffect(() => {
    if (userProfile) {
      fetchContentAndRewards(userProfile.id);
    }
  }, [userProfile]);

  // 🔹 Fetch both content + claimed rewards on page load
  const fetchContentAndRewards = async (userId: string) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // 1. Fetch Content
      const contentQuery = query(
        collection(db, 'contentOfTheDay'),
        where('status', '==', 'active'),
        where('scheduledDate', '>=', today)
      );
      const snapshot = await getDocs(contentQuery);
      const contentData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        scheduledDate: doc.data().scheduledDate.toDate(),
        createdAt: doc.data().createdAt.toDate()
      })) as ContentOfTheDay[];

      contentData.sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return a.scheduledDate.getTime() - b.scheduledDate.getTime();
      });
      setContent(contentData);

      // 2. Fetch Claimed Rewards
      const historyQuery = query(
        collection(db, 'users', userId, 'coinHistory'),
        where('type', '==', 'earned')
      );
      const historySnap = await getDocs(historyQuery);

      const claimed = new Set<string>();
      historySnap.forEach(doc => {
        const data = doc.data();
        if (data.contentId) {
          claimed.add(data.contentId);
        }
      });
      setClaimedRewards(claimed);
    } catch (error) {
      console.error('Error fetching content/rewards:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Claim reward (updates Firestore + local state)
  const handleClaimReward = async (contentItem: ContentOfTheDay) => {
    if (!userProfile || claimedRewards.has(contentItem.id)) return;

    try {
      const newCoins = userProfile.coins + contentItem.reward;
      await updateUserProfile({ coins: newCoins });

      await addDoc(collection(db, 'users', userProfile.id, 'coinHistory'), {
        amount: contentItem.reward,
        type: 'earned',
        description: `Reward from: ${contentItem.title}`,
        contentId: contentItem.id,
        createdAt: new Date()
      });

      setClaimedRewards(prev => new Set([...prev, contentItem.id]));
      toast.success(`Earned ${contentItem.reward} coins!`);
    } catch (error) {
      console.error('Error claiming reward:', error);
      toast.error('Failed to claim reward');
    }
  };

  const handleSaveToWatchlist = async (contentItem: ContentOfTheDay) => {
    if (!userProfile) return;
    try {
      await addDoc(collection(db, 'users', userProfile.id, 'watchlist'), {
        contentId: contentItem.id,
        savedAt: new Date()
      });
      toast.success('Added to watchlist!');
    } catch (error) {
      console.error('Error saving to watchlist:', error);
      toast.error('Failed to save to watchlist');
    }
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'youtube': return <FilmIcon className="w-8 h-8 text-red-500" />;
      case 'tiktok': return <PlayIcon className="w-8 h-8 text-black dark:text-white" />;
      case 'make_a_bet': return <CurrencyDollarIcon className="w-8 h-8 text-green-500" />;
      case 'chat_foreigner': return <GlobeAltIcon className="w-8 h-8 text-blue-400" />;
      case 'survey': return <DocumentTextIcon className="w-8 h-8 text-yellow-400" />;
      default: return <EyeIcon className="w-8 h-8 text-gray-400" />;
    }
  };

  const getContentTypeLabel = (type: string) => {
    switch (type) {
      case 'youtube': return 'YouTube';
      case 'tiktok': return 'TikTok';
      case 'make_a_bet': return 'Make a Bet';
      case 'chat_foreigner': return 'Chat with a Foreigner';
      case 'survey': return 'Survey';
      default: return type.charAt(0).toUpperCase() + type.slice(1);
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Content of the Day</h1>
          <p className="text-gray-400">Discover amazing content and earn rewards</p>
        </div>
        <div className="bg-gray-800 px-4 py-2 rounded-lg">
          <span className="text-yellow-400">💰 {userProfile?.coins || 0} coins</span>
        </div>
      </div>

      {content.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <ClockIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No Content Available</h3>
          <p className="text-gray-400">Check back later for new content!</p>
        </div>
      ) : selectedCategory === null ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {['youtube', 'tiktok', 'make_a_bet', 'chat_foreigner', 'survey'].map(category => {
            const items = content.filter(item => item.contentType === category);
            if (items.length === 0) return null;
            return (
              <button
                key={category}
                className="bg-gray-900 rounded-2xl shadow-lg p-5 flex flex-col items-center hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                onClick={() => setSelectedCategory(category)}
              >
                <div className="mb-3">{getContentIcon(category)}</div>
                <h2 className="text-xl font-bold text-white mb-2">{getContentTypeLabel(category)}</h2>
                <span className="text-gray-400 text-sm">{items.length} item{items.length > 1 ? 's' : ''}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div>
          <button
            className="mb-6 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            onClick={() => setSelectedCategory(null)}
          >
            ← Back to Categories
          </button>
          {selectedCategory === 'make_a_bet' ? (
            <MakeABetMatches
              matches={content.filter(item => item.contentType === 'make_a_bet' && Array.isArray(item.matches)).map(item => ({
                ...item,
                matches: item.matches ?? []
              }))}
              claimed={content.filter(item => item.contentType === 'make_a_bet' && Array.isArray(item.matches)).some(item => claimedRewards.has(item.id))}
            />
          ) : selectedCategory === 'chat_foreigner' ? (
            activeForeigner ? (
              <>
                <button
                  className="mb-4 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  onClick={() => setActiveForeigner(null)}
                >
                  ← Back to Foreigners
                </button>
                <ForeignerChat
                  foreigner={activeForeigner}
                  foreignerId={
                    content.find(
                      item => item.contentType === 'chat_foreigner' && (item as import('../types').ChatForeignerContent).foreigner?.name === activeForeigner.name
                    )?.id || ''
                  }
                />
              </>
            ) : (
              <ForeignersList
                items={content.filter(
                  (item): item is import('../types').ChatForeignerContent =>
                    item.contentType === 'chat_foreigner' && !!(item as ChatForeignerContent).foreigner
                )}
                onSelect={setActiveForeigner}
              />
            )
          ) : (
            <div className="w-full space-y-4">
              {content
                .filter(item => item.contentType === selectedCategory)
                .map(item => (
                  <VideoRewardCard
                    key={item.id}
                    item={item}
                    claimed={claimedRewards.has(item.id)}
                    onClaim={() => handleClaimReward(item)}
                    onSave={() => handleSaveToWatchlist(item)}
                    selectedCategory={selectedCategory}
                  />
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HomePage;

// ---------------- Helper Components ---------------- //

type VideoRewardCardProps = {
  item: ContentOfTheDay;
  claimed: boolean;
  onClaim: () => void;
  onSave: () => void;
  selectedCategory: string | null;
};

function VideoRewardCard({ item, claimed, onClaim, onSave, selectedCategory }: VideoRewardCardProps) {
  const [played, setPlayed] = useState(false);
  const [timerDone, setTimerDone] = useState(false);
  const [timerStarted, setTimerStarted] = useState(false);

  const handlePlay = () => {
    if (!played) setPlayed(true);
    if (!timerStarted) {
      setTimerStarted(true);
      setTimeout(() => setTimerDone(true), 30000);
    }
  };

  const showOverlay = (selectedCategory === 'youtube' || selectedCategory === 'tiktok') && !played;

  return (
    <div className="bg-gray-800 rounded-lg p-4 mb-2 hover:bg-gray-700 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <div className="font-semibold text-white">{item.title}</div>
        <button onClick={onSave} className="text-gray-400 hover:text-white transition-colors">
          <BookmarkIcon className="w-5 h-5" />
        </button>
      </div>
      <div className="text-gray-400 text-sm mb-2">{item.scheduledDate.toLocaleDateString()}</div>
      <p className="text-gray-300 mb-3 leading-relaxed">{item.description}</p>

      {selectedCategory === 'youtube' && (
        <div className="w-full aspect-video mb-3 relative">
          <iframe
            src={getYouTubeEmbedUrl(item.link)}
            title="YouTube video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full rounded-lg border-0"
          />
          {showOverlay && (
            <button
              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60 text-white text-3xl font-bold rounded-lg"
              onClick={handlePlay}
            >
              ▶
            </button>
          )}
        </div>
      )}

      {selectedCategory === 'tiktok' && (
        <div className="w-full aspect-[9/16] mb-3 flex justify-center relative">
          <iframe
            src={getTikTokEmbedUrl(item.link)}
            title="TikTok video player"
            allow="autoplay; encrypted-media"
            allowFullScreen
            className="w-[320px] h-[570px] rounded-lg border-0"
          />
          {showOverlay && (
            <button
              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60 text-white text-3xl font-bold rounded-lg"
              onClick={handlePlay}
            >
              ▶
            </button>
          )}
        </div>
      )}

      {selectedCategory !== 'youtube' && selectedCategory !== 'tiktok' && (
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg font-medium text-sm transition-colors"
        >
          View
        </a>
      )}

      <div className="flex items-center space-x-2 mt-2">
        {!claimed ? (
          <button
            onClick={onClaim}
            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg font-medium text-sm flex items-center space-x-1"
            disabled={(selectedCategory === 'youtube' || selectedCategory === 'tiktok') && !(played && timerDone)}
            title={(selectedCategory === 'youtube' || selectedCategory === 'tiktok') && !(played && timerDone) ? 'Watch the video for at least 30 seconds to claim' : ''}
          >
            <GiftIcon className="w-4 h-4" />
            <span>Claim {item.reward}</span>
          </button>
        ) : (
          <span className="text-green-400 flex items-center space-x-1 text-sm">
            <GiftIcon className="w-4 h-4" />
            <span>Claimed!</span>
          </span>
        )}
      </div>
    </div>
  );
}

// ---------------- Helpers for Embedding ---------------- //

function getYouTubeEmbedUrl(url: string) {
  if (!url) return '';
  const regExp = /^.*(?:youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const videoId = match && match[1] && match[1].length === 11 ? match[1] : null;
  return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
}

function getTikTokEmbedUrl(url: string) {
  if (!url) return '';
  const match = url.match(/tiktok\.com\/@[\w.-]+\/video\/(\d+)/);
  const videoId = match && match[1] ? match[1] : null;
  return videoId ? `https://www.tiktok.com/embed/${videoId}` : url;
}
