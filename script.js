const initialProducts = [
  {
    id: 1,
    name: "Valentino Born in Roma Intense",
    imgSrc: "./imgs/valentino.jpg",
    imgAlt: "Valentino perfume bottle",
    description:
      "Rich and warm evening fragrance blending deep amber notes with aromatic spices and a bold woody finish.",
    priceCents: 9499,
  },
  {
    id: 2,
    name: "Adidas Samba Classic",
    imgSrc: "./imgs/adidas.jpg",
    imgAlt: "Adidas Samba sneakers",
    description:
      "Timeless low-top sneakers with white leather, green accents, and a durable gum sole for everyday comfort.",
    priceCents: 10999,
  },
  {
    id: 3,
    name: "AirPods Max",
    imgSrc: "./imgs/airpod max.jpg",
    imgAlt: "AirPods Max headphones",
    description:
      "Over-ear wireless headphones with active noise cancellation, breathable knit mesh, and rich studio sound.",
    priceCents: 47900,
  },
  {
    id: 4,
    name: "AirPods Pro",
    imgSrc: "./imgs/airpod.jpg",
    imgAlt: "AirPods Pro earbuds",
    description:
      "Compact wireless earbuds featuring smart noise control, clear call quality, and a pocket-friendly charging case.",
    priceCents: 22900,
  },
  {
    id: 5,
    name: "Fast Detangling Hair Balm",
    imgSrc: "./imgs/fast.jpg",
    imgAlt: "Fast detangling styling care bottle",
    description:
      "Lightweight conditioning care designed to smooth tangles, soften hair strands, and make daily styling easier.",
    priceCents: 2450,
  },
  {
    id: 6,
    name: "iPhone Pro",
    imgSrc: "./imgs/iphone.jpg",
    imgAlt: "Smartphone with triple camera system",
    description:
      "Sleek smartphone equipped with a multi-lens camera system, sharp display, and fast everyday performance.",
    priceCents: 109900,
  },
  {
    id: 7,
    name: "MacBook Pro Laptop",
    imgSrc: "./imgs/laptop.jpg",
    imgAlt: "Silver aluminum laptop",
    description:
      "Slim aluminum notebook built for smooth multitasking, creative workflows, and reliable battery life on the go.",
    priceCents: 149900,
  },
  {
    id: 8,
    name: "Wireless Magic Mouse",
    imgSrc: "./imgs/maus.jpg",
    imgAlt: "Wireless white computer mouse",
    description:
      "Minimalist wireless mouse with a smooth touch surface and low-profile shape for clean desk setups.",
    priceCents: 7900,
  },
  {
    id: 9,
    name: "Nivea Night Cream",
    imgSrc: "./imgs/nivea.jpg",
    imgAlt: "Nivea Night cream jar",
    description:
      "Nourishing overnight moisturizer formulated to replenish skin hydration and leave a soft feel by morning.",
    priceCents: 899,
  },
  {
    id: 10,
    name: "Olaplex No. 3 Hair Perfector",
    imgSrc: "./imgs/olaplex.jpg",
    imgAlt: "Olaplex No. 3 hair treatment bottle",
    description:
      "Weekly pre-shampoo hair treatment that helps strengthen bonds, reduce breakage, and restore shine.",
    priceCents: 2999,
  },
];

const uiElements = {
  productsList: document.getElementById("productList"),
  basketList: document.getElementById("basketList"),
  clearButton: document.getElementById("clearBasket"),
  checkoutButton: document.getElementById("checkout"),
  basketTotal: document.getElementById("basketTotal"),
};

function openShopDatabase(products) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("shop_db", 2);

    request.onupgradeneeded = (event) => {
      const db = request.result;

      if (event.oldVersion === 0) {
        const productStore = db.createObjectStore("products", {
          keyPath: "id",
        });

        for (const product of products) {
          productStore.add(product);
        }
      }

      if (event.oldVersion < 2) {
        db.createObjectStore("basketItems", {
          keyPath: "productId",
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function getAllProducts(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("products", "readonly");
    const store = transaction.objectStore("products");
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function getAllBasketItems(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("basketItems", "readonly");
    const store = transaction.objectStore("basketItems");
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function createProductArticle(product) {
  const productArticle = document.createElement("article");
  productArticle.classList.add("product-item");

  const productName = document.createElement("h3");
  productName.textContent = product.name;

  const productImg = document.createElement("img");
  productImg.classList.add("product-image");
  productImg.src = product.imgSrc;
  productImg.alt = product.imgAlt;

  const productDescription = document.createElement("p");
  productDescription.classList.add("muted");
  productDescription.textContent = product.description;

  const productFooter = document.createElement("footer");
  productFooter.classList.add("product-footer");

  const productSpanPrice = document.createElement("span");
  productSpanPrice.classList.add("product-price");

  const productSpanLogo = document.createElement("span");
  productSpanLogo.classList.add("price-logo");
  productSpanLogo.textContent = "🏷️";

  const priceText = (product.priceCents / 100).toFixed(2) + "€";
  productSpanPrice.append(productSpanLogo, " ", priceText);

  const productButton = document.createElement("button");
  productButton.classList.add("add-buttons");
  productButton.type = "button";
  productButton.textContent = "Add to Basket";
  productButton.dataset.productId = product.id;

  productFooter.append(productSpanPrice, productButton);
  productArticle.append(
    productName,
    productImg,
    productDescription,
    productFooter,
  );

  return productArticle;
}

/* add to basket */
function addToBasket(db, productId) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("basketItems", "readwrite");
    const store = transaction.objectStore("basketItems");
    const request = store.get(productId);

    request.onsuccess = () => {
      const basketItem = request.result;

      if (basketItem) {
        basketItem.quantity += 1;
        store.put(basketItem);
      } else {
        store.add({ productId, quantity: 1 });
      }
    };

    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
  });
}

function createBasketItem(item) {
  const basketItem = document.createElement("div");
  basketItem.classList.add("basket-item");

  const basketItemInfo = document.createElement("div");
  basketItemInfo.classList.add("item-info");

  const itemName = document.createElement("h3");
  itemName.textContent = item.name;

  const itemPrice = document.createElement("p");
  itemPrice.classList.add("muted");

  const totalCents = item.priceCents * item.quantity;
  const unitPrice = (item.priceCents / 100).toFixed(2);
  const totalPrice = (totalCents / 100).toFixed(2);
  itemPrice.textContent = `${unitPrice} * ${item.quantity} = ${totalPrice}€`;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.classList.add("remove-buttons");
  removeButton.textContent = "🗑 Remove";
  removeButton.dataset.itemId = item.id;

  basketItemInfo.append(itemName, itemPrice, removeButton);

  const basketItemCount = document.createElement("div");
  basketItemCount.classList.add("item-count");

  const decreaseButton = document.createElement("button");
  decreaseButton.type = "button";
  decreaseButton.classList.add("add-buttons", "circle-button", "minus");
  decreaseButton.dataset.itemId = item.id;

  const minusIcon = document.createElement("span");
  minusIcon.classList.add("plus-icon");
  minusIcon.textContent = "−";
  decreaseButton.append(minusIcon);

  const quantity = document.createElement("span");
  quantity.textContent = item.quantity;

  const increaseButton = document.createElement("button");
  increaseButton.type = "button";
  increaseButton.classList.add("add-buttons", "circle-button", "plus");
  increaseButton.dataset.itemId = item.id;

  const plusIcon = document.createElement("span");
  plusIcon.classList.add("plus-icon");
  plusIcon.textContent = "+";
  increaseButton.append(plusIcon);

  basketItemCount.append(decreaseButton, quantity, increaseButton);
  basketItem.append(basketItemInfo, basketItemCount);

  return basketItem;
}

/* Render Products */
function renderProducts(products) {
  const productList = uiElements.productsList;
  productList.replaceChildren();

  products.forEach((product) => {
    productList.append(createProductArticle(product));
  });
}

/* Render BasketItems */
function renderBasketItems(basketItems, products) {
  const basketList = uiElements.basketList;
  basketList.replaceChildren();

  let basketTotalCents = 0;

  basketItems.forEach((basketItem) => {
    const product = products.find((p) => p.id === basketItem.productId);
    if (!product) return;

    const item = {
      id: product.id,
      name: product.name,
      priceCents: product.priceCents,
      quantity: basketItem.quantity,
    };

    basketTotalCents += item.priceCents * item.quantity;
    basketList.append(createBasketItem(item));
  });

  uiElements.basketTotal.textContent = `${(basketTotalCents / 100).toFixed(2)}€`;
}

function setupProductEvents(db, products) {
  uiElements.productsList.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-product-id]");
    if (!button) return;

    const productId = Number(button.dataset.productId);

    try {
      await addToBasket(db, productId);

      const basketItems = await getAllBasketItems(db);
      renderBasketItems(basketItems, products);
    } catch (error) {
      console.error("Could not update the basket:", error);
    }
  });
}

function clearBasket(db) {
  return new Promise((resolve, reject) => {
    const isConfirmed = confirm("Are you sure you want to clear the basket?");

    if (!isConfirmed) {
      resolve(false);
      return;
    }

    const transaction = db.transaction("basketItems", "readwrite");
    const store = transaction.objectStore("basketItems");

    transaction.oncomplete = () => resolve(true);
    transaction.onabort = () => reject(transaction.error);

    store.clear();
  });
}

function attachBasketItemActions(db, onBasketUpdated) {
  uiElements.basketList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-item-id]");
    if (!button || !uiElements.basketList.contains(button)) {
      return;
    }

    const itemId = Number(button.dataset.itemId);
    if (!Number.isInteger(itemId)) {
      return;
    }

    const isMinus = button.classList.contains("minus");
    const isPlus = button.classList.contains("plus");
    const isRemove = button.classList.contains("remove-buttons");

    if (!isMinus && !isPlus && !isRemove) {
      return;
    }

    const transaction = db.transaction("basketItems", "readwrite");
    const store = transaction.objectStore("basketItems");

    if (isRemove) {
      store.delete(itemId);
    } else {
      const getRequest = store.get(itemId);

      getRequest.onsuccess = () => {
        const item = getRequest.result;
        if (!item) {
          return;
        }

        if (isMinus) {
          if (item.quantity <= 1) {
            store.delete(itemId);
          } else {
            item.quantity -= 1;
            store.put(item);
          }
        } else if (isPlus) {
          item.quantity += 1;
          store.put(item);
        }
      };

      getRequest.onerror = () => {
        console.error("Failed to read basket item:", getRequest.error);
      };
    }

    transaction.oncomplete = () => {
      if (typeof onBasketUpdated === "function") {
        onBasketUpdated(db);
      }
    };

    transaction.onerror = () => {
      console.error("Basket transaction failed:", transaction.error);
    };
  });
}



uiElements.checkoutButton.addEventListener("click", () => {
  const isConfirmed = confirm("Are you sure you want to place this order?");

  if (!isConfirmed) {
    return;
  }

  alert("Your order has been placed successfully!");
});

async function initShop() {
  try {
    const db = await openShopDatabase(initialProducts);
    const products = await getAllProducts(db);
    const basketItems = await getAllBasketItems(db);

    renderProducts(products);
    renderBasketItems(basketItems, products);
    setupProductEvents(db, products);

    attachBasketItemActions(db, async () => {
      try {
        const updatedBasketItems = await getAllBasketItems(db);
        renderBasketItems(updatedBasketItems, products);
      } catch (error) {
        console.error("Could not refresh basket items:", error);
      }
    });

    uiElements.clearButton.addEventListener("click", async () => {
      try {
        const isCleared = await clearBasket(db);

        if (isCleared) {
          renderBasketItems([], products);
        }
      } catch (error) {
        console.error("Could not clear the basket:", error);
      }
    });
  } catch (error) {
    console.error("Could not initialize the shop:", error);
  }
}

initShop();
