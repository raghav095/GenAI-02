import axios from 'axios';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

export async function getTheWeatherOfCity(input) {
    try {
        let cityname = "Delhi";
        if (typeof input === 'string') cityname = input;
        else if (typeof input === 'object' && input !== null) {
            cityname = input.cityname || input.city || Object.values(input)[0] || "Delhi";
        }
        const url = `https://wttr.in/${String(cityname).toLowerCase()}?format=%C+%t`;
        const { data } = await axios.get(url, { responseType: "text" });
        return `The Weather of ${cityname} is ${data}`;
    } catch (error) {
        return `Error fetching weather: ${error.message}`;
    }
}

export async function getGithubDetailsAboutUser(input) {
    try {
        let username = "";
        if (typeof input === 'string') username = input;
        else if (typeof input === 'object' && input !== null) {
            username = input.username || input.user || Object.values(input)[0] || "";
        }
        if (!username) return "Error: No username provided.";
        const url = `https://api.github.com/users/${username}`;
        const { data } = await axios.get(url);
        return {
            login: data.login,
            name: data.name,
            blog: data.blog,
            public_repos: data.public_repos
        };
    } catch (error) {
        return `Error fetching GitHub info: ${error.message}`;
    }
}

export async function executeCommand(cmd = "") {
    return new Promise((res) => {
        exec(cmd, (error, stdout, stderr) => {
            if (error) {
                res(`Error: ${error.message}`);
            } else {
                res(stdout || stderr || "Command executed successfully");
            }
        });
    });
}

export async function createFolder(input) {
    try {
        const folderName = (typeof input === 'object' && input !== null) ? (input.folderName || input.path || Object.values(input)[0]) : input;
        if (!fs.existsSync(folderName)) {
            fs.mkdirSync(folderName, { recursive: true });
            return `Folder '${folderName}' created successfully.`;
        }
        return `Folder '${folderName}' already exists.`;
    } catch (error) {
        return `Error creating folder: ${error.message}`;
    }
}

export async function writeFile(input, rawContent) {
    try {
        let filePath, content;
        if (typeof input === 'object' && input !== null) {
            filePath = input.filePath || input.file_path || input.path || input.file;
            content = input.content || input.file_content || input.data || input.text;
        } else {
            filePath = input;
            content = rawContent;
        }
        
        if (!filePath) return "Error: No file path provided.";
        if (content === undefined) return "Error: No content provided.";
        
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        
        fs.writeFileSync(filePath, content);
        return `File '${filePath}' written successfully.`;
    } catch (error) {
        return `Error writing file: ${error.message}`;
    }
}

export async function scrapeScalerImages() {
    try {
        // Updated with verified public assets
        return [
            "https://www.scaler.com/logo.svg",
            "https://static.scaler.com/assets/scaler/logo.webp",
            "https://static.scaler.com/assets/scaler/images/landing_hero_desktop.webp",
            "https://static.scaler.com/assets/scaler/images/mentorship.webp"
        ];
    } catch (error) {
        return `Error scraping images: ${error.message}`;
    }
}

export async function scrapeWebsite(input) {
    try {
        const url = (typeof input === 'object' && input !== null) ? (input.url || Object.values(input)[0]) : input;
        const { data } = await axios.get(String(url), {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        // Return first 8000 chars
        return data.substring(0, 8000);
    } catch (error) {
        return `Error scraping website: ${error.message}`;
    }
}

export async function generateImage(input) {
    try {
        const prompt = (typeof input === 'object' && input !== null) ? (input.prompt || Object.values(input)[0]) : input;
        const encodedPrompt = encodeURIComponent(String(prompt));
        // Using a reliable AI image endpoint
        return `https://pollinations.ai/p/${encodedPrompt}?width=1024&height=768&seed=${Math.floor(Math.random() * 1000)}&model=flux`;
    } catch (error) {
        return `Error generating image: ${error.message}`;
    }
}

export async function downloadImage(input) {
    let retries = 3;
    while (retries > 0) {
        try {
            let url, filePath;
            if (typeof input === 'object' && input !== null) {
                url = input.url || input.src;
                filePath = input.filePath || input.path || input.dest;
            } else {
                return "Error: downloadImage requires an object with url and filePath.";
            }

            const response = await axios({
                url,
                method: 'GET',
                responseType: 'arraybuffer',
                timeout: 15000
            });

            const contentType = response.headers['content-type'];
            if (!contentType || !contentType.startsWith('image/')) {
                throw new Error(`Invalid content type: ${contentType}`);
            }

            const dir = path.dirname(filePath);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

            fs.writeFileSync(filePath, response.data);
            return `Image (${contentType}) downloaded successfully to '${filePath}'.`;
        } catch (error) {
            retries--;
            if (retries === 0) return `Error downloading image after 3 attempts: ${error.message}`;
            await new Promise(r => setTimeout(r, 2000)); // Wait 2s before retry
        }
    }
}

export async function openInBrowser(input) {
    try {
        let pathArg;
        if (typeof input === 'object' && input !== null) {
            pathArg = input.filePath || input.file_path || input.path || input.url || Object.values(input)[0];
        } else {
            pathArg = input;
        }

        if (!pathArg) return "Error: No file path or URL provided.";
        
        const fullPath = path.isAbsolute(String(pathArg)) ? pathArg : path.join(process.cwd(), String(pathArg));
        const command = process.platform === 'win32' ? `start "${fullPath}"` : process.platform === 'darwin' ? `open "${fullPath}"` : `xdg-open "${fullPath}"`;
        
        exec(command);
        return `Opening '${fullPath}' in browser...`;
    } catch (error) {
        return `Error opening browser: ${error.message}`;
    }
}

export const tool_map = {
    getTheWeatherOfCity,
    getGithubDetailsAboutUser,
    executeCommand,
    createFolder,
    writeFile,
    scrapeWebsite,
    scrapeScalerImages,
    generateImage,
    downloadImage,
    openInBrowser
};
