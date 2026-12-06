
import * as quizResultConstants from "../constants/quizResultConstants";
import quizResultServices from "../services/quizResultServices";

export const submitQuiz = async (
  dispatch,
  userId,
  quizId,
  submission,
  token
) => {
  dispatch({
    type: quizResultConstants.ADD_QUIZ_RESULT_REQUEST,
  });

  const {
    data,
    isAdded,
    error,
  } = await quizResultServices.submitQuiz(
    userId,
    quizId,
    submission,
    token
  );

  if (isAdded) {
    return dispatch({
      type: quizResultConstants.ADD_QUIZ_RESULT_SUCCESS,
      payload: data,
    });
  }

  return dispatch({
    type: quizResultConstants.ADD_QUIZ_RESULT_FAILURE,
    payload: error,
  });
};

export const fetchQuizResult = async (
  dispatch,
  userId,
  token
) => {
  dispatch({
    type: quizResultConstants.FETCH_QUIZ_RESULT_REQUEST,
  });

  const data = await quizResultServices.fetchQuizResult(
    userId,
    token
  );

  if (data) {
    return dispatch({
      type: quizResultConstants.FETCH_QUIZ_RESULT_SUCCESS,
      payload: data,
    });
  }

  return dispatch({
    type: quizResultConstants.FETCH_QUIZ_RESULT_FAILURE,
    payload: "Không thể tải kết quả thi.",
  });
};
