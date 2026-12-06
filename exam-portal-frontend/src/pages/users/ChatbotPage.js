import React, { useRef, useState } from "react";
import { FaArrowUp, FaRobot, FaUser, FaRegLightbulb } from "react-icons/fa";
import aiAssistantServices from "../../services/aiAssistantServices";
import "./ChatbotPage.css";

const starterPrompts = [
  "Phân tích kết quả học tập của tôi.",
  "Tôi nên ôn tập gì dựa trên những câu đã làm sai?",
  "Hướng dẫn tôi sử dụng chức năng bài kiểm tra trên Exam Portal.",
];

const ChatbotPage = () => {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Xin chào! Mình là Exam Portal AI Assistant. Mình có thể hỗ trợ bạn sử dụng hệ thống và phân tích dữ liệu học tập được phép truy cập. Bạn muốn bắt đầu với việc gì?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  const sendMessage = async (value) => {
    const message = (value || input).trim();
    if (!message || loading) return;

    const token = localStorage.getItem("jwtToken");
    if (!token) {
      setError("Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.");
      return;
    }

    setInput("");
    setError("");
    setMessages((previous) => [...previous, { role: "user", content: message }]);
    setLoading(true);

    try {
      const response = await aiAssistantServices.sendMessage(message, token);
      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: response.reply || "AI chưa tạo được câu trả lời." },
      ]);
    } catch (requestError) {
      const messageFromServer = requestError.response?.data;
      const readableError = typeof messageFromServer === "string"
        ? messageFromServer
        : "Không thể kết nối AI Assistant. Hãy kiểm tra Backend và Ollama.";
      setError(readableError);
    } finally {
      setLoading(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <main className="aiAssistantPage">
      <section className="aiAssistantShell">
        <aside className="aiAssistantIntro">
          <div className="aiAssistantBrandIcon"><FaRobot /></div>
          <p className="aiAssistantEyebrow">EXAM PORTAL</p>
          <h1>AI Assistant</h1>
          <p className="aiAssistantDescription">
            Trợ lý thông minh hỗ trợ bạn sử dụng Exam Portal và khai thác dữ liệu học tập của chính tài khoản.
          </p>
          <div className="aiAssistantCapability">
            <FaRegLightbulb />
            <span>Phân tích kết quả thi và gợi ý nội dung cần ôn tập.</span>
          </div>
          <div className="aiAssistantNotice">
            AI đang trong giai đoạn phát triển. Các dữ liệu cá nhân chỉ được truy xuất thông qua tài khoản đã đăng nhập.
          </div>
        </aside>

        <section className="aiAssistantChat" aria-label="Cuộc trò chuyện với AI Assistant">
          <header className="aiAssistantChatHeader">
            <div>
              <h2>Trợ lý Exam Portal</h2>
              <span><i className="aiAssistantStatusDot" /> Sẵn sàng hỗ trợ</span>
            </div>
            <button
              type="button"
              className="aiAssistantClearButton"
              onClick={() => {
                setMessages([{ role: "assistant", content: "Cuộc trò chuyện đã được làm mới. Bạn cần mình hỗ trợ điều gì trên Exam Portal?" }]);
                setError("");
              }}
              disabled={loading}
            >
              Cuộc trò chuyện mới
            </button>
          </header>

          <div className="aiAssistantMessages">
            {messages.map((message, index) => (
              <div className={`aiAssistantMessage ${message.role}`} key={`${message.role}-${index}`}>
                <div className="aiAssistantMessageAvatar">
                  {message.role === "assistant" ? <FaRobot /> : <FaUser />}
                </div>
                <div className="aiAssistantMessageBody">
                  <span className="aiAssistantMessageName">{message.role === "assistant" ? "Exam Portal AI" : "Bạn"}</span>
                  <p>{message.content}</p>
                </div>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="aiAssistantStarters">
                <span>Gợi ý câu hỏi</span>
                {starterPrompts.map((prompt) => (
                  <button type="button" key={prompt} onClick={() => sendMessage(prompt)} disabled={loading}>
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="aiAssistantTyping">
                <span /> <span /> <span /> Đang phân tích yêu cầu...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {error && <div className="aiAssistantError">{error}</div>}

          <form className="aiAssistantComposer" onSubmit={handleSubmit}>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSubmit(event);
                }
              }}
              placeholder="Hỏi về kết quả thi hoặc cách sử dụng Exam Portal..."
              rows={2}
              maxLength={3000}
              disabled={loading}
            />
            <button type="submit" disabled={!input.trim() || loading} aria-label="Gửi tin nhắn">
              <FaArrowUp />
            </button>
            <small>Enter để gửi · Shift + Enter để xuống dòng</small>
          </form>
        </section>
      </section>
    </main>
  );
};

export default ChatbotPage;
