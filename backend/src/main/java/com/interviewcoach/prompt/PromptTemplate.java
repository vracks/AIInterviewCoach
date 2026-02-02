package com.interviewcoach.prompt;

import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
public class PromptTemplate {

    private final Map<String, String> cache = new ConcurrentHashMap<>();

    public String load(String promptFileName) {
        return cache.computeIfAbsent(promptFileName, this::readFromClasspath);
    }

    public String load(String promptFileName, Map<String, String> variables) {
        String template = load(promptFileName);
        String result = template;
        for (Map.Entry<String, String> entry : variables.entrySet()) {
            result = result.replace("{{" + entry.getKey() + "}}", entry.getValue());
        }
        return result;
    }

    private String readFromClasspath(String fileName) {
        try {
            ClassPathResource resource = new ClassPathResource("prompts/" + fileName);
            return resource.getContentAsString(StandardCharsets.UTF_8);
        } catch (IOException e) {
            log.error("Failed to load prompt file: {}", fileName, e);
            throw new RuntimeException("Could not load prompt: " + fileName, e);
        }
    }
}
