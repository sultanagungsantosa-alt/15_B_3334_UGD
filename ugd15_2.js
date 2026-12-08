const NAMA = "Sultan Agung Santoso";
const NPM = "251713334";
const KELAS = "B";

class ServerTimeoutError extends Error {
  constructor(message) {
    super(message);
    this.name = "ServerTimeoutError";
  }
}

function kirimNilaiKePusat(npm, kelas, dataNilai, statusServer) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (statusServer === "OK") {
        resolve({
          pesan: "Sinkronisasi nilai sukses",
          mahasiswa: npm,
          kelas: kelas,
          data: dataNilai,
        });
      } else if (statusServer === "TIMEOUT") {
        reject(new ServerTimeoutError("Server pusat tidak merespons (Timeout)!"));
      } else {
        reject(new Error("Koneksi database pusat terputus!"));
      }
    }, 500);
  });
}

async function eksekusiSinkronisasi(npm, kelas, dataNilai, statusServer) {
  try {
    const hasil = await kirimNilaiKePusat(npm, kelas, dataNilai, statusServer);
    console.log(`[Kelas ${kelas} - ${npm}] ${JSON.stringify(hasil)}`);
  } catch (error) {
    if (error instanceof ServerTimeoutError) {
      console.warn(
        `[Kelas ${kelas} - ${npm}] [PERINGATAN LOKAL] ${error.message} (Silakan coba lagi nanti)`
      );
    } else {
      console.error(
        `[Kelas ${kelas} - ${npm}] [CRITICAL LOG] Error diteruskan ke Global Handler...`
      );
      throw error;
    }
  } finally {
    console.log(
      `[Kelas ${kelas} - ${npm}] [FINALLY] Menutup sesi koneksi database & membersihkan cache...`
    );
  }
}

async function main() {
  const dataNilai = { matkul: "PBO", nilai: "A" };
  console.log(`=== UJI COBA STUDI KASUS 2 (${NAMA} | ${NPM} | Kelas ${KELAS}) ===`);

  console.log("\n--- Skenario 1: TIMEOUT ---");
  await eksekusiSinkronisasi(NPM, KELAS, dataNilai, "TIMEOUT");

  console.log("\n--- Skenario 2: DB_DOWN ---");
  try {
    await eksekusiSinkronisasi(NPM, KELAS, dataNilai, "DB_DOWN");
  } catch (err) {
    console.error(`[Kelas ${KELAS} - ${NPM}] [GLOBAL HANDLER] Menangkap fatal error: ${err.message}`);
  }

  console.log("\n--- Skenario 3: OK ---");
  await eksekusiSinkronisasi(NPM, KELAS, dataNilai, "OK");
}

main();