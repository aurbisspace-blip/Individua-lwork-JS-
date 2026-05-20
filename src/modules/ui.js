/**
 * Модуль UI для отображения задач
 */

import { formatDate, isOverdue, showNotification } from './utils.js';

let currentFilters = {
    status: 'all',
    category: 'all',
    priority: 'all',
    search: '',
    sortBy: 'date-desc'
};

/**
 * Рендерит список задач
 * @param {Array} tasks - Массив задач
 */
export function renderTasks(tasks) {
    const container = document.getElementById('tasksContainer');
    
    if (!tasks || tasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h3>Нет задач</h3>
                <p>Создайте новую задачу, нажав кнопку "Новая задача"</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = tasks.map(task => createTaskCard(task)).join('');
    attachTaskEventListeners();
}

/**
 * Создает карточку задачи
 * @param {Object} task - Объект задачи
 * @returns {string} HTML карточки
 */
function createTaskCard(task) {
    const priorityClass = {
        high: 'priority-high',
        medium: 'priority-medium',
        low: 'priority-low'
    }[task.priority];
    
    const priorityIcon = {
        high: '🔴',
        medium: '🟡',
        low: '🟢'
    }[task.priority];
    
    const isTaskOverdue = !task.completed && isOverdue(task.dueDate);
    const overdueClass = isTaskOverdue ? 'overdue' : '';
    
    const dueDateText = task.dueDate ? formatDate(task.dueDate) : null;
    
    return `
        <div class="task-card ${task.completed ? 'completed' : ''} ${overdueClass}" data-task-id="${task.id}">
            <div class="task-header">
                <div class="task-title">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
                    <h3 class="${task.completed ? 'completed' : ''}">${escapeHtml(task.title)}</h3>
                </div>
                <div class="task-actions">
                    <button class="edit-btn" data-id="${task.id}" title="Редактировать">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" data-id="${task.id}" title="Удалить">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            
            <div class="task-details">
                <span class="task-category">📂 ${escapeHtml(task.category)}</span>
                <span class="${priorityClass}">${priorityIcon} ${getPriorityText(task.priority)}</span>
                ${dueDateText ? `<span class="${isTaskOverdue ? 'priority-high' : ''}">📅 ${dueDateText}</span>` : ''}
            </div>
            
            ${task.description ? `
                <div class="task-description">
                    ${escapeHtml(task.description)}
                </div>
            ` : ''}
            
            ${task.tags && task.tags.length > 0 ? `
                <div class="task-tags">
                    ${task.tags.map(tag => `<span class="tag">#${escapeHtml(tag)}</span>`).join('')}
                </div>
            ` : ''}
        </div>
    `;
}

/**
 * Экранирует HTML специальные символы
 * @param {string} str - Строка для экранирования
 * @returns {string}
 */
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Добавляет обработчики событий для карточек задач
 */
export function attachTaskEventListeners() {
    document.querySelectorAll('.task-checkbox').forEach(checkbox => {
        checkbox.removeEventListener('change', handleCheckboxChange);
        checkbox.addEventListener('change', handleCheckboxChange);
    });
    
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.removeEventListener('click', handleEditClick);
        btn.addEventListener('click', handleEditClick);
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.removeEventListener('click', handleDeleteClick);
        btn.addEventListener('click', handleDeleteClick);
    });
}

/**
 * Обработчик изменения чекбокса
 * @param {Event} e - Событие
 */
function handleCheckboxChange(e) {
    e.stopPropagation();
    const id = e.target.getAttribute('data-id');
    if (id && window.taskFlow) {
        window.taskFlow.taskManager.toggleComplete(id);
        showNotification('Статус задачи обновлен', 'success');
    }
}

/**
 * Обработчик клика по кнопке редактирования
 * @param {Event} e - Событие
 */
function handleEditClick(e) {
    e.stopPropagation();
    const id = e.currentTarget.getAttribute('data-id');
    if (id && window.taskFlow) {
        window.taskFlow.openEditModal(id);
    }
}

/**
 * Обработчик клика по кнопке удаления
 * @param {Event} e - Событие
 */
function handleDeleteClick(e) {
    e.stopPropagation();
    const id = e.currentTarget.getAttribute('data-id');
    if (id && confirm('Вы уверены, что хотите удалить эту задачу?')) {
        if (window.taskFlow) {
            window.taskFlow.taskManager.deleteTask(id);
            showNotification('Задача удалена', 'success');
        }
    }
}

/**
 * Обновляет активную кнопку фильтра
 * @param {string} activeFilter - Активный фильтр
 */
export function updateFilterButtons(activeFilter) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        const filter = item.getAttribute('data-filter');
        if (filter === activeFilter) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

/**
 * Обновляет статистику в боковой панели
 * @param {Array} tasks - Массив задач
 */
export function updateStats(tasks) {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
    
    const allCount = document.getElementById('allCount');
    const activeCount = document.getElementById('activeCount');
    const completedCount = document.getElementById('completedCount');
    
    if (allCount) allCount.textContent = total;
    if (activeCount) activeCount.textContent = active;
    if (completedCount) completedCount.textContent = completed;
    
    const statTotal = document.getElementById('statTotal');
    const statCompleted = document.getElementById('statCompleted');
    const statProgress = document.getElementById('statProgress');
    const progressFill = document.getElementById('progressFill');
    
    if (statTotal) statTotal.textContent = total;
    if (statCompleted) statCompleted.textContent = completed;
    if (statProgress) statProgress.textContent = `${progress}%`;
    if (progressFill) progressFill.style.width = `${progress}%`;
}

/**
 * Устанавливает текущие фильтры
 * @param {Object} filters - Объект с фильтрами
 */
export function setCurrentFilters(filters) {
    currentFilters = { ...currentFilters, ...filters };
}

/**
 * Отображает текущие фильтры
 */
export function renderCurrentFilters() {
    console.log('Текущие фильтры:', currentFilters);
}

/**
 * Вспомогательная функция для получения текста приоритета
 * @param {string} priority - Приоритет
 * @returns {string}
 */
function getPriorityText(priority) {
    const texts = {
        high: 'Высокий',
        medium: 'Средний',
        low: 'Низкий'
    };
    return texts[priority] || priority;
}

export { handleCheckboxChange, handleEditClick, handleDeleteClick, getPriorityText };