import { AccessToken, VideoGrant } from "livekit-server-sdk";

export interface LiveKitTokenOptions {
  identity: string;
  roomName: string;
  canPublish?: boolean;
  canSubscribe?: boolean;
  canPublishData?: boolean;
  isAdmin?: boolean;
}

export async function generateLiveKitToken(options: LiveKitTokenOptions): Promise<{ token: string; url: string }> {
  const LIVEKIT_URL = process.env.LIVEKIT_URL ?? "http://localhost:7880";
  const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY ?? "";
  const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET ?? "";

  if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    throw new Error("LiveKit API key and secret are not configured");
  }

  const { identity, roomName, canPublish = true, canSubscribe = true, canPublishData = true, isAdmin = false } = options;

  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity,
    ttl: "6h",
  });

  const grant: VideoGrant = {
    room: roomName,
    roomJoin: true,
    canPublish,
    canSubscribe,
    canPublishData,
  };

  if (isAdmin) {
    grant.roomAdmin = true;
    grant.canUpdateOwnMetadata = true;
  }

  at.addGrant(grant);
  const token = await at.toJwt();

  return { token, url: LIVEKIT_URL };
}

export async function generateEgressToken(roomName: string): Promise<string> {
  const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY ?? "";
  const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET ?? "";

  if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    throw new Error("LiveKit API key and secret are not configured");
  }

  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity: "egress-bot",
  });

  at.addGrant({ roomAdmin: true, room: roomName });
  return await at.toJwt();
}
