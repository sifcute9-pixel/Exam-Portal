
import React from "react";
import { InputGroup } from "react-bootstrap";
import "./Question.css";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { deleteQuestion } from "../actions/questionsActions";
import swal from "sweetalert";
import * as questionsConstants from "../constants/questionsConstants";

const Question = ({
  number,
  answers,
  question,
  isAdmin = false,
  shuffleOptions = false,
  selectedAnswer = "",
  onAnswerChange,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const answer = question.answer;
  const token = JSON.parse(localStorage.getItem("jwtToken"));

  const optionKeys = question.shuffledOptionKeys || [
    "option1",
    "option2",
    "option3",
    "option4",
  ];

  const saveAnswer = (quesId, ans) => {
    const newAns = {
      [quesId]: ans,
    };

    let savedAnswers = {};

    try {
      savedAnswers = JSON.parse(
        localStorage.getItem("answers") || "{}"
      );
    } catch {
      savedAnswers = {};
    }

    savedAnswers[quesId] = ans;

    localStorage.setItem(
      "answers",
      JSON.stringify(savedAnswers)
    );

    if (onAnswerChange) {
      onAnswerChange(quesId, ans);
    }
  };

  const updateQuestionHandler = (ques) => {
    navigate(
      `/adminUpdateQuestion/${ques.quesId}/?quizId=${ques.quiz.quizId}`
    );
  };

  const deleteQuestionHandler = (ques) => {
    swal({
      title: "Are you sure?",
      text: "Once deleted, you will not be able to recover this question!",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    }).then((willDelete) => {
      if (willDelete) {
        deleteQuestion(dispatch, ques.quesId, token).then((data) => {
          if (
            data.type === questionsConstants.DELETE_QUESTION_SUCCESS
          ) {
            swal(
              "Question Deleted!",
              `Question with id ${ques.quesId}, succesfully deleted`,
              "success"
            );
          } else {
            swal(
              "Question Not Deleted!",
              `Question with id ${ques.quesId} not deleted`,
              "error"
            );
          }
        });
      } else {
        swal(`Question with id ${ques.quesId} is safe`);
      }
    });
  };

  const renderOption = (optionKey, index) => (
    <div
      className="question__options--optionDiv"
      key={optionKey}
    >
      <InputGroup.Radio
        value={optionKey}
        name={`question-${question.quesId}`}
        aria-label={`option ${index + 1}`}
        checked={selectedAnswer === optionKey}
        onChange={() => {
          saveAnswer(question.quesId, optionKey);
        }}
      />

      <span className="question__options--optionText">
        {question[optionKey]}
      </span>
    </div>
  );

  return (
    <div className="question__container">
      <div className="question__content">
        {"Câu " + number + ". " + question.content}
      </div>

      <div className="question__options">
        <InputGroup>
          <div className="question__options--2">
            {optionKeys.slice(0, 2).map((optionKey, index) =>
              renderOption(optionKey, index)
            )}
          </div>

          <div className="question__options--2">
            {optionKeys.slice(2, 4).map((optionKey, index) =>
              renderOption(optionKey, index + 2)
            )}
          </div>
        </InputGroup>
      </div>

      {isAdmin && (
        <div>
          <p style={{ margin: "5px" }}>
            {`Correct Answer: ${question[answer]}`}
          </p>

          <hr />

          <div className="question__content--editButtons">
            <div
              onClick={() => updateQuestionHandler(question)}
              style={{
                margin: "2px 8px",
                textAlign: "center",
                color: "rgb(68 177 49)",
                fontWeight: "500",
                cursor: "pointer",
              }}
            >
              Update
            </div>

            <div
              onClick={() => deleteQuestionHandler(question)}
              style={{
                margin: "2px 8px",
                textAlign: "center",
                color: "red",
                fontWeight: "500",
                cursor: "pointer",
              }}
            >
              Delete
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Question;
