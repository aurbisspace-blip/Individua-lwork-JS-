/**
 * Модуль управления задачами
 */

import { generateId, validateTask, sortTasks, filterTasks } from './utils.js';
import { loadTasks, saveTasks, addTask as saveAddTask, updateTask as saveUpdateTask, deleteTask as saveDeleteTask } from './storage.js';

// Класс для управления задачами
class TaskManager {
    constructor() {
        this.tasks = [];
        this.listeners = [];
    }
    
    /**
     * Инициализация менеджера
     */
    init() {
        this.tasks = loadTasks();
        this.notifyListeners();
    }
    
    /**
     * Добавляет слушатель изменений
     * @param {Function} listener - Функция-слушатель
     */
    addListener(listener) {
        this.listeners.push(listener);
    }
    
    /**
     * Уведомляет слушателей об изменениях
     */
    notifyListeners() {
        this.listeners.forEach(listener => listener(this.tasks));
    }
    
    /**
     * Создает новую задачу
     * @param {Object} taskData - Данные задачи
     * @returns {Object|null} Созданная задача
     */
    createTask(taskData) {
        const newTask = {
            id: generateId(),
            title: taskData.title.trim(),
            description: taskData.description || '',
            category: taskData.category || 'Другое',
            priority: taskData.priority || 'medium',
            dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
            tags: taskData.tags ? taskData.tags.split(',').map(t => t.trim()) : [],
            completed: false,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        const validation = validateTask(newTask);
        if (!validation.isValid) {
            throw new Error(validation.errors.join(', '));
        }
        
        this.tasks.push(newTask);
        saveTasks(this.tasks);
        this.notifyListeners();
        return newTask;
    }
    
    /**
     * Обновляет задачу
     * @param {string} id - ID задачи
     * @param {Object} updates - Обновления
     */
    updateTask(id, updates) {
        const index = this.tasks.findIndex(t => t.id === id);
        if (index !== -1) {
            this.tasks[index] = {
                ...this.tasks[index],
                ...updates,
                updatedAt: new Date()
            };
            saveTasks(this.tasks);
            this.notifyListeners();
        }
    }
    
    /**
     * Переключает статус выполнения
     * @param {string} id - ID задачи
     */
    toggleComplete(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            this.updateTask(id, { completed: !task.completed });
        }
    }
    
    /**
     * Удаляет задачу
     * @param {string} id - ID задачи
     */
    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        saveTasks(this.tasks);
        this.notifyListeners();
    }
    
    /**
     * Получает задачи с фильтрацией и сортировкой
     * @param {Object} filters - Фильтры
     * @returns {Array} Отфильтрованные и отсортированные задачи
     */
    getFilteredTasks(filters = {}) {
        let filtered = filterTasks(this.tasks, filters);
        return sortTasks(filtered, filters.sortBy || 'date-desc');
    }
    
    /**
     * Получает статистику
     * @returns {Object} Статистика
     */
    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
        
        return { total, completed, progress };
    }
    
    /**
     * Получает задачу по ID
     * @param {string} id - ID задачи
     * @returns {Object|undefined}
     */
    getTaskById(id) {
        return this.tasks.find(t => t.id === id);
    }
}

export const taskManager = new TaskManager();