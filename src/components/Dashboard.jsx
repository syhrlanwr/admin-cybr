import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Database, Users, Calendar, LogOut, AlertTriangle, RefreshCw, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';

const Dashboard = ({ onLogout }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [sessionWarning, setSessionWarning] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');
  const [realtimeStatus, setRealtimeStatus] = useState('connecting');
  const [newDataNotification, setNewDataNotification] = useState(null);

  // Check session expiry
  useEffect(() => {
    const checkSession = () => {
      const savedSession = localStorage.getItem('cybr_admin_session');
      if (savedSession) {
        try {
          const session = JSON.parse(savedSession);
          const now = new Date().getTime();
          const timeRemaining = session.expires - now;
          
          // Show warning if less than 5 minutes left
          if (timeRemaining <= 5 * 60 * 1000 && timeRemaining > 0) {
            setSessionWarning(true);
            const minutes = Math.floor(timeRemaining / 60000);
            const seconds = Math.floor((timeRemaining % 60000) / 1000);
            setTimeLeft(`${minutes}:${seconds.toString().padStart(2, '0')}`);
          } else if (timeRemaining <= 0) {
            // Session expired
            localStorage.removeItem('cybr_admin_session');
            onLogout();
          } else {
            setSessionWarning(false);
          }
        } catch (error) {
          onLogout();
        }
      } else {
        onLogout();
      }
    };

    // Check session immediately and then every 30 seconds
    checkSession();
    const interval = setInterval(checkSession, 30000);

    return () => clearInterval(interval);
  }, [onLogout]);

  // Extend session function
  const extendSession = () => {
    const session = {
      timestamp: new Date().getTime(),
      expires: new Date().getTime() + (24 * 60 * 60 * 1000), // 24 hours
      user: 'admin'
    };
    localStorage.setItem('cybr_admin_session', JSON.stringify(session));
    setSessionWarning(false);
  };

  // Fetch data dari Supabase
  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: ftpData, error } = await supabase
        .from('ftp')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        setError('Failed to fetch data: ' + error.message);
        console.error('Error:', error);
      } else {
        setData(ftpData || []);
        setError(''); // Clear any previous errors
      }
    } catch (err) {
      setError('Network error occurred');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Refresh data
  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      const { data: ftpData, error } = await supabase
        .from('ftp')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        setError('Failed to refresh data: ' + error.message);
        console.error('Error:', error);
      } else {
        setData(ftpData || []);
        setError(''); // Clear any previous errors
      }
    } catch (err) {
      setError('Network error occurred');
      console.error('Error:', err);
    } finally {
      setRefreshing(false);
    }
  };

  // Delete data
  const handleDelete = async (id) => {
    try {
      setDeleting(id);
      const { error } = await supabase
        .from('ftp')
        .delete()
        .eq('id', id);

      if (error) {
        setError('Failed to delete: ' + error.message);
      } else {
        setData(data.filter(item => item.id !== id));
      }
    } catch (err) {
      setError('Delete operation failed');
    } finally {
      setDeleting(null);
    }
  };

  useEffect(() => {
    fetchData();
    
    // Setup realtime subscription for INSERT and DELETE events
    const subscription = supabase
      .channel('ftp-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'ftp'
        },
        (payload) => {
          // Add new record to the beginning of the array (newest first)
          setData(prevData => [payload.new, ...prevData]);
          setNewDataNotification(`New record added: ${payload.new.nama}`);
          setTimeout(() => setNewDataNotification(null), 5000);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'ftp'
        },
        (payload) => {
          // Remove deleted record from the array
          setData(prevData => prevData.filter(item => item.id !== payload.old.id));
          setNewDataNotification(`Record deleted: ${payload.old.nama}`);
          setTimeout(() => setNewDataNotification(null), 5000);
        }
      )
      .subscribe((status) => {
        setRealtimeStatus(status);
      });

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('id-ID', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-cyber-dark text-cyber-green p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center mb-8"
      >
        <div className="flex items-center space-x-4">
          <Database className="w-8 h-8 text-cyber-green" />
          <div>
            <h1 className="text-3xl font-bold font-mono neon-text">FTP DATA MANAGEMENT</h1>
            <p className="text-sm opacity-70">Secure Database Access Terminal</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Realtime Status */}
          <div className="flex items-center space-x-2 px-3 py-2 border border-cyber-green/50 rounded-lg">
            <div className={`w-2 h-2 rounded-full ${
              realtimeStatus === 'SUBSCRIBED' ? 'bg-cyber-green animate-pulse' : 
              realtimeStatus === 'CLOSED' ? 'bg-cyber-red' : 'bg-yellow-500'
            }`}></div>
            <span className="font-mono text-xs">
              REALTIME: {realtimeStatus === 'SUBSCRIBED' ? 'ACTIVE' : 
                        realtimeStatus === 'CLOSED' ? 'DISCONNECTED' : 'CONNECTING'}
            </span>
          </div>

          {/* Refresh Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 border border-cyber-green rounded-lg
                     hover:bg-cyber-green hover:text-cyber-dark transition-all duration-300
                     disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="font-mono text-sm">
              {refreshing ? 'REFRESHING...' : 'REFRESH'}
            </span>
          </motion.button>

          {/* Logout Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onLogout}
            className="flex items-center space-x-2 px-4 py-2 border border-cyber-green rounded-lg
                     hover:bg-cyber-green hover:text-cyber-dark transition-all duration-300"
          >
            <LogOut className="w-4 h-4" />
            <span className="font-mono">LOGOUT</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Session Warning */}
      <AnimatePresence>
        {sessionWarning && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6 p-4 border border-yellow-500 bg-yellow-500/10 rounded-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-yellow-500 font-mono font-semibold">SESSION EXPIRING SOON</p>
                  <p className="text-sm text-yellow-400">
                    Time remaining: {timeLeft} | Session will auto-logout for security
                  </p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={extendSession}
                className="px-4 py-2 bg-yellow-500 text-cyber-dark rounded font-mono font-semibold
                         hover:bg-yellow-400 transition-colors duration-300"
              >
                EXTEND SESSION
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
      >
        <div className="bg-cyber-dark border border-cyber-green border-opacity-30 p-6 rounded-lg">
          <div className="flex items-center space-x-3">
            <Users className="w-6 h-6 text-cyber-green" />
            <div>
              <p className="text-sm opacity-70">Total Records</p>
              <p className="text-2xl font-bold font-mono">{data.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-cyber-dark border border-cyber-green border-opacity-30 p-6 rounded-lg">
          <div className="flex items-center space-x-3">
            <Calendar className="w-6 h-6 text-cyber-green" />
            <div>
              <p className="text-sm opacity-70">Last Updated</p>
              <p className="text-sm font-mono">
                {data.length > 0 ? formatDate(data[0]?.created_at) : 'No data'}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-cyber-dark border border-cyber-green border-opacity-30 p-6 rounded-lg">
          <div className="flex items-center space-x-3">
            <Database className="w-6 h-6 text-cyber-green" />
            <div>
              <p className="text-sm opacity-70">Database Status</p>
              <p className="text-sm font-mono text-cyber-green">CONNECTED</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="bg-cyber-red bg-opacity-20 border border-cyber-red border-opacity-50 
                     p-4 rounded-lg mb-6 flex items-center space-x-3"
          >
            <AlertTriangle className="w-5 h-5 text-cyber-red" />
            <span className="font-mono text-cyber-red">{error}</span>
            <button
              onClick={() => setError('')}
              className="ml-auto text-cyber-red hover:text-white"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-cyber-dark border border-cyber-green border-opacity-30 rounded-lg overflow-hidden"
      >
        <div className="p-4 border-b border-cyber-green border-opacity-30">
          <h2 className="text-xl font-bold font-mono flex items-center space-x-2">
            <Database className="w-5 h-5" />
            <span>FTP DATA TABLE</span>
          </h2>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center">
              <div className="inline-block w-8 h-8 border-2 border-cyber-green border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 font-mono">LOADING DATA...</p>
            </div>
          ) : data.length === 0 ? (
            <div className="p-8 text-center text-cyber-green opacity-70">
              <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="font-mono">NO DATA FOUND</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-cyber-green bg-opacity-10">
                <tr>
                  <th className="px-6 py-4 text-left font-mono text-sm font-semibold">NAMA</th>
                  <th className="px-6 py-4 text-left font-mono text-sm font-semibold">ADDRESS</th>
                  <th className="px-6 py-4 text-left font-mono text-sm font-semibold">CREATED AT</th>
                  <th className="px-6 py-4 text-center font-mono text-sm font-semibold">ACTION</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {data.map((item, index) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ delay: index * 0.1 }}
                      className="border-b border-cyber-green border-opacity-20 hover:bg-cyber-green hover:bg-opacity-5 transition-colors"
                    >
                      <td className="px-6 py-4 font-mono text-sm">{item.nama || '-'}</td>
                      <td className="px-6 py-4 font-mono text-sm">{item.address || '-'}</td>
                      <td className="px-6 py-4 font-mono text-sm">{formatDate(item.created_at)}</td>
                      <td className="px-6 py-4 text-center">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDelete(item.id)}
                          disabled={deleting === item.id}
                          className="p-2 text-cyber-red hover:bg-cyber-red hover:text-white 
                                   rounded-lg transition-all duration-200 disabled:opacity-50"
                        >
                          {deleting === item.id ? (
                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </motion.button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          )}
        </div>
      </motion.div>

      {/* New Data Notification */}
      <AnimatePresence>
        {newDataNotification && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 right-6 bg-cyber-dark border border-cyber-green rounded-lg p-4 shadow-lg max-w-sm z-50"
          >
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-cyber-green rounded-full animate-pulse"></div>
              <div>
                <p className="font-mono text-sm font-semibold text-cyber-green">
                  NEW DATA DETECTED
                </p>
                <p className="font-mono text-xs text-cyber-green/70">
                  {newDataNotification}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-8 text-center text-xs text-cyber-green opacity-50 font-mono"
      >
        <p>SECURE FTP MANAGEMENT SYSTEM v2.1.4</p>
        <p>LAST SYNC: {new Date().toLocaleString()}</p>
      </motion.div>
    </div>
  );
};

export default Dashboard;
