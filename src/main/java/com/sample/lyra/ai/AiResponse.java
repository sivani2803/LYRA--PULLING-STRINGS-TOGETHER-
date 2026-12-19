
package com.sample.lyra.ai;

public class AiResponse {

    private String role;
    private String reply;

    public AiResponse() {
    }

    public AiResponse(String role, String reply) {
        this.role = role;
        this.reply = reply;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getReply() {
        return reply;
    }

    public void setReply(String reply) {
        this.reply = reply;
    }
}
