// Configuration
const isEditorPage = !!document.getElementById('modal');

let currentData = {
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    days: []
};

let activeEditingDay = null;

// Initialization
async function init() {
    // Optional: Try to load existing availability.json if it exists on server
    try {
        const response = await fetch('https://www.christiandetailing.com/availability.json');
        if (response.ok) {
            currentData = await response.json();
        }
    } catch (e) { console.log("No existing JSON found, starting fresh."); }

    updateHeaderText();
    renderCalendar();
}

function updateHeaderText() {
    const d = new Date(currentData.year, currentData.month - 1);
    const header = document.getElementById('headerDate');
    if (header) {
        header.innerText = d.toLocaleString('default', { month: 'long', year: 'numeric' });
    }
}

// Helper to turn 0-23 into 12hr string
function format12hr(hour) {
    const h = parseInt(hour);
    const suffix = h >= 12 ? "PM" : "AM";
    const displayHour = h % 12 || 12; // Converts 0 to 12
    return `${displayHour}:00 ${suffix}`;
}

// Update this function to show 12hr in the UI
function updateTimes() {
    const fromVal = document.getElementById('fromSlider').value;
    const toVal = document.getElementById('toSlider').value;
    
    // Display 12hr format in the modal labels
    document.getElementById('fromVal').innerText = format12hr(fromVal);
    document.getElementById('toVal').innerText = format12hr(toVal);
}

// Update the render function to show 12hr on the calendar cells
function renderCalendar() {
    const grid = document.getElementById('grid');
    if (!grid) return;
    grid.innerHTML = '';

    // ... (Keep the label and padding logic the same) ...
    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach(day => {
        const div = document.createElement('div');
        div.className = 'day-label';
        div.innerText = day;
        grid.appendChild(div);
    });

    const firstDayIdx = new Date(currentData.year, currentData.month - 1, 1).getDay();
    for (let i = 0; i < firstDayIdx; i++) {
        grid.appendChild(document.createElement('div'));
    }

    const daysCount = new Date(currentData.year, currentData.month, 0).getDate();
    for (let i = 1; i <= daysCount; i++) {
        const dayData = currentData.days.find(d => d.day === i);
        const div = document.createElement('div');
        div.className = `calendar-day ${dayData ? 'available' : ''}`;
        div.innerHTML = `<span>${i}</span>`;
        
        if (dayData) {
            // Convert the 24hr strings back to 12hr for the preview
            const from12 = format12hr(dayData.from.split(':')[0]);
            const to12 = format12hr(dayData.to.split(':')[0]);
            div.innerHTML += `<span class="time-preview">${from12} - ${to12}</span>`;
        }

        if (isEditorPage) {
            div.onclick = () => openEditor(i);
        }
        grid.appendChild(div);
    }
}

// Editor Logic
function openEditor(day) {
    activeEditingDay = day;
    document.getElementById('editingDayLabel').innerText = `Day ${day} Availability`;
    
    const existing = currentData.days.find(d => d.day === day);
    document.getElementById('fromSlider').value = existing ? parseInt(existing.from) : 9;
    document.getElementById('toSlider').value = existing ? parseInt(existing.to) : 17;
    
    updateTimes();
    document.getElementById('modal').classList.add('active');
}

function saveDay() {
    const from = document.getElementById('fromSlider').value.padStart(2, '0') + ":00";
    const to = document.getElementById('toSlider').value.padStart(2, '0') + ":00";
    
    currentData.days = currentData.days.filter(d => d.day !== activeEditingDay);
    currentData.days.push({ day: activeEditingDay, from, to });
    
    closeModal();
    renderCalendar();
}

function removeDay() {
    currentData.days = currentData.days.filter(d => d.day !== activeEditingDay);
    closeModal();
    renderCalendar();
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
}

function downloadJSON() {
    currentData.days.sort((a, b) => a.day - b.day);
    const blob = new Blob([JSON.stringify(currentData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `availability_${currentData.month}.json`;
    a.click();
}

document.addEventListener('DOMContentLoaded', init);