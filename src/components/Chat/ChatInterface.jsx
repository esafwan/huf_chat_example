import React, { useEffect, useRef, useCallback } from 'react';
import useHufChat from '../../hooks/useHufChat';
import useHufSocket from '../../hooks/useHufSocket';
import useToolPoll from '../../hooks/useToolPoll';
import Sidebar from '../Sidebar';
import MessageList from './MessageList';
import MessageInput from './MessageInput';

const ChatInterface = () => {
    const {
        messages,
        sendMessage,
        isLoading,
        conversations,
        startNewChat,
        loadConversation,
        currentConversationId,
        isHistoryLoading,
        setMessages
    } = useHufChat();

    // Bridge Socket Events to Chat State
    const handleSocketEvent = useCallback((event) => {
        console.log("Processing Tool Event:", event);

        if (event.type === 'tool_call_started') {
            setMessages(prev => [
                ...prev,
                {
                    id: event.tool_call_id || Date.now(),
                    role: 'tool_call',
                    toolName: event.tool_name,
                    status: 'Started',
                    result: null
                }
            ]);
        } else if (event.type === 'tool_call_completed' || event.type === 'tool_call_failed') {
            setMessages(prev => prev.map(msg =>
                msg.id === event.tool_call_id || (msg.role === 'tool_call' && msg.toolName === event.tool_name && msg.status === 'Started')
                    ? { ...msg, status: event.tool_status || (event.type === 'tool_call_completed' ? 'Completed' : 'Failed'), result: event.tool_result }
                    : msg
            ));
        }
    }, [setMessages]);

    // Initialize Socket
    const { status: socketStatus, lastEvent } = useHufSocket(currentConversationId);
    
    // Handle socket events via lastEvent
    useEffect(() => {
        if (lastEvent) {
            handleSocketEvent(lastEvent);
        }
    }, [lastEvent, handleSocketEvent]);
    
    // Handle new tool calls from polling (only if socket is not connected)
    const handleNewToolCall = useCallback((toolCall) => {
        console.log('📥 handleNewToolCall received:', toolCall);
        console.log('📥 Current messages count:', messages.length);
        
        setMessages(prev => {
            console.log('📥 Previous messages:', prev.map(m => ({ id: m.id, role: m.role, tool_call_id: m.tool_call_id })));
            
            // Check if tool call already exists
            const exists = prev.some(msg => 
                msg.id === toolCall.id || 
                msg.tool_call_id === toolCall.tool_call_id
            );
            
            console.log('📥 Tool call exists?', exists, 'for ID:', toolCall.id, 'tool_call_id:', toolCall.tool_call_id);

            if (exists) {
                console.log('🔄 Updating existing tool call');
                // Update existing tool call
                return prev.map(msg => {
                    if (msg.id === toolCall.id || msg.tool_call_id === toolCall.tool_call_id) {
                        console.log('🔄 Updating message:', msg.id);
                        return {
                            ...msg,
                            status: toolCall.status,
                            result: toolCall.result,
                        };
                    }
                    return msg;
                });
            } else {
                console.log('➕ Adding new tool call to messages');
                // Add new tool call
                const newMessages = [...prev, toolCall];
                console.log('➕ New messages count:', newMessages.length);
                return newMessages;
            }
        });
    }, [setMessages, messages.length]);

    // Initialize Tool Polling (polls every 2 seconds) - only if socket is not connected
    // If socket is working, rely on real-time socket events instead of polling
    const isSocketWorking = socketStatus === 'connected';
    // useToolPoll(
    //     isSocketWorking ? null : currentConversationId, 
    //     messages, 
    //     handleNewToolCall, 
    //     2000
    // );
    useToolPoll(currentConversationId, messages, handleNewToolCall, 2000);

    const bottomRef = useRef(null);

    // Auto-scroll to bottom of messages
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="flex h-screen bg-background text-foreground font-sans selection:bg-primary/20 overflow-hidden">
            {/* Sidebar */}
            <Sidebar
                conversations={conversations}
                activeId={currentConversationId}
                onNewChat={startNewChat}
                onSelectChat={loadConversation}
                isLoading={isHistoryLoading}
            />

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-full min-w-0 bg-background relative">
                {/* Header */}
                <header className="h-[64px] border-b border-border/40 flex items-center justify-between px-6 bg-background/80 backdrop-blur-md z-10 sticky top-0">
                    <div className="flex items-center gap-3">
                        {/* Mobile Toggle Placeholder */}
                        <button className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
                        </button>

                        <div>
                            <h1 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                {currentConversationId ? 'Existing Conversation' : 'New Conversation'}
                            </h1>
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">HUF Agent</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary/50 rounded-full border border-border/50">
                        {/* Socket Status */}
                        <span
                            title={`Socket: ${socketStatus}`}
                            className={`flex h-1.5 w-1.5 rounded-full ${socketStatus === 'connected' ? 'bg-blue-500' :
                                socketStatus === 'error' ? 'bg-red-500' : 'bg-gray-500'
                                }`}
                        />
                        <span className={`flex h-2 w-2 rounded-full ${isLoading ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.4)]'}`} />
                        <span className="text-xs text-muted-foreground font-medium">{isLoading ? 'Processing' : 'Active'}</span>
                    </div>
                </header>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto min-h-0 bg-dotted-pattern">
                    <div className="max-w-3xl mx-auto px-4 py-8">
                        <MessageList messages={messages} />
                        <div ref={bottomRef} className="h-4" />
                    </div>
                </div>

                {/* Input Area */}
                <div className="p-6 bg-gradient-to-t from-background via-background to-transparent">
                    <div className="max-w-3xl mx-auto">
                        <MessageInput onSend={sendMessage} disabled={isLoading} />
                        <div className="text-center mt-3">
                            <p className="text-[10px] text-muted-foreground/50 font-medium">AI generated content may be inaccurate.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatInterface;
