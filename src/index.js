/**
 * Главный модуль приложения TaskFlow
 * Точка входа в приложение
 */

import { taskManager } from './modules/taskManager.js';
import { renderTasks, updateStats, updateFilterButtons, setCurrentFilters, renderCurrentFilters } from './modules/ui.js';
import { showNotification } from './modules/utils.js';

// DOM элементы
let addTaskBtn;
let taskModal;
let taskForm;
let closeModalBtn;
let cancelModalBtn;
let modalTitle;
let editingTaskId = null;

// Фильтры
let searchInput;
let categoryFilter;
let priorityFilter;
let sortBy;

/**
 * Инициализация приложения
 */
function initApp() {
    // Получаем DOM элементы
    addTaskBtn = document.getElementById('addTaskBtn');
    taskModal = document.getElementById('taskModal');
    taskForm = document.getElementById('taskForm');
    closeModalBtn = document.getElementById('closeModal');
    cancelModalBtn = document.getElementById('cancelModal');
    modalTitle = document.getElementById('modalTitle');
    
    searchInput = document.getElementById('searchInput');
    categoryFilter = document.getElementById('categoryFilter');
    priorityFilter = document.getElementById('priorityFilter');
    sortBy = document.getElementById('sortBy');
    
    // Инициализируем менеджер задач
    taskManager.init();
    
    // Подписываемся на изменения задач
    taskManager.addListener((tasks) => {
        // Получаем текущие фильтры
        const filters = {
            status: getCurrentStatusFilter(),
            category: categoryFilter?.value || 'all',
            priority: priorityFilter?.value || 'all',
            search: searchInput?.value || '',
            sortBy: sortBy?.value || 'date-desc'
        };
        
        // Фильтруем и отображаем задачи
        const filteredTasks = taskManager.getFilteredTasks(filters);
        renderTasks(filteredTasks);
        updateStats(tasks);
        updateFilterButtons(getCurrentStatusFilter());
    });
    
    // Настраиваем обработчики событий
    setupEventListeners();
    
    // Загружаем демо-данные при первом запуске
    loadDemoDataIfNeeded();
    
    // Обновляем интерфейс
    updateStats(taskManager.tasks);
    
    console.log('TaskFlow успешно запущен!');
}

/**
 * Настраивает все обработчики событий
 */
function setupEventListeners() {
    // Кнопка добавления задачи
    if (addTaskBtn) {
        addTaskBtn.addEventListener('click', openAddModal);
    }
    
    // Закрытие модального окна
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }
    
    if (cancelModalBtn) {
        cancelModalBtn.addEventListener('click', closeModal);
    }
    
    // Закрытие по клику вне окна
    if (taskModal) {
        taskModal.addEventListener('click', (e) => {
            if (e.target === taskModal) {
                closeModal();
            }
        });
    }
    
    // Отправка формы
    if (taskForm) {
        taskForm.addEventListener('submit', handleTaskSubmit);
    }
    
    // Поиск с debounce
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleFilterChange, 300));
    }
    
    // Фильтры
    if (categoryFilter) {
        categoryFilter.addEventListener('change', handleFilterChange);
    }
    
    if (priorityFilter) {
        priorityFilter.addEventListener('change', handleFilterChange);
    }
    
    if (sortBy) {
        sortBy.addEventListener('change', handleFilterChange);
    }
    
    // Обработка навигации
    setupNavigation();
    
    // Закрытие по Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && taskModal?.classList.contains('active')) {
            closeModal();
        }
    });
}

/**
 * Настраивает навигационное меню
 */
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const filter = item.getAttribute('data-filter');
            
            // Обновляем активный класс
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Обновляем фильтр и перерисовываем
            updateFilterAndRender(filter);
        });
    });
}

/**
 * Обновляет фильтр и перерисовывает задачи
 * @param {string} status - Статус фильтра ('all', 'active', 'completed')
 */
function updateFilterAndRender(status) {
    const filters = {
        status: status,
        category: categoryFilter?.value || 'all',
        priority: priorityFilter?.value || 'all',
        search: searchInput?.value || '',
        sortBy: sortBy?.value || 'date-desc'
    };
    
    const filteredTasks = taskManager.getFilteredTasks(filters);
    renderTasks(filteredTasks);
    updateFilterButtons(status);
    
    // Обновляем заголовок
    updateHeaderTitle(status);
}

/**
 * Обновляет заголовок в зависимости от фильтра
 * @param {string} status - Текущий фильтр статуса
 */
function updateHeaderTitle(status) {
    const titleElement = document.getElementById('currentFilterTitle');
    const descElement = document.getElementById('currentFilterDesc');
    
    const titles = {
        'all': { title: 'Все задачи', desc: 'Управляйте всеми задачами в одном месте' },
        'active': { title: 'Активные задачи', desc: 'Задачи, ожидающие выполнения' },
        'completed': { title: 'Выполненные задачи', desc: 'Завершенные задачи' }
    };
    
    const current = titles[status] || titles.all;
    
    if (titleElement) titleElement.textContent = current.title;
    if (descElement) descElement.textContent = current.desc;
}

/**
 * Получает текущий фильтр статуса из навигации
 * @returns {string}
 */
function getCurrentStatusFilter() {
    const activeNav = document.querySelector('.nav-item.active');
    return activeNav?.getAttribute('data-filter') || 'all';
}

/**
 * Обработчик изменения фильтров
 */
function handleFilterChange() {
    const status = getCurrentStatusFilter();
    const filters = {
        status: status,
        category: categoryFilter?.value || 'all',
        priority: priorityFilter?.value || 'all',
        search: searchInput?.value || '',
        sortBy: sortBy?.value || 'date-desc'
    };
    
    const filteredTasks = taskManager.getFilteredTasks(filters);
    renderTasks(filteredTasks);
}

/**
 * Открывает модальное окно для добавления задачи
 */
function openAddModal() {
    editingTaskId = null;
    modalTitle.textContent = 'Добавить задачу';
    taskForm.reset();
    
    // Устанавливаем значения по умолчанию
    document.getElementById('taskPriority').value = 'medium';
    document.getElementById('taskCategory').value = 'Работа';
    
    // Очищаем поле даты
    document.getElementById('taskDueDate').value = '';
    
    openModal();
}

/**
 * Открывает модальное окно для редактирования задачи
 * @param {string} id - ID задачи
 */
function openEditModal(id) {
    const task = taskManager.getTaskById(id);
    if (!task) return;
    
    editingTaskId = id;
    modalTitle.textContent = 'Редактировать задачу';
    
    // Заполняем форму данными задачи
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('taskCategory').value = task.category;
    document.getElementById('taskPriority').value = task.priority;
    
    if (task.dueDate) {
        const date = new Date(task.dueDate);
        const formattedDate = date.toISOString().split('T')[0];
        document.getElementById('taskDueDate').value = formattedDate;
    } else {
        document.getElementById('taskDueDate').value = '';
    }
    
    if (task.tags && task.tags.length > 0) {
        document.getElementById('taskTags').value = task.tags.join(', ');
    } else {
        document.getElementById('taskTags').value = '';
    }
    
    openModal();
}

/**
 * Открывает модальное окно
 */
function openModal() {
    if (taskModal) {
        taskModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        // Фокус на первое поле
        setTimeout(() => {
            document.getElementById('taskTitle')?.focus();
        }, 100);
    }
}

/**
 * Закрывает модальное окно
 */
function closeModal() {
    if (taskModal) {
        taskModal.classList.remove('active');
        document.body.style.overflow = '';
        editingTaskId = null;
        taskForm.reset();
    }
}

/**
 * Обработчик отправки формы задачи
 * @param {Event} e - Событие отправки
 */
function handleTaskSubmit(e) {
    e.preventDefault();
    
    // Получаем данные из формы
    const taskData = {
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        category: document.getElementById('taskCategory').value,
        priority: document.getElementById('taskPriority').value,
        dueDate: document.getElementById('taskDueDate').value || null,
        tags: document.getElementById('taskTags').value
    };
    
    try {
        if (editingTaskId) {
            // Обновляем существующую задачу
            taskManager.updateTask(editingTaskId, taskData);
            showNotification('Задача успешно обновлена!', 'success');
        } else {
            // Создаем новую задачу
            taskManager.createTask(taskData);
            showNotification('Задача успешно создана!', 'success');
        }
        
        closeModal();
        handleFilterChange(); // Обновляем отображение
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

/**
 * Загружает демо-данные при первом запуске
 */
function loadDemoDataIfNeeded() {
    if (taskManager.tasks.length === 0) {
        const demoTasks = [
            {
                title: "✨ Изучить современный JavaScript",
                description: "Пройди курс по ES6+, изучи промисы, async/await, модули. Практикуйся каждый день.",
                category: "Учеба",
                priority: "high",
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                tags: "javascript, обучение, важное"
            },
            {
                title: "🚀 Завершить индивидуальный проект",
                description: "Доделать TaskFlow, добавить все необходимые функции и подготовить документацию.",
                category: "Работа",
                priority: "high",
                dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
                tags: "проект, срочно"
            },
            {
                title: "🏃 Заняться спортом",
                description: "Пробежка 5 км, зарядка утром, растяжка вечером.",
                category: "Здоровье",
                priority: "medium",
                dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
                tags: "спорт, здоровье"
            },
            {
                title: "📚 Прочитать книгу",
                description: "Чистый код. Роберт Мартин. Прочитать первые 3 главы.",
                category: "Учеба",
                priority: "low",
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                tags: "книга, программирование"
            },
            {
                title: "🛒 Купить продукты",
                description: "Молоко, хлеб, яйца, овощи, фрукты, мясо.",
                category: "Личное",
                priority: "medium",
                dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
                tags: "покупки, дом"
            },
            {
                title: "💼 Встреча с командой",
                description: "Обсудить прогресс проекта, распределить задачи на следующую неделю.",
                category: "Работа",
                priority: "high",
                dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
                tags: "встреча, работа"
            }
        ];
        
        demoTasks.forEach(task => {
            taskManager.createTask(task);
        });
        
        showNotification('Демо-задачи загружены!', 'success');
    }
}

/**
 * Функция debounce для оптимизации поиска
 * @param {Function} func - Функция для вызова
 * @param {number} delay - Задержка в мс
 * @returns {Function}
 */
function debounce(func, delay) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, delay);
    };
}

/**
 * Экспорт функций для глобального доступа (для отладки)
 */
window.taskFlow = {
    taskManager,
    openEditModal,
    showNotification,
    getStats: () => taskManager.getStats()
};

// Запускаем приложение после загрузки DOM
document.addEventListener('DOMContentLoaded', initApp);