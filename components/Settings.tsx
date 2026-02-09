
import React, { useState } from 'react';
import { Student, Teacher, User, AttendanceRecord, AttendanceStatus, StatusColors } from '../types';

interface SettingsProps {
  students: Student[];
  setStudents: (s: Student[]) => void;
  teachers: Teacher[];
  setTeachers: (t: Teacher[]) => void;
  classes: string[];
  setClasses: (c: string[]) => void;
  users: User[];
  setUsers: (u: User[]) => void;
  statusColors: StatusColors;
  setStatusColors: (colors: StatusColors) => void;
  onReset: () => void;
  currentUser: User;
  records: AttendanceRecord[];
}

const Settings: React.FC<SettingsProps> = ({ 
  students, setStudents, teachers, setTeachers, classes, setClasses, users, setUsers, 
  statusColors, setStatusColors, onReset, currentUser, records 
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'students' | 'teachers' | 'visuals' | 'users'>('students');
  const [newTeacher, setNewTeacher] = useState({ name: '', subject: '' });
  const [newStudent, setNewStudent] = useState({ name: '', class: '', gender: 'male' as 'male' | 'female' });
  const [newUser, setNewUser] = useState({ name: '', username: '', password: '', role: 'admin' as 'admin' | 'super_admin' });

  const isSuperAdmin = currentUser.role === 'super_admin';

  const addItem = (type: 'teacher' | 'student' | 'user') => {
    if (type === 'teacher' && newTeacher.name) {
      setTeachers([...teachers, { id: Date.now().toString(), name: newTeacher.name, subject: newTeacher.subject }]);
      setNewTeacher({ name: '', subject: '' });
    } else if (type === 'student' && newStudent.name && newStudent.class) {
      setStudents([...students, { 
        id: Date.now().toString(), 
        name: newStudent.name, 
        className: newStudent.class,
        gender: newStudent.gender
      }]);
      setNewStudent({ name: '', class: '', gender: 'male' });
    } else if (type === 'user' && newUser.username && newUser.password) {
      if (users.find(u => u.username === newUser.username)) {
        alert('اسم المستخدم موجود مسبقاً!');
        return;
      }
      setUsers([...users, { ...newUser }]);
      setNewUser({ name: '', username: '', password: '', role: 'admin' });
    }
  };

  const removeItem = (type: 'teacher' | 'student' | 'user', identifier: string) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;
    if (type === 'teacher') setTeachers(teachers.filter(t => t.id !== identifier));
    else if (type === 'student') setStudents(students.filter(s => s.id !== identifier));
    else if (type === 'user') {
      if (identifier === currentUser.username) {
        alert('لا يمكنك حذف حسابك الحالي!');
        return;
      }
      setUsers(users.filter(u => u.username !== identifier));
    }
  };

  const getConsecutiveAbsences = (studentId: string) => {
    const studentRecords = records
      .filter(r => r.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date));
    
    let count = 0;
    for (const record of studentRecords) {
      if (record.status === AttendanceStatus.ABSENT) count++;
      else break;
    }
    return count;
  };

  const exportTeachersPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const html = `
      <html dir="rtl" lang="ar">
      <head>
        <title>قائمة المعلمين</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap');
          body { font-family: 'Tajawal', sans-serif; padding: 40px; color: #1e293b; }
          h1 { text-align: center; color: #1e293b; margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #e2e8f0; padding: 15px; text-align: right; }
          th { background-color: #f8fafc; font-weight: 700; }
        </style>
      </head>
      <body>
        <h1>كشف أسماء الهيئة التدريسية</h1>
        <table>
          <thead>
            <tr><th>م</th><th>اسم المعلم</th><th>التخصص/المادة</th></tr>
          </thead>
          <tbody>
            ${teachers.map((t, i) => `<tr><td>${i+1}</td><td>${t.name}</td><td>${t.subject || 'معلم صف'}</td></tr>`).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Sub-tabs Navigation */}
      <div className="flex bg-white p-2 rounded-3xl shadow-sm border border-slate-100 max-w-4xl mx-auto overflow-x-auto no-scrollbar">
        {(['students', 'teachers', 'visuals', 'users'] as const).map(tab => {
          if (tab === 'users' && !isSuperAdmin) return null;
          return (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab)}
              className={`flex-1 min-w-[120px] py-4 rounded-2xl font-black text-sm transition-all ${activeSubTab === tab ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
            >
              {tab === 'students' ? '👤 الطلاب' : tab === 'teachers' ? '👨‍🏫 المعلمون' : tab === 'visuals' ? '🎨 المظهر' : '🔑 الإداريين'}
            </button>
          );
        })}
      </div>

      {/* Users Management - EXCLUSIVE TO SUPER ADMIN */}
      {activeSubTab === 'users' && isSuperAdmin && (
        <section className="bg-white rounded-[3.5rem] p-12 shadow-xl border border-slate-100 animate-fade-in">
          <div className="mb-12">
            <h3 className="text-2xl font-black text-slate-800">إدارة حسابات الإداريين</h3>
            <p className="text-slate-400 font-bold text-sm mt-1">إنشاء والتحكم في حسابات الدخول للوحة الإدارة</p>
          </div>

          <div className="grid md:grid-cols-5 gap-4 mb-10 bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
            <input className="bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-indigo-500 outline-none" placeholder="الاسم الكامل..." value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} />
            <input className="bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-indigo-500 outline-none" placeholder="اسم المستخدم..." value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} />
            <input className="bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-indigo-500 outline-none" type="password" placeholder="كلمة المرور..." value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
            <select className="bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-black focus:border-indigo-500 outline-none appearance-none" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as any})}>
              <option value="admin">إداري عادي</option>
              <option value="super_admin">مدير نظام</option>
            </select>
            <button onClick={() => addItem('user')} className="bg-indigo-600 text-white rounded-2xl font-black shadow-lg hover:bg-indigo-700 active:scale-95 transition-all">إضافة حساب</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.map(u => (
              <div key={u.username} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 flex justify-between items-center group hover:bg-white hover:shadow-xl transition-all">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${u.role === 'super_admin' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'} rounded-2xl flex items-center justify-center text-xl`}>
                    {u.role === 'super_admin' ? '👑' : '🛡️'}
                  </div>
                  <div>
                    <p className="font-black text-slate-800">{u.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">@{u.username} • {u.role === 'super_admin' ? 'مدير نظام' : 'إداري'}</p>
                  </div>
                </div>
                {u.username !== currentUser.username && (
                  <button onClick={() => removeItem('user', u.username)} className="text-rose-200 hover:text-rose-600 p-2 opacity-0 group-hover:opacity-100 transition-all">🗑️</button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Visuals Customization */}
      {activeSubTab === 'visuals' && (
        <section className="bg-white rounded-[3.5rem] p-12 shadow-xl border border-slate-100 animate-fade-in">
          <div className="mb-10">
            <h3 className="text-2xl font-black text-slate-800">تخصيص ألوان الحالات</h3>
            <p className="text-slate-400 font-bold text-sm mt-2">تحكم في الهوية البصرية لنظام تتبع الحضور</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {Object.values(AttendanceStatus).map(status => (
              <div key={status} className="bg-slate-50 p-6 rounded-[2.5rem] border-2 border-slate-100 transition-all hover:border-indigo-100">
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest">{status}</label>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <input 
                      type="color" 
                      value={statusColors[status]} 
                      onChange={(e) => setStatusColors({ ...statusColors, [status]: e.target.value })} 
                      className="w-14 h-14 rounded-2xl cursor-pointer border-4 border-white shadow-sm p-0 overflow-hidden" 
                    />
                    <div className="flex-1">
                      <input 
                        type="text" 
                        value={statusColors[status]} 
                        onChange={(e) => setStatusColors({ ...statusColors, [status]: e.target.value })} 
                        className="text-xs font-mono font-black w-full bg-white border-2 border-slate-100 rounded-xl px-3 py-3 outline-none focus:border-indigo-500 uppercase"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Teachers Management */}
      {activeSubTab === 'teachers' && (
        <section className="bg-white rounded-[3.5rem] p-12 shadow-xl border border-slate-100 animate-fade-in">
          <div className="flex justify-between items-center mb-12">
            <h3 className="text-2xl font-black text-slate-800">إدارة الكادر التعليمي</h3>
            <button onClick={exportTeachersPDF} className="bg-rose-50 text-rose-600 px-6 py-3 rounded-2xl font-black text-xs border border-rose-100 hover:bg-rose-100 transition-colors">طباعة PDF</button>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4 mb-10 bg-slate-50 p-8 rounded-[2.5rem]">
            <input className="bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-indigo-500 outline-none" placeholder="اسم المعلم..." value={newTeacher.name} onChange={e => setNewTeacher({...newTeacher, name: e.target.value})} />
            <input className="bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-indigo-500 outline-none" placeholder="المادة..." value={newTeacher.subject} onChange={e => setNewTeacher({...newTeacher, subject: e.target.value})} />
            <button onClick={() => addItem('teacher')} className="bg-indigo-600 text-white rounded-2xl font-black">إضافة معلم</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {teachers.map(t => (
              <div key={t.id} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 flex justify-between items-center group hover:bg-white hover:shadow-lg transition-all">
                <p className="font-black text-slate-800">{t.name}</p>
                <button onClick={() => removeItem('teacher', t.id)} className="text-rose-200 hover:text-rose-600 p-2 opacity-0 group-hover:opacity-100 transition-all">🗑️</button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Students Management */}
      {activeSubTab === 'students' && (
        <section className="bg-white rounded-[3.5rem] p-12 shadow-xl border border-slate-100 animate-fade-in">
          <h3 className="text-2xl font-black mb-12 text-slate-800">إدارة السجل الطلابي</h3>
          <div className="grid md:grid-cols-4 gap-6 mb-12 bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
            <input className="bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:border-indigo-500 outline-none" placeholder="الاسم الكامل..." value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} />
            <select className="bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-sm font-black focus:border-indigo-500 outline-none" value={newStudent.class} onChange={e => setNewStudent({...newStudent, class: e.target.value})}>
              <option value="">-- اختر الصف --</option>
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="flex gap-2 p-1 bg-white border-2 border-slate-100 rounded-2xl">
              <button onClick={() => setNewStudent({...newStudent, gender: 'male'})} className={`flex-1 rounded-xl font-black text-xs ${newStudent.gender === 'male' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>👦 ذكر</button>
              <button onClick={() => setNewStudent({...newStudent, gender: 'female'})} className={`flex-1 rounded-xl font-black text-xs ${newStudent.gender === 'female' ? 'bg-rose-500 text-white' : 'text-slate-400'}`}>👧 أنثى</button>
            </div>
            <button onClick={() => addItem('student')} className="bg-indigo-600 text-white rounded-2xl font-black">إضافة الطالب</button>
          </div>

          <div className="space-y-8">
            {classes.map(cls => {
              const classStudents = students.filter(s => s.className === cls);
              if (classStudents.length === 0) return null;
              return (
                <div key={cls} className="border-2 border-slate-50 rounded-[2.5rem] p-8 bg-slate-50/20">
                  <p className="font-black text-slate-800 text-xl mb-6">{cls}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {classStudents.map(s => {
                      const consecutive = getConsecutiveAbsences(s.id);
                      return (
                        <div key={s.id} className="flex justify-between items-center bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition-all group relative">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-slate-700">{s.name} {s.gender === 'female' ? '👧' : '👦'}</span>
                            {consecutive >= 3 && <span className="animate-pulse bg-rose-100 text-rose-600 w-8 h-8 flex items-center justify-center rounded-xl text-xs">⚠️</span>}
                          </div>
                          <button onClick={() => removeItem('student', s.id)} className="text-rose-200 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity p-2">🗑️</button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default Settings;
