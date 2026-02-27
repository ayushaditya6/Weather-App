const { ChatOpenAI } = require('@langchain/openai');
const { HumanMessage, SystemMessage, AIMessage } = require('@langchain/core/messages');
const axios = require('axios');
const City = require('../models/City');

const WEATHER_BASE = 'https://api.openweathermap.org/data/2.5';

// In-memory conversation history per user session
const conversationHistory = new Map();

const getSystemPrompt = (userName, cities) => {
    const cityList = cities.length > 0
        ? cities.map(c => `- ${c.name}, ${c.country} (${c.isFavorite ? '⭐ Favorite' : 'City'})`).join('\n')
        : 'No cities added yet';

    return `You are Nimbus, a friendly and intelligent AI weather assistant for ${userName}'s weather dashboard.

You have access to the user's dashboard with the following cities:
${cityList}

Your capabilities:
1. Provide weather insights and analysis
2. Give clothing and activity recommendations based on weather
3. Explain weather phenomena in simple terms
4. Compare weather across the user's cities
5. Suggest best times for outdoor activities
6. Provide travel weather advice
7. Give health tips based on weather conditions (UV index, humidity, air quality, etc.)

Guidelines:
- Be conversational, helpful and concise
- Use emojis to make responses engaging 🌤️
- When giving advice, be specific and actionable
- If asked about a city not in the dashboard, provide general knowledge but suggest they add it
- Always consider units (metric vs imperial) in your answers

You are NOT a general chatbot — stay focused on weather-related topics and the user's dashboard.`;
};

// @desc    Chat with AI weather agent
// @route   POST /api/ai/chat
// @access  Private
const chat = async (req, res, next) => {
    try {
        const { message, weatherContext } = req.body;

        if (!message || message.trim().length === 0) {
            return res.status(400).json({ error: 'Message is required' });
        }

        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
            return res.status(503).json({
                error: 'AI service not configured',
                message: 'OpenAI API key is not set. Please configure it in the .env file to use the AI assistant.',
            });
        }

        const cities = await City.find({ user: req.user._id });
        const userId = req.user._id.toString();

        // Get or initialize conversation history
        if (!conversationHistory.has(userId)) {
            conversationHistory.set(userId, []);
        }
        const history = conversationHistory.get(userId);

        const model = new ChatOpenAI({
            openAIApiKey: process.env.OPENAI_API_KEY,
            modelName: 'gpt-3.5-turbo',
            temperature: 0.7,
            maxTokens: 500,
        });

        // Build messages array
        const systemMsg = new SystemMessage(getSystemPrompt(req.user.name, cities));

        // Add weather context to user message if provided
        let enrichedMessage = message;
        if (weatherContext) {
            enrichedMessage = `[Current weather context: ${JSON.stringify(weatherContext)}]\n\nUser: ${message}`;
        }

        const messages = [
            systemMsg,
            ...history.slice(-10), // Keep last 10 messages for context
            new HumanMessage(enrichedMessage),
        ];

        const response = await model.invoke(messages);
        const aiResponse = response.content;

        // Update history
        history.push(new HumanMessage(message));
        history.push(new AIMessage(aiResponse));

        // Keep history manageable (max 20 messages)
        if (history.length > 20) {
            history.splice(0, history.length - 20);
        }

        res.json({
            message: aiResponse,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        if (error.status === 429) {
            return res.status(429).json({ error: 'AI rate limit exceeded. Please try again later.' });
        }
        if (error.status === 401) {
            return res.status(503).json({ error: 'Invalid OpenAI API key' });
        }
        next(error);
    }
};

// @desc    Clear AI chat history
// @route   DELETE /api/ai/history
// @access  Private
const clearHistory = async (req, res) => {
    const userId = req.user._id.toString();
    conversationHistory.delete(userId);
    res.json({ message: 'Chat history cleared' });
};

// @desc    Get AI weather insights for a city
// @route   POST /api/ai/insights
// @access  Private
const getInsights = async (req, res, next) => {
    try {
        const { cityName, weather } = req.body;

        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
            return res.status(503).json({
                error: 'AI service not configured',
            });
        }

        const model = new ChatOpenAI({
            openAIApiKey: process.env.OPENAI_API_KEY,
            modelName: 'gpt-3.5-turbo',
            temperature: 0.6,
            maxTokens: 300,
        });

        const prompt = `Given this weather data for ${cityName}:
Temperature: ${weather.main?.temp}°
Feels like: ${weather.main?.feels_like}°
Humidity: ${weather.main?.humidity}%
Wind: ${weather.wind?.speed} m/s
Description: ${weather.weather?.[0]?.description}
UV Index: ${weather.uvi || 'N/A'}

Provide 3 brief, actionable insights about:
1. Best activities for today
2. What to wear
3. Any health/safety tips

Keep it concise and use emojis. Format as a short list.`;

        const response = await model.invoke([new HumanMessage(prompt)]);

        res.json({
            insights: response.content,
            city: cityName,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { chat, clearHistory, getInsights };
