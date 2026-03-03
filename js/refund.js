// Refund Page JavaScript

// Format price to VND
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0
    }).format(price);
}

// Airport data
const airports = {
    HAN: { city: 'Hà Nội', name: 'Nội Bài' },
    SGN: { city: 'TP. Hồ Chí Minh', name: 'Tân Sơn Nhất' },
    DAD: { city: 'Đà Nẵng', name: 'Đà Nẵng' },
    CXR: { city: 'Nha Trang', name: 'Cam Ranh' },
    PQC: { city: 'Phú Quốc', name: 'Phú Quốc' },
    VCA: { city: 'Cần Thơ', name: 'Cần Thơ' },
    BMV: { city: 'Buôn Ma Thuột', name: 'Buôn Ma Thuột' },
    DLI: { city: 'Đà Lạt', name: 'Liên Khương' }
};

// Current refund data & OTP state
let currentRefund = null;
let currentOtp = null;
let otpVerified = false;

// Initialize refund form
function initRefundForm() {
    const form = document.getElementById('refundForm');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Validate terms checkbox
        const agreeTerms = document.getElementById('agreeTerms');
        if (!agreeTerms.checked) {
            showToast('Vui lòng đồng ý với chính sách hoàn tiền!', 'error');
            return;
        }

        // Get all form values
        const bookingCode = document.getElementById('bookingCode').value.toUpperCase().trim();
        const bookingEmail = document.getElementById('bookingEmail').value.trim();
        const passengerName = document.getElementById('passengerName').value.trim();
        const passengerPhone = document.getElementById('passengerPhone').value.trim();
        const flightNumber = document.getElementById('flightNumber').value.trim();
        const flightDate = document.getElementById('flightDate').value;
        const departure = document.getElementById('departure').value.trim();
        const destination = document.getElementById('destination').value.trim();
        const ticketAmount = document.getElementById('ticketAmount').value;

        const reason = document.getElementById('refundReason').value;
        const otherReason = document.getElementById('otherReason').value.trim();

        const account = document.getElementById('refundAccount').value.trim();
        const bank = document.getElementById('refundBank').value;
        const name = document.getElementById('refundName').value.trim();

        // Validate required fields
        if (!bookingCode || !bookingEmail || !passengerName || !passengerPhone) {
            showToast('Vui lòng điền đầy đủ thông tin bắt buộc!', 'error');
            return;
        }

        if (!reason) {
            showToast('Vui lòng chọn lý do hoàn tiền!', 'error');
            return;
        }

        if (reason === 'other' && !otherReason) {
            showToast('Vui lòng mô tả chi tiết lý do!', 'error');
            return;
        }

        if (!account || !bank || !name) {
            showToast('Vui lòng điền đầy đủ thông tin tài khoản!', 'error');
            return;
        }

        // Show loading
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spinner"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> Đang xử lý...';
        submitBtn.disabled = true;

        // Create refund request
        const refundRequest = {
            id: 'RF' + Math.random().toString(36).substr(2, 8).toUpperCase(),
            bookingCode: bookingCode,
            bookingEmail: bookingEmail,
            passengerName: passengerName,
            passengerPhone: passengerPhone,
            flightNumber: flightNumber,
            flightDate: flightDate,
            departure: departure,
            destination: destination,
            amount: ticketAmount ? parseInt(ticketAmount) : 0,
            reason: reason,
            otherReason: otherReason,
            account: account,
            bank: bank,
            name: name,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        // Simulate API call delay
        setTimeout(() => {
            // Save to localStorage (demo)
            const refunds = JSON.parse(localStorage.getItem('vnpay_refunds') || '[]');
            refunds.push(refundRequest);
            localStorage.setItem('vnpay_refunds', JSON.stringify(refunds));

            // Bắt đầu bước xác thực OTP
            startOtpFlow(refundRequest);

            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;

            showToast('Đã tạo yêu cầu hoàn tiền. Vui lòng xác thực OTP để hoàn tất.', 'info');
        }, 1500);
    });
}

// Initialize refund reason toggle
function initRefundReason() {
    const reasonSelect = document.getElementById('refundReason');
    const otherReasonGroup = document.getElementById('otherReasonGroup');

    if (reasonSelect && otherReasonGroup) {
        reasonSelect.addEventListener('change', () => {
            if (reasonSelect.value === 'other') {
                otherReasonGroup.style.display = 'block';
            } else {
                otherReasonGroup.style.display = 'none';
            }
        });
    }
}

// Bắt đầu luồng xác thực OTP
function startOtpFlow(refund) {
    currentRefund = refund;
    currentOtp = generateOtp();
    otpVerified = false;

    const formCard = document.getElementById('refundFormCard');
    const statusCard = document.getElementById('refundStatusCard');
    const otpSection = document.getElementById('otpSection');
    const postOtpSection = document.getElementById('postOtpSection');

    if (formCard && statusCard) {
        formCard.style.display = 'none';
        statusCard.style.display = 'block';
    }

    // Cập nhật header cho bước OTP
    const headerTitle = statusCard ? statusCard.querySelector('.refund-card-title') : null;
    if (headerTitle) {
        headerTitle.textContent = 'Xác thực yêu cầu hoàn tiền';
    }

    const iconEl = statusCard ? statusCard.querySelector('.refund-card-icon') : null;
    if (iconEl) {
        iconEl.classList.remove('success');
    }

    if (otpSection && postOtpSection) {
        otpSection.style.display = 'block';
        postOtpSection.style.display = 'none';
    }

    const otpInput = document.getElementById('otpCode');
    if (otpInput) {
        otpInput.value = '';
        otpInput.focus();
    }
}

function generateOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function maskEmail(email) {
    if (!email || !email.includes('@')) return '';
    const [user, domain] = email.split('@');
    if (user.length <= 2) return `***@${domain}`;
    return `${user.slice(0, 2)}***@${domain}`;
}

function maskPhone(phone) {
    if (!phone) return '';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 4) return '';
    const last4 = digits.slice(-4);
    return `***${last4}`;
}

// Xử lý xác thực OTP
function handleOtpSubmit() {
    const otpInput = document.getElementById('otpCode');
    if (!otpInput) return;

    const value = otpInput.value.trim();
    if (value.length !== 6) {
        showToast('Vui lòng nhập đủ 6 số OTP.', 'error');
        return;
    }

    if (!currentOtp) {
        showToast('Phiên xác thực đã hết hạn. Vui lòng gửi lại yêu cầu.', 'error');
        return;
    }

    if (value !== currentOtp) {
        showToast('Mã OTP không đúng. Vui lòng thử lại.', 'error');
        return;
    }

    otpVerified = true;

    const otpSection = document.getElementById('otpSection');
    const postOtpSection = document.getElementById('postOtpSection');
    const statusCard = document.getElementById('refundStatusCard');

    if (otpSection && postOtpSection) {
        otpSection.style.display = 'none';
        postOtpSection.style.display = 'block';
    }

    const headerTitle = statusCard ? statusCard.querySelector('.refund-card-title') : null;
    if (headerTitle) {
        headerTitle.textContent = 'Mã hoàn tiền đã được gửi về ứng dụng ngân hàng';
    }

    const iconEl = statusCard ? statusCard.querySelector('.refund-card-icon') : null;
    if (iconEl) {
        iconEl.classList.add('success');
    }

    if (currentRefund) {
        displayRefundStatus(currentRefund);
    }

    showToast('Mã hoàn tiền đã được gửi về ứng dụng ngân hàng. Vui lòng truy cập ứng dụng để thực hiện kiểm tra.', 'success');
}

function handleResendOtp() {
    if (!currentRefund) return;
    currentOtp = generateOtp();

    showToast('Đã gửi lại mã OTP.', 'info');
}

// Display refund status
function displayRefundStatus(refund) {
    const container = document.getElementById('refundStatusInfo');

    if (container) {
        container.innerHTML = `
            <div class="refund-notice">
                Mã hoàn tiền đã được gửi về ứng dụng ngân hàng. Vui lòng truy cập ứng dụng để thực hiện kiểm tra.
            </div>
            <div class="refund-code">${refund.id}</div>
            <div class="refund-amount">
                Số tiền hoàn: <span>${refund.amount ? formatPrice(refund.amount) : 'Liên hệ xác nhận'}</span>
            </div>
        `;
    }

    // Generate and display voucher
    displayRefundVoucher(refund);
}

// Display refund voucher
function displayRefundVoucher(refund) {
    const container = document.getElementById('voucherBody');
    const createdDate = new Date(refund.createdAt).toLocaleDateString('vi-VN');
    const expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('vi-VN');

    const reasonLabels = {
        'change_schedule': 'Thay đổi kế hoạch',
        'medical': 'Lý do y tế',
        'family': 'Lý do gia đình',
        'flight_cancelled': 'Chuyến bay bị hủy',
        'delay': 'Chuyến bay bị chậm > 3 giờ',
        'duplicate': 'Đặt trùng vé',
        'wrong_booking': 'Đặt sai thông tin',
        'other': 'Lý do khác'
    };

    const bankNames = {
        'BIDV': 'BIDV - Ngân hàng TMCP Đầu tư và Phát triển Việt Nam',
        'VCB': 'Vietcombank - Ngân hàng TMCP Ngoại thương Việt Nam',
        'VTB': 'Vietinbank - Ngân hàng TMCP Công thương Việt Nam',
        'MB': 'MB Bank - Ngân hàng TMCP Quân đội',
        'TPB': 'TPBank - Ngân hàng TMCP Tiên Phong',
        'ACB': 'ACB - Ngân hàng TMCP Á Châu',
        'SHB': 'SHB - Ngân hàng TMCP Sài Gòn - Hà Nội',
        'OCB': 'OCB - Ngân hàng TMCP Phương Đông',
        'VPB': 'VPBank - Ngân hàng TMCP Việt Nam Thịnh Vượng',
        'TCB': 'Techcombank - Ngân hàng TMCP Kỹ thương Việt Nam',
        'Sacombank': 'Sacombank - Ngân hàng TMCP Sài Gòn Thương Tín',
        'other': 'Ngân hàng khác'
    };

    if (container) {
        container.innerHTML = `
            <div class="voucher-section-title">THÔNG TIN PHIẾU HOÀN TIỀN</div>
            <div class="voucher-info">
                <div class="voucher-row">
                    <div class="voucher-label">Mã đơn hoàn tiền</div>
                    <div class="voucher-value voucher-code">${refund.id}</div>
                </div>
                <div class="voucher-row">
                    <div class="voucher-label">Mã đặt vé</div>
                    <div class="voucher-value">${refund.bookingCode}</div>
                </div>
                <div class="voucher-row">
                    <div class="voucher-label">Ngày phát hành</div>
                    <div class="voucher-value">${createdDate}</div>
                </div>
                <div class="voucher-row">
                    <div class="voucher-label">Ngày hết hạn</div>
                    <div class="voucher-value">${expiryDate}</div>
                </div>
            </div>
            
            <div class="voucher-divider"></div>
            
            <div class="voucher-section-title">THÔNG TIN HÀNH KHÁCH</div>
            <div class="voucher-info">
                <div class="voucher-row">
                    <div class="voucher-label">Họ tên</div>
                    <div class="voucher-value">${refund.passengerName}</div>
                </div>
                <div class="voucher-row">
                    <div class="voucher-label">Số điện thoại</div>
                    <div class="voucher-value">${refund.passengerPhone}</div>
                </div>
                <div class="voucher-row">
                    <div class="voucher-label">Email</div>
                    <div class="voucher-value">${refund.bookingEmail}</div>
                </div>
                ${refund.flightNumber ? `
                <div class="voucher-row">
                    <div class="voucher-label">Số hiệu chuyến bay</div>
                    <div class="voucher-value">${refund.flightNumber}</div>
                </div>
                ` : ''}
                ${refund.departure || refund.destination ? `
                <div class="voucher-row">
                    <div class="voucher-label">Hành trình</div>
                    <div class="voucher-value">${refund.departure || '---'} → ${refund.destination || '---'}</div>
                </div>
                ` : ''}
            </div>
            
            <div class="voucher-divider"></div>
            
            <div class="voucher-section-title">THÔNG TIN HOÀN TIỀN</div>
            <div class="voucher-info">
                <div class="voucher-row highlight-row">
                    <div class="voucher-label">Số tiền hoàn</div>
                    <div class="voucher-value amount">${refund.amount ? formatPrice(refund.amount) : 'Liên hệ xác nhận'}</div>
                </div>
                <div class="voucher-row">
                    <div class="voucher-label">Lý do hoàn tiền</div>
                    <div class="voucher-value">${reasonLabels[refund.reason] || refund.reason}</div>
                </div>
                ${refund.otherReason ? `
                <div class="voucher-row">
                    <div class="voucher-label">Mô tả chi tiết</div>
                    <div class="voucher-value">${refund.otherReason}</div>
                </div>
                ` : ''}
            </div>
            
            <div class="voucher-divider"></div>
            
            <div class="voucher-section-title">THÔNG TIN TÀI KHOẢN NHẬN TIỀN</div>
            <div class="voucher-info">
                <div class="voucher-row">
                    <div class="voucher-label">Tên Ngân hàng</div>
                    <div class="voucher-value">${bankNames[refund.bank] || refund.bank}</div>
                </div>
                <div class="voucher-row">
                    <div class="voucher-label">Số tài khoản</div>
                    <div class="voucher-value">${refund.account}</div>
                </div>
                <div class="voucher-row">
                    <div class="voucher-label">Chủ tài khoản</div>
                    <div class="voucher-value">${refund.name}</div>
                </div>
            </div>
        `;
    }
}

// Initialize print voucher button
function initPrintVoucher() {
    const btn = document.getElementById('printVoucherBtn');

    if (btn) {
        btn.addEventListener('click', () => {
            const voucher = document.getElementById('refundVoucher');
            if (voucher) {
                const printWindow = window.open('', '_blank');
                if (printWindow) {
                    printWindow.document.write(`
                        <!DOCTYPE html>
                        <html lang="vi">
                        <head>
                            <link rel="preconnect" href="https://fonts.googleapis.com">
                            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                            <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700&display=swap" rel="stylesheet">
                            <title>In phiếu hoàn tiền - VNPAY</title>
                            <style>
                                * {
                                    margin: 0;
                                    padding: 0;
                                    box-sizing: border-box;
                                }
                                body {
                                    font-family: 'Montserrat', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                                    padding: 20px;
                                    color: #333;
                                    font-size: 14px;
                                    line-height: 1.5;
                                }
                                .print-voucher {
                                    max-width: 700px;
                                    margin: 0 auto;
                                    border: 2px solid #005BAA;
                                    border-radius: 8px;
                                    overflow: hidden;
                                }
                                .voucher-header {
                                    background: linear-gradient(135deg, #005BAA 0%, #004a8f 100%);
                                    color: white;
                                    padding: 30px;
                                    text-align: center;
                                }
                                .voucher-logo {
                                    margin-bottom: 15px;
                                }
                                .voucher-logo img {
                                    height: 50px;
                                }
                                .voucher-title {
                                    font-size: 24px;
                                    font-weight: bold;
                                    margin-bottom: 5px;
                                    letter-spacing: 2px;
                                }
                                .voucher-subtitle {
                                    font-size: 14px;
                                    opacity: 0.9;
                                }
                                .voucher-body {
                                    padding: 30px;
                                }
                                .voucher-section-title {
                                    font-size: 14px;
                                    font-weight: bold;
                                    color: #005BAA;
                                    text-transform: uppercase;
                                    letter-spacing: 1px;
                                    margin-bottom: 12px;
                                    padding-bottom: 8px;
                                    border-bottom: 2px solid #005BAA;
                                }
                                .voucher-info {
                                    margin-bottom: 20px;
                                }
                                .voucher-row {
                                    display: flex;
                                    justify-content: space-between;
                                    padding: 12px 0;
                                    border-bottom: 1px solid #eee;
                                }
                                .voucher-row:last-child {
                                    border-bottom: none;
                                }
                                .voucher-label {
                                    font-weight: 600;
                                    color: #666;
                                    font-size: 14px;
                                }
                                .voucher-value {
                                    font-weight: bold;
                                    color: #333;
                                    font-size: 14px;
                                }
                                .voucher-value.voucher-code {
                                    color: #005BAA;
                                    font-size: 16px;
                                }
                                .voucher-value.amount {
                                    color: #005BAA;
                                    font-size: 24px;
                                }
                                .highlight-row {
                                    background-color: #f0f9f4;
                                    margin: 0 -30px;
                                    padding: 12px 30px;
                                    border-radius: 8px;
                                }
                                .voucher-divider {
                                    height: 2px;
                                    background: linear-gradient(90deg, transparent, #005BAA, transparent);
                                    margin: 20px 0;
                                }
                                .voucher-footer {
                                    background: #f8f9fa;
                                    padding: 25px 30px;
                                    border-top: 1px solid #eee;
                                }
                                .voucher-note {
                                    font-size: 12px;
                                    color: #666;
                                    margin-bottom: 20px;
                                    text-align: center;
                                }
                                .voucher-note p {
                                    margin-bottom: 5px;
                                }
                                .voucher-signature {
                                    display: flex;
                                    justify-content: space-between;
                                    padding-top: 20px;
                                }
                                .signature-line {
                                    text-align: center;
                                    font-size: 12px;
                                    color: #999;
                                }
                                .signature-line::before {
                                    content: '';
                                    display: block;
                                    width: 150px;
                                    height: 1px;
                                    background: #ccc;
                                    margin-bottom: 10px;
                                }
                                @media print {
                                    body {
                                        padding: 0;
                                    }
                                    .print-voucher {
                                        border: none;
                                    }
                                }
                            </style>
                        </head>
                        <body>
                            ${voucher.outerHTML}
                        </body>
                        </html>
                    `);
                    printWindow.document.close();
                    printWindow.focus();
                    setTimeout(() => {
                        printWindow.print();
                        printWindow.close();
                    }, 500);
                }
            }
        });
    }
}

// Toast notification
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');

    const icons = {
        success: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
        error: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        info: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-icon">${icons[type]}</div>
        <div class="toast-message">${message}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Initialize everything
document.addEventListener('DOMContentLoaded', () => {
    initRefundForm();
    initRefundReason();
    initPrintVoucher();
    // OTP events
    const confirmBtn = document.getElementById('confirmOtpBtn');
    const resendBtn = document.getElementById('resendOtpBtn');
    const otpInput = document.getElementById('otpCode');

    if (confirmBtn) {
        confirmBtn.addEventListener('click', handleOtpSubmit);
    }

    if (otpInput) {
        otpInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                handleOtpSubmit();
            }
        });
    }

    if (resendBtn) {
        resendBtn.addEventListener('click', handleResendOtp);
    }
});
