package com.packsharp.backend.service;

import com.packsharp.backend.entity.Order;
import com.packsharp.backend.entity.User;
import com.packsharp.backend.enums.OrderStatus;
import com.packsharp.backend.exception.BusinessException;
import com.packsharp.backend.exception.ResourceNotFoundException;
import com.packsharp.backend.repository.OrderRepository;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InvoiceService {

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm", Locale.FRANCE);
    private static final PDType1Font TITLE_FONT = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
    private static final PDType1Font BODY_FONT = new PDType1Font(Standard14Fonts.FontName.HELVETICA);

    private final OrderRepository orderRepository;

    public InvoiceService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public byte[] generateInvoice(Long orderId, User buyer) {
        Order order = orderRepository.findByIdAndBuyer(orderId, buyer)
                .orElseThrow(() -> new ResourceNotFoundException("Commande introuvable"));

        if (order.getStatut() != OrderStatus.PAID) {
            throw new BusinessException("La facture est disponible uniquement pour les commandes payees");
        }

        try (PDDocument document = new PDDocument(); ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);

            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                float margin = 50;
                float y = page.getMediaBox().getHeight() - margin;

                y = writeLine(contentStream, "FACTURE PACKSHARP", TITLE_FONT, 18, margin, y);
                y -= 8;
                y = writeLine(contentStream, "Commande #" + order.getId(), BODY_FONT, 11, margin, y);
                y = writeLine(contentStream, "Date : " + DATE_TIME_FORMATTER.format(order.getDateCreation()), BODY_FONT, 11, margin, y - 6);
                y -= 18;

                y = writeLine(contentStream, "Client", TITLE_FONT, 13, margin, y);
                y = writeLine(contentStream, order.getBuyer().getNom(), BODY_FONT, 11, margin, y - 8);
                y = writeLine(contentStream, order.getBuyer().getEmail(), BODY_FONT, 11, margin, y - 4);
                y -= 18;

                y = writeLine(contentStream, "Produit", TITLE_FONT, 13, margin, y);
                y = writeLine(contentStream, order.getProduct().getTitre(), BODY_FONT, 11, margin, y - 8);
                y = writeLine(contentStream, "Categorie : " + order.getProduct().getCategorie().getLabel(), BODY_FONT, 11, margin, y - 4);
                y = writeLine(contentStream, "Genre : " + order.getProduct().getGenre().getLabel(), BODY_FONT, 11, margin, y - 4);
                y = writeLine(contentStream, "Vendeur : " + order.getProduct().getSeller().getNom(), BODY_FONT, 11, margin, y - 4);
                y -= 18;

                y = writeLine(contentStream, "Montants", TITLE_FONT, 13, margin, y);
                y = writeLine(contentStream, "Montant total : " + formatAmount(order.getMontantTotal()), BODY_FONT, 11, margin, y - 8);
                y = writeLine(contentStream, "Commission plateforme : " + formatAmount(order.getCommissionPlateforme()), BODY_FONT, 11, margin, y - 4);
                y = writeLine(contentStream, "Part vendeur : " + formatAmount(order.getMontantVendeur()), BODY_FONT, 11, margin, y - 4);
                y = writeLine(contentStream, "Statut : " + order.getStatut().name(), BODY_FONT, 11, margin, y - 4);
            }

            document.save(outputStream);
            return outputStream.toByteArray();
        } catch (IOException exception) {
            throw new BusinessException("Impossible de generer la facture");
        }
    }

    private float writeLine(
            PDPageContentStream contentStream,
            String text,
            PDType1Font font,
            float fontSize,
            float x,
            float y
    ) throws IOException {
        contentStream.beginText();
        contentStream.setFont(font, fontSize);
        contentStream.newLineAtOffset(x, y);
        contentStream.showText(text);
        contentStream.endText();
        return y - (fontSize + 4);
    }

    private String formatAmount(BigDecimal amount) {
        return amount.setScale(0, java.math.RoundingMode.HALF_UP).toPlainString() + " XOF";
    }
}
