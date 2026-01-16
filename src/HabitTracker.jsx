import React, { useState, useEffect, useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, Rectangle 
} from 'recharts';
import { 
  Settings, ChevronLeft, ChevronRight, Plus, Trash2, Activity, Calendar, Clock, BarChart3 
} from 'lucide-react';

// --- Configuration ---
const DEFAULT_HABITS = [
  { id: '1', name: 'Deep Work', color: '#6366f1' }, // Indigo
  { id: '2', name: 'Workout', color: '#f43f5e' },   // Rose
  { id: '3', name: 'Sleep', color: '#3b82f6' },     // Blue
  { id: '4', name: 'Reading', color: '#10b981' },   // Emerald
  { id: '5', name: 'Social', color: '#f59e0b' },    // Amber
];

const HOURS = Array.from({ length: 24 }, (_, i) => i);

// --- Custom Components ---

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 backdrop-blur-md p-3 border border-slate-100 shadow-xl rounded-xl">
        <p className="text-sm font-semibold text-slate-700 mb-1">{label}</p>
        <p className="text-xs text-slate-500">
          <span className="inline-block w-2 h-2 rounded-full mr-2" style={{ backgroundColor: payload[0].color || payload[0].fill }}></span>
          {payload[0].value} Hours
        </p>
      </div>
    );
  }
  return null;
};

const HabitTracker = () => {
  // --- State ---
  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem('ht_habits');
    return saved ? JSON.parse(saved) : DEFAULT_HABITS;
  });

  const [schedule, setSchedule] = useState(() => {
    const saved = localStorage.getItem('ht_schedule');
    return saved ? JSON.parse(saved) : {};
  });

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [activeHabitId, setActiveHabitId] = useState(habits[0].id);
  const [isManageMode, setIsManageMode] = useState(false);

  // --- Persistence ---
  useEffect(() => { localStorage.setItem('ht_habits', JSON.stringify(habits)); }, [habits]);
  useEffect(() => { localStorage.setItem('ht_schedule', JSON.stringify(schedule)); }, [schedule]);

  // --- Logic ---
  const getDateKey = (date) => date.toISOString().split('T')[0];
  const currentDateKey = getDateKey(selectedDate);

  const changeDate = (days) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const toggleHour = (hour) => {
    setSchedule(prev => {
      const dayData = prev[currentDateKey] || {};
      const newDayData = { ...dayData };
      if (newDayData[hour] === activeHabitId) delete newDayData[hour];
      else newDayData[hour] = activeHabitId;
      return { ...prev, [currentDateKey]: newDayData };
    });
  };

  // --- Analytics ---
  const weeklyData = useMemo(() => {
    const data = {};
    habits.forEach(h => data[h.id] = 0);
    for (let i = 0; i < 7; i++) {
      const d = new Date(selectedDate);
      d.setDate(d.getDate() - i);
      const daySchedule = schedule[getDateKey(d)] || {};
      Object.values(daySchedule).forEach(hid => { if (data[hid] !== undefined) data[hid]++; });
    }
    return habits.map(h => ({ name: h.name, value: data[h.id], color: h.color })).filter(i => i.value > 0);
  }, [schedule, habits, selectedDate]);

  const consistencyData = useMemo(() => {
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(selectedDate);
      d.setDate(d.getDate() - i);
      const count = Object.keys(schedule[getDateKey(d)] || {}).length;
      result.push({
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        hours: count,
        fill: count >= 8 ? '#10b981' : '#6366f1' // Green if productive, else Indigo
      });
    }
    return result;
  }, [schedule, selectedDate]);

  const totalHoursLogged = Object.keys(schedule[currentDateKey] || {}).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-20 selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Top Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-200">
              <Activity className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">Habit<span className="text-indigo-600">Sync</span></h1>
          </div>
          
          <button 
            onClick={() => setIsManageMode(!isManageMode)}
            className={`p-2 rounded-full transition-all duration-300 ${isManageMode ? 'bg-slate-900 text-white rotate-90' : 'hover:bg-slate-100 text-slate-500'}`}
          >
            <Settings size={20} />
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6 space-y-8">
        
        {/* Date Navigator */}
        <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Dashboard</h2>
            <p className="text-slate-500 mt-1">Track your consistency and analyze trends.</p>
          </div>
          <div className="flex items-center bg-white border border-slate-200 rounded-2xl p-1 shadow-sm">
            <button onClick={() => changeDate(-1)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-500 transition-colors"><ChevronLeft size={20}/></button>
            <div className="px-6 font-medium text-slate-700 min-w-[140px] text-center flex items-center justify-center gap-2">
              <Calendar size={16} className="text-indigo-500"/>
              {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </div>
            <button onClick={() => changeDate(1)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-500 transition-colors"><ChevronRight size={20}/></button>
          </div>
        </div>

        {/* ANALYTICS SECTION */}
        {!isManageMode && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left: Consistency Chart */}
            <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-[0_2px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 hover:shadow-lg transition-shadow duration-300">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <BarChart3 size={18} className="text-indigo-500"/> Consistency Trend
                </h3>
                <span className="text-xs font-medium px-2 py-1 bg-green-100 text-green-700 rounded-full">Last 7 Days</span>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={consistencyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.2}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <Tooltip content={<CustomTooltip />} cursor={{fill: 'transparent'}} />
                    <Bar 
                      dataKey="hours" 
                      fill="url(#colorBar)" 
                      radius={[6, 6, 0, 0]} 
                      barSize={40}
                      activeBar={<Rectangle fill="#4f46e5" stroke="#4f46e5" />}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right: Breakdown Donut */}
            <div className="bg-white rounded-3xl p-6 shadow-[0_2px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 hover:shadow-lg transition-shadow duration-300 flex flex-col">
              <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                <Clock size={18} className="text-indigo-500"/> Time Distribution
              </h3>
              <div className="flex-1 min-h-[250px] relative">
                {weeklyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={weeklyData}
                        innerRadius={60}
                        outerRadius={85}
                        paddingAngle={4}
                        dataKey="value"
                        cornerRadius={6}
                        stroke="none"
                      >
                        {weeklyData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" iconSize={8} wrapperStyle={{fontSize: '12px', color: '#64748b'}}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <div className="p-4 bg-slate-50 rounded-full mb-3"><Activity size={24} className="opacity-20"/></div>
                    <p className="text-sm">No data recorded this week</p>
                  </div>
                )}
                {/* Center Text for Donut */}
                {weeklyData.length > 0 && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-8">
                    <div className="text-center">
                      <span className="block text-2xl font-bold text-slate-800">{weeklyData.reduce((a, b) => a + b.value, 0)}</span>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Hours</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* EDITOR MODE */}
        {isManageMode && (
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 animation-fade-in">
             <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                <h3 className="font-bold text-xl text-slate-800">Customize Identities</h3>
                <button onClick={() => setIsManageMode(false)} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">Done</button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {habits.map((h, idx) => (
                  <div key={h.id} className="group flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-transparent hover:border-slate-200 transition-all">
                    <div className="relative">
                      <input 
                        type="color" 
                        value={h.color}
                        onChange={(e) => {
                          const newHabits = [...habits];
                          newHabits[idx].color = e.target.value;
                          setHabits(newHabits);
                        }}
                        className="w-10 h-10 rounded-xl cursor-pointer opacity-0 absolute inset-0 z-10"
                      />
                      <div className="w-10 h-10 rounded-xl shadow-sm border-2 border-white" style={{backgroundColor: h.color}}></div>
                    </div>
                    <input 
                      type="text" 
                      value={h.name}
                      onChange={(e) => {
                        const newHabits = [...habits];
                        newHabits[idx].name = e.target.value;
                        setHabits(newHabits);
                      }}
                      className="flex-1 bg-transparent text-slate-700 font-medium border-none focus:ring-0 placeholder:text-slate-400"
                      placeholder="Habit Name"
                    />
                    <button 
                      onClick={() => setHabits(habits.filter(habit => habit.id !== h.id))}
                      className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                <button 
                  onClick={() => setHabits([...habits, { id: Date.now().toString(), name: 'New Habit', color: '#000000' }])}
                  className="flex items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 hover:border-indigo-300 hover:text-indigo-500 hover:bg-indigo-50/50 transition-all font-medium"
                >
                  <Plus size={20} /> Add New
                </button>
             </div>
          </div>
        )}

        {/* BOTTOM SECTION: Input Grid */}
        <div className="bg-white rounded-3xl shadow-[0_2px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden">
          
          {/* Toolbar */}
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
              <div>
                <h3 className="font-bold text-slate-800 text-lg">Daily Log</h3>
                <p className="text-sm text-slate-500">
                  <span className="font-semibold text-indigo-600">{totalHoursLogged}</span>/24 hours tracked
                </p>
              </div>
              
              {/* Habit Selector Pills */}
              <div className="flex flex-wrap gap-2">
                {habits.map(h => (
                  <button
                    key={h.id}
                    onClick={() => setActiveHabitId(h.id)}
                    className={`
                      relative px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2
                      ${activeHabitId === h.id 
                        ? 'text-white shadow-lg ring-2 ring-offset-2 ring-offset-white transform scale-105' 
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'}
                    `}
                    style={activeHabitId === h.id ? { backgroundColor: h.color, '--tw-ring-color': h.color } : {}}
                  >
                    {activeHabitId === h.id && <div className="w-1.5 h-1.5 rounded-full bg-white/50 animate-pulse" />}
                    {h.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Grid Area */}
          <div className="p-6 md:p-8 bg-white">
            <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3 md:gap-4">
              {HOURS.map(hour => {
                const habitId = schedule[currentDateKey]?.[hour];
                const habit = habits.find(h => h.id === habitId);
                const formattedHour = `${hour.toString().padStart(2, '0')}:00`;

                return (
                  <button
                    key={hour}
                    onClick={() => toggleHour(hour)}
                    className={`
                      group relative h-24 rounded-2xl flex flex-col items-start justify-between p-3.5 transition-all duration-200
                      ${habit ? 'shadow-md scale-100' : 'bg-slate-50 border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30'}
                    `}
                    style={habit ? { backgroundColor: habit.color } : {}}
                  >
                    <span className={`text-xs font-semibold tracking-wide ${habit ? 'text-white/90' : 'text-slate-400 group-hover:text-indigo-400'}`}>
                      {formattedHour}
                    </span>
                    
                    {habit ? (
                      <span className="font-bold text-sm text-white w-full text-left truncate drop-shadow-sm">
                        {habit.name}
                      </span>
                    ) : (
                      <div className="w-full flex justify-end">
                        <div className="w-6 h-6 rounded-full bg-white/0 border-2 border-slate-200 group-hover:border-indigo-300 transition-colors" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

      </main>
    </div>
  );
};

export default HabitTracker;