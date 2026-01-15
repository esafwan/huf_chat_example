import React from 'react';

const Sidebar = ({ onNewChat, conversations, activeId, onSelectChat, isLoading }) => {
    return (
        <aside className="w-[280px] flex-shrink-0 bg-background border-r border-border/60 flex flex-col h-full hidden md:flex transition-all">
            <div className="p-4">
                <button
                    onClick={onNewChat}
                    className="w-full flex items-center gap-2 px-4 py-3 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium rounded-xl shadow-sm hover:shadow-md transition-all group"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14" /></svg>
                    <span>New Chat</span>
                </button>
            </div>

            <div className="flex-1 overflow-y-auto px-2 space-y-6">
                <div>
                    <h3 className="text-xs font-semibold text-muted-foreground/50 px-4 mb-2 uppercase tracking-wider">History</h3>

                    {isLoading && conversations.length === 0 ? (
                        <div className="px-4 py-2 text-xs text-muted-foreground animate-pulse">Loading...</div>
                    ) : conversations.length === 0 ? (
                        <div className="px-4 py-2 text-xs text-muted-foreground italic">No history found.</div>
                    ) : (
                        <div className="space-y-1">
                            {conversations.map(conv => (
                                <button
                                    key={conv.name}
                                    onClick={() => onSelectChat(conv.name)}
                                    className={`w-full text-left px-3 py-2.5 text-sm rounded-lg transition-all group relative overflow-hidden
                                ${activeId === conv.name
                                            ? 'bg-secondary text-foreground font-medium shadow-sm'
                                            : 'text-muted-foreground hover:bg-secondary/40 hover:text-foreground'
                                        }
                            `}
                                >
                                    <span className="relative z-10 truncate block pr-2">
                                        {conv.title || "Untitled Chat"}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Footer Profile */}
            <div className="p-4 border-t border-border/40 bg-secondary/10">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-inner">
                        US
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">User</p>
                        <p className="text-xs text-muted-foreground truncate">Connected to HUF</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
