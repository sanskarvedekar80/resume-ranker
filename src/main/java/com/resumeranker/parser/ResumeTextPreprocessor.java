package com.resumeranker.parser;

import org.springframework.stereotype.Component;

@Component
public class ResumeTextPreprocessor {

    public String preprocess(String text) {

        if (text == null) {
            return "";
        }

        // Normalize line endings
        text = text.replace("\r\n", "\n");
        text = text.replace("\r", "\n");

        // Remove excessive spaces
        text = text.replaceAll("[ \t]+", " ");

        // Remove excessive blank lines
        text = text.replaceAll("\n{3,}", "\n\n");

        return text.trim();
    }
}