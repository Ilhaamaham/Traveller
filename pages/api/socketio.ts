// pages/api/socketio.ts
import { NextApiRequest } from "next";
import { NextApiResponseServerIO } from "@/lib/Socket/socket";
import { initializeSocket } from "@/lib/Socket/socket";

export default function handler(
  req: NextApiRequest,
  res: NextApiResponseServerIO
) {
  if (!res.socket.server.io) {
    console.log("Setting up Socket.IO...");
    const io = initializeSocket(res.socket.server);
    res.socket.server.io = io;
  } else {
    console.log("Socket.IO already running");
  }
  res.end();
}

export const config = {
  api: {
    bodyParser: false,
  },
};
