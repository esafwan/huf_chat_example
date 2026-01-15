import React from 'react';
import MessageBubble from './MessageBubble';
import ToolCall from './ToolCall';

const MessageList = ({ messages }) => {
    if (messages.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-4 animate-in fade-in zoom-in-95 duration-500">
                <div className="w-16 h-16 rounded-2xl bg-secondary/50 flex items-center justify-center mb-2 ring-1 ring-border/50">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-muted-foreground"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                </div>
                <div>
                    <h3 className="text-lg font-medium text-foreground">HUF Agent</h3>
                    <p className="text-sm text-muted-foreground max-w-xs mx-auto mt-1">
                        Send a message to start the conversation.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 py-4">
            {messages.map((msg) => (
                msg.role === 'tool_call'
                    ? <ToolCall key={msg.id} toolName={msg.toolName} status={msg.status} result={msg.result} />
                    : <MessageBubble key={msg.id} message={msg} />
            ))}
        </div>
    );
};

export default MessageList;
