package com.project.examportalbackend.services.implementation;

import com.project.examportalbackend.models.QuizResult;
import com.project.examportalbackend.models.QuizResultDetail;
import com.project.examportalbackend.models.User;
import com.project.examportalbackend.services.AIAssistantService;
import com.project.examportalbackend.services.QuizResultService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AIAssistantServiceImpl implements AIAssistantService {

    @Autowired
    private RestTemplate ollamaRestTemplate;

    @Autowired
    private QuizResultService quizResultService;

    @Value("${ai.ollama.url:http://localhost:11434}")
    private String ollamaUrl;

    @Value("${ai.ollama.model:qwen2.5:1.5b}")
    private String model;

    @Override
    public String ask(String message, User currentUser) {
        if (currentUser == null) {
            throw new IllegalArgumentException("Không xác định được tài khoản đăng nhập.");
        }

        String context = buildPortalContext(message, currentUser);
        String prompt = buildPrompt(message, currentUser, context);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", model);
        body.put("prompt", prompt);
        body.put("stream", false);

        Map<String, Object> options = new LinkedHashMap<>();
        options.put("temperature", 0.3);
        options.put("num_ctx", 4096);
        body.put("options", options);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = ollamaRestTemplate.postForObject(
                    ollamaUrl + "/api/generate",
                    new HttpEntity<>(body, headers),
                    Map.class
            );

            if (response == null || response.get("response") == null) {
                throw new IllegalStateException("Ollama không trả về nội dung phản hồi.");
            }

            return String.valueOf(response.get("response")).trim();
        } catch (RestClientException ex) {
            throw new IllegalStateException(
                    "Không kết nối được Ollama. Hãy kiểm tra Ollama đang chạy và model "
                            + model + " đã được tải bằng lệnh ollama pull.", ex
            );
        }
    }

    private String buildPortalContext(String message, User user) {
        if (!isStudent(user) || !isResultQuestion(message)) {
            return "Chưa truy xuất dữ liệu cá nhân cho yêu cầu này. "
                    + "Không được tự suy đoán điểm số, lượt thi, đề thi hoặc dữ liệu riêng của người dùng.";
        }

        List<QuizResult> results = quizResultService.getQuizResultsByUser(user.getUserId());
        if (results == null || results.isEmpty()) {
            return "Dữ liệu Exam Portal: tài khoản này hiện chưa có kết quả thi được lưu.";
        }

        List<QuizResult> latestResults = results.stream()
                .sorted(Comparator.comparing(
                        QuizResult::getQuizResId,
                        Comparator.nullsLast(Comparator.reverseOrder())
                ))
                .limit(5)
                .collect(Collectors.toList());

        StringBuilder context = new StringBuilder();
        context.append("DỮ LIỆU KẾT QUẢ THI LẤY TỪ EXAM PORTAL (tối đa 5 lượt gần nhất):\n");

        for (QuizResult result : latestResults) {
            context.append("\n- Lượt thi ID: ").append(result.getQuizResId());
            context.append("; Đề: ");
            context.append(result.getQuiz() != null ? result.getQuiz().getTitle() : "Không rõ");
            context.append("; Điểm: ").append(result.getTotalObtainedMarks()).append("/10");
            context.append("; Thời điểm: ")
                    .append(result.getAttemptDatetime() != null ? result.getAttemptDatetime() : "Không có dữ liệu");

            List<QuizResultDetail> details = quizResultService.getQuizResultDetails(result.getQuizResId());
            if (details != null && !details.isEmpty()) {
                long wrongCount = details.stream().filter(d -> Boolean.FALSE.equals(d.getCorrect())).count();
                context.append("; Số câu sai: ").append(wrongCount).append("/").append(details.size());

                List<QuizResultDetail> wrongDetails = details.stream()
                        .filter(d -> Boolean.FALSE.equals(d.getCorrect()))
                        .limit(2)
                        .collect(Collectors.toList());

                for (QuizResultDetail detail : wrongDetails) {
                    context.append("\n  + Câu sai: ").append(safe(detail.getQuestionContent(), 350));
                    context.append("; Đáp án đã chọn: ").append(safe(detail.getSelectedAnswerText(), 180));
                    context.append("; Đáp án đúng: ").append(safe(detail.getCorrectAnswerText(), 180));
                    context.append("; Giải thích đã lưu: ").append(safe(detail.getExplanation(), 450));
                }
            }
        }

        return context.toString();
    }

    private String buildPrompt(String message, User user, String context) {
        String role = user.getAuthorities().stream()
                .map(a -> a.getAuthority())
                .collect(Collectors.joining(", "));
        String displayName = ((user.getFirstName() == null ? "" : user.getFirstName() + " ")
                + (user.getLastName() == null ? "" : user.getLastName())).trim();
        if (displayName.isEmpty()) {
            displayName = user.getUsername();
        }

        return "Bạn là Exam Portal AI Assistant, trợ lý tích hợp bên trong hệ thống thi trực tuyến Exam Portal.\n"
                + "Bạn không phải chatbot kiến thức chung. Ưu tiên hỗ trợ người dùng sử dụng Exam Portal, học tập và hiểu dữ liệu hệ thống.\n"
                + "Ngôn ngữ trả lời: tiếng Việt, rõ ràng, ngắn gọn, thân thiện.\n"
                + "Không được bịa dữ liệu. Chỉ được khẳng định thông tin cá nhân nếu có trong phần dữ liệu hệ thống bên dưới.\n"
                + "Nếu dữ liệu không có hoặc chức năng chưa được kết nối, hãy nói rõ giới hạn đó; không tự tạo điểm, tên đề hoặc lượt thi.\n"
                + "Không yêu cầu người dùng cung cấp mật khẩu, JWT hoặc API key. Không tiết lộ dữ liệu của người khác.\n\n"
                + "THÔNG TIN PHI NHẠY CẢM CỦA PHIÊN ĐĂNG NHẬP:\n"
                + "Tên hiển thị: " + displayName + "\nVai trò: " + role + "\n\n"
                + "DỮ LIỆU ĐƯỢC PHÉP DÙNG:\n" + context + "\n\n"
                + "CÂU HỎI NGƯỜI DÙNG:\n" + message + "\n\n"
                + "Hãy trả lời đúng trọng tâm. Nếu có số liệu, hãy nêu rõ đó là dữ liệu được truy xuất từ Exam Portal.";
    }

    private boolean isStudent(User user) {
        return user.getAuthorities().stream().anyMatch(a -> "USER".equals(a.getAuthority()));
    }

    private boolean isResultQuestion(String message) {
        String value = message.toLowerCase(Locale.ROOT);
        String[] keywords = {
                "điểm", "kết quả", "lịch sử thi", "lượt thi", "bài thi của tôi",
                "phân tích", "câu sai", "trả lời sai", "ôn tập", "học tập", "thi tháng"
        };
        for (String keyword : keywords) {
            if (value.contains(keyword)) {
                return true;
            }
        }
        return false;
    }

    private String safe(String value, int maxLength) {
        if (value == null || value.trim().isEmpty()) {
            return "Không có dữ liệu";
        }
        String cleaned = value.replaceAll("[\\r\\n]+", " ").trim();
        if (cleaned.length() > maxLength) {
            return cleaned.substring(0, maxLength) + "...";
        }
        return cleaned;
    }
}
