// cart.js - Дополнительная логика корзины

class CartManager {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.init();
    }

    init() {
        this.updateCartCount();
        this.setupCartListeners();
    }

    setupCartListeners() {
        // Обновление при изменении localStorage
        window.addEventListener('storage', (e) => {
            if (e.key === 'cart') {
                this.cart = JSON.parse(e.newValue) || [];
                this.updateCartCount();
            }
        });

        // Событие при добавлении в корзину
        document.addEventListener('cartUpdated', () => {
            this.cart = JSON.parse(localStorage.getItem('cart')) || [];
            this.updateCartCount();
        });
    }

    updateCartCount() {
        const count = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        
        // Обновляем все элементы с счетчиком корзины
        document.querySelectorAll('.cart-count').forEach(element => {
            element.textContent = count;
            element.style.display = count > 0 ? 'flex' : 'none';
        });
    }

    getCartTotal() {
        return this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    getCartItems() {
        return this.cart;
    }

    clearCart() {
        this.cart = [];
        localStorage.setItem('cart', JSON.stringify(this.cart));
        this.updateCartCount();
        
        // Отправляем событие
        const event = new Event('cartUpdated');
        document.dispatchEvent(event);
    }

    // Экспорт корзины в JSON
    exportCart() {
        return JSON.stringify({
            items: this.cart,
            total: this.getCartTotal(),
            timestamp: new Date().toISOString()
        }, null, 2);
    }

    // Импорт корзины из JSON
    importCart(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            if (data.items && Array.isArray(data.items)) {
                this.cart = data.items;
                localStorage.setItem('cart', JSON.stringify(this.cart));
                this.updateCartCount();
                
                const event = new Event('cartUpdated');
                document.dispatchEvent(event);
                
                return true;
            }
        } catch (error) {
            console.error('Error importing cart:', error);
        }
        return false;
    }
}

// Инициализация менеджера корзины
document.addEventListener('DOMContentLoaded', () => {
    window.cartManager = new CartManager();
});