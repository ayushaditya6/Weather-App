import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ fullScreen = false, text = 'Loading...' }) => {
    if (fullScreen) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <div className="relative">
                    <div className="w-16 h-16 rounded-full border-2 border-primary-500/20 border-t-primary-500 animate-spin" />
                    <div className="absolute inset-2 rounded-full border-2 border-purple-500/20 border-b-purple-500 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
                </div>
                <p className="text-white/40 text-sm animate-pulse">{text}</p>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
        </div>
    );
};

export default LoadingSpinner;
