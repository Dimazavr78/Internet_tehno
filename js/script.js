// Автоматическое выделение активной страницы в меню
document.addEventListener('DOMContentLoaded', function() {
    // Получаем текущий URL
    const currentPath = window.location.pathname;
    const currentPage = currentPath.split('/').pop();
    
    // Находим все ссылки в меню
    const navLinks = document.querySelectorAll('nav a');
    
    // Убираем класс active со всех ссылок
    navLinks.forEach(link => {
        link.classList.remove('active');
        
        // Получаем имя файла из href
        const linkHref = link.getAttribute('href');
        const linkPage = linkHref.split('/').pop();
        
        // Сравниваем и добавляем класс active
        if (linkPage === currentPage || 
            (currentPage === '' && linkHref === 'index.html') ||
            (currentPage === '' && linkHref === '#')) {
            link.classList.add('active');
        }
    });
    
    // Обработка добавления в корзину
    const addToCartButtons = document.querySelectorAll('.product-card button, .catalog-item button');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productName = this.closest('.product-card, .catalog-item')
                .querySelector('h3').textContent;
            const productPrice = this.closest('.product-card, .catalog-item')
                .querySelector('.price').textContent;
            
            alert(`Товар "${productName}" добавлен в корзину!\nЦена: ${productPrice}`);
            
            // Можно сохранять в localStorage
            let cart = JSON.parse(localStorage.getItem('cart')) || [];
            cart.push({
                name: productName,
                price: productPrice
            });
            localStorage.setItem('cart', JSON.stringify(cart));
        });
    });
});