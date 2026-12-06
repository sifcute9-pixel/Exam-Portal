
import axios from "axios";

const sendMessage = async (message, token) => {
  let normalizedToken = token;

  try {
    normalizedToken = JSON.parse(token);
  } catch (error) {
    normalizedToken = token;
  }

  const config = {
    headers: {
      Authorization: `Bearer ${normalizedToken}`,
      "Content-Type": "application/json",
    },
  };

  const { data } = await axios.post(
    "/api/ai-assistant/chat",
    { message },
    config
  );

  return data;
};

const aiAssistantServices = { sendMessage };

export default aiAssistantServices;
