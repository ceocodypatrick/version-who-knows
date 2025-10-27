import type { SmartLinkData } from '~/types.ts';
import { platformConfig } from '~/components/icons/platformConfig.tsx';

export const getGeneratedHtml = (data: SmartLinkData): string => {
    const linksHtml = data.links.map(link => {
        const config = platformConfig[link.platform] || platformConfig['Other'];
        const label = config.getLabel(link);
        return `
            <a href="${link.url}" target="_blank" rel="noopener noreferrer" style="background-color: ${config.color}; color: ${config.textColor};" class="link-button">
                ${config.svg}
                <span>${label}</span>
            </a>
        `;
    }).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.artistName}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap');
        body {
            font-family: 'Inter', sans-serif;
            background-color: #0a0a0a;
            color: #e5e5e5; /* neutral-200 */
            margin: 0;
            padding: 2rem 1rem;
            display: flex;
            justify-content: center;
        }
        .container {
            max-width: 680px;
            width: 100%;
            text-align: center;
        }
        .profile-pic {
            width: 96px;
            height: 96px;
            border-radius: 50%;
            object-fit: cover;
            border: 2px solid #3f3f46; /* zinc-700 */
        }
        .artist-name {
            margin-top: 1rem;
            font-size: 1.875rem; /* 3xl */
            font-weight: 700;
            color: #f5f5f5; /* neutral-100 */
        }
        .bio {
            margin-top: 0.25rem;
            color: #a3a3a3; /* neutral-400 */
            max-width: 90%;
            margin-left: auto;
            margin-right: auto;
        }
        .links-container {
            margin-top: 2rem;
            display: flex;
            flex-direction: column;
            gap: 1rem;
        }
        .link-button {
            padding: 1rem;
            border-radius: 0.5rem;
            font-weight: 600;
            text-decoration: none;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.75rem;
            transition: transform 0.2s ease-in-out;
        }
        .link-button:hover {
            transform: scale(1.03);
        }
        .link-button svg {
            width: 20px;
            height: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <img src="${data.profilePictureUrl}" alt="${data.artistName}" class="profile-pic">
        <h1 class="artist-name">${data.artistName}</h1>
        <p class="bio">${data.bio}</p>
        <div class="links-container">
            ${linksHtml}
        </div>
    </div>
</body>
</html>`;
};
