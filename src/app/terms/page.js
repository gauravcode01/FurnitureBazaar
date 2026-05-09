'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function TermsOfServicePage() {
  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section - Zara Style */}
      <section className="relative py-24 border-b border-black/5">
        <div className="max-w-screen-xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl">
            <motion.p
              className="text-xs tracking-[0.3em] mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              LEGAL
            </motion.p>
            <motion.h1
              className="text-2xl md:text-3xl font-light uppercase tracking-wide mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Terms of Service
            </motion.h1>
            <motion.p
              className="text-sm text-gray-600"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              Last Updated: March 16, 2024
            </motion.p>
          </div>
        </div>
      </section>

      {/* Content Section - Zara Style */}
      <section className="py-12 md:py-16">
        <div className="max-w-screen-xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="max-w-none">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
              >
                <p className="text-sm text-gray-600 mb-12">
                  Welcome to FurnitureBazaar. These Terms of Service ("Terms") govern your access to and use of our website, products, and services. By accessing or using our website, you agree to be bound by these Terms.
                </p>

                <h2 className="text-xl font-light text-black mb-6 uppercase tracking-wide">1. Acceptance of Terms</h2>
                <p>By accessing or using our website, you acknowledge that you have read, understood, and agree to be bound by these Terms. If you do not agree to these Terms, please do not use our website or services.</p>
                <p>We reserve the right to modify these Terms at any time. Your continued use of the website following the posting of changes constitutes your acceptance of such changes.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">2. Account Registration</h2>
                <p>To access certain features of our website, you may need to create an account. When you create an account, you agree to:</p>
                <ul className="list-none space-y-2 mb-6 text-sm">
                  <li>Provide accurate, current, and complete information</li>
                  <li>Maintain and promptly update your account information</li>
                  <li>Keep your password secure and confidential</li>
                  <li>Be responsible for all activities that occur under your account</li>
                  <li>Notify us immediately of any unauthorized use of your account</li>
                </ul>
                <p>We reserve the right to suspend or terminate your account if any information provided is inaccurate, outdated, or incomplete, or if we believe you have violated these Terms.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">3. Products and Purchases</h2>
                <p className="text-sm font-medium mb-2">3.1 Product Information</p>
                <p>We strive to provide accurate product descriptions, pricing, and availability information. However, we do not warrant that product descriptions, pricing, or other content on our website is accurate, complete, reliable, current, or error-free. In the event of a pricing error, we reserve the right to cancel any orders placed for products listed at an incorrect price.</p>

                <p className="text-sm font-medium mb-2">3.2 Order Acceptance</p>
                <p>Your receipt of an order confirmation does not constitute our acceptance of your order. We reserve the right to accept or decline your order for any reason, including product availability, errors in product or pricing information, or problems identified by our credit and fraud avoidance department.</p>

                <p className="text-sm font-medium mb-2">3.3 Payment</p>
                <p>By providing a payment method, you represent and warrant that you are authorized to use the designated payment method and that you authorize us to charge your payment method for the total amount of your order (including any applicable taxes and shipping charges).</p>

                <p className="text-sm font-medium mb-2">3.4 Shipping and Delivery</p>
                <p>Delivery dates are estimates only and are not guaranteed. We are not responsible for delays in delivery due to circumstances beyond our control, including but not limited to weather conditions, natural disasters, or transportation issues.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">4. Product Returns and Refunds</h2>
                <p className="text-sm">Please refer to our <Link href="/warranty" className="underline hover:opacity-70 transition-opacity">Warranty Policy</Link> for information on returns, refunds, and exchanges.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">5. Intellectual Property Rights</h2>
                <p>All content on our website, including but not limited to text, graphics, logos, images, product descriptions, and software, is the property of FurnitureBazaar or its content suppliers and is protected by Indian and international copyright, trademark, and other intellectual property laws.</p>
                <p>You may not reproduce, distribute, display, sell, lease, transmit, create derivative works from, translate, modify, reverse-engineer, disassemble, decompile, or otherwise exploit our website or any portion of it without our explicit written permission.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">6. User Content</h2>
                <p>By submitting reviews, comments, or other content to our website, you grant us a non-exclusive, royalty-free, perpetual, irrevocable, and fully sublicensable right to use, reproduce, modify, adapt, publish, translate, create derivative works from, distribute, and display such content throughout the world in any media.</p>
                <p>You represent and warrant that you own or control all rights to the content you submit, that the content is accurate, and that its use does not violate these Terms or cause injury to any person or entity.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">7. Prohibited Activities</h2>
                <p>You agree not to:</p>
                <ul className="list-none space-y-2 mb-6 text-sm">
                  <li>Use our website for any illegal purpose or in violation of any local, state, national, or international law</li>
                  <li>Violate or encourage others to violate the rights of third parties, including intellectual property rights</li>
                  <li>Post, upload, or distribute any content that is unlawful, defamatory, libelous, inaccurate, or that a reasonable person could deem to be objectionable</li>
                  <li>Interfere with security features of our website</li>
                  <li>Use any robot, spider, scraper, or other automated means to access our website</li>
                  <li>Attempt to gain unauthorized access to any portion of our website or any systems or networks connected to our website</li>
                  <li>Engage in any conduct that restricts or inhibits any person from using or enjoying our website</li>
                </ul>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">8. Disclaimer of Warranties</h2>
                <p>OUR WEBSITE AND ALL PRODUCTS AND SERVICES OFFERED THROUGH OUR WEBSITE ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT ANY WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.</p>
                <p>WE DO NOT WARRANT THAT OUR WEBSITE WILL BE UNINTERRUPTED OR ERROR-FREE, THAT DEFECTS WILL BE CORRECTED, OR THAT OUR WEBSITE OR THE SERVERS THAT MAKE IT AVAILABLE ARE FREE OF VIRUSES OR OTHER HARMFUL COMPONENTS.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">9. Limitation of Liability</h2>
                <p>IN NO EVENT SHALL FURNITUREBAZAAR, ITS OFFICERS, DIRECTORS, EMPLOYEES, OR AGENTS, BE LIABLE TO YOU FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, PUNITIVE, OR CONSEQUENTIAL DAMAGES WHATSOEVER RESULTING FROM ANY (I) ERRORS, MISTAKES, OR INACCURACIES OF CONTENT, (II) PERSONAL INJURY OR PROPERTY DAMAGE, OF ANY NATURE WHATSOEVER, RESULTING FROM YOUR ACCESS TO AND USE OF OUR WEBSITE, (III) ANY UNAUTHORIZED ACCESS TO OR USE OF OUR SECURE SERVERS AND/OR ANY AND ALL PERSONAL INFORMATION AND/OR FINANCIAL INFORMATION STORED THEREIN, (IV) ANY INTERRUPTION OR CESSATION OF TRANSMISSION TO OR FROM OUR WEBSITE, (V) ANY BUGS, VIRUSES, TROJAN HORSES, OR THE LIKE, WHICH MAY BE TRANSMITTED TO OR THROUGH OUR WEBSITE BY ANY THIRD PARTY, AND/OR (VI) ANY ERRORS OR OMISSIONS IN ANY CONTENT OR FOR ANY LOSS OR DAMAGE OF ANY KIND INCURRED AS A RESULT OF YOUR USE OF ANY CONTENT POSTED, EMAILED, TRANSMITTED, OR OTHERWISE MADE AVAILABLE VIA OUR WEBSITE, WHETHER BASED ON WARRANTY, CONTRACT, TORT, OR ANY OTHER LEGAL THEORY, AND WHETHER OR NOT THE COMPANY IS ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">10. Indemnification</h2>
                <p>You agree to defend, indemnify, and hold harmless FurnitureBazaar, its officers, directors, employees, and agents, from and against any and all claims, damages, obligations, losses, liabilities, costs or debt, and expenses (including but not limited to attorney's fees) arising from: (i) your use of and access to our website; (ii) your violation of any term of these Terms; (iii) your violation of any third party right, including without limitation any copyright, property, or privacy right; or (iv) any claim that your content caused damage to a third party.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">11. Governing Law</h2>
                <p>These Terms shall be governed by and construed in accordance with the laws of India, without regard to its conflict of law provisions. You agree to submit to the personal and exclusive jurisdiction of the courts located in Surat, Gujarat, India for the resolution of any disputes arising out of or relating to these Terms or your use of our website.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">12. Severability</h2>
                <p>If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions shall remain in full force and effect.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">13. Entire Agreement</h2>
                <p>These Terms constitute the entire agreement between you and FurnitureBazaar regarding your use of our website and supersede any prior agreements between you and FurnitureBazaar relating to your use of our website.</p>

                <h2 className="text-xl font-light text-black mt-12 mb-6 uppercase tracking-wide">14. Contact Information</h2>
                <p>If you have any questions about these Terms, please contact us at:</p>
                <div className="border border-black/10 p-6 mt-4 mb-12">
                  <p className="mb-2"><strong>FurnitureBazaar</strong></p>
                  <p className="mb-2">123 Furniture Street</p>
                  <p className="mb-2">Surat, Gujarat 395007</p>
                  <p className="mb-2">India</p>
                  <p className="mb-2">Email: legal@furniturebazaar.store</p>
                  <p>Phone: +91 80 1234 5678</p>
                </div>
              </motion.div>
            </div>

            {/* Related Links - Zara Style */}
            <div className="mt-16 pt-12 border-t border-black/10">
              <h3 className="text-xs tracking-[0.3em] mb-8">RELATED INFORMATION</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Link
                  href="/privacy"
                  className="text-sm hover:opacity-70 transition-opacity"
                >
                  PRIVACY POLICY
                </Link>
                <Link
                  href="/shipping"
                  className="text-sm hover:opacity-70 transition-opacity"
                >
                  SHIPPING INFORMATION
                </Link>
                <Link
                  href="/returns"
                  className="text-sm hover:opacity-70 transition-opacity"
                >
                  RETURNS & EXCHANGES
                </Link>
              </div>
              <div className="mt-12">
                <Link
                  href="/"
                  className="text-xs tracking-[0.2em] hover:opacity-70 transition-opacity border-b border-black pb-1"
                >
                  BACK TO HOME
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}