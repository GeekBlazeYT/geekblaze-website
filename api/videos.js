// Vercel serverless function: fetch the latest public GeekBlaze uploads via YouTube RSS.
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=900, stale-while-revalidate=3600");
  res.setHeader("Access-Control-Allow-Origin", "*");

  try {
    const channelResponse = await fetch("https://www.youtube.com/@geekblazeyt", {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; GeekBlazeWebsite/1.0)" }
    });
    if (!channelResponse.ok) throw new Error("Could not read YouTube channel page");

    const channelHtml = await channelResponse.text();
    const idMatch =
      channelHtml.match(/"externalId"\s*:\s*"(UC[\w-]{22})"/) ||
      channelHtml.match(/itemprop="channelId"\s+content="(UC[\w-]{22})"/) ||
      channelHtml.match(/"channelId"\s*:\s*"(UC[\w-]{22})"/);

    if (!idMatch) throw new Error("Could not identify the YouTube channel");
    const channelId = idMatch[1];

    const feedResponse = await fetch(
      "https://www.youtube.com/feeds/videos.xml?channel_id=" + encodeURIComponent(channelId),
      { headers: { "User-Agent": "Mozilla/5.0 (compatible; GeekBlazeWebsite/1.0)" } }
    );
    if (!feedResponse.ok) throw new Error("YouTube feed request failed");
    const xml = await feedResponse.text();

    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
    const videos = entries.slice(0, 12).map(entry => {
      const readTag = tag => {
        const match = entry.match(new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/" + tag + ">"));
        return match ? match[1].replace(/<!\[CDATA\[|\]\]>/g, "").trim() : "";
      };
      const videoId = readTag("yt:videoId");
      const title = readTag("title");
      const published = readTag("published");
      if (!videoId) return null;

      return {
        title: title || "GeekBlaze video",
        category: "YouTube",
        description: "Watch the latest upload from GeekBlaze.",
        image: "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg",
        url: "https://www.youtube.com/watch?v=" + videoId,
        date: published ? new Date(published).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Latest upload",
        button: "Watch video"
      };
    }).filter(Boolean);

    res.status(200).json({ channel: "GeekBlaze", videos });
  } catch (error) {
    res.status(502).json({ error: "Unable to load GeekBlaze videos right now." });
  }
};
