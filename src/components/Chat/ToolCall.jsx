import React from 'react';

const ToolCall = ({ toolName, status, result }) => {
    const isCompleted = status === 'Completed';
    const isFailed = status === 'Failed';
    const isRunning = status === 'Started' || status === 'Queued';

    return (
        <div className="flex w-full justify-start animate-in fade-in slide-in-from-bottom-1">
            <div className="max-w-[85%] my-2">
                <div className={`
             flex items-center gap-3 px-4 py-3 rounded-xl border text-sm
             ${isCompleted
                        ? 'bg-secondary/30 border-secondary-foreground/10 text-foreground'
                        : isFailed
                            ? 'bg-destructive/10 border-destructive/20 text-destructive'
                            : 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400'
                    }
        `}>
                    {/* Icon State */}
                    <div className="flex-shrink-0">
                        {isRunning && (
                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        )}
                        {isCompleted && (
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                        )}
                        {isFailed && (
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                        )}
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                            <span className="font-mono font-semibold truncate">
                                Using {toolName}...
                            </span>
                            <span className="text-[10px] uppercase opacity-70 font-semibold tracking-wider ml-2">
                                {status}
                            </span>
                        </div>

                        {/* Optional Result Preview (Expandable in future) */}
                        {isCompleted && result && (
                            <div className="mt-1 text-xs opacity-70 truncate font-mono">
                                Done.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ToolCall;
