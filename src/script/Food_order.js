const foodItems = [
    {
        id: 1,
        name: "Margherita Pizza",
        category: "Pizza",
        price: 250,
        image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143"
    },
    {
        id: 2,
        name: "Cheese Burger",
        category: "Burger",
        price: 180,
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd"
    },
    {
        id: 3,
        name: "Cold Coffee",
        category: "Drinks",
        price: 120,
        image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c"
    },
    {
        id: 4,
        name: "Chocolate Cake",
        category: "Desserts",
        price: 200,
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587"
    },
    {
        id: 5,
        name: "Veg Burger",
        category: "Burger",
        price: 150,
        image: "https://images.unsplash.com/photo-1550547660-d9450f859349"
    },
    {
        id: 6,
        name: "Pepsi",
        category: "Drinks",
        price: 90,
        image: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13"
    }
];

const foodContainer = document.getElementById("foodContainer");
const cartContainer = document.getElementById("cartContainer");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortPrice = document.getElementById("sortPrice");

const subtotalElement = document.getElementById("subtotal");
const gstElement = document.getElementById("gst");
const discountElement = document.getElementById("discount");
const finalAmountElement = document.getElementById("finalAmount");

let discountAmount = 0;

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.innerText = message;
    toast.style.display = "block";

    setTimeout(function () {
        toast.style.display = "none";
    }, 2000);
}

function createCartManager() {

    let cart = JSON.parse(localStorage.getItem("foodCart")) || [];

    return {

        addItem(item) {

            const existingItem = cart.find(function (cartItem) {
                return cartItem.id === item.id;
            });

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    ...item,
                    quantity: 1
                });
            }

            saveCart();
            renderCart();
            showToast("Item Added To Cart");
        },

        removeItem(id) {

            cart = cart.filter(function (item) {
                return item.id !== id;
            });

            saveCart();
            renderCart();
            showToast("Item Removed");
        },

        increaseQuantity(id) {

            cart.forEach(function (item) {

                if (item.id === id) {
                    item.quantity += 1;
                }

            });

            saveCart();
            renderCart();
        },

        decreaseQuantity(id) {

            cart.forEach(function (item) {

                if (item.id === id && item.quantity > 1) {
                    item.quantity -= 1;
                }

            });

            saveCart();
            renderCart();
        },

        clearCart() {
            cart = [];
            saveCart();
            renderCart();
        },

        getCart() {
            return cart;
        }
    };
}

const cartManager = createCartManager();

function saveCart() {
    localStorage.setItem(
        "foodCart",
        JSON.stringify(cartManager.getCart())
    );
}

function actionHandler(callback, id) {
    callback(id);
}

function renderFoods(foodList) {

    foodContainer.innerHTML = "";

    foodList.map(function (food) {

        const card = document.createElement("div");

        card.classList.add("food-card");

        card.innerHTML = `
            <img src="${food.image}" alt="${food.name}">

            <h3>${food.name}</h3>

            <p>Category: ${food.category}</p>

            <p>Price: ₹${food.price}</p>

            <button class="add-btn">
                Add To Cart
            </button>
        `;

        const addButton = card.querySelector(".add-btn");

        addButton.addEventListener("click", function () {

            cartManager.addItem(food);

        });

        foodContainer.appendChild(card);

    });

}

function renderCart() {

    const cart = cartManager.getCart();

    cartContainer.innerHTML = "";

    if (cart.length === 0) {

        cartContainer.innerHTML = `
            <p>Your Cart Is Empty</p>
        `;

        updateBill();

        return;
    }

    cart.map(function (item) {

        const div = document.createElement("div");

        div.classList.add("cart-item");

        div.innerHTML = `
            <h3>${item.name}</h3>

            <p>Price: ₹${item.price}</p>

            <p>Quantity: ${item.quantity}</p>

            <p>Total: ₹${item.price * item.quantity}</p>

            <button class="increase">
                +
            </button>

            <button class="decrease">
                -
            </button>

            <button class="remove">
                Remove
            </button>
        `;

        div.querySelector(".increase")
            .addEventListener("click", function () {

                actionHandler(
                    cartManager.increaseQuantity,
                    item.id
                );

            });

        div.querySelector(".decrease")
            .addEventListener("click", function () {

                actionHandler(
                    cartManager.decreaseQuantity,
                    item.id
                );

            });

        div.querySelector(".remove")
            .addEventListener("click", function () {

                actionHandler(
                    cartManager.removeItem,
                    item.id
                );

            });

        cartContainer.appendChild(div);

    });

    updateBill();
}

function updateBill() {

    const cart = cartManager.getCart();

    const subtotal = cart.reduce(function (total, item) {

        return total + (item.price * item.quantity);

    }, 0);

    const gst = subtotal * 0.18;

    const finalAmount = subtotal + gst - discountAmount;

    subtotalElement.innerText = subtotal.toFixed(2);

    gstElement.innerText = gst.toFixed(2);

    discountElement.innerText = discountAmount.toFixed(2);

    finalAmountElement.innerText = finalAmount.toFixed(2);
}

function percentageCoupon(total, callback) {
    return callback(total);
}

function flatCoupon(total, callback) {
    return callback(total);
}

document.getElementById("applyCouponBtn")
    .addEventListener("click", function () {

        const couponCode =
            document.getElementById("couponInput")
                .value
                .trim()
                .toUpperCase();

        const subtotal =
            cartManager.getCart().reduce(function (total, item) {

                return total + (item.price * item.quantity);

            }, 0);

        if (couponCode === "SAVE10") {

            discountAmount =
                percentageCoupon(subtotal, function (amount) {

                    return amount * 0.10;

                });

            showToast("10% Discount Applied");

        }

        else if (couponCode === "FLAT50") {

            discountAmount =
                flatCoupon(subtotal, function () {

                    return 50;

                });

            showToast("₹50 Discount Applied");

        }

        else {

    discountAmount = 0;

    const couponInput = document.getElementById("couponInput");

    couponInput.value = "Invalid Coupon";

    setTimeout(function () {

        couponInput.value = "";

    }, 2000);

}

        updateBill();

    });

searchInput.addEventListener("input", filterFoods);

categoryFilter.addEventListener("change", filterFoods);

sortPrice.addEventListener("change", filterFoods);

function filterFoods() {

    let filteredFoods = [...foodItems];

    const searchValue =
        searchInput.value.toLowerCase();

    const categoryValue =
        categoryFilter.value;

    const sortValue =
        sortPrice.value;

    filteredFoods =
        filteredFoods.filter(function (food) {

            return food.name
                .toLowerCase()
                .includes(searchValue);

        });

    if (categoryValue !== "All") {

        filteredFoods =
            filteredFoods.filter(function (food) {

                return food.category === categoryValue;

            });

    }

    if (sortValue === "low") {

        filteredFoods.sort(function (a, b) {

            return a.price - b.price;

        });

    }

    if (sortValue === "high") {

        filteredFoods.sort(function (a, b) {

            return b.price - a.price;

        });

    }

    renderFoods(filteredFoods);
}

function createOrderTracker() {

    let totalOrders = 0;

    let totalRevenue = 0;

    let orderedItems = {};

    return {

        placeOrder(cart, amount) {

            totalOrders++;

            totalRevenue += amount;

            cart.forEach(function (item) {

                if (orderedItems[item.name]) {

                    orderedItems[item.name] += item.quantity;

                } else {

                    orderedItems[item.name] = item.quantity;

                }

            });

            updateDashboard();
        },

        getData() {

            return {
                totalOrders,
                totalRevenue,
                orderedItems
            };

        }
    };
}

const orderTracker = createOrderTracker();

function updateDashboard() {

    const data = orderTracker.getData();

    document.getElementById("totalOrders")
        .innerText = data.totalOrders;

    document.getElementById("totalRevenue")
        .innerText = data.totalRevenue.toFixed(2);

    let mostOrdered = "None";

    let maxCount = 0;

    for (let item in data.orderedItems) {

        if (data.orderedItems[item] > maxCount) {

            maxCount = data.orderedItems[item];

            mostOrdered = item;

        }

    }

    document.getElementById("mostOrdered")
        .innerText = mostOrdered;
}

const orderForm = document.getElementById("orderForm");

orderForm.addEventListener("submit", function (event) {

    event.preventDefault();

    let valid = true;

    const customerName =
        document.getElementById("customerName")
            .value
            .trim();

    const phoneNumber =
        document.getElementById("phoneNumber")
            .value
            .trim();

    const address =
        document.getElementById("address")
            .value
            .trim();

    const paymentMethod =
        document.getElementById("paymentMethod")
            .value;

    document.getElementById("nameError").innerText = "";
    document.getElementById("phoneError").innerText = "";
    document.getElementById("addressError").innerText = "";
    document.getElementById("paymentError").innerText = "";

    if (customerName === "") {

        document.getElementById("nameError")
            .innerText = "Name Is Required";

        valid = false;
    }

    if (!/^\d{10}$/.test(phoneNumber)) {

        document.getElementById("phoneError")
            .innerText = "Enter Valid 10 Digit Number";

        valid = false;
    }

    if (address === "") {

        document.getElementById("addressError")
            .innerText = "Address Is Required";

        valid = false;
    }

    if (paymentMethod === "") {

        document.getElementById("paymentError")
            .innerText = "Select Payment Method";

        valid = false;
    }

    if (cartManager.getCart().length === 0) {

        showToast("Cart Is Empty");

        valid = false;
    }

    if (valid) {

        const finalAmount =
            parseFloat(finalAmountElement.innerText);

        orderTracker.placeOrder(
            cartManager.getCart(),
            finalAmount
        );

        saveOrderHistory({
            customerName,
            phoneNumber,
            address,
            paymentMethod,
            total: finalAmount
        });

        showToast("Order Placed Successfully");

        orderForm.reset();

        discountAmount = 0;

        cartManager.clearCart();

        updateBill();
    }

});

function saveOrderHistory(order) {

    let history =
        JSON.parse(localStorage.getItem("orderHistory")) || [];

    history.push(order);

    localStorage.setItem(
        "orderHistory",
        JSON.stringify(history)
    );

    renderOrderHistory();
}

function renderOrderHistory() {

    const orderHistoryDiv =
        document.getElementById("orderHistory");

    const history =
        JSON.parse(localStorage.getItem("orderHistory")) || [];

    orderHistoryDiv.innerHTML = "";

    history.map(function (order) {

        const div = document.createElement("div");

        div.classList.add("cart-item");

        div.innerHTML = `
            <h3>${order.customerName}</h3>

            <p>Phone: ${order.phoneNumber}</p>

            <p>Address: ${order.address}</p>

            <p>Payment: ${order.paymentMethod}</p>

            <p>Total: ₹${order.total}</p>
        `;

        orderHistoryDiv.appendChild(div);

    });

}

document.getElementById("darkModeBtn")
    .addEventListener("click", function () {

        document.body.classList.toggle("dark-mode");

        localStorage.setItem(
            "darkMode",
            document.body.classList.contains("dark-mode")
        );

    });

function loadTheme() {

    const darkMode =
        localStorage.getItem("darkMode");

    if (darkMode === "true") {

        document.body.classList.add("dark-mode");

    }

}

renderFoods(foodItems);

renderCart();

renderOrderHistory();

loadTheme();