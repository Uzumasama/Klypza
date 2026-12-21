const pages = [
  {
    path: '/pinterest-video-downloader', platform: 'Pinterest',
    title: 'Pinterest Video Downloader',
    description: 'Pinterest video downloader for supported public video Pins. Paste a Pinterest Pin link to check available video downloads online without signing in to Klypza.',
    copy: 'Open a public video Pin, choose Share, and copy its link. Paste the Pin URL into the field above and select Process video. If a video is available, select Download and wait for the countdown to finish.',
    limits: 'Paste a direct pinterest.com/pin/ link or a supported pin.it share link. Boards, profiles, image Pins and GIFs are outside this tool’s video workflow.',
    help: 'If a Pinterest link opens a board or an image instead of a video Pin, open the individual video Pin and copy its own share link. Availability depends on the original Pin and the video source.',
  },
  {
    path: '/instagram-reels-downloader', platform: 'Instagram',
    title: 'Instagram Reels Downloader',
    description: 'Instagram Reels downloader for supported public Reels. Paste a direct Reel link, preview available video options and save from your browser without installing an app.',
    copy: 'Open a public Reel, choose Share and Copy link, then paste its direct instagram.com/reel/ URL or complete instagram.com/share/ link above. Select Process video, review the result, and select Download to start the countdown.',
    limits: 'Use a public Reel. Profile pages, Stories, photos and carousel posts are outside this tool’s Reel workflow.',
    help: 'A complete instagram.com/share/ link can also be checked for public video. If the provider cannot read it, open the Reel and copy its direct /reel/ URL. Profile links and private or unavailable content cannot be processed.',
  },
  {
    path: '/facebook-reels-downloader', platform: 'Facebook',
    title: 'Facebook Reels Downloader',
    description: 'Facebook Reels downloader for supported public Reels. Paste a direct Reel or supported share link and check the available video before saving it in your browser.',
    copy: 'Open a public Facebook Reel and copy its link. Paste the direct facebook.com/reel/ URL, supported facebook.com/share/r/ URL or fb.watch share link above. Select Process video, then download an available result after the countdown.',
    limits: 'This page is intended for public Reels. Profiles, private posts and regular Facebook video page URLs are outside the supported link patterns.',
    help: 'If the link opens a profile or a non-Reel post, open the Reel itself and copy its share link. Restricted or removed Reels may not be available from the video source.',
  },
  {
    path: '/tiktok-video-downloader', platform: 'TikTok',
    title: 'TikTok Video Downloader',
    description: 'TikTok video downloader for supported public TikTok posts. Paste a direct video or supported share link to check available download options in your browser.',
    copy: 'Open the public TikTok video, choose Share and Copy link, then paste its direct video URL or supported vt.tiktok.com or vm.tiktok.com share link above. Select Process video and download the available result after the countdown.',
    limits: 'Private posts, profile pages and photo slideshows are outside the video workflow. The available file depends on the source. Klypza does not remove watermarks.',
    help: 'If a shared link resolves to a profile or photo slideshow, open the video post itself and copy its link. A watermark may remain in the file supplied by the source.',
  },
  {
    path: '/youtube-shorts-downloader', platform: 'YouTube',
    title: 'YouTube Shorts Downloader',
    description: 'YouTube Shorts downloader for supported public Shorts. Paste a direct youtube.com/shorts/ URL, check available qualities and save the video in your browser.',
    copy: 'Open a public YouTube Short and copy its direct youtube.com/shorts/ URL. Paste it above, select Process video, choose an available quality if offered, then select Download and wait for the countdown.',
    limits: 'Use a direct /shorts/ URL. Standard watch links, youtu.be links and channel pages are outside this Shorts tool.',
    help: 'A regular youtube.com/watch URL or youtu.be share link will not work here, even if it points to a Short. Open the Short and copy the direct /shorts/ address. Available qualities depend on the source.',
  },
];

export const downloaderPages = Object.freeze(Object.fromEntries(pages.map(page => [page.path, page])));
