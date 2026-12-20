const pages = [
  {
    path: '/pinterest-video-downloader', platform: 'Pinterest',
    title: 'Pinterest Video Downloader',
    description: 'Save supported public Pinterest video Pins from a Pin link. Use Klypza in your browser without creating an account.',
    copy: 'Open the video Pin itself, then copy its link from Pinterest’s Share menu or the browser address bar.',
    limits: 'Paste a direct pinterest.com/pin/ link or a supported pin.it share link. Boards, profiles, image Pins and GIFs are outside this tool’s video workflow.',
  },
  {
    path: '/instagram-reels-downloader', platform: 'Instagram',
    title: 'Instagram Reels Downloader',
    description: 'Download a supported public Instagram Reel from its link. No account or app installation is required.',
    copy: 'Open the Reel, tap Share, then select Copy link. A direct link typically starts with instagram.com/reel/.',
    limits: 'Use a public Reel. Profile pages, Stories, photos and carousel posts are outside this tool’s Reel workflow.',
  },
  {
    path: '/tiktok-video-downloader', platform: 'TikTok',
    title: 'TikTok Video Downloader',
    description: 'Save supported public TikTok videos by pasting a video or share link into Klypza.',
    copy: 'Open the TikTok video, tap Share and choose Copy link. You can use a direct video post URL or a supported vt.tiktok.com or vm.tiktok.com link.',
    limits: 'Private posts, profile pages and photo slideshows are outside the video workflow. The available file depends on the source. Klypza does not remove watermarks.',
  },
  {
    path: '/youtube-shorts-downloader', platform: 'YouTube',
    title: 'YouTube Shorts Downloader',
    description: 'Download supported public YouTube Shorts from a direct Shorts URL. Pick an available quality before downloading.',
    copy: 'Open the Short and copy its direct youtube.com/shorts/ link. Select a quality if Klypza returns multiple options.',
    limits: 'Use a direct /shorts/ URL. Standard watch links, youtu.be links and channel pages are outside this Shorts tool.',
  },
];

export const downloaderPages = Object.freeze(Object.fromEntries(pages.map(page => [page.path, page])));
