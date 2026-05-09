// SEO utility functions for FURNITUREBAZAAR

/**
 * Generate SEO-friendly URL slug from product name
 * @param {string} name - Product name
 * @param {string} id - Product ID
 * @returns {string} SEO-friendly slug
 */
export function generateProductSlug(name, id) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .trim('-'); // Remove leading/trailing hyphens

  return `${slug}-${id}`;
}

/**
 * Generate meta description for product pages
 * @param {Object} product - Product object
 * @returns {string} Meta description
 */
export function generateProductMetaDescription(product) {
  const baseDescription = `Shop ${product.name} at FURNITUREBAZAAR.`;
  const priceInfo = product.discount > 0
    ? `Special offer: ${product.discount}% off! Now ₹${((product.price * (100 - product.discount)) / 100).toLocaleString('en-IN')}`
    : `Price: ₹${product.price.toLocaleString('en-IN')}`;

  const description = `${baseDescription} ${priceInfo}. ${product.description.substring(0, 100)}... Free delivery across India.`;

  return description.length > 160 ? description.substring(0, 157) + '...' : description;
}

/**
 * Generate meta title for product pages
 * @param {Object} product - Product object
 * @returns {string} Meta title
 */
export function generateProductMetaTitle(product) {
  const title = `${product.name} | ${product.category} | FURNITUREBAZAAR`;
  return title.length > 60 ? title.substring(0, 57) + '...' : title;
}

/**
 * Generate keywords for product pages
 * @param {Object} product - Product object
 * @returns {string} Keywords
 */
export function generateProductKeywords(product) {
  const baseKeywords = [
    product.name.toLowerCase(),
    product.category.toLowerCase(),
    'furniture',
    'home decor',
    'india',
    'online furniture store',
    'premium furniture'
  ];

  // Add price-related keywords
  if (product.discount > 0) {
    baseKeywords.push('furniture sale', 'discount furniture', 'furniture offers');
  }

  return baseKeywords.join(', ');
}

/**
 * Generate category meta description
 * @param {string} category - Category name
 * @returns {string} Meta description
 */
export function generateCategoryMetaDescription(category) {
  const categoryDescriptions = {
    'living-room': 'Discover premium living room furniture at FURNITUREBAZAAR. Shop sofas, coffee tables, TV units & seating. Modern designs, quality craftsmanship. Free delivery across India.',
    'bedroom': 'Transform your bedroom with FURNITUREBAZAAR\'s premium furniture collection. Shop beds, wardrobes, nightstands & mattresses. Quality furniture for better sleep.',
    'dining-room': 'Elegant dining room furniture at FURNITUREBAZAAR. Shop dining tables, chairs, buffets & bar furniture. Create memorable dining experiences with premium quality.',
    'office': 'Professional office furniture at FURNITUREBAZAAR. Shop desks, office chairs, bookcases & filing cabinets. Enhance productivity with ergonomic designs.',
    'outdoor': 'Premium outdoor furniture collection at FURNITUREBAZAAR. Shop garden sets, loungers, outdoor dining & planters. Weather-resistant, stylish designs.',
    'decor': 'Beautiful home decor accessories at FURNITUREBAZAAR. Shop mirrors, rugs, lighting & wall art. Complete your home with premium decorative pieces.'
  };

  return categoryDescriptions[category] || `Shop premium ${category} furniture at FURNITUREBAZAAR. Quality craftsmanship, modern designs, free delivery across India.`;
}

/**
 * Generate category meta title
 * @param {string} category - Category name
 * @returns {string} Meta title
 */
export function generateCategoryMetaTitle(category) {
  const categoryTitles = {
    'living-room': 'Living Room Furniture | Sofas, Coffee Tables, TV Units | FURNITUREBAZAAR',
    'bedroom': 'Bedroom Furniture | Beds, Wardrobes, Nightstands | FURNITUREBAZAAR',
    'dining-room': 'Dining Room Furniture | Tables, Chairs, Buffets | FURNITUREBAZAAR',
    'office': 'Office Furniture | Desks, Chairs, Bookcases | FURNITUREBAZAAR',
    'outdoor': 'Outdoor Furniture | Garden Sets, Loungers | FURNITUREBAZAAR',
    'decor': 'Home Decor | Mirrors, Rugs, Lighting, Wall Art | FURNITUREBAZAAR'
  };

  return categoryTitles[category] || `${category.charAt(0).toUpperCase() + category.slice(1)} Furniture | FURNITUREBAZAAR`;
}

/**
 * Generate structured data for products
 * @param {Object} product - Product object
 * @returns {Object} JSON-LD structured data
 */
export function generateProductStructuredData(product) {
  const discountedPrice = product.discount > 0
    ? (product.price * (100 - product.discount)) / 100
    : product.price;

  return {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.name,
    "description": product.description,
    "image": product.images,
    "brand": {
      "@type": "Brand",
      "name": "FURNITUREBAZAAR"
    },
    "category": product.category,
    "offers": {
      "@type": "Offer",
      "price": discountedPrice,
      "priceCurrency": "INR",
      "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "seller": {
        "@type": "Organization",
        "name": "FURNITUREBAZAAR"
      }
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.5",
      "reviewCount": "150"
    }
  };
}

/**
 * Generate structured data for organization
 * @returns {Object} JSON-LD structured data
 */
export function generateOrganizationStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "FURNITUREBAZAAR",
    "url": "https://furniturebazaar.store",
    "logo": "https://furniturebazaar.store/images/logo.svg",
    "description": "Premium furniture store offering modern home decor, sofas, beds, dining tables, and office furniture across India.",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "IN"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+91-XXXXXXXXXX",
      "contactType": "customer service"
    },
    "sameAs": [
      "https://www.facebook.com/furniturebazaar",
      "https://www.instagram.com/furniturebazaar",
      "https://twitter.com/furniturebazaar"
    ]
  };
}

/**
 * Generate breadcrumb structured data
 * @param {Array} breadcrumbs - Array of breadcrumb items
 * @returns {Object} JSON-LD structured data
 */
export function generateBreadcrumbStructuredData(breadcrumbs) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url
    }))
  };
}

/**
 * Generate website structured data
 * @returns {Object} JSON-LD structured data
 */
export function generateWebsiteStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "FURNITUREBAZAAR",
    "url": "https://furniturebazaar.store",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://furniturebazaar.store/products?search={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };
}
