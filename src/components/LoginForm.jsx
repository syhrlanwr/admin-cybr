import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Terminal, Wifi, WifiOff, Lock, User } from 'lucide-react';
import TypingAnimation from './TypingAnimation';

const LoginForm = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [typingComplete, setTypingComplete] = useState(false);

  // Hardcoded credentials
  const validCredentials = { username: 'admin', password: 'root123' };

  useEffect(() => {
    // Show form after initial typing animation
    const timer = setTimeout(() => setShowForm(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  // Simulate loading progress
  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + Math.random() * 12 + 3;
        });
      }, 150);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);
    setLoadingProgress(0);

    // Simulate authentication delay
    setTimeout(() => {
      if (username === validCredentials.username && password === validCredentials.password) {
        setSuccess('ACCESS GRANTED');
        setLoadingProgress(100);
        // Call onLogin after success
        setTimeout(() => {
          onLogin();
          setIsLoading(false);
          setLoadingProgress(0);
          setUsername('');
          setPassword('');
        }, 2500);
      } else {
        setError('ACCESS DENIED [ERROR: 0x0001]');
        setIsLoading(false);
        setLoadingProgress(0);
        // Reset form after error
        setTimeout(() => {
          setError('');
        }, 3000);
      }
    }, 2500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
      <div className="w-full max-w-md">
        {/* Initial typing animation */}
        <AnimatePresence>
          {!showForm && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
              className="text-center mb-8 space-y-4"
            >
              <div className="text-cyber-green text-xl mb-6 neon-text">
                <TypingAnimation 
                  text="INITIALIZING SECURE TERMINAL..." 
                  speed={100}
                  onComplete={() => setTypingComplete(true)}
                />
              </div>
              {typingComplete && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-cyber-green text-sm neon-text"
                >
                  <TypingAnimation 
                    text="CONNECTING TO MAINFRAME..." 
                    speed={80}
                  />
                </motion.div>
              )}
              {typingComplete && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.5 }}
                  className="text-cyber-green text-xs opacity-60"
                >
                  <TypingAnimation 
                    text="ESTABLISHING ENCRYPTED CONNECTION..." 
                    speed={60}
                  />
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Login Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
              className="bg-cyber-dark border border-cyber-green border-opacity-40 p-8 rounded-lg shadow-2xl backdrop-blur-sm relative overflow-hidden"
              style={{
                boxShadow: `
                  0 0 30px rgba(0, 255, 65, 0.4), 
                  inset 0 0 30px rgba(0, 255, 65, 0.1),
                  0 0 60px rgba(0, 255, 65, 0.2)
                `
              }}
            >
              {/* Animated border */}
              <div className="absolute inset-0 border border-cyber-green opacity-20 animate-pulse rounded-lg"></div>
              
              {/* Header */}
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-center mb-8"
              >
                <div className="flex items-center justify-center mb-6">
                  <Terminal className="w-10 h-10 text-cyber-green mr-3 neon-text" />
                  <h1 className="text-3xl font-bold text-cyber-green glitch neon-text" data-text="SECURE ACCESS">
                    SECURE ACCESS
                  </h1>
                </div>
                <div className="flex items-center justify-center text-sm text-cyber-green opacity-80">
                  <Wifi className="w-4 h-4 mr-2 animate-pulse" />
                  <span className="neon-text">ENCRYPTED CONNECTION ESTABLISHED</span>
                </div>
                
              </motion.div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Username Field */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <label className="block text-sm font-medium text-cyber-green mb-3 neon-text flex items-center">
                    <User className="w-4 h-4 mr-2" />
                    USER_IDENTIFICATION
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="ENTER CREDENTIALS..."
                      className="w-full px-4 py-4 bg-transparent border-2 border-cyber-green border-opacity-50 
                               rounded-lg text-cyber-green placeholder-cyber-green placeholder-opacity-40 
                               focus:outline-none focus:border-cyber-green focus:border-opacity-100
                               font-mono text-sm transition-all duration-300
                               focus:shadow-[0_0_15px_rgba(0,255,65,0.6)]
                               hover:border-opacity-70"
                      required
                    />
                    <div className="absolute inset-0 border border-cyber-green opacity-20 rounded-lg animate-pulse pointer-events-none"></div>
                  </div>
                </motion.div>

                {/* Password Field */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 }}
                >
                  <label className="block text-sm font-medium text-cyber-green mb-3 neon-text flex items-center">
                    <Lock className="w-4 h-4 mr-2" />
                    ACCESS_KEY
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="ENTER CREDENTIALS..."
                      className="w-full px-4 py-4 bg-transparent border-2 border-cyber-green border-opacity-50 
                               rounded-lg text-cyber-green placeholder-cyber-green placeholder-opacity-40 
                               focus:outline-none focus:border-cyber-green focus:border-opacity-100
                               font-mono text-sm transition-all duration-300
                               focus:shadow-[0_0_15px_rgba(0,255,65,0.6)] pr-12
                               hover:border-opacity-70"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 
                               text-cyber-green hover:text-cyber-green opacity-70 hover:opacity-100
                               transition-all duration-200 hover:scale-110"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                    <div className="absolute inset-0 border border-cyber-green opacity-20 rounded-lg animate-pulse pointer-events-none"></div>
                  </div>
                </motion.div>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, x: -20, scale: 0.9 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 20, scale: 0.9 }}
                      className="bg-cyber-red bg-opacity-20 border-2 border-cyber-red border-opacity-60 
                               p-4 rounded-lg text-cyber-red text-sm font-mono glitch relative"
                      data-text={error}
                      style={{
                        boxShadow: '0 0 20px rgba(255, 0, 64, 0.3)'
                      }}
                    >
                      <div className="flex items-center">
                        <WifiOff className="w-5 h-5 mr-3 animate-pulse" />
                        <span className="font-semibold">{error}</span>
                      </div>
                      <div className="text-xs mt-1 opacity-70">
                        UNAUTHORIZED ACCESS ATTEMPT DETECTED
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Success Message */}
                <AnimatePresence>
                  {success && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="bg-cyber-green bg-opacity-20 border-2 border-cyber-green border-opacity-60 
                               p-4 rounded-lg text-cyber-green text-sm font-mono text-center neon-text relative"
                      style={{
                        boxShadow: '0 0 25px rgba(0, 255, 65, 0.4)'
                      }}
                    >
                      <div className="flex items-center justify-center">
                        <Wifi className="w-5 h-5 mr-3 animate-pulse" />
                        <span className="font-bold text-lg">{success}</span>
                      </div>
                      <div className="text-xs mt-1 opacity-80">
                        WELCOME TO THE SYSTEM
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Loading Progress */}
                <AnimatePresence>
                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-3"
                    >
                      <div className="text-cyber-green text-sm font-mono text-center neon-text font-semibold">
                        AUTHENTICATING USER CREDENTIALS...
                      </div>
                      <div className="w-full bg-cyber-dark border-2 border-cyber-green border-opacity-30 rounded-full h-3 overflow-hidden">
                        <motion.div
                          className="bg-gradient-to-r from-cyber-green to-cyan-400 h-full rounded-full loading-bar relative"
                          initial={{ width: 0 }}
                          animate={{ width: `${loadingProgress}%` }}
                          transition={{ duration: 0.3 }}
                          style={{
                            boxShadow: '0 0 15px #00ff41, inset 0 0 10px rgba(0,255,65,0.3)'
                          }}
                        >
                          <div className="absolute inset-0 bg-white opacity-20 animate-pulse"></div>
                        </motion.div>
                      </div>
                      <div className="flex justify-between text-cyber-green text-xs font-mono opacity-70">
                        <span>PROGRESS: {Math.round(loadingProgress)}%</span>
                        <span>PLEASE WAIT...</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Submit Button */}
                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 }}
                  type="submit"
                  disabled={isLoading}
                  whileHover={{ scale: 1.03, boxShadow: "0 0 25px rgba(0,255,65,0.6)" }}
                  whileTap={{ scale: 0.97 }}
                  className="w-full py-4 bg-transparent border-3 border-cyber-green text-cyber-green 
                           font-mono font-bold text-lg rounded-lg transition-all duration-300 cyber-button
                           hover:bg-cyber-green hover:text-cyber-dark hover:shadow-[0_0_30px_rgba(0,255,65,0.7)]
                           disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent 
                           disabled:hover:text-cyber-green disabled:hover:shadow-none
                           focus:outline-none focus:ring-2 focus:ring-cyber-green focus:ring-opacity-50
                           relative overflow-hidden"
                  style={{
                    borderWidth: '2px'
                  }}
                >
                  <span className="relative z-10">
                    {isLoading ? 'AUTHENTICATING...' : 'AUTHENTICATE'}
                  </span>
                  {!isLoading && (
                    <motion.div
                      className="absolute inset-0 bg-cyber-green opacity-10"
                      animate={{ x: ['-100%', '100%'] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    />
                  )}
                </motion.button>
              </form>

              {/* Footer */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="mt-8 text-center text-xs text-cyber-green opacity-60 font-mono space-y-1"
              >
                <div className="neon-text">LAST LOGIN: {new Date().toLocaleString()}</div>
                
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default LoginForm;
