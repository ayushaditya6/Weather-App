import AIChat from '../components/ai/AIChat';
import { Bot, Zap, Brain, MessageSquare } from 'lucide-react';

const AIPage = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Bot className="w-6 h-6 text-primary-400" />
                    Nimbus AI Assistant
                </h1>
                <p className="text-white/40 text-sm mt-1">
                    Powered by GPT for intelligent weather insights
                </p>
            </div>

            {/* Features row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                    { icon: Brain, title: 'Smart Insights', desc: 'AI-powered weather analysis and recommendations', color: 'text-primary-400 bg-primary-500/10 border-primary-500/20' },
                    { icon: MessageSquare, title: 'Natural Language', desc: 'Ask anything in plain English', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
                    { icon: Zap, title: 'Personalized', desc: 'Knows your cities and preferences', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
                ].map(({ icon: Icon, title, desc, color }) => (
                    <div key={title} className={`glass rounded-xl p-4 border ${color.split(' ').pop()}`}>
                        <Icon className={`w-5 h-5 ${color.split(' ')[0]} mb-2`} />
                        <p className="font-semibold text-sm">{title}</p>
                        <p className="text-white/40 text-xs mt-0.5">{desc}</p>
                    </div>
                ))}
            </div>

            {/* Chat interface */}
            <div className="glass-strong rounded-2xl overflow-hidden" style={{ height: 'calc(100vh - 280px)', minHeight: '400px' }}>
                <AIChat />
            </div>
        </div>
    );
};

export default AIPage;
