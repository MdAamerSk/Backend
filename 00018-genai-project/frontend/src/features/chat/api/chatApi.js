import axios from "axios";

const http = axios.create({
  baseURL: "/api/v1/conversation",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

/**
 * Fetches all conversations for the authenticated user.
 * @param {string} accessToken Bearer access token.
 * @returns {Promise<Array<object>>} List of conversations.
 */
export async function getConversations(accessToken) {
  const response = await http.get("/", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return response.data?.data?.conversations || [];
}

/**
 * Fetches messages for a specific conversation.
 * @param {string} conversationId
 * @param {string} accessToken
 * @returns {Promise<Array<object>>} List of messages.
 */
export async function getConversationMessages(conversationId, accessToken) {
  const response = await http.get(`/messages/${conversationId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return response.data?.data?.messages || [];
}

/**
 * Streams a message to the conversation endpoint via Server-Sent Events (SSE).
 * @param {object} params
 * @param {string} params.content
 * @param {string|null} [params.conversationId]
 * @param {string} params.accessToken
 * @param {(metadata: { conversationId: string, title?: string }) => void} params.onMetadata
 * @param {(chunk: string) => void} params.onChunk
 * @param {() => void} params.onDone
 * @param {(error: Error) => void} params.onError
 * @param {AbortSignal} [params.signal]
 */
export async function streamMessageRequest({
  content,
  conversationId,
  accessToken,
  onMetadata,
  onChunk,
  onDone,
  onError,
  signal,
}) {
  try {
    const payload = {
      content,
      ...(conversationId ? { conversation: conversationId } : {}),
    };

    const response = await fetch("/api/v1/conversation", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
      signal,
    });

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      try {
        const errorData = await response.json();
        if (errorData?.message) {
          errorMessage = errorData.message;
        } else if (errorData?.errors?.[0]?.message) {
          errorMessage = errorData.errors[0].message;
        }
      } catch {
        // fallback
      }
      throw new Error(errorMessage);
    }

    if (!response.body) {
      throw new Error("Response body is not readable");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith("data:")) continue;

        const dataStr = trimmed.slice(5).trim();
        if (!dataStr) continue;

        try {
          const parsed = JSON.parse(dataStr);
          if (parsed.error) {
            onError?.(new Error(parsed.error));
            return;
          }
          if (parsed.conversationId) {
            onMetadata?.({
              conversationId: parsed.conversationId,
              title: parsed.title,
            });
          }
          if (typeof parsed.chunk === "string") {
            onChunk?.(parsed.chunk);
          }
        } catch {
          // ignore malformed SSE line chunk
        }
      }
    }

    // Flush any remaining buffer line
    if (buffer.trim().startsWith("data:")) {
      try {
        const parsed = JSON.parse(buffer.trim().slice(5).trim());
        if (parsed.error) {
          onError?.(new Error(parsed.error));
          return;
        }
        if (parsed.conversationId) {
          onMetadata?.({
            conversationId: parsed.conversationId,
            title: parsed.title,
          });
        }
        if (typeof parsed.chunk === "string") {
          onChunk?.(parsed.chunk);
        }
      } catch {
        // ignore
      }
    }

    onDone?.();
  } catch (err) {
    if (err.name === "AbortError") {
      onDone?.();
      return;
    }
    onError?.(err);
  }
}
