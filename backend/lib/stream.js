import { StreamChat } from "stream-chat";

import "dotenv/config";

const apiKey = process.env.STREAM_API_KEY;
const secretKey = process.env.STREAM_SECRET_KEY;

if (!apiKey || !secretKey) {
  console.log("Stream Api Key or Secret key missing");
}

const streamCLient = StreamChat.getInstance(apiKey, secretKey);

export const upsertStreamUser = async (userData) => {
  try {
    await streamCLient.upsertUser([userData]); //create or update
    return userData;
  } catch (error) {
    console.log("Error in upsert Stream user :", error);
  }
};

export const generateStreamToken = (userId) => {};
