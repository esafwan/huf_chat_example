import React from 'react';
import ReactMarkdown from 'react-markdown';

const MessageBubble = ({ message }) => {
    const isUser = message.role === 'user';
    const isError = message.role === 'error';

    return (
        <div className={`group flex w-full ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
            <div
                className={`
          relative max-w-[85%] px-5 py-3.5 shadow-sm transition-all
          ${isUser
                        ? 'bg-primary text-primary-foreground rounded-2xl rounded-br-sm'
                        : isError
                            ? 'bg-destructive/10 text-destructive border border-destructive/20 rounded-xl'
                            : 'bg-card text-card-foreground border border-border/50 rounded-2xl rounded-bl-sm shadow-[0_2px_8px_-2px_rgba(0,0,0,0.2)]'
                    }
        `}
            >
                {!isUser && !isError && (
                    <div className="absolute -left-10 top-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold text-muted-foreground border border-border/50">
                        AI
                    </div>
                )}

                <div className={`prose prose-sm md:prose-base max-w-none break-words leading-relaxed
            ${isUser ? 'prose-invert' : 'dark:prose-invert'}
            prose-p:my-1 prose-pre:my-2 prose-pre:bg-secondary/50 prose-pre:border prose-pre:border-border/50
        `}>
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>

                {message.isStreaming && (
                    <span className="inline-block w-1.5 h-4 ml-1 bg-current opacity-70 animate-pulse align-middle" />
                )}
            </div>
        </div>
    );
};

export default MessageBubble;
