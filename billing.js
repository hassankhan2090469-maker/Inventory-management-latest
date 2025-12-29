document.addEventListener("DOMContentLoaded", () => {

  /* ===== LOAD DATA ===== */
  let inventory = JSON.parse(localStorage.getItem("inventory")) || [];
  let currentInvoice = JSON.parse(localStorage.getItem("currentInvoice")) || [];
  let history = JSON.parse(localStorage.getItem("invoiceHistory")) || [];

  /* ===== ELEMENTS ===== */
  const categorySelect = document.getElementById("categorySelect");
  const itemSelect = document.getElementById("itemSelect");
  const qtyInput = document.getElementById("sellQty");
  const invoiceBody = document.getElementById("invoiceItems");
  const historyBody = document.getElementById("historyBody");

  /* ===== CATEGORY → ITEM DROPDOWN ===== */
  itemSelect.innerHTML = `<option value="">Select Item</option>`;

  categorySelect.addEventListener("change", () => {
    let cat = categorySelect.value;
    itemSelect.innerHTML = `<option value="">Select Item</option>`;

    inventory.forEach((item, index) => {
      if (item.category === cat && item.qty > 0) {
        let opt = document.createElement("option");
        opt.value = index;
        opt.textContent = `${item.name} (Rs ${item.sell})`;
        itemSelect.appendChild(opt);
      }
    });
  });

  /* ===== RENDER CURRENT INVOICE ===== */
  function renderInvoice() {
    invoiceBody.innerHTML = "";
    currentInvoice.forEach((item, i) => {
      let total = item.price * item.qty;
      invoiceBody.innerHTML += `
        <tr>
          <td>${item.name}</td>
          <td>${item.price}</td>
          <td>${item.qty}</td>
          <td>${total}</td>
          <td>
            <button onclick="removeItem(${i})">X</button>
          </td>
        </tr>
      `;
    });
  }

  /* ===== ADD ITEM TO INVOICE ===== */
  window.addItem = function () {
    let index = itemSelect.value;
    let qty = Number(qtyInput.value);

    if (categorySelect.value === "" || index === "" || qty <= 0) {
      alert("Select category, item and quantity");
      return;
    }

    if (inventory[index].qty < qty) {
      alert("Not enough stock");
      return;
    }

    inventory[index].qty -= qty;

    currentInvoice.push({
      name: inventory[index].name,
      price: inventory[index].sell,
      qty: qty
    });

    localStorage.setItem("inventory", JSON.stringify(inventory));
    localStorage.setItem("currentInvoice", JSON.stringify(currentInvoice));

    qtyInput.value = "";
    renderInvoice();
  };

  /* ===== REMOVE ITEM ===== */
  window.removeItem = function (i) {
    let item = currentInvoice[i];
    let invIndex = inventory.findIndex(x => x.name === item.name);

    if (invIndex !== -1) {
      inventory[invIndex].qty += item.qty;
    }

    currentInvoice.splice(i, 1);

    localStorage.setItem("inventory", JSON.stringify(inventory));
    localStorage.setItem("currentInvoice", JSON.stringify(currentInvoice));

    renderInvoice();
  };

  /* ===== GENERATE PDF ===== */
  window.generatePDF = function () {
  if (currentInvoice.length === 0) {
    alert("No items in invoice");
    return;
  }

  const { jsPDF } = window.jspdf;
  let doc = new jsPDF();

  let name = custName.value;
  let phone = custPhone.value;
  let date = new Date().toLocaleString();

  // ===== HEADER =====
  doc.setFontSize(18);
  doc.text("INVOICE", 105, 15, { align: "center" });

  doc.setFontSize(10);
  doc.text(`Date: ${date}`, 150, 25);

  doc.text(`Customer: ${name}`, 14, 30);
  doc.text(`Phone: ${phone}`, 14, 36);

  // ===== TABLE DATA =====
  let tableData = [];
  let grandTotal = 0;

  currentInvoice.forEach(item => {
    let total = item.price * item.qty;
    grandTotal += total;

    tableData.push([
      item.name,
      item.price,
      item.qty,
      total
    ]);
  });

  // ===== TABLE =====
  doc.autoTable({
    startY: 45,
    head: [["Item", "Price", "Qty", "Total"]],
    body: tableData,
    theme: "grid",
    styles: {
      halign: "center",
      fontSize: 10
    },
    headStyles: {
      fillColor: [41, 128, 185]
    }
  });

  // ===== GRAND TOTAL =====
  let finalY = doc.lastAutoTable.finalY + 10;
  doc.setFontSize(12);
  doc.text(`Grand Total: Rs ${grandTotal}`, 140, finalY);

  doc.save(`invoice_${name}.pdf`);

  // ===== SAVE HISTORY =====
  history.push({
    date,
    customer: name,
    phone,
    items: currentInvoice,
    total: grandTotal
  });

  localStorage.setItem("invoiceHistory", JSON.stringify(history));
  localStorage.removeItem("currentInvoice");

  location.reload();
};

  /* ===== LOAD HISTORY ===== */
  historyBody.innerHTML = "";
  history.forEach((h, i) => {
    historyBody.innerHTML += `
      <tr>
        <td>${h.date}</td>
        <td>${h.customer}</td>
        <td>${h.total}</td>
        <td>
          <button onclick="viewPDF(${i})">View PDF</button>
        </td>
      </tr>
    `;
  });

  /* ===== VIEW OLD PDF ===== */
  window.viewPDF = function (index) {
  const { jsPDF } = window.jspdf;
  let doc = new jsPDF();

  let inv = history[index];

  doc.setFontSize(18);
  doc.text("INVOICE", 105, 15, { align: "center" });

  doc.setFontSize(10);
  doc.text(`Date: ${inv.date}`, 150, 25);
  doc.text(`Customer: ${inv.customer}`, 14, 30);
  doc.text(`Phone: ${inv.phone}`, 14, 36);

  let rows = inv.items.map(item => [
    item.name,
    item.price,
    item.qty,
    item.price * item.qty
  ]);

  doc.autoTable({
    startY: 45,
    head: [["Item", "Price", "Qty", "Total"]],
    body: rows,
    theme: "grid",
    headStyles: { fillColor: [41, 128, 185] }
  });

  let y = doc.lastAutoTable.finalY + 10;
  doc.text(`Grand Total: Rs ${inv.total}`, 140, y);

  doc.save(`invoice_${inv.customer}_${index}.pdf`);
};

  renderInvoice();
});
