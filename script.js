const tableBody = document.querySelector('#vendorTable tbody');
const filterBtn = document.getElementById('filterEmergency');
const showAllBtn = document.getElementById('showAll');
let allRows = [];

allRows = vendorsData.map(v => [
  v.vendor, v.category, v.amount, v.status, v.date, v.type, v.emergency, v.remarks
]);

renderTable(allRows);

function renderTable(rows) {
  tableBody.innerHTML = "";

  let totalPaid = 0, totalPending = 0, firstDatePaid = 0, endMonthPaid = 0, emergencyTotal = 0;
  const vendors = [], amounts = [], monthlyTotals = {};

  rows.forEach(r => {
    const [vendor, category, amount, status, date, type, emergency, remarks] = r;

    const tr = document.createElement('tr');
    tr.classList.add(status.toLowerCase());
    if (emergency.toLowerCase() === 'yes') tr.classList.add('emergency');

    tr.innerHTML = `
      <td>${vendor}</td>
      <td>${category}</td>
      <td>${amount}</td>
      <td>${status}</td>
      <td>${date}</td>
      <td>${type}</td>
      <td>${emergency}</td>
      <td>${remarks}</td>
    `;
    tableBody.appendChild(tr);

    const amt = parseFloat(amount);
    if (status.toLowerCase() === 'paid') totalPaid += amt;
    if (status.toLowerCase() === 'unpaid') totalPending += amt;
    if (type.toLowerCase() === '1st date') firstDatePaid += amt;
    if (type.toLowerCase() === 'end-of-month') endMonthPaid += amt;
    if (emergency.toLowerCase() === 'yes') emergencyTotal += amt;

    vendors.push(vendor);
    amounts.push(amt);

    if (date) {
      const month = new Date(date).toLocaleString('default', { month: 'short', year: 'numeric' });
      monthlyTotals[month] = (monthlyTotals[month] || 0) + amt;
    }
  });

  document.getElementById('totalPaid').textContent = totalPaid;
  document.getElementById('totalPending').textContent = totalPending;
  document.getElementById('firstDatePaid').textContent = firstDatePaid;
  document.getElementById('endMonthPaid').textContent = endMonthPaid;
  document.getElementById('emergencyTotal').textContent = emergencyTotal;

  const ctx = document.getElementById('paymentChart').getContext('2d');
  if (window.paymentChart) window.paymentChart.destroy();
  window.paymentChart = new Chart(ctx, {
    type: 'bar',
    data: { labels: vendors, datasets: [{ label: 'Vendor Payments', data: amounts, backgroundColor: 'rgba(54,162,235,0.6)' }] },
    options: { responsive: true, scales: { y: { beginAtZero: true } } }
  });

  const ctx2 = document.getElementById('monthlyChart').getContext('2d');
  if (window.monthlyChart) window.monthlyChart.destroy();
  window.monthlyChart = new Chart(ctx2, {
    type: 'line',
    data: {
      labels: Object.keys(monthlyTotals),
      datasets: [{
        label: 'Monthly Expense Trend',
        data: Object.values(monthlyTotals),
        borderColor: 'rgba(75,192,192,1)',
        fill: true,
        tension: 0.3
      }]
    }
  });
}

filterBtn.addEventListener('click', () => {
  const filtered = vendorsData.filter(v => v.emergency.toLowerCase() === 'yes');
  const rows = filtered.map(v => [v.vendor, v.category, v.amount, v.status, v.date, v.type, v.emergency, v.remarks]);
  renderTable(rows);
});

showAllBtn.addEventListener('click', () => renderTable(allRows));
