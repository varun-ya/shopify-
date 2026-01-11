// Global Wishlist Functionality
class Wishlist {
  constructor() {
    this.storageKey = 'shopify_wishlist';
    this.wishlistItems = this.getWishlist();
    this.init();
  }

  init() {
    this.updateAllButtons();
    this.bindEvents();
  }

  getWishlist() {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : [];
  }

  saveWishlist() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.wishlistItems));
  }

  addToWishlist(productId, productTitle, productImage, productPrice, productUrl) {
    if (!this.isInWishlist(productId)) {
      this.wishlistItems.push({
        id: productId,
        title: productTitle,
        image: productImage,
        price: productPrice,
        url: productUrl,
        addedAt: new Date().toISOString()
      });
      this.saveWishlist();
      this.updateAllButtons();
      this.showNotification(`${productTitle} added to wishlist`);
    }
  }

  removeFromWishlist(productId) {
    const index = this.wishlistItems.findIndex(item => item.id === productId);
    if (index > -1) {
      const removedItem = this.wishlistItems.splice(index, 1)[0];
      this.saveWishlist();
      this.updateAllButtons();
      this.showNotification(`${removedItem.title} removed from wishlist`);
    }
  }

  isInWishlist(productId) {
    return this.wishlistItems.some(item => item.id === productId);
  }

  toggleWishlist(productId, productTitle, productImage, productPrice, productUrl) {
    if (this.isInWishlist(productId)) {
      this.removeFromWishlist(productId);
    } else {
      this.addToWishlist(productId, productTitle, productImage, productPrice, productUrl);
    }
  }

  updateAllButtons() {
    document.querySelectorAll('.wishlist-button').forEach(button => {
      const productId = button.dataset.productId;
      const icon = button.querySelector('.wishlist-icon');
      
      if (this.isInWishlist(productId)) {
        button.classList.add('active');
        icon.setAttribute('fill', 'currentColor');
      } else {
        button.classList.remove('active');
        icon.setAttribute('fill', 'none');
      }
    });
  }

  bindEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('.wishlist-button')) {
        e.preventDefault();
        const button = e.target.closest('.wishlist-button');
        const productId = button.dataset.productId;
        const productTitle = button.dataset.productTitle;
        const productImage = button.dataset.productImage;
        const productPrice = button.dataset.productPrice;
        const productUrl = button.dataset.productUrl;
        
        this.toggleWishlist(productId, productTitle, productImage, productPrice, productUrl);
      }
    });
  }

  showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'wishlist-notification';
    notification.textContent = message;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Remove notification
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
  }

  getWishlistCount() {
    return this.wishlistItems.length;
  }

  getWishlistItems() {
    return this.wishlistItems;
  }
}

// Initialize wishlist when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.wishlist = new Wishlist();
});