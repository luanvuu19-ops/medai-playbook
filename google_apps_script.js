/**
 * MedAI Playbook — Tự động ghi Google Sheets + Tự động gửi Email cho khách trong 3 giây
 * Dán toàn bộ code này vào Google Sheets -> Tiện ích mở rộng (Extensions) -> Apps Script -> Lưu -> Deploy Web App (Anyone).
 */

// === CẤU HÌNH CỦA ANH LUÂN (Sửa link tải & thông tin ngân hàng tại đây bất cứ lúc nào) ===
const CONFIG = {
  SHEET_NAME: "DangKy",
  SENDER_NAME: "Luân — MedAI Playbook (Mai Châu Pharma)",
  ADMIN_EMAIL: "maichaupharma.vn@gmail.com",
  // Thay bằng link Google Drive PDF Chương 1 thật của anh khi sẵn sàng:
  FREE_SAMPLE_LINK: "https://medai-playbook.vercel.app/#xem-thu",
  // Điền thông tin ngân hàng thật của anh khi bắt đầu thu tiền gói 299.000đ:
  BANK_INFO:
    "- Ngân hàng: [Điền tên ngân hàng]\n" +
    "- Số tài khoản: [Điền số tài khoản]\n" +
    "- Chủ tài khoản: [Điền tên chủ tài khoản]\n" +
    "- Số tiền: 299.000đ\n" +
    "- Nội dung CK: MEDAI + [Email của anh/chị]"
};

function doPost(e) {
  try {
    const data = e.parameter || {};
    const name = (data.name || "").trim();
    const email = (data.email || "").trim();
    const plan = (data.plan || "").trim();
    const note = (data.note || "").trim();

    if (!email) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: "Missing email" })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // 1. Ghi 1 dòng mới vào Google Sheets
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(CONFIG.SHEET_NAME);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Thời gian (VN)",
        "Họ và tên",
        "Email",
        "Gói đăng ký",
        "Ghi chú",
        "Tự động gửi mail"
      ]);
      sheet.getRange(1, 1, 1, 6).setFontWeight("bold");
    }

    const timeVN = Utilities.formatDate(new Date(), "GMT+7", "dd/MM/yyyy HH:mm:ss");
    const isFree = plan.toLowerCase().includes("0đ") || plan.toLowerCase().includes("miễn phí");

    // 2. Soạn & tự động gửi email trả lời khách ngay lập tức
    let subject = "";
    let body = "";

    if (isFree) {
      subject = "[MedAI Playbook] Gửi anh/chị Bản Dùng Thử Chương 1 & 15 Prompt mẫu (0đ)";
      body =
        `Chào ${name || "anh/chị"},\n\n` +
        `Cảm ơn anh/chị đã đăng ký nhận Bản Dùng Thử từ MedAI Playbook.\n\n` +
        `👉 Truy cập / tải tài liệu dùng thử tại đây:\n${CONFIG.FREE_SAMPLE_LINK}\n\n` +
        `Nếu anh/chị cần bộ đầy đủ 108 Prompt chuẩn Y Dược + 4 Checklist CONSORT/STROBE/PRISMA/CARE + mã R Table 1 JAMA (ưu đãi ra mắt 299.000đ), chỉ cần trả lời trực tiếp email này.\n\n` +
        `Trân trọng,\n${CONFIG.SENDER_NAME}\nWebsite: https://maichaupharma.com`;
    } else {
      subject = "[MedAI Playbook] Xác nhận đăng ký Gói Trọn Bộ Early Bird (299.000đ)";
      body =
        `Chào ${name || "anh/chị"},\n\n` +
        `Cảm ơn anh/chị đã đặt mua "Bộ Cẩm Nang & 100+ Prompt AI Thực Chiến Cho Nhân Sự Y Dược" (299.000đ — cập nhật trọn đời).\n\n` +
        `Để nhận trọn bộ file PDF + bản Notion + Checklist ngay lập tức, anh/chị vui lòng chuyển khoản theo thông tin sau:\n\n` +
        `${CONFIG.BANK_INFO}\n\n` +
        `Sau khi chuyển khoản, anh/chị chỉ cần trả lời email này kèm ảnh chụp biên lai để hệ thống gửi link tải trọn bộ ngay.\n\n` +
        `Trân trọng,\n${CONFIG.SENDER_NAME}\nWebsite: https://maichaupharma.com`;
    }

    let mailStatus = "Đã gửi OK";
    try {
      MailApp.sendEmail({
        to: email,
        subject: subject,
        body: body,
        name: CONFIG.SENDER_NAME,
        replyTo: CONFIG.ADMIN_EMAIL
      });
    } catch (mailErr) {
      mailStatus = "Lỗi gửi mail: " + mailErr.message;
    }

    sheet.appendRow([timeVN, name, email, plan, note, mailStatus]);

    // 3. Nếu là đơn trả phí 299k, gửi thêm 1 thông báo gọn cho chủ shop (không spam với đơn 0đ)
    if (!isFree && CONFIG.ADMIN_EMAIL && CONFIG.ADMIN_EMAIL !== email) {
      MailApp.sendEmail({
        to: CONFIG.ADMIN_EMAIL,
        subject: `[ĐƠN MỚI 299K] ${name} (${email})`,
        body: `Khách mới đặt mua gói 299.000đ lúc ${timeVN}\n- Họ tên: ${name}\n- Email: ${email}\n- Ghi chú: ${note || "(không)"}\n- Trạng thái: ${mailStatus}\n- Xem toàn bộ danh sách tại Google Sheet.`
      });
    }

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true, mailStatus: mailStatus })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: err.message })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

// Hàm kiểm tra nhanh trong trình soạn thảo Apps Script (có thể bấm Run để cấp quyền Gmail + Sheets 1 lần)
function testSetup() {
  Logger.log("Apps Script MedAI Playbook sẵn sàng cho: " + CONFIG.ADMIN_EMAIL);
}
