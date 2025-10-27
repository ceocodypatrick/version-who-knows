import React from 'react';
import type { CalendarDay, Platform } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { CalendarDaysIcon } from '~/components/icons/CalendarDaysIcon.tsx';
import { TikTokIcon } from '~/components/icons/TikTokIcon.tsx';
import { InstagramIcon } from '~/components/icons/InstagramIcon.tsx';
import { YouTubeIcon } from '~/components/icons/YouTubeIcon.tsx';

interface ContentCalendarDisplayProps {
    calendar: CalendarDay[];
}

const PlatformIcon = ({ platform }: { platform: 'TikTok' | 'Instagram' | 'YouTube' }) => {
    switch(platform) {
        case 'TikTok': return <TikTokIcon className="w-4 h-4 text-gray-300" />;
        case 'Instagram': return <InstagramIcon className="w-4 h-4 text-gray-300" />;
        case 'YouTube': return <YouTubeIcon className="w-4 h-4 text-gray-300" />;
        default: return null;
    }
}

export const ContentCalendarDisplay: React.FC<ContentCalendarDisplayProps> = ({ calendar }) => {
    if (!calendar || calendar.length === 0) {
        return null;
    }
    
    const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const sortedCalendar = calendar.sort((a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day));

    return (
        <InsightCard title="Sample 7-Day Content Calendar" icon={<CalendarDaysIcon className="w-6 h-6" />}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                {sortedCalendar.map(day => (
                    <div key={day.day} className="bg-zinc-900 rounded-lg p-3 border border-zinc-800">
                        <h4 className="font-bold text-gray-200 text-sm">{day.day}</h4>
                        <p className="text-xs text-[#00ff00] font-semibold mb-2">{day.theme}</p>
                        <div className="space-y-2">
                            {day.posts.map((post, index) => (
                                <div key={index} className="bg-zinc-800 p-2 rounded-md">
                                    <div className="flex items-center justify-between text-xs font-semibold text-gray-400 mb-1">
                                        <span>{post.timing}</span>
                                        <PlatformIcon platform={post.platform} />
                                    </div>
                                    <p className="text-xs text-gray-300">{post.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
             <p className="text-xs text-zinc-500 mt-4 text-center">
                This is a sample schedule to inspire your content rhythm.
            </p>
        </InsightCard>
    );
};
