import React from 'react';
import type { ArtistLink, Platform } from '~/types.ts';

// Import individual icons
import { SpotifyIcon, SpotifySvg } from './SpotifyIcon.tsx';
import { AppleMusicIcon, AppleMusicSvg } from './AppleMusicIcon.tsx';
import { YouTubeIcon, YouTubeSvg } from './YouTubeIcon.tsx';
import { InstagramIcon, InstagramSvg } from './InstagramIcon.tsx';
import { TikTokIcon, TikTokSvg } from './TikTokIcon.tsx';
import { TwitterIcon, TwitterSvg } from './TwitterIcon.tsx';
import { SoundCloudIcon, SoundCloudSvg } from './SoundCloudIcon.tsx';
import { BandcampIcon, BandcampSvg } from './BandcampIcon.tsx';
import { GlobeAltIcon, GlobeAltSvg } from './GlobeAltIcon.tsx';
import { ShoppingCartIcon, ShoppingCartSvg } from './ShoppingCartIcon.tsx';
import { LinkIcon as OtherIcon, LinkSvg as OtherSvg } from './LinkIcon.tsx';

interface PlatformConfig {
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  color: string;
  textColor: string;
  getLabel: (link: ArtistLink) => string;
  svg: string;
}

export const platformConfig: Record<Platform, PlatformConfig> = {
    Spotify: { 
        icon: SpotifyIcon, 
        color: '#1DB954',
        textColor: '#FFFFFF',
        getLabel: () => 'Listen on Spotify',
        svg: SpotifySvg.replace(/currentColor/g, '#FFFFFF'),
    },
    'Apple Music': { 
        icon: AppleMusicIcon, 
        color: '#FA233B', 
        textColor: '#FFFFFF',
        getLabel: () => 'Listen on Apple Music',
        svg: AppleMusicSvg.replace(/currentColor/g, '#FFFFFF'),
    },
    YouTube: { 
        icon: YouTubeIcon, 
        color: '#FF0000', 
        textColor: '#FFFFFF',
        getLabel: () => 'Watch on YouTube',
        svg: YouTubeSvg.replace(/currentColor/g, '#FFFFFF'),
    },
    Instagram: { 
        icon: InstagramIcon, 
        color: '#E4405F', 
        textColor: '#FFFFFF',
        getLabel: () => 'Follow on Instagram',
        svg: InstagramSvg.replace(/currentColor/g, '#FFFFFF'),
    },
    TikTok: { 
        icon: TikTokIcon, 
        color: '#000000', 
        textColor: '#FFFFFF',
        getLabel: () => 'Watch on TikTok',
        svg: TikTokSvg.replace(/currentColor/g, '#FFFFFF'),
    },
    Twitter: { 
        icon: TwitterIcon, 
        color: '#1DA1F2', 
        textColor: '#FFFFFF',
        getLabel: () => 'Follow on X / Twitter',
        svg: TwitterSvg.replace(/currentColor/g, '#FFFFFF'),
    },
    SoundCloud: { 
        icon: SoundCloudIcon, 
        color: '#FF5500', 
        textColor: '#FFFFFF',
        getLabel: () => 'Listen on SoundCloud',
        svg: SoundCloudSvg.replace(/currentColor/g, '#FFFFFF'),
    },
    Bandcamp: { 
        icon: BandcampIcon, 
        color: '#629AA9', 
        textColor: '#FFFFFF',
        getLabel: () => 'Support on Bandcamp',
        svg: BandcampSvg.replace(/currentColor/g, '#FFFFFF'),
    },
    Website: { 
        icon: GlobeAltIcon, 
        color: '#4A5568',
        textColor: '#FFFFFF',
        getLabel: () => 'Official Website',
        svg: GlobeAltSvg.replace(/currentColor/g, '#FFFFFF'),
    },
    Merch: { 
        icon: ShoppingCartIcon, 
        color: '#6366F1',
        textColor: '#FFFFFF',
        getLabel: () => 'Shop Merch',
        svg: ShoppingCartSvg.replace(/currentColor/g, '#FFFFFF'),
    },
    Other: { 
        icon: OtherIcon, 
        color: '#71717A',
        textColor: '#FFFFFF',
        getLabel: (link) => {
            try {
                return new URL(link.url).hostname;
            } catch {
                return 'Visit Link';
            }
        },
        svg: OtherSvg.replace(/currentColor/g, '#FFFFFF'),
    }
};