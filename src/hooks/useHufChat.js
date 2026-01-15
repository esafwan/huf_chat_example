import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Custom hook to manage HUF Chat interactions including:
 * - Sending messages (New vs Existing threads)
 * - Fetching conversation history
 * - Loading specific conversation messages
 * - simulated streaming for better UX
 */
const useHufChat = () => {
    // Current Chat State
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [currentConversationId, setCurrentConversationId] = useState(null);

    // History and Thread Management
    const [conversations, setConversations] = useState([]);
    const [isHistoryLoading, setIsHistoryLoading] = useState(false);

    // Configuration
    const baseUrl = import.meta.env.DEV ? '' : import.meta.env.VITE_HUF_BASE_URL;
    const apiKey = import.meta.env.VITE_HUF_API_KEY;
    const apiSecret = import.meta.env.VITE_HUF_API_SECRET;

    const getHeaders = useCallback(() => ({
        'Authorization': `token ${apiKey}:${apiSecret}`,
        'Content-Type': 'application/json',
    }), [apiKey, apiSecret]);

    // --- Helpers ---

    const simulateStreaming = async (messageId, fullText) => {
        const words = fullText.split(' ');
        let currentText = '';
        for (const word of words) {
            currentText += (currentText ? ' ' : '') + word;
            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === messageId
                        ? { ...msg, content: currentText, isStreaming: true }
                        : msg
                )
            );
            await new Promise(resolve => setTimeout(resolve, Math.random() * 30 + 20));
        }
        setMessages((prev) =>
            prev.map((msg) =>
                msg.id === messageId ? { ...msg, isStreaming: false } : msg
            )
        );
    };

    // --- API Interactions ---

    /**
     * Fetches the list of past conversations for the sidebar.
     * Uses Frappe standard REST API: GET /api/resource/Agent Conversation
     */
    const fetchHistory = useCallback(async () => {
        if (!apiKey || !apiSecret) return;
        setIsHistoryLoading(true);
        try {
            // Fetch top 20 recent conversations
            const params = new URLSearchParams({
                fields: JSON.stringify(["name", "title", "modified", "agent"]),
                order_by: "modified desc",
                limit_page_length: "20"
            });

            const response = await fetch(`${baseUrl}/api/resource/Agent Conversation?${params}`, {
                method: 'GET',
                headers: getHeaders(),
            });

            if (response.ok) {
                const data = await response.json();
                setConversations(data.data || []);
            }
        } catch (error) {
            console.error("Failed to fetch history:", error);
        } finally {
            setIsHistoryLoading(false);
        }
    }, [baseUrl, getHeaders, apiKey, apiSecret]);


    /**
     * Loads messages for a specific conversation ID.
     * Uses Frappe standard REST API: GET /api/resource/Agent Message
     */
    const loadConversation = useCallback(async (conversationId) => {
        if (!conversationId) return;

        setIsLoading(true);
        setCurrentConversationId(conversationId);
        setMessages([]); // Clear current view

        try {
            const params = new URLSearchParams({
                fields: JSON.stringify(["name", "content", "is_agent_message", "creation", "tool_name", "tool_status", "tool_calll"]),
                filters: JSON.stringify([["conversation", "=", conversationId]]),
                order_by: "creation asc", // Oldest first for chat view
                limit_page_length: "100"
            });

            const response = await fetch(`${baseUrl}/api/resource/Agent Message?${params}`, {
                method: 'GET',
                headers: getHeaders(),
            });

            if (response.ok) {
                const data = await response.json();
                console.log('📥 Loaded messages:', data.data?.length || 0);
                
                // First, map messages without tool results
                let loadedMessages = (data.data || []).map(msg => ({
                    id: msg.name,
                    role: msg.is_agent_message
                        ? (msg.tool_name ? 'tool_call' : 'agent')
                        : 'user',
                    content: msg.content,
                    toolName: msg.tool_name,
                    status: msg.tool_status || 'Completed',
                    result: null, // Will be fetched from Agent Tool Call
                    tool_call_id: msg.tool_calll || msg.name, // Use tool_calll (API typo) if available, fallback to name
                    isStreaming: false
                }));

                // Fetch tool results for messages that have tool_calll
                const toolCallIds = loadedMessages
                    .filter(msg => msg.tool_call_id && msg.role === 'tool_call')
                    .map(msg => msg.tool_call_id)
                    .filter((id, index, self) => self.indexOf(id) === index); // Remove duplicates

                if (toolCallIds.length > 0) {
                    try {
                        // Fetch Agent Tool Call records
                        const toolCallParams = new URLSearchParams({
                            fields: JSON.stringify(["name", "tool_result"]),
                            filters: JSON.stringify([["name", "in", JSON.stringify(toolCallIds)]]),
                            limit_page_length: "100"
                        });

                        const toolCallResponse = await fetch(`${baseUrl}/api/resource/Agent Tool Call?${toolCallParams}`, {
                            method: 'GET',
                            headers: getHeaders(),
                        });

                        if (toolCallResponse.ok) {
                            const toolCallData = await toolCallResponse.json();
                            // Create a map of tool_call_id -> tool_result
                            const toolResultMap = {};
                            (toolCallData.data || []).forEach(toolCall => {
                                // Parse tool_result if it's a string
                                let toolResult = null;
                                if (toolCall.tool_result) {
                                    if (typeof toolCall.tool_result === 'string') {
                                        try {
                                            toolResult = JSON.parse(toolCall.tool_result);
                                        } catch {
                                            toolResult = toolCall.tool_result;
                                        }
                                    } else {
                                        toolResult = toolCall.tool_result;
                                    }
                                }
                                toolResultMap[toolCall.name] = toolResult;
                            });

                            // Map tool results back to messages
                            loadedMessages = loadedMessages.map(msg => ({
                                ...msg,
                                result: msg.tool_call_id ? toolResultMap[msg.tool_call_id] || null : null
                            }));
                        }
                    } catch (error) {
                        console.error('Failed to fetch tool results:', error);
                    }
                }

                setMessages(loadedMessages);
            } else {
                console.error('Failed to load messages:', response.status, response.statusText);
                const errorText = await response.text().catch(() => '');
                console.error('Error details:', errorText);
            }
        } catch (error) {
            console.error("Failed to load conversation:", error);
            setMessages([{
                id: 'err-load',
                role: 'error',
                content: 'Failed to load conversation history.'
            }]);
        } finally {
            setIsLoading(false);
        }
    }, [baseUrl, getHeaders]);


    /**
     * Clears state to allow a new conversation to start.
     */
    const startNewChat = useCallback(() => {
        setCurrentConversationId(null);
        setMessages([]);
    }, []);


    /**
     * Sends a message.
     * - If no currentConversationId: Creates NEW conversation.
     * - If currentConversationId: Appends to EXISTING conversation.
     */
    const sendMessage = useCallback(async (text) => {
        if (!text.trim()) return;

        const agentName = import.meta.env.VITE_HUF_AGENT_NAME;

        // Optimistic UI Update
        const userMessage = { role: 'user', content: text, id: Date.now().toString() };
        setMessages((prev) => [...prev, userMessage]);
        setIsLoading(true);

        // Placeholder for Agent Response
        const agentMessageId = 'agent-' + Date.now();
        setMessages((prev) => [
            ...prev,
            { role: 'agent', content: '', id: agentMessageId, isStreaming: true },
        ]);



        try {
            let endpoint = '';
            let body = {};

            if (!currentConversationId) {
                // Case 1: Start New Conversation
                endpoint = `${baseUrl}/api/method/huf.ai.agent_chat.new_conversation`;
                body = { agent: agentName, message: text };
            } else {
                // Case 2: Continue Existing Conversation
                endpoint = `${baseUrl}/api/method/huf.ai.agent_chat.send_message_to_conversation`;
                body = { conversation: currentConversationId, message: text };
            }

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();

            // Handle Response
            const responseText = data.message?.run?.response || data.message?.response;
            const newConvId = data.message?.conversation_id;

            // If we just started a new chat, update the state
            if (newConvId && !currentConversationId) {
                setCurrentConversationId(newConvId);
                // Refresh list to show new chat in sidebar
                fetchHistory();
            }

            if (responseText) {
                await simulateStreaming(agentMessageId, responseText);
            } else {
                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.id === agentMessageId
                            ? { ...msg, content: "(No textual response)", isStreaming: false }
                            : msg
                    )
                );
            }

        } catch (error) {
            console.error('Message failed:', error);
            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === agentMessageId
                        ? { ...msg, content: `Error: ${error.message}`, role: 'error', isStreaming: false }
                        : msg
                )
            );
        } finally {
            setIsLoading(false);
        }
    }, [baseUrl, currentConversationId, getHeaders, fetchHistory]);

    // Initialize history on mount
    useEffect(() => {
        if (apiKey) {
            fetchHistory();
        }
    }, [fetchHistory, apiKey]);

    return {
        messages,
        setMessages, // Expose setter for socket events
        sendMessage,
        isLoading,
        conversations,
        currentConversationId,
        loadConversation,
        startNewChat,
        isHistoryLoading
    };
};

export default useHufChat;
