// Booking Page JavaScript

// Global state
const bookingState = {
    currentStep: 1,
    searchData: {},
    selectedFlight: null,
    selectedReturnFlight: null,
    passengers: [],
    baggage: 0,
    contactInfo: {},
    paymentMethod: 'atm',
    bookingCode: ''
};

// Airline data
const airlines = {
    VietJet: { code: 'VJ', name: 'VietJet Air', logo: 'VJ' },
    VietnamAirlines: { code: 'VN', name: 'Vietnam Airlines', logo: 'VN' },
    BambooAirways: { code: 'QH', name: 'Bamboo Airways', logo: 'QH' }
};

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

// Generate mock flight data
function generateFlights(departure, destination, date, count = 5) {
    const flights = [];
    const airlineKeys = Object.keys(airlines);

    for (let i = 0; i < count; i++) {
        const airlineKey = airlineKeys[Math.floor(Math.random() * airlineKeys.length)];
        const airline = airlines[airlineKey];

        const departureHour = 6 + Math.floor(Math.random() * 14);
        const departureMinute = Math.random() > 0.5 ? '00' : '30';
        const duration = 1.5 + Math.random() * 1.5;
        const arrivalHour = Math.floor(departureHour + duration);
        const arrivalMinute = Math.round((departureHour + duration - Math.floor(departureHour + duration)) * 60);

        const basePrice = 500000 + Math.floor(Math.random() * 1500000);
        const price = Math.round(basePrice / 1000) * 1000;

        flights.push({
            id: `${airline.code}${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
            airline: airline,
            departure: {
                time: `${String(departureHour).padStart(2, '0')}:${departureMinute}`,
                airport: departure,
                city: airports[departure].city
            },
            arrival: {
                time: `${String(arrivalHour % 24).padStart(2, '0')}:${String(arrivalMinute).padStart(2, '0')}`,
                airport: destination,
                city: airports[destination].city
            },
            duration: `${Math.floor(duration)}h ${Math.round((duration % 1) * 60)}p`,
            price: price,
            availableSeats: 20 + Math.floor(Math.random() * 80),
            class: 'economy'
        });
    }

    return flights.sort((a, b) => a.price - b.price);
}

// Format price to VND
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0
    }).format(price);
}

// Show step
function showStep(step) {
    bookingState.currentStep = step;

    document.querySelectorAll('.booking-step').forEach(el => {
        el.classList.remove('active');
    });
    document.getElementById(`step${step}`).classList.add('active');

    document.querySelectorAll('.progress-step').forEach((el, index) => {
        el.classList.remove('active', 'completed');
        if (index + 1 < step) {
            el.classList.add('completed');
        } else if (index + 1 === step) {
            el.classList.add('active');
        }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Initialize trip type toggle
function initTripType() {
    const tripTypeRadios = document.querySelectorAll('input[name="tripType"]');
    const returnDateGroup = document.getElementById('returnDateGroup');

    tripTypeRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'oneway') {
                returnDateGroup.style.opacity = '0.5';
                returnDateGroup.querySelector('input').removeAttribute('required');
            } else {
                returnDateGroup.style.opacity = '1';
                returnDateGroup.querySelector('input').setAttribute('required', 'required');
            }
        });
    });
}

// Initialize swap locations button
function initSwapLocations() {
    const swapBtn = document.getElementById('swapLocations');
    const departure = document.getElementById('departure');
    const destination = document.getElementById('destination');

    swapBtn.addEventListener('click', () => {
        const temp = departure.value;
        departure.value = destination.value;
        destination.value = temp;
    });
}

// Initialize date inputs
function initDateInputs() {
    const departureDate = document.getElementById('departureDate');
    const returnDate = document.getElementById('returnDate');

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    departureDate.min = today.toISOString().split('T')[0];
    departureDate.value = tomorrow.toISOString().split('T')[0];

    returnDate.min = tomorrow.toISOString().split('T')[0];
    returnDate.value = new Date(tomorrow.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
}

// Handle search form submission
function initSearchForm() {
    const form = document.getElementById('flightSearchForm');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const departure = document.getElementById('departure').value;
        const destination = document.getElementById('destination').value;
        const departureDate = document.getElementById('departureDate').value;
        const returnDate = document.getElementById('returnDate').value;
        const passengers = parseInt(document.getElementById('passengers').value);
        const travelClass = document.getElementById('class').value;
        const tripType = document.querySelector('input[name="tripType"]:checked').value;

        if (departure === destination) {
            showToast('Điểm đi và điểm đến không được trùng nhau!', 'error');
            return;
        }

        if (tripType === 'roundtrip' && !returnDate) {
            showToast('Vui lòng chọn ngày về!', 'error');
            return;
        }

        bookingState.searchData = {
            departure,
            destination,
            departureDate,
            returnDate,
            passengers,
            travelClass,
            tripType
        };

        displayFlightResults();
        showStep(2);
    });
}

// Display flight results
function displayFlightResults() {
    const container = document.getElementById('flightResults');
    const { departure, destination, departureDate, passengers } = bookingState.searchData;

    const outboundFlights = generateFlights(departure, destination, departureDate, 6);

    let html = `
        <h3 style="margin-bottom: 20px; font-size: 1.125rem; color: var(--text-dark);">
            Chuyến bay đi: ${airports[departure].city} → ${airports[destination].city}
        </h3>
    `;

    outboundFlights.forEach((flight, index) => {
        html += `
            <div class="flight-card" data-flight-id="${flight.id}" data-index="${index}">
                <div class="flight-header">
                    <div class="airline-info">
                        <div class="airline-logo">${flight.airline.logo}</div>
                        <div>
                            <div class="airline-name">${flight.airline.name}</div>
                            <div style="font-size: 0.75rem; color: var(--text-light);">${flight.id}</div>
                        </div>
                    </div>
                    <div class="flight-price">${formatPrice(flight.price)}</div>
                </div>
                <div class="flight-route">
                    <div class="route-point">
                        <div class="route-time">${flight.departure.time}</div>
                        <div class="route-city">${flight.departure.airport}</div>
                    </div>
                    <div class="route-duration">
                        <div class="duration-line"></div>
                        <div class="duration-time">${flight.duration}</div>
                    </div>
                    <div class="route-point">
                        <div class="route-time">${flight.arrival.time}</div>
                        <div class="route-city">${flight.arrival.airport}</div>
                    </div>
                </div>
                <div class="flight-details">
                    <div class="detail-item">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                            <line x1="16" y1="2" x2="16" y2="6"/>
                            <line x1="8" y1="2" x2="8" y2="6"/>
                        </svg>
                        <span>${departureDate}</span>
                    </div>
                    <div class="detail-item">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                            <circle cx="9" cy="7" r="4"/>
                        </svg>
                        <span>${passengers} hành khách</span>
                    </div>
                    <div class="detail-item">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="3" width="18" height="18" rx="2"/>
                            <path d="M3 9h18"/>
                        </svg>
                        <span>${flight.availableSeats} chỗ</span>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;

    // Add click handlers
    document.querySelectorAll('.flight-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.flight-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');

            const index = parseInt(card.dataset.index);
            bookingState.selectedFlight = outboundFlights[index];

            document.getElementById('continueToStep3').disabled = false;
        });
    });
}

// Initialize passenger form
function initPassengerForm() {
    const container = document.getElementById('passengersContainer');
    const { passengers } = bookingState.searchData;

    let html = '';

    for (let i = 0; i < passengers; i++) {
        html += `
            <div class="passenger-card">
                <div class="passenger-header">
                    <span class="passenger-title">Hành khách ${i + 1}</span>
                    <span class="passenger-number">${i === 0 ? 'Người lớn' : 'Người lớn'}</span>
                </div>
                <div class="passenger-fields">
                    <div class="form-group">
                        <label for="passenger${i}Title">Danh xưng *</label>
                        <select id="passenger${i}Title" name="passenger${i}Title" required>
                            <option value="">Chọn</option>
                            <option value="Mr">Ông</option>
                            <option value="Ms">Bà</option>
                            <option value="Mrs">Cô</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="passenger${i}FirstName">Họ *</label>
                        <input type="text" id="passenger${i}FirstName" name="passenger${i}FirstName" required placeholder="Nguyễn">
                    </div>
                    <div class="form-group">
                        <label for="passenger${i}LastName">Tên *</label>
                        <input type="text" id="passenger${i}LastName" name="passenger${i}LastName" required placeholder="Văn A">
                    </div>
                    <div class="form-group">
                        <label for="passenger${i}Gender">Giới tính *</label>
                        <select id="passenger${i}Gender" name="passenger${i}Gender" required>
                            <option value="">Chọn</option>
                            <option value="male">Nam</option>
                            <option value="female">Nữ</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="passenger${i}Dob">Ngày sinh *</label>
                        <input type="date" id="passenger${i}Dob" name="passenger${i}Dob" required>
                    </div>
                    <div class="form-group">
                        <label for="passenger${i}DocType">Loại giấy tờ *</label>
                        <select id="passenger${i}DocType" name="passenger${i}DocType" required>
                            <option value="">Chọn</option>
                            <option value="CMND">CMND</option>
                            <option value="CCCD">CCCD</option>
                            <option value="Passport">Hộ chiếu</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="passenger${i}DocNumber">Số giấy tờ *</label>
                        <input type="text" id="passenger${i}DocNumber" name="passenger${i}DocNumber" required placeholder="012345678">
                    </div>
                    <div class="form-group">
                        <label for="passenger${i}Phone">Số điện thoại</label>
                        <input type="tel" id="passenger${i}Phone" name="passenger${i}Phone" placeholder="0912 345 678">
                    </div>
                    <div class="form-group">
                        <label for="passenger${i}Email">Email</label>
                        <input type="email" id="passenger${i}Email" name="passenger${i}Email" placeholder="email@example.com">
                    </div>
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}

// Initialize payment method toggle
function initPaymentMethod() {
    const paymentOptions = document.querySelectorAll('input[name="paymentMethod"]');
    const cardInputs = document.getElementById('cardInputs');

    paymentOptions.forEach(option => {
        option.addEventListener('change', () => {
            bookingState.paymentMethod = option.value;

            if (option.value === 'visa' || option.value === 'atm') {
                cardInputs.classList.add('active');
            } else {
                cardInputs.classList.remove('active');
            }
        });
    });

    // Initialize card number formatting
    const cardNumber = document.getElementById('cardNumber');
    if (cardNumber) {
        cardNumber.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '');
            let formatted = value.match(/.{1,4}/g)?.join(' ') || '';
            e.target.value = formatted;
        });
    }

    // Initialize expiry date formatting
    const cardExpiry = document.getElementById('cardExpiry');
    if (cardExpiry) {
        cardExpiry.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2);
            }
            e.target.value = value;
        });
    }
}

// Update booking summary
function updateSummary() {
    const container = document.getElementById('summaryContent');
    const { departure, destination, departureDate, returnDate, passengers, travelClass } = bookingState.searchData;
    const flight = bookingState.selectedFlight;

    if (!flight) return;

    const baggage = parseInt(document.querySelector('input[name="baggage"]:checked').value);
    const baggagePrice = baggage === 0 ? 0 : baggage * 10000;
    const flightPrice = flight.price * passengers;
    const total = flightPrice + baggagePrice;

    container.innerHTML = `
        <div class="summary-item">
            <span class="summary-label">Chuyến bay</span>
            <span class="summary-value">${airports[departure].city} → ${airports[destination].city}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Ngày đi</span>
            <span class="summary-value">${departureDate}</span>
        </div>
        ${returnDate ? `
        <div class="summary-item">
            <span class="summary-label">Ngày về</span>
            <span class="summary-value">${returnDate}</span>
        </div>
        ` : ''}
        <div class="summary-item">
            <span class="summary-label">Hành khách</span>
            <span class="summary-value">${passengers} người</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Giá vé</span>
            <span class="summary-value">${formatPrice(flightPrice)}</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Hành lý</span>
            <span class="summary-value">${baggage === 0 ? 'Miễn phí' : baggage + ' kg (+' + formatPrice(baggagePrice) + ')'}</span>
        </div>
        <div class="summary-item summary-total">
            <span class="summary-label">Tổng cộng</span>
            <span class="summary-value">${formatPrice(total)}</span>
        </div>
    `;
}

// Generate booking code
function generateBookingCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = 'VN';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// Show confirmation
function showConfirmation() {
    const container = document.getElementById('ticketDetails');
    const { departure, destination, departureDate, passengers } = bookingState.searchData;
    const flight = bookingState.selectedFlight;

    bookingState.bookingCode = generateBookingCode();

    container.innerHTML = `
        <div class="ticket-header">
            <div class="ticket-code">${bookingState.bookingCode}</div>
            <div class="ticket-status">Đã thanh toán</div>
        </div>
        <div class="ticket-route">
            <div class="ticket-point">
                <div class="ticket-time">${flight.departure.time}</div>
                <div class="ticket-city">${airports[departure].city} (${departure})</div>
            </div>
            <div class="ticket-arrow">→</div>
            <div class="ticket-point">
                <div class="ticket-time">${flight.arrival.time}</div>
                <div class="ticket-city">${airports[destination].city} (${destination})</div>
            </div>
        </div>
        <div class="ticket-info-grid">
            <div class="ticket-info-item">
                <span class="ticket-info-label">Hãng bay</span>
                <span class="ticket-info-value">${flight.airline.name}</span>
            </div>
            <div class="ticket-info-item">
                <span class="ticket-info-label">Ngày bay</span>
                <span class="ticket-info-value">${departureDate}</span>
            </div>
            <div class="ticket-info-item">
                <span class="ticket-info-label">Hành khách</span>
                <span class="ticket-info-value">${passengers} người</span>
            </div>
            <div class="ticket-info-item">
                <span class="ticket-info-label">Hành lý</span>
                <span class="ticket-info-value">${bookingState.baggage === 0 ? '7kg xách tay' : bookingState.baggage + 'kg'}</span>
            </div>
            <div class="ticket-info-item">
                <span class="ticket-info-label">Mã chuyến bay</span>
                <span class="ticket-info-value">${flight.id}</span>
            </div>
            <div class="ticket-info-item">
                <span class="ticket-info-label">Thời gian bay</span>
                <span class="ticket-info-value">${flight.duration}</span>
            </div>
        </div>
    `;

    // Save to localStorage for profile page
    const bookings = JSON.parse(localStorage.getItem('vnpay_bookings') || '[]');
    bookings.push({
        code: bookingState.bookingCode,
        flight: flight,
        searchData: bookingState.searchData,
        baggage: bookingState.baggage,
        contactInfo: bookingState.contactInfo,
        status: 'confirmed',
        createdAt: new Date().toISOString()
    });
    localStorage.setItem('vnpay_bookings', JSON.stringify(bookings));

    showStep(5);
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

// Initialize navigation buttons
function initNavigationButtons() {
    document.getElementById('backToStep1').addEventListener('click', () => showStep(1));
    document.getElementById('backToStep2').addEventListener('click', () => showStep(2));
    document.getElementById('backToStep3').addEventListener('click', () => showStep(3));

    document.getElementById('continueToStep3').addEventListener('click', () => {
        initPassengerForm();
        showStep(3);
    });

    document.getElementById('passengerForm').addEventListener('submit', (e) => {
        e.preventDefault();

        const contactName = document.getElementById('contactName').value;
        const contactPhone = document.getElementById('contactPhone').value;
        const contactEmail = document.getElementById('contactEmail').value;

        if (!contactName || !contactPhone || !contactEmail) {
            showToast('Vui lòng điền đầy đủ thông tin liên hệ!', 'error');
            return;
        }

        bookingState.contactInfo = { contactName, contactPhone, contactEmail };
        bookingState.baggage = parseInt(document.querySelector('input[name="baggage"]:checked').value);

        updateSummary();
        showStep(4);
    });

    document.getElementById('confirmPayment').addEventListener('click', () => {
        showToast('Đang xử lý thanh toán...', 'info');

        setTimeout(() => {
            showToast('Thanh toán thành công!', 'success');
            showConfirmation();
        }, 2000);
    });

    document.getElementById('printTicket').addEventListener('click', () => {
        window.print();
    });
}

// Initialize everything
document.addEventListener('DOMContentLoaded', () => {
    initTripType();
    initSwapLocations();
    initDateInputs();
    initSearchForm();
    initPaymentMethod();
    initNavigationButtons();
});
