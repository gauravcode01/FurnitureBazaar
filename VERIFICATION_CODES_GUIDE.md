# Search Engine Verification Codes Setup Guide

This guide will help you obtain and implement verification codes for Google Search Console, Yandex Webmaster Tools, and Yahoo Site Explorer for your domain **furniturebazaar.store**.

## 🔍 Google Search Console Verification

### Step 1: Access Google Search Console
1. Go to [Google Search Console](https://search.google.com/search-console)
2. Sign in with your Google account
3. Click "Add Property"
4. Select "URL prefix" and enter: `https://furniturebazaar.store`

### Step 2: Choose HTML Tag Verification Method
1. Select "HTML tag" from the verification methods
2. Copy the meta tag content (it will look like this):
   ```html
   <meta name="google-site-verification" content="ABC123DEF456..." />
   ```
3. Copy only the content value: `ABC123DEF456...`

### Step 3: Update Your Code
Replace `google-site-verification-code-here` in `src/app/layout.js` with your actual code:
```javascript
verification: {
  google: 'ABC123DEF456...', // Your actual Google verification code
  yandex: 'yandex-verification-code-here',
  yahoo: 'yahoo-verification-code-here',
},
```

### Step 4: Deploy and Verify
1. Deploy your website with the updated code
2. Return to Google Search Console
3. Click "Verify" button
4. Once verified, you can submit your sitemap: `https://furniturebazaar.store/sitemap.xml`

## 🔍 Yandex Webmaster Tools Verification

### Step 1: Access Yandex Webmaster
1. Go to [Yandex Webmaster](https://webmaster.yandex.com/)
2. Sign in with your Yandex account (create one if needed)
3. Click "Add site"
4. Enter: `https://furniturebazaar.store`

### Step 2: Choose Meta Tag Verification
1. Select "Meta tag" verification method
2. Copy the meta tag content:
   ```html
   <meta name="yandex-verification" content="XYZ789ABC123..." />
   ```
3. Copy only the content value: `XYZ789ABC123...`

### Step 3: Update Your Code
Replace `yandex-verification-code-here` in `src/app/layout.js`:
```javascript
verification: {
  google: 'ABC123DEF456...',
  yandex: 'XYZ789ABC123...', // Your actual Yandex verification code
  yahoo: 'yahoo-verification-code-here',
},
```

### Step 4: Deploy and Verify
1. Deploy your website
2. Return to Yandex Webmaster
3. Click "Check" to verify
4. Submit your sitemap: `https://furniturebazaar.store/sitemap.xml`

## 🔍 Yahoo Site Explorer Verification (Bing Webmaster Tools)

**Note**: Yahoo search results are now powered by Bing, so you'll use Bing Webmaster Tools.

### Step 1: Access Bing Webmaster Tools
1. Go to [Bing Webmaster Tools](https://www.bing.com/webmasters)
2. Sign in with your Microsoft account
3. Click "Add a site"
4. Enter: `https://furniturebazaar.store`

### Step 2: Choose Meta Tag Verification
1. Select "Meta tag" option
2. Copy the meta tag content:
   ```html
   <meta name="msvalidate.01" content="DEF456GHI789..." />
   ```
3. Copy only the content value: `DEF456GHI789...`

### Step 3: Update Your Code
Replace `yahoo-verification-code-here` in `src/app/layout.js`:
```javascript
verification: {
  google: 'ABC123DEF456...',
  yandex: 'XYZ789ABC123...',
  yahoo: 'DEF456GHI789...', // Your actual Bing/Yahoo verification code
},
```

### Step 4: Deploy and Verify
1. Deploy your website
2. Return to Bing Webmaster Tools
3. Click "Verify" button
4. Submit your sitemap: `https://furniturebazaar.store/sitemap.xml`

## 📋 Complete Implementation Checklist

### Before Getting Verification Codes:
- [ ] Ensure your domain `furniturebazaar.store` is properly configured
- [ ] Verify your website is accessible at `https://furniturebazaar.store`
- [ ] Confirm SSL certificate is properly installed

### After Getting Verification Codes:
- [ ] Update `src/app/layout.js` with all three verification codes
- [ ] Deploy the updated website
- [ ] Verify ownership in all three webmaster tools
- [ ] Submit sitemap (`https://furniturebazaar.store/sitemap.xml`) to all platforms
- [ ] Set up Google Analytics (recommended)

## 🔧 Code Template

Here's the complete verification section for your `src/app/layout.js`:

```javascript
verification: {
  google: 'your-google-verification-code',      // Replace with actual code
  yandex: 'your-yandex-verification-code',      // Replace with actual code
  yahoo: 'your-bing-yahoo-verification-code',   // Replace with actual code
},
```

## 📊 Post-Verification Actions

### 1. Submit Sitemaps
Submit your sitemap to all platforms:
- **URL**: `https://furniturebazaar.store/sitemap.xml`
- **Contains**: All your pages, products, and categories

### 2. Monitor Performance
- **Google Search Console**: Track search performance, indexing status
- **Yandex Webmaster**: Monitor Russian/CIS market performance
- **Bing Webmaster**: Track Bing/Yahoo search performance

### 3. Set Up Additional Tools
- **Google Analytics**: For detailed traffic analysis
- **Google Tag Manager**: For advanced tracking
- **Facebook Pixel**: For social media advertising

## ⚠️ Important Notes

1. **Verification codes are unique** to your domain and account
2. **Keep codes secure** - don't share them publicly
3. **Codes may change** if you re-verify or change accounts
4. **Test verification** after deployment before submitting sitemaps
5. **Monitor regularly** for any verification issues

## 🚀 Next Steps After Verification

1. **Submit Sitemap**: Add your sitemap URL to all webmaster tools
2. **Monitor Indexing**: Check how many pages are being indexed
3. **Track Performance**: Monitor search rankings and traffic
4. **Fix Issues**: Address any crawl errors or indexing problems
5. **Optimize Content**: Use search console data to improve SEO

## 📞 Support Resources

- **Google Search Console Help**: [support.google.com/webmasters](https://support.google.com/webmasters)
- **Yandex Webmaster Help**: [yandex.com/support/webmaster](https://yandex.com/support/webmaster)
- **Bing Webmaster Help**: [help.bingads.microsoft.com](https://help.bingads.microsoft.com)

Remember to replace the placeholder verification codes in your `layout.js` file with the actual codes you receive from each platform!
