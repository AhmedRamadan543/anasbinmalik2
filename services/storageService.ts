
import { Student, Teacher, AttendanceRecord, User, StatusColors } from '../types';
import { INITIAL_STUDENTS, INITIAL_TEACHERS, INITIAL_CLASSES, DEFAULT_STATUS_COLORS } from '../constants';

const KEYS = {
  STUDENTS: 'abm_students_data_v4',
  TEACHERS: 'abm_teachers_data_v4',
  RECORDS: 'abm_records_data_v4',
  CLASSES: 'abm_classes_data_v4',
  USERS: 'abm_users_data_v4',
  COLORS: 'abm_status_colors_v4'
};

export const storage = {
  getStudents: (): Student[] => {
    const data = localStorage.getItem(KEYS.STUDENTS);
    return data ? JSON.parse(data) : INITIAL_STUDENTS;
  },
  saveStudents: (data: Student[]) => localStorage.setItem(KEYS.STUDENTS, JSON.stringify(data)),

  getTeachers: (): Teacher[] => {
    const data = localStorage.getItem(KEYS.TEACHERS);
    return data ? JSON.parse(data) : INITIAL_TEACHERS;
  },
  saveTeachers: (data: Teacher[]) => localStorage.setItem(KEYS.TEACHERS, JSON.stringify(data)),

  getClasses: (): string[] => {
    const data = localStorage.getItem(KEYS.CLASSES);
    return data ? JSON.parse(data) : INITIAL_CLASSES;
  },
  saveClasses: (data: string[]) => localStorage.setItem(KEYS.CLASSES, JSON.stringify(data)),

  getRecords: (): AttendanceRecord[] => {
    const data = localStorage.getItem(KEYS.RECORDS);
    return data ? JSON.parse(data) : [];
  },
  saveRecords: (data: AttendanceRecord[]) => localStorage.setItem(KEYS.RECORDS, JSON.stringify(data)),

  getUsers: (): User[] => {
    const data = localStorage.getItem(KEYS.USERS);
    const initialUser: User = { 
      username: 'admin', 
      password: '123', 
      name: 'المدير العام', 
      role: 'super_admin' 
    };
    return data ? JSON.parse(data) : [initialUser];
  },
  saveUsers: (data: User[]) => localStorage.setItem(KEYS.USERS, JSON.stringify(data)),

  getColors: (): StatusColors => {
    const data = localStorage.getItem(KEYS.COLORS);
    return data ? JSON.parse(data) : DEFAULT_STATUS_COLORS;
  },
  saveColors: (data: StatusColors) => localStorage.setItem(KEYS.COLORS, JSON.stringify(data)),

  clearAll: () => {
    Object.values(KEYS).forEach(key => localStorage.removeItem(key));
    window.location.reload();
  }
};
