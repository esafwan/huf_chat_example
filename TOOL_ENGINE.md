# Frontend Tool Engine

The Frontend Tool Engine allows you to execute JavaScript functions on the client-side when specific tools are called from the backend. This enables interactive frontend actions like showing alerts, manipulating the DOM, or calling browser APIs.

## How It Works

1. **Tool Registry**: Tools are registered in `tools.json` with their name and file path
2. **Tool Detection**: When a tool call is detected (via socket events or polling), the engine checks if the tool exists in the registry
3. **Dynamic Loading**: The tool module is dynamically imported and cached for performance
4. **Execution**: The tool's `main` function is called with parsed `tool_args` as the parameter
5. **Result Handling**: The tool executes and can return a result (though results are typically handled by the backend)

## Tool Structure

Each tool must:
- Be a JavaScript file in the `src/tool/` directory
- Export a default function named `main`
- Accept a single parameter (typically an object with tool arguments)

### Example Tool

```javascript
// src/tool/testTool.js
export default function main(input) {
    window.alert(input);
    return { success: true };
}
```

## Setting Up a New Tool

### Step 1: Create the Tool File

Create a new JavaScript file in `src/tool/` directory:

```javascript
// src/tool/myNewTool.js
export default function main(toolArgs) {
    // Your tool logic here
    console.log('Tool executed with args:', toolArgs);
    
    // Example: Access specific arguments
    const { message, value } = toolArgs;
    
    // Perform your action
    // ...
    
    return { success: true, message: 'Tool executed successfully' };
}
```

### Step 2: Register in tools.json

Add your tool to `src/tool/tools.json`:

```json
[
    {
        "name": "print_hello_world",
        "path": "testTool.js"
    },
    {
        "name": "my_new_tool",
        "path": "myNewTool.js"
    }
]
```

**Important**: The `name` field must match the tool name sent from the backend.

### Step 3: Add Import Mapping

Add the tool to the import map in `src/utils/toolEngine.js`:

```javascript
const toolImportMap = {
    'testTool.js': () => import('../tool/testTool.js'),
    'myNewTool.js': () => import('../tool/myNewTool.js'), // Add this line
};
```

This mapping is required for Vite's static analysis of dynamic imports.

## Tool Arguments

The `tool_args` from the backend are automatically parsed and passed to your tool's `main` function:

- **JSON strings** are automatically parsed to objects
- **Objects** are passed as-is
- **Other types** are passed directly

### Example: Handling Different Argument Types

```javascript
export default function main(toolArgs) {
    // toolArgs is always an object (parsed from JSON if needed)
    
    // Access nested properties
    if (toolArgs.user && toolArgs.user.name) {
        console.log('User:', toolArgs.user.name);
    }
    
    // Handle optional arguments
    const message = toolArgs.message || 'Default message';
    const count = toolArgs.count || 1;
    
    // Your logic here
    for (let i = 0; i < count; i++) {
        console.log(message);
    }
    
    return { executed: true };
}
```

## Tool Execution Flow

```
Backend Tool Call
    ↓
Socket Event / Polling Detection
    ↓
Check if tool exists in tools.json
    ↓
Load tool module (cached if already loaded)
    ↓
Parse tool_args (JSON string → object if needed)
    ↓
Execute tool.main(toolArgs)
    ↓
Tool performs action (alert, DOM manipulation, etc.)
    ↓
Return result (optional)
```

## Best Practices

1. **Error Handling**: Always wrap risky operations in try-catch blocks
   ```javascript
   export default function main(toolArgs) {
       try {
           // Your code
       } catch (error) {
           console.error('Tool error:', error);
           return { error: error.message };
       }
   }
   ```

2. **Input Validation**: Validate tool arguments before using them
   ```javascript
   export default function main(toolArgs) {
       if (!toolArgs || typeof toolArgs !== 'object') {
           throw new Error('Invalid tool arguments');
       }
       // Use toolArgs safely
   }
   ```

3. **Async Operations**: Tools can be async functions
   ```javascript
   export default async function main(toolArgs) {
       const response = await fetch('/api/endpoint');
       const data = await response.json();
       return data;
   }
   ```

4. **Browser APIs**: Tools have full access to browser APIs
   ```javascript
   export default function main(toolArgs) {
       // Access localStorage
       localStorage.setItem('key', toolArgs.value);
       
       // Manipulate DOM
       document.getElementById('element').textContent = toolArgs.text;
       
       // Show notifications
       if ('Notification' in window) {
           new Notification(toolArgs.title, { body: toolArgs.message });
       }
   }
   ```

## Debugging

The tool engine logs helpful information to the console:

- `📦 Loading tool: [name] from [path]` - Tool is being loaded
- `🔧 Executing tool: [name]` - Tool execution started
- `✅ Tool [name] executed successfully` - Tool completed
- `❌ Error executing tool [name]` - Tool execution failed
- `⚠️ Tool not found in registry: [name]` - Tool not registered

Check the browser console for these messages when debugging.

## File Structure

```
src/
  tool/
    README.md          # This file
    tools.json         # Tool registry
    testTool.js        # Example tool
    myNewTool.js       # Your new tools...
  utils/
    toolEngine.js      # Tool engine implementation
```

## Integration Points

Tools are automatically executed when:

1. **Socket Event**: `frontend_tool_call_initiated` event is received
2. **Polling**: New tool call is detected via polling (if socket is not connected)

The tool name from the backend must match the `name` field in `tools.json`.

## Example: Complete Tool Setup

**1. Create the tool file** (`src/tool/showNotification.js`):

```javascript
export default function main(toolArgs) {
    const { title, message, type = 'info' } = toolArgs;
    
    // Create a notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <strong>${title}</strong>
        <p>${message}</p>
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
    
    return { shown: true };
}
```

**2. Register in `tools.json`**:

```json
[
    {
        "name": "print_hello_world",
        "path": "testTool.js"
    },
    {
        "name": "show_notification",
        "path": "showNotification.js"
    }
]
```

**3. Add to import map** in `src/utils/toolEngine.js`:

```javascript
const toolImportMap = {
    'testTool.js': () => import('../tool/testTool.js'),
    'showNotification.js': () => import('../tool/showNotification.js'),
};
```

That's it! The tool will now execute automatically when the backend calls `show_notification`.
