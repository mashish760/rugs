"use client";
import React, { useEffect , useState} from 'react';
import { motion } from 'motion/react';
import { FaCheckCircle, FaUser } from 'react-icons/fa';
import { FaShield } from 'react-icons/fa6';
// import { Users, FaCheckCircle, Shield } from 'lucide-react';


const DeleteAccount = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [first, setfirst] = useState("");

  return (
    <div className="min-h-screen bg-slate-50 pt-8 pb-20">
      <div className="max-w-3xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-100"
        >
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <FaUser className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-display font-bold">Delete Account</h1>
          </div>

          <div className="prose prose-slate max-w-none mb-10">
            <p className="text-lg text-slate-600 leading-relaxed mb-6">
              We're sorry to see you go. If you choose to delete your TrueBuy Mart account, please be aware of what happens to your data.
            </p>

            <h3 className="text-xl font-bold mb-4">What data will be deleted?</h3>
            <ul className="space-y-3 text-slate-600 mb-8">
              <li className="flex items-start gap-3">
                <FaCheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <span><strong>Profile Information:</strong> Your name, email, phone number, and profile picture.</span>
              </li>
              {/* <li className="flex items-start gap-3">
                <FaCheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <span><strong>Trip History:</strong> All past and upcoming trip itineraries, notes, and saved places.</span>
              </li> */}
              {/* <li className="flex items-start gap-3">
                <FaCheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <span><strong>Documents:</strong> All files uploaded to your secure vault.</span>
              </li> */}
              <li className="flex items-start gap-3">
                <FaCheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <span><strong>Order Records:</strong> All orders and wallet data.</span>
              </li>
            </ul>
        
            <div className="bg-amber-50 border-l-4 border-amber-400 p-6 rounded-r-2xl mb-10">
              <div className="flex gap-4">
                <FaShield className="w-6 h-6 text-amber-600 flex-shrink-0" />
                <div>
                  <p className="font-bold text-amber-900 mb-1">Important Notice</p>
                  <p className="text-sm text-amber-800">
                    Account deletion is permanent and cannot be undone. Once your account is deleted, you will lose access to all your data across all devices.
                  </p>
                </div>
              </div>
            </div>

            <h3 className="text-xl font-bold mb-4">How to request deletion</h3>
            <p className="text-slate-600 mb-6">
              You can request account deletion directly through the TrueBuy Mart mobile app or by using the form below. Our team will process your request within 30 days.
            </p>
          </div>

          <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); alert('Deletion request received. We will contact you shortly.'); setfirst('') }}>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase ml-1">Account Email Address</label>
              <input 
                type="email" 
                value={first}
                onChange={(e) => setfirst(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-primary/20 transition-all" 
                placeholder="your-account@email.com" 
              />
            </div>
            <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl">
              <input type="checkbox" required className="mt-1 w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" id="confirm-delete" />
              <label htmlFor="confirm-delete" className="text-sm text-slate-600">
                I understand that deleting my account is permanent and all my data will be removed from TrueBuy Mart servers.
              </label>
            </div>
            <button className="w-full py-4 bg-[var(--base-color)] text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all">
              Request Account Deletion
            </button>
          </form>

          {/* <div className="mt-12 pt-8 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-400 mb-4">Need help or have questions?</p>
            <a href="mailto:support@travelwallet.com" className="text-primary font-bold hover:underline">
              Contact Support
            </a>
          </div> */}
        </motion.div>
      </div>
    </div>
  );
};

export default DeleteAccount;
