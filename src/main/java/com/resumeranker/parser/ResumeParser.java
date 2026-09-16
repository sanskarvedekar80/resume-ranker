package com.resumeranker.parser;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
public class ResumeParser {
	
	private final ResumeTextPreprocessor preprocessor;

	public ResumeParser(ResumeTextPreprocessor preprocessor) {
	    this.preprocessor = preprocessor;
	}

	public ParsedResume parse(String text) {

	    text = preprocessor.preprocess(text);

	    ParsedResume result = new ParsedResume();

	    result.setName(extractName(text));
	    result.setEmail(extractEmail(text));
	    result.setPhone(extractPhone(text));
	    result.setSkills(extractSkills(text));
	    result.setEducation(extractSection(text, "Education"));
	    result.setExperience(extractSection(text, "Experience"));
	    result.setCertifications(
	            extractListSection(text, "Certifications")
	    );
	    result.setKeywords(extractKeywords(text));

	    return result;
	}
	
	private List<String> extractListSection(
	        String text,
	        String sectionName) {

	    String section = extractSection(text, sectionName);

	    if (section == null || section.isBlank()) {
	        return new ArrayList<>();
	    }

	    return Arrays.stream(section.split(","))
	            .map(String::trim)
	            .filter(value -> !value.isEmpty())
	            .toList();
	}
	
	private List<String> extractKeywords(String text) {

	    List<String> knownKeywords = Arrays.asList(
	            "Java",
	            "Python",
	            "C++",
	            "C",
	            "Spring",
	            "Spring Boot",
	            "React",
	            "Angular",
	            "JavaScript",
	            "TypeScript",
	            "MySQL",
	            "PostgreSQL",
	            "MongoDB",
	            "AWS",
	            "Azure",
	            "Docker",
	            "Kubernetes",
	            "Git",
	            "REST API",
	            "Microservices",
	            "HTML",
	            "CSS"
	    );

	    List<String> foundKeywords = new ArrayList<>();

	    for (String keyword : knownKeywords) {

	        Pattern pattern = Pattern.compile(
	                "\\b" + Pattern.quote(keyword) + "\\b",
	                Pattern.CASE_INSENSITIVE
	        );

	        Matcher matcher = pattern.matcher(text);

	        if (matcher.find()) {
	            foundKeywords.add(keyword);
	        }
	    }

	    return foundKeywords;
	}
    

    private String extractName(String text) {

        String[] lines = text.split("\\r?\\n");

        for (String line : lines) {

            line = line.trim();

            if (!line.isEmpty()) {
                return line;
            }
        }

        return null;
    }

    private String extractEmail(String text) {

        Pattern pattern = Pattern.compile(
                "[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+"
        );

        Matcher matcher = pattern.matcher(text);

        if (matcher.find()) {
            return matcher.group();
        }

        return null;
    }

    private String extractPhone(String text) {

        Pattern pattern = Pattern.compile(
                "\\b[6-9]\\d{9}\\b"
        );

        Matcher matcher = pattern.matcher(text);

        if (matcher.find()) {
            return matcher.group();
        }

        return null;
    }

    private List<String> extractSkills(String text) {

        String section = extractSection(text, "Skills");

        if (section == null || section.isBlank()) {
            return new ArrayList<>();
        }

        return Arrays.stream(section.split(","))
                .map(String::trim)
                .filter(skill -> !skill.isEmpty())
                .toList();
    }

    private String extractSection(String text, String sectionName) {

        String[] lines = text.split("\\r?\\n");

        StringBuilder sectionContent = new StringBuilder();

        boolean insideSection = false;

        for (String line : lines) {

            line = line.trim();

            if (line.equalsIgnoreCase(sectionName + ":")) {
                insideSection = true;
                continue;
            }

            if (insideSection) {

                if (line.endsWith(":")
                        && !line.equalsIgnoreCase(sectionName + ":")) {
                    break;
                }

                if (!line.isEmpty()) {
                    sectionContent.append(line).append(" ");
                }
            }
        }

        String result = sectionContent.toString().trim();

        return result.isEmpty() ? null : result;
    }
}
