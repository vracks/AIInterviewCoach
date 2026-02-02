package com.interviewcoach.model;

public enum DifficultyLevel {
    EASY("Easy", "easy"),
    MEDIUM("Medium", "medium"),
    HARD("Hard", "hard");

    private final String displayName;
    private final String promptSuffix;

    DifficultyLevel(String displayName, String promptSuffix) {
        this.displayName = displayName;
        this.promptSuffix = promptSuffix;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getPromptSuffix() {
        return promptSuffix;
    }
}
