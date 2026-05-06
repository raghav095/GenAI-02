import { VertexAI } from '@google-cloud/vertexai';
import path from 'path';

const project = 'algolab-492207';
const location = 'us-central1';

async function test() {
    console.log("Testing connection to Vertex AI...");
    try {
        const vertexAI = new VertexAI({ 
            project, 
            location, 
            googleAuthOptions: {
                keyFile: path.resolve('./gcp-key.json')
            }
        });
        const generativeModel = vertexAI.getGenerativeModel({
            model: 'gemini-1.5-flash',
        });
        
        const result = await generativeModel.generateContent("Hello, are you there?");
        const response = result.response;
        console.log("Success! Response from Gemini:", response.text());
        process.exit(0);
    } catch (error) {
        console.error("Connection failed:", error);
        process.exit(1);
    }
}

test();
