
package com.resumeranker.service;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class MatchingUtils {

    private MatchingUtils() {
    }

    // ==========================================
    // SKILL AND TOOL NORMALIZATION
    // ==========================================

    private static final Map<String, String> ALIASES =
            new LinkedHashMap<>();

    static {
        // Programming languages
        addAliases("javascript", "js", "ecmascript");
        addAliases("typescript", "ts");
        addAliases("python", "py");
        addAliases("cplusplus", "c++");
        addAliases("csharp", "c#");

        // Frameworks and libraries
        addAliases("springboot", "spring boot");
        addAliases("springframework", "spring framework");
        addAliases("react", "react.js", "reactjs");
        addAliases("nodejs", "node.js", "node");
        addAliases("angular", "angular.js", "angularjs");
        addAliases("vuejs", "vue.js");

        // Databases
        addAliases("postgresql", "postgres");
        addAliases("mongodb", "mongo db", "mongo");
        addAliases("mysql", "my sql");

        // Tools and platforms
        addAliases("github", "git hub");
        addAliases("gitlab", "git lab");
        addAliases("vscode", "vs code", "visual studio code");
        addAliases("intellijidea", "intellij idea", "intellij");
        addAliases("kubernetes", "k8s");
        addAliases("aws", "amazon web services");
        addAliases("gcp", "google cloud platform");
        addAliases("azure", "microsoft azure");
    }

    private static void addAliases(
            String canonical,
            String... aliases) {

        ALIASES.put(clean(canonical), clean(canonical));

        for (String alias : aliases) {
            ALIASES.put(clean(alias), clean(canonical));
        }
    }

    public static String normalizeSkillOrTool(String value) {

        if (value == null || value.isBlank()) {
            return "";
        }

        String cleaned = clean(value);

        return ALIASES.getOrDefault(cleaned, cleaned);
    }

    private static String clean(String value) {

        return value.toLowerCase()
                .replaceAll("[^a-z0-9+#]", "");
    }

    // ==========================================
    // EDUCATION NORMALIZATION
    // ==========================================

    public static String normalizeEducation(String value) {

        if (value == null || value.isBlank()) {
            return "";
        }

        String normalized = value.toLowerCase()
                .replaceAll("[^a-z0-9]", " ")
                .replaceAll("\\s+", " ")
                .trim();

        normalized = normalized
                .replaceAll("\\bbachelor of engineering\\b", "be")
                .replaceAll("\\bbachelor of technology\\b", "btech")
                .replaceAll("\\bbachelor of computer applications\\b", "bca")
                .replaceAll("\\bbachelor of science\\b", "bsc")
                .replaceAll("\\bbachelor of arts\\b", "ba")
                .replaceAll("\\bmaster of engineering\\b", "me")
                .replaceAll("\\bmaster of technology\\b", "mtech")
                .replaceAll("\\bmaster of computer applications\\b", "mca")
                .replaceAll("\\bmaster of science\\b", "msc")
                .replaceAll("\\bmaster of business administration\\b", "mba")
                .replaceAll("\\bbachelor of business administration\\b", "bba");

        normalized = normalized
                .replaceAll("\\bb e\\b", "be")
                .replaceAll("\\bb tech\\b", "btech")
                .replaceAll("\\bb ca\\b", "bca")
                .replaceAll("\\bb sc\\b", "bsc")
                .replaceAll("\\bm e\\b", "me")
                .replaceAll("\\bm tech\\b", "mtech")
                .replaceAll("\\bm ca\\b", "mca")
                .replaceAll("\\bm sc\\b", "msc");

        return normalized.replaceAll("\\s+", " ").trim();
    }


public static boolean educationMatches(
        String required,
        String candidate) {

    String requiredValue = normalizeEducation(required);
    String candidateValue = normalizeEducation(candidate);

    if (requiredValue.isEmpty() || candidateValue.isEmpty()) {
        return false;
    }

    // Exact match
    if (requiredValue.equals(candidateValue)) {
        return true;
    }

    // Candidate qualification may contain additional details
    return candidateValue.contains(requiredValue);
}

    // ==========================================
    // EXPERIENCE EXTRACTION
    // ==========================================

    private static final Map<String, Integer> NUMBER_WORDS =
            Map.ofEntries(
                    Map.entry("one", 1),
                    Map.entry("two", 2),
                    Map.entry("three", 3),
                    Map.entry("four", 4),
                    Map.entry("five", 5),
                    Map.entry("six", 6),
                    Map.entry("seven", 7),
                    Map.entry("eight", 8),
                    Map.entry("nine", 9),
                    Map.entry("ten", 10),
                    Map.entry("eleven", 11),
                    Map.entry("twelve", 12)
            );

    private static final String NUMBER =
            "(\\d+(?:\\.\\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)";

    public static Double extractExperienceYears(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        String text = value.toLowerCase();

        if (text.matches(".*\\b(fresher|no experience|zero experience)\\b.*")) {
            return 0.0;
        }

        double totalYears = 0;
        boolean found = false;

        Pattern yearsPattern = Pattern.compile(
                NUMBER + "\\s*\\+?\\s*(?:years?|yrs?)\\b"
        );

        Matcher yearsMatcher = yearsPattern.matcher(text);

        if (yearsMatcher.find()) {
            totalYears += parseNumber(yearsMatcher.group(1));
            found = true;
        }

        Pattern monthsPattern = Pattern.compile(
                NUMBER + "\\s*(?:months?|mos?)\\b"
        );

        Matcher monthsMatcher = monthsPattern.matcher(text);

        if (monthsMatcher.find()) {
            totalYears += parseNumber(monthsMatcher.group(1)) / 12.0;
            found = true;
        }

        // Support phrases such as "two years" and "18 months".
        return found ? totalYears : null;
    }

    private static double parseNumber(String value) {

        if (NUMBER_WORDS.containsKey(value)) {
            return NUMBER_WORDS.get(value);
        }

        return Double.parseDouble(value);
    }
}
