let inventory = JSON.parse(localStorage.getItem("inventory")) || [];

// Get category from URL
let params = new URLSearchParams(window.location.search);
let category = params.get("cat");

document.getElementById("categoryTitle").innerText =
  category + " Items";

// Load items of selected category
let tableBody = document.getElementById("itemTableBody");

inventory.forEach((item, index) => {
  if (item.category === category) {
    let row = `
      <tr>
        <td>${item.name}</td>
        <td>${item.buy}</td>
        <td>${item.sell}</td>
        <td>${item.qty}</td>
        <td>
          <button onclick="addToInvoice(${index})">
            Add to Invoice
          </button>
        </td>
      </tr>
    `;
    tableBody.innerHTML += row;
  }
});

// Temporary function (next step me complete hoga)
function addToInvoice(index) {
  let invoice = JSON.parse(localStorage.getItem("invoice")) || [];
  let inventory = JSON.parse(localStorage.getItem("inventory")) || [];

  if (inventory[index].qty <= 0) {
    alert("Out of stock");
    return;
  }

  // reduce quantity
  inventory[index].qty -= 1;

  // add to invoice
  invoice.push({
    name: inventory[index].name,
    price: inventory[index].sell,
    qty: 1
  });

  localStorage.setItem("inventory", JSON.stringify(inventory));
  localStorage.setItem("invoice", JSON.stringify(invoice));

  alert("Item added to invoice");
  location.reload();
}
