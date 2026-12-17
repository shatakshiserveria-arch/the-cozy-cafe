
// ==========================================
// THE COZY CAFE - JAVASCRIPT
// ==========================================


// MOBILE NAVIGATION

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {
        navLinks.classList.toggle("show");

        menuToggle.textContent =
            navLinks.classList.contains("show") ? "✕" : "☰";
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("show");
            menuToggle.textContent = "☰";
        });
    });
}


// REVEAL ANIMATION

if ("IntersectionObserver" in window) {

    const revealElements = document.querySelectorAll(
        ".specialty-card, .feature-card, .review-card, .about-image, .about-content, .about-story-image, .about-story-content, .philosophy-card"
    );

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.12
    });

    revealElements.forEach(element => {
        element.classList.add("reveal");
        observer.observe(element);
    });

}


// ==========================================
// MENU - ADD TO CART
// ==========================================

const menuItems = document.querySelectorAll(
    ".menu-card, .menu-list-item"
);

if (menuItems.length > 0) {

    // LOAD SAVED CART

    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem("cozyCafeCart")) || [];
    } catch (error) {
        cart = [];
    }


    // ADD CART LINK TO NAVBAR

    const navbar = document.querySelector(".navbar");

    if (navbar && !document.getElementById("cartNavLink")) {

        const cartLink = document.createElement("a");

        cartLink.href = "cart.html";
        cartLink.className = "cart-nav-link";
        cartLink.id = "cartNavLink";
        cartLink.innerHTML = 'Cart <span class="cart-count">0</span>';

        const bookButton = navbar.querySelector(".nav-button");

        if (bookButton) {
            navbar.insertBefore(cartLink, bookButton);
        } else {
            navbar.appendChild(cartLink);
        }
    }


    // CREATE CART SECTION

    const cartSection = document.createElement("section");

    cartSection.className = "cart-section";
    cartSection.id = "cart-section";

    cartSection.innerHTML = `
        <h2>Your Shopping Cart.</h2>
        <div id="cartItems"></div>
        <div class="cart-total" id="cartTotal">Total: ₹0</div>
    `;

    const footer = document.querySelector(".footer");

    if (footer) {
        footer.parentNode.insertBefore(cartSection, footer);
    } else {
        document.body.appendChild(cartSection);
    }


    // ADD BUTTONS TO MENU ITEMS

    menuItems.forEach(item => {

        const nameElement = item.querySelector("h3");
        const priceElement = item.querySelector("strong");

        if (!nameElement || !priceElement) return;

        const name = nameElement.textContent.trim();

        const price = Number(
            priceElement.textContent.replace(/[^\d.]/g, "")
        );

        const addButton = document.createElement("button");

        addButton.className = "add-cart-btn";
        addButton.textContent = "Add to Cart";
        addButton.type = "button";

        addButton.dataset.name = name;
        addButton.dataset.price = price;

        const infoArea = item.classList.contains("menu-card")
            ? item.querySelector(".menu-card-info")
            : item;

        if (infoArea) {
            infoArea.appendChild(addButton);
        }

    });


    // SAVE CART

    function saveCart() {
        localStorage.setItem("cozyCafeCart", JSON.stringify(cart));
    }


    // UPDATE CART COUNT

    function updateCartCount() {

        const countElement = document.querySelector(".cart-count");

        if (!countElement) return;

        const totalItems = cart.reduce(
            (total, item) => total + item.quantity,
            0
        );

        countElement.textContent = totalItems;
    }


    // DISPLAY CART ITEMS

    function renderCart() {

        const cartItemsContainer = document.getElementById("cartItems");
        const cartTotal = document.getElementById("cartTotal");

        if (!cartItemsContainer || !cartTotal) return;

        cartItemsContainer.innerHTML = "";

        if (cart.length === 0) {

            cartItemsContainer.innerHTML =
                '<p class="cart-empty">Your cart is empty. Add something delicious!</p>';

            cartTotal.textContent = "Total: ₹0";

            updateCartCount();
            return;
        }

        let total = 0;

        cart.forEach((item, index) => {

            total += item.price * item.quantity;

            const cartItem = document.createElement("div");

            cartItem.className = "cart-item";

            const info = document.createElement("div");
            info.className = "cart-item-info";

            const name = document.createElement("h3");
            name.textContent = item.name;

            const price = document.createElement("p");
            price.textContent = `₹${item.price} × ${item.quantity}`;

            info.appendChild(name);
            info.appendChild(price);

            const actions = document.createElement("div");
            actions.className = "cart-item-actions";

            const minusButton = document.createElement("button");
            minusButton.textContent = "−";
            minusButton.dataset.action = "decrease";
            minusButton.dataset.index = index;

            const quantity = document.createElement("span");
            quantity.textContent = item.quantity;

            const plusButton = document.createElement("button");
            plusButton.textContent = "+";
            plusButton.dataset.action = "increase";
            plusButton.dataset.index = index;

            const removeButton = document.createElement("button");
            removeButton.textContent = "Remove";
            removeButton.className = "cart-remove";
            removeButton.dataset.action = "remove";
            removeButton.dataset.index = index;

            actions.append(
                minusButton,
                quantity,
                plusButton,
                removeButton
            );

            cartItem.append(info, actions);

            cartItemsContainer.appendChild(cartItem);

        });

        cartTotal.textContent = `Total: ₹${total}`;

        updateCartCount();
    }


    // ADD ITEM TO CART

    document.addEventListener("click", (event) => {

        const button = event.target.closest(".add-cart-btn");

        if (!button) return;

        const name = button.dataset.name;
        const price = Number(button.dataset.price);

        const existingItem = cart.find(item => item.name === name);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                name: name,
                price: price,
                quantity: 1
            });
        }

        saveCart();
        renderCart();

        button.textContent = "Added ✓";

        setTimeout(() => {
            button.textContent = "Add to Cart";
        }, 1000);

    });


    // INCREASE, DECREASE AND REMOVE ITEMS

    document.addEventListener("click", (event) => {

        const actionButton = event.target.closest(
            "#cartItems button[data-action]"
        );

        if (!actionButton) return;

        const index = Number(actionButton.dataset.index);
        const action = actionButton.dataset.action;

        if (!cart[index]) return;

        if (action === "increase") {
            cart[index].quantity++;
        }

        if (action === "decrease") {
            cart[index].quantity--;

            if (cart[index].quantity <= 0) {
                cart.splice(index, 1);
            }
        }

        if (action === "remove") {
            cart.splice(index, 1);
        }

        saveCart();
        renderCart();

    });


    // INITIAL CART DISPLAY

    renderCart();

}
