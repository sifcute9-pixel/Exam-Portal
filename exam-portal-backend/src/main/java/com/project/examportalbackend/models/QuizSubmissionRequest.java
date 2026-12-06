
package com.project.examportalbackend.models;

import lombok.Getter;
import lombok.Setter;

import java.util.List;
import java.util.Map;

@Getter
@Setter
public class QuizSubmissionRequest {

    private List<Long> questionIds;

    private Map<String, String> answers;

    // Thời gian còn lại khi nộp bài (giây)
    private Integer remainingTimeSeconds;

    // Tổng thời gian ban đầu (giây)
    private Integer totalTimeSeconds;
}
