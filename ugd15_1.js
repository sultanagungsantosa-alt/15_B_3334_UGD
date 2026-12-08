const NAMA = "Sultan Agung Santoso";
const NPM = "251713334";
const KELAS = "B";

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}

class PaymentRejectedError extends Error {
  constructor(message) {
    super(message);
    this.name = "PaymentRejectedError";
  }
}

function prosesPembayaran(npm, kelas, dataJSON, saldoDompet) {
  try {
    const data = JSON.parse(dataJSON);

    if (!data || typeof data.nominal !== "number" || data.nominal <= 0) {
      throw new ValidationError("Nominal transaksi tidak valid!");
    }

    if (data.nominal > saldoDompet) {
      throw new PaymentRejectedError("Saldo dompet tidak mencukupi untuk pembayaran!");
    }

    console.log(
      `[Kelas ${kelas} - ${npm}] Pembayaran Rp ${data.nominal} untuk ${data.tujuan} BERHASIL! Sisa saldo: Rp ${saldoDompet - data.nominal}`
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error(`[Kelas ${kelas} - ${npm}] [SYNTAX ERROR] Format JSON transaksi rusak!`);
    } else if (error instanceof ValidationError) {
      console.error(`[Kelas ${kelas} - ${npm}] [VALIDATION ERROR] ${error.message}`);
    } else if (error instanceof PaymentRejectedError) {
      console.error(`[Kelas ${kelas} - ${npm}] [PAYMENT REJECTED] ${error.message}`);
    } else {
      console.error(`[Kelas ${kelas} - ${npm}] [UNKNOWN ERROR] ${error.message}`);
    }
  }
}

console.log(`=== UJI COBA STUDI KASUS 1 (${NAMA} | ${NPM} | Kelas ${KELAS}) ===`);
prosesPembayaran(NPM, KELAS, '{ "tujuan": "Listrik", "nominal": ', 500000);
prosesPembayaran(NPM, KELAS, '{"tujuan": "Internet", "nominal": -50000}', 500000);
prosesPembayaran(NPM, KELAS, '{"tujuan": "Laptop", "nominal": 1500000}', 500000);
prosesPembayaran(NPM, KELAS, '{"tujuan": "Paket Data", "nominal": 100000}', 500000);