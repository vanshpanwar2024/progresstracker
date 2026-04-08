document.addEventListener('DOMContentLoaded', () => {
    // Nav Elements
    const viewCalendar = document.getElementById('calendar-view');
    const viewDay = document.getElementById('day-view');
    const btnPrevMonth = document.getElementById('prev-month');
    const btnNextMonth = document.getElementById('next-month');
    const btnBack = document.getElementById('btn-back');

    // Display Elements
    const elCurrentMonthYear = document.getElementById('current-month-year');
    const gridCalendar = document.getElementById('calendar-grid');
    const elSelectedDateDisplay = document.getElementById('selected-date-display');
    const todoList = document.getElementById('todo-list');

    // Form Elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const startTimeInput = document.getElementById('start-time');
    const endTimeInput = document.getElementById('end-time');

    // Meal Tracker Elements
    const elMealDateDisplay = document.getElementById('meal-date-display');
    const mealInputs = [
        document.getElementById('meal-1'),
        document.getElementById('meal-2'),
        document.getElementById('meal-3'),
        document.getElementById('meal-4'),
        document.getElementById('meal-5')
    ];
    const stepsInput = document.getElementById('steps-input');

    // State Variables
    let currentDate = new Date();
    let displayMonth = currentDate.getMonth(); // 0-11
    let displayYear = currentDate.getFullYear();
    let selectedActiveDateStr = '';

    // Data Storage
    let todos = JSON.parse(localStorage.getItem('neonTodos')) || {};
    let meals = JSON.parse(localStorage.getItem('aestheticMeals')) || {};
    let steps = JSON.parse(localStorage.getItem('aestheticSteps')) || {};

    const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    function saveTodos() {
        localStorage.setItem('neonTodos', JSON.stringify(todos));
        renderCalendar(); 
    }
    
    function saveMeals() {
        localStorage.setItem('aestheticMeals', JSON.stringify(meals));
    }

    function saveSteps() {
        localStorage.setItem('aestheticSteps', JSON.stringify(steps));
    }

    // --- Calendar Logic ---
    function renderCalendar() {
        gridCalendar.innerHTML = '';
        elCurrentMonthYear.textContent = `${months[displayMonth]} ${displayYear}`;

        const firstDay = new Date(displayYear, displayMonth, 1).getDay();
        const daysInMonth = new Date(displayYear, displayMonth + 1, 0).getDate();
        
        let greenDaysCount = 0;

        // Empty boxes prior to the first of the month
        for (let i = 0; i < firstDay; i++) {
            const emptyBox = document.createElement('div');
            emptyBox.classList.add('date-box', 'empty');
            gridCalendar.appendChild(emptyBox);
        }

        // Real day boxes
        for (let day = 1; day <= daysInMonth; day++) {
            const dateBox = document.createElement('div');
            dateBox.classList.add('date-box');
            
            const monthStr = (displayMonth + 1).toString().padStart(2, '0');
            const dayStr = day.toString().padStart(2, '0');
            const fullDateStr = `${displayYear}-${monthStr}-${dayStr}`;

            if (todos[fullDateStr] && todos[fullDateStr].length > 0) {
                dateBox.classList.add('has-tasks');
                const dayTasks = todos[fullDateStr];
                const completedTasks = dayTasks.filter(t => t.completed).length;
                const percent = Math.round((completedTasks / dayTasks.length) * 100);
                
                if (percent < 40) {
                    dateBox.classList.add('progress-red');
                } else if (percent < 80) {
                    dateBox.classList.add('progress-yellow');
                } else {
                    dateBox.classList.add('progress-green');
                    greenDaysCount++;
                }
            }

            dateBox.innerHTML = `<span class="date-number">${day}</span>`;
            
            dateBox.addEventListener('click', () => {
                openDayView(fullDateStr, `${months[displayMonth]} ${day}, ${displayYear}`);
            });

            gridCalendar.appendChild(dateBox);
        }
        
        // Update Monthly Progress Bar
        const monthProgressBarFill = document.getElementById('month-progress-bar-fill');
        const monthProgressPercentage = document.getElementById('month-progress-percentage');
        
        if (monthProgressBarFill && monthProgressPercentage) {
            const monthAvgPercent = Math.round((greenDaysCount / daysInMonth) * 100);
            monthProgressPercentage.textContent = monthAvgPercent + '%';
            monthProgressBarFill.style.width = monthAvgPercent + '%';
            
            if (monthAvgPercent <= 30) {
                monthProgressBarFill.style.backgroundColor = '#ef4444'; // Red
            } else if (monthAvgPercent < 80) {
                monthProgressBarFill.style.backgroundColor = '#eab308'; // Yellow
            } else {
                monthProgressBarFill.style.backgroundColor = '#22c55e'; // Green
            }
        }
    }

    btnPrevMonth.addEventListener('click', () => {
        displayMonth--;
        if (displayMonth < 0) {
            displayMonth = 11;
            displayYear--;
        }
        renderCalendar();
    });

    btnNextMonth.addEventListener('click', () => {
        displayMonth++;
        if (displayMonth > 11) {
            displayMonth = 0;
            displayYear++;
        }
        renderCalendar();
    });

    // --- Navigation ---
    function openDayView(dateStr, displayStr) {
        selectedActiveDateStr = dateStr;
        elSelectedDateDisplay.textContent = displayStr;
        
        viewCalendar.classList.remove('active');
        viewDay.classList.add('active');
        
        // Update Meal Tracker
        elMealDateDisplay.textContent = `for ${displayStr}`;
        if (!meals[dateStr]) {
            meals[dateStr] = ['', '', '', '', ''];
        }
        
        mealInputs.forEach((input, index) => {
            input.disabled = false;
            input.value = meals[dateStr][index] || '';
        });

        // Update Steps Tracker
        stepsInput.disabled = false;
        stepsInput.value = steps[dateStr] || '';

        renderTodos();
    }

    btnBack.addEventListener('click', () => {
        viewDay.classList.remove('active');
        viewCalendar.classList.add('active');
        
        elMealDateDisplay.textContent = 'Select a day...';
        mealInputs.forEach(input => {
            input.disabled = true;
            input.value = '';
        });
        
        stepsInput.disabled = true;
        stepsInput.value = '';
        
        renderCalendar(); 
    });

    // Meal Tracker Autosave setup
    mealInputs.forEach((input, index) => {
        input.addEventListener('input', () => {
            if (selectedActiveDateStr) {
                if (!meals[selectedActiveDateStr]) {
                    meals[selectedActiveDateStr] = ['', '', '', '', ''];
                }
                meals[selectedActiveDateStr][index] = input.value;
                saveMeals();
            }
        });
    });

    // Steps Tracker Autosave setup
    stepsInput.addEventListener('input', () => {
        if (selectedActiveDateStr) {
            steps[selectedActiveDateStr] = stepsInput.value;
            saveSteps();
        }
    });

    function formatTime(timeStr) {
        if (!timeStr) return '';
        const [hours, minutes] = timeStr.split(':');
        let h = parseInt(hours, 10);
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12;
        h = h ? h : 12; 
        return `${h}:${minutes} ${ampm}`;
    }

    function renderTodos() {
        todoList.innerHTML = '';
        const dayTodos = todos[selectedActiveDateStr] || [];
        
        const progressSection = document.getElementById('progress-section');
        const progressPercentage = document.getElementById('progress-percentage');
        const progressBarFill = document.getElementById('progress-bar-fill');
        
        if (dayTodos.length === 0) {
            todoList.innerHTML = '<p class="empty-state">No tasks set for this date.</p>';
            if (progressSection) progressSection.style.display = 'none';
            return;
        }

        if (progressSection) progressSection.style.display = 'block';
        
        const totalTasks = dayTodos.length;
        const completedTasks = dayTodos.filter(t => t.completed).length;
        const percent = Math.round((completedTasks / totalTasks) * 100);
        
        if (progressPercentage) progressPercentage.textContent = percent + '%';
        if (progressBarFill) {
            progressBarFill.style.width = percent + '%';
            if (percent < 40) {
                progressBarFill.style.backgroundColor = 'var(--danger)'; // Red
            } else if (percent < 80) {
                progressBarFill.style.backgroundColor = '#eab308'; // Yellow
            } else {
                progressBarFill.style.backgroundColor = '#22c55e'; // Green
            }
        }

        dayTodos.sort((a, b) => a.startTime.localeCompare(b.startTime));
        
        dayTodos.forEach((todo) => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <div class="todo-content">
                    <span class="todo-title">${todo.title}</span>
                    <span class="todo-time">${formatTime(todo.startTime)} &rarr; ${formatTime(todo.endTime)}</span>
                </div>
                <button class="delete-btn">Delete</button>
            `;

            const checkbox = li.querySelector('.todo-checkbox');
            checkbox.addEventListener('change', () => {
                todo.completed = !todo.completed;
                saveTodos();
                renderTodos();
            });

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => {
                todos[selectedActiveDateStr] = todos[selectedActiveDateStr].filter(t => t.id !== todo.id);
                if (todos[selectedActiveDateStr].length === 0) {
                    delete todos[selectedActiveDateStr];
                }
                saveTodos();
                renderTodos();
            });

            todoList.appendChild(li);
        });
    }

    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!todos[selectedActiveDateStr]) {
            todos[selectedActiveDateStr] = [];
        }

        const newTodo = {
            id: Date.now().toString(),
            title: todoInput.value.trim(),
            startTime: startTimeInput.value,
            endTime: endTimeInput.value,
            completed: false
        };

        todos[selectedActiveDateStr].push(newTodo);
        saveTodos();
        
        todoInput.value = '';
        startTimeInput.value = '';
        endTimeInput.value = '';
        todoInput.focus();

        renderTodos();
    });

    renderCalendar();
});