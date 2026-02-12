import api from './api.js';

const productGrid = document.getElementById('productGrid');
const cartCount = document.getElementById('cartCount');
const authLinks = document.getElementById('authLinks');
const cartDrawer = document.getElementById('cartDrawer');
const cartTrigger = document.getElementById('cartTrigger');
const closeCart = document.getElementById('closeCart');
const overlay = document.getElementById('overlay');
const cartItemsList = document.getElementById('cartItems');
const totalPriceEl = document.getElementById('totalPrice');
const checkoutBtn = document.getElementById('checkoutBtn');

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadProducts();
    updateCartCount();
    setupCartDrawer();
});

function setupCartDrawer() {
    cartTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        openCartDrawer();
    });

    closeCart.addEventListener('click', closeCartDrawer);
    overlay.addEventListener('click', closeCartDrawer);

    checkoutBtn.addEventListener('click', handleCheckout);
}

async function openCartDrawer() {
    cartDrawer.classList.add('open');
    overlay.classList.add('show');
    loadCartItems();
}

function closeCartDrawer() {
    cartDrawer.classList.remove('open');
    overlay.classList.remove('show');
}

function checkAuth() {
    const token = localStorage.getItem('access_token');
    if (token) {
        authLinks.innerHTML = `
            <a href="profile.html" style="color: var(--text-muted); margin-right: 15px;">Profile</a>
            <a href="#" id="logoutBtn" style="color: var(--error);">Logout</a>
        `;
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('access_token');
            location.reload();
        });
    }
}

async function loadProducts() {
    try {
        const response = await api.get('/products/');
        if (!response.ok) throw new Error('Failed to fetch products');

        const products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
        productGrid.innerHTML = '<div class="message error">Failed to load products.</div>';
    }
}

function displayProducts(products) {
    if (products.length === 0) {
        productGrid.innerHTML = '<div class="message">No products found.</div>';
        return;
    }

    productGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">
                ${product.image ? `<img src="http://localhost:8000/${product.image}" alt="${product.name}">` : '<span>No Image</span>'}
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.discription || 'No description available.'}</p>
                <div class="product-footer">
                    <span class="price">$${product.price}</span>
                    <button class="add-btn" onclick="addToCart(${product.id})">Add to Cart</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function loadCartItems() {
    const token = localStorage.getItem('access_token');
    if (!token) {
        cartItemsList.innerHTML = '<div class="message">Please login to see your cart.</div>';
        return;
    }

    try {
        const response = await api.get('/cart/');
        if (response.ok) {
            const cartItems = await response.json();
            displayCartItems(cartItems);
        }
    } catch (error) {
        console.error('Error loading cart items:', error);
    }
}

async function displayCartItems(items) {
    if (items.length === 0) {
        cartItemsList.innerHTML = '<div class="message">Your cart is empty.</div>';
        totalPriceEl.textContent = '$0.00';
        return;
    }

    let total = 0;
    cartItemsList.innerHTML = items.map(item => {
        const product = item.product || { name: `Product ${item.product_id}`, price: 0, image: null };
        total += product.price * item.quantity;

        return `
            <div class="cart-item">
                <img src="http://localhost:8000/${product.image || ''}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/60'">
                <div class="cart-item-details">
                    <h4>${product.name}</h4>
                    <p>$${product.price} x ${item.quantity}</p>
                </div>
                <button class="close-btn" style="font-size: 1.2rem; padding: 0 10px;" onclick="deleteCartItem(${item.id})">&times;</button>
            </div>
        `;
    }).join('');

    totalPriceEl.textContent = `$${total.toFixed(2)}`;
}

// Attach to window to be accessible from dynamically generated HTML
window.addToCart = async (productId) => {
    const token = localStorage.getItem('access_token');
    if (!token) {
        alert('Please login to add items to cart!');
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await api.post('/cart/', {
            product_id: productId,
            quantity: 1
        });

        if (response.ok) {
            updateCartCount();
            openCartDrawer();
        } else {
            const data = await response.json();
            alert(data.detail || 'Failed to add to cart');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
    }
};

window.deleteCartItem = async (itemId) => {
    try {
        const response = await api.delete(`/cart/${itemId}`);
        if (response.ok) {
            loadCartItems();
            updateCartCount();
        }
    } catch (error) {
        console.error('Error deleting item:', error);
    }
};

async function updateCartCount() {
    const token = localStorage.getItem('access_token');
    if (!token) {
        cartCount.textContent = '0';
        return;
    }

    try {
        const response = await api.get('/cart/');
        if (response.ok) {
            const cartItems = await response.json();
            const total = cartItems.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = total;
        }
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

async function handleCheckout() {
    const token = localStorage.getItem('access_token');
    if (!token) return;

    try {
        const response = await api.post('/orders/', {});
        if (response.ok) {
            alert('Order placed successfully!');
            updateCartCount();
            closeCartDrawer();
            // Redirect to orders page or show success
        } else {
            const data = await response.json();
            alert(data.detail || 'Checkout failed');
        }
    } catch (error) {
        console.error('Checkout error:', error);
    }
}
