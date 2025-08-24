import React, { useState, useEffect } from 'react';
import CustomerCareChat from '../components/CustomerCareChat';
import { useUnreadChatCount } from '../hooks/useUnreadChatCount';
import { useNavigate } from 'react-router-dom';
import { addDoc, collection, query, where, getDocs, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config/firebase';
import { useAuth } from '../contexts/useAuth';
import toast from 'react-hot-toast';

interface Payment {
  id: string;
  amount: number;
  merchantCode: string;
  proofScreenshot: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: Date;
  processedAt?: Date;
}

const SubscriptionPage: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const [form, setForm] = useState({
    amount: '',
    merchantCode: '',
    proofFile: null as File | null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [showChat, setShowChat] = useState(false);
  const [showResendForm, setShowResendForm] = useState(false);
  const unreadChatCount = useUnreadChatCount();

  useEffect(() => {
    fetchPayments();
    // eslint-disable-next-line
  }, [userProfile]);

  useEffect(() => {
    // Only redirect if user is subscribed
    if (userProfile?.subscriptionStatus === 'active') {
      navigate('/');
    }
  }, [userProfile, navigate]);

  const fetchPayments = async () => {
    if (!userProfile) return;
    const q = query(collection(db, 'payments'), where('userId', '==', userProfile.id));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(doc => {
      const d = doc.data();
      return {
        id: doc.id,
        amount: d.amount,
        merchantCode: d.merchantCode,
        proofScreenshot: d.proofScreenshot,
        status: d.status,
        submittedAt: d.submittedAt?.toDate?.() || new Date(),
        processedAt: d.processedAt?.toDate?.() || undefined,
      };
    });
    setPayments(data);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
      const maxSize = 2 * 1024 * 1024; // 2MB
      if (!validTypes.includes(file.type)) {
        toast.error('Only JPG, PNG, or WEBP images are allowed.');
        return;
      }
      if (file.size > maxSize) {
        toast.error('Image size should not exceed 2MB.');
        return;
      }
    }
    setForm(prev => ({ ...prev, proofFile: file }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    if (!form.amount || !form.merchantCode) {
      toast.error('Please fill all required fields.');
      return;
    }
    setSubmitting(true);
    try {
      let proofScreenshot = '';
      if (form.proofFile) {
        // Upload screenshot to Firebase Storage in user folder
        const fileName = `${Date.now()}_${form.proofFile.name}`;
        const storageRef = ref(storage, `paymentProofs/${userProfile.id}/${fileName}`);
        try {
          await uploadBytes(storageRef, form.proofFile);
        } catch (uploadError) {
          console.error('Image upload error:', uploadError);
          toast.error('Image upload failed.');
          setSubmitting(false);
          return;
        }
        try {
          proofScreenshot = await getDownloadURL(storageRef);
        } catch (urlError) {
          console.error('Error getting download URL:', urlError);
          toast.error('Could not get image URL.');
          setSubmitting(false);
          return;
        }
      }

      try {
        await addDoc(collection(db, 'payments'), {
          userId: userProfile.id,
          userName: userProfile.name,
          amount: Number(form.amount),
          merchantCode: form.merchantCode,
          proofScreenshot,
          status: 'pending',
          submittedAt: Timestamp.now(),
        });
        toast.success('Payment submitted!');
        setForm({ amount: '', merchantCode: '', proofFile: null });
        fetchPayments();
      } catch (firestoreError) {
        console.error('Error creating payment document:', firestoreError);
        toast.error('Failed to submit payment to Firestore.');
      }
    } catch (error) {
      console.error('General error in handleSubmit:', error);
      toast.error('Failed to submit payment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-8">
      <h1 className="text-2xl font-bold text-white mb-2">Subscription Payment</h1>
      <p className="text-gray-400 mb-6">Submit your payment to activate your subscription. Your payment will be reviewed before approved.</p>
      {payments.length === 0 && (
        <div className="bg-blue-900/60 border border-blue-700 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold text-blue-300 mb-2">How to Pay</h2>
          <ul className="list-disc pl-5 text-blue-100 text-sm space-y-1">
            <li>Dial <span className="font-bold">*185*9#</span> on your phone to access the USSD menu.</li>
           
            <li>Enter the merchant code: <span className="font-bold">6872345</span>.</li>
             
            <li>Enter the Subscription fee of Ush.15,300.</li>
            <li>Then <span className="font-bold">confirm it`s PROMO TUNE</span>.</li>
            <li>Complete the payment and wait for the payment message, take a screenshot of the confirmation.</li>
          </ul>
          <p className="text-blue-200 text-xs mt-2">Use the merchant code <span className="font-bold">6872345</span> for all payments. Upload your payment proof below.</p>
        </div>
      )}
      {(payments.length === 0 || showResendForm) && (
        <form onSubmit={handleSubmit} className="space-y-4 bg-gray-800 p-6 rounded-xl">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Amount</label>
            <input
              type="number"
              value={form.amount}
              onChange={e => setForm(prev => ({ ...prev, amount: e.target.value }))}
              required
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white"
              placeholder="Enter amount"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Phone Number</label>
            <input
              type="text"
              value={form.merchantCode}
              onChange={e => setForm(prev => ({ ...prev, merchantCode: e.target.value }))}
              required
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white"
              placeholder="Enter merchant code"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Proof Screenshot (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Payment'}
          </button>
        </form>
      )}
      <div className="bg-gray-800 rounded-xl p-6 mt-8">
        <h2 className="text-lg font-semibold text-white mb-4">
          Your Payment <span className="text-green-400 text-base font-normal">(Please Chat with customer care for any issues)</span>
        </h2>
        {payments.length === 0 ? (
          <p className="text-gray-400">No payments submitted yet.</p>
        ) : (
          <>
            {payments.some(payment => payment.status === 'rejected') && (
              <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded text-red-700 text-sm flex items-center justify-between">
                <span>Incorrect credentials. Please chat with customer care to correct the issue.</span>
                <button
                  className="ml-4 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-semibold"
                  onClick={() => setShowResendForm(true)}
                >
                  Resend Credentials
                </button>
              </div>
            )}
            <div className="space-y-4">
              {payments.map(payment => (
                <div key={payment.id} className="bg-gray-900 rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-white">Amount: {payment.amount}</div>
                    <div className="text-gray-400 text-sm">Merchant: {payment.merchantCode}</div>
                    <div className="text-gray-400 text-sm">Submitted: {payment.submittedAt.toLocaleString()}</div>
                    <div className="text-gray-400 text-sm">Status: <span className={`font-bold ${payment.status === 'approved' ? 'text-green-400' : payment.status === 'rejected' ? 'text-red-400' : 'text-yellow-400'}`}>{payment.status}</span></div>
                    {payment.proofScreenshot && (
                      <div className="mt-2 w-40 h-40 max-w-xs max-h-60 flex items-center justify-center bg-gray-800 rounded border border-gray-700 overflow-hidden">
                        <img
                          src={payment.proofScreenshot}
                          alt="Payment Proof"
                          className="w-full h-full object-contain rounded"
                          style={{ maxWidth: '100%', maxHeight: '100%' }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowChat(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors relative"
                    >
                      Chat
                      {unreadChatCount > 0 && (
                        <span className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 bg-green-500 text-white text-xs rounded-full px-2 py-0.5 font-bold shadow-lg border-2 border-white">
                          {unreadChatCount}
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      {showChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
          <div className="relative w-full max-w-md mx-auto">
            <button
              className="absolute top-2 right-2 text-white bg-gray-700 rounded-full p-1 hover:bg-gray-600 z-10"
              onClick={() => setShowChat(false)}
              aria-label="Close chat"
            >
              &times;
            </button>
            <CustomerCareChat />
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPage;
