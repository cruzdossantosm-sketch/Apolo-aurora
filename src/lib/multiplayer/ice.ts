/** ICE servers for WebRTC: public STUN + optional TURN from env. */

export function defaultIceServers(): RTCIceServer[] {
  const stunUrls = (import.meta.env.VITE_STUN_URLS as string | undefined)
    ?.split(",")
    .map((u) => u.trim())
    .filter(Boolean);
  const servers: RTCIceServer[] = [
    {
      urls: stunUrls?.length
        ? stunUrls
        : ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"],
    },
  ];

  const turnUrl = (import.meta.env.VITE_TURN_URL as string | undefined)?.trim();
  const turnUser = (import.meta.env.VITE_TURN_USERNAME as string | undefined)?.trim();
  const turnPass = (import.meta.env.VITE_TURN_CREDENTIAL as string | undefined)?.trim();
  if (turnUrl && turnUser && turnPass) {
    const urls = turnUrl
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean);
    if (urls.length) {
      servers.push({ urls, username: turnUser, credential: turnPass });
    }
  }

  return servers;
}
