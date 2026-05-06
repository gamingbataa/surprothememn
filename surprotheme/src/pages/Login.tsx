import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { LayoutTemplate } from 'lucide-react';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useState } from 'react';

export function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleEmailSignIn = async (e: any) => {
    e.preventDefault();
    if (!email || !password) return;

    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/');
    } catch (error: any) {
      if (error.code === 'auth/invalid-credential') {
        setErrorMsg('И-мэйл эсвэл нууц үг буруу байна.');
      } else {
        setErrorMsg(error.message || 'Failed to sign in. Please check your credentials.');
      }
      console.error('Sign in failed', error);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: any) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Нууц үг сэргээхийн тулд эхлээд И-мэйлээ оруулна уу.');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      await sendPasswordResetEmail(auth, email);
      setSuccessMsg('Нууц үг сэргээх холбоос таны и-мэйл рүү илгээгдлээ.');
    } catch (error: any) {
      console.error('Password reset error', error);
      setErrorMsg('Нууц үг сэргээхэд алдаа гарлаа: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-6 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-neutral-200 p-8"
      >
        <div className="flex flex-col items-center mb-8">
          <Link to="/" className="flex items-center gap-2 mb-6">
            <LayoutTemplate className="w-8 h-8 text-black" />
          </Link>
          <h2 className="text-2xl font-bold text-neutral-900">Welcome back</h2>
          <p className="text-sm text-neutral-500 mt-2">Sign in with your email and password.</p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 text-sm rounded-lg">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleEmailSignIn} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium text-neutral-700">Email address</label>
            <input 
              type="email" 
              id="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:ring-2 focus:ring-black outline-none transition-shadow"
              placeholder="you@example.com"
            />
          </div>
          
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium text-neutral-700">Password</label>
              <button type="button" onClick={handleForgotPassword} className="text-xs text-neutral-500 hover:text-black">Forgot password?</button>
            </div>
            <input 
              type="password" 
              id="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:ring-2 focus:ring-black outline-none transition-shadow"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white rounded-lg py-2.5 font-medium mt-2 hover:bg-neutral-800 transition-colors disabled:opacity-70"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-sm text-neutral-500 mt-6">
          Don't have an account? <Link to="/register" className="text-black font-medium hover:underline">Sign up</Link>
        </p>
      </motion.div>
    </div>
  );
}
