
import axios from "axios";

const fetchQuizzes = async (token) => {
  try {
    const config = {
      headers: { Authorization: `Bearer ${token}` },
    };

    const { data } = await axios.get("/api/quiz/", config);
    console.log("quizzesServices:fetchQuizzes() Success: ", data);
    return data;
  } catch (error) {
    console.error(
      "quizzesServices:fetchQuizzes() Error: ",
      error.response?.statusText || error.message
    );
    return null;
  }
};

const addQuiz = async (quiz, token) => {
  try {
    const config = {
      headers: { Authorization: `Bearer ${token}` },
    };

    console.log("DỮ LIỆU QUIZ TRƯỚC KHI GỬI:", quiz);
    console.log("TRẠNG THÁI ACTIVE:", quiz.iActive);

    const { data } = await axios.post("/api/quiz/", quiz, config);

    console.log("quizzesServices:addQuiz() Success: ", data);

    return {
      data: data,
      isAdded: true,
      error: null,
    };
  } catch (error) {
    console.error(
      "quizzesServices:addQuiz() Error: ",
      error.response?.statusText || error.message
    );

    return {
      data: null,
      isAdded: false,
      error: error.response?.data || error.message,
    };
  }
};

const deleteQuiz = async (quizId, token) => {
  try {
    const config = {
      headers: { Authorization: `Bearer ${token}` },
    };

    const { data } = await axios.delete(`/api/quiz/${quizId}/`, config);

    console.log("quizzesServices:deleteQuiz() Success: ", data);

    return {
      isDeleted: true,
      error: null,
    };
  } catch (error) {
    console.error(
      "quizzesServices:deleteQuiz() Error: ",
      error.response?.statusText || error.message
    );

    return {
      isDeleted: false,
      error: error.response?.data || error.message,
    };
  }
};

const updateQuiz = async (quiz, token) => {
  console.log("DỮ LIỆU QUIZ CẬP NHẬT:", quiz);

  try {
    const config = {
      headers: { Authorization: `Bearer ${token}` },
    };

    const { data } = await axios.put(
      `/api/quiz/${quiz.quizId}/`,
      quiz,
      config
    );

    console.log("quizzesServices:updateQuiz() Success: ", data);

    return {
      data: data,
      isUpdated: true,
      error: null,
    };
  } catch (error) {
    console.error(
      "quizzesServices:updateQuiz() Error: ",
      error.response?.statusText || error.message
    );

    return {
      data: null,
      isUpdated: false,
      error: error.response?.data || error.message,
    };
  }
};

const quizzesService = {
  fetchQuizzes,
  addQuiz,
  deleteQuiz,
  updateQuiz,
};

export default quizzesService;
