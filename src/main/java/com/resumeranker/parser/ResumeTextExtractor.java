package com.resumeranker.parser;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.poi.xwpf.usermodel.XWPFDocument;

import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

@Component
public class ResumeTextExtractor {

    public String extractText(Path filePath, String fileType)
            throws IOException {

        if ("application/pdf".equalsIgnoreCase(fileType)) {
            return extractPdfText(filePath);
        }

        if ("application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                .equalsIgnoreCase(fileType)) {
            return extractDocxText(filePath);
        }

        throw new IllegalArgumentException(
                "Unsupported file type: " + fileType);
    }

    private String extractPdfText(Path filePath) throws IOException {

        try (PDDocument document = Loader.loadPDF(filePath.toFile())) {

            PDFTextStripper stripper = new PDFTextStripper();

            return stripper.getText(document);
        }
    }

    private String extractDocxText(Path filePath) throws IOException {

        try (InputStream inputStream = Files.newInputStream(filePath);
             XWPFDocument document = new XWPFDocument(inputStream)) {

            StringBuilder text = new StringBuilder();

            document.getParagraphs().forEach(paragraph -> {
                text.append(paragraph.getText());
                text.append("\n");
            });

            return text.toString();
        }
    }
}