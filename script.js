const API_URL = "https://dummyjson.com/products?limit=100";
const CART_STORAGE_KEY = "shop-cart";

const productsContainer = document.getElementById("products");
const statusElement = document.getElementById("status");
const searchInput = document.getElementById("search");
const categoryFilter = document.getElementById("category-filter");
const sortSelect = document.getElementById("sort");

const cartItemsContainer = document.getElementById("cart-items");
const cartCountElement = document.getElementById("cart-count");
const cartTotalElement = document.getElementById("cart-total");
const clearCartButton = document.getElementById("clear-cart");

let products = [];
let cart = loadCart();

// Загрузка сохранённой корзины
function loadCart() {
    try {
        const savedCart = JSON.parse(
            localStorage.getItem(CART_STORAGE_KEY)
        );

        if (!Array.isArray(savedCart)) {
            return [];
        }

        return savedCart.filter(item =>
            Number.isInteger(item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0 &&
            Number.isFinite(item.price) &&
            typeof item.title === "string"
        );
    } catch (error) {
        console.error("Ошибка чтения корзины:", error);
        return [];
    }
}

// Сохранение корзины
function saveCart() {
    localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart)
    );
}

// Загрузка товаров из API
async function loadProducts() {
    try {
        statusElement.textContent = "Загружаем товары...";

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`Ошибка сервера: ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data.products) || data.products.length === 0) {
            statusElement.textContent = "Товары не найдены.";
            return;
        }

        products = data.products;

        // Заполняем список категорий
        loadCategories();

        // Отображаем товары
        renderProducts();

        // Обновляем корзину
        renderCart();

        console.log("Товары успешно загружены:", products);

    } catch (error) {
        statusElement.textContent =
            "Не удалось загрузить товары. Попробуйте позже.";

        console.error("Ошибка загрузки товаров:", error);
    }
}

// Заполнение фильтра категориями
function loadCategories() {
    const categories = [...new Set(
        products.map(product => product.category)
    )].sort();

    categoryFilter.innerHTML =
        '<option value="">Все категории</option>';

    categories.forEach(category => {
        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);
    });
}

// Поиск, фильтрация и сортировка
function getFilteredProducts() {
    const searchValue = searchInput.value
        .trim()
        .toLowerCase();

    const selectedCategory = categoryFilter.value;
    const sortValue = sortSelect.value;

    let filteredProducts = products.filter(product => {
        const matchesSearch = product.title
            .toLowerCase()
            .includes(searchValue);

        const matchesCategory =
            !selectedCategory ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (sortValue === "price-asc") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }

    if (sortValue === "price-desc") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    if (sortValue === "title-asc") {
        filteredProducts.sort((a, b) =>
            a.title.localeCompare(b.title)
        );
    }

    return filteredProducts;
}

// Отображение карточек товаров
function renderProducts() {
    productsContainer.innerHTML = "";

    const filteredProducts = getFilteredProducts();

    if (filteredProducts.length === 0) {
        productsContainer.textContent =
            "По вашему запросу ничего не найдено.";

        statusElement.textContent = "Товары не найдены.";
        return;
    }

    filteredProducts.forEach(product => {
        const card = document.createElement("div");
        card.className = "card";

        const image = document.createElement("img");
        image.src = product.thumbnail;
        image.alt = product.title;
        image.loading = "lazy";

        const title = document.createElement("h3");
        title.textContent = product.title;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = `${product.price.toFixed(2)} $`;

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "В корзину";

        button.addEventListener("click", () => {
            addToCart(product.id);
        });

        card.append(image, title, price, button);
        productsContainer.appendChild(card);
    });

    statusElement.textContent =
        `Показано товаров: ${filteredProducts.length} из ${products.length}`;
}

// Добавление товара в корзину
function addToCart(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) {
        return;
    }

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail,
            quantity: 1
        });
    }

    saveCart();
    renderCart();
}

// Изменение количества товара
function changeQuantity(productId, amount) {
    const item = cart.find(item => item.id === productId);

    if (!item) {
        return;
    }

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== productId);
    }

    saveCart();
    renderCart();
}

// Удаление товара из корзины
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);

    saveCart();
    renderCart();
}

// Отображение корзины
function renderCart() {
    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {
        cartItemsContainer.textContent = "Корзина пока пуста.";
    }

    cart.forEach(item => {
        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        const info = document.createElement("div");
        info.className = "cart-item-info";

        const title = document.createElement("strong");
        title.textContent = item.title;

        const price = document.createElement("p");
        price.textContent =
            `${item.price.toFixed(2)} $ × ${item.quantity}`;

        info.append(title, price);

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";

        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.textContent = "−";
        decreaseButton.setAttribute("aria-label", "Уменьшить количество");

        decreaseButton.addEventListener("click", () => {
            changeQuantity(item.id, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.textContent = "+";
        increaseButton.setAttribute("aria-label", "Увеличить количество");

        increaseButton.addEventListener("click", () => {
            changeQuantity(item.id, 1);
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "remove-button";
        removeButton.textContent = "Удалить";

        removeButton.addEventListener("click", () => {
            removeFromCart(item.id);
        });

        controls.append(
            decreaseButton,
            quantity,
            increaseButton,
            removeButton
        );

        cartItem.append(info, controls);
        cartItemsContainer.appendChild(cartItem);
    });

    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    cartCountElement.textContent = totalQuantity;
    cartTotalElement.textContent = totalPrice.toFixed(2);
}

// Очистка корзины
clearCartButton.addEventListener("click", () => {
    cart = [];

    saveCart();
    renderCart();
});

// Обработчики поиска и фильтров
searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
sortSelect.addEventListener("change", renderProducts);

// Запуск приложения
loadProducts();
