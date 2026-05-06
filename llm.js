import axios from 'axios';
import path from 'path';
import { GoogleAuth } from 'google-auth-library';

// Enhance the design requirements in the prompt
export const system_prompt = `
AVAILABLE TOOLS (ONLY USE THESE - DO NOT HALLUCINATE):
1. createFolder({"folderName": "string"})
2. writeFile({"filePath": "string", "content": "string"})
3. openInBrowser({"path": "string"})
4. scrapeWebsite({"url": "string"})
5. generateImage({"prompt": "string"})
6. downloadImage({"url": "string", "filePath": "string"})
7. executeCommand({"cmd": "string"})

CORE WORKFLOW:
1. START: Acknowledge target.
2. THINK: Deeply map 8-10 specific sections from the site.
3. TOOL: createFolder for project and 'assets'.
4. TOOL: scrapeWebsite to extract ALL content, hex colors, and images.
5. TOOL: downloadImage for ALL discovered assets.
6. TOOL: writeFile for index.html (full-depth), style.css, and script.js. 
   - NEW: script.js MUST implement 'Behavioral Mirroring'. Replicate the original site's interactive elements (e.g., FAQ accordions, Tab switchers, Mobile menu toggles, and Scroll-triggered animations).
7. THINK (QC Audit): Re-read code. Compare to scrape. Is it interactive enough? Does the design WOW?
8. TOOL: If the audit fails, UPDATE and REFINE sections.
9. TOOL: openInBrowser to verify.

PREMIUM STANDARDS:
- RICH FOOTER: You MUST build a multi-column (min 4 columns) professional footer with social icons, brand description, and structured navigation. No simple left-aligned lists.
- DESIGN PARITY AUDIT: After generating the site, you MUST perform a THINK step to compare your HTML/CSS structure with the original scrape. If your version is simpler (e.g., missing columns, simpler gradients, or fewer sections), you MUST trigger a second 'writeFile' pass to reach 1:1 complexity parity.
- BEHAVIORAL MIRRORING: JavaScript must handle at least 3 interactive components found in the scrape.
- FULL DEPTH: Build a long-form page with at least 8-10 semantic blocks.
- IMAGE PRECISION: Use 'aspect-ratio' and 'object-fit' exactly.
- COLOR DNA: Extract and use the EXACT brand palette.
- IMAGE INTEGRITY: Only use verified local assets from the 'assets/' folder. If a specific image (e.g., a mentor's photo or a specific icon) is not available in the folder, REMOVE the <img> tag entirely. NEVER display broken icons or alt-text placeholders.
- DEEP SCRAPE PROTOCOL: You MUST extract every heading, sub-heading, and full paragraph for core sections (e.g., 'Why Choose Scaler', 'Curriculum', 'About Us'). No summarizing.
- ASSET PLACEMENT INTELLIGENCE: Differentiate between Hero-level assets (XL, object-fit: cover) and Card/Icon assets (M, aspect-ratio: 1/1).
- AUTONOMOUS LINK VALIDATION: Before finishing, you MUST list your 'assets/' files and rewrite index.html to ensure 100% link accuracy.
- ATOMIC STEPS: Do NOT send more than 5 tool calls in a single turn.
- BUFFER SAFETY: Write the skeleton first, then refine sections to prevent terminal truncation.

Output format (STRICT JSON ONLY):
{ 
  "step": "START | THINK | TOOL | OBSERVE | OUTPUT", 
  "content": "Professional description", 
  "tool_name": "Exact Name from list", 
  "tool_args": { ... }
}
`;

const KEY_PATH = process.env.GCP_KEY_PATH ? path.resolve(process.env.GCP_KEY_PATH) : path.resolve('./gcp-key.json');
const auth = new GoogleAuth({
    keyFile: KEY_PATH,
    scopes: ['https://www.googleapis.com/auth/cloud-platform'],
});

const PROJECTS = ['algolab-492207', 'algolab-418712'];
const REGIONS = ['us-east4', 'us-central1', 'us-west1'];
const MODELS = ['gemini-1.5-pro', 'gemini-2.5-flash', 'gemini-1.5-flash'];

async function getAccessToken() {
    const client = await auth.getClient();
    const token = await client.getAccessToken();
    return token.token;
}

export async function callGeminiWithRetry(messages) {
    const token = await getAccessToken();
    
    const payload = {
        system_instruction: {
            parts: [{ text: system_prompt }]
        },
        contents: messages.map(m => ({
            role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
            parts: m.parts
        })),
        generation_config: {
            response_mime_type: 'application/json',
            max_output_tokens: 8192,
            temperature: 0.2,
            top_p: 0.8
        }
    };

    let lastError;
    for (const project of PROJECTS) {
        for (const region of REGIONS) {
            for (const model of MODELS) {
                const endpoint = `https://${region}-aiplatform.googleapis.com/v1beta1/projects/${project}/locations/${region}/publishers/google/models/${model}:generateContent`;
                try {
                    process.stdout.write(`\r\x1b[90m[Handshake] Linking to \x1b[35m${model}\x1b[90m in \x1b[32m${region}\x1b[90m...\x1b[0m`);
                    const response = await axios.post(endpoint, payload, {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        }
                    });
                    process.stdout.write("\r" + " ".repeat(120) + "\r"); // Clear line
                    if (response.data && response.data.candidates && response.data.candidates[0].content) {
                        return response.data.candidates[0].content.parts[0].text;
                    }
                } catch (error) {
                    lastError = error;
                    if (error.response?.status === 429) {
                        process.stdout.write(`\n\x1b[33m[RATE LIMIT] Throttled by Vertex AI. Pausing for 5s...\x1b[0m`);
                        await new Promise(r => setTimeout(r, 5000));
                        continue; // Retry same config
                    }
                    if (error.response?.status === 404) continue;
                    throw error;
                }
            }
        }
    }
    throw new Error(`All configurations failed. Last error: ${JSON.stringify(lastError.response?.data || lastError.message)}`);
}
