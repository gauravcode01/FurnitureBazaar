'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { FiAlertCircle, FiEye, FiEyeOff, FiCheck, FiInfo } from 'react-icons/fi';
import Image from 'next/image';
import Link from 'next/link';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [emailStatus, setEmailStatus] = useState({
    checking: false,
    exists: false,
    checked: false
  });
  const [submissionError, setSubmissionError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const emailCheckTimeoutRef = useRef(null);
  const router = useRouter();
  const { login, register, user, loading: authLoading } = useAuth(); // ✅ added authLoading

  // ✅ FIXED AUTO REDIRECT
  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === 'admin') {
        router.replace('/admin');
      } else {
        router.replace('/');
      }
    }
  }, [user, authLoading, router]);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    return password.length >= 8;
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = { name: '', email: '', password: '' };

    if (!isLogin && !formData.name.trim()) {
      newErrors.name = 'Name is required';
      isValid = false;
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
      isValid = false;
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
      isValid = false;
    } else if (!isLogin && emailStatus.checked && emailStatus.exists) {
      newErrors.email = 'This email is already registered. Please log in instead.';
      isValid = false;
    } else if (isLogin && emailStatus.checked && !emailStatus.exists) {
      newErrors.email = 'No account found with this email. Please register first.';
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
      isValid = false;
    } else if (!validatePassword(formData.password)) {
      newErrors.password = 'Password must be at least 8 characters';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmissionError('');

    if (validateEmail(formData.email) && !emailStatus.checked) {
      await checkEmailExists(formData.email);
    }

    if (!validateForm()) return;

    setLoading(true);

    try {
      if (isLogin) {
        const result = await login(formData.email, formData.password);
        console.log(result)
        if (!result.success) {
          setSubmissionError(result.error);
        } else {
          if (result.user?.role === 'admin') {
            router.replace('/admin');
          } else {
            router.replace('/');
          }
        }
      } else {
        const result = await register(formData.name, formData.email, formData.password);
        if (!result.success) {
          setSubmissionError(result.error);
        } else {
          router.replace('/');
        }
      }
    } catch (error) {
      setSubmissionError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const checkEmailExists = async (email) => {
    if (!validateEmail(email)) return;
    setEmailStatus(prev => ({ ...prev, checking: true }));

    try {
      const response = await fetch('/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (response.ok) {
        setEmailStatus({
          checking: false,
          exists: data.exists,
          checked: true
        });
      } else {
        throw new Error(data.error || 'Failed to check email');
      }
    } catch (error) {
      setEmailStatus({ checking: false, exists: false, checked: false });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));

    if (name === 'email' && validateEmail(value)) {
      if (emailCheckTimeoutRef.current) clearTimeout(emailCheckTimeoutRef.current);
      emailCheckTimeoutRef.current = setTimeout(() => checkEmailExists(value), 500);
    } else if (name === 'email' && !value) {
      setEmailStatus({ checking: false, exists: false, checked: false });
    }
  };

  const togglePasswordVisibility = () => setShowPassword(prev => !prev);

  const handleResendVerification = async () => {
    if (!validateEmail(formData.email)) {
      setSubmissionError('Please enter a valid email address to resend verification');
      return;
    }

    setResendingVerification(true);

    try {
      const response = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email })
      });

      const data = await response.json();

      if (response.ok) {
        setVerificationSent(true);
      } else {
        setSubmissionError(data.error || 'Failed to resend verification email');
      }
    } catch (error) {
      setSubmissionError('An error occurred. Please try again.');
    } finally {
      setResendingVerification(false);
    }
  };

  return (
    <div className="min-h-screen pt-16 md:pt-20 flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black relative overflow-hidden">

      <div className="absolute w-[500px] h-[500px] bg-cyan-500/20 blur-3xl rounded-full top-10 left-10"></div>
      <div className="absolute w-[400px] h-[400px] bg-purple-500/20 blur-3xl rounded-full bottom-10 right-10"></div>

      <div className="max-w-screen-xl mx-auto w-full">
        <div className="grid grid-cols-1 h-[calc(100vh-4rem)] place-items-center">

          <div className="hidden lg:block relative h-full opacity-0 absolute pointer-events-none">
            <Image
              src="/images/modern-furniture.jpg"
              alt="FURNITUREBAZAAR"
              fill
              className="object-cover"
            />
          </div>

          <div className="w-full px-4 sm:px-8 flex items-center justify-center">
            <div className="w-full max-w-md backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 shadow-[0_0_40px_rgba(0,255,255,0.2)] hover:shadow-[0_0_60px_rgba(0,255,255,0.4)] transition-all duration-500">

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

                <div className="mb-10 text-center">
                  <h1 className="text-2xl font-bold uppercase tracking-widest mb-2 text-white">
                    {isLogin ? 'LOGIN' : 'CREATE AN ACCOUNT'}
                  </h1>
                  <p className="text-xs text-gray-300 tracking-wide">
                    {isLogin
                      ? 'Enter your email and password to access your account'
                      : 'Join FURNITUREBAZAAR to discover our premium collections'}
                  </p>
                </div>

                {submissionError && (
                  <div className="text-red-400 text-sm mb-4">{submissionError}</div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">

                  {!isLogin && (
                    <input
                      type="text"
                      name="name"
                      placeholder="FULL NAME"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full bg-transparent border-b border-gray-300 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_10px_cyan]"
                    />
                  )}

                  <input
                    type="email"
                    name="email"
                    placeholder="EMAIL ADDRESS"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-transparent border-b border-gray-300 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_10px_cyan]"
                  />

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="PASSWORD"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full bg-transparent border-b border-gray-300 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_10px_cyan]"
                    />
                    <button type="button" onClick={togglePasswordVisibility} className="absolute right-0 top-2 text-gray-400">
                      {showPassword ? <FiEyeOff /> : <FiEye />}
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full border border-cyan-400 bg-cyan-500 text-white py-3 uppercase text-xs tracking-widest rounded-lg hover:bg-transparent hover:text-cyan-400 hover:shadow-[0_0_15px_cyan] transition"
                  >
                    {isLogin ? 'LOG IN' : 'CREATE ACCOUNT'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsLogin(!isLogin)}
                    className="w-full text-xs text-gray-300 hover:text-cyan-400"
                  >
                    {isLogin ? 'REGISTER' : 'LOGIN'}
                  </button>

                </form>

              </motion.div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}