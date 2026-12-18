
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
        result.setTools(extractTools(text));

        result.setEducation(extractSection(text, "Education"));
        result.setExperience(extractSection(text, "Experience"));

        result.setCertifications(
                extractListSection(text, "Certifications")
        );

        return result;
    }

    // Extract certifications
    private List<String> extractListSection(
            String text,
            String sectionName
    ) {

        String section = extractSection(text, sectionName);

        if (section == null || section.isBlank()) {
            return new ArrayList<>();
        }

        return Arrays.stream(section.split(","))
                .map(String::trim)
                .filter(value -> !value.isEmpty())
                .distinct()
                .toList();
    }


 // Extract tools and platforms
 private List<String> extractTools(String text) {

     List<String> knownTools = Arrays.asList(
             "Git",
             "GitHub",
             "GitLab",
             "Docker",
             "Kubernetes",
             "Postman",
             "Jenkins",
             "Maven",
             "Gradle",
             "IntelliJ IDEA",
             "Eclipse",
             "Visual Studio Code",
             "VS Code",
             "MySQL",
             "PostgreSQL",
             "MongoDB",
             "Oracle",
             "AWS",
             "Microsoft Azure",
             "Azure",
             "Google Cloud",
             "GCP",
             "Linux",
             "Jira",
             "Figma"
     );

     List<String> foundTools = new ArrayList<>();

     for (String tool : knownTools) {

         Pattern pattern = Pattern.compile(
                 "(?<![a-zA-Z0-9])"
                         + Pattern.quote(tool)
                         + "(?![a-zA-Z0-9])",
                 Pattern.CASE_INSENSITIVE
         );

         Matcher matcher = pattern.matcher(text);

         if (matcher.find() && !containsIgnoreCase(foundTools, tool)) {
             foundTools.add(tool);
         }
     }

     return foundTools;
 }


    // Prevent duplicate tools
    private boolean containsIgnoreCase(
            List<String> values,
            String search
    ) {

        for (String value : values) {
            if (value.equalsIgnoreCase(search)) {
                return true;
            }
        }

        return false;
    }

    // Extract first non-empty line as name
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

    // Extract email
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

    // Extract Indian mobile number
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


 // Extract technical skills from the Technical Skills or Skills section
    private List<String> extractSkills(String text) {

        String section = extractSection(text, "TECHNICAL SKILLS");

        if (section == null || section.isBlank()) {
            section = extractSection(text, "Skills");
        }

   
        if (section == null || section.isBlank()) {
            return new ArrayList<>();
        }

        List<String> excludedTools = Arrays.asList(
                "Git", "GitHub", "GitLab",
                "Docker", "Kubernetes",
                "Postman", "Jenkins",
                "Maven", "Gradle",
                "IntelliJ IDEA", "Eclipse",
                "Visual Studio Code", "VS Code",
                "MySQL", "PostgreSQL", "MongoDB",
                "Oracle", "AWS", "Microsoft Azure",
                "Azure", "Google Cloud", "GCP",
                "Linux", "Jira", "Figma"
        );

        List<String> skills = Arrays.stream(section.split("[,\\n\\r]+"))
                .map(String::trim)
                .filter(skill -> !skill.isEmpty())
                .filter(skill -> !containsIgnoreCase(excludedTools, skill))
                .distinct()
                .toList();

        return skills;
    }


 // Extract a named resume section
 private String extractSection(String text, String sectionName) {

     String[] lines = text.split("\\r?\\n");

     StringBuilder sectionContent = new StringBuilder();

     boolean insideSection = false;

     for (String line : lines) {

         line = line.trim();

         if (line.isEmpty()) {
             continue;
         }

         String normalizedLine = line
                 .replaceAll(":$", "")
                 .trim();

         // Recognize the requested section heading
         if (normalizedLine.equalsIgnoreCase(sectionName)) {
             insideSection = true;
             continue;
         }

         // Recognize PROFESSIONAL EXPERIENCE as Experience
         if (sectionName.equalsIgnoreCase("Experience")
                 && normalizedLine.equalsIgnoreCase("PROFESSIONAL EXPERIENCE")) {
             insideSection = true;
             continue;
         }

         if (insideSection) {

             // Stop only at known resume section headings
             if (isSectionHeading(normalizedLine)) {
                 break;
             }

             sectionContent.append(line).append("\n");
         }
     }

     String result = sectionContent.toString().trim();

     return result.isEmpty() ? null : result;
 }

 // Identify actual resume section headings
 private boolean isSectionHeading(String heading) {

     List<String> headings = Arrays.asList(
             "PROFESSIONAL SUMMARY",
             "SUMMARY",
             "CAREER OBJECTIVE",
             "OBJECTIVE",
             "PROFESSIONAL EXPERIENCE",
             "WORK EXPERIENCE",
             "EXPERIENCE",
             "EDUCATION",
             "PROJECTS",
             "CERTIFICATIONS",
             "DECLARATION",
             "ACHIEVEMENTS",
             "INTERNSHIPS",
             "LANGUAGES",
             "PERSONAL DETAILS",
             "TECHNICAL SKILLS"
     );

     return headings.contains(heading.toUpperCase());
 }



}
