/**
 * Chat Widget - VNPAY
 * Hỗ trợ khách hàng tự động 24/7
 */

(function() {
    'use strict';

    // Chat configuration
    const CHAT_CONFIG = {
        autoOpenDelay: 3000,
        typingDelay: 800,
        botResponseDelay: 1500
    };

    // Bot responses database
    const botResponses = {
        greeting: [
            "Xin chào! 👋 Tôi là trợ lý ảo của VNPAY. Rất vui được hỗ trợ bạn!",
            "Chào bạn! 💬 Tôi có thể giúp gì cho bạn hôm nay?",
            "Xin chào! ✈️ VNPAY xin chào bạn. Bạn cần hỗ trợ về đặt vé máy bay hay hoàn tiền?"
        ],
        default: [
            "Cảm ơn bạn đã liên hệ! Tôi đang xử lý yêu cầu của bạn. Bạn có thể chọn một trong các mục bên dưới để được hỗ trợ nhanh hơn nhé!",
            "Tôi hiểu. Bạn vui lòng chờ một chút trong khi tôi tìm thông tin cho bạn!",
            "Cảm ơn bạn! Tôi sẽ cố gắng hỗ trợ bạn tốt nhất có thể!"
        ],
        booking: {
            response: "Để đặt vé máy bay, bạn có thể:\n\n1. Truy cập trang Đặt vé của chúng tôi\n2. Chọn hành trình (điểm đi, điểm đến)\n3. Chọn ngày bay và số lượng hành khách\n4. Chọn chuyến bay phù hợp\n5. Điền thông tin và thanh toán\n\nBạn cần hỗ trợ cụ thể nào không?",
            quickReplies: ["Đặt vé ngay", "Hoàn tiền", "Liên hệ nhân viên"]
        },
        refund: {
            response: "Dịch vụ hoàn tiền của VNPAY:\n\n✓ Hoàn tiền nhanh chóng\n✓ Hỗ trợ tất cả các hãng bay (VietJet, Vietnam Airlines, Bamboo Airways...)\n✓ Quy trình đơn giản\n✓ Hỗ trợ 24/7\n\nBạn cần hoàn tiền vé máy bay? Vui lòng cung cấp mã đặt chỗ để được hỗ trợ!",
            quickReplies: ["Làm sao hoàn tiền?", "Đặt vé mới", "Kiểm tra hoàn tiền"]
        },
        contact: {
            response: "Bạn có thể liên hệ với VNPAY qua:\n\n📞 Điện thoại: 0336498888\n📧 Email: hotro@vnpay.vn\n🏠 Trụ sở: Tầng 8, số 22, phố Láng Hạ, Hà Nội\n\nThời gian hỗ trợ: 24/7",
            quickReplies: ["Gọi ngay", "Gửi email", "Quay lại menu"]
        },
        pricing: {
            response: "Giá vé máy bay tại VNPAY:\n\n- Giá vé VietJet: Từ 199.000đ (chưa bao gồm thuế)\n- Giá vé Vietnam Airlines: Từ 399.000đ (chưa bao gồm thuế)\n- Giá vé Bamboo Airways: Từ 299.000đ (chưa bao gồm thuế)\n\nGiá có thể thay đổi tùy thuộc vào thời điểm và hành trình. Bạn muốn đặt vé cho hành trình nào?",
            quickReplies: ["Đặt vé ngay", "So sánh giá", "Khuyến mãi hiện có"]
        },
        flightStatus: {
            response: "Để kiểm tra trạng thái chuyến bay, bạn cần cung cấp:\n\n1. Mã đặt chỗ (PNR)\n2. Ngày bay dự kiến\n\nHoặc bạn có thể kiểm tra trực tiếp trên website của hãng hàng không!",
            quickReplies: ["Kiểm tra ngay", "Mã đặt chỗ là gì?", "Quay lại"]
        },
        payment: {
            response: "VNPAY hỗ trợ nhiều phương thức thanh toán:\n\n✓ Thẻ ATM nội địa\n✓ Thẻ Visa/Mastercard\n✓ QR Code (VNPay, MoMo, ZaloPay)\n✓ Chuyển khoản ngân hàng\n\nThanh toán an toàn và bảo mật 100%!",
            quickReplies: ["Cách thanh toán", "Thanh toán thất bại", "Quay lại menu"]
        },
        goodbye: [
            "Cảm ơn bạn đã sử dụng dịch vụ của VNPAY! Chúc bạn một ngày tốt lành! ✈️",
            "Tạm biệt! Hy vọng tôi đã hỗ trợ được bạn. Hẹn gặp lại!",
            "Cảm ơn bạn! Nếu cần thêm hỗ trợ, đừng ngần ngại liên hệ lại nhé!"
        ],
        thanks: [
            "Không có gì! Rất vui được hỗ trợ bạn! 😊",
            "Cảm ơn bạn đã tin tưởng VNPAY!",
            "Không có chi! Còn gì cần hỗ trợ không?"
        ],
        unsure: [
            "Xin lỗi, tôi chưa hiểu rõ ý của bạn. Bạn có thể chọn một trong các mục dưới đây:",
            "Tôi có thể giúp bạn về:\n• Đặt vé máy bay\n• Hoàn tiền vé\n• Kiểm tra chuyến bay\n• Thanh toán\n• Liên hệ hỗ trợ"
        ]
    };

    // Keywords mapping
    const keywordMap = {
        booking: ['đặt vé', 'mua vé', 'book', 'vé máy bay', 'bay', 'đặt chỗ', 'chọn vé', 'tìm vé'],
        refund: ['hoàn tiền', 'hoàn vé', 'refund', 'hủy vé', 'hủy đặt', 'tiền', 'lại tiền'],
        contact: ['liên hệ', 'contact', 'gọi', 'số điện thoại', 'địa chỉ', 'email', 'hỗ trợ'],
        pricing: ['giá', 'price', 'bao nhiêu', 'tiền', 'chi phí', 'phí', 'ưu đãi', 'khuyến mãi', 'giảm'],
        flightStatus: ['trạng thái', 'status', 'chuyến bay', 'bay', 'giờ bay', 'delay', 'muộn'],
        payment: ['thanh toán', 'payment', 'trả tiền', 'visa', 'atm', 'qr', 'chuyển khoản'],
        thanks: ['cảm ơn', 'thank', 'thanks', 'tks', 'ok', 'okay'],
        goodbye: ['tạm biệt', 'bye', 'goodbye', 'end', 'kết thúc']
    };

    // Initialize chat widget
    function init() {
        createChatWidget();
        attachEventListeners();
    }

    // Create chat widget HTML
    function createChatWidget() {
        const chatWidget = document.createElement('div');
        chatWidget.id = 'chatWidget';
        chatWidget.className = 'chat-widget';
        chatWidget.innerHTML = `
            <div class="chat-header">
                <div class="chat-header-avatar">
                    <img src="https://stcd02206177151.cloud.edgevnpay.vn/assets/images/logo-icon/logo-primary.svg" alt="VNPAY Logo" style="width:28px;height:28px;object-fit:contain;">
                </div>
                <div class="chat-header-info">
                    <div class="chat-header-title">VNPAY Hỗ trợ</div>
                    <div class="chat-header-status">Online 24/7</div>
                </div>
                <button class="chat-header-close" aria-label="Đóng chat">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                </button>
            </div>
            <div class="chat-messages" id="chatMessages">
                <div class="chat-typing" id="chatTyping">
                    <div class="chat-message-avatar">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                        </svg>
                    </div>
                    <div class="chat-typing-dots">
                        <div class="chat-typing-dot"></div>
                        <div class="chat-typing-dot"></div>
                        <div class="chat-typing-dot"></div>
                    </div>
                </div>
            </div>
            <div class="chat-input-area">
                <div class="chat-input-wrapper">
                    <input type="text" class="chat-input" id="chatInput" placeholder="Nhập tin nhắn..." autocomplete="off">
                    <button class="chat-send-btn" id="chatSendBtn" aria-label="Gửi tin nhắn">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(chatWidget);

        // Create floating button
        const chatBtn = document.createElement('button');
        chatBtn.id = 'chatWidgetBtn';
        chatBtn.className = 'chat-widget-btn';
        chatBtn.setAttribute('aria-label', 'Mở chat hỗ trợ');
        chatBtn.innerHTML = `
            <span class="chat-icon-open">
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.17L4 17.17V4h16v12z"/>
                    <circle cx="12" cy="10" r="2.5"/>
                    <circle cx="8" cy="10" r="2.5"/>
                    <circle cx="16" cy="10" r="2.5"/>
                </svg>
            </span>
            <span class="chat-icon-close">
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                </svg>
            </span>
            <span class="chat-notification" id="chatNotification">0</span>
        `;

        document.body.appendChild(chatBtn);

        // Add welcome message
        setTimeout(() => {
            showGreeting();
        }, CHAT_CONFIG.autoOpenDelay);
    }

    // Attach event listeners
    function attachEventListeners() {
        const chatBtn = document.getElementById('chatWidgetBtn');
        const chatWidget = document.getElementById('chatWidget');
        const chatClose = document.querySelector('.chat-header-close');
        const chatInput = document.getElementById('chatInput');
        const chatSendBtn = document.getElementById('chatSendBtn');

        if (chatBtn) {
            chatBtn.addEventListener('click', toggleChat);
        }

        if (chatClose) {
            chatClose.addEventListener('click', closeChat);
        }

        if (chatInput) {
            chatInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                }
            });
        }

        if (chatSendBtn) {
            chatSendBtn.addEventListener('click', sendMessage);
        }
    }

    // Toggle chat widget
    function toggleChat() {
        const chatBtn = document.getElementById('chatWidgetBtn');
        const chatWidget = document.getElementById('chatWidget');

        if (chatBtn && chatWidget) {
            const isOpen = chatWidget.classList.contains('open');
            if (isOpen) {
                closeChat();
            } else {
                openChat();
            }
        }
    }

    // Open chat
    function openChat() {
        const chatBtn = document.getElementById('chatWidgetBtn');
        const chatWidget = document.getElementById('chatWidget');
        const chatNotification = document.getElementById('chatNotification');

        if (chatBtn && chatWidget) {
            chatBtn.classList.add('active');
            chatWidget.classList.add('open');

            // Hide notification
            if (chatNotification) {
                chatNotification.classList.remove('show');
            }

            // Focus input
            setTimeout(() => {
                const chatInput = document.getElementById('chatInput');
                if (chatInput) {
                    chatInput.focus();
                }
            }, 300);
        }
    }

    // Close chat
    function closeChat() {
        const chatBtn = document.getElementById('chatWidgetBtn');
        const chatWidget = document.getElementById('chatWidget');

        if (chatBtn && chatWidget) {
            chatBtn.classList.remove('active');
            chatWidget.classList.remove('open');
        }
    }

    // Show greeting message
    function showGreeting() {
        const messages = botResponses.greeting;
        const randomResponse = messages[Math.floor(Math.random() * messages.length)];
        addBotMessage(randomResponse, true);
    }

    // Send message
    function sendMessage() {
        const chatInput = document.getElementById('chatInput');
        if (!chatInput) return;

        const message = chatInput.value.trim();
        if (!message) return;

        // Add user message
        addUserMessage(message);
        chatInput.value = '';

        // Show typing indicator
        showTyping();

        // Get bot response
        setTimeout(() => {
            hideTyping();
            const response = getBotResponse(message);
            addBotMessage(response.text, false, response.quickReplies);
        }, CHAT_CONFIG.botResponseDelay);
    }

    // Add user message to chat
    function addUserMessage(text) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const time = getCurrentTime();
        const messageHTML = `
            <div class="chat-message user">
                <div class="chat-message-content">
                    <div class="chat-message-bubble">${escapeHtml(text)}</div>
                    <div class="chat-message-time">${time}</div>
                </div>
                <div class="chat-message-avatar">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                    </svg>
                </div>
            </div>
        `;

        insertMessage(messageHTML);
    }

    // Add bot message to chat
    function addBotMessage(text, isGreeting = false, quickReplies = null) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const time = getCurrentTime();
        let quickRepliesHTML = '';

        if (quickReplies && quickReplies.length > 0) {
            quickRepliesHTML = `
                <div class="chat-quick-replies">
                    ${quickReplies.map(reply => `<button class="chat-quick-reply" data-message="${escapeHtml(reply)}">${escapeHtml(reply)}</button>`).join('')}
                </div>
            `;
        }

        const messageHTML = `
            <div class="chat-message bot">
                <div class="chat-message-avatar">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                    </svg>
                </div>
                <div class="chat-message-content">
                    <div class="chat-message-bubble">${formatMessage(text)}${quickRepliesHTML}</div>
                    <div class="chat-message-time">${time}</div>
                </div>
            </div>
        `;

        insertMessage(messageHTML);

        // Add click listeners for quick replies
        if (quickReplies) {
            setTimeout(() => {
                const buttons = chatMessages.querySelectorAll('.chat-quick-reply');
                buttons.forEach(btn => {
                    btn.addEventListener('click', function() {
                        const msg = this.getAttribute('data-message');
                        const chatInput = document.getElementById('chatInput');
                        if (chatInput) {
                            chatInput.value = msg;
                            sendMessage();
                        }
                    });
                });
            }, 100);
        }
    }

    // Insert message into chat
    function insertMessage(html) {
        const chatMessages = document.getElementById('chatMessages');
        const chatTyping = document.getElementById('chatTyping');

        if (!chatMessages) return;

        if (chatTyping) {
            chatTyping.insertAdjacentHTML('beforebegin', html);
        } else {
            chatMessages.insertAdjacentHTML('beforeend', html);
        }

        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Show typing indicator
    function showTyping() {
        const chatTyping = document.getElementById('chatTyping');
        const chatMessages = document.getElementById('chatMessages');

        if (chatTyping && chatMessages) {
            chatTyping.classList.add('show');
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    // Hide typing indicator
    function hideTyping() {
        const chatTyping = document.getElementById('chatTyping');
        if (chatTyping) {
            chatTyping.classList.remove('show');
        }
    }

    // Get bot response based on user input
    function getBotResponse(message) {
        const lowerMessage = message.toLowerCase();

        // Check for keywords
        for (const [category, keywords] of Object.entries(keywordMap)) {
            for (const keyword of keywords) {
                if (lowerMessage.includes(keyword)) {
                    if (category === 'booking') return botResponses.booking;
                    if (category === 'refund') return botResponses.refund;
                    if (category === 'contact') return botResponses.contact;
                    if (category === 'pricing') return botResponses.pricing;
                    if (category === 'flightStatus') return botResponses.flightStatus;
                    if (category === 'payment') return botResponses.payment;
                    if (category === 'thanks') return { text: botResponses.thanks[Math.floor(Math.random() * botResponses.thanks.length)] };
                    if (category === 'goodbye') return { text: botResponses.goodbye[Math.floor(Math.random() * botResponses.goodbye.length)] };
                }
            }
        }

        // Default response
        return { text: botResponses.default[Math.floor(Math.random() * botResponses.default.length)] };
    }

    // Get current time
    function getCurrentTime() {
        const now = new Date();
        const hours = now.getHours().toString().padStart(2, '0');
        const minutes = now.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    }

    // Escape HTML
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Format message (convert newlines to <br>)
    function formatMessage(text) {
        return escapeHtml(text).replace(/\n/g, '<br>');
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
