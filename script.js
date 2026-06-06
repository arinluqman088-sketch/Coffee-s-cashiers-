const defaultProducts = [
      { id: 1, name: "Espresso", price: 2000, category: "coffee", emoji: "☕" },
      { id: 2, name: "Americano", price: 2500, category: "coffee", emoji: "☕" },
      { id: 3, name: "Latte", price: 3500, category: "coffee", emoji: "🥛" },
      { id: 4, name: "Cappuccino", price: 3500, category: "coffee", emoji: "☕" },
      { id: 5, name: "Kurdish Tea", price: 1000, category: "tea", emoji: "🫖" },
      { id: 6, name: "Green Tea", price: 1500, category: "tea", emoji: "🍵" },
      { id: 7, name: "Iced Coffee", price: 4000, category: "cold", emoji: "🧊" },
      { id: 8, name: "Lemonade", price: 3000, category: "cold", emoji: "🍋" },
      { id: 9, name: "Cheesecake", price: 4000, category: "dessert", emoji: "🍰" },
      { id: 10, name: "Chocolate Cake", price: 3500, category: "dessert", emoji: "🍫" },
      { id: 11, name: "Burger", price: 6000, category: "food", emoji: "🍔" },
      { id: 12, name: "Pizza Slice", price: 5000, category: "food", emoji: "🍕" }
    ];

    let products = JSON.parse(localStorage.getItem("cafe_products")) || defaultProducts;
    let cart = [];

    function formatMoney(num) {
      return Number(num).toLocaleString() + " د.ع";
    }

    function login() {
      const user = document.getElementById("username").value.trim();
      const pass = document.getElementById("password").value.trim();
      const savedUser = localStorage.getItem("cafe_user") || "admin";
      const savedPass = localStorage.getItem("cafe_pass") || "1234";

      if (user === savedUser && pass === savedPass) {
        document.getElementById("loginPage").classList.add("hidden");
        document.getElementById("app").classList.remove("hidden");
        renderMenu();
        renderCart();
        renderSales();
      } else {
        document.getElementById("loginError").innerText = "ناوی بەکارهێنەر یان پاسۆرد هەڵەیە";
      }
    }

    function logout() {
      document.getElementById("app").classList.add("hidden");
      document.getElementById("loginPage").classList.remove("hidden");
      document.getElementById("username").value = "";
      document.getElementById("password").value = "";
    }

    function changePassword() {
      const oldPass = prompt("پاسۆردی کۆن بنووسە:");
      const savedPass = localStorage.getItem("cafe_pass") || "1234";
      if (oldPass !== savedPass) {
        alert("پاسۆردی کۆن هەڵەیە");
        return;
      }
      const newPass = prompt("پاسۆردی نوێ بنووسە:");
      if (!newPass || newPass.length < 4) {
        alert("پاسۆرد نابێت لە 4 پیت کەمتر بێت");
        return;
      }
      localStorage.setItem("cafe_pass", newPass);
      alert("پاسۆرد بە سەرکەوتوویی گۆڕا");
    }

    function renderMenu() {
      const grid = document.getElementById("menuGrid");
      const search = document.getElementById("searchInput").value.toLowerCase();
      const cat = document.getElementById("categoryFilter").value;
      grid.innerHTML = "";

      products
        .filter(p => cat === "all" || p.category === cat)
        .filter(p => p.name.toLowerCase().includes(search))
        .forEach(product => {
          const div = document.createElement("div");
          div.className = "product";
          div.onclick = () => addToCart(product.id);
          div.innerHTML = `
            <button class="delete-product" onclick="event.stopPropagation(); deleteProduct(${product.id})">×</button>
            <div class="emoji">${product.emoji}</div>
            <h4>${product.name}</h4>
            <p>${formatMoney(product.price)}</p>
          `;
          grid.appendChild(div);
        });
    }

    function addToCart(id) {
      const product = products.find(p => p.id === id);
      const existing = cart.find(item => item.id === id);
      if (existing) existing.qty++;
      else cart.push({ ...product, qty: 1 });
      renderCart();
    }

    function renderCart() {
      const box = document.getElementById("cartItems");
      box.innerHTML = "";
      let subtotal = 0;

      cart.forEach(item => {
        subtotal += item.price * item.qty;
        const div = document.createElement("div");
        div.className = "order-item";
        div.innerHTML = `
          <div><b>${item.name}</b><br><small>${formatMoney(item.price)}</small></div>
          <div class="qty-box">
            <button onclick="changeQty(${item.id}, -1)">-</button>
            <span>${item.qty}</span>
            <button onclick="changeQty(${item.id}, 1)">+</button>
          </div>
          <div>${formatMoney(item.price * item.qty)}</div>
          <button class="danger" onclick="removeItem(${item.id})">×</button>
        `;
        box.appendChild(div);
      });

      const discountPercent = Number(document.getElementById("discountInput").value) || 0;
      const discountAmount = subtotal * discountPercent / 100;
      const grandTotal = subtotal - discountAmount;

      document.getElementById("subtotal").innerText = formatMoney(subtotal);
      document.getElementById("discountAmount").innerText = formatMoney(discountAmount);
      document.getElementById("grandTotal").innerText = formatMoney(grandTotal);
    }

    function changeQty(id, amount) {
      const item = cart.find(i => i.id === id);
      if (!item) return;
      item.qty += amount;
      if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
      renderCart();
    }

    function removeItem(id) {
      cart = cart.filter(i => i.id !== id);
      renderCart();
    }

    function clearCart() {
      cart = [];
      document.getElementById("tableNumber").value = "";
      document.getElementById("customerName").value = "";
      document.getElementById("discountInput").value = 0;
      renderCart();
    }

    function checkout() {
      if (cart.length === 0) {
        alert("هیچ کاڵایەک زیاد نەکراوە");
        return;
      }

      const table = document.getElementById("tableNumber").value || "بێ ژمارە";
      const customer = document.getElementById("customerName").value || "کڕیار";
      const payment = document.getElementById("paymentMethod").value;
      const discountPercent = Number(document.getElementById("discountInput").value) || 0;
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      const discountAmount = subtotal * discountPercent / 100;
      const total = subtotal - discountAmount;
      const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

      const order = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        table,
        customer,
        payment,
        items: cart,
        subtotal,
        discountPercent,
        discountAmount,
        total,
        totalItems
      };

      const sales = JSON.parse(localStorage.getItem("cafe_sales")) || [];
      sales.push(order);
      localStorage.setItem("cafe_sales", JSON.stringify(sales));

      printReceipt(order);
      clearCart();
      renderSales();
    }

    function printReceipt(order) {
      const receipt = document.getElementById("receipt");
      let itemsHtml = "";
      order.items.forEach(item => {
        itemsHtml += `
          <div style="display:flex; justify-content:space-between; border-bottom:1px dashed #999; padding:5px 0;">
            <span>${item.name} × ${item.qty}</span>
            <span>${formatMoney(item.price * item.qty)}</span>
          </div>
        `;
      });

      receipt.innerHTML = `
        <div style="text-align:center;"><h2>☕ قاوەخانە</h2><p>پسوڵەی فرۆشتن</p></div>
        <hr>
        <p><b>کات:</b> ${order.time}</p>
        <p><b>بەروار:</b> ${order.date}</p>
        <p><b>مێز:</b> ${order.table}</p>
        <p><b>کڕیار:</b> ${order.customer}</p>
        <p><b>پارەدان:</b> ${order.payment}</p>
        <hr>
        ${itemsHtml}
        <hr>
        <p style="display:flex; justify-content:space-between;"><b>کۆ:</b><span>${formatMoney(order.subtotal)}</span></p>
        <p style="display:flex; justify-content:space-between;"><b>داشکاندن:</b><span>${formatMoney(order.discountAmount)}</span></p>
        <h3 style="display:flex; justify-content:space-between;"><span>کۆی گشتی:</span><span>${formatMoney(order.total)}</span></h3>
        <hr>
        <p style="text-align:center;">سوپاس بۆ سەردانتان ❤️</p>
      `;

      window.print();
    }

    function renderSales() {
      const sales = JSON.parse(localStorage.getItem("cafe_sales")) || [];
      const today = new Date().toLocaleDateString();
      const todaySales = sales.filter(s => s.date === today);
      const total = todaySales.reduce((sum, s) => sum + s.total, 0);
      const orders = todaySales.length;
      const items = todaySales.reduce((sum, s) => sum + s.totalItems, 0);

      document.getElementById("todayTotal").innerText = formatMoney(total);
      document.getElementById("todayOrders").innerText = orders;
      document.getElementById("todayItems").innerText = items;

      const body = document.getElementById("salesBody");
      body.innerHTML = "";
      todaySales.slice().reverse().forEach(sale => {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td>${sale.time}</td><td>${sale.table}</td><td>${sale.payment}</td><td>${formatMoney(sale.total)}</td>`;
        body.appendChild(tr);
      });
    }

    function addNewProduct() {
      const name = document.getElementById("newName").value.trim();
      const price = Number(document.getElementById("newPrice").value);
      const category = document.getElementById("newCategory").value;
      const emoji = document.getElementById("newEmoji").value.trim() || "☕";

      if (!name || !price) {
        alert("تکایە ناو و نرخ بنووسە");
        return;
      }

      const product = { id: Date.now(), name, price, category, emoji };
      products.push(product);
      localStorage.setItem("cafe_products", JSON.stringify(products));

      document.getElementById("newName").value = "";
      document.getElementById("newPrice").value = "";
      document.getElementById("newEmoji").value = "";
      renderMenu();
    }

    function deleteProduct(id) {
      const ok = confirm("دڵنیایت ئەم کاڵایە بسڕیتەوە؟");
      if (!ok) return;
      products = products.filter(p => p.id !== id);
      localStorage.setItem("cafe_products", JSON.stringify(products));
      renderMenu();
    }

    function resetProducts() {
      const ok = confirm("دڵنیایت مینیو بگەڕێتەوە بۆ بنەڕەت؟");
      if (!ok) return;
      products = defaultProducts;
      localStorage.setItem("cafe_products", JSON.stringify(products));
      renderMenu();
    }