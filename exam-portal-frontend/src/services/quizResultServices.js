
import axios from "axios";

const submitQuiz = async (
  userId,
  quizId,
  submission,
  token
) => {
  try {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    };

    const response = await axios.post(
      `/api/quizResult/submit?userId=${userId}&quizId=${quizId}`,
      submission,
      config
    );

    return {
      data: response.data,
      isAdded: true,
      error: null,
    };

  } catch (error) {
    console.error(
      "submitQuiz error:",
      error.response?.data || error.message
    );

    return {
      data: null,
      isAdded: false,
      error:
        error.response?.data ||
        error.message ||
        "Không thể nộp bài.",
    };
  }
};

// Kiểm tra số lượt thi còn lại
const checkAttempts = async (
  userId,
  quizId,
  token
) => {
  try {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    const response = await axios.get(
      `/api/quizResult/attempts?userId=${userId}&quizId=${quizId}`,
      config
    );

    return {
      data: response.data,
      error: null,
    };

  } catch (error) {
    console.error(
      "checkAttempts error:",
      error.response?.data || error.message
    );

    return {
      data: null,
      error:
        error.response?.data ||
        error.message ||
        "Không thể kiểm tra số lượt thi.",
    };
  }
};

const fetchQuizResult = async (userId, token) => {
  try {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    let response;

    if (userId) {
      response = await axios.get(
        `/api/quizResult/?userId=${userId}`,
        config
      );
    } else {
      response = await axios.get(
        "/api/quizResult/all",
        config
      );
    }

    return response.data;

  } catch (error) {
    console.error(
      "fetchQuizResult error:",
      error.response?.data || error.message
    );

    return null;
  }
};

const quizResultServices = {
  submitQuiz,
  checkAttempts,
  fetchQuizResult,
};

export default quizResultServices;
