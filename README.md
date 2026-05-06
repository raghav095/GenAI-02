# AI Agent CLI Tool

This is a conversational CLI agent that can perform tasks using multiple tools, including file management and web searching (weather/github). It is built using Google Vertex AI (Gemini 1.5 Flash).

## Features
- **Conversational Interface**: Chat with the agent in the terminal.
- **Reasoning Loop**: The agent follows a START -> THINK -> TOOL -> OBSERVE -> OUTPUT loop.
- **Tool Access**:
    - `getTheWeatherOfCity`: Get live weather data.
    - `getGithubDetailsAboutUser`: Fetch GitHub profile information.
    - `executeCommand`: Run shell commands.
    - `createFolder`: Create directories.
    - `writeFile`: Create/Update files with content.
    - `openInBrowser`: Open generated files in the default browser.

## Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure GCP Credentials**:
   Ensure your `gcp-key.json` is in the root directory.

3. **Run the Agent**:
   ```bash
   npm start
   ```

## Example Usage

### Cloning Scaler Academy
To clone the Scaler Academy website, you can give the following instruction:
> "Clone the Scaler Academy website. Create a folder named 'scaler_clone', generate an index.html file with integrated CSS and JS that includes a Header, Hero Section, and Footer. Make it look professional and similar to the actual site. Finally, open it in the browser."

## Submission Requirements
- **GitHub Repository**: [Your Repo Link]
- **YouTube Video**: [Your Video Link]
