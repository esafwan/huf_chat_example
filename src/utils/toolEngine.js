/**
 * Tool Engine - Dynamically loads and executes frontend tools
 */

import toolsRegistry from '../tool/tools.json';

// Cache for loaded tools
const toolCache = new Map();

/**
 * Loads the tools registry from tools.json
 * @returns {Array} Array of tool definitions
 */
const loadToolsRegistry = () => {
    // Handle both array and single object formats
    return Array.isArray(toolsRegistry) ? toolsRegistry : [toolsRegistry];
};

/**
 * Finds a tool definition by name
 * @param {string} toolName - Name of the tool to find
 * @returns {Object|null} Tool definition or null if not found
 */
const findToolDefinition = (toolName) => {
    const registry = loadToolsRegistry();
    return registry.find(tool => tool.name === toolName) || null;
};

/**
 * Dynamically imports and executes a tool
 * @param {string} toolName - Name of the tool to execute
 * @param {Object} toolArgs - Arguments to pass to the tool's main function
 * @returns {Promise<any>} Result from the tool execution
 */
export const executeTool = async (toolName, toolArgs = {}) => {
    try {
        // Check cache first
        if (toolCache.has(toolName)) {
            const toolModule = toolCache.get(toolName);
            console.log(`🔧 Executing cached tool: ${toolName}`, toolArgs);
            return await toolModule.main(toolArgs);
        }

        // Find tool definition
        const toolDef = findToolDefinition(toolName);
        
        if (!toolDef) {
            console.warn(`⚠️ Tool not found in registry: ${toolName}`);
            return null;
        }

        // Dynamically import the tool module
        // Map tool paths to their imports (Vite needs static analysis for dynamic imports)
        const toolImportMap = {
            'testTool.js': () => import('../tool/testTool.js'),
            // Add more tools here as they are created
        };
        
        console.log(`📦 Loading tool: ${toolName} from ${toolDef.path}`);
        
        const importFunction = toolImportMap[toolDef.path];
        if (!importFunction) {
            throw new Error(`Tool import not found for path: ${toolDef.path}. Please add it to toolImportMap in toolEngine.js`);
        }
        
        const toolModule = await importFunction();
        
        if (!toolModule.default || typeof toolModule.default !== 'function') {
            throw new Error(`Tool ${toolName} does not export a default function named "main"`);
        }

        // Cache the tool module
        toolCache.set(toolName, toolModule);

        // Execute the tool's main function
        console.log(`🔧 Executing tool: ${toolName}`, toolArgs);
        const result = await toolModule.default(toolArgs);
        
        console.log(`✅ Tool ${toolName} executed successfully:`, result);
        return result;
    } catch (error) {
        console.error(`❌ Error executing tool ${toolName}:`, error);
        throw error;
    }
};

/**
 * Checks if a tool exists in the registry
 * @param {string} toolName - Name of the tool to check
 * @returns {boolean} True if tool exists
 */
export const toolExists = (toolName) => {
    const toolDef = findToolDefinition(toolName);
    return toolDef !== null;
};

/**
 * Gets all available tools
 * @returns {Array} Array of tool names
 */
export const getAvailableTools = () => {
    const registry = loadToolsRegistry();
    return registry.map(tool => tool.name);
};
