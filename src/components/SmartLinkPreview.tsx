import React from 'react';
import type { SmartLinkData } from '~/types.ts';
import { platformConfig } from '~/components/icons/platformConfig.tsx';

interface SmartLinkPreviewProps {
  data: SmartLinkData;
}

const defaultProfilePic = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%239ca3af'%3E%3Cpath fill-rule='evenodd' d='M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z' clip-rule='evenodd' /%3E%3C/svg%3E";

export const SmartLinkPreview: React.FC<SmartLinkPreviewProps> = ({ data }) => {
  return (
    <div className="w-full max-w-sm mx-auto bg-black border-8 border-zinc-800 rounded-3xl shadow-2xl overflow-hidden">
        <div className="p-6 bg-zinc-950 h-[600px] overflow-y-auto">
            <div className="flex flex-col items-center text-center">
                <img
                    src={data.profilePictureUrl || defaultProfilePic}
                    alt={data.artistName}
                    className="w-24 h-24 rounded-full object-cover border-2 border-zinc-700"
                    onError={(e) => { (e.target as HTMLImageElement).src = defaultProfilePic; }}
                />
                <h1 className="mt-4 text-2xl font-bold text-gray-100">{data.artistName || 'Artist Name'}</h1>
                <p className="mt-1 text-sm text-gray-400">{data.bio || 'Artist bio goes here.'}</p>

                <div className="mt-6 w-full space-y-3">
                    {data.links.map((link, index) => {
                        const config = platformConfig[link.platform] || platformConfig['Other'];
                        const Icon = config.icon;
                        return (
                            <a key={index}
                                href={link.url || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ backgroundColor: config.color, color: config.textColor }}
                                className="w-full p-4 rounded-lg font-semibold flex items-center justify-center text-center transition-transform transform hover:scale-105"
                            >
                                <Icon className="w-5 h-5 mr-3" />
                                <span>{config.getLabel(link)}</span>
                            </a>
                        );
                    })}
                </div>
            </div>
        </div>
    </div>
  );
};
