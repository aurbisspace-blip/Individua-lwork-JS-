/**
 * Модуль для работы с localStorage
 */

const STORAGE_KEY = 'taskflow_tasks';

/**
 * Загружает задачи из localStorage
 * @returns {Array} Массив задач
 */
export function loadTasks() {
    const tasks = localStorage.getItem(STORAGE_KEY);
    if (!tasks) return [];
    
    try {
        const parsed = JSON.parse(tasks);
        // Восстанавливаем даты
        return parsed.map(task => ({
            ...task,
            createdAt: new Date(task.createdAt),
            dueDate: task.dueDate ? new Date(task.dueDate) : null
        }));
    } catch (error) {
        console.error('Ошибка загрузки задач:', error);
        return [];
    }
}

/**
 * Сохраняет задачи в localStorage
 * @param {Array} tasks - Массив задач
 */
export function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error('Ошибка сохранения задач:', error);
    }
}

/**
 * Добавляет задачу
 * @param {Object} task - Объект задачи
 * @returns {Array} Обновленный массив задач
 */
export function addTask(task) {
    const tasks = loadTasks();
    tasks.push(task);
    saveTasks(tasks);
    return tasks;
}

/**
 * Обновляет задачу
 * @param {string} id - ID задачи
 * @param {Object} updates - Обновления
 * @returns {Array} Обновленный массив задач
 */
export function updateTask(id, updates) {
    const tasks = loadTasks();
    const index = tasks.findIndex(t => t.id === id);
    if (index !== -1) {
        tasks[index] = { ...tasks[index], ...updates };
        saveTasks(tasks);
    }
    return tasks;
}

/**
 * Удаляет задачу
 * @param {string} id - ID задачи
 * @returns {Array} Обновленный массив задач
 */
export function deleteTask(id) {
    const tasks = loadTasks();
    const filtered = tasks.filter(t => t.id !== id);
    saveTasks(filtered);
    return filtered;
}