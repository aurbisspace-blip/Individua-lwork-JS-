/**
 * Утилиты для приложения TaskFlow
 */

/**
 * Генерирует уникальный ID
 * @returns {string} Уникальный идентификатор
 */
export function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}export function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function formatDate(date) {
    if (!date) return 'Без дедлайна';
    const d = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (d.toDateString() === today.toDateString()) {
        return 'Сегодня';
    } else if (d.toDateString() === tomorrow.toDateString()) {
        return 'Завтра';
    }
    return d.toLocaleDateString('ru-RU');
}

export function isOverdue(dueDate) {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
}

export function showNotification(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ';
    toast.innerHTML = `<strong>${icon}</strong> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

export function validateTask(task) {
    const errors = [];
    if (!task.title || task.title.trim().length < 3) {
        errors.push('Название должно содержать минимум 3 символа');
    }
    return { isValid: errors.length === 0, errors };
}

export function sortTasks(tasks, sortBy) {
    const sorted = [...tasks];
    switch(sortBy) {
        case 'date-desc':
            return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        case 'date-asc':
            return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        default:
            return sorted;
    }
}

export function filterTasks(tasks, filters) {
    let filtered = [...tasks];
    if (filters.status === 'active') {
        filtered = filtered.filter(t => !t.completed);
    } else if (filters.status === 'completed') {
        filtered = filtered.filter(t => t.completed);
    }
    if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(t => 
            t.title.toLowerCase().includes(searchLower) ||
            (t.description && t.description.toLowerCase().includes(searchLower))
        );
    }
    return filtered;
}

/**
 * Форматирует дату
 * @param {string|Date} date - Дата для форматирования
 * @returns {string} Отформатированная дата
 */
export function formatDate(date) {
    if (!date) return 'Без дедлайна';
    const d = new Date(date);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (d.toDateString() === today.toDateString()) {
        return 'Сегодня';
    } else if (d.toDateString() === tomorrow.toDateString()) {
        return 'Завтра';
    }
    
    return d.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

/**
 * Проверяет, просрочена ли задача
 * @param {string} dueDate - Дата дедлайна
 * @returns {boolean}
 */
export function isOverdue(dueDate) {
    if (!dueDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
}

/**
 * Показывает уведомление
 * @param {string} message - Текст уведомления
 * @param {string} type - Тип ('success', 'error', 'info')
 */
export function showNotification(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ';
    toast.innerHTML = `<strong>${icon}</strong> ${message}`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * Валидация задачи
 * @param {Object} task - Объект задачи
 * @returns {Object} Результат валидации
 */
export function validateTask(task) {
    const errors = [];
    
    if (!task.title || task.title.trim().length < 3) {
        errors.push('Название должно содержать минимум 3 символа');
    }
    
    if (task.title && task.title.length > 100) {
        errors.push('Название не должно превышать 100 символов');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Сортирует задачи
 * @param {Array} tasks - Массив задач
 * @param {string} sortBy - Параметр сортировки
 * @returns {Array} Отсортированный массив
 */
export function sortTasks(tasks, sortBy) {
    const sorted = [...tasks];
    
    switch(sortBy) {
        case 'date-desc':
            return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        case 'date-asc':
            return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        case 'priority':
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return sorted.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
        case 'title':
            return sorted.sort((a, b) => a.title.localeCompare(b.title));
        default:
            return sorted;
    }
}

/**
 * Фильтрует задачи
 * @param {Array} tasks - Массив задач
 * @param {Object} filters - Объект с фильтрами
 * @returns {Array} Отфильтрованный массив
 */
export function filterTasks(tasks, filters) {
    let filtered = [...tasks];
    
    // Фильтр по статусу
    if (filters.status === 'active') {
        filtered = filtered.filter(t => !t.completed);
    } else if (filters.status === 'completed') {
        filtered = filtered.filter(t => t.completed);
    }
    
    // Фильтр по категории
    if (filters.category && filters.category !== 'all') {
        filtered = filtered.filter(t => t.category === filters.category);
    }
    
    // Фильтр по приоритету
    if (filters.priority && filters.priority !== 'all') {
        filtered = filtered.filter(t => t.priority === filters.priority);
    }
    
    // Поиск по тексту
    if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(t => 
            t.title.toLowerCase().includes(searchLower) ||
            (t.description && t.description.toLowerCase().includes(searchLower))
        );
    }
    
    return filtered;
}