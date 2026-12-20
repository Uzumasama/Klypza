const pages = [
  {
    path: '/pinterest-video-downloader', platform: 'Pinterest',
    title: 'Pinterest Video Downloader',
    description: 'Pinterest video downloader for supported public video Pins. Paste a Pinterest Pin link to check available video downloads online without signing in to Klypza.',
    copy: 'To download a Pinterest video, open the video Pin, select Share and Copy link, then paste the Pin URL into Klypza. Review the available result before saving.',
    limits: 'Paste a direct pinterest.com/pin/ link or a supported pin.it share link. Boards, profiles, image Pins and GIFs are outside this tool’s video workflow.',
  },
  {
    path: '/instagram-reels-downloader', platform: 'Instagram',
    title: 'Instagram Reels Downloader',
    description: 'Instagram Reels downloader for supported public Reels. Paste a direct Reel link, preview available video options and save from your browser without installing an app.',
    copy: 'To save an Instagram Reel, open the public Reel in Instagram, tap Share and Copy link, then paste the direct instagram.com/reel/ URL into Klypza.',
    limits: 'Use a public Reel. Profile pages, Stories, photos and carousel posts are outside this tool’s Reel workflow.',
  },
  {
    path: '/tiktok-video-downloader', platform: 'TikTok',
    title: 'TikTok Video Downloader',
    description: 'TikTok video downloader for supported public TikTok posts. Paste a direct video or supported share link to check available download options in your browser.',
    copy: 'To download a TikTok video, open the public post, tap Share and Copy link, then paste its direct video URL or supported vt.tiktok.com or vm.tiktok.com link into Klypza.',
    limits: 'Private posts, profile pages and photo slideshows are outside the video workflow. The available file depends on the source. Klypza does not remove watermarks.',
  },
  {
    path: '/youtube-shorts-downloader', platform: 'YouTube',
    title: 'YouTube Shorts Downloader',
    description: 'YouTube Shorts downloader for supported public Shorts. Paste a direct youtube.com/shorts/ URL, check available qualities and save the video in your browser.',
    copy: 'To download a YouTube Short, open the public Short, copy its direct youtube.com/shorts/ link, paste it into Klypza and choose an available quality when offered.',
    limits: 'Use a direct /shorts/ URL. Standard watch links, youtu.be links and channel pages are outside this Shorts tool.',
  },
];

export const downloaderPages = Object.freeze(Object.fromEntries(pages.map(page => [page.path, page])));
