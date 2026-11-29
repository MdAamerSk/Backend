import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  conversations: [],
  activeConversationId: null,
  messages: [],
  loadingConversations: false,
  loadingMessages: false,
  isStreaming: false,
  error: null,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setConversations(state, action) {
      state.conversations = action.payload;
      state.loadingConversations = false;
    },
    setLoadingConversations(state, action) {
      state.loadingConversations = action.payload;
    },
    setActiveConversationId(state, action) {
      state.activeConversationId = action.payload;
      state.error = null;
    },
    setMessages(state, action) {
      state.messages = action.payload;
      state.loadingMessages = false;
    },
    setLoadingMessages(state, action) {
      state.loadingMessages = action.payload;
    },
    startNewChat(state) {
      state.activeConversationId = null;
      state.messages = [];
      state.error = null;
      state.isStreaming = false;
    },
    addUserMessage(state, action) {
      state.messages.push({
        _id: `temp-user-${Date.now()}`,
        role: "user",
        content: action.payload.content,
        createdAt: new Date().toISOString(),
      });
      state.error = null;
    },
    startAssistantMessage(state) {
      state.messages.push({
        _id: `temp-ai-${Date.now()}`,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
      });
      state.isStreaming = true;
    },
    appendAssistantChunk(state, action) {
      const lastIndex = state.messages.length - 1;
      if (lastIndex >= 0 && state.messages[lastIndex].role === "assistant") {
        state.messages[lastIndex].content += action.payload;
      }
    },
    updateConversationMetadata(state, action) {
      const { conversationId, title } = action.payload;
      state.activeConversationId = conversationId;
      const existing = state.conversations.find((c) => c._id === conversationId);
      if (existing) {
        if (title) existing.title = title;
      } else {
        state.conversations.unshift({
          _id: conversationId,
          title: title || "New conversation",
          createdAt: new Date().toISOString(),
        });
      }
    },
    setIsStreaming(state, action) {
      state.isStreaming = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
      state.isStreaming = false;
      state.loadingMessages = false;
    },
    clearError(state) {
      state.error = null;
    },
  },
});

export const {
  setConversations,
  setLoadingConversations,
  setActiveConversationId,
  setMessages,
  setLoadingMessages,
  startNewChat,
  addUserMessage,
  startAssistantMessage,
  appendAssistantChunk,
  updateConversationMetadata,
  setIsStreaming,
  setError,
  clearError,
} = chatSlice.actions;

export default chatSlice.reducer;
