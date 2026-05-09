'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FiChevronDown, FiChevronUp } from 'react-icons/fi';

const Footer = () => {
  const [expandedSection, setExpandedSection] = useState(null);
  const currentYear = new Date().getFullYear();

  const footerSections = [
    {
      title: 'HELP & SUPPORT',
      links: [
        { name: 'SHIPPING', href: '/shipping' },
        { name: 'RETURNS', href: '/returns' },
        { name: 'GIFT CARD', href: '/gift-cards' },
        { name: 'CONTACT US', href: '/contact' },
      ]
    },
    {
      title: 'FOLLOW US',
      links: [
        { name: 'INSTAGRAM', href: 'https://instagram.com/furniturebazaarstore' },
        { name: 'FACEBOOK', href: 'https://facebook.com' },
        { name: 'PINTEREST', href: 'https://pinterest.com' },
        { name: 'TWITTER', href: 'https://twitter.com' },
      ]
    },
    {
      title: 'COMPANY',
      links: [
        { name: 'ABOUT US', href: '/about' },
        { name: 'SUSTAINABILITY', href: '/sustainability' },
        { name: 'STORES', href: '/stores' },
        { name: 'WORK WITH US', href: '/careers' },
      ]
    },
    {
      title: 'POLICIES',
      links: [
        { name: 'PRIVACY POLICY', href: '/privacy' },
        { name: 'TERMS OF USE', href: '/terms' },
        { name: 'COOKIES SETTINGS', href: '/cookies' },
      ]
    }
  ];

  const toggleSection = (index) => {
    setExpandedSection(expandedSection === index ? null : index);
  };

  return (
    <footer className="bg-gradient-to-br from-black via-gray-900 to-black text-[11px] tracking-[0.15em] mt-0 text-white relative overflow-hidden">

      {/* ✅ FIX: pointer-events-none */}
      <div className="absolute w-[400px] h-[400px] bg-cyan-500/10 blur-3xl rounded-full left-10 pointer-events-none"></div>
      <div className="absolute w-[300px] h-[300px] bg-purple-500/10 blur-3xl rounded-full right-10 pointer-events-none"></div>

      <div className="border-t border-white/10">

        <div className="max-w-screen-xl mx-auto px-4 md:px-6 lg:px-8 py-16">

          <div className="flex justify-center">
            <div className="w-full max-w-5xl">

              <div className="grid grid-cols-1">

                <div></div>

                <div className="grid grid-cols-2 gap-8 md:gap-16">

                  {/* Mobile */}
                  <div className="col-span-2 lg:hidden">
                    {footerSections.map((section, index) => (
                      <div key={section.title} className="border-b border-white/10 last:border-b-0">
                        <button
                          onClick={() => toggleSection(index)}
                          className="w-full py-4 flex justify-between items-center uppercase font-semibold hover:text-cyan-400 transition"
                        >
                          {section.title}
                          {expandedSection === index ? (
                            <FiChevronUp className="h-3 w-3" />
                          ) : (
                            <FiChevronDown className="h-3 w-3" />
                          )}
                        </button>

                        {expandedSection === index && (
                          <div className="pb-4">
                            <ul className="space-y-3">
                              {section.links.map((link) => (
                                <li key={link.name}>
                                  <Link
                                    href={link.href}
                                    className="block text-white/60 hover:text-cyan-400 hover:translate-x-1 transition-all duration-300"
                                  >
                                    {link.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Desktop */}
                  <div className="hidden lg:grid col-span-2 grid-cols-4 gap-16 justify-center">

                    {footerSections.map((section) => (
                      <div key={section.title}>
                        <h4 className="mb-4 font-bold text-white tracking-wider">
                          {section.title}
                        </h4>

                        <ul className="space-y-3">
                          {section.links.map((link) => (
                            <li key={link.name}>
                              <Link
                                href={link.href}
                                className="block text-white/60 hover:text-cyan-400 hover:pl-1 transition-all duration-300"
                              >
                                {link.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}

                  </div>

                </div>

              </div>

            </div>
          </div>

        </div>

        {/* Bottom */}
        <div className="border-t border-white/10">
          <div className="max-w-screen-xl mx-auto px-4 md:px-6 lg:px-8">
            <div className="py-6 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px]">

              <div className="flex items-center gap-6 font-semibold">
                <button className="text-white/60 hover:text-cyan-400 transition">
                  INDIA
                </button>
                <span className="text-white/30">|</span>
                <button className="text-white/60 hover:text-cyan-400 transition">
                  ENGLISH
                </button>
              </div>

              <div className="text-white/60 text-center md:text-right font-medium">
                <p className="hover:text-cyan-400 transition">
                  © {currentYear} FURNITUREBAZAAR
                </p>
              </div>

            </div>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;