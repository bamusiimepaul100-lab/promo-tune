import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs, doc, deleteDoc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/useAuth';
import { WatchlistItem, ContentOfTheDay } from '../types';
import { 
  BookmarkIcon,
  TrashIcon,
  EyeIcon,
  PlayIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const WatchlistPage: React.FC = () => {
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { userProfile } = useAuth();

  useEffect(() => {
    if (userProfile) {
      fetchWatchlist();
    }
  }, [userProfile]);

  const fetchWatchlist = async () => {
    if (!userProfile) return;

    try {
      const watchlistQuery = query(
        collection(db, 'users', userProfile.id, 'watchlist'),
        orderBy('savedAt', 'desc')
      );
      
      const snapshot = await getDocs(watchlistQuery);
      
      const watchlistData = await Promise.all(
        snapshot.docs.map(async (docSnapshot) => {
          const data = docSnapshot.data();
          
          // Fetch the actual content details
          const contentDoc = await getDoc(doc(db, 'contentOfTheDay', data.contentId));
          const contentData = contentDoc.exists() ? {
            id: contentDoc.id,
            ...contentDoc.data(),
            scheduledDate: contentDoc.data().scheduledDate.toDate(),
            createdAt: contentDoc.data().createdAt.toDate()
          } as ContentOfTheDay : null;

          return {
            id: docSnapshot.id,
            contentId: data.contentId,
            savedAt: data.savedAt.toDate(),
            content: contentData
          } as WatchlistItem;
        })
      );

      // Filter out items where content no longer exists
      const validItems = watchlistData.filter(item => item.content !== null);
      setWatchlistItems(validItems);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
      toast.error('Failed to load watchlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWatchlist = async (itemId: string) => {
    if (!userProfile) return;

    try {
      await deleteDoc(doc(db, 'users', userProfile.id, 'watchlist', itemId));
      setWatchlistItems(prev => prev.filter(item => item.id !== itemId));
      toast.success('Removed from watchlist');
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      toast.error('Failed to remove from watchlist');
    }
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <PlayIcon className="w-6 h-6" />;
      case 'audio':
        return <PlayIcon className="w-6 h-6" />;
      case 'article':
        return <EyeIcon className="w-6 h-6" />;
      case 'flyer':
        return <EyeIcon className="w-6 h-6" />;
      default:
        return <EyeIcon className="w-6 h-6" />;
    }
  };

  const getContentTypeLabel = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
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
          <h1 className="text-2xl font-bold text-white">Watchlist</h1>
          <p className="text-gray-400">Your saved content for later viewing</p>
        </div>
        <div className="bg-gray-800 px-4 py-2 rounded-lg">
          <span className="text-gray-300">{watchlistItems.length} items saved</span>
        </div>
      </div>

      {watchlistItems.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookmarkIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No Saved Content</h3>
          <p className="text-gray-400">
            Save content from the home feed to access it later
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {watchlistItems.map((item) => {
            if (!item.content) return null;
            
            return (
              <div key={item.id} className="bg-gray-800 rounded-xl p-6 hover:bg-gray-750 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                      {getContentIcon(item.content.contentType)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {item.content.title}
                      </h3>
                      
                      <div className="flex items-center space-x-3 mb-3">
                        <span className="bg-gray-700 px-2 py-1 rounded text-xs text-gray-300">
                          {getContentTypeLabel(item.content.contentType)}
                        </span>
                        <div className="flex items-center space-x-1 text-xs text-gray-400">
                          <ClockIcon className="w-4 h-4" />
                          <span>Saved {format(item.savedAt, 'MMM dd, yyyy')}</span>
                        </div>
                      </div>
                      
                      <p className="text-gray-300 text-sm line-clamp-2 mb-4">
                        {item.content.description}
                      </p>
                      
                      <div className="flex items-center space-x-3">
                        <a
                          href={item.content.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                          View Content
                        </a>
                        
                        <button
                          onClick={() => removeFromWatchlist(item.id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2"
                        >
                          <TrashIcon className="w-4 h-4" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WatchlistPage;