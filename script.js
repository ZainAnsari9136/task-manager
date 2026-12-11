// Get HTML elements
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");
const priorityFilter = document.getElementById("priorityFilter");
const sortTasks = document.getElementById("sortTasks");
const taskDueDate = document.getElementById("taskDueDate");
// Edit Modal Elements
const editModal = document.getElementById("editModal");
const editTaskTitle = document.getElementById("editTaskTitle");
const editTaskCategory = document.getElementById("editTaskCategory");
const editTaskPriority = document.getElementById("editTaskPriority");
const editTaskDueDate = document.getElementById("editTaskDueDate");

const saveEditBtn = document.getElementById("saveEditBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let editingTaskId = null;

// Get saved tasks from Local Storage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Show Toast Notification
function showToast(message, type = "success") {

    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;

    toast.className = "toast";

    if (type === "error") {
        toast.classList.add("error");
    }

    toast.classList.add("show");

    setTimeout(function() {
        toast.classList.remove("show");
    }, 2500);
}

// Display tasks
function displayTasks() {

    // Render task list only on tasks.html
    if (taskList) {
        let filteredTasks = [...tasks];

        taskList.innerHTML = "";
                if (filteredTasks.length === 0) {
                    taskList.innerHTML =
                '<p class="no-results">No matching tasks found!</p>';
                }

        if (tasks.length === 0) {
            taskList.innerHTML =
                '<p class="empty-message">No tasks yet. Add your first task!</p>';
        }


// Search by task name
if (searchInput && searchInput.value.trim() !== "") {
    const searchText = searchInput.value.toLowerCase();

    filteredTasks = filteredTasks.filter(function(task) {
        return task.title.toLowerCase().includes(searchText);
    });
}

// Filter by status
if (statusFilter && statusFilter.value !== "all") {
    filteredTasks = filteredTasks.filter(function(task) {

        if (statusFilter.value === "completed") {
            return task.completed;
        }

        return !task.completed;
    });
}

// Filter by category
if (categoryFilter && categoryFilter.value !== "all") {
    filteredTasks = filteredTasks.filter(function(task) {
        return (task.category || "Study") === categoryFilter.value;
    });
}

// Filter by priority
if (priorityFilter && priorityFilter.value !== "all") {
    filteredTasks = filteredTasks.filter(function(task) {
        return (task.priority || "Medium") === priorityFilter.value;
    });
}

// Sorting
if (sortTasks) {

    if (sortTasks.value === "newest") {
        filteredTasks.sort((a, b) => b.id - a.id);
    }

    else if (sortTasks.value === "oldest") {
        filteredTasks.sort((a, b) => a.id - b.id);
    }

    else if (sortTasks.value === "priority") {
        const priorityOrder = {
            High: 1,
            Medium: 2,
            Low: 3
        };

        filteredTasks.sort(function(a, b) {
            return priorityOrder[a.priority || "Medium"] -
                   priorityOrder[b.priority || "Medium"];
        });
    }
}

filteredTasks.forEach(function(task) {

            const taskItem = document.createElement("div");
            taskItem.classList.add("task-item");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = task.completed;

            const taskText = document.createElement("span");
            taskText.textContent = task.title;

            if (task.completed) {
                taskText.classList.add("completed");
            }

            checkbox.addEventListener("change", function() {
                task.completed = checkbox.checked;
                saveTasks();
                displayTasks();
            });

            const categoryLabel = document.createElement("small");
            categoryLabel.textContent = task.category || "Study";
            categoryLabel.classList.add("category-label");

            const priorityLabel = document.createElement("small");
            priorityLabel.textContent =
                (task.priority || "Medium") + " Priority";

            priorityLabel.classList.add("priority-label");
            priorityLabel.classList.add(
                (task.priority || "Medium").toLowerCase()
            );

            const dueDateLabel = document.createElement("small");

            if (task.dueDate) {
                dueDateLabel.textContent = "Due: " + task.dueDate;

                const today = new Date();
                const localToday = [
                    today.getFullYear(),
                    String(today.getMonth() + 1).padStart(2, "0"),
                    String(today.getDate()).padStart(2, "0")
                ].join("-");

                if (task.dueDate < localToday && !task.completed) {
                    dueDateLabel.textContent += " - OVERDUE";
                    dueDateLabel.classList.add("overdue");
                }
            } else {
                dueDateLabel.textContent = "No deadline";
            }

            dueDateLabel.classList.add("due-date");

            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";
            editBtn.dataset.id = task.id

            editBtn.addEventListener("click", function() {

    const task = tasks.find(function(t) {
        return t.id === Number(editBtn.dataset.id);
    });

    if (!task) return;

    editingTaskId = task.id;

    editTaskTitle.value = task.title;
    editTaskCategory.value = task.category;
    editTaskPriority.value = task.priority;
    editTaskDueDate.value = task.dueDate;

    editModal.style.display = "flex";
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";

            deleteBtn.addEventListener("click", function() {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) {
        return;
    }

    tasks = tasks.filter(function(item) {
        return item.id !== task.id;
    });

    saveTasks();
    showToast("Task deleted successfully!")
    displayTasks();

});

            taskItem.append(
                checkbox,
                taskText,
                categoryLabel,
                priorityLabel,
                dueDateLabel,
                editBtn,
                deleteBtn
            );

            taskList.appendChild(taskItem);
        });
    }

    // Always update dashboard counters
    updateStats();
}

// Add new task
function addTask() {

    const taskName = taskInput.value.trim();

    if (taskName === "") {
        showToast("Please enter a Task!!","error")
        return;
    }

    const newTask = {
    id: Date.now(),
    title: taskName,
    category: taskCategory.value,
    priority: taskPriority.value,
    completed: false,
    dueDate:taskDueDate.value
};

    taskDueDate.value = ""

    tasks.push(newTask);
    showToast("Task added successfully!")

    saveTasks();

    taskInput.value = "";

    displayTasks();
}

// Update dashboard counters
function updateStats() {

    // Dashboard elements
    const total = document.getElementById("totalTasks");
    const completed = document.getElementById("completedTasks");
    const pending = document.getElementById("pendingTasks");

    // Progress elements
    const percentage = document.getElementById("progressPercentage");
    const progressFill = document.getElementById("progressFill");
    const progressMessage = document.getElementById("progressMessage");

    // Calculate task statistics
    const doneCount = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const totalCount = tasks.length;
    const pendingCount = totalCount - doneCount;

    // Update dashboard counters
    if (total) total.textContent = totalCount;
    if (completed) completed.textContent = doneCount;
    if (pending) pending.textContent = pendingCount;

    // Calculate completion percentage
    const progress = totalCount === 0
        ? 0
        : Math.round((doneCount / totalCount) * 100);

    // Update progress bar
    if (percentage) {
        percentage.textContent = progress + "%";
    }

    if (progressFill) {
        progressFill.style.width = progress + "%";
    }

    // Update motivational message
    if (progressMessage) {

        if (totalCount === 0) {
            progressMessage.textContent =
                "Let's complete your first task!";
        }

        else if (progress === 100) {
            progressMessage.textContent =
                "Amazing! All tasks completed!";
        }

        else if (progress >= 50) {
            progressMessage.textContent =
                "Great progress! Keep going!";
        }

        else {
            progressMessage.textContent =
                "Good start! Keep working on your goals!";
        }
    }
}

// Button event
if (addTaskBtn) {
    addTaskBtn.addEventListener("click", addTask);
}
if (searchInput) {
    searchInput.addEventListener("input", displayTasks);
}

if (statusFilter) {
    statusFilter.addEventListener("change", displayTasks);
}

if (categoryFilter) {
    categoryFilter.addEventListener("change", displayTasks);
}

if (priorityFilter) {
    priorityFilter.addEventListener("change", displayTasks);
}

if (sortTasks) {
    sortTasks.addEventListener("change", displayTasks);
}
// Save Edited Task
if (saveEditBtn) {
saveEditBtn.addEventListener("click", function() {

    const newTitle = editTaskTitle.value.trim();

    if (newTitle === "") {
        showToast("Task title cannot be empty!","error")
        return;
    }

    const task = tasks.find(function(t) {
        return t.id === editingTaskId;
    });

    if (!task) return;

    task.title = newTitle;
    task.category = editTaskCategory.value;
    task.priority = editTaskPriority.value;
    task.dueDate = editTaskDueDate.value;

    saveTasks();

    editModal.style.display = "none";

    editingTaskId = null;

    displayTasks();

    showToast("Task updated successfully!")
});
}


// Cancel Editing
if (cancelEditBtn) {
cancelEditBtn.addEventListener("click", function() {

    editModal.style.display = "none";

    editingTaskId = null;
});
}
// Show saved tasks when page opens
displayTasks();