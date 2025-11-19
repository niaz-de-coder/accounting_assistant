// accounting.js
let currentOfficeId = null;
let currentOfficeName = null;
let currentYear = null;
let currentMonth = null;
let currentReportType = null;

// Load session data
window.onload = function() {
    loadSessionData();
};

async function loadSessionData() {
    try {
        const response = await fetch('get_session.php');
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('userName').innerHTML = `
                <span>👤</span>
                <span>${data.user.name}</span>
            `;
            document.getElementById('userIcon').textContent = data.user.name.charAt(0).toUpperCase();
            document.getElementById('officeName').textContent = data.office.name;
            
            // Settings
            document.getElementById('settings-office-name').textContent = data.office.name;
            document.getElementById('settings-office-username').textContent = data.office.username || 'N/A';
            document.getElementById('settings-role').textContent = data.office.role.charAt(0).toUpperCase() + data.office.role.slice(1);
            
            currentOfficeId = data.office.id;
            currentOfficeName = data.office.name;
            
            loadYears();
        } else {
            window.location.href = 'index.html';
        }
    } catch (error) {
        console.error('Error:', error);
        window.location.href = 'index.html';
    }
}

function toggleDropdown() {
    document.getElementById('dropdownMenu').classList.toggle('show');
}

window.onclick = function(event) {
    if (!event.target.matches('.user-icon')) {
        const dropdown = document.getElementById('dropdownMenu');
        if (dropdown.classList.contains('show')) {
            dropdown.classList.remove('show');
        }
    }
};

function logout() {
    fetch('logout.php')
        .then(response => response.json())
        .then(data => {
            window.location.href = 'index.html';
        });
}

function showSection(section) {
    // Update menu
    document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
    document.getElementById('menu-' + section).classList.add('active');
    
    // Update content
    document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(section + '-section').classList.add('active');
    
    if (section === 'journal') {
        loadYears();
    }
}

// Journal Entry Functions
async function loadYears() {
    try {
        const response = await fetch(`get_years.php?office_id=${currentOfficeId}`);
        const data = await response.json();
        
        const container = document.getElementById('years-list');
        updateBreadcrumb([]);
        
        if (data.success && data.years.length > 0) {
            container.innerHTML = data.years.map(year => `
                <div class="list-item">
                    <h3>${year.year_amount}</h3>
                    <div class="list-item-actions">
                        <button class="btn-secondary" onclick="openYear(${year.id}, ${year.year_amount})">Open</button>
                        <button class="btn-danger" onclick="deleteYear(${year.id})">Delete</button>
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📅</div>
                    <h3>No years created yet</h3>
                    <p>Click "Create Year" to get started</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading years:', error);
    }
}

function openCreateYearModal() {
    document.getElementById('year-amount').value = new Date().getFullYear();
    document.getElementById('createYearModal').classList.add('show');
}

async function createYear(event) {
    event.preventDefault();
    
    const yearAmount = document.getElementById('year-amount').value;
    
    try {
        const response = await fetch('create_year.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ office_id: currentOfficeId, year_amount: yearAmount })
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeModal('createYearModal');
            loadYears();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        alert('Connection error');
    }
}

async function deleteYear(yearId) {
    if (!confirm('Are you sure? This will delete all months and dates in this year.')) return;
    
    try {
        const response = await fetch('delete_year.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ year_id: yearId })
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadYears();
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        alert('Connection error');
    }
}

async function openYear(yearId, yearAmount) {
    currentYear = { id: yearId, amount: yearAmount };
    
    try {
        const response = await fetch(`get_months.php?year_id=${yearId}`);
        const data = await response.json();
        
        const container = document.getElementById('years-list');
        updateBreadcrumb([{ text: yearAmount, action: () => loadYears() }]);
        
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                       'July', 'August', 'September', 'October', 'November', 'December'];
        
        container.innerHTML = months.map((month, index) => {
            const monthData = data.months.find(m => m.month_number === (index + 1));
            return `
                <div class="list-item">
                    <h3>${month}</h3>
                    <div class="list-item-actions">
                        <button class="btn-secondary" onclick="openMonth(${monthData ? monthData.id : 0}, ${index + 1}, '${month}')">Open</button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading months:', error);
    }
}

async function openMonth(monthId, monthNumber, monthName) {
    // Create month if doesn't exist
    if (monthId === 0) {
        try {
            const response = await fetch('create_month.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    year_id: currentYear.id, 
                    month_number: monthNumber,
                    month_name: monthName
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                monthId = data.month_id;
            }
        } catch (error) {
            alert('Error creating month');
            return;
        }
    }
    
    currentMonth = { id: monthId, number: monthNumber, name: monthName };
    
    try {
        const response = await fetch(`get_dates.php?month_id=${monthId}`);
        const data = await response.json();
        
        const container = document.getElementById('years-list');
        updateBreadcrumb([
            { text: currentYear.amount, action: () => openYear(currentYear.id, currentYear.amount) },
            { text: monthName, action: null }
        ]);
        
        container.innerHTML = `
            <div style="margin-bottom: 20px;">
                <button class="btn-primary" onclick="openCreateDateModal()">
                    <span>➕</span>
                    <span>Create Date</span>
                </button>
            </div>
        `;
        
        if (data.success && data.dates.length > 0) {
            container.innerHTML += `
                <div class="item-list">
                    ${data.dates.map(date => `
                        <div class="list-item">
                            <h3>${new Date(date.date_value).toLocaleDateString()}</h3>
                            <div class="list-item-actions">
                                <button class="btn-secondary" onclick="openDate(${date.id}, '${date.date_value}')">Open</button>
                                <button class="btn-danger" onclick="deleteDate(${date.id})">Delete</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else {
            container.innerHTML += `
                <div class="empty-state">
                    <div class="empty-state-icon">📆</div>
                    <h3>No dates created yet</h3>
                    <p>Click "Create Date" to add an entry date</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading dates:', error);
    }
}

async function createDate(event) {
    event.preventDefault();
    
    const selectedDay = document.getElementById('date-day').value;
    
    if (!selectedDay) {
        alert('Please select a day');
        return;
    }
    
    // Format the date as YYYY-MM-DD
    const year = currentYear.amount;
    const month = currentMonth.number.toString().padStart(2, '0');
    const day = selectedDay.padStart(2, '0');
    const dateValue = `${year}-${month}-${day}`;
    
    try {
        const response = await fetch('create_date.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                month_id: currentMonth.id, 
                date_value: dateValue 
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeModal('createDateModal');
            openMonth(currentMonth.id, currentMonth.number, currentMonth.name);
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        alert('Connection error');
    }
}

async function deleteDate(dateId) {
    if (!confirm('Are you sure you want to delete this date?')) return;
    
    try {
        const response = await fetch('delete_date.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date_id: dateId })
        });
        
        const data = await response.json();
        
        if (data.success) {
            openMonth(currentMonth.id, currentMonth.number, currentMonth.name);
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        alert('Connection error');
    }
}

function openDate(dateId, dateValue) {
    alert('Date entry form will be implemented here for: ' + dateValue);
    // This will be where you add journal entries for the specific date
}

// Reports Functions
async function showReportType(reportType) {
    currentReportType = reportType;
    
    document.querySelector('.item-list').style.display = 'none';
    document.getElementById('report-years-view').style.display = 'block';
    
    const reportNames = {
        'journal': 'Journal',
        'ledger': 'Ledger',
        'trial-balance': 'Trial Balance',
        'adjusted-trial': 'Adjusted Trial Balance',
        'balance-sheet': 'Balance Sheet',
        'closing-entry': 'Closing Entry'
    };
    
    document.getElementById('current-report-name').textContent = reportNames[reportType];
    
    try {
        const response = await fetch(`get_years.php?office_id=${currentOfficeId}`);
        const data = await response.json();
        
        const container = document.getElementById('report-years-list');
        
        if (data.success && data.years.length > 0) {
            container.innerHTML = data.years.map(year => `
                <div class="list-item">
                    <h3>${year.year_amount}</h3>
                    <div class="list-item-actions">
                        <button class="btn-secondary" onclick="showReportMonths(${year.id}, ${year.year_amount})">Open</button>
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📅</div>
                    <h3>No data available</h3>
                    <p>Create years in Journal Entry first</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function showReportMonths(yearId, yearAmount) {
    currentYear = { id: yearId, amount: yearAmount };
    
    document.getElementById('report-years-view').style.display = 'none';
    document.getElementById('report-months-view').style.display = 'block';
    document.getElementById('report-year-nav').textContent = yearAmount;
    document.getElementById('report-year-nav').onclick = () => showReportType(currentReportType);
    
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December'];
    
    const container = document.getElementById('report-months-list');
    container.innerHTML = months.map((month, index) => `
        <div class="list-item">
            <h3>${month}</h3>
            <div class="list-item-actions">
                <button class="btn-secondary" onclick="viewReport('${currentReportType}', ${yearId}, ${index + 1})">Open</button>
            </div>
        </div>
    `).join('');
}

function viewReport(reportType, yearId, monthNumber) {
    alert(`Viewing ${reportType} for year ${currentYear.amount}, month ${monthNumber}\n\nReport viewer will be implemented here.`);
}

function backToReportTypes() {
    document.querySelector('.item-list').style.display = 'grid';
    document.getElementById('report-years-view').style.display = 'none';
    document.getElementById('report-months-view').style.display = 'none';
}

// Utility Functions
function updateBreadcrumb(items) {
    const breadcrumb = document.getElementById('journal-breadcrumb');
    
    if (items.length === 0) {
        breadcrumb.innerHTML = '';
        return;
    }
    
    breadcrumb.innerHTML = items.map((item, index) => `
        ${index > 0 ? '<span class="breadcrumb-separator">›</span>' : ''}
        <span class="breadcrumb-item" ${item.action ? `onclick="(${item.action.toString()})()"` : ''}>${item.text}</span>
    `).join('');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
    document.getElementById(modalId).querySelector('form').reset();
}

function openCreateDateModal() {
    // Update the modal header with current month and year
    document.getElementById('current-month-year').textContent = 
        `${currentMonth.name} ${currentYear.amount}`;
    
    // Populate day dropdown (1-31)
    const daySelect = document.getElementById('date-day');
    daySelect.innerHTML = '<option value="">Choose a day</option>';
    
    for (let day = 1; day <= 31; day++) {
        const option = document.createElement('option');
        option.value = day;
        option.textContent = day;
        daySelect.appendChild(option);
    }
    
    document.getElementById('createDateModal').classList.add('show');
}