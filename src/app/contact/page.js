'use client';

import { useState } from 'react';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import Image from 'next/image';
import Link from 'next/link';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    orderNumber: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState(null);

  // ✅ NEW: Success Modal State
  const [showSuccess, setShowSuccess] = useState(false);

  const contactInfo = [
    {
      title: 'Visit Our Showroom',
      details: ['123 Furniture Street', 'Surat, Gujarat 395007', 'India'],
    },
    {
      title: 'Call Us',
      details: ['+91 8012345678', '+91 9876543210'],
    },
    {
      title: 'Email Us',
      details: ['support@furniturebazaar.store', 'sales@furniturebazaar.store'],
    },
    {
      title: 'Business Hours',
      details: ['Monday - Saturday: 10:00 AM - 8:00 PM', 'Sunday: 11:00 AM - 6:00 PM'],
    },
  ];

  const faqItems = [
    {
      question: 'How can I track my order?',
      answer: 'Login → My Orders → Track status.'
    },
    {
      question: 'Do you offer free delivery?',
      answer: 'Free delivery above ₹10,000.'
    },
    {
      question: 'What is your return policy?',
      answer: '7-day return available.'
    }
  ];

  // ✅ VALIDATION
  const validateForm = () => {
    let tempErrors = {};
    let valid = true;

    if (!/^[A-Za-z ]+$/.test(formData.name.trim())) {
      tempErrors.name = "Only letters allowed";
      valid = false;
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      tempErrors.email = "Invalid email";
      valid = false;
    }

    if (!/^[0-9]{10}$/.test(formData.phone)) {
      tempErrors.phone = "Only 10 digit number allowed";
      valid = false;
    }

    if (!formData.subject.trim()) {
      tempErrors.subject = "Required";
      valid = false;
    }

    if (formData.message.length < 10) {
      tempErrors.message = "Min 10 characters";
      valid = false;
    }

    setErrors(tempErrors);
    return valid;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowSuccess(true); // ✅ SHOW MODAL
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: '',
          orderNumber: '',
        });
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to send message');
      }
    } catch (error) {
      console.error('Contact form submission error:', error);
      toast.error('An error occurred. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleAccordion = (i) => {
    setActiveAccordion(activeAccordion === i ? null : i);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white pt-20 font-sans">

      {/* ✅ SUCCESS MODAL */}
      {showSuccess && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/70 z-50">
          <div className="bg-black border border-cyan-400 p-8 rounded-xl shadow-[0_0_25px_#00ffff] text-center animate-fadeIn">
            <h2 className="text-xl font-bold text-cyan-400 mb-3">
              ✅ Message Sent!
            </h2>
            <p className="text-gray-300 mb-6">
              We will contact you soon 🚀
            </p>
            <button
              onClick={() => setShowSuccess(false)}
              className="px-6 py-2 bg-cyan-500 text-black font-bold rounded hover:bg-cyan-400"
            >
              OK
            </button>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-12">

        {/* HEADER */}
        <div className="mb-16 text-center">
          <h1 className="text-3xl font-bold text-cyan-400 tracking-widest">
            CONTACT US
          </h1>
          <p className="text-gray-400 mt-2">
            We’d love to hear from you
          </p>
        </div>

        {/* GRID */}
        <div className="grid md:grid-cols-2 gap-12">

          {/* LEFT INFO */}
          <div>
            {contactInfo.map((info, i) => (
              <div key={i} className="mb-6 border-b border-white/10 pb-4">
                <h3 className="text-cyan-400 font-semibold mb-2">{info.title}</h3>
                {info.details.map((d, idx) => (
                  <p key={idx} className="text-gray-400 text-sm">{d}</p>
                ))}
              </div>
            ))}
          </div>

          {/* RIGHT FORM CARD */}
          <div className="bg-white/5 p-6 rounded-xl backdrop-blur-lg border border-white/10 hover:shadow-[0_0_25px_rgba(0,255,255,0.4)] transition">

            <h2 className="text-xl font-bold text-cyan-400 mb-6 text-center">
              SEND MESSAGE
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">

              <input name="name" value={formData.name} onChange={handleChange}
                placeholder="Name"
                className="input" />
              <p className="error">{errors.name}</p>

              <input name="email" value={formData.email} onChange={handleChange}
                placeholder="Email"
                className="input" />
              <p className="error">{errors.email}</p>

              <input name="phone" value={formData.phone} onChange={handleChange}
                placeholder="Phone"
                className="input" />
              <p className="error">{errors.phone}</p>

              <input name="subject" value={formData.subject} onChange={handleChange}
                placeholder="Subject"
                className="input" />
              <p className="error">{errors.subject}</p>

              <textarea name="message" value={formData.message} onChange={handleChange}
                placeholder="Message"
                className="input h-24" />
              <p className="error">{errors.message}</p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-cyan-500 text-black font-bold rounded hover:bg-cyan-400 transition"
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-xl text-center text-cyan-400 mb-6 font-bold">
            FAQ
          </h2>

          {faqItems.map((item, i) => (
            <div key={i} className="border-b border-white/10 py-3">
              <button onClick={() => toggleAccordion(i)}
                className="w-full flex justify-between">
                {item.question}
                {activeAccordion === i ? <FiChevronUp /> : <FiChevronDown />}
              </button>

              {activeAccordion === i && (
                <p className="text-gray-400 mt-2">{item.answer}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ✅ CUSTOM INPUT STYLES */}
      <style jsx>{`
        .input {
          width: 100%;
          padding: 10px;
          background: transparent;
          border-bottom: 1px solid rgba(255,255,255,0.2);
          outline: none;
          color: white;
        }

        .input:focus {
          border-color: cyan;
        }

        .error {
          color: #f87171;
          font-size: 12px;
        }
      `}</style>
    </div>
  );
}