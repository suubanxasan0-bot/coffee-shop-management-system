let products = JSON.parse(localStorage.getItem("products")) || [
  {name:"Espresso", price:2.50, stock:50},
  {name:"Cappuccino", price:3.50, stock:40},
  {name:"Latte", price:3.80, stock:35},
  {name:"Americano", price:3.00, stock:40},
  {name:"Tea", price:2.00, stock:30},
  {name:"Chocolate Cake", price:4.00, stock:20}
];

let orders = JSON.parse(localStorage.getItem("orders")) || [];
let customers = JSON.parse(localStorage.getItem("customers")) || [];
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

function save() {
  localStorage.setItem("products", JSON.stringify(products));
  localStorage.setItem("orders", JSON.stringify(orders));
  localStorage.setItem("customers", JSON.stringify(customers));
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function money(value) {
  return "£" + Number(value).toFixed(2);
}

function showPage(page) {
  document.getElementById("pageTitle").textContent = page;
  let content = document.getElementById("content");

  if (page === "Dashboard") {
    content.innerHTML = `
      <div class="cards">
        <div class="card">
          <h3>Total Products</h3>
          <p>${products.length}</p>
        </div>
        <div class="card">
          <h3>Total Orders</h3>
          <p>${orders.length}</p>
        </div>
        <div class="card">
          <h3>Customers</h3>
          <p>${customers.length}</p>
        </div>
        <div class="card">
          <h3>Total Sales</h3>
          <p>${money(totalSales())}</p>
        </div>
      </div>
      <div class="panel">
        <h2>Welcome to Coffee House ☕</h2>
        <p>Manage your coffee shop from one place.</p>
      </div>`;
  }

  else if (page === "Products") {
    content.innerHTML = `
      <div class="panel">
        <h2>Add New Product</h2>
        <input id="pname" placeholder="Product name">
        <input id="pprice" type="number" min="0.01" step="0.01" placeholder="Price">
        <input id="pstock" type="number" min="0" placeholder="Stock">
        <button onclick="addProduct()">Add Product</button>
        <div id="productList"></div>
      </div>`;
    renderProducts();
  }

  else if (page === "Orders") {
    content.innerHTML = `
      <div class="panel">
        <h2>Create New Order</h2>
        <input id="orderCustomer" placeholder="Customer name">
        <select id="orderProduct">
          ${products.map((p,i) =>
            `<option value="${i}">${p.name} - ${money(p.price)}</option>`
          ).join("")}
        </select>
        <input id="orderQty" type="number" min="1" value="1">
        <button onclick="addOrder()">Place Order</button>
        <div id="orderList"></div>
      </div>`;
    renderOrders();
  }

  else if (page === "Customers") {
    content.innerHTML = `
      <div class="panel">
        <h2>Add Customer</h2>
        <input id="cname" placeholder="Customer name">
        <input id="cphone" placeholder="Phone number">
        <button onclick="addCustomer()">Save Customer</button>
        <div id="customerList"></div>
      </div>`;
    renderCustomers();
  }

  else if (page === "Expenses") {
    content.innerHTML = `
      <div class="panel">
        <h2>Add Expense</h2>
        <input id="expenseName" placeholder="Expense name">
        <input id="expenseAmount" type="number" min="0.01" step="0.01" placeholder="Amount (£)">
        <button onclick="addExpense()">Save Expense</button>
        <h3>Total Expenses: ${money(totalExpenses())}</h3>
        <div id="expenseList"></div>
      </div>`;
    renderExpenses();
  }

  else if (page === "Categories") {
    content.innerHTML = `
      <div class="panel">
        <h2>Product Categories</h2>
        <p>☕ Coffee</p>
        <p>🍵 Tea</p>
        <p>🥤 Cold Drinks</p>
        <p>🍰 Cakes</p>
        <p>🥪 Snacks</p>
      </div>`;
  }

  else if (page === "Payments") {
    content.innerHTML = `
      <div class="panel">
        <h2>Payments Summary</h2>
        <h3>Total Sales: ${money(totalSales())}</h3>
        <p>Payments are recorded through orders.</p>
      </div>`;
  }

  else if (page === "Reports") {
    content.innerHTML = `
      <div class="panel">
        <h2>Sales Report</h2>
        <h3>Total Orders: ${orders.length}</h3>
        <h3>Total Sales: ${money(totalSales())}</h3>
        <h3>Total Expenses: ${money(totalExpenses())}</h3>
        <h3>Estimated Balance: ${money(totalSales()-totalExpenses())}</h3>
        <button onclick="window.print()">Print Report</button>
      </div>`;
  }

  else if (page === "Inventory") {
    content.innerHTML = `
      <div class="panel">
        <h2>Inventory Management</h2>
        <div id="productList"></div>
      </div>`;
    renderProducts();
  }

  else {
    content.innerHTML = `
      <div class="panel">
        <h2>${page}</h2>
        <p>This section is ready for further development.</p>
      </div>`;
  }
}

function addProduct() {
  let name = document.getElementById("pname").value.trim();
  let price = Number(document.getElementById("pprice").value);
  let stock = Number(document.getElementById("pstock").value);

  if (!name || price <= 0 || !Number.isFinite(price) ||
      !Number.isInteger(stock) || stock < 0) {
    alert("Enter valid product details");
    return;
  }

  products.push({name, price, stock});
  save();
  showPage("Products");
}

function renderProducts() {
  document.getElementById("productList").innerHTML = `
    <table>
      <tr><th>Product</th><th>Price</th><th>Stock</th></tr>
      ${products.map(p => `
        <tr>
          <td>${safe(p.name)}</td>
          <td>${money(p.price)}</td>
          <td>${p.stock}</td>
        </tr>`).join("")}
    </table>`;
}

function addOrder() {
  let customer = document.getElementById("orderCustomer").value.trim();
  let index = Number(document.getElementById("orderProduct").value);
  let qty = Number(document.getElementById("orderQty").value);
  let product = products[index];

  if (!customer || !product || !Number.isInteger(qty) ||
      qty < 1 || qty > product.stock) {
    alert("Check customer, product and available stock");
    return;
  }

  let total = product.price * qty;
  product.stock -= qty;

  orders.push({
    customer,
    product: product.name,
    qty,
    total,
    date: new Date().toLocaleDateString()
  });

  save();
  showPage("Orders");
}

function renderOrders() {
  document.getElementById("orderList").innerHTML = `
    <table>
      <tr><th>Customer</th><th>Product</th><th>Qty</th><th>Total</th><th>Date</th></tr>
      ${orders.map(o => `
        <tr>
          <td>${safe(o.customer)}</td>
          <td>${safe(o.product)}</td>
          <td>${o.qty}</td>
          <td>${money(o.total)}</td>
          <td>${safe(o.date)}</td>
        </tr>`).join("")}
    </table>`;
}

function addCustomer() {
  let name = document.getElementById("cname").value.trim();
  let phone = document.getElementById("cphone").value.trim();

  if (!name) return alert("Enter customer name");

  customers.push({name, phone});
  save();
  showPage("Customers");
}

function renderCustomers() {
  document.getElementById("customerList").innerHTML = `
    <table>
      <tr><th>Name</th><th>Phone</th></tr>
      ${customers.map(c => `
        <tr><td>${safe(c.name)}</td><td>${safe(c.phone)}</td></tr>
      `).join("")}
    </table>`;
}

function addExpense() {
  let name = document.getElementById("expenseName").value.trim();
  let amount = Number(document.getElementById("expenseAmount").value);

  if (!name || !Number.isFinite(amount) || amount <= 0) {
    return alert("Enter valid expense details");
  }

  expenses.push({name, amount});
  save();
  showPage("Expenses");
}

function renderExpenses() {
  document.getElementById("expenseList").innerHTML = `
    <table>
      <tr><th>Expense</th><th>Amount</th></tr>
      ${expenses.map(e => `
        <tr><td>${safe(e.name)}</td><td>${money(e.amount)}</td></tr>
      `).join("")}
    </table>`;
}

function totalSales() {
  return orders.reduce((sum, o) => sum + Number(o.total), 0);
}

function totalExpenses() {
  return expenses.reduce((sum, e) => sum + Number(e.amount), 0);
}

function safe(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;",
    '"':"&quot;", "'":"&#39;"
  })[c]);
}

document.getElementById("today").textContent =
  new Date().toLocaleDateString();

showPage("Dashboard");