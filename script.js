// Função para calcular CRC16-CCITT ll
function crc16ccitt(data) {
    const polynomial = 0x1021;
    let crc = 0xFFFF;
    for (let i = 0; i < data.length; i++) {
        crc ^= (data.charCodeAt(i) << 8);
        for (let j = 0; j < 8; j++) {
            if (crc & 0x8000) {
                crc = (crc << 1) ^ polynomial;
            } else {
                crc <<= 1;
            }
        }
    }
    crc &= 0xFFFF;
    return crc.toString(16).toUpperCase().padStart(4, '0');
}

// Função para gerar payload PIX
function generatePixPayload(pixKey, merchantName, merchantCity, amount, description) {
    let payload = "000201"; // Payload Format Indicator
    payload += "010211"; // Point of Initiation Method (static)

    // Merchant Account Information
    const pixKeyLength = pixKey.length.toString().padStart(2, '0');
    const merchantAccount = "0014BR.GOV.BCB.PIX01" + pixKeyLength + pixKey;
    const merchantAccountLength = merchantAccount.length.toString().padStart(2, '0');
    payload += "26" + merchantAccountLength + merchantAccount;

    payload += "520000"; // Merchant Category Code
    payload += "5303986"; // Transaction Currency (BRL)

    if (amount) {
        const amountStr = parseFloat(amount).toFixed(2);
        const amountLength = amountStr.length.toString().padStart(2, '0');
        payload += "54" + amountLength + amountStr;
    }

    payload += "5802BR"; // Country Code

    const merchantNameLength = merchantName.length.toString().padStart(2, '0');
    payload += "59" + merchantNameLength + merchantName;

    const merchantCityLength = merchantCity.length.toString().padStart(2, '0');
    payload += "60" + merchantCityLength + merchantCity;

    // Additional Data Field Template
    let additionalData = "0014BR.GOV.BCB.PIX";
    if (description) {
        const descLength = description.length.toString().padStart(2, '0');
        additionalData += "02" + descLength + description;
    }
    const additionalDataLength = additionalData.length.toString().padStart(2, '0');
    payload += "62" + additionalDataLength + additionalData;

    // CRC16
    const crc = crc16ccitt(payload + "6304");
    payload += "63" + "04" + crc;

    return payload;
}

// Event listener para o formulário
document.getElementById('pixForm').addEventListener('submit', function(event) {
    event.preventDefault();

    const pixKey = document.getElementById('pixKey').value;
    const merchantName = document.getElementById('merchantName').value;
    const merchantCity = document.getElementById('merchantCity').value;
    const amount = document.getElementById('amount').value;
    const description = document.getElementById('description').value;

    const payload = generatePixPayload(pixKey, merchantName, merchantCity, amount, description);

    // Gerar QR Code
    const qrCodeContainer = document.getElementById('qrCode');
    qrCodeContainer.innerHTML = '';
    new QRCode(qrCodeContainer, {
        text: payload,
        width: 256,
        height: 256,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });

    document.getElementById('qrCodeContainer').style.display = 'block';

    // Botão de download
    document.getElementById('downloadBtn').addEventListener('click', function() {
        const canvas = qrCodeContainer.querySelector('canvas');
        if (canvas) {
            const link = document.createElement('a');
            link.download = 'qrcode_pix.png';
            link.href = canvas.toDataURL();
            link.click();
        }
    });
});