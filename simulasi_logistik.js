const readline = require('readline');

class LogNode {
    constructor(akt) {
        this.aktivitas = akt;
        this.next = null;
    }
}

class Paket {
    constructor(r, a, t) {
        this.resi = r;
        this.asal = a;
        this.tujuan = t;
        this.headHistori = null;
        this.tailHistori = null;
        this.next = null;
    }

    tambahLog(aktivitasBaru) {
        const nodeBaru = new LogNode(aktivitasBaru);
        if (this.headHistori === null) {
            this.headHistori = this.tailHistori = nodeBaru;
        } else {
            this.tailHistori.next = nodeBaru;
            this.tailHistori = nodeBaru;
        }
    }
}

class QueueGudang {
    constructor() {
        this.front = null;
        this.rear = null;
    }

    enqueue(p) {
        p.next = null;
        if (this.rear === null) {
            this.front = this.rear = p;
        } else {
            this.rear.next = p;
            this.rear = p;
        }
    }

    dequeue() {
        if (this.front === null) return null;
        const temp = this.front;
        this.front = this.front.next;
        if (this.front === null) {
            this.rear = null;
        }
        return temp;
    }

    isEmpty() {
        return this.front === null;
    }
}

class Edge {
    constructor(t, j) {
        this.kotaTujuan = t;
        this.jarak = j;
        this.next = null;
    }
}

class VertexKota {
    constructor(nama) {
        this.namaKota = nama;
        this.antrean = new QueueGudang();
        this.ruteHead = null;
        this.nextKota = null;
    }
}

class PetaLogistik {
    constructor() {
        this.headPeta = null;
    }

    tambahKota(nama) {
        const kotaBaru = new VertexKota(nama);
        if (this.headPeta === null) {
            this.headPeta = kotaBaru;
        } else {
            let temp = this.headPeta;
            while (temp.nextKota !== null) {
                temp = temp.nextKota;
            }
            temp.nextKota = kotaBaru;
        }
    }

    cariKota(nama) {
        let temp = this.headPeta;
        while (temp !== null) {
            if (temp.namaKota === nama) return temp;
            temp = temp.nextKota;
        }
        return null;
    }

    tambahRute(asal, tujuan, jarak) {
        const kotaAsal = this.cariKota(asal);
        if (kotaAsal !== null) {
            const ruteBaru = new Edge(tujuan, jarak);
            if (kotaAsal.ruteHead === null) {
                kotaAsal.ruteHead = ruteBaru;
            } else {
                let temp = kotaAsal.ruteHead;
                while (temp.next !== null) {
                    temp = temp.next;
                }
                temp.next = ruteBaru;
            }
        }
    }

    registrasiPaket(resi, asal, tujuan) {
        const kotaAwal = this.cariKota(asal);
        if (kotaAwal === null) {
            console.log("Kota asal tidak ditemukan di peta!\n");
            return;
        }

        const paketBaru = new Paket(resi, asal, tujuan);
        paketBaru.tambahLog("Paket didaftarkan di " + asal + ". Menunggu pengiriman ke " + tujuan);

        kotaAwal.antrean.enqueue(paketBaru);
        console.log("[+] Paket " + resi + " masuk antrean gudang " + asal + ".\n");
    }

    prosesDispatch(namaKota) {
        const kota = this.cariKota(namaKota);
        if (kota === null || kota.antrean.isEmpty()) {
            console.log("Tidak ada paket yang perlu diproses di " + namaKota + ".\n");
            return;
        }

        const p = kota.antrean.dequeue();

        if (p.tujuan === namaKota) {
            p.tambahLog("Paket telah sampai di tujuan akhir (" + namaKota + ").");
            console.log("[!] Paket " + p.resi + " tiba di tujuan akhir!\n");
            return;
        }

        let rute = kota.ruteHead;
        let kotaBerikutnya = "";

        while (rute !== null) {
            if (rute.kotaTujuan === p.tujuan) {
                kotaBerikutnya = rute.kotaTujuan;
                break;
            }
            kotaBerikutnya = rute.kotaTujuan;
            rute = rute.next;
        }

        if (kotaBerikutnya !== "") {
            const hubTujuan = this.cariKota(kotaBerikutnya);
            p.tambahLog("Paket dikirim dari " + namaKota + " menuju " + kotaBerikutnya);
            hubTujuan.antrean.enqueue(p);
            console.log("[>] Paket " + p.resi + " berangkat dari " + namaKota + " ke " + kotaBerikutnya + ".\n");
        } else {
            console.log("[x] Rute buntu untuk paket " + p.resi + "\n");
        }
    }

    cekResi(resi) {
        let kota = this.headPeta;
        let target = null;

        while (kota !== null && target === null) {
            let temp = kota.antrean.front;
            while (temp !== null) {
                if (temp.resi === resi) {
                    target = temp;
                    break;
                }
                temp = temp.next;
            }
            kota = kota.nextKota;
        }

        if (target !== null) {
            console.log("\n=== HISTORI PERJALANAN PAKET (" + resi + ") ===");
            let log = target.headHistori;
            let step = 1;
            while (log !== null) {
                console.log((step++) + ". " + log.aktivitas);
                log = log.next;
            }
            console.log("=======================================\n");
        } else {
            console.log("Resi tidak ditemukan.\n");
        }
    }
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const sistem = new PetaLogistik();
sistem.tambahKota("Jakarta");
sistem.tambahKota("Bandung");
sistem.tambahKota("Sumedang");

sistem.tambahRute("Jakarta", "Bandung", 150);
sistem.tambahRute("Bandung", "Sumedang", 50);

function jalankanMenu() {
    console.log("\n--- SIMULASI LOGISTIK IN-MEMORY ---");
    console.log("1. Registrasi Paket Baru");
    console.log("2. Dispatch Paket (Jakarta -> Bandung)");
    console.log("3. Cek Histori Resi");
    console.log("0. Keluar");
    
    rl.question("Pilih menu: ", function(menu) {
        if (menu === '1') {
            rl.question("Input No Resi: ", function(resi) {
                rl.question("Kota Asal: ", function(asal) {
                    rl.question("Kota Tujuan: ", function(tujuan) {
                        sistem.registrasiPaket(resi, asal, tujuan);
                        jalankanMenu();
                    });
                });
            });
        } else if (menu === '2') {
            sistem.prosesDispatch("Jakarta");
            jalankanMenu();
        } else if (menu === '3') {
            rl.question("Input No Resi: ", function(resi) {
                sistem.cekResi(resi);
                jalankanMenu();
            });
        } else if (menu === '0') {
            rl.close();
        } else {
            jalankanMenu();
        }
    });
}

jalankanMenu();