import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  category: {
    type: String,
    required: true,
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
  },
  images: {
    type: [String],
    required: true,
    validate: {
      validator: function(v) {
        return v.length > 0;
      },
      message: 'At least one image is required'
    }
  },
  discount: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  isPublished: {
    type: Boolean,
    default: true
  },
  purchaseCount: {
    type: Number,
    default: 0,
    min: 0
  },
  slug: {
    type: String,
    unique: true,
    sparse: true
  },
  seoTitle: {
    type: String,
    maxlength: 60
  },
  seoDescription: {
    type: String,
    maxlength: 160
  },
  seoKeywords: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  }
});

// Generate SEO fields and update timestamp before saving
productSchema.pre('save', function(next) {
  this.updatedAt = new Date();

  // Generate slug if not provided
  if (!this.slug && this.name) {
    const baseSlug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
    this.slug = `${baseSlug}-${this._id}`;
  }

  // Generate SEO title if not provided
  if (!this.seoTitle && this.name && this.category) {
    const title = `${this.name} | ${this.category} | FURNITUREBAZAAR`;
    this.seoTitle = title.length > 60 ? title.substring(0, 57) + '...' : title;
  }

  // Generate SEO description if not provided
  if (!this.seoDescription && this.name && this.description && this.price) {
    const baseDescription = `Shop ${this.name} at FURNITUREBAZAAR.`;
    const priceInfo = this.discount > 0
      ? `Special offer: ${this.discount}% off! Now ₹${((this.price * (100 - this.discount)) / 100).toLocaleString('en-IN')}`
      : `Price: ₹${this.price.toLocaleString('en-IN')}`;

    const description = `${baseDescription} ${priceInfo}. ${this.description.substring(0, 100)}... Free delivery across India.`;
    this.seoDescription = description.length > 160 ? description.substring(0, 157) + '...' : description;
  }

  // Generate SEO keywords if not provided
  if (!this.seoKeywords && this.name && this.category) {
    const baseKeywords = [
      this.name.toLowerCase(),
      this.category.toLowerCase(),
      'furniture',
      'home decor',
      'india',
      'online furniture store',
      'premium furniture'
    ];

    if (this.discount > 0) {
      baseKeywords.push('furniture sale', 'discount furniture', 'furniture offers');
    }

    this.seoKeywords = baseKeywords.join(', ');
  }

  next();
});

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

export default Product;