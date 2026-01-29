import Groq from "groq-sdk";
import 'dotenv/config';
import readline from "node:readline/promises";
import  {tavily}  from "@tavily/core";
const groq = new Groq({
    apiKey:process.env.GROQ_API_KEY,
});

const tvly= tavily({
    apiKey:process.env.TAVILY_API_KEY,
});

async function main() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    const message = 
        [
            { role: "system", 
            content: `You are a smart assistant and you need to answer my questions precisely.
                You have access to a web search tool to fetch the latest information from the internet.
                1.searchWeb({query}:{query:string}) //  Search the latest information and realtime data on the internet.
                Current Date and Time= ${new Date().toUTCString()}`
            },
            // {
            // role: "user",
            // content: "When iphone 17 is launched?",
            // },
        ];
        while(true){

            const userInput = await rl.question('User: ');

            if(userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === 'bye'){
                console.log('Exiting...');

                break;
            }
            message.push({role:'user',content:userInput});


            while(true){
                const completion = await groq.chat.completions.create({
                temperature: 0, //Range: 0 - 2
                
                model: 'openai/gpt-oss-20b',
                messages:message, 
                "tools": [
                    {
                    "type": "function",
                    "function": {
                        "name": "webSearch",
                        "description": "Search the latest information and realtime data on the internet.",
                        "parameters": {
                        // JSON Schema object
                        "type": "object",
                        "properties": {
                            "query": {
                                "type": "string",
                                "description": "The search query to perform search on.",
                            },
                            
                        },
                        "required": ["query"]
                        }
                    }
                    }
                ],
            tool_choice:'auto'
            });

            message.push(completion.choices[0].message);
            
            // console.log(completion.choices[0].message);

            const toolCalls = completion.choices[0].message.tool_calls;
            if(!toolCalls){
                console.log(`Assistant: ${completion.choices[0].message.content}`);
                break;
            }

            for(const tool of toolCalls){
                // console.log(tool)
                const functionName = tool.function.name;
                const functionArgs = tool.function.arguments;

                if(functionName === 'webSearch'){
                    const searchResult = await webSearch(JSON.parse(functionArgs));
                    //console.log(`Search Result: ${searchResult}`);

                    message.push({
                        tool_call_id:tool.id,
                        role:'tool',
                        name:functionName,
                        content:searchResult
                    });
                }
            }
        }
    }
    rl.close();
}   

main();

async function webSearch({query}) {
    console.log('searching in the web');
    //Here we wll call tavily api

    const response = await tvly.search(query);
    // console.log('Tavily Response:', response);

    const finalResult= response.results.map((result)=>result.content).join('\n\n');

    return finalResult;
}