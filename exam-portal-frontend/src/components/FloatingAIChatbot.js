
import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import {
  FaArrowUp,
  FaComments,
  FaRobot,
  FaTimes,
  FaUser,
  FaRedoAlt,
} from "react-icons/fa";

import aiAssistantServices from "../services/aiAssistantServices";
import "./FloatingAIChatbot.css";

const starterPrompts = [
  "Phân tích kết quả học tập của tôi.",
  "Tôi nên ôn tập gì dựa trên những câu đã làm sai?",
  "Hướng dẫn tôi sử dụng chức năng bài kiểm tra trên Exam Portal.",
];

const welcomeMessage = {
  role: "assistant",
  content:
    "Xin chào! Mình là Exam Portal AI Assistant. Mình có thể hỗ trợ bạn sử dụng hệ thống và phân tích dữ liệu học tập của chính tài khoản. Bạn muốn bắt đầu với việc gì?",
};

const FloatingAIChatbot = () => {
  const loginReducer = useSelector((state) => state.loginReducer);
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([welcomeMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const endRef = useRef(null);

  let storedUser = null;

  try {
    storedUser = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    storedUser = null;
  }

  const currentUser = loginReducer?.user?.username
    ? loginReducer.user
    : storedUser;

  const roles = currentUser?.roles || [];

  const isUserRole = roles.some((role) => {
    const roleName = typeof role === "string" ? role : role?.roleName;
    return roleName === "USER";
  });

  const isLoggedIn = Boolean(localStorage.getItem("jwtToken"));

  const hiddenPaths = ["/", "/login", "/register"];
  const isHiddenPage = hiddenPaths.includes(location.pathname);

  useEffect(() => {
    if (!isUserRole || !isLoggedIn || isHiddenPage) {
      setIsOpen(false);
    }
  }, [isUserRole, isLoggedIn, isHiddenPage]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, isOpen]);

  if (!isLoggedIn || !isUserRole || isHiddenPage) {
    return null;
  }

  const sendMessage = async (value) => {
    const message = (value || input).trim();

    if (!message || loading) {
      return;
    }

    const token = localStorage.getItem("jwtToken");

    if (!token) {
      setError("Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.");
      return;
    }

    setInput("");
    setError("");
    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);
    setLoading(true);

    try {
      const response = await aiAssistantServices.sendMessage(message, token);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: response.reply || "AI chưa tạo được câu trả lời.",
        },
      ]);
    } catch (requestError) {
      const messageFromServer = requestError.response?.data;

      const readableError =
        typeof messageFromServer === "string"
          ? messageFromServer
          : "Không thể kết nối AI Assistant. Hãy kiểm tra Backend và Ollama.";

      setError(readableError);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  const resetConversation = () => {
    if (loading) {
      return;
    }

    setMessages([
      {
        role: "assistant",
        content:
          "Cuộc trò chuyện đã được làm mới. Bạn cần mình hỗ trợ điều gì trên Exam Portal?",
      },
    ]);
    setError("");
  };

  return (
    <div className="floatingAI">
      {isOpen && (
        <section className="floatingAI__panel" aria-label="Exam Portal AI Assistant">
          <header className="floatingAI__header">
            <div className="floatingAI__headerInfo">
              <div className="floatingAI__headerIcon">
                <FaRobot />
              </div>

              <div>
                <h2>Exam Portal AI</h2>
                <span>
                  <i className="floatingAI__statusDot" />
                  Trợ lý học tập
                </span>
              </div>
            </div>

            <div className="floatingAI__headerActions">
              <button
                type="button"
                onClick={resetConversation}
                disabled={loading}
                title="Cuộc trò chuyện mới"
                aria-label="Cuộc trò chuyện mới"
              >
                <FaRedoAlt />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Thu nhỏ"
                aria-label="Thu nhỏ chatbot"
              >
                <FaTimes />
              </button>
            </div>
          </header>

          <div className="floatingAI__messages">
            {messages.map((message, index) => (
              <div
                className={`floatingAI__message ${message.role}`}
                key={`${message.role}-${index}`}
              >
                <div className="floatingAI__messageAvatar">
                  {message.role === "assistant" ? <FaRobot /> : <FaUser />}
                </div>

                <div className="floatingAI__messageContent">
                  <span>
                    {message.role === "assistant" ? "Exam Portal AI" : "Bạn"}
                  </span>
                  <p>{message.content}</p>
                </div>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="floatingAI__starters">
                <span>Gợi ý câu hỏi</span>

                {starterPrompts.map((prompt) => (
                  <button
                    type="button"
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    disabled={loading}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="floatingAI__typing">
                <span />
                <span />
                <span />
                Đang phân tích yêu cầu...
              </div>
            )}

            <div ref={endRef} />
          </div>

          {error && <div className="floatingAI__error">{error}</div>}

          <form className="floatingAI__composer" onSubmit={handleSubmit}>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSubmit(event);
                }
              }}
              placeholder="Nhập câu hỏi của bạn..."
              rows={2}
              maxLength={3000}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Gửi tin nhắn"
            >
              <FaArrowUp />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`floatingAI__bubble ${isOpen ? "is-open" : ""}`}
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={isOpen ? "Đóng Exam Portal AI" : "Mở Exam Portal AI"}
        aria-expanded={isOpen}
        title="Exam Portal AI Assistant"
      >
        {isOpen ? <FaTimes /> : <FaComments />}
      </button>
    </div>
  );
};

export default FloatingAIChatbot;
