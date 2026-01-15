import React, { useState } from 'react';

const MessageInput = ({ onSend, disabled }) => {
    const [text, setText] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (text.trim() && !disabled) {
            onSend(text);
            setText('');
        }
    };

    return (
        <form className="relative max-w-3xl mx-auto" onSubmit={handleSubmit}>
            <div className="relative flex items-end gap-2 p-3 bg-secondary/30 border border-border/50 focus-within:border-ring/30 focus-within:bg-secondary/40 focus-within:ring-1 focus-within:ring-ring/30 rounded-3xl transition-all shadow-lg shadow-black/5">
                {/* Attachment Button Placeholder */}
                <button type="button" className="p-2 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-full transition-colors self-end mb-0.5">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" /></svg>
                </button>

                <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Message HUF Agent..."
                    disabled={disabled}
                    className="flex-1 bg-transparent border-none focus:ring-0 text-foreground placeholder:text-muted-foreground/60 py-2.5 min-h-[44px] max-h-32 resize-none"
                    autoFocus
                />

                <button
                    type="submit"
                    disabled={disabled || !text.trim()}
                    className="p-2 bg-primary text-primary-foreground rounded-full shadow-sm hover:opacity-90 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all self-end mb-0.5"
                >
                    {disabled ? (
                        <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin p-2"></div>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                    )}
                    <span className="sr-only">Send</span>
                </button>
            </div>
        </form>
    );
};

export default MessageInput;
