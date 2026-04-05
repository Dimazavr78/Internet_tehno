// api.js - Модуль для работы с API

const API_BASE_URL = 'https://jsonplaceholder.typicode.com'; // Тестовое API
const MOCK_API_URL = 'https://api.mockapi.io/api/v1'; // Или используйте MockAPI

class StoreAPI {
    constructor() {
        this.products = [];
        this.user = null;
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
    }

    // Получение товаров
    async fetchProducts() {
        try {
            // Для реального API
            // const response = await fetch(`${API_BASE_URL}/products`);
            // this.products = await response.json();
            
            // Моковые данные
            this.products = [
                { id: 1, name: 'Смартфон Premium X', price: 34999, category: 'smartphones', image: 'images/smartphone.jpg', description: '6.7" OLED, 512 ГБ, камера 48 МП' },
                { id: 2, name: 'Ноутбук Gaming Pro', price: 89999, category: 'laptops', image: 'images/laptop.jpg', description: 'RTX 4070, 32 ГБ ОЗУ, 1 ТБ SSD' },
                { id: 3, name: 'Наушники Wireless', price: 12999, category: 'audio', image: 'images/headphones.jpg', description: 'Шумоподавление, 30 часов работы' },
                { id: 4, name: 'Телевизор 4K UHD', price: 64999, category: 'tv', image: 'images/tv.jpg', description: '55", Smart TV, HDR10+' },
                { id: 5, name: 'Зеркальная камера', price: 45999, category: 'photo', image: 'images/camera.jpg', description: '24.2 МП, 4K видео' },
                { id: 6, name: 'Умные часы Smart', price: 8999, category: 'wearables', image: 'images/smartwatch.jpg', description: 'ЭКГ, GPS, водонепроницаемые' }
            ];
            
            return this.products;
        } catch (error) {
            console.error('Error fetching products:', error);
            return [];
        }
    }

    // Регистрация пользователя
    async registerUser(userData) {
        try {
            // В реальном проекте:
            // const response = await fetch(`${API_BASE_URL}/users/register`, {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(userData)
            // });
            
            // Локальное сохранение
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const existingUser = users.find(u => u.email === userData.email);
            
            if (existingUser) {
                throw new Error('Пользователь с таким email уже существует');
            }
            
            const newUser = {
                id: Date.now(),
                ...userData,
                registrationDate: new Date().toISOString(),
                orders: []
            };
            
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('currentUser', JSON.stringify(newUser));
            
            return newUser;
        } catch (error) {
            throw error;
        }
    }

    // Авторизация
    async loginUser(credentials) {
        try {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const user = users.find(u => 
                u.email === credentials.email && 
                u.password === credentials.password
            );
            
            if (!user) {
                throw new Error('Неверный email или пароль');
            }
            
            localStorage.setItem('currentUser', JSON.stringify(user));
            return user;
        } catch (error) {
            throw error;
        }
    }

    // Выход
    logout() {
        localStorage.removeItem('currentUser');
        this.user = null;
    }

    // Получение текущего пользователя
    getCurrentUser() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    }

    // Добавление в корзину
    addToCart(product) {
        const cartItem = {
            ...product,
            quantity: 1,
            addedAt: new Date().toISOString()
        };
        
        const existingItem = this.cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push(cartItem);
        }
        
        this.saveCart();
        return this.cart;
    }

    // Удаление из корзины
    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        return this.cart;
    }

    // Обновление количества
    updateQuantity(productId, quantity) {
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            item.quantity = quantity;
            this.saveCart();
        }
        return this.cart;
    }

    // Сохранение корзины
    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    // Оформление заказа
    async createOrder(orderData) {
        try {
            const user = this.getCurrentUser();
            if (!user) throw new Error('Требуется авторизация');
            
            const order = {
                id: Date.now(),
                userId: user.id,
                items: this.cart,
                total: this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                status: 'pending',
                createdAt: new Date().toISOString(),
                shippingAddress: orderData.address,
                paymentMethod: orderData.paymentMethod
            };
            
            // Сохранение заказа
            const orders = JSON.parse(localStorage.getItem('orders')) || [];
            orders.push(order);
            localStorage.setItem('orders', JSON.stringify(orders));
            
            // Обновление пользователя
            const users = JSON.parse(localStorage.getItem('users'));
            const userIndex = users.findIndex(u => u.id === user.id);
            if (userIndex !== -1) {
                users[userIndex].orders.push(order.id);
                localStorage.setItem('users', JSON.stringify(users));
            }
            
            // Очистка корзины
            this.cart = [];
            this.saveCart();
            
            return order;
        } catch (error) {
            throw error;
        }
    }

    // Получение заказов пользователя
    getUserOrders() {
        const user = this.getCurrentUser();
        if (!user) return [];
        
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        return orders.filter(order => order.userId === user.id);
    }
}

// Экспорт экземпляра API
const storeAPI = new StoreAPI();
window.storeAPI = storeAPI; // Для глобального доступа