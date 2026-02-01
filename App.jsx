import React, { useState, useEffect } from 'react';
import { Plus, Check, Trash2, Edit2, TrendingUp, Flame, Target, Calendar } from 'lucide-react';

const HabitTracker = () => {
  const [habits, setHabits] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitGoal, setNewHabitGoal] = useState('daily');
  const [isLoading, setIsLoading] = useState(true);

  // Load habits on mount
  useEffect(() => {
    loadHabits();
  }, []);

  const loadHabits = async () => {
    try {
      const result = await window.storage.get('habits-data');
      if (result && result.value) {
        setHabits(JSON.parse(result.value));
      }
      setIsLoading(false);
    } catch (error) {
      console.log('No existing habits found, starting fresh');
      setIsLoading(false);
    }
  };

  const saveHabits = async (updatedHabits) => {
    try {
      await window.storage.set('habits-data', JSON.stringify(updatedHabits));
    } catch (error) {
      console.error('Failed to save habits:', error);
    }
  };

  const getTodayString = () => {
    return new Date().toISOString().split('T')[0];
  };

  const addHabit = () => {
    if (!newHabitName.trim()) return;

    const newHabit = {
      id: Date.now().toString(),
      name: newHabitName.trim(),
      goal: newHabitGoal,
      completions: [],
      createdAt: new Date().toISOString()
    };

    const updatedHabits = [...habits, newHabit];
    setHabits(updatedHabits);
    saveHabits(updatedHabits);
    setNewHabitName('');
    setNewHabitGoal('daily');
    setShowAddForm(false);
  };

  const updateHabit = () => {
    if (!newHabitName.trim() || !editingHabit) return;

    const updatedHabits = habits.map(h =>
      h.id === editingHabit.id
        ? { ...h, name: newHabitName.trim(), goal: newHabitGoal }
        : h
    );

    setHabits(updatedHabits);
    saveHabits(updatedHabits);
    setEditingHabit(null);
    setNewHabitName('');
    setNewHabitGoal('daily');
  };

  const deleteHabit = (habitId) => {
    const updatedHabits = habits.filter(h => h.id !== habitId);
    setHabits(updatedHabits);
    saveHabits(updatedHabits);
  };

  const toggleCompletion = (habitId) => {
    const today = getTodayString();
    const updatedHabits = habits.map(habit => {
      if (habit.id === habitId) {
        const completions = habit.completions || [];
        const isCompleted = completions.includes(today);
        
        return {
          ...habit,
          completions: isCompleted
            ? completions.filter(date => date !== today)
            : [...completions, today]
        };
      }
      return habit;
    });

    setHabits(updatedHabits);
    saveHabits(updatedHabits);
  };

  const calculateStreak = (habit) => {
    if (!habit.completions || habit.completions.length === 0) return 0;

    const sortedDates = [...habit.completions].sort().reverse();
    const today = getTodayString();
    let streak = 0;
    let currentDate = new Date();

    // If not completed today, start from yesterday
    if (!sortedDates.includes(today)) {
      currentDate.setDate(currentDate.getDate() - 1);
    }

    for (let i = 0; i < sortedDates.length; i++) {
      const dateStr = currentDate.toISOString().split('T')[0];
      if (sortedDates.includes(dateStr)) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  };

  const getCompletionRate = (habit) => {
    if (!habit.completions || habit.completions.length === 0) return 0;
    
    const createdDate = new Date(habit.createdAt);
    const today = new Date();
    const daysSinceCreated = Math.floor((today - createdDate) / (1000 * 60 * 60 * 24)) + 1;
    
    return Math.round((habit.completions.length / daysSinceCreated) * 100);
  };

  const startEdit = (habit) => {
    setEditingHabit(habit);
    setNewHabitName(habit.name);
    setNewHabitGoal(habit.goal);
    setShowAddForm(false);
  };

  const cancelEdit = () => {
    setEditingHabit(null);
    setNewHabitName('');
    setNewHabitGoal('daily');
  };

  const isCompletedToday = (habit) => {
    const today = getTodayString();
    return habit.completions && habit.completions.includes(today);
  };

  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      days.push({
        date: date.toISOString().split('T')[0],
        day: date.toLocaleDateString('en-US', { weekday: 'short' })
      });
    }
    return days;
  };

  if (isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p style={styles.loadingText}>Loading your habits...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.titleSection}>
          <Flame size={36} color="#ff6b35" strokeWidth={2.5} />
          <h1 style={styles.title}>Habit Flow</h1>
        </div>
        <p style={styles.subtitle}>Build consistency, one day at a time</p>
      </div>

      {/* Stats Overview */}
      {habits.length > 0 && (
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <Target size={20} color="#ff6b35" />
            <div style={styles.statValue}>{habits.length}</div>
            <div style={styles.statLabel}>Active Habits</div>
          </div>
          <div style={styles.statCard}>
            <TrendingUp size={20} color="#4ecdc4" />
            <div style={styles.statValue}>
              {Math.max(...habits.map(h => calculateStreak(h)), 0)}
            </div>
            <div style={styles.statLabel}>Best Streak</div>
          </div>
          <div style={styles.statCard}>
            <Calendar size={20} color="#95e1d3" />
            <div style={styles.statValue}>
              {habits.filter(h => isCompletedToday(h)).length}
            </div>
            <div style={styles.statLabel}>Done Today</div>
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {(showAddForm || editingHabit) && (
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>
            {editingHabit ? 'Edit Habit' : 'New Habit'}
          </h3>
          <input
            type="text"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="Habit name (e.g., Morning meditation)"
            style={styles.input}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                editingHabit ? updateHabit() : addHabit();
              }
            }}
            autoFocus
          />
          <select
            value={newHabitGoal}
            onChange={(e) => setNewHabitGoal(e.target.value)}
            style={styles.select}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="custom">Custom</option>
          </select>
          <div style={styles.formActions}>
            <button
              onClick={editingHabit ? updateHabit : addHabit}
              style={styles.saveButton}
            >
              {editingHabit ? 'Update' : 'Add Habit'}
            </button>
            <button
              onClick={() => {
                if (editingHabit) {
                  cancelEdit();
                } else {
                  setShowAddForm(false);
                  setNewHabitName('');
                  setNewHabitGoal('daily');
                }
              }}
              style={styles.cancelButton}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Add Habit Button */}
      {!showAddForm && !editingHabit && (
        <button
          onClick={() => setShowAddForm(true)}
          style={styles.addButton}
        >
          <Plus size={20} />
          <span>Add New Habit</span>
        </button>
      )}

      {/* Habits List */}
      {habits.length === 0 ? (
        <div style={styles.emptyState}>
          <Target size={64} color="#e0e0e0" />
          <h2 style={styles.emptyTitle}>No habits yet</h2>
          <p style={styles.emptyText}>
            Start building better habits today. Click "Add New Habit" to begin your journey.
          </p>
        </div>
      ) : (
        <div style={styles.habitsList}>
          {habits.map((habit) => {
            const streak = calculateStreak(habit);
            const completionRate = getCompletionRate(habit);
            const completed = isCompletedToday(habit);
            const last7Days = getLast7Days();

            return (
              <div
                key={habit.id}
                style={{
                  ...styles.habitCard,
                  ...(completed ? styles.habitCardCompleted : {})
                }}
              >
                <div style={styles.habitHeader}>
                  <div style={styles.habitInfo}>
                    <h3 style={styles.habitName}>{habit.name}</h3>
                    <div style={styles.habitMeta}>
                      <span style={styles.habitGoal}>{habit.goal}</span>
                      {streak > 0 && (
                        <span style={styles.streakBadge}>
                          <Flame size={14} />
                          {streak} day{streak !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={styles.habitActions}>
                    <button
                      onClick={() => toggleCompletion(habit.id)}
                      style={{
                        ...styles.checkButton,
                        ...(completed ? styles.checkButtonActive : {})
                      }}
                    >
                      <Check size={24} strokeWidth={3} />
                    </button>
                    <button
                      onClick={() => startEdit(habit)}
                      style={styles.iconButton}
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete "${habit.name}"?`)) {
                          deleteHabit(habit.id);
                        }
                      }}
                      style={styles.iconButton}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                {/* Weekly Calendar View */}
                <div style={styles.weeklyView}>
                  {last7Days.map(({ date, day }) => {
                    const isDone = habit.completions && habit.completions.includes(date);
                    const isToday = date === getTodayString();
                    return (
                      <div key={date} style={styles.dayBox}>
                        <div
                          style={{
                            ...styles.dayLabel,
                            ...(isToday ? styles.dayLabelToday : {})
                          }}
                        >
                          {day}
                        </div>
                        <div
                          style={{
                            ...styles.dayIndicator,
                            ...(isDone ? styles.dayIndicatorDone : {}),
                            ...(isToday && !isDone ? styles.dayIndicatorToday : {})
                          }}
                        >
                          {isDone && <Check size={12} strokeWidth={3} />}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Progress Bar */}
                <div style={styles.progressSection}>
                  <div style={styles.progressLabel}>
                    Completion Rate: <strong>{completionRate}%</strong>
                  </div>
                  <div style={styles.progressBar}>
                    <div
                      style={{
                        ...styles.progressFill,
                        width: `${completionRate}%`
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={styles.footer}>
        <p style={styles.footerText}>
          Your progress is automatically saved
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    padding: '20px',
    fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, sans-serif",
    color: '#ffffff',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid rgba(255, 107, 53, 0.2)',
    borderTop: '4px solid #ff6b35',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  '@keyframes spin': {
    '0%': { transform: 'rotate(0deg)' },
    '100%': { transform: 'rotate(360deg)' }
  },
  loadingText: {
    marginTop: '20px',
    fontSize: '16px',
    color: '#95e1d3',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
    paddingTop: '20px',
  },
  titleSection: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    marginBottom: '8px',
  },
  title: {
    fontSize: '48px',
    fontWeight: '800',
    margin: 0,
    background: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    letterSpacing: '-1px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#95e1d3',
    margin: 0,
    fontWeight: '400',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '16px',
    maxWidth: '800px',
    margin: '0 auto 32px',
  },
  statCard: {
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    borderRadius: '16px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  },
  statValue: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#ffffff',
  },
  statLabel: {
    fontSize: '13px',
    color: '#95e1d3',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: '500',
  },
  formCard: {
    maxWidth: '600px',
    margin: '0 auto 24px',
    background: 'rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(10px)',
    borderRadius: '20px',
    padding: '28px',
    border: '1px solid rgba(255, 255, 255, 0.15)',
  },
  formTitle: {
    fontSize: '22px',
    fontWeight: '700',
    marginBottom: '20px',
    color: '#ffffff',
  },
  input: {
    width: '100%',
    padding: '14px 16px',
    fontSize: '16px',
    border: '2px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    marginBottom: '12px',
    background: 'rgba(255, 255, 255, 0.05)',
    color: '#ffffff',
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'all 0.3s ease',
  },
  select: {
    width: '100%',
    padding: '14px 16px',
    fontSize: '16px',
    border: '2px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    marginBottom: '20px',
    background: 'rgba(255, 255, 255, 0.05)',
    color: '#ffffff',
    fontFamily: 'inherit',
    outline: 'none',
    cursor: 'pointer',
  },
  formActions: {
    display: 'flex',
    gap: '12px',
  },
  saveButton: {
    flex: 1,
    padding: '14px 24px',
    fontSize: '16px',
    fontWeight: '600',
    background: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    fontFamily: 'inherit',
  },
  cancelButton: {
    flex: 1,
    padding: '14px 24px',
    fontSize: '16px',
    fontWeight: '600',
    background: 'rgba(255, 255, 255, 0.1)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  addButton: {
    maxWidth: '600px',
    width: '100%',
    margin: '0 auto 32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '16px',
    fontSize: '16px',
    fontWeight: '600',
    background: 'rgba(255, 107, 53, 0.15)',
    color: '#ff6b35',
    border: '2px dashed #ff6b35',
    borderRadius: '16px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontFamily: 'inherit',
  },
  habitsList: {
    maxWidth: '800px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  habitCard: {
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(10px)',
    borderRadius: '20px',
    padding: '24px',
    border: '2px solid rgba(255, 255, 255, 0.1)',
    transition: 'all 0.3s ease',
  },
  habitCardCompleted: {
    borderColor: '#4ecdc4',
    background: 'rgba(78, 205, 196, 0.1)',
  },
  habitHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '20px',
  },
  habitInfo: {
    flex: 1,
  },
  habitName: {
    fontSize: '22px',
    fontWeight: '700',
    margin: '0 0 8px 0',
    color: '#ffffff',
  },
  habitMeta: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  habitGoal: {
    fontSize: '13px',
    color: '#95e1d3',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: '500',
  },
  streakBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 10px',
    background: 'rgba(255, 107, 53, 0.2)',
    color: '#ff6b35',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
  },
  habitActions: {
    display: 'flex',
    gap: '8px',
  },
  checkButton: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    border: '2px solid rgba(255, 255, 255, 0.2)',
    background: 'rgba(255, 255, 255, 0.05)',
    color: '#ffffff',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
  },
  checkButtonActive: {
    background: '#4ecdc4',
    borderColor: '#4ecdc4',
    transform: 'scale(1.05)',
  },
  iconButton: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    border: 'none',
    background: 'rgba(255, 255, 255, 0.08)',
    color: '#ffffff',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
  },
  weeklyView: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '8px',
    marginBottom: '20px',
  },
  dayBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
  },
  dayLabel: {
    fontSize: '11px',
    color: '#95e1d3',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  dayLabelToday: {
    color: '#ff6b35',
  },
  dayIndicator: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    background: 'rgba(255, 255, 255, 0.08)',
    border: '2px solid rgba(255, 255, 255, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
  },
  dayIndicatorDone: {
    background: '#4ecdc4',
    borderColor: '#4ecdc4',
    color: '#ffffff',
  },
  dayIndicatorToday: {
    borderColor: '#ff6b35',
  },
  progressSection: {
    marginTop: '16px',
  },
  progressLabel: {
    fontSize: '13px',
    color: '#95e1d3',
    marginBottom: '8px',
    fontWeight: '500',
  },
  progressBar: {
    height: '8px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '10px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #4ecdc4 0%, #95e1d3 100%)',
    borderRadius: '10px',
    transition: 'width 0.6s ease',
  },
  emptyState: {
    maxWidth: '500px',
    margin: '60px auto',
    textAlign: 'center',
    padding: '40px 20px',
  },
  emptyTitle: {
    fontSize: '28px',
    fontWeight: '700',
    margin: '20px 0 12px',
    color: '#ffffff',
  },
  emptyText: {
    fontSize: '16px',
    color: '#95e1d3',
    lineHeight: '1.6',
  },
  footer: {
    maxWidth: '800px',
    margin: '40px auto 0',
    textAlign: 'center',
    paddingTop: '20px',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
  },
  footerText: {
    fontSize: '14px',
    color: '#95e1d3',
    margin: 0,
  },
};

// Add keyframes animation for spinner
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');
  
  input:focus, select:focus {
    border-color: #ff6b35 !important;
  }
  
  button:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
  }
  
  button:active:not(:disabled) {
    transform: translateY(0);
  }
`;
document.head.appendChild(styleSheet);

export default HabitTracker;
