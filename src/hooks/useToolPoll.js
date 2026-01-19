import { useEffect, useRef, useCallback } from 'react';
import { executeTool, toolExists } from '../utils/toolEngine';

/**
 * Custom hook to poll for new tool calls in a conversation
 * Compares Agent Tool Call doctype with existing messages to find new tool invocations
 * 
 * @param {string|null} conversationId - Current conversation ID
 * @param {Array} messages - Current messages array to compare against
 * @param {Function} onNewToolCall - Callback when a new tool call is found
 * @param {number} [pollInterval=2000] - Polling interval in milliseconds (default: 2 seconds)
 */
const useToolPoll = (conversationId, messages, onNewToolCall, pollInterval = 2000) => {
    const pollIntervalRef = useRef(null);
    const lastCheckedRef = useRef(null);
    const baseUrl = import.meta.env.DEV ? '' : import.meta.env.VITE_HUF_BASE_URL;
    const apiKey = import.meta.env.VITE_HUF_API_KEY;
    const apiSecret = import.meta.env.VITE_HUF_API_SECRET;

    const getHeaders = useCallback(() => ({
        'Authorization': `token ${apiKey}:${apiSecret}`,
        'Content-Type': 'application/json',
    }), [apiKey, apiSecret]);

    /**
     * Fetches the latest Agent Tool Call for the conversation
     */
    const fetchLatestToolCall = useCallback(async () => {
        if (!conversationId || !apiKey || !apiSecret) return null;

        try {
            const params = new URLSearchParams({
                fields: JSON.stringify([
                    "name",
                    "tool",
                    "tool_args",
                    "tool_result",
                    "conversation",
                    "creation",
                    "modified"
                ]),
                filters: JSON.stringify([["conversation", "=", conversationId]]),
                order_by: "modified desc",
                limit_page_length: "1" // Get only the latest one
            });

            const response = await fetch(`${baseUrl}/api/resource/Agent Tool Call?${params}`, {
                method: 'GET',
                headers: getHeaders(),
            });

            if (response.ok) {
                const data = await response.json();
                return data.data && data.data.length > 0 ? data.data[0] : null;
            }
        } catch (error) {
            console.error('Failed to fetch tool calls:', error);
        }
        return null;
    }, [conversationId, baseUrl, getHeaders, apiKey, apiSecret]);

    /**
     * Checks if a tool call already exists in messages
     * Compares by tool_call_id (name field from Agent Tool Call)
     */
    const toolCallExists = useCallback((toolCallName) => {
        if (!messages || messages.length === 0) return false;
        
        return messages.some(msg => {
            // Check if message id matches the tool call name
            if (msg.id === toolCallName) return true;
            
            // Check if message has tool_call_id that matches
            if (msg.tool_call_id === toolCallName) return true;
            
            // For tool_call role messages, check if toolName matches and we have the same tool call
            // This handles cases where the tool call might be represented differently
            return false;
        });
    }, [messages]);

    /**
     * Polls for new tool calls and calls the callback if found
     */
    const pollForToolCalls = useCallback(async () => {
        if (!conversationId) return;

        const latestToolCall = await fetchLatestToolCall();
        
        if (!latestToolCall) return;

        const toolCallName = latestToolCall.name;
        console.log('🔍 Polling - Latest tool call:', toolCallName, 'Last checked:', lastCheckedRef.current);

        // Parse tool_result if it's a string
        let toolResult = null;
        if (latestToolCall.tool_result) {
            if (typeof latestToolCall.tool_result === 'string') {
                try {
                    toolResult = JSON.parse(latestToolCall.tool_result);
                } catch {
                    toolResult = latestToolCall.tool_result;
                }
            } else {
                toolResult = latestToolCall.tool_result;
            }
        }

        // Check if this tool call already exists in messages
        const exists = toolCallExists(toolCallName);
        console.log('🔍 Tool call exists check:', toolCallName, 'exists:', exists, 'messages count:', messages.length);
        
        if (!exists) {
            console.log('✅ New tool call detected - adding to UI:', toolCallName);
            
            // Parse tool_args if it's a string
            let toolArgs = {};
            if (latestToolCall.tool_args) {
                if (typeof latestToolCall.tool_args === 'string') {
                    try {
                        toolArgs = JSON.parse(latestToolCall.tool_args);
                    } catch {
                        toolArgs = {};
                    }
                } else {
                    toolArgs = latestToolCall.tool_args;
                }
            }

            // Execute frontend tool if it exists in the registry
            if (latestToolCall.tool && toolExists(latestToolCall.tool)) {
                try {
                    console.log(`🚀 Executing frontend tool: ${latestToolCall.tool}`, toolArgs);
                    await executeTool(latestToolCall.tool, toolArgs);
                } catch (error) {
                    console.error(`❌ Error executing frontend tool ${latestToolCall.tool}:`, error);
                }
            }

            // Create tool call message object
            // Since tool_status doesn't exist, we set a default status of 'Started' when tool is invoked
            // But if result exists, we still show it even with Started status
            const newToolCall = {
                id: toolCallName,
                role: 'tool_call',
                toolName: latestToolCall.tool,
                status: 'Started', // Default status since tool call was just created
                result: toolResult, // Include result even if status is Started
                tool_call_id: toolCallName, // Store the name as tool_call_id for reference
            };

            // Call the callback first
            if (onNewToolCall && typeof onNewToolCall === 'function') {
                console.log('📤 Calling onNewToolCall with:', newToolCall);
                onNewToolCall(newToolCall);
            }
            
            // Mark as checked after calling callback
            lastCheckedRef.current = toolCallName;
            console.log('✅ Updated lastCheckedRef to:', toolCallName);
        } else {
            // Tool call exists, check if result has been updated
            const existingMessage = messages.find(msg => 
                msg.id === toolCallName || msg.tool_call_id === toolCallName
            );

            if (existingMessage) {
                // Update if result has changed (even if status is Started, show the result)
                const existingResult = existingMessage.result;
                const resultChanged = JSON.stringify(existingResult) !== JSON.stringify(toolResult);
                
                if (resultChanged) {
                    console.log('🔄 Tool call result updated:', toolCallName);
                    
                    // Call callback with updated result
                    // Keep status as 'Started' even if result exists - we display result regardless of status
                    if (onNewToolCall && typeof onNewToolCall === 'function') {
                        onNewToolCall({
                            id: toolCallName,
                            role: 'tool_call',
                            toolName: latestToolCall.tool,
                            status: 'Started', // Keep as Started, result will be displayed anyway
                            result: toolResult,
                            tool_call_id: toolCallName,
                        });
                    }
                }
            }
            
        }
        
        // Always update lastCheckedRef to the latest tool call we've processed
        // This tracks the most recent tool call we've seen, allowing new ones to be detected
        lastCheckedRef.current = toolCallName;
    }, [conversationId, fetchLatestToolCall, toolCallExists, messages, onNewToolCall]);

    // Initialize lastCheckedRef with existing tool calls when messages are loaded
    useEffect(() => {
        if (!conversationId) {
            lastCheckedRef.current = null;
            return;
        }

        // Find all existing tool call IDs from messages
        const existingToolCallIds = messages
            .filter(msg => msg && msg.role === 'tool_call')
            .map(msg => msg.id || msg.tool_call_id)
            .filter(Boolean);

        console.log('📋 Initializing lastCheckedRef. Existing tool calls:', existingToolCallIds, 'Messages count:', messages.length);

        // Set lastCheckedRef to the most recent tool call ID (if any)
        if (existingToolCallIds.length > 0) {
            // Get the latest tool call by finding the one with the highest ID or most recent
            // For now, just use the last one in the array (messages are ordered by creation)
            lastCheckedRef.current = existingToolCallIds[existingToolCallIds.length - 1];
            console.log('📋 Set lastCheckedRef to:', lastCheckedRef.current);
        } else if (messages.length > 0) {
            // Messages loaded but no tool calls - reset to allow polling for new ones
            lastCheckedRef.current = null;
            console.log('📋 No tool calls found, reset lastCheckedRef to null');
        }
    }, [conversationId, messages]);

    // Set up polling interval
    useEffect(() => {
        if (!conversationId) {
            // Clear polling when no conversation
            if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current);
                pollIntervalRef.current = null;
            }
            lastCheckedRef.current = null;
            return;
        }

        // Don't start polling until messages are loaded
        // Wait for messages to be populated before starting to poll
        // This prevents detecting existing tool calls as new ones
        const startPolling = () => {
            // Only start polling if we have messages loaded (or wait for them)
            // Give a delay to allow messages to load first
            const initialDelay = setTimeout(() => {
                // Only poll if messages have been loaded (not empty or we've initialized)
                if (messages.length > 0 || lastCheckedRef.current !== null) {
                    pollForToolCalls();
                }
            }, 1500); // Increased delay to ensure messages are loaded

            // Set up interval for polling
            pollIntervalRef.current = setInterval(() => {
                pollForToolCalls();
            }, pollInterval);

            return () => {
                clearTimeout(initialDelay);
            };
        };

        const cleanup = startPolling();

        // Cleanup
        return () => {
            cleanup();
            if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current);
                pollIntervalRef.current = null;
            }
        };
    }, [conversationId, pollForToolCalls, pollInterval]);
};

export default useToolPoll;
