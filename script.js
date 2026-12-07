const SAMPLE_PROMPTS = {
  methods: {
    label: "Mẫu #14 — Soát lỗi phần Methods theo chuẩn STROBE",
    text: `Đóng vai phản biện tạp chí Y khoa quốc tế. Hãy đối chiếu đoạn Methods dưới đây với checklist STROBE (nghiên cứu cắt ngang/thuần tập):
1. Lập bảng 3 cột: [Mục STROBE] | [Hiện trạng trong bài] | [Đề xuất câu sửa cụ thể].
2. Chỉ ra rõ mọi chỗ thiếu tiêu chuẩn chọn/loại, cỡ mẫu, định nghĩa biến phơi nhiễm hoặc xử lý số liệu khuyết.
3. Tuyệt đối KHÔNG tự bịa số liệu hay mốc thời gian; chỗ nào thiếu hãy gắn nhãn [CẦN TÁC GIẢ BỔ SUNG].

Đoạn Methods của tôi:
[DÁN ĐOẠN METHODS VÀO ĐÂY]`,
    tip: "Mẹo từ Chương 1: Đặt Temperature = 0.2 trong Google AI Studio để mô hình bám sát checklist, không suy diễn."
  },
  table1: {
    label: "Mẫu #47 — Sinh mã R tạo Table 1 chuẩn tạp chí JAMA",
    text: `Viết mã R sử dụng gói gtsummary và tidyverse để tạo Bảng đặc điểm mẫu nghiên cứu (Table 1) chuẩn JAMA từ file CSV đã ẩn danh:
- Biến phân nhóm cột: [nhom_can_thiep]
- Biến liên tục phân phối chuẩn (trình bày Mean ± SD, kiểm định t-test): [tuoi, bmi]
- Biến liên tục không chuẩn (trình bày Median [IQR], Wilcoxon): [thoi_gian_nam_vien]
- Biến phân loại (trình bày n (%), Chi-square hoặc Fisher khi tần số kỳ vọng < 5): [gioi_tinh, benh_nen]
- Thêm cột p-value (làm tròn 3 chữ số thập phân) và xuất thẳng ra file Word (.docx) qua flextable.`,
    tip: "Mẹo bảo mật: Luôn bỏ cột họ tên, mã hồ sơ và ngày sinh chi tiết trước khi nạp tên biến vào AI."
  },
  soap: {
    label: "Mẫu #82 — Tóm tắt ghi chú lâm sàng chuẩn SOAP & phát hiện mâu thuẫn",
    text: `Chuyển ghi chú lâm sàng thô dưới đây (đã ẩn danh hoàn toàn thông tin định danh) thành tóm tắt cấu trúc SOAP ngắn gọn:
- Subjective (S) / Objective (O) / Assessment (A) / Plan (P).
- Thêm mục riêng [MÂU THUẪN HOẶC THIẾU SÓT CẦN KIỂM TRA]: chỉ rõ nếu liều thuốc, tiền sử dị ứng hoặc xét nghiệm chưa khớp nhau.
- Không tự đề xuất chẩn đoán mới ngoài dữ liệu được cung cấp.

Ghi chú thô:
[DÁN GHI CHÚ ĐÃ ẨN DANH VÀO ĐÂY]`,
    tip: "Ứng dụng ngay cho thực hành lâm sàng hoặc chuẩn hóa hồ sơ giảng dạy/báo cáo ca bệnh."
  }
};

// 1. Prompt Preview Tabs + Copy
const tabs = document.querySelectorAll(".prompt-tab");
const titleEl = document.getElementById("prompt-title");
const codeEl = document.getElementById("prompt-content");
const tipEl = document.getElementById("prompt-tip");
const copyBtn = document.getElementById("copy-prompt-btn");

let currentPromptKey = "methods";

function renderPrompt(key) {
  const item = SAMPLE_PROMPTS[key];
  if (!item) return;
  currentPromptKey = key;
  titleEl.textContent = item.label;
  codeEl.textContent = item.text;
  tipEl.textContent = item.tip;
  tabs.forEach((btn) => {
    const active = btn.dataset.promptId === key;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
}

tabs.forEach((btn) => {
  btn.addEventListener("click", () => renderPrompt(btn.dataset.promptId));
});

copyBtn.addEventListener("click", async () => {
  const text = SAMPLE_PROMPTS[currentPromptKey]?.text || "";
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "Đã sao chép!";
    setTimeout(() => {
      copyBtn.textContent = "Sao chép Prompt";
    }, 1800);
  } catch {
    copyBtn.textContent = "Hãy chọn và Ctrl+C";
  }
});

renderPrompt("methods");

// 2. Auto-select Plan when clicking CTA buttons
const planSelect = document.getElementById("plan");
document.querySelectorAll("[data-select-plan]").forEach((el) => {
  el.addEventListener("click", () => {
    const mode = el.dataset.selectPlan;
    if (mode === "free") {
      planSelect.selectedIndex = 1;
    } else {
      planSelect.selectedIndex = 0;
    }
  });
});

// 3. Tự động ghi Google Sheets + Tự động gửi email trả lời qua Google Apps Script
const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbwBnDDi1_SAOsUzrSmyeTv2AE3MmDyR1vtUqKwqC2YNWzAWj82Q99PAq3QY_P3lkTnC/exec";

const form = document.getElementById("order-form");
const statusEl = document.getElementById("form-status");
const submitBtn = document.getElementById("submit-btn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  submitBtn.disabled = true;
  submitBtn.textContent = "Đang xử lý & gửi tài liệu...";
  statusEl.className = "form-status";
  statusEl.textContent = "";

  const formData = new FormData(form);
  const params = new URLSearchParams();
  for (const [key, value] of formData.entries()) {
    params.append(key, String(value));
  }

  try {
    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: params.toString()
    });

    form.reset();
    statusEl.className = "form-status is-success";
    statusEl.textContent =
      "Đăng ký thành công! Hệ thống đã tự động gửi email tài liệu về hộp thư của anh/chị (vui lòng kiểm tra thêm mục Quảng cáo/Thư rác nếu chưa thấy sau 1 phút).";
  } catch {
    statusEl.className = "form-status is-warning";
    statusEl.textContent =
      "Không kết nối được máy chủ tự động. Anh/chị vui lòng thử lại hoặc nhắn về maichaupharma.vn@gmail.com.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Gửi đăng ký nhận tài liệu";
  }
});
