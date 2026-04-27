// ============================================
// Todo App - Complete Implementation
// ============================================

class TodoApp {
    constructor() {
        this.tasks = this.loadFromLocalStorage() || [];
        this.init();
    }

    init() {
        this.cacheElements();
        this.attachEventListeners();
        this.updateDateTime();
        this.checkOverdueTask();
        this.renderTasks();
        setInterval(() => this.updateDateTime(), 1000);
    }

    cacheElements() {
        this.taskInput = document.getElementById("taskInput");
        this.prioritySelect = document.getElementById("prioritySelect");
        this.categorySelect = document.getElementById("categorySelect");
        this.deadlineInput = document.getElementById("deadlineInput");
        this.recurringSelect = document.getElementById("recurringSelect");
        this.addBtn = document.getElementById("addBtn");
        this.taskList = document.getElementById("taskList");
        this.searchInput = document.getElementById("searchInput");
        this.sortSelect = document.getElementById("sortSelect");
        this.categoryFilter = document.getElementById("categoryFilter");
        this.clearAllBtn = document.getElementById("clearAllBtn");
        this.totalTasksSpan = document.getElementById("totalTasks");
        this.completedTasksSpan = document.getElementById("completedTasks");
        this.pendingTasksSpan = document.getElementById("pendingTasks");
        this.overdueAlert = document.getElementById("overdue-alert");
        this.overdueCount = document.getElementById("overdue-count");
        this.dateTimeSpan = document.getElementById("dateTime");
    }

    attachEventListeners() {
        this.addBtn.addEventListener("click", () => this.addTask());
        this.taskInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") this.addTask();
        });
        this.searchInput.addEventListener("input", () => this.renderTasks());
        this.sortSelect.addEventListener("change", () => this.renderTasks());
        this.categoryFilter.addEventListener("change", () => this.renderTasks());
        this.clearAllBtn.addEventListener("click", () => this.clearAllTasks());
    }

    // ============================================
    // Core Task Management
    // ============================================

    addTask() {
        const title = this.taskInput.value.trim();
        if (!title) {
            alert("Please enter a task description");
            return;
        }

        const task = {
            id: Date.now(),
            title,
            priority: this.prioritySelect.value,
            category: this.categorySelect.value,
            deadline: this.deadlineInput.value || null,
            recurring: this.recurringSelect.value,
            completed: false,
            createdAt: new Date().toISOString(),
        };

        this.tasks.push(task);
        this.saveToLocalStorage();
        this.resetForm();
        this.renderTasks();
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveToLocalStorage();
        this.renderTasks();
    }

    toggleComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;

            // Handle recurring tasks
            if (!task.completed && task.recurring !== "none") {
                const newDeadline = this.calculateNextRecurrence(task.deadline, task.recurring);
                task.deadline = newDeadline;
                task.completed = false;
                this.saveToLocalStorage();
                this.renderTasks();
                return;
            }

            this.saveToLocalStorage();
            this.renderTasks();
        }
    }

    clearAllTasks() {
        if (confirm("Are you sure you want to delete all tasks?")) {
            this.tasks = [];
            this.saveToLocalStorage();
            this.renderTasks();
        }
    }

    resetForm() {
        this.taskInput.value = "";
        this.prioritySelect.value = "Medium";
        this.categorySelect.value = "General";
        this.deadlineInput.value = "";
        this.recurringSelect.value = "none";
        this.taskInput.focus();
    }

    // ============================================
    // Feature: Search Tasks
    // ============================================

    searchTasks(keyword) {
        return this.tasks.filter(task =>
            task.title.toLowerCase().includes(keyword.toLowerCase())
        );
    }

    // ============================================
    // Feature: Sort Tasks
    // ============================================

    sortTasks(tasks, sortBy) {
        const tasksCopy = [...tasks];

        switch (sortBy) {
            case "deadline":
                return tasksCopy.sort((a, b) => {
                    if (!a.deadline) return 1;
                    if (!b.deadline) return -1;
                    return new Date(a.deadline) - new Date(b.deadline);
                });

            case "category":
                return tasksCopy.sort((a, b) =>
                    a.category.localeCompare(b.category)
                );

            case "status-undone":
                return tasksCopy.sort((a, b) =>
                    a.completed - b.completed
                );

            case "status-done":
                return tasksCopy.sort((a, b) =>
                    b.completed - a.completed
                );

            case "priority":
                const priorityOrder = { "High": 0, "Medium": 1, "Low": 2 };
                return tasksCopy.sort((a, b) =>
                    priorityOrder[a.priority] - priorityOrder[b.priority]
                );

            default:
                return tasksCopy;
        }
    }

    // ============================================
    // Feature: Recurring Tasks
    // ============================================

    calculateNextRecurrence(currentDeadline, frequency) {
        if (!currentDeadline) {
            currentDeadline = new Date().toISOString().split('T')[0];
        }

        const date = new Date(currentDeadline);
        date.setDate(date.getDate() + 1); // Move to next day first

        switch (frequency) {
            case "daily":
                break;
            case "weekly":
                date.setDate(date.getDate() + 6);
                break;
            case "monthly":
                date.setMonth(date.getMonth() + 1);
                break;
        }

        return date.toISOString().split('T')[0];
    }

    // ============================================
    // Feature: Check Overdue Tasks
    // ============================================

    checkOverdueTask() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const overdueTasks = this.tasks.filter(task => {
            if (task.completed || !task.deadline) return false;
            const deadline = new Date(task.deadline);
            deadline.setHours(0, 0, 0, 0);
            return deadline < today;
        });

        if (overdueTasks.length > 0) {
            this.overdueAlert.style.display = "flex";
            this.overdueCount.textContent = overdueTasks.length;
        } else {
            this.overdueAlert.style.display = "none";
        }
    }

    isOverdue(task) {
        if (task.completed || !task.deadline) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const deadline = new Date(task.deadline);
        deadline.setHours(0, 0, 0, 0);
        return deadline < today;
    }

    // ============================================
    // Rendering
    // ============================================

    renderTasks() {
        // Get filtered tasks
        let displayTasks = this.tasks;

        // Apply search filter
        const searchKeyword = this.searchInput.value.trim();
        if (searchKeyword) {
            displayTasks = this.searchTasks(displayTasks, searchKeyword);
        }

        // Apply category filter
        const selectedCategory = this.categoryFilter.value;
        if (selectedCategory) {
            displayTasks = displayTasks.filter(task =>
                task.category === selectedCategory
            );
        }

        // Apply sorting
        const sortBy = this.sortSelect.value;
        displayTasks = this.sortTasks(displayTasks, sortBy);

        // Clear task list
        this.taskList.innerHTML = "";

        if (displayTasks.length === 0) {
            this.taskList.innerHTML = '<p class="empty-state">No tasks found. Try adjusting your filters or add a new task!</p>';
        } else {
            displayTasks.forEach(task => {
                const taskElement = this.createTaskElement(task);
                this.taskList.appendChild(taskElement);
            });
        }

        this.updateStats();
        this.checkOverdueTask();
    }

    createTaskElement(task) {
        const div = document.createElement("div");
        div.className = "task-item";
        if (task.completed) div.classList.add("completed");
        if (this.isOverdue(task)) div.classList.add("overdue");

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.addEventListener("change", () => this.toggleComplete(task.id));

        // Content
        const content = document.createElement("div");
        content.className = "task-content";

        // Title
        const title = document.createElement("div");
        title.className = "task-title";
        title.textContent = task.title;

        // Meta info
        const meta = document.createElement("div");
        meta.className = "task-meta";

        // Category badge
        const categoryBadge = document.createElement("span");
        categoryBadge.className = "task-badge badge-category";
        categoryBadge.textContent = `📁 ${task.category}`;
        meta.appendChild(categoryBadge);

        // Priority badge
        const priorityBadge = document.createElement("span");
        priorityBadge.className = `task-badge badge-priority ${task.priority.toLowerCase()}`;
        priorityBadge.textContent = `⭐ ${task.priority}`;
        meta.appendChild(priorityBadge);

        // Deadline badge
        if (task.deadline) {
            const deadlineBadge = document.createElement("span");
            deadlineBadge.className = `task-badge badge-deadline ${this.isOverdue(task) ? 'overdue' : ''}`;
            deadlineBadge.textContent = `📅 ${this.formatDate(task.deadline)}`;
            meta.appendChild(deadlineBadge);
        }

        // Recurring badge
        if (task.recurring !== "none") {
            const recurringBadge = document.createElement("span");
            recurringBadge.className = "task-badge badge-recurring";
            recurringBadge.textContent = `🔄 ${task.recurring.charAt(0).toUpperCase() + task.recurring.slice(1)}`;
            meta.appendChild(recurringBadge);
        }

        // Actions
        const actions = document.createElement("div");
        actions.className = "task-actions";

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "task-btn delete";
        deleteBtn.textContent = "🗑 Delete";
        deleteBtn.addEventListener("click", () => this.deleteTask(task.id));

        actions.appendChild(deleteBtn);

        content.appendChild(title);
        content.appendChild(meta);
        content.appendChild(actions);

        div.appendChild(checkbox);
        div.appendChild(content);

        return div;
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;

        this.totalTasksSpan.textContent = total;
        this.completedTasksSpan.textContent = completed;
        this.pendingTasksSpan.textContent = pending;
    }

    // ============================================
    // Utilities
    // ============================================

    formatDate(dateStr) {
        const options = { month: 'short', day: 'numeric' };
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', options);
    }

    updateDateTime() {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        };
        this.dateTimeSpan.textContent = now.toLocaleDateString('en-US', options);
    }

    saveToLocalStorage() {
        localStorage.setItem("todoTasks", JSON.stringify(this.tasks));
    }

    loadFromLocalStorage() {
        const data = localStorage.getItem("todoTasks");
        return data ? JSON.parse(data) : null;
    }
}

// ============================================
// Initialize App
// ============================================

document.addEventListener("DOMContentLoaded", () => {
    new TodoApp();
});