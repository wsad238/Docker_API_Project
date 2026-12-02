const API_URL = "https://dummyjson.com/products";

const productsContainer = document.getElementById("products");
const statusElement = document.getElementById("status");

async function loadProducts() {
    try {
        statusElement.textContent = "Загружаем товары...";

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`Ошибка сервера: ${response.status}`);
        }

        const data = await response.json();

        if (!data.products || data.products.length === 0) {
            statusElement.textContent = "Товары не найдены.";
            return;
        }

        productsContainer.innerHTML = "";

        data.products.forEach(product => {
            const card = document.createElement("div");
            card.className = "card";

            const image = document.createElement("img");
            image.src = product.thumbnail;
            image.alt = product.title;

            const title = document.createElement("h3");
            title.textContent = product.title;

            const price = document.createElement("p");
            price.textContent = `${product.price} $`;

            card.append(image, title, price);
            productsContainer.appendChild(card);
        });

        statusElement.textContent =
            `Загружено товаров: ${data.products.length}`;

        console.log("Товары успешно загружены:", data.products);

    } catch (error) {
        statusElement.textContent =
            "Не удалось загрузить товары. Попробуйте позже.";

        console.error("Ошибка загрузки товаров:", error);
    }
}

loadProducts();