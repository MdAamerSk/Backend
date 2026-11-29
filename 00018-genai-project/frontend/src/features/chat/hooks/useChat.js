import { useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getConversationMessages,
  getConversations,
  streamMessageRequest,
} from "../api/chatApi.js";
import {
  addUserMessage,
  appendAssistantChunk,
  clearError,
  setActiveConversationId,
  setConversations,
  setError,
  setIsStreaming,
  setLoadingConversations,
  setLoadingMessages,
  setMessages,
  startAssistantMessage,
  startNewChat,
  updateConversationMetadata,
} from "../state/chatSlice.js";

export function useChat() {
  const dispatch = useDispatch();
  const chat = useSelector((state) => state.chat);
  const { accessToken } = useSelector((state) => state.auth);

  const abortControllerRef = useRef(null);

  const loadConversations = useCallback(async () => {
    if (!accessToken) return;
    dispatch(setLoadingConversations(true));
    try {
      const list = await getConversations(accessToken);
      // Sort with latest first if timestamps are present
      const sorted = [...list].sort((a, b) => {
        const timeA = new Date(a.lastUpdate || a.createdAt || 0).getTime();
        const timeB = new Date(b.lastUpdate || b.createdAt || 0).getTime();
        return timeB - timeA;
      });
      dispatch(setConversations(sorted));
    } catch (err) {
      dispatch(setError(err.response?.data?.message || err.message));
    }
  }, [accessToken, dispatch]);

  const selectConversation = useCallback(
    async (conversationId) => {
      if (!conversationId || conversationId === chat.activeConversationId) return;

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }

      dispatch(setActiveConversationId(conversationId));
      dispatch(setLoadingMessages(true));

      try {
        const messages = await getConversationMessages(conversationId, accessToken);
        dispatch(setMessages(messages));
      } catch (err) {
        dispatch(setError(err.response?.data?.message || err.message));
      }
    },
    [accessToken, chat.activeConversationId, dispatch]
  );

  const newChat = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    dispatch(startNewChat());
  }, [dispatch]);

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      dispatch(setIsStreaming(false));
    }
  }, [dispatch]);

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = text.trim();
      if (!trimmed || chat.isStreaming || !accessToken) return;

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      // Instantly add user message and assistant placeholder
      dispatch(addUserMessage({ content: trimmed }));
      dispatch(startAssistantMessage());

      await streamMessageRequest({
        content: trimmed,
        conversationId: chat.activeConversationId,
        accessToken,
        signal: abortControllerRef.current.signal,
        onMetadata: (metadata) => {
          dispatch(updateConversationMetadata(metadata));
        },
        onChunk: (chunk) => {
          dispatch(appendAssistantChunk(chunk));
        },
        onDone: () => {
          dispatch(setIsStreaming(false));
          abortControllerRef.current = null;
        },
        onError: (err) => {
          dispatch(setError(err.message || "Failed to generate response"));
          dispatch(setIsStreaming(false));
          abortControllerRef.current = null;
        },
      });
    },
    [accessToken, chat.activeConversationId, chat.isStreaming, dispatch]
  );

  return {
    ...chat,
    clearError: () => dispatch(clearError()),
    loadConversations,
    newChat,
    selectConversation,
    sendMessage,
    stopGeneration,
  };
}
