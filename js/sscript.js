// sscript.js - Основная логика приложения

class TechShopApp {
    constructor() {
        this.init();
        this.setupEventListeners();
        this.loadPageContent();
    }

    init() {
        this.currentUser = storeAPI.getCurrentUser();
        this.updateAuthUI();
        this.loadCartCount();
    }

    setupEventListeners() {
        // Обработка навигации
        document.addEventListener('click', (e) => {
            const link = e.target.closest('[data-page]');
            if (link) {
                e.preventDefault();
                const page = link.dataset.page;
                this.loadPage(page);
                this.updateActiveLink(link);
            }
        });

        // Обработка добавления в корзину
        document.addEventListener('click', (e) => {
            const addBtn = e.target.closest('.add-to-cart');
            if (addBtn) {
                const productId = addBtn.dataset.productId;
                this.addToCart(productId);
            }
        });

        // Обработка выхода
        document.addEventListener('click', (e) => {
            if (e.target.matches('#logout-btn')) {
                this.logout();
            }
        });
    }

    async loadPage(pageName) {
        try {
            // Показываем индикатор загрузки
            this.showLoading();
            
            let content = '';
            
            switch(pageName) {
                case 'home':
                    content = await this.loadHomePage();
                    break;
                case 'catalog':
                    content = await this.loadCatalogPage();
                    break;
                case 'cart':
                    content = await this.loadCartPage();
                    break;
                case 'login':
                    content = this.loadLoginPage();
                    break;
                case 'register':
                    content = this.loadRegisterPage();
                    break;
                case 'account':
                    content = await this.loadAccountPage();
                    break;
                default:
                    content = await this.loadHomePage();
            }
            
            // Вставляем контент в основной контейнер
            document.getElementById('main-content').innerHTML = content;
            
            // Обновляем URL
            history.pushState({ page: pageName }, '', `?page=${pageName}`);
            
            // Инициализируем компоненты страницы
            this.initializePageComponents(pageName);
            
        } catch (error) {
            console.error('Error loading page:', error);
            document.getElementById('main-content').innerHTML = `
                <div class="error-message">
                    <h2>Ошибка загрузки страницы</h2>
                    <p>${error.message}</p>
                </div>
            `;
        } finally {
            this.hideLoading();
        }
    }

    async loadHomePage() {
        const products = await storeAPI.fetchProducts();
        return `
            <section class="hero">
                <h2>Новинки техники 2025</h2>
                <p>Лучшие гаджеты по доступным ценам</p>
            </section>
            
            <section class="featured-products">
                <h2>Популярные товары</h2>
                <div class="products-grid">
                    ${products.slice(0, 6).map(product => `
                        <div class="product-card">
                            <img src="${product.image}" alt="${product.name}">
                            <h3>${product.name}</h3>
                            <p>${product.description}</p>
                            <p class="price">${product.price.toLocaleString()} ₽</p>
                            <button class="add-to-cart" data-product-id="${product.id}">
                                В корзину
                            </button>
                        </div>
                    `).join('')}
                </div>
            </section>
            
            <section class="features">
                <div class="feature">
                    <i class="fas fa-shipping-fast"></i>
                    <h4>Бесплатная доставка</h4>
                    <p>При заказе от 5000 ₽</p>
                </div>
                <div class="feature">
                    <i class="fas fa-shield-alt"></i>
                    <h4>Гарантия 2 года</h4>
                    <p>На всю технику</p>
                </div>
                <div class="feature">
                    <i class="fas fa-headset"></i>
                    <h4>Поддержка 24/7</h4>
                    <p>Круглосуточная помощь</p>
                </div>
            </section>
        `;
    }

    async loadCatalogPage() {
        const products = await storeAPI.fetchProducts();
        const categories = [...new Set(products.map(p => p.category))];
        
        return `
            <div class="catalog-page">
                <h1>Каталог товаров</h1>
                
                <div class="filters">
                    <select id="category-filter">
                        <option value="">Все категории</option>
                        ${categories.map(cat => `
                            <option value="${cat}">${cat}</option>
                        `).join('')}
                    </select>
                    
                    <select id="sort-filter">
                        <option value="">Сортировка</option>
                        <option value="price_asc">По цене (дешевле)</option>
                        <option value="price_desc">По цене (дороже)</option>
                        <option value="name">По названию</option>
                    </select>
                    
                    <input type="text" id="search-input" placeholder="Поиск товаров...">
                </div>
                
                <div class="catalog-grid" id="catalog-products">
                    ${products.map(product => `
                        <div class="catalog-item" data-category="${product.category}">
                            <img src="${product.image}" alt="${product.name}">
                            <h3>${product.name}</h3>
                            <p>${product.description}</p>
                            <p class="price">${product.price.toLocaleString()} ₽</p>
                            <button class="add-to-cart" data-product-id="${product.id}">
                                В корзину
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    async loadCartPage() {
        const cart = storeAPI.cart;
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        return `
            <div class="cart-page">
                <h1>Корзина покупок</h1>
                
                ${cart.length === 0 ? `
                    <div class="empty-cart">
                        <i class="fas fa-shopping-cart"></i>
                        <h3>Ваша корзина пуста</h3>
                        <p>Добавьте товары из каталога</p>
                        <a href="#" data-page="catalog" class="btn-primary">Перейти в каталог</a>
                    </div>
                ` : `
                    <div class="cart-items">
                        ${cart.map(item => `
                            <div class="cart-item" data-item-id="${item.id}">
                                <img src="${item.image}" alt="${item.name}">
                                <div class="cart-item-info">
                                    <h4>${item.name}</h4>
                                    <p>${item.description}</p>
                                </div>
                                <div class="cart-item-controls">
                                    <div class="quantity-control">
                                        <button class="quantity-btn minus" data-product-id="${item.id}">-</button>
                                        <input type="number" class="quantity-input" value="${item.quantity}" min="1" data-product-id="${item.id}">
                                        <button class="quantity-btn plus" data-product-id="${item.id}">+</button>
                                    </div>
                                    <p class="item-total">${(item.price * item.quantity).toLocaleString()} ₽</p>
                                    <button class="remove-item" data-product-id="${item.id}">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="cart-summary">
                        <div class="summary-details">
                            <div class="summary-row">
                                <span>Товары (${cart.reduce((sum, item) => sum + item.quantity, 0)})</span>
                                <span>${total.toLocaleString()} ₽</span>
                            </div>
                            <div class="summary-row">
                                <span>Доставка</span>
                                <span>${total > 5000 ? 'Бесплатно' : '500 ₽'}</span>
                            </div>
                            <div class="summary-row total">
                                <span>Итого</span>
                                <span>${(total > 5000 ? total : total + 500).toLocaleString()} ₽</span>
                            </div>
                        </div>
                        
                        ${this.currentUser ? `
                            <button id="checkout-btn" class="btn-primary">Оформить заказ</button>
                        ` : `
                            <div class="auth-required">
                                <p>Для оформления заказа требуется авторизация</p>
                                <div class="auth-buttons">
                                    <a href="#" data-page="login" class="btn-secondary">Войти</a>
                                    <a href="#" data-page="register" class="btn-primary">Зарегистрироваться</a>
                                </div>
                            </div>
                        `}
                    </div>
                `}
            </div>
        `;
    }

    loadLoginPage() {
        return `
            <div class="auth-page">
                <div class="auth-form">
                    <h2>Вход в аккаунт</h2>
                    <form id="login-form">
                        <div class="form-group">
                            <label for="email">Email</label>
                            <input type="email" id="email" name="email" required>
                        </div>
                        <div class="form-group">
                            <label for="password">Пароль</label>
                            <input type="password" id="password" name="password" required>
                        </div>
                        <button type="submit" class="btn-primary">Войти</button>
                    </form>
                    <p class="auth-link">
                        Нет аккаунта? <a href="#" data-page="register">Зарегистрироваться</a>
                    </p>
                </div>
            </div>
        `;
    }

    loadRegisterPage() {
        return `
            <div class="auth-page">
                <div class="auth-form">
                    <h2>Регистрация</h2>
                    <form id="register-form">
                        <div class="form-group">
                            <label for="reg-name">Имя</label>
                            <input type="text" id="reg-name" name="name" required>
                        </div>
                        <div class="form-group">
                            <label for="reg-email">Email</label>
                            <input type="email" id="reg-email" name="email" required>
                        </div>
                        <div class="form-group">
                            <label for="reg-password">Пароль</label>
                            <input type="password" id="reg-password" name="password" minlength="6" required>
                        </div>
                        <div class="form-group">
                            <label for="reg-phone">Телефон</label>
                            <input type="tel" id="reg-phone" name="phone">
                        </div>
                        <button type="submit" class="btn-primary">Зарегистрироваться</button>
                    </form>
                    <p class="auth-link">
                        Уже есть аккаунт? <a href="#" data-page="login">Войти</a>
                    </p>
                </div>
            </div>
        `;
    }

    async loadAccountPage() {
        if (!this.currentUser) {
            return `
                <div class="auth-required">
                    <h2>Требуется авторизация</h2>
                    <p>Для доступа к личному кабинету войдите в систему</p>
                    <a href="#" data-page="login" class="btn-primary">Войти</a>
                </div>
            `;
        }
        
        const orders = await storeAPI.getUserOrders();
        
        return `
            <div class="account-page">
                <h1>Личный кабинет</h1>
                
                <div class="account-info">
                    <div class="profile-card">
                        <div class="profile-header">
                            <div class="avatar">
                                <i class="fas fa-user"></i>
                            </div>
                            <div>
                                <h3>${this.currentUser.name}</h3>
                                <p>${this.currentUser.email}</p>
                            </div>
                        </div>
                        <div class="profile-details">
                            <div class="detail">
                                <span><i class="fas fa-calendar"></i> Дата регистрации:</span>
                                <span>${new Date(this.currentUser.registrationDate).toLocaleDateString()}</span>
                            </div>
                            ${this.currentUser.phone ? `
                                <div class="detail">
                                    <span><i class="fas fa-phone"></i> Телефон:</span>
                                    <span>${this.currentUser.phone}</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    <div class="account-orders">
                        <h3>История заказов</h3>
                        
                        ${orders.length === 0 ? `
                            <div class="no-orders">
                                <p>У вас пока нет заказов</p>
                                <a href="#" data-page="catalog" class="btn-secondary">Перейти в каталог</a>
                            </div>
                        ` : `
                            <div class="orders-list">
                                ${orders.map(order => `
                                    <div class="order-card">
                                        <div class="order-header">
                                            <div>
                                                <h4>Заказ #${order.id}</h4>
                                                <p>${new Date(order.createdAt).toLocaleDateString()}</p>
                                            </div>
                                            <span class="order-status ${order.status}">
                                                ${this.getStatusText(order.status)}
                                            </span>
                                        </div>
                                        <div class="order-items">
                                            <p>Товаров: ${order.items.reduce((sum, item) => sum + item.quantity, 0)}</p>
                                            <p>Сумма: ${order.total.toLocaleString()} ₽</p>
                                        </div>
                                        <button class="btn-secondary order-details-btn" data-order-id="${order.id}">
                                            Подробнее
                                        </button>
                                    </div>
                                `).join('')}
                            </div>
                        `}
                    </div>
                </div>
                
                <button id="logout-btn" class="btn-logout">
                    <i class="fas fa-sign-out-alt"></i> Выйти из аккаунта
                </button>
            </div>
        `;
    }

    initializePageComponents(pageName) {
        switch(pageName) {
            case 'catalog':
                this.initializeCatalogFilters();
                break;
            case 'cart':
                this.initializeCartControls();
                break;
            case 'login':
                this.initializeLoginForm();
                break;
            case 'register':
                this.initializeRegisterForm();
                break;
            case 'account':
                this.initializeAccountControls();
                break;
        }
    }

    initializeCatalogFilters() {
        const categoryFilter = document.getElementById('category-filter');
        const sortFilter = document.getElementById('sort-filter');
        const searchInput = document.getElementById('search-input');
        
        const filterProducts = () => {
            const category = categoryFilter.value;
            const sort = sortFilter.value;
            const search = searchInput.value.toLowerCase();
            
            const items = document.querySelectorAll('.catalog-item');
            
            items.forEach(item => {
                const matchesCategory = !category || item.dataset.category === category;
                const matchesSearch = !search || 
                    item.querySelector('h3').textContent.toLowerCase().includes(search);
                
                item.style.display = matchesCategory && matchesSearch ? 'block' : 'none';
            });
        };
        
        if (categoryFilter) categoryFilter.addEventListener('change', filterProducts);
        if (sortFilter) sortFilter.addEventListener('change', filterProducts);
        if (searchInput) searchInput.addEventListener('input', filterProducts);
    }

    initializeCartControls() {
        // Управление количеством
        document.querySelectorAll('.quantity-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(btn.dataset.productId);
                const input = document.querySelector(`.quantity-input[data-product-id="${productId}"]`);
                let quantity = parseInt(input.value);
                
                if (btn.classList.contains('plus')) {
                    quantity++;
                } else if (btn.classList.contains('minus') && quantity > 1) {
                    quantity--;
                }
                
                input.value = quantity;
                storeAPI.updateQuantity(productId, quantity);
                this.loadCartCount();
                this.loadPage('cart'); // Перезагружаем страницу корзины
            });
        });
        
        // Удаление товара
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(btn.dataset.productId);
                storeAPI.removeFromCart(productId);
                this.loadCartCount();
                this.loadPage('cart');
            });
        });
        
        // Оформление заказа
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                this.showCheckoutModal();
            });
        }
    }

    initializeLoginForm() {
        const form = document.getElementById('login-form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const email = form.email.value;
                const password = form.password.value;
                
                try {
                    await storeAPI.loginUser({ email, password });
                    this.currentUser = storeAPI.getCurrentUser();
                    this.updateAuthUI();
                    this.loadPage('home');
                    this.showNotification('Вы успешно вошли в систему', 'success');
                } catch (error) {
                    this.showNotification(error.message, 'error');
                }
            });
        }
    }

    initializeRegisterForm() {
        const form = document.getElementById('register-form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const userData = {
                    name: form.name.value,
                    email: form.email.value,
                    password: form.password.value,
                    phone: form.phone.value
                };
                
                try {
                    await storeAPI.registerUser(userData);
                    this.currentUser = storeAPI.getCurrentUser();
                    this.updateAuthUI();
                    this.loadPage('account');
                    this.showNotification('Регистрация успешна!', 'success');
                } catch (error) {
                    this.showNotification(error.message, 'error');
                }
            });
        }
    }

    async addToCart(productId) {
        const products = await storeAPI.fetchProducts();
        const product = products.find(p => p.id === parseInt(productId));
        
        if (product) {
            storeAPI.addToCart(product);
            this.loadCartCount();
            this.showNotification(`${product.name} добавлен в корзину`, 'success');
        }
    }

    updateAuthUI() {
        const authLinks = document.getElementById('auth-links');
        const userMenu = document.getElementById('user-menu');
        
        if (this.currentUser) {
            authLinks.style.display = 'none';
            userMenu.style.display = 'flex';
            document.getElementById('user-name').textContent = this.currentUser.name;
        } else {
            authLinks.style.display = 'flex';
            userMenu.style.display = 'none';
        }
    }

    loadCartCount() {
        const cartCount = storeAPI.cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartElement = document.getElementById('cart-count');
        if (cartElement) {
            cartElement.textContent = cartCount;
            cartElement.style.display = cartCount > 0 ? 'flex' : 'none';
        }
    }

    logout() {
        storeAPI.logout();
        this.currentUser = null;
        this.updateAuthUI();
        this.loadPage('home');
        this.showNotification('Вы вышли из системы', 'info');
    }

    getStatusText(status) {
        const statuses = {
            'pending': 'В обработке',
            'processing': 'В обработке',
            'shipped': 'Отправлен',
            'delivered': 'Доставлен',
            'cancelled': 'Отменен'
        };
        return statuses[status] || status;
    }

    showNotification(message, type = 'info') {
        // Создание элемента уведомления
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button class="close-notification">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        // Автоматическое скрытие
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    showLoading() {
        // Реализация индикатора загрузки
    }

    hideLoading() {
        // Скрытие индикатора загрузки
    }

    loadPageContent() {
        // Загрузка начальной страницы из URL
        const urlParams = new URLSearchParams(window.location.search);
        const page = urlParams.get('page') || 'home';
        this.loadPage(page);
    }

    updateActiveLink(clickedLink) {
        document.querySelectorAll('nav a').forEach(link => {
            link.classList.remove('active');
        });
        clickedLink.classList.add('active');
    }
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TechShopApp();
});