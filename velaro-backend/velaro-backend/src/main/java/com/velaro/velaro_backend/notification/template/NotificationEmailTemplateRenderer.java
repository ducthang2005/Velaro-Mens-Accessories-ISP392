package com.velaro.velaro_backend.notification.template;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class NotificationEmailTemplateRenderer {

    private final ObjectMapper objectMapper;

    @Value("${app.frontend-url:https://velaro-mens-accessories.vercel.app}")
    private String defaultFrontendUrl;

    public String render(String templateCode, String templateParamsJson) {
        Map<String, Object> params = parseParams(templateParamsJson);
        String frontendUrl = str(params.get("frontendUrl"), defaultFrontendUrl);

        return switch (templateCode) {
            case "ORDER_CONFIRMATION" -> renderOrderConfirmation(params, frontendUrl);
            case "DELIVERY_SUCCESS" -> renderDeliverySuccess(params, frontendUrl);
            case "REFUND_SUCCESS" -> renderRefundSuccess(params, frontendUrl);
            case "BIRTHDAY_VOUCHER" -> renderBirthdayVoucher(params, frontendUrl);
            case "SUPPORT_REPLY" -> renderSupportReply(params);
            case "CONTACT_FORM" -> renderContactForm(params);
            case "PROMO_CAMPAIGN" -> renderPromoCampaign(params, frontendUrl);
            default -> renderGeneric(params, frontendUrl);
        };
    }

    public String renderOtpHtml(String otp, String purpose) {
        return "<div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; border: 1px solid #eaeaea; border-radius: 12px; text-align: center; background-color: #ffffff;\">"
                + "<h2 style=\"color: #1a1a1a; margin-bottom: 20px; font-weight: 600;\">Xác thực tài khoản Velaro</h2>"
                + "<p style=\"color: #4a4a4a; font-size: 16px; margin-bottom: 25px;\">Mã OTP của bạn cho quá trình <strong>"
                + esc(purpose) + "</strong> là:</p>"
                + "<div style=\"background-color: #f8f9fa; border: 2px dashed #c2a45a; border-radius: 8px; padding: 20px; margin: 0 auto 25px auto; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1a1a1a; width: fit-content;\">"
                + esc(otp)
                + "</div>"
                + "<p style=\"color: #6c757d; font-size: 14px; line-height: 1.5;\">Mã có hiệu lực trong <strong style=\"color: #dc3545;\">5 phút</strong>.<br>Vui lòng không chia sẻ mã này với bất kỳ ai để bảo mật tài khoản.</p>"
                + "<hr style=\"border: none; border-top: 1px solid #eaeaea; margin: 30px 0;\" />"
                + "<p style=\"color: #adb5bd; font-size: 12px; margin: 0;\">Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.<br>&copy; 2026 Velaro Men's Accessories</p>"
                + "</div>";
    }

    @SuppressWarnings("unchecked")
    private String renderOrderConfirmation(Map<String, Object> params, String frontendUrl) {
        NumberFormat currencyFormat = NumberFormat.getCurrencyInstance(new Locale("vi", "VN"));
        String orderCode = esc(str(params.get("orderCode"), ""));
        String createdAt = esc(str(params.get("createdAtText"), ""));
        String deliveryDate = esc(str(params.get("deliveryDateText"), ""));
        String customerName = esc(str(params.get("customerName"), ""));
        String customerPhone = esc(str(params.get("customerPhone"), ""));
        String customerAddress = esc(str(params.get("customerAddress"), ""));
        String paymentMethod = esc(str(params.get("paymentMethod"), "Chưa xác định"));
        String orderStatus = esc(translateStatus(str(params.get("orderStatus"), "")));

        BigDecimal subtotal = toBigDecimal(params.get("subtotal"));
        BigDecimal shippingFee = toBigDecimal(params.get("shippingFee"));
        BigDecimal discount = toBigDecimal(params.get("discount"));
        BigDecimal totalAmount = toBigDecimal(params.get("totalAmount"));

        StringBuilder itemsHtml = new StringBuilder();
        Object rawItems = params.get("items");
        if (rawItems instanceof List<?> itemList) {
            for (Object entry : itemList) {
                if (entry instanceof Map<?, ?> itemMap) {
                    String productName = esc(str(itemMap.get("productName"), "Sản phẩm"));
                    String color = esc(str(itemMap.get("color"), "-"));
                    String size = esc(str(itemMap.get("size"), "-"));
                    int qty = toInt(itemMap.get("quantity"), 1);
                    BigDecimal itemSubtotal = toBigDecimal(itemMap.get("subtotal"));

                    itemsHtml.append("<tr>")
                            .append("<td style=\"padding: 15px 0; border-bottom: 1px dashed #eee;\">")
                            .append("<strong style=\"font-size: 14px; color: #1a1a1a;\">").append(productName)
                            .append("</strong><br>")
                            .append("<span style=\"font-size: 12px; color: #999;\">Màu: ").append(color)
                            .append(" - Size: ").append(size).append("</span>")
                            .append("</td>")
                            .append("<td align=\"right\" style=\"padding: 15px 0; border-bottom: 1px dashed #eee;\">")
                            .append("<span style=\"font-size: 12px; color: #666;\">Số lượng: ").append(qty)
                            .append("</span><br>")
                            .append("<strong style=\"font-size: 14px; color: #c2a45a;\">")
                            .append(currencyFormat.format(itemSubtotal)).append("</strong>")
                            .append("</td>")
                            .append("</tr>");
                }
            }
        }

        String safeActionUrl = safeUrl(frontendUrl, "/customer/orders/" + str(params.get("orderCode"), ""));

        return "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background-color: #fff; padding: 20px; color: #333;\">"
                + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px;\">"
                + "<tr><td align=\"left\"><h1 style=\"margin: 0; color: #000; font-size: 28px; font-weight: bold; letter-spacing: 2px;\">VELARO</h1></td>"
                + "<td align=\"right\" style=\"font-size: 14px; color: #666;\">Mã đơn hàng<br><strong style=\"color: #000; font-size: 16px;\">#"
                + orderCode + "</strong></td></tr></table>"
                + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                + "<div style=\"background-color: #4CAF50; color: white; width: 60px; height: 60px; border-radius: 50%; line-height: 60px; font-size: 30px; margin: 0 auto 15px auto;\">&#10003;</div>"
                + "<h2 style=\"margin: 0 0 10px 0; font-size: 24px; color: #1a1a1a;\">Đơn hàng đã được xác nhận</h2>"
                + "<p style=\"margin: 5px 0; font-size: 14px; color: #666;\">Ngày đặt: " + createdAt + "</p>"
                + "<p style=\"margin: 5px 0; font-size: 14px; color: #666;\">Dự kiến giao: " + deliveryDate + "</p>"
                + "</div>"
                + "<h3 style=\"text-transform: uppercase; font-size: 14px; color: #999; border-bottom: 1px solid #eee; padding-bottom: 5px;\">Thông tin đơn hàng</h3>"
                + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin-bottom: 20px;\">" + itemsHtml + "</table>"
                + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin-bottom: 30px; font-size: 14px;\">"
                + "<tr><td align=\"right\" style=\"padding: 5px 0;\">Tạm tính:</td><td align=\"right\" style=\"width: 150px; font-weight: bold;\">" + currencyFormat.format(subtotal) + "</td></tr>"
                + "<tr><td align=\"right\" style=\"padding: 5px 0;\">Phí vận chuyển:</td><td align=\"right\" style=\"width: 150px;\">" + currencyFormat.format(shippingFee) + "</td></tr>"
                + "<tr><td align=\"right\" style=\"padding: 5px 0;\">Giảm giá:</td><td align=\"right\" style=\"width: 150px; color: #dc3545;\">-" + currencyFormat.format(discount) + "</td></tr>"
                + "<tr><td align=\"right\" style=\"padding: 10px 0; font-size: 16px;\"><strong>Tổng cộng:</strong></td><td align=\"right\" style=\"width: 150px; font-size: 18px; color: #000; font-weight: bold;\">" + currencyFormat.format(totalAmount) + "</td></tr>"
                + "</table>"
                + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 30px;\">"
                + "<tr><td width=\"50%\" valign=\"top\" style=\"padding-right: 15px;\">"
                + "<h4 style=\"margin: 0 0 10px 0; font-size: 13px; text-transform: uppercase; color: #666;\">Giao hàng đến</h4>"
                + "<strong style=\"font-size: 14px;\">" + customerName + "</strong><br>"
                + "<span style=\"font-size: 13px; color: #666;\">" + customerPhone + "</span><br>"
                + "<span style=\"font-size: 13px; color: #666; line-height: 1.5;\">" + customerAddress + "</span>"
                + "</td><td width=\"50%\" valign=\"top\" style=\"padding-left: 15px;\">"
                + "<h4 style=\"margin: 0 0 10px 0; font-size: 13px; text-transform: uppercase; color: #666;\">Thanh toán</h4>"
                + "<strong style=\"font-size: 14px;\">" + paymentMethod + "</strong><br>"
                + "<span style=\"font-size: 13px; color: #666;\">Trạng thái: <strong style=\"color: #4CAF50;\">" + orderStatus + "</strong></span>"
                + "</td></tr></table>"
                + "<div style=\"text-align: center; margin-bottom: 40px;\">"
                + "<a href=\"" + safeActionUrl + "\" style=\"background-color: #c2a45a; color: #ffffff; text-decoration: none; padding: 12px 30px; font-size: 16px; font-weight: bold; border-radius: 4px; display: inline-block;\">THEO DÕI ĐƠN HÀNG</a>"
                + "</div>"
                + renderFooter()
                + "</div>";
    }

    private String renderDeliverySuccess(Map<String, Object> params, String frontendUrl) {
        String orderCode = esc(str(params.get("orderCode"), ""));
        String customerName = esc(str(params.get("customerName"), "Quý khách"));
        String safeActionUrl = safeUrl(frontendUrl, "/customer/orders/" + str(params.get("orderCode"), ""));

        return "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fff; padding: 20px; color: #333;\">"
                + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px;\">"
                + "<tr><td align=\"left\"><h1 style=\"margin: 0; color: #000; font-size: 26px; font-weight: bold; letter-spacing: 2px;\">VELARO</h1></td>"
                + "<td align=\"right\" style=\"font-size: 14px; color: #666;\">Mã đơn hàng<br><strong style=\"color: #000; font-size: 16px;\">#"
                + orderCode + "</strong></td></tr></table>"
                + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                + "<div style=\"background-color: #4CAF50; color: white; width: 60px; height: 60px; border-radius: 50%; line-height: 60px; font-size: 30px; margin: 0 auto 15px auto;\">&#128230;</div>"
                + "<h2 style=\"margin: 0 0 10px 0; font-size: 24px; color: #1a1a1a;\">Giao hàng thành công!</h2>"
                + "<p style=\"margin: 5px 0; font-size: 15px; color: #666;\">Xin chào " + customerName + ",</p>"
                + "<p style=\"margin: 5px 0; font-size: 14px; color: #666; line-height: 1.6;\">Đơn hàng của bạn đã được giao đến địa chỉ nhận hàng. Cảm ơn bạn đã tin tưởng và mua sắm tại Velaro.</p>"
                + "</div>"
                + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                + "<a href=\"" + safeActionUrl + "\" style=\"background-color: #c2a45a; color: #ffffff; text-decoration: none; padding: 12px 30px; font-size: 16px; font-weight: bold; border-radius: 4px; display: inline-block;\">XEM ĐƠN HÀNG</a>"
                + "</div>"
                + renderFooter()
                + "</div>";
    }

    private String renderRefundSuccess(Map<String, Object> params, String frontendUrl) {
        NumberFormat currencyFormat = NumberFormat.getCurrencyInstance(new Locale("vi", "VN"));
        String orderCode = esc(str(params.get("orderCode"), ""));
        String customerName = esc(str(params.get("customerName"), "Quý khách"));
        String amountFormatted = currencyFormat.format(toBigDecimal(params.get("refundAmount")));
        String safeActionUrl = safeUrl(frontendUrl, "/customer/orders/" + str(params.get("orderCode"), ""));

        return "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fff; padding: 20px; color: #333;\">"
                + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px;\">"
                + "<tr><td align=\"left\"><h1 style=\"margin: 0; color: #000; font-size: 26px; font-weight: bold; letter-spacing: 2px;\">VELARO</h1></td>"
                + "<td align=\"right\" style=\"font-size: 14px; color: #666;\">Mã đơn hàng<br><strong style=\"color: #000; font-size: 16px;\">#"
                + orderCode + "</strong></td></tr></table>"
                + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                + "<div style=\"background-color: #4CAF50; color: white; width: 60px; height: 60px; border-radius: 50%; line-height: 60px; font-size: 30px; margin: 0 auto 15px auto;\">&#36;</div>"
                + "<h2 style=\"margin: 0 0 10px 0; font-size: 24px; color: #1a1a1a;\">Hoàn tiền thành công!</h2>"
                + "<p style=\"margin: 5px 0; font-size: 15px; color: #666;\">Xin chào " + customerName + ",</p>"
                + "<p style=\"margin: 5px 0; font-size: 14px; color: #666; line-height: 1.6;\">Yêu cầu trả hàng của bạn đã được xử lý thành công. Chúng tôi đã hoàn lại số tiền <strong>"
                + esc(amountFormatted) + "</strong> vào tài khoản của bạn.</p>"
                + "</div>"
                + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                + "<a href=\"" + safeActionUrl + "\" style=\"background-color: #c2a45a; color: #ffffff; text-decoration: none; padding: 12px 30px; font-size: 16px; font-weight: bold; border-radius: 4px; display: inline-block;\">XEM ĐƠN HÀNG</a>"
                + "</div>"
                + renderFooter()
                + "</div>";
    }

    private String renderBirthdayVoucher(Map<String, Object> params, String frontendUrl) {
        String customerName = esc(str(params.get("customerName"), "Quý khách"));
        String voucherCode = esc(str(params.get("voucherCode"), ""));
        int discountPercent = toInt(params.get("discountPercent"), 0);
        String expireDateStr = esc(str(params.get("expireDateStr"), ""));
        String safeActionUrl = safeUrl(frontendUrl, "/customer/vouchers");

        return "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fff; padding: 20px; color: #333;\">"
                + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px;\">"
                + "<tr><td align=\"left\"><h1 style=\"margin: 0; color: #000; font-size: 26px; font-weight: bold; letter-spacing: 2px;\">VELARO</h1></td></tr>"
                + "</table>"
                + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                + "<div style=\"font-size: 50px; margin-bottom: 10px;\">🎂</div>"
                + "<h2 style=\"margin: 0 0 10px 0; font-size: 24px; color: #1a1a1a;\">Chúc mừng sinh nhật, " + customerName + "!</h2>"
                + "<p style=\"margin: 5px 0; font-size: 14px; color: #666; line-height: 1.6;\">Velaro xin gửi tặng bạn một món quà nhỏ nhân ngày đặc biệt này.</p>"
                + "</div>"
                + "<div style=\"text-align: center; background-color: #f8f9fa; border: 2px dashed #c2a45a; border-radius: 8px; padding: 25px; margin-bottom: 25px;\">"
                + "<p style=\"margin: 0 0 10px 0; font-size: 14px; color: #666;\">Mã giảm giá " + discountPercent + "% cho đơn hàng tiếp theo</p>"
                + "<div style=\"font-size: 28px; font-weight: 700; letter-spacing: 4px; color: #1a1a1a;\">" + voucherCode + "</div>"
                + "<p style=\"margin: 15px 0 0 0; font-size: 12px; color: #dc3545;\">Có hiệu lực đến hết ngày " + expireDateStr + "</p>"
                + "</div>"
                + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                + "<a href=\"" + safeActionUrl + "\" style=\"background-color: #c2a45a; color: #ffffff; text-decoration: none; padding: 12px 30px; font-size: 16px; font-weight: bold; border-radius: 4px; display: inline-block;\">MUA SẮM NGAY</a>"
                + "</div>"
                + renderFooter()
                + "</div>";
    }

    private String renderSupportReply(Map<String, Object> params) {
        String customerName = esc(str(params.get("customerName"), "Quý khách"));
        String staffName = esc(str(params.get("staffName"), "Nhân viên Velaro"));
        String ticketTitle = esc(str(params.get("ticketTitle"), ""));
        String replyContent = esc(str(params.get("replyContent"), ""));

        return "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;\">"
                + "<p>Xin chào <strong>" + customerName + "</strong>,</p>"
                + "<p>Nhân viên Velaro (<strong>" + staffName + "</strong>) đã phản hồi yêu cầu hỗ trợ của bạn về chủ đề: <em>"
                + ticketTitle + "</em></p>"
                + "<div style=\"background-color: #f8f9fa; border-left: 4px solid #c2a45a; padding: 15px; margin: 15px 0;\">"
                + "<p style=\"margin: 0; white-space: pre-wrap;\">" + replyContent + "</p>"
                + "</div>"
                + "<p>Nếu bạn cần hỗ trợ thêm, vui lòng liên hệ lại qua website.</p>"
                + "<p>Trân trọng,<br><strong>Đội ngũ Velaro</strong></p>"
                + "</div>";
    }

    private String renderContactForm(Map<String, Object> params) {
        String name = esc(str(params.get("name"), ""));
        String email = esc(str(params.get("email"), ""));
        String subject = esc(str(params.get("subject"), ""));
        String message = esc(str(params.get("message"), ""));

        return "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;\">"
                + "<h2 style=\"color: #c2a45a; border-bottom: 2px solid #eaeaea; padding-bottom: 10px;\">Liên hệ mới từ khách hàng</h2>"
                + "<p><strong>Họ và tên:</strong> " + name + "</p>"
                + "<p><strong>Email:</strong> " + email + "</p>"
                + "<p><strong>Chủ đề:</strong> " + subject + "</p>"
                + "<div style=\"background-color: #f9f9f9; padding: 15px; border-left: 4px solid #c2a45a; margin-top: 20px;\">"
                + "<p style=\"margin: 0; white-space: pre-wrap;\">" + message + "</p>"
                + "</div></div>";
    }

    private String renderPromoCampaign(Map<String, Object> params, String frontendUrl) {
        String title = esc(str(params.get("title"), "Ưu đãi đặc biệt từ Velaro"));
        String message = esc(str(params.get("message"), ""));
        String customerName = esc(str(params.get("customerName"), "Quý khách"));
        String relativeAction = str(params.get("actionUrl"), "/products");
        String safeActionUrl = safeUrl(frontendUrl, relativeAction);

        return "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fff; padding: 24px; color: #333;\">"
                + "<table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px;\">"
                + "<tr><td align=\"left\"><h1 style=\"margin: 0; color: #000; font-size: 26px; font-weight: bold; letter-spacing: 2px;\">VELARO</h1></td>"
                + "<td align=\"right\" style=\"font-size: 12px; color: #c2a45a; font-weight: 700; text-transform: uppercase;\">Ưu đãi dành riêng cho bạn</td></tr></table>"
                + "<p style=\"font-size: 15px; color: #555;\">Xin chào <strong>" + customerName + "</strong>,</p>"
                + "<h2 style=\"font-size: 22px; color: #1a1a1a; margin: 10px 0 14px 0;\">" + title + "</h2>"
                + "<div style=\"background-color: #f9f7f2; border-left: 4px solid #c2a45a; padding: 16px; border-radius: 6px; margin-bottom: 24px; line-height: 1.6; white-space: pre-wrap;\">"
                + message
                + "</div>"
                + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                + "<a href=\"" + safeActionUrl + "\" style=\"background-color: #c2a45a; color: #ffffff; text-decoration: none; padding: 12px 30px; font-size: 15px; font-weight: bold; border-radius: 4px; display: inline-block;\">KHÁM PHÁ NGAY</a>"
                + "</div>"
                + renderFooter()
                + "</div>";
    }

    private String renderGeneric(Map<String, Object> params, String frontendUrl) {
        String title = esc(str(params.get("title"), "Thông báo từ Velaro"));
        String message = esc(str(params.get("message"), ""));
        String actionUrl = str(params.get("actionUrl"), "/");
        String safeActionUrl = safeUrl(frontendUrl, actionUrl);

        return "<div style=\"font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #fff; padding: 24px; color: #333;\">"
                + "<h2 style=\"color: #1a1a1a;\">" + title + "</h2>"
                + "<p style=\"line-height: 1.6; white-space: pre-wrap;\">" + message + "</p>"
                + "<p style=\"margin-top: 24px;\"><a href=\"" + safeActionUrl
                + "\" style=\"background-color: #c2a45a; color: #fff; text-decoration: none; padding: 10px 20px; border-radius: 4px;\">Xem chi tiết</a></p>"
                + renderFooter()
                + "</div>";
    }

    private String renderFooter() {
        return "<div style=\"text-align: center; padding-top: 20px; border-top: 1px solid #eee; font-size: 13px; color: #999; line-height: 1.6;\">"
                + "<strong style=\"color: #000; font-size: 16px; letter-spacing: 2px;\">VELARO</strong><br>"
                + "Thương hiệu phụ kiện nam cao cấp<br>"
                + "Email: <a href=\"mailto:velaro.fpt@gmail.com\" style=\"color: #c2a45a; text-decoration: none;\">velaro.fpt@gmail.com</a><br>"
                + "Hotline: <strong style=\"color: #000;\">0393 702 857</strong><br><br>"
                + "&copy; 2026 Velaro Men's Accessories. All rights reserved.<br>"
                + "Email này được gửi tự động, vui lòng không trả lời."
                + "</div>";
    }

    private Map<String, Object> parseParams(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyMap();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return Collections.emptyMap();
        }
    }

    private String esc(String val) {
        return val == null ? "" : HtmlUtils.htmlEscape(val);
    }

    private String str(Object obj, String fallback) {
        if (obj == null) return fallback;
        String s = String.valueOf(obj);
        return s.isBlank() ? fallback : s;
    }

    private BigDecimal toBigDecimal(Object obj) {
        if (obj == null) return BigDecimal.ZERO;
        if (obj instanceof BigDecimal bd) return bd;
        try {
            return new BigDecimal(String.valueOf(obj));
        } catch (Exception e) {
            return BigDecimal.ZERO;
        }
    }

    private int toInt(Object obj, int fallback) {
        if (obj instanceof Number n) return n.intValue();
        try {
            return obj != null ? Integer.parseInt(String.valueOf(obj)) : fallback;
        } catch (Exception e) {
            return fallback;
        }
    }

    private String safeUrl(String frontendUrl, String path) {
        String base = (frontendUrl == null || frontendUrl.isBlank()) ? defaultFrontendUrl : frontendUrl.trim();
        if (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        String rel = (path == null || path.isBlank()) ? "/" : path.trim();
        if (rel.startsWith("http://") || rel.startsWith("https://")) {
            return HtmlUtils.htmlEscape(rel);
        }
        if (!rel.startsWith("/")) {
            rel = "/" + rel;
        }
        return HtmlUtils.htmlEscape(base + rel);
    }

    private String translateStatus(String status) {
        if (status == null || status.isBlank()) {
            return "Chưa xác định";
        }
        return switch (status.toLowerCase()) {
            case "pending" -> "Chờ xử lý";
            case "paid" -> "Đã thanh toán";
            case "confirmed" -> "Đã xác nhận";
            case "shipping" -> "Đang giao hàng";
            case "completed" -> "Hoàn thành";
            case "cancelled" -> "Đã hủy";
            case "failed" -> "Thất bại";
            default -> status;
        };
    }
}
