function getRandomPrice(min, max) {
    return Number((Math.random() * (max - min) + min).toFixed(2));
}

const products = [
    {
        id: 1,
        name: "Hamilton Beach Flexbrew Coffee Maker",
        category: "Coffee",
        description: "Brew coffee and espresso with one versatile machine for mornings and entertaining.",
        price: 1499.90,
        image: "HAMILTON BEACH - Flexbrew Coffee Maker.jpg",
        page: "coffee-maker.html"
    },
    {
        id: 2,
        name: "Russell Hobbs 30L Microwave",
        category: "Microwave",
        description: "Compact 30-liter microwave with easy controls and stylish stainless finish.",
        price: 1499.90,
        image: "RUSSELL HOBBS - 30L Microwave.jpg",
        page: "microwave.html"
    },
    {
        id: 3,
        name: "Samsung Smartphone",
        category: "Smartphone",
        description: "Modern Samsung smartphone with sleek display, great camera, and fast performance.",
        price: 4799.90,
        image: "SAMSUNG - Smartphones.jpg",
        page: "smartphone.html"
    }
];

const displayProducts = shuffleArray(products);
const categories = ["All", ...Array.from(new Set(products.map(product => product.category)))];
let activeCategory = "All";
let searchTerm = "";

const cart = new Map();
const cartStorageKey = "vahh-trading-cart";

const productList = document.getElementById("productList");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const checkoutButton = document.getElementById("checkoutButton");
const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");
const checkoutForm = document.getElementById("checkoutForm");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".menu-toggle + .nav-links");

function loadCart() {
    const saved = localStorage.getItem(cartStorageKey);
    if (!saved) return;
    try {
        const data = JSON.parse(saved);
        data.forEach(item => cart.set(item.id, item));
    } catch (error) {
        console.warn("Unable to load saved cart", error);
    }
}

function saveCart() {
    const items = Array.from(cart.values());
    localStorage.setItem(cartStorageKey, JSON.stringify(items));
}

function formatCurrency(value) {
    return value.toLocaleString("en-ZA", {
        style: "currency",
        currency: "ZAR"
    });
}

function shuffleArray(array) {
    const copy = array.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function renderCategoryFilter() {
    if (!categoryFilter) return;
    categoryFilter.innerHTML = categories.map(category => {
        return `<button type="button" class="category-button ${activeCategory === category ? "active" : ""}" data-category="${category}">${category}</button>`;
    }).join("");

    categoryFilter.querySelectorAll("button").forEach(button => {
        button.addEventListener("click", () => {
            activeCategory = button.dataset.category;
            renderCategoryFilter();
            renderProducts();
        });
    });
}

function renderProducts() {
    if (!productList) return;

    const filteredProducts = displayProducts.filter(product => {
        const search = searchTerm.trim().toLowerCase();
        const matchesCategory = activeCategory === "All" || product.category === activeCategory;
        const matchesSearch = !search || [product.name, product.description, product.category]
            .some(text => text.toLowerCase().includes(search));
        return matchesCategory && matchesSearch;
    });

    if (filteredProducts.length === 0) {
        productList.innerHTML = `<p class="empty-state">No products match that search. Try another term or category.</p>`;
        return;
    }

    productList.innerHTML = filteredProducts.map(product => {
        return `
            <article class="product-card">
                <a href="${product.page}">
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                </a>
                <div class="product-card-content">
                    <h3><a href="${product.page}">${product.name}</a></h3>
                    <p>${product.description}</p>
                    <div class="product-meta">
                        <span class="price">${formatCurrency(product.price)}</span>
                        <div>
                            <button type="button" data-id="${product.id}">Add to Cart</button>
                            <a href="${product.page}" class="btn btn-secondary" style="margin-left: 0.5rem;">View Details</a>
                        </div>
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

function renderCart() {
    const items = Array.from(cart.values());
    if (cartItems) {
        cartItems.innerHTML = items.length === 0
            ? "<p>Your cart is empty. Add something nice to begin.</p>"
            : items.map(item => {
                return `
                    <div class="cart-item">
                        <img src="${item.image}" alt="${item.name}">
                        <div class="cart-item-info">
                            <strong>${item.name}</strong>
                            <span>${item.quantity} × ${formatCurrency(item.price)}</span>
                        </div>
                        <button class="cart-item-remove" type="button" data-id="${item.id}">Remove</button>
                    </div>
                `;
            }).join("");
    }

    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

    if (cartCount) cartCount.textContent = totalQuantity;
    if (cartTotal) cartTotal.textContent = formatCurrency(totalPrice);
    if (checkoutButton) checkoutButton.disabled = totalQuantity === 0;
    if (checkoutItems) renderCheckoutSummary(items, totalPrice);
    saveCart();
}

function renderCheckoutSummary(items, totalPrice) {
    if (!checkoutItems || !checkoutTotal) return;
    checkoutItems.innerHTML = items.length === 0
        ? "<p>Your cart is empty. Add products from the store to continue.</p>"
        : items.map(item => {
            return `
                <div class="checkout-item">
                    <strong>${item.name}</strong>
                    <span>${item.quantity} × ${formatCurrency(item.price)}</span>
                    <span>${formatCurrency(item.quantity * item.price)}</span>
                </div>
            `;
        }).join("");
    checkoutTotal.textContent = formatCurrency(totalPrice);
}

function addToCart(productId) {
    const product = products.find(item => item.id === productId);
    if (!product) return;

    const current = cart.get(productId);
    if (current) {
        cart.set(productId, { ...current, quantity: current.quantity + 1 });
    } else {
        cart.set(productId, { ...product, quantity: 1 });
    }
    renderCart();
}

function addProductButtons() {
    const addButtons = document.querySelectorAll("button[data-product-id]");
    addButtons.forEach(button => {
        button.addEventListener("click", () => {
            addToCart(Number(button.dataset.productId));
            alert("Product added to cart.");
        });
    });
}

function removeFromCart(productId) {
    const current = cart.get(productId);
    if (!current) return;

    if (current.quantity <= 1) {
        cart.delete(productId);
    } else {
        cart.set(productId, { ...current, quantity: current.quantity - 1 });
    }
    renderCart();
}

productList && productList.addEventListener("click", event => {
    const button = event.target.closest("button[data-id]");
    if (!button) return;
    addToCart(Number(button.dataset.id));
});

cartItems && cartItems.addEventListener("click", event => {
    const button = event.target.closest("button[data-id]");
    if (!button) return;
    removeFromCart(Number(button.dataset.id));
});

if (searchInput) {
    searchInput.addEventListener("input", event => {
        searchTerm = event.target.value;
        renderProducts();
    });
}

renderCategoryFilter();

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const expanded = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!expanded));
        menuToggle.classList.toggle("open");
        navLinks.classList.toggle("open");
    });
}

checkoutButton && checkoutButton.addEventListener("click", () => {
    if (cart.size === 0) return;
    alert("Thank you for your order! Your items are being processed.");
    cart.clear();
    renderCart();
});

if (checkoutForm) {
    checkoutForm.addEventListener("submit", event => {
        event.preventDefault();
        if (cart.size === 0) {
            alert("Your cart is empty. Add products before placing an order.");
            return;
        }

        const formData = new FormData(checkoutForm);
        const name = formData.get("name");
        const email = formData.get("email");
        const phone = formData.get("phone");
        const address = formData.get("address");

        if (!name || !email || !phone || !address) {
            alert("Please complete all delivery details before placing your order.");
            return;
        }

        alert(`Thank you, ${name}! Your order has been received and will be processed shortly.`);
        cart.clear();
        renderCart();
        checkoutForm.reset();
    });
}

loadCart();
productList && renderProducts();
renderCart();
addProductButtons();
