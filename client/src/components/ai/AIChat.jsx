import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Trash2, Sparkles, X } from 'lucide-react';
import { aiAPI } from '../../api';
import toast from 'react-hot-toast';

const AIChat = ({ initialContext = null, onClose }) => {
    const [messages, setMessages] = useState([
        {
            role: 'ai',
            content: "Hey! I'm **Nimbus** 🌤️ — your AI weather assistant. I can help you with weather insights, activity recommendations, what to wear, and much more!\n\nAsk me anything about your cities or weather in general.",
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (initialContext) {
            const cityName = initialContext.name;
            const weather = initialContext.weather;
            const temp = weather?.main?.temp;
            const desc = weather?.weather?.[0]?.description;
            setInput(`Tell me about the weather in ${cityName}. It's currently ${Math.round(temp)}° and ${desc}. What should I know?`);
            inputRef.current?.focus();
        }
    }, [initialContext]);

    const sendMessage = async (e) => {
        e.preventDefault();
        const message = input.trim();
        if (!message || loading) return;

        setMessages(prev => [...prev, { role: 'user', content: message }]);
        setInput('');
        setLoading(true);

        try {
            const weatherContext = initialContext?.weather
                ? {
                    city: initialContext.name,
                    temp: initialContext.weather?.main?.temp,
                    description: initialContext.weather?.weather?.[0]?.description,
                    humidity: initialContext.weather?.main?.humidity,
                }
                : null;

            const { data } = await aiAPI.chat(message, weatherContext);
            setMessages(prev => [...prev, { role: 'ai', content: data.message }]);
        } catch (err) {
            const errorMsg = err.response?.data?.message || err.response?.data?.error || 'Failed to get response';
            setMessages(prev => [...prev, {
                role: 'ai',
                content: `⚠️ ${errorMsg}`,
                isError: true,
            }]);
        } finally {
            setLoading(false);
        }
    };

    const clearChat = async () => {
        try {
            await aiAPI.clearHistory();
            setMessages([{
                role: 'ai',
                content: "Chat cleared! I'm ready for a fresh conversation. 🌤️",
            }]);
        } catch {
            toast.error('Failed to clear chat');
        }
    };

    const QUICK_PROMPTS = [
        "What should I wear today?",
        "Any outdoor activity suggestions?",
        "Compare weather across my cities",
        "What's the best time to travel?",
    ];

    const renderMessage = (content) => {
        // Simple markdown bold rendering
        return content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    };

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center">
                        <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h2 className="font-semibold text-sm">Nimbus AI</h2>
                        <p className="text-xs text-white/40">Weather Intelligence</p>
                    </div>
                    <span className="badge-green text-xs ml-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
                        Online
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        id="clear-chat-btn"
                        onClick={clearChat}
                        className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-red-400 transition-colors"
                        title="Clear chat history"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                    {onClose && (
                        <button
                            id="close-ai-btn"
                            onClick={onClose}
                            className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                {messages.map((msg, i) => (
                    <div
                        key={i}
                        className={`flex items-start gap-3 animate-slide-up ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                    >
                        {/* Avatar */}
                        <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
              ${msg.role === 'ai'
                                ? 'bg-gradient-to-br from-primary-500 to-purple-600'
                                : 'bg-gradient-to-br from-dark-600 to-dark-700 border border-white/10'
                            }`}
                        >
                            {msg.role === 'ai' ? <Bot className="w-4 h-4 text-white" /> : <User className="w-4 h-4 text-white/70" />}
                        </div>

                        {/* Bubble */}
                        <div
                            className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed
                ${msg.role === 'ai'
                                    ? msg.isError
                                        ? 'glass border-red-500/20 text-red-300'
                                        : 'glass text-white/90'
                                    : 'bg-primary-600/30 border border-primary-500/30 text-white'
                                }`}
                            dangerouslySetInnerHTML={{ __html: renderMessage(msg.content) }}
                        />
                    </div>
                ))}

                {/* Loading indicator */}
                {loading && (
                    <div className="flex items-start gap-3 animate-fade-in">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shrink-0">
                            <Bot className="w-4 h-4 text-white" />
                        </div>
                        <div className="glass rounded-2xl px-4 py-3 flex items-center gap-2">
                            <div className="flex gap-1">
                                {[0, 1, 2].map(i => (
                                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce"
                                        style={{ animationDelay: `${i * 0.15}s` }} />
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Quick prompts */}
            {messages.length === 1 && (
                <div className="px-4 pb-2 flex flex-wrap gap-2">
                    {QUICK_PROMPTS.map(prompt => (
                        <button
                            key={prompt}
                            onClick={() => setInput(prompt)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs glass hover:bg-white/10 text-white/60 hover:text-white transition-all border border-white/10"
                        >
                            <Sparkles className="w-3 h-3 text-primary-400" />
                            {prompt}
                        </button>
                    ))}
                </div>
            )}

            {/* Input */}
            <form onSubmit={sendMessage} className="p-4 border-t border-white/10 flex items-center gap-3 shrink-0">
                <input
                    id="ai-message-input"
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Ask Nimbus anything about weather..."
                    disabled={loading}
                    className="input text-sm"
                />
                <button
                    id="send-message-btn"
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="shrink-0 w-10 h-10 rounded-xl bg-primary-600 hover:bg-primary-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all active:scale-95"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Send className="w-4 h-4 text-white" />}
                </button>
            </form>
        </div>
    );
};

export default AIChat;
