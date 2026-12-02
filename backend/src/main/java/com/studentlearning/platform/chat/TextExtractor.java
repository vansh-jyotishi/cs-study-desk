package com.studentlearning.platform.chat;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import com.studentlearning.platform.common.ApiException;

/** Gets plain text out of an uploaded file: PDFs through PDFBox, text and code files as they are. */
@Component
public class TextExtractor {

    private static final Set<String> TEXT_EXTENSIONS = Set.of("txt", "md", "markdown", "java", "py", "js", "ts", "c", "cpp", "h",
            "cs", "html", "css", "sql", "json", "xml", "yml", "yaml", "csv", "properties");

    public String extract(MultipartFile file) {
        String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        String extension = name.contains(".") ? name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT) : "";
        try {
            if (extension.equals("pdf")) {
                try (PDDocument pdf = Loader.loadPDF(file.getBytes())) {
                    return new PDFTextStripper().getText(pdf);
                }
            }
            if (TEXT_EXTENSIONS.contains(extension)) {
                return new String(file.getBytes(), StandardCharsets.UTF_8);
            }
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "That file couldn't be read. It may be damaged or password-protected.");
        }
        throw new ApiException(HttpStatus.BAD_REQUEST, "Upload a PDF, a text or Markdown file, or a code file.");
    }
}
