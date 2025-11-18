import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Plus, Copy, Trash2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';
import axios from 'axios';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const WeeklyPlanner = () => {
  const [weeklyTasks, setWeeklyTasks] = useState({});
  const [newTaskDay, setNewTaskDay] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const { getThemeColors } = useTheme();
  const colors = getThemeColors();

  useEffect(() => {
    loadWeeklyTasks();
  }, []);

  useEffect(() => {
    localStorage.setItem('weeklyTasks', JSON.stringify(weeklyTasks));
  }, [weeklyTasks]);

  const loadWeeklyTasks = async () => {
    try {
      const response = await axios.get('/api/weekly');
      setWeeklyTasks(response.data.tasks);
    } catch (error) {
      const saved = localStorage.getItem('weeklyTasks');
      if (saved) {
        setWeeklyTasks(JSON.parse(saved));
      } else {
        // Initialize empty tasks for each day
        const initial = {};
        DAYS.forEach(day => {
          initial[day] = [];
        });
        setWeeklyTasks(initial);
      }
    }
  };

  const addTask = (day) => {
    if (!newTaskTitle.trim()) {
      toast.error('Please enter a task');
      return;
    }

    const task = {
      id: `${day}-${Date.now()}`,
      title: newTaskTitle,
      completed: false,
    };

    setWeeklyTasks({
      ...weeklyTasks,
      [day]: [...(weeklyTasks[day] || []), task],
    });

    setNewTaskTitle('');
    setNewTaskDay(null);
    toast.success('Task added!');

    // Save to backend
    try {
      axios.post('/api/weekly', { day, task });
    } catch (error) {
      console.error('Error saving to backend:', error);
    }
  };

  const deleteTask = (day, taskId) => {
    setWeeklyTasks({
      ...weeklyTasks,
      [day]: weeklyTasks[day].filter(task => task.id !== taskId),
    });
    toast.success('Task deleted');

    try {
      axios.delete(`/api/weekly/${taskId}`);
    } catch (error) {
      console.error('Error deleting from backend:', error);
    }
  };

  const toggleTask = (day, taskId) => {
    setWeeklyTasks({
      ...weeklyTasks,
      [day]: weeklyTasks[day].map(task =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      ),
    });
  };

  const copyTasksToDay = (sourceDay, targetDay) => {
    const tasks = weeklyTasks[sourceDay] || [];
    const newTasks = tasks.map(task => ({
      ...task,
      id: `${targetDay}-${Date.now()}-${Math.random()}`,
      completed: false,
    }));

    setWeeklyTasks({
      ...weeklyTasks,
      [targetDay]: [...(weeklyTasks[targetDay] || []), ...newTasks],
    });

    toast.success(`Copied ${tasks.length} tasks to ${targetDay}`);
  };

  const onDragEnd = (result) => {
    const { source, destination } = result;

    if (!destination) return;

    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    const sourceDay = source.droppableId;
    const destDay = destination.droppableId;

    const sourceTasks = Array.from(weeklyTasks[sourceDay] || []);
    const [movedTask] = sourceTasks.splice(source.index, 1);

    if (sourceDay === destDay) {
      sourceTasks.splice(destination.index, 0, movedTask);
      setWeeklyTasks({
        ...weeklyTasks,
        [sourceDay]: sourceTasks,
      });
    } else {
      const destTasks = Array.from(weeklyTasks[destDay] || []);
      movedTask.id = `${destDay}-${Date.now()}`;
      destTasks.splice(destination.index, 0, movedTask);

      setWeeklyTasks({
        ...weeklyTasks,
        [sourceDay]: sourceTasks,
        [destDay]: destTasks,
      });
    }

    toast.success('Task moved!');
  };

  return (
    <div className={`min-h-screen ${colors.bg} py-8 px-4 sm:px-6 lg:px-8`}>
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Weekly Planner</h1>
          <p className="text-gray-500">Organize your week with drag & drop</p>
        </motion.div>

        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {DAYS.map((day, index) => (
              <motion.div
                key={day}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <div className={`${colors.card} rounded-3xl shadow-xl overflow-hidden`}>
                  <div className={`${colors.accentBg} text-white p-4`}>
                    <h3 className="font-semibold text-lg">{day}</h3>
                    <p className="text-sm opacity-90">
                      {(weeklyTasks[day] || []).length} tasks
                    </p>
                  </div>

                  <div className="p-4">
                    <Droppable droppableId={day}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`min-h-[200px] space-y-2 ${
                            snapshot.isDraggingOver ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                          } rounded-xl p-2 transition-colors`}
                        >
                          {(weeklyTasks[day] || []).map((task, index) => (
                            <Draggable key={task.id} draggableId={task.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`p-3 rounded-xl border-2 ${
                                    task.completed
                                      ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                      : 'border-gray-200 dark:border-gray-700'
                                  } ${
                                    snapshot.isDragging ? 'shadow-2xl rotate-2' : ''
                                  } transition-all cursor-move`}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2 flex-1">
                                      <input
                                        type="checkbox"
                                        checked={task.completed}
                                        onChange={() => toggleTask(day, task.id)}
                                        className="w-4 h-4 rounded cursor-pointer"
                                      />
                                      <span className={`text-sm ${task.completed ? 'line-through text-gray-500' : ''}`}>
                                        {task.title}
                                      </span>
                                    </div>
                                    <button
                                      onClick={() => deleteTask(day, task.id)}
                                      className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded transition-colors"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>

                    {newTaskDay === day ? (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-3 space-y-2"
                      >
                        <input
                          type="text"
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') addTask(day);
                            if (e.key === 'Escape') setNewTaskDay(null);
                          }}
                          placeholder="Task title..."
                          className={`w-full px-3 py-2 ${colors.card} border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm`}
                          autoFocus
                        />
                        <div className="flex space-x-2">
                          <button
                            onClick={() => addTask(day)}
                            className={`flex-1 ${colors.accentBg} text-white py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity`}
                          >
                            Add
                          </button>
                          <button
                            onClick={() => setNewTaskDay(null)}
                            className="flex-1 border border-gray-300 dark:border-gray-600 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="mt-3 flex space-x-2">
                        <button
                          onClick={() => setNewTaskDay(day)}
                          className={`flex-1 ${colors.accentBg} text-white py-2 rounded-lg flex items-center justify-center space-x-1 text-sm font-medium hover:opacity-90 transition-opacity`}
                        >
                          <Plus size={16} />
                          <span>Add</span>
                        </button>
                        <div className="relative group">
                          <button className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                            <Copy size={16} />
                          </button>
                          <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-10">
                            <div className={`${colors.card} shadow-xl rounded-lg p-2 min-w-[120px] border border-gray-200 dark:border-gray-700`}>
                              <p className="text-xs text-gray-500 mb-2 px-2">Copy to:</p>
                              {DAYS.filter(d => d !== day).map(targetDay => (
                                <button
                                  key={targetDay}
                                  onClick={() => copyTasksToDay(day, targetDay)}
                                  className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                                >
                                  {targetDay}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </DragDropContext>
      </div>
    </div>
  );
};

export default WeeklyPlanner;
