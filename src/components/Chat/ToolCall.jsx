import React from 'react';

const ToolCall = ({ toolName, status, result }) => {
    const isFailed = status === 'Failed';

    // Format result for display
    const formatResult = (result) => {
        if (!result) return null;
        
        if (typeof result === 'string') {
            // Try to parse as JSON for pretty formatting
            try {
                const parsed = JSON.parse(result);
                return JSON.stringify(parsed, null, 2);
            } catch {
                // Not JSON, return as-is
                return result;
            }
        } else if (typeof result === 'object') {
            return JSON.stringify(result, null, 2);
        } else {
            return String(result);
        }
    };

    const formattedResult = formatResult(result);

    return (
        <div className="flex w-full justify-start animate-in fade-in slide-in-from-bottom-1">
            <div className="max-w-[85%] my-2 w-full">
                <div className={`
             flex flex-col gap-3 px-4 py-3 rounded-xl border text-sm
             ${isFailed
                        ? 'bg-destructive/10 border-destructive/20 text-destructive'
                        : 'bg-secondary/30 border-secondary-foreground/10 text-foreground'
                    }
        `}>
                    {/* Header with icon and tool name */}
                    <div className="flex items-center gap-3">
                        {/* Icon State - Always show completed checkmark (unless failed) */}
                        <div className="flex-shrink-0">
                            {isFailed ? (
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <span className="font-mono font-semibold">
                                Using {toolName}...
                            </span>
                        </div>
                    </div>

                    {/* Result Display */}
                    {formattedResult && (
                        <div className="mt-2 pt-2 border-t border-border/30">
                            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                                Result:
                            </div>
                            <pre className="text-xs font-mono bg-background/50 p-2 rounded border border-border/30 overflow-x-auto whitespace-pre-wrap break-words">
                                {formattedResult}
                            </pre>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ToolCall;
