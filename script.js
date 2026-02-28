/* script.js - Handles products, cart and invoice logic using LocalStorage */

// default products
const defaultProducts = [
    {id: 1, name: 'Rice', price: 60},
    {id: 2, name: 'Wheat', price: 50},
    {id: 3, name: 'Rye', price: 50},
    {id: 4, name: 'Tomato', price: 30},
    {id: 5, name: 'Potato', price: 40},
];

// LocalStorage keys
const PRODUCT_KEY = 'farmer_products';
const CART_KEY = 'farmer_cart';

// ensure products exist in storage
function initProducts() {
    if (!localStorage.getItem(PRODUCT_KEY)) {
        localStorage.setItem(PRODUCT_KEY, JSON.stringify(defaultProducts));
    }
}

function getProducts() {
    const data = localStorage.getItem(PRODUCT_KEY);
    return data ? JSON.parse(data) : [];
}

function loadCart() {
    const data = localStorage.getItem(CART_KEY);
    return data ? JSON.parse(data) : {};
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// render products on home page
function renderProducts() {
    const container = document.getElementById('products');
    container.innerHTML = '';
    getProducts().forEach(prod => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <h2>${prod.name}</h2>
            <div class="price">₹${prod.price} per kg</div>
            <input type="number" min="0" value="1" class="qty" />
            <button class="add-cart">Add to Cart</button>
            <button class="buy-now">Buy Now</button>
        `;
        // event listeners
        const qtyInput = card.querySelector('.qty');
        card.querySelector('.add-cart').addEventListener('click', () => {
            const qty = parseFloat(qtyInput.value);
            if (qty > 0) {
                addToCart(prod, qty);
                toggleCart(true);
            }
        });
        card.querySelector('.buy-now').addEventListener('click', () => {
            const qty = parseFloat(qtyInput.value);
            if (qty > 0) {
                buyNow(prod, qty);
            }
        });
        container.appendChild(card);
    });
}

// cart operations
function addToCart(product, quantity) {
    const cart = loadCart();
    if (cart[product.id]) {
        cart[product.id].quantity += quantity;
    } else {
        cart[product.id] = {
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: quantity
        };
    }
    saveCart(cart);
    renderCart();
}

function updateCartItem(id, quantity) {
    const cart = loadCart();
    if (cart[id]) {
        if (quantity <= 0) {
            delete cart[id];
        } else {
            cart[id].quantity = quantity;
        }
        saveCart(cart);
        renderCart();
    }
}

function removeCartItem(id) {
    const cart = loadCart();
    if (cart[id]) {
        delete cart[id];
        saveCart(cart);
        renderCart();
    }
}

function calculateTotal(cart) {
    let total = 0;
    Object.values(cart).forEach(item => {
        total += item.price * item.quantity;
    });
    return total;
}

function renderCart() {
    const cartBox = document.getElementById('cart-items');
    const footer = document.getElementById('cart-footer');
    const cart = loadCart();
    cartBox.innerHTML = '';
    if (Object.keys(cart).length === 0) {
        cartBox.innerHTML = '<p>Your cart is empty.</p>';
    } else {
        Object.values(cart).forEach(item => {
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <h3>${item.name}</h3>
                <div>
                    <input type="number" min="0" value="${item.quantity}" data-id="${item.id}" class="cart-q" />
                    <span>₹${item.price} each</span>
                    <button class="remove" data-id="${item.id}">Remove</button>
                </div>
            `;
            div.querySelector('.cart-q').addEventListener('change', e => {
                const newQty = parseFloat(e.target.value);
                updateCartItem(item.id, newQty);
            });
            div.querySelector('.remove').addEventListener('click', () => {
                removeCartItem(item.id);
            });
            cartBox.appendChild(div);
        });
    }
    // footer
    footer.innerHTML = '';
    const total = calculateTotal(cart);
    const totalDiv = document.createElement('div');
    totalDiv.className = 'total';
    totalDiv.textContent = `Total: ₹${total}`;
    const checkoutBtn = document.createElement('button');
    checkoutBtn.textContent = 'Checkout';
    checkoutBtn.addEventListener('click', () => {
        generateInvoice(cart);
    });
    footer.appendChild(totalDiv);
    footer.appendChild(checkoutBtn);
}

// invoice/print
function generateInvoice(cart) {
    if (Object.keys(cart).length === 0) return;
    const invoiceWindow = window.open('', 'Invoice', 'width=600,height=600');
    invoiceWindow.document.write('<html><head><title>Invoice</title>');
    invoiceWindow.document.write('<style>body{font-family:sans-serif;padding:1rem;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #ccc;padding:0.5rem;text-align:left;}h2{text-align:center;} .total{font-weight:bold;}</style>');
    invoiceWindow.document.write('</head><body>');
    invoiceWindow.document.write('<div id="invoice">');
    invoiceWindow.document.write('<h2>Farmer Product Invoice</h2>');
    invoiceWindow.document.write('<table><thead><tr><th>Product</th><th>Qty (kg)</th><th>Price</th><th>Sub-total</th></tr></thead><tbody>');
    let total = 0;
    Object.values(cart).forEach(item => {
        const sub = item.price * item.quantity;
        total += sub;
        invoiceWindow.document.write(`<tr><td>${item.name}</td><td>${item.quantity}</td><td>₹${item.price}</td><td>₹${sub}</td></tr>`);
    });
    invoiceWindow.document.write(`</tbody></table><p class="total">Total: ₹${total}</p>`);
    invoiceWindow.document.write('</div>');
    invoiceWindow.document.write('<script>window.print();</' + 'script>');
    invoiceWindow.document.write('</body></html>');
    invoiceWindow.document.close();
}

function buyNow(product, quantity) {
    // create temporary cart with only this item
    const cart = {};
    cart[product.id] = {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity
    };
    generateInvoice(cart);
}

// cart toggle
function toggleCart(show) {
    const cartEl = document.getElementById('cart');
    if (show === undefined) {
        cartEl.classList.toggle('open');
    } else {
        cartEl.classList.toggle('open', show);
    }
}

// initial setup on DOM load
document.addEventListener('DOMContentLoaded', () => {
    initProducts();
    renderProducts();
    renderCart();
    // cart toggle button
    document.getElementById('cart-toggle').addEventListener('click', () => {
        toggleCart();
    });
    // close button inside cart header
    document.getElementById('cart-close').addEventListener('click', () => {
        toggleCart(false);
    });
});
