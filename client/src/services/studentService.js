import api from './api';

const studentService = {
  getDashboard: async () => {
    const { data } = await api.get('/student/dashboard');
    return data.data;
  },
  getAttendance: async () => {
    const { data } = await api.get('/student/attendance');
    return data.data;
  },
  getMarks: async () => {
    const { data } = await api.get('/student/marks');
    return data.data;
  },
  getTimetable: async () => {
    const { data } = await api.get('/student/timetable');
    return data.data;
  },
  getAssignments: async () => {
    const { data } = await api.get('/student/assignments');
    return data.data;
  },
  submitAssignment: async (id) => {
    const { data } = await api.post(`/student/assignments/${id}/submit`);
    return data;
  },
  getEvents: async (category = 'All') => {
    const { data } = await api.get(`/student/events?category=${category}`);
    return data.data;
  },
  getLeaderboard: async (filter = 'branch') => {
    const { data } = await api.get(`/student/leaderboard?filter=${filter}`);
    return data.data;
  },
  getResources: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const { data } = await api.get(`/student/resources?${query}`);
    return data.data;
  },
  getBusRoutes: async () => {
    const { data } = await api.get('/student/bus-routes');
    return data.data;
  },
  getHolidays: async () => {
    const { data } = await api.get('/student/holidays');
    return data.data;
  },
};

export default studentService;
