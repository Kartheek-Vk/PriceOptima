import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../services/api.js';

export default function useChatWorkspace() {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('What should I prioritize across demand, pricing, and inventory today?');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const loadConversations = useCallback(async () => {
    setLoadingConversations(true);

    try {
      const response = await apiClient.chat.conversations({ page: 1, limit: 30, sort: '-lastMessageAt' });
      const rows = response.data.data;
      setConversations(rows);
      setActiveConversationId((current) => current ?? rows[0]?._id ?? null);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load chat history.');
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) {
      setMessages([]);
      return;
    }

    setLoadingMessages(true);

    try {
      const response = await apiClient.chat.messages(conversationId, { page: 1, limit: 50, sort: 'createdAt' });
      setMessages(response.data.data);
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load messages.');
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    loadConversations().catch(() => undefined);
  }, [loadConversations]);

  useEffect(() => {
    loadMessages(activeConversationId).catch(() => undefined);
  }, [activeConversationId, loadMessages]);

  const startNewChat = useCallback(() => {
    setActiveConversationId(null);
    setMessages([]);
    setInput('');
    setError('');
  }, []);

  const selectConversation = useCallback((conversationId) => {
    setActiveConversationId(conversationId);
    setError('');
  }, []);

  const sendMessage = useCallback(
    async (messageText = input) => {
      const trimmed = messageText.trim();

      if (!trimmed) {
        return;
      }

      setSending(true);
      setError('');

        try {
          const response = await apiClient.chat.send({ message: trimmed, conversationId: activeConversationId });
          const data = response.data.data;

        setInput('');
        setActiveConversationId(data.conversationId);

        await Promise.all([loadConversations(), loadMessages(data.conversationId)]);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to send message right now.');
      } finally {
        setSending(false);
      }
    },
    [activeConversationId, input, loadConversations, loadMessages]
  );

  return {
    conversations,
    activeConversationId,
    messages,
    input,
    setInput,
    loadingConversations,
    loadingMessages,
    sending,
    error,
    loadConversations,
    startNewChat,
    selectConversation,
    sendMessage
  };
}
