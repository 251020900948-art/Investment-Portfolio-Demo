document.addEventListener('DOMContentLoaded', () => {
  const money = value => new Intl.NumberFormat('vi-VN').format(value) + ' ₫';

  // Biểu đồ hiệu suất danh mục (dữ liệu minh họa).
  const performanceCanvas = document.getElementById('performanceChart');
  if (performanceCanvas && window.Chart) {
    new Chart(performanceCanvas, {
      type: 'line',
      data: {
        labels: ['Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11'],
        datasets: [
          { label: 'Danh mục của tôi', data: [1080, 1115, 1095, 1160, 1202, 1284], borderColor: '#4778ed', backgroundColor: 'rgba(71,120,237,.10)', fill: true, tension: .38, borderWidth: 2, pointRadius: 0, pointHoverRadius: 5 },
          { label: 'VN-Index', data: [1080, 1090, 1105, 1120, 1135, 1150], borderColor: '#c8d0dc', backgroundColor: 'transparent', fill: false, tension: .38, borderWidth: 1.5, pointRadius: 0, pointHoverRadius: 4 }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false, callbacks: { label: context => context.dataset.label + ': ' + context.parsed.y.toLocaleString('vi-VN') + ' triệu ₫' } } }, interaction: { mode: 'index', intersect: false }, scales: { x: { grid: { display: false }, border: { display: false }, ticks: { color: '#9aa4b3', font: { family: 'DM Sans', size: 9 } } }, y: { min: 1000, max: 1350, grid: { color: '#f0f2f6', drawBorder: false }, border: { display: false }, ticks: { color: '#9aa4b3', font: { size: 9 }, callback: value => value.toLocaleString('vi-VN') + 'tr' } } } }
    });
  }

  const allocationCanvas = document.getElementById('allocationChart');
  if (allocationCanvas && window.Chart) {
    new Chart(allocationCanvas, { type: 'doughnut', data: { labels: ['Cổ phiếu', 'Quỹ ETF', 'Tiền mặt', 'Trái phiếu'], datasets: [{ data: [45, 25, 20, 10], backgroundColor: ['#4778ed', '#9c86e7', '#efbd63', '#58b7a0'], borderWidth: 0, hoverOffset: 5 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: '76%', plugins: { legend: { display: false }, tooltip: { callbacks: { label: context => context.label + ': ' + context.raw + '%' } } } } });
  }

  // Tìm kiếm khoản đầu tư theo tên.
  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLocaleLowerCase('vi');
    document.querySelectorAll('#holdingsBody tr').forEach(row => {
      row.hidden = !row.dataset.name.toLocaleLowerCase('vi').includes(query);
    });
  });

  // Thêm một khoản đầu tư mới và lưu dữ liệu vào localStorage.
  const dialog = document.getElementById('investmentDialog');
  const form = document.getElementById('investmentForm');
  document.getElementById('addInvestmentBtn').addEventListener('click', () => dialog.showModal());
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const asset = String(data.get('asset')).trim();
    const ticker = String(data.get('ticker')).trim();
    const quantity = Number(data.get('quantity'));
    const price = Number(data.get('price'));
    if (!asset || !ticker || !Number.isFinite(quantity) || !Number.isFinite(price) || quantity <= 0 || price <= 0) return;
    const value = quantity * price;
    const row = document.createElement('tr');
    row.dataset.name = asset;
    const cell = document.createElement('td');
    const wrapper = document.createElement('div');
    wrapper.className = 'asset-cell';
    const logo = document.createElement('span');
    logo.className = 'asset-logo logo-etf';
    logo.textContent = asset.charAt(0).toUpperCase();
    const details = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = asset;
    const sub = document.createElement('small');
    sub.textContent = ticker;
    details.append(name, sub);
    wrapper.append(logo, details);
    cell.append(wrapper);
    const qtyCell = document.createElement('td'); qtyCell.textContent = quantity.toLocaleString('vi-VN');
    const priceCell = document.createElement('td'); priceCell.textContent = money(price);
    const valueCell = document.createElement('td'); valueCell.className = 'value-cell'; valueCell.textContent = money(value);
    const gainCell = document.createElement('td'); const badge = document.createElement('span'); badge.className = 'gain-pill'; badge.textContent = 'Mới'; gainCell.append(badge);
    const moreCell = document.createElement('td'); moreCell.textContent = '•••';
    row.append(cell, qtyCell, priceCell, valueCell, gainCell, moreCell);
    document.getElementById('holdingsBody').prepend(row);
    const stored = JSON.parse(localStorage.getItem('mywealth-holdings') || '[]');
    stored.push({ asset, ticker, quantity, price, value });
    localStorage.setItem('mywealth-holdings', JSON.stringify(stored));
    updateCount();
    form.reset();
    dialog.close();
  });

  function updateCount() {
    const count = document.querySelectorAll('#holdingsBody tr').length;
    document.getElementById('holdingCount').textContent = String(count + 3).padStart(2, '0');
    document.getElementById('tableCount').textContent = 'Hiển thị ' + count + ' khoản đầu tư mẫu';
  }

  // Khôi phục các khoản đầu tư đã thêm ở lần truy cập trước.
  try {
    const savedHoldings = JSON.parse(localStorage.getItem('mywealth-holdings') || '[]');
    if (Array.isArray(savedHoldings)) {
      savedHoldings.forEach(item => {
        if (!item || typeof item.asset !== 'string' || !Number.isFinite(Number(item.quantity)) || !Number.isFinite(Number(item.price))) return;
        const row = document.createElement('tr');
        row.dataset.name = item.asset;
        const assetCell = document.createElement('td');
        const wrapper = document.createElement('div'); wrapper.className = 'asset-cell';
        const logo = document.createElement('span'); logo.className = 'asset-logo logo-etf'; logo.textContent = item.asset.charAt(0).toUpperCase();
        const details = document.createElement('div');
        const name = document.createElement('strong'); name.textContent = item.asset;
        const ticker = document.createElement('small'); ticker.textContent = String(item.ticker || '');
        details.append(name, ticker); wrapper.append(logo, details); assetCell.append(wrapper);
        const quantityCell = document.createElement('td'); quantityCell.textContent = Number(item.quantity).toLocaleString('vi-VN');
        const priceCell = document.createElement('td'); priceCell.textContent = money(Number(item.price));
        const valueCell = document.createElement('td'); valueCell.className = 'value-cell'; valueCell.textContent = money(Number(item.quantity) * Number(item.price));
        const badgeCell = document.createElement('td'); const badge = document.createElement('span'); badge.className = 'gain-pill'; badge.textContent = 'Đã lưu'; badgeCell.append(badge);
        const moreCell = document.createElement('td'); moreCell.textContent = '•••';
        row.append(assetCell, quantityCell, priceCell, valueCell, badgeCell, moreCell);
        document.getElementById('holdingsBody').prepend(row);
      });
      if (savedHoldings.length) updateCount();
    }
  } catch (error) {
    console.warn('Không thể khôi phục danh mục đã lưu:', error);
  }

  // Xuất danh mục đang hiển thị thành CSV, mở được bằng Excel.
  document.getElementById('exportBtn').addEventListener('click', () => {
    const rows = [['Tên tài sản', 'Số lượng', 'Giá hiện tại', 'Giá trị']];
    document.querySelectorAll('#holdingsBody tr:not([hidden])').forEach(row => {
      const cells = row.querySelectorAll('td');
      rows.push([row.dataset.name, cells[1].textContent.trim(), cells[2].textContent.trim(), cells[3].textContent.trim()]);
    });
    const csv = '\uFEFF' + rows.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\n');
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    link.href = url; link.download = 'mywealth-portfolio.csv'; link.click();
    URL.revokeObjectURL(url);
  });

  // Menu điều hướng dành cho màn hình nhỏ.
  const sidebar = document.getElementById('sidebar');
  document.getElementById('menuToggle').addEventListener('click', () => sidebar.classList.toggle('open'));
  document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => sidebar.classList.remove('open')));
});