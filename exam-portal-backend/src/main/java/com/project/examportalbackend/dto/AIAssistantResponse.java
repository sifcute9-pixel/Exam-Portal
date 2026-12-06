package com.project.examportalbackend.dto;

public class AIAssistantResponse {

    private String reply;
    private String assistantName;

    public AIAssistantResponse() {
    }

    public AIAssistantResponse(String reply, String assistantName) {
        this.reply = reply;
        this.assistantName = assistantName;
    }

    public String getReply() {
        return reply;
    }

    public void setReply(String reply) {
        this.reply = reply;
    }

    public String getAssistantName() {
        return assistantName;
    }

    public void setAssistantName(String assistantName) {
        this.assistantName = assistantName;
    }
}
