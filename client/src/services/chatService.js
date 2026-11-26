import api from './api';

const chatService = {
  sendMessage: async (message, conversationId = null, mode = 'college') => {
    const { data } = await api.post('/chat', { message, conversationId, mode });
    return data.data;
  },
  getConversations: async () => {
    const { data } = await api.get('/chat/conversations');
    return data.data;
  },
  getConversationMessages: async (id) => {
    const { data } = await api.get(`/chat/conversations/${id}`);
    return data.data;
  },
  deleteConversation: async (id) => {
    const { data } = await api.delete(`/chat/conversations/${id}`);
    return data;
  },
  submitFeedback: async (message, category) => {
    const { data } = await api.post('/feedback', { message, category });
    return data;
  },
  getMyFeedback: async () => {
    const { data } = await api.get('/feedback/my');
    return data.data;
  },
  submitSeniorTip: async (tipText, category) => {
    const { data } = await api.post('/feedback/senior-tip', { tipText, category });
    return data;
  },
  getApprovedSeniorTips: async (category = 'All') => {
    const { data } = await api.get(`/feedback/senior-tips?category=${category}`);
    return data.data;
  },
};

export default chatService;
