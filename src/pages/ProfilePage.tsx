import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import { 
  UserIcon,
  EnvelopeIcon,
  CreditCardIcon,
  UserGroupIcon,
  CheckCircleIcon,
  XCircleIcon,
  PencilIcon
} from '@heroicons/react/24/outline';

const ProfilePage: React.FC = () => {
  const { userProfile, updateUserProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: userProfile?.name || ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    // If userProfile is loaded and subscription is not active, redirect
    if (userProfile && userProfile.subscriptionStatus !== 'active') {
      navigate('/subscription');
    }
  }, [userProfile, navigate]);

  const handleSave = async () => {
    try {
      await updateUserProfile({ name: editForm.name });
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircleIcon className="w-5 h-5 text-green-400" />;
      case 'pending':
        return <XCircleIcon className="w-5 h-5 text-yellow-400" />;
      case 'suspended':
        return <XCircleIcon className="w-5 h-5 text-red-400" />;
      default:
        return <XCircleIcon className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-400 bg-green-500/20';
      case 'pending':
        return 'text-yellow-400 bg-yellow-500/20';
      case 'suspended':
        return 'text-red-400 bg-red-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Profile</h1>
        <p className="text-gray-400">Manage your account information and preferences</p>
      </div>

      {/* Profile Header */}
      <div className="bg-gray-800 rounded-xl p-6">
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <UserIcon className="w-10 h-10 text-white" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              {isEditing ? (
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  className="bg-gray-700 text-white px-3 py-1 rounded-lg text-xl font-semibold"
                />
              ) : (
                <h2 className="text-xl font-semibold text-white">{userProfile?.name}</h2>
              )}
              
              {isEditing ? (
                <div className="flex space-x-2">
                  <button
                    onClick={handleSave}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <PencilIcon className="w-4 h-4" />
                </button>
              )}
            </div>
            
            <p className="text-gray-400 text-sm">{userProfile?.email}</p>
            
            <div className="flex items-center space-x-4 mt-3">
              <div className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs ${getStatusColor(userProfile?.accountStatus || 'none')}`}>
                {getStatusIcon(userProfile?.accountStatus || 'none')}
                <span className="capitalize">{userProfile?.accountStatus} Account</span>
              </div>
              
              <div className="bg-gray-700 px-3 py-1 rounded-full text-xs text-gray-300">
                💰 {userProfile?.coins} coins
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Account Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Information */}
        <div className="bg-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Personal Information</h3>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Full Name</p>
                <p className="text-white">{userProfile?.name}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                <EnvelopeIcon className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Email Address</p>
                <p className="text-white">{userProfile?.email}</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                <UserGroupIcon className="w-5 h-5 text-gray-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Referral Code</p>
                <p className="text-white font-mono">{userProfile?.referralCode}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Account Status */}
        <div className="bg-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Account Status</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                  <CreditCardIcon className="w-5 h-5 text-gray-400" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Subscription</p>
                  <p className="text-white capitalize">{userProfile?.subscriptionStatus || 'None'}</p>
                </div>
              </div>
              
              <div className={`px-3 py-1 rounded-full text-xs ${
                userProfile?.subscriptionStatus === 'active' ? 'bg-green-500/20 text-green-400' :
                userProfile?.subscriptionStatus === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-gray-500/20 text-gray-400'
              }`}>
                {userProfile?.subscriptionStatus === 'active' ? 'Active' :
                 userProfile?.subscriptionStatus === 'pending' ? 'Pending' :
                 'Inactive'}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Referrals</p>
                <p className="text-white">{userProfile?.referrals?.length || 0}</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Member Since</p>
                <p className="text-white">
                  {userProfile?.createdAt?.toLocaleDateString() || 'N/A'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Last Active</p>
                <p className="text-white">
                  {userProfile?.lastActive?.toLocaleDateString() || 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;