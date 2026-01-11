class CartManager {
  constructor() {
    this.init();
  }

  init() {
    this.bindEvents();
  }

  bindEvents() {
    // Add to cart buttons
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-add-to-cart]')) {
        e.preventDefault();
        this.addToCart(e.target);
      }
    });

    // Quantity update buttons
    document.addEventListener('click', (e) => {
      if (e.target.matches('.qty-btn')) {
        e.preventDefault();
        this.handleQuantityUpdate(e.target);
      }
    });

    // Remove item buttons
    document.addEventListener('click', (e) => {
      if (e.target.matches('.remove-btn') || e.target.closest('.remove-btn')) {
        e.preventDefault();
        this.removeItem(e.target);
      }
    });
  }

  async addToCart(button) {
    const form = button.closest('form');
    const formData = new FormData(form);
    
    try {
      const response = await fetch('/cart/add.js', {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        const item = await response.json();
        this.showNotification('Product added to cart!');
        this.updateCartCount();
      } else {
        throw new Error('Failed to add to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      this.showNotification('Error adding to cart', 'error');
    }
  }

  async updateQuantity(line, quantity) {
    try {
      const response = await fetch('/cart/change.js', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          line: line,
          quantity: quantity
        })
      });

      if (response.ok) {
        location.reload();
      } else {
        throw new Error('Failed to update quantity');
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      this.showNotification('Error updating cart', 'error');
    }
  }

  handleQuantityUpdate(button) {
    const controls = button.closest('.quantity-controls');
    const input = controls.querySelector('.qty-input');
    const currentQty = parseInt(input.value);
    const line = input.name.match(/\d+/)[0];
    
    let newQty;
    if (button.textContent === '+') {
      newQty = currentQty + 1;
    } else if (button.textContent === '-') {
      newQty = Math.max(0, currentQty - 1);
    }
    
    this.updateQuantity(line, newQty);
  }

  removeItem(button) {
    const itemCard = button.closest('.item-card');
    const input = itemCard.querySelector('.qty-input');
    const line = input.name.match(/\d+/)[0];
    
    this.updateQuantity(line, 0);
  }

  async updateCartCount() {
    try {
      const response = await fetch('/cart.js');
      const cart = await response.json();
      
      const cartCountElements = document.querySelectorAll('[data-cart-count]');
      cartCountElements.forEach(element => {
        element.textContent = cart.item_count;
      });
    } catch (error) {
      console.error('Error updating cart count:', error);
    }
  }

  showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `cart-notification ${type}`;
    notification.textContent = message;
    
    // Style the notification
    Object.assign(notification.style, {
      position: 'fixed',
      top: '20px',
      right: '20px',
      padding: '12px 20px',
      backgroundColor: type === 'error' ? '#dc3545' : '#28a745',
      color: 'white',
      borderRadius: '4px',
      zIndex: '9999',
      fontSize: '14px',
      fontWeight: '500'
    });
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }
}

// Initialize cart manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new CartManager();
});

// Global functions for inline onclick handlers
window.updateQuantity = function(line, quantity) {
  fetch('/cart/change.js', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      line: line,
      quantity: quantity
    })
  })
  .then(response => response.json())
  .then(data => {
    location.reload();
  })
  .catch(error => {
    console.error('Error:', error);
  });
};