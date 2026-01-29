import Groq from "groq-sdk";
import 'dotenv/config';

const groq = new Groq({
    apiKey:process.env.GROQ_API_KEY,
});

async function main() {
    const completion = await groq.chat.completions.create({
        temperature: 1, //Range: 0 - 2
        //top_p: 0.2, //Range: 0 - 1 
        // recommend altering this or top_p but not both.
        //stop:'11', //Up to 4 sequences where the API will stop generating further tokens
        //max_completion_tokens: 1024, //Maximum number of tokens to generate in the completion
        //frequency_penalty: 1, //Range: -2.0 to 2.0 If we increse the value the chances of repetition of a words decreases.
       //presence_penalty: 1, //Range: -2.0 to 2.0 If we increase the value the model will talk more about new words.
        model: 'openai/gpt-oss-20b',
        messages: [
            { role: "system", content: "Extract product review information from the text." },
            {
            role: "user",
            content: "I bought the UltraSound Headphones last week and I'm really impressed! The noise cancellation is amazing and the battery lasts all day. Sound quality is crisp and clear. I'd give it 4.5 out of 5 stars.",
            },
        ],
        response_format: {
            type: "json_schema",
            json_schema: {
            name: "product_review",
            strict: true,
            schema: {
                type: "object",
                properties: {
                product_name: { type: "string" },
                rating: { type: "number" },
                sentiment: { 
                    type: "string",
                    enum: ["positive", "negative", "neutral"]
                },
                key_features: { 
                    type: "array",
                    items: { type: "string" }
                }
                },
                required: ["product_name", "rating", "sentiment", "key_features"],
                additionalProperties: false
            }
            }
        }    
    });
    console.log(JSON.parse(completion.choices[0].message.content));
}   
main();