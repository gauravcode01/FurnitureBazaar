'use client';

import Image from 'next/image';
import Link from 'next/link';

export default function AboutPage() {

  const values = [
    {
      title: 'Quality Craftsmanship',
      description: 'We partner with skilled artisans who take pride in their work, ensuring every piece meets our high standards.',
    },
    {
      title: 'Customer Satisfaction',
      description: 'Your happiness is our priority. We go above and beyond to ensure a seamless shopping experience.',
    },
    {
      title: 'Sustainable Practices',
      description: 'We\'re committed to eco-friendly materials and manufacturing processes to protect our planet.',
    },
    {
      title: 'Innovation',
      description: 'We constantly explore new designs and technologies to bring you the most current furniture trends.',
    },
    {
      title: 'Integrity',
      description: 'Honesty and transparency guide every aspect of our business.',
    },
  ];

  const historyTimeline = [
    { year: '2010', title: 'The Beginning', description: 'Started in Bangalore workshop' },
    { year: '2013', title: 'Expansion', description: 'Mumbai showroom + website launch' },
    { year: '2015', title: 'Innovation', description: 'Modular furniture launched' },
    { year: '2018', title: 'Sustainability', description: 'Eco-friendly production' },
    { year: '2020', title: 'Digital', description: '3D visualization introduced' },
    { year: '2025', title: 'Growth', description: '25+ cities expansion' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white pt-20 font-sans">

      <div className="max-w-6xl mx-auto px-4 py-12">

        {/* HEADER */}
        <div className="mb-20 text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-cyan-400 tracking-widest drop-shadow-[0_0_10px_#00ffff]">
            ABOUT FURNITUREBAZAAR
          </h1>
          <p className="text-gray-400 mt-4 max-w-xl mx-auto">
            Transforming houses into homes with premium craftsmanship.
          </p>
        </div>

        {/* STORY */}
        <div className="grid md:grid-cols-2 gap-10 mb-20 items-center">

          <div className="relative aspect-[4/5] rounded-xl overflow-hidden border border-white/10 hover:shadow-[0_0_25px_rgba(0,255,255,0.4)] transition">
            <Image
              src="https://cdn.cosmos.so/2e2aabaa-bdd7-4731-bae6-9df58941079d?format=jpeg"
              alt="Workshop"
              fill
              className="object-cover"
            />
          </div>

          <div className="bg-white/5 p-6 rounded-xl backdrop-blur-lg border border-white/10 hover:shadow-[0_0_25px_rgba(0,255,255,0.3)] transition">
            <h2 className="text-xl font-bold text-cyan-400 mb-6">OUR STORY</h2>

            <p className="text-gray-300 text-sm mb-4">
              FurnitureBazaar started as a small workshop and grew into a trusted brand across India.
            </p>

            <p className="text-gray-400 text-sm mb-4">
              Built on traditional craftsmanship + modern design.
            </p>

            <p className="text-gray-400 text-sm">
              Today we deliver premium furniture with durability & style.
            </p>
          </div>
        </div>

        {/* VALUES */}
        <div className="mb-20">
          <h2 className="text-2xl text-center text-cyan-400 font-bold mb-10">
            OUR VALUES
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            {values.map((v, i) => (
              <div key={i}
                className="bg-white/5 p-6 rounded-xl border border-white/10 hover:shadow-[0_0_20px_rgba(0,255,255,0.3)] transition">

                <h3 className="text-cyan-400 font-semibold mb-2">{v.title}</h3>
                <p className="text-gray-400 text-sm">{v.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* MISSION & VISION */}
        <div className="grid md:grid-cols-2 gap-10 mb-20">

          <div className="bg-white/5 p-6 rounded-xl border border-white/10 hover:shadow-[0_0_20px_rgba(0,255,255,0.3)]">
            <h2 className="text-cyan-400 font-bold mb-4">MISSION</h2>
            <p className="text-gray-400 text-sm">
              Deliver premium furniture with quality, sustainability & innovation.
            </p>
          </div>

          <div className="bg-white/5 p-6 rounded-xl border border-white/10 hover:shadow-[0_0_20px_rgba(0,255,255,0.3)]">
            <h2 className="text-cyan-400 font-bold mb-4">VISION</h2>
            <p className="text-gray-400 text-sm">
              Become India's most trusted furniture brand.
            </p>
          </div>

        </div>

        {/* TIMELINE */}
        <div className="mb-20">
          <h2 className="text-2xl text-center text-cyan-400 font-bold mb-10">
            OUR JOURNEY
          </h2>

          <div className="space-y-6">
            {historyTimeline.map((item, i) => (
              <div key={i}
                className="flex gap-6 items-start border-l-2 border-cyan-400 pl-4 hover:scale-[1.02] transition">

                <div className="text-cyan-400 font-bold w-16">{item.year}</div>

                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-gray-400 text-sm">{item.description}</p>
                </div>

              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-xl font-bold text-cyan-400 mb-6">
            DISCOVER COLLECTIONS
          </h2>

          <Link
            href="/products"
            className="px-8 py-3 bg-cyan-500 text-black font-bold rounded hover:bg-cyan-400 shadow-[0_0_15px_#00ffff] transition"
          >
            Shop Now
          </Link>
        </div>

      </div>
    </div>
  );
}