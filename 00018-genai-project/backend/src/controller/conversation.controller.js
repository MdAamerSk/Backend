import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { env } from "../config/env.js";
import { generateTitle } from '../services/ai/ai-title.service.js';
import { createConversation, findConversationByIdAndUser, findConversationsByUser } from '../DAO/conversation.dao.js';
import { findMessagesByConversation, createMessage } from '../DAO/message.dao.js';
import { HumanMessage, SystemMessage, createAgent, AIMessage, AIMessageChunk } from 'langchain';
import { MCPAdapter } from "@langchain/mcp-adapters";
import { getUserContext, setUserContext} from "../services/ai/memory.tool.js"
import model from "../services/ai/main.service.js";


let tools = [];
try {
    if (env.TAVILY_URL) {
        const adapter = new MCPAdapter({
            servers: {
                tavily: {
                    url: env.TAVILY_URL
                }
            }
        });
        tools = await adapter.listTools();
    }
} catch (error) {
    console.error("Warning: Failed to load MCP tools:", error.message);
}

const agent = createAgent({
    model,
    tools: [ setUserContext, getUserContext, ...tools ],
});

/**
 * @POST 
 * @route /api/v1/conversation
 * @desc handle the user message
 * req.body should contain the user message and conversation ID (conversationId is optional)
 */

export async function handleMessage(req, res, next) {

    const { content, conversation: conversationId } = req.body;
    const user = req.user;

    let conversation = null

    if (!conversationId) {

        const { title } = await generateTitle(content);

        conversation = await createConversation({ user: user.id, title });

    } else {
        conversation = await findConversationByIdAndUser(conversationId, user.id);
        if (!conversation) {
            return next(new AppError(404, 'Conversation not found'));
        }
    }

    /**
     * messages= [HumanMesssage  |  AIMessage]
     * invoke([AIMessage | HumanMessage | SystemMessage])
     * this messages are the once that are saved in db
    */

    const messages = (await findMessagesByConversation(conversation.id))
        .map(msg => {
            if (msg.role === "user") {
                return new HumanMessage(msg.content);
            } else if (msg.role === "assistant") {
                return new AIMessage(msg.content);
            }
            return null;
        }).filter(Boolean)

    //current message of user
    messages.push(new HumanMessage(content));

    await createMessage({
        role: "user",
        content: content,
        conversation: conversation._id
    })



    const stream = await agent.stream({
        messages: [
            new SystemMessage(`
            -Your name is Samvaad
            `),
            ...messages
        ]
    }, {
        streamMode: "messages",
        configurable: {
            userId: user.id
        }
    });

    // ––––––––––––––––––––– set headers for SSE ––––––––––––––––––––––
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // ––––––––––––––––––––– send conversation details via SSE –––––––––––––––––––––
    res.write(`data: ${JSON.stringify({
        conversationId: conversation.id,
        title: conversation.title
    })}\n\n`);

    let aiChunk = null;
    try {
        for await (const [chunk] of stream) {
            if (chunk instanceof AIMessageChunk) {
                if (aiChunk == null) {
                    aiChunk = chunk;
                } else {
                    aiChunk = aiChunk.concat(chunk);
                }
                if (chunk.content) {
                    res.write(`data: ${JSON.stringify({ chunk: chunk.content })}\n\n`);
                }
            }
        }
    } catch (streamError) {
        console.error("Error during agent stream:", streamError);
        res.write(`data: ${JSON.stringify({ error: streamError.message || "Failed to generate response" })}\n\n`);
    } finally {
        res.end();
    }

    if (aiChunk?.content) {
        await createMessage({
            role: "assistant",
            content: aiChunk.content,
            conversation: conversation._id
        });
    }
}


/**
 * @GET
 * @route /api/v1/conversation/
 * @desc get all the conversation of the user
 */
export async function getAllConversations(req, res) {
    const user = req.user;
    const conversations = await findConversationsByUser(user.id);
    return sendSuccess(res, 200, 'Conversations fetched successfully', { conversations });
}


/**
 * @GET
 * @route /api/v1/conversation/messages/:conversationId
 * @desc get all messages of a specific conversation
 */
export async function getMessagesByConversation(req, res, next) {
    const { conversationId } = req.params;
    const user = req.user;

    //––––––––––––––––––––– check ownership of the conversation –––––––––––––––––––––
    const conversation = await findConversationByIdAndUser(conversationId, user.id);

    if (!conversation) {
        return next(new AppError(404, 'Conversation not found'));
    }

    const messages = await findMessagesByConversation(conversation.id);

    return sendSuccess(res, 200, 'Messages fetched successfully', { messages });
}
