package com.interviewcoach.model;

public enum InterviewRole {
    JAVA_DEVELOPER("Java Developer", "java-developer"),
    BACKEND_ENGINEER("Backend Engineer", "backend-engineer"),
    ML_ENGINEER("ML Engineer", "ml-engineer");

    private final String displayName;
    private final String promptPrefix;

    InterviewRole(String displayName, String promptPrefix) {
        this.displayName = displayName;
        this.promptPrefix = promptPrefix;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getPromptPrefix() {
        return promptPrefix;
    }
}
