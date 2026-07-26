package com.velaro.velaro_backend.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.velaro.velaro_backend.dto.response.OrderDetailResponse;
import com.velaro.velaro_backend.dto.response.OrderItemDto;
import com.velaro.velaro_backend.dto.request.ContactRequest;

import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendOtpEmail(String toEmail, String otp, String purpose) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("[Velaro] Mã xác thực OTP");

            String htmlContent = "<div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; border: 1px solid #eaeaea; border-radius: 12px; text-align: center; background-color: #ffffff;\">"
                    + "<h2 style=\"color: #1a1a1a; margin-bottom: 20px; font-weight: 600;\">Xác thực tài khoản Velaro</h2>"
                    + "<p style=\"color: #4a4a4a; font-size: 16px; margin-bottom: 25px;\">Mã OTP của bạn cho quá trình <strong>"
                    + purpose + "</strong> là:</p>"
                    + "<div style=\"background-color: #f8f9fa; border: 2px dashed #c2a45a; border-radius: 8px; padding: 20px; margin: 0 auto 25px auto; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1a1a1a; width: fit-content;\">"
                    + otp
                    + "</div>"
                    + "<p style=\"color: #6c757d; font-size: 14px; line-height: 1.5;\">Mã có hiệu lực trong <strong style=\"color: #dc3545;\">5 phút</strong>.<br>Vui lòng không chia sẻ mã này với bất kỳ ai để bảo mật tài khoản.</p>"
                    + "<hr style=\"border: none; border-top: 1px solid #eaeaea; margin: 30px 0;\" />"
                    + "<p style=\"color: #adb5bd; font-size: 12px; margin: 0;\">Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.<br>&copy; 2026 Velaro Men's Accessories</p>"
                    + "</div>";

            helper.setText(htmlContent, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Failed to send OTP email: " + e.getMessage());
        }
    }

    public void sendSupportReply(String toEmail, String customerName,
            String staffName, String ticketTitle, String replyContent) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("[Velaro] Phản hồi yêu cầu hỗ trợ: " + ticketTitle);
        message.setText(
                "Xin chào " + customerName + ",\n\n" +
                        "Nhân viên Velaro đã phản hồi yêu cầu hỗ trợ của bạn:\n\n" +
                        "---\n" +
                        "Nội dung phản hồi: " + replyContent + "\n" +
                        "---\n\n" +
                        "Nếu bạn cần hỗ trợ thêm, vui lòng liên hệ lại qua website.\n\n" +
                        "Trân trọng,\nĐội ngũ Velaro");
        mailSender.send(message);
    }

    public void sendOrderConfirmationEmail(String toEmail, OrderDetailResponse orderDetail, String frontendUrl) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("[Velaro] Đơn hàng của bạn đã được xác nhận - #" + orderDetail.getOrderCode());

            NumberFormat currencyFormat = NumberFormat.getCurrencyInstance(new Locale("vi", "VN"));
            DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
            DateTimeFormatter deliveryFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");

            String createdAt = orderDetail.getCreatedAt() != null ? orderDetail.getCreatedAt().format(dateFormatter)
                    : "";
            String deliveryDate = orderDetail.getCreatedAt() != null
                    ? orderDetail.getCreatedAt().plusDays(3).format(deliveryFormatter) + " - "
                            + orderDetail.getCreatedAt().plusDays(5).format(deliveryFormatter)
                    : "";

            StringBuilder itemsHtml = new StringBuilder();
            java.math.BigDecimal subtotal = java.math.BigDecimal.ZERO;
            if (orderDetail.getItems() != null) {
                for (OrderItemDto item : orderDetail.getItems()) {
                    subtotal = subtotal.add(item.getSubtotal());
                    itemsHtml.append("<tr>")
                            .append("<td style=\"padding: 15px 0; border-bottom: 1px dashed #eee;\">")
                            .append("<strong style=\"font-size: 14px; color: #1a1a1a;\">").append(item.getProductName())
                            .append("</strong><br>")
                            .append("<span style=\"font-size: 12px; color: #999;\">Màu: ").append(item.getColor())
                            .append(" - Size: ").append(item.getSize()).append("</span>")
                            .append("</td>")
                            .append("<td align=\"right\" style=\"padding: 15px 0; border-bottom: 1px dashed #eee;\">")
                            .append("<span style=\"font-size: 12px; color: #666;\">Số lượng: ")
                            .append(item.getQuantity()).append("</span><br>")
                            .append("<strong style=\"font-size: 14px; color: #c2a45a;\">")
                            .append(currencyFormat.format(item.getSubtotal())).append("</strong>")
                            .append("</td>")
                            .append("</tr>");
                }
            }

            java.math.BigDecimal discount = subtotal.add(orderDetail.getShippingFee())
                    .subtract(orderDetail.getTotalAmount());
            if (discount.compareTo(java.math.BigDecimal.ZERO) < 0)
                discount = java.math.BigDecimal.ZERO; // Prevent negative display due to rounding

            String htmlContent = "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background-color: #fff; padding: 20px; color: #333;\">"
                    + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px;\">"
                    + "<tr><td align=\"left\"><h1 style=\"margin: 0; color: #000; font-size: 28px; font-weight: bold; letter-spacing: 2px;\">VELARO</h1></td>"
                    + "<td align=\"right\" style=\"font-size: 14px; color: #666;\">Mã đơn hàng<br><strong style=\"color: #000; font-size: 16px;\">#"
                    + orderDetail.getOrderCode() + "</strong></td></tr>"
                    + "</table>"
                    + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                    + "<div style=\"background-color: #4CAF50; color: white; width: 60px; height: 60px; border-radius: 50%; line-height: 60px; font-size: 30px; margin: 0 auto 15px auto;\">&#10003;</div>"
                    + "<h2 style=\"margin: 0 0 10px 0; font-size: 24px; color: #1a1a1a;\">Đơn hàng đã được xác nhận</h2>"
                    + "<p style=\"margin: 5px 0; font-size: 14px; color: #666;\">Ngày đặt: " + createdAt + "</p>"
                    + "<p style=\"margin: 5px 0; font-size: 14px; color: #666;\">Dự kiến giao: " + deliveryDate + "</p>"
                    + "</div>"
                    + "<h3 style=\"text-transform: uppercase; font-size: 14px; color: #999; border-bottom: 1px solid #eee; padding-bottom: 5px;\">Thông tin đơn hàng</h3>"
                    + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin-bottom: 20px;\">"
                    + itemsHtml.toString()
                    + "</table>"
                    + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin-bottom: 30px; font-size: 14px;\">"
                    + "<tr><td align=\"right\" style=\"padding: 5px 0;\">Tạm tính:</td><td align=\"right\" style=\"width: 150px; font-weight: bold;\">"
                    + currencyFormat.format(subtotal) + "</td></tr>"
                    + "<tr><td align=\"right\" style=\"padding: 5px 0;\">Phí vận chuyển:</td><td align=\"right\" style=\"width: 150px;\">"
                    + currencyFormat.format(orderDetail.getShippingFee()) + "</td></tr>"
                    + "<tr><td align=\"right\" style=\"padding: 5px 0;\">Giảm giá:</td><td align=\"right\" style=\"width: 150px; color: #dc3545;\">-"
                    + currencyFormat.format(discount) + "</td></tr>"
                    + "<tr><td align=\"right\" style=\"padding: 10px 0; font-size: 16px;\"><strong>Tổng cộng:</strong></td><td align=\"right\" style=\"width: 150px; font-size: 18px; color: #000; font-weight: bold;\">"
                    + currencyFormat.format(orderDetail.getTotalAmount()) + "</td></tr>"
                    + "</table>"
                    + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 30px;\">"
                    + "<tr><td width=\"50%\" valign=\"top\" style=\"padding-right: 15px;\">"
                    + "<h4 style=\"margin: 0 0 10px 0; font-size: 13px; text-transform: uppercase; color: #666;\">Giao hàng đến</h4>"
                    + "<strong style=\"font-size: 14px;\">"
                    + (orderDetail.getCustomerName() != null ? orderDetail.getCustomerName() : "") + "</strong><br>"
                    + "<span style=\"font-size: 13px; color: #666;\">"
                    + (orderDetail.getCustomerPhone() != null ? orderDetail.getCustomerPhone() : "") + "</span><br>"
                    + "<span style=\"font-size: 13px; color: #666; line-height: 1.5;\">"
                    + (orderDetail.getCustomerAddress() != null ? orderDetail.getCustomerAddress() : "") + "</span>"
                    + "</td><td width=\"50%\" valign=\"top\" style=\"padding-left: 15px;\">"
                    + "<h4 style=\"margin: 0 0 10px 0; font-size: 13px; text-transform: uppercase; color: #666;\">Thanh toán</h4>"
                    + "<strong style=\"font-size: 14px;\">"
                    + (orderDetail.getPaymentMethod() != null ? orderDetail.getPaymentMethod() : "Chưa xác định")
                    + "</strong><br>"
                    + "<span style=\"font-size: 13px; color: #666;\">Trạng thái: <strong style=\"color: #4CAF50;\">"
                    + translateStatus(orderDetail.getOrderStatus()) + "</strong></span>"
                    + "</td></tr></table>"
                    + "<div style=\"text-align: center; margin-bottom: 40px;\">"
                    + "<a href=\"" + frontendUrl
                    + "/customer/orders\" style=\"background-color: #c2a45a; color: #ffffff; text-decoration: none; padding: 12px 30px; font-size: 16px; font-weight: bold; border-radius: 4px; display: inline-block;\">THEO DÕI ĐƠN HÀNG</a>"
                    + "</div>"
                    + "<div style=\"margin-bottom: 30px;\"><h4 style=\"margin: 0 0 10px 0; font-size: 14px;\">Chính sách Đổi trả & Bảo hành</h4>"
                    + "<ul style=\"margin: 0; padding-left: 20px; font-size: 13px; color: #666; line-height: 1.6;\">"
                    + "<li>Đổi trả trong 7 ngày đối với sản phẩm lỗi do nhà sản xuất.</li>"
                    + "<li>Vui lòng quay video khi mở hàng để được hỗ trợ tốt nhất.</li>"
                    + "<li>Để biết thêm chi tiết, xem chính sách trên website của Velaro.</li>"
                    + "</ul></div>"
                    + "<div style=\"text-align: center; padding-top: 20px; border-top: 1px solid #eee; font-size: 13px; color: #999; line-height: 1.6;\">"
                    + "<strong style=\"color: #000; font-size: 16px; letter-spacing: 2px;\">VELARO</strong><br>"
                    + "Thương hiệu phụ kiện nam cao cấp<br>"
                    + "Email: <a href=\"mailto:velaro.fpt@gmail.com\" style=\"color: #c2a45a; text-decoration: none;\">velaro.fpt@gmail.com</a><br>"
                    + "Hotline: <strong style=\"color: #000;\">0393 702 857</strong><br><br>"
                    + "&copy; 2026 Velaro Men's Accessories. All rights reserved.<br>"
                    + "Email này được gửi tự động, vui lòng không trả lời."
                    + "</div></div>";

            helper.setText(htmlContent, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Failed to send order confirmation email: " + e.getMessage());
        }
    }

    public void sendDeliverySuccessEmail(String toEmail, String customerName, String orderCode, String frontendUrl) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("[Velaro] Đơn hàng #" + orderCode + " đã được giao thành công");

            String htmlContent = "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fff; padding: 20px; color: #333;\">"
                    + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px;\">"
                    + "<tr><td align=\"left\"><h1 style=\"margin: 0; color: #000; font-size: 26px; font-weight: bold; letter-spacing: 2px;\">VELARO</h1></td>"
                    + "<td align=\"right\" style=\"font-size: 14px; color: #666;\">Mã đơn hàng<br><strong style=\"color: #000; font-size: 16px;\">#"
                    + orderCode + "</strong></td></tr>"
                    + "</table>"
                    + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                    + "<div style=\"background-color: #4CAF50; color: white; width: 60px; height: 60px; border-radius: 50%; line-height: 60px; font-size: 30px; margin: 0 auto 15px auto;\">&#128230;</div>"
                    + "<h2 style=\"margin: 0 0 10px 0; font-size: 24px; color: #1a1a1a;\">Giao hàng thành công!</h2>"
                    + "<p style=\"margin: 5px 0; font-size: 15px; color: #666;\">Xin chào " + customerName + ",</p>"
                    + "<p style=\"margin: 5px 0; font-size: 14px; color: #666; line-height: 1.6;\">Đơn hàng của bạn đã được giao đến địa chỉ nhận hàng. Cảm ơn bạn đã tin tưởng và mua sắm tại Velaro.</p>"
                    + "</div>"
                    + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                    + "<a href=\"" + frontendUrl
                    + "/customer/orders\" style=\"background-color: #c2a45a; color: #ffffff; text-decoration: none; padding: 12px 30px; font-size: 16px; font-weight: bold; border-radius: 4px; display: inline-block;\">XEM ĐƠN HÀNG</a>"
                    + "</div>"
                    + "<div style=\"margin-bottom: 30px;\"><h4 style=\"margin: 0 0 10px 0; font-size: 14px;\">Chính sách Đổi trả & Bảo hành</h4>"
                    + "<ul style=\"margin: 0; padding-left: 20px; font-size: 13px; color: #666; line-height: 1.6;\">"
                    + "<li>Đổi trả trong 7 ngày đối với sản phẩm lỗi do nhà sản xuất.</li>"
                    + "<li>Vui lòng quay video khi mở hàng để được hỗ trợ tốt nhất.</li>"
                    + "<li>Để biết thêm chi tiết, xem chính sách trên website của Velaro.</li>"
                    + "</ul></div>"
                    + "<div style=\"text-align: center; padding-top: 20px; border-top: 1px solid #eee; font-size: 13px; color: #999; line-height: 1.6;\">"
                    + "<strong style=\"color: #000; font-size: 16px; letter-spacing: 2px;\">VELARO</strong><br>"
                    + "Thương hiệu phụ kiện nam cao cấp<br>"
                    + "Email: <a href=\"mailto:velaro.fpt@gmail.com\" style=\"color: #c2a45a; text-decoration: none;\">velaro.fpt@gmail.com</a><br>"
                    + "Hotline: <strong style=\"color: #000;\">0393 702 857</strong><br><br>"
                    + "&copy; 2026 Velaro Men's Accessories. All rights reserved.<br>"
                    + "Email này được gửi tự động, vui lòng không trả lời."
                    + "</div></div>";

            helper.setText(htmlContent, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Failed to send delivery success email: " + e.getMessage());
        }
    }

    public void sendRefundSuccessEmail(String toEmail, String customerName, String orderCode, java.math.BigDecimal refundAmount, String frontendUrl) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("[Velaro] Hoàn tiền thành công cho đơn hàng #" + orderCode);

            NumberFormat currencyFormat = NumberFormat.getCurrencyInstance(new Locale("vi", "VN"));
            String amountFormatted = currencyFormat.format(refundAmount);

            String htmlContent = "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fff; padding: 20px; color: #333;\">"
                    + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px;\">"
                    + "<tr><td align=\"left\"><h1 style=\"margin: 0; color: #000; font-size: 26px; font-weight: bold; letter-spacing: 2px;\">VELARO</h1></td>"
                    + "<td align=\"right\" style=\"font-size: 14px; color: #666;\">Mã đơn hàng<br><strong style=\"color: #000; font-size: 16px;\">#"
                    + orderCode + "</strong></td></tr>"
                    + "</table>"
                    + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                    + "<div style=\"background-color: #4CAF50; color: white; width: 60px; height: 60px; border-radius: 50%; line-height: 60px; font-size: 30px; margin: 0 auto 15px auto;\">&#36;</div>"
                    + "<h2 style=\"margin: 0 0 10px 0; font-size: 24px; color: #1a1a1a;\">Hoàn tiền thành công!</h2>"
                    + "<p style=\"margin: 5px 0; font-size: 15px; color: #666;\">Xin chào " + customerName + ",</p>"
                    + "<p style=\"margin: 5px 0; font-size: 14px; color: #666; line-height: 1.6;\">Yêu cầu trả hàng của bạn đã được xử lý thành công. Chúng tôi đã hoàn lại số tiền <strong>" + amountFormatted + "</strong> vào tài khoản của bạn.</p>"
                    + "</div>"
                    + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                    + "<a href=\"" + frontendUrl
                    + "/customer/orders\" style=\"background-color: #c2a45a; color: #ffffff; text-decoration: none; padding: 12px 30px; font-size: 16px; font-weight: bold; border-radius: 4px; display: inline-block;\">XEM ĐƠN HÀNG</a>"
                    + "</div>"
                    + "<div style=\"text-align: center; padding-top: 20px; border-top: 1px solid #eee; font-size: 13px; color: #999; line-height: 1.6;\">"
                    + "<strong style=\"color: #000; font-size: 16px; letter-spacing: 2px;\">VELARO</strong><br>"
                    + "Thương hiệu phụ kiện nam cao cấp<br>"
                    + "Email: <a href=\"mailto:velaro.fpt@gmail.com\" style=\"color: #c2a45a; text-decoration: none;\">velaro.fpt@gmail.com</a><br>"
                    + "Hotline: <strong style=\"color: #000;\">0393 702 857</strong><br><br>"
                    + "&copy; 2026 Velaro Men's Accessories. All rights reserved.<br>"
                    + "Email này được gửi tự động, vui lòng không trả lời."
                    + "</div></div>";

            helper.setText(htmlContent, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Failed to send refund success email: " + e.getMessage());
        }
    }

    private String translateStatus(String status) {
        if (status == null)
            return "Chưa xác định";
        switch (status.toLowerCase()) {
            case "pending":
                return "Chờ xử lý";
            case "paid":
                return "Đã thanh toán";
            case "confirmed":
                return "Đã xác nhận";
            case "shipping":
                return "Đang giao hàng";
            case "completed":
                return "Hoàn thành";
            case "cancelled":
                return "Đã hủy";
            case "failed":
                return "Thất bại";
            default:
                return status;
        }
    }

    public void sendBirthdayVoucherEmail(String toEmail, String customerName, String voucherCode,
            int discountPercent, String expireDateStr, String frontendUrl) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("[Velaro] 🎉 Chúc mừng sinh nhật - Quà tặng dành riêng cho bạn!");

            String htmlContent = "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fff; padding: 20px; color: #333;\">"
                    + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px;\">"
                    + "<tr><td align=\"left\"><h1 style=\"margin: 0; color: #000; font-size: 26px; font-weight: bold; letter-spacing: 2px;\">VELARO</h1></td></tr>"
                    + "</table>"
                    + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                    + "<div style=\"font-size: 50px; margin-bottom: 10px;\">🎂</div>"
                    + "<h2 style=\"margin: 0 0 10px 0; font-size: 24px; color: #1a1a1a;\">Chúc mừng sinh nhật, "
                    + customerName + "!</h2>"
                    + "<p style=\"margin: 5px 0; font-size: 14px; color: #666; line-height: 1.6;\">Velaro xin gửi tặng bạn một món quà nhỏ nhân ngày đặc biệt này.</p>"
                    + "</div>"
                    + "<div style=\"text-align: center; background-color: #f8f9fa; border: 2px dashed #c2a45a; border-radius: 8px; padding: 25px; margin-bottom: 25px;\">"
                    + "<p style=\"margin: 0 0 10px 0; font-size: 14px; color: #666;\">Mã giảm giá " + discountPercent
                    + "% cho đơn hàng tiếp theo</p>"
                    + "<div style=\"font-size: 28px; font-weight: 700; letter-spacing: 4px; color: #1a1a1a;\">"
                    + voucherCode + "</div>"
                    + "<p style=\"margin: 15px 0 0 0; font-size: 12px; color: #dc3545;\">Có hiệu lực đến hết ngày "
                    + expireDateStr + "</p>"
                    + "</div>"
                    + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                    + "<a href=\"" + frontendUrl
                    + "/products\" style=\"background-color: #c2a45a; color: #ffffff; text-decoration: none; padding: 12px 30px; font-size: 16px; font-weight: bold; border-radius: 4px; display: inline-block;\">MUA SẮM NGAY</a>"
                    + "</div>"
                    + "<div style=\"text-align: center; padding-top: 20px; border-top: 1px solid #eee; font-size: 13px; color: #999; line-height: 1.6;\">"
                    + "<strong style=\"color: #000; font-size: 16px; letter-spacing: 2px;\">VELARO</strong><br>"
                    + "Thương hiệu phụ kiện nam cao cấp<br>"
                    + "Email: <a href=\"mailto:velaro.fpt@gmail.com\" style=\"color: #c2a45a; text-decoration: none;\">velaro.fpt@gmail.com</a><br>"
                    + "Hotline: <strong style=\"color: #000;\">0393 702 857</strong><br><br>"
                    + "&copy; 2026 Velaro Men's Accessories. All rights reserved."
                    + "</div></div>";

            helper.setText(htmlContent, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Failed to send birthday voucher email: " + e.getMessage());
        }
    }

    public void sendContactEmail(ContactRequest request) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo("velaro.fpt@gmail.com");
            helper.setFrom("velaro.fpt@gmail.com", request.getName() + " (Liên hệ từ Web)");
            helper.setReplyTo(request.getEmail());
            helper.setSubject("[Velaro - Liên hệ từ khách hàng] " + request.getSubject());

            String htmlContent = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;\">"
                    + "<h2 style=\"color: #c2a45a; border-bottom: 2px solid #eaeaea; padding-bottom: 10px;\">Liên hệ mới từ khách hàng</h2>"
                    + "<p><strong>Họ và tên:</strong> " + request.getName() + "</p>"
                    + "<p><strong>Email:</strong> " + request.getEmail() + "</p>"
                    + "<p><strong>Chủ đề:</strong> " + request.getSubject() + "</p>"
                    + "<div style=\"background-color: #f9f9f9; padding: 15px; border-left: 4px solid #c2a45a; margin-top: 20px;\">"
                    + "<p style=\"margin: 0; white-space: pre-wrap;\">" + request.getMessage() + "</p>"
                    + "</div>"
                    + "</div>";

            helper.setText(htmlContent, true);
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send contact email: " + e.getMessage());
            throw new RuntimeException("Lỗi khi gửi email liên hệ");
        }
    }
}