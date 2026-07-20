import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CreditCard, Headphones, Activity, MapPin } from 'lucide-react';

interface ActivityItem {
  id: string;
  name: string;
  location: string;
  action: string;
  status: 'purchase' | 'sync' | 'download';
  time: string;
}

const NAME_POOL = [
  { name: "Aarav Sharma", location: "Mumbai, IN" },
  { name: "Priya Iyer", location: "Bengaluru, IN" },
  { name: "Rahul Verma", location: "New Delhi, IN" },
  { name: "Ananya Nair", location: "Kochi, IN" },
  { name: "Vikram Patel", location: "Ahmedabad, IN" },
  { name: "Neha Gupta", location: "Pune, IN" },
  { name: "Srinivas Rao", location: "Hyderabad, IN" },
  { name: "Rohan Mehta", location: "Mumbai, IN" },
  { name: "Tanmay Bhat", location: "Gurugram, IN" },
  { name: "Kavita Reddy", location: "Hyderabad, IN" },
  { name: "Aditya Joshi", location: "Indore, IN" },
  { name: "Meera Krishnan", location: "Chennai, IN" },
  { name: "Siddharth Das", location: "Kolkata, IN" },
  { name: "Pooja Hegde", location: "Mangaluru, IN" },
  { name: "Amit Trivedi", location: "Mumbai, IN" },
  { name: "Shreya Ghoshal", location: "Kolkata, IN" },
  { name: "Zoya Akhtar", location: "Mumbai, IN" },
  { name: "Rishabh Pant", location: "Dehradun, IN" },
  { name: "Karan Johar", location: "New Delhi, IN" },
  { name: "Divya Teja", location: "Vijayawada, IN" },
  { name: "Suresh Raina", location: "Ghaziabad, IN" },
  { name: "Meenakshi Dey", location: "Guwahati, IN" },
  { name: "Kabir Mehta", location: "Chandigarh, IN" },
  { name: "Sneha Reddy", location: "Nellore, IN" },
  { name: "Tarun Chawla", location: "Jaipur, IN" }
];

const ACTIONS = [
  { text: "completed checkout via PayU (₹399)", status: "purchase" as const },
  { text: "connected binaural link & synced at 40Hz", status: "sync" as const },
  { text: "initiated high-fi FLAC protocol download", status: "download" as const },
  { text: "unlocked lifetime early-access license", status: "purchase" as const },
  { text: "started cognitive focus cycle 01", status: "sync" as const }
];

export default function LiveActivityTracker() {
  const [currentActivity, setCurrentActivity] = useState<ActivityItem | null>(null);
  const [activeCount, setActiveCount] = useState(148);

  useEffect(() => {
    let timeoutId: any;

    const showNextActivity = () => {
      const randomUser = NAME_POOL[Math.floor(Math.random() * NAME_POOL.length)];
      const randomAction = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
      
      setCurrentActivity({
        id: Math.random().toString(36).substr(2, 9),
        name: randomUser.name,
        location: randomUser.location,
        action: randomAction.text,
        status: randomAction.status,
        time: "Just now"
      });

      setActiveCount(prev => prev + (Math.random() > 0.5 ? 1 : -1));

      // Hide after 4 seconds
      timeoutId = setTimeout(() => {
        setCurrentActivity(null);
      }, 4000);
    };

    // Show first one after 2 seconds
    const initialTimer = setTimeout(showNextActivity, 2000);

    // Then show a new one every 10 seconds
    const interval = setInterval(() => {
      showNextActivity();
    }, 10000);

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(timeoutId);
      clearInterval(interval);
    };
  }, []);

  const getStatusIcon = (status: 'purchase' | 'sync' | 'download') => {
    switch (status) {
      case 'purchase':
        return <CreditCard className="w-3.5 h-3.5 text-emerald-400" />;
      case 'sync':
        return <Headphones className="w-3.5 h-3.5 text-[#00f3ff]" />;
      case 'download':
        return <Activity className="w-3.5 h-3.5 text-[#bd00ff]" />;
    }
  };

  const getStatusColor = (status: 'purchase' | 'sync' | 'download') => {
    switch (status) {
      case 'purchase': return 'border-emerald-500/30';
      case 'sync': return 'border-[#00f3ff]/30';
      case 'download': return 'border-[#bd00ff]/30';
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-[9999] pointer-events-none flex flex-col justify-end gap-2">
      <AnimatePresence>
        {currentActivity && (
          <motion.div
            key={currentActivity.id}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className={`bg-black/95 backdrop-blur-xl border ${getStatusColor(currentActivity.status)} p-3 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] max-w-[280px] flex items-center gap-3 origin-bottom-left pointer-events-auto`}
          >
            <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
              {getStatusIcon(currentActivity.status)}
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-mono font-bold text-white tracking-wide">
                  {currentActivity.name}
                </span>
                <span className="text-[8px] font-mono text-gray-500 uppercase flex items-center gap-0.5">
                  <MapPin className="w-2 h-2" /> {currentActivity.location.split(',')[0]}
                </span>
              </div>
              <div className="text-[9px] text-gray-400 mt-0.5 leading-snug">
                {currentActivity.action}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-black/90 border border-[#00f3ff]/30 rounded-full px-3 py-1.5 flex items-center gap-2 shadow-[0_4px_20px_rgba(0,0,0,0.8)] w-max pointer-events-auto backdrop-blur-md">
        <div className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
        </div>
        <span className="text-[9px] font-mono text-white font-bold tracking-widest uppercase flex items-center gap-1">
           {activeCount} SYNCED LIVE
        </span>
      </div>
    </div>
  );
}

