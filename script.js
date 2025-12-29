let inventory = JSON.parse(localStorage.getItem("inventory")) || [];

// Add Item
function addItem() {
  let name = document.getElementById("itemName").value;
  let category = document.getElementById("category").value;
  let buy = Number(document.getElementById("buyPrice").value);
  let sell = Number(document.getElementById("sellPrice").value);
  let qty = Number(document.getElementById("quantity").value);

  if (!name || !category || buy <= 0 || sell <= 0 || qty <= 0) {
    alert("Fill all fields");
    return;
  }

  inventory.push({ name, category, buy, sell, qty });
  localStorage.setItem("inventory", JSON.stringify(inventory));

  updateCounts();
  clearForm();
}

// Update category counts
function updateCounts() {
  let categories = ["Processor", "Laptop", "Mobile", "Printer"];

  categories.forEach(cat => {
    let total = inventory
      .filter(item => item.category === cat)
      .reduce((sum, item) => sum + item.qty, 0);

    document.getElementById(cat + "Count").innerText = total + " Items";
  });
}

// Open category (for now alert, next step page open hoga)
function openCategory(category) {
  alert("Open " + category + " items page (next step)");
}

// Clear form
function clearForm() {
  document.getElementById("itemName").value = "";
  document.getElementById("category").value = "";
  document.getElementById("buyPrice").value = "";
  document.getElementById("sellPrice").value = "";
  document.getElementById("quantity").value = "";
}

// Load counts on page load
updateCounts();

function openCategory(category) {
  window.location.href = "category.html?cat=" + category;
}
function openBilling() {
  window.location.href = "billing.html";
}
const gradients = [
  ["#667eea", "#764ba2"],
  ["#11998e", "#38ef7d"],
  ["#ff9966", "#ff5e62"],
  ["#36d1dc", "#5b86e5"],
  ["#f7971e", "#ffd200"]
];

document.querySelectorAll(".box").forEach((box, i) => {
  let g = gradients[i % gradients.length];
  box.style.background = `linear-gradient(135deg, ${g[0]}, ${g[1]})`;
});

