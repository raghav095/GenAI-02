import readline from 'readline';
import { callGeminiWithRetry } from './llm.js';
import { tool_map } from './tools.js';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let history = [];

async function runAgent(userPrompt) {
    history.push({ role: 'user', parts: [{ text: userPrompt }] });

    const spinner = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
    let i = 0;

    while (true) {
        try {
            const spinInterval = setInterval(() => {
                process.stdout.write(`\r\x1b[36m${spinner[i++ % spinner.length]}\x1b[0m Agent is thinking...`);
            }, 80);

            const content = await callGeminiWithRetry(history);
            clearInterval(spinInterval);
            process.stdout.write("\r" + " ".repeat(50) + "\r");
            
            const responses = [];
            try {
                let depth = 0;
            let start = -1;
            let inString = false;
            let escape = false;

            for (let i = 0; i < content.length; i++) {
                const char = content[i];
                if (char === '"' && !escape) inString = !inString;
                if (char === '\\') escape = !escape; else escape = false;

                if (!inString) {
                    if (char === '{' || char === '[') {
                        if (depth === 0) start = i;
                        depth++;
                    } else if (char === '}' || char === ']') {
                        depth--;
                        if (depth === 0 && start !== -1) {
                            let jsonStr = content.substring(start, i + 1);
                            
                            // JSON Sanitizer: Fix common LLM invalid escape sequences (\i, \g, etc.)
                            jsonStr = jsonStr.replace(/\\([^"\\\/bfnrtu])/g, '$1');

                            try {
                                const parsed = JSON.parse(jsonStr);
                                if (Array.isArray(parsed)) responses.push(...parsed);
                                else responses.push(parsed);
                            } catch (e) {
                                // Silent fail for malformed snippets
                            }
                            start = -1;
                        }
                    }
                }
            }
                
                if (responses.length === 0) {
                    throw new Error("No valid JSON found");
                }
            } catch (e) {
                console.error("\n\x1b[31m[PARSING ERROR]\x1b[0m Could not extract valid steps. Raw content:", content);
                break;
            }


            for (const parsedContent of responses) {
                // Fallback for different key names
                parsedContent.step = parsedContent.step || parsedContent.type || parsedContent.action || "THINK";
                parsedContent.content = parsedContent.content || parsedContent.message || parsedContent.thought || "";

                console.log(`\n\x1b[1m\x1b[34m[${parsedContent.step}]\x1b[0m ${parsedContent.content}`);
                if (parsedContent.tool_name) {
                    console.log(`\x1b[32m➤ Tool:\x1b[0m ${parsedContent.tool_name}(${JSON.stringify(parsedContent.tool_args)})`);
                }

                history.push({ role: 'model', parts: [{ text: JSON.stringify(parsedContent) }] });

                if (parsedContent.step === "OUTPUT") {
                    console.log("\n\x1b[32m✔ Task Successfully Completed\x1b[0m");
                    return; // Exit agent loop
                }

                if (parsedContent.step === "TOOL") {
                    const toolName = parsedContent.tool_name;
                    const toolArgs = parsedContent.tool_args;
                    
                    let observation;
                    if (tool_map[toolName]) {
                        observation = await tool_map[toolName](toolArgs);
                    } else {
                        observation = "Error: Tool not found.";
                    }

                    console.log(`\x1b[33m✦ OBSERVE:\x1b[0m ${typeof observation === 'string' ? observation : JSON.stringify(observation)}`);
                    history.push({ 
                        role: 'user', 
                        parts: [{ text: JSON.stringify({ step: "OBSERVE", content: observation }) }] 
                    });
                }
            }
        } catch (error) {
            console.error("\n[ERROR] Connection or Loop error:", error.message);
            break;
        }
    }
}

console.clear();
console.log(`
\x1b[36m   ██████╗ ██████╗ █████╗ ██╗     ███████╗██████╗     █████╗ ██╗
\x1b[36m  ██╔════╝██╔════╝██╔══██╗██║     ██╔════╝██╔══██╗   ██╔══██╗██║
\x1b[34m  ╚█████╗ ██║     ███████║██║     █████╗  ██████╔╝   ███████║██║
\x1b[34m   ╚═══██╗██║     ██╔══██║██║     ██╔══╝  ██╔══██╗   ██╔══██║██║
\x1b[35m  ██████╔╝╚██████╗██║  ██║███████╗███████╗██║  ██║   ██║  ██║██║
\x1b[35m  ╚═════╝  ╚═════╝╚═╝  ╚═╝╚══════╝╚══════╝╚═╝  ╚═╝   ╚═╝  ╚═╝╚═╝
\x1b[0m`);

console.log("\x1b[1m\x1b[90m---------------------------------------------------------------\x1b[0m");
console.log("\x1b[1m\x1b[32m  ✔  SYSTEM STATUS:\x1b[0m  \x1b[32mONLINE\x1b[0m");
console.log("\x1b[1m\x1b[35m  ★  AESTHETIC ENGINE:\x1b[0m \x1b[35mPREMIUM (v4.6)\x1b[0m");
console.log("\x1b[1m\x1b[36m  ◈  NEURAL LINK:\x1b[0m    \x1b[36mCONNECTED (VERTEX AI PRO)\x1b[0m");
console.log("\x1b[1m\x1b[90m---------------------------------------------------------------\x1b[0m");

function askQuestion() {
    rl.question('\x1b[1m\x1b[36m◈ SCALER AI > \x1b[0m', async (answer) => {
        if (answer.toLowerCase() === 'exit') {
            rl.close();
            process.exit(0);
        }
        if (answer.trim()) {
            await runAgent(answer);
        }
        askQuestion();
    });
}
askQuestion();


