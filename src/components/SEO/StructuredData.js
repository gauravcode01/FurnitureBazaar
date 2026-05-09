'use client';

/**
 * StructuredData component for adding JSON-LD structured data to pages
 * @param {Object} data - The structured data object
 * @returns {JSX.Element} Script tag with JSON-LD data
 */
export default function StructuredData({ data }) {
  if (!data) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data, null, 2)
      }}
    />
  );
}
