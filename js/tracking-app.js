new Vue({
    el: '#app',
    data: {
        upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
        kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
        pengirimanList: [
            { kode: "REG", nama: "Reguler (3-5 hari)" },
            { kode: "EXP", nama: "Ekspres (1-2 hari)" }
        ],
        paket: [
            { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116","EKMA4115"], harga: 120000 },
            { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201","FISIP4001"], harga: 140000 }
        ],
        stok: [
            { kode: "EKMA4116", judul: "Pengantar Manajemen", harga: 65000 },
            { kode: "EKMA4115", judul: "Pengantar Akuntansi", harga: 60000 },
            { kode: "BIOL4201", judul: "Biologi Umum (Praktikum)", harga: 80000 },
            { kode: "FISIP4001", judul: "Dasar-Dasar Sosiologi", harga: 55000 }
        ],
        tracking: {
            "DO2025-0001": {
                nim: "123456789",
                nama: "Rina Wulandari",
                status: "Dalam Perjalanan",
                ekspedisi: "JNE Reguler (3-5 hari)",
                tanggalKirim: "2025-08-25",
                paket: "PAKET-UT-001",
                total: 120000,
                perjalanan: [
                    { waktu: "2025-08-25 10:12:20", keterangan: "Penerimaan di Loket: TANGSEL" },
                    { waktu: "2025-08-25 14:07:56", keterangan: "Tiba di Hub: JAKSEL" },
                    { waktu: "2025-08-26 08:44:01", keterangan: "Diteruskan ke Kantor Tujuan" }
                ]
            }
        },
        // Form states
        newDo: {
            nim: "",
            nama: "",
            ekspedisi: "",
            paketKode: "",
            tanggalKirim: "",
            total: 0
        },
        errors: {},
        toasts: []
    },
    computed: {
        // Computed property to automatically generate the next sequence DO Number
        nextDoNumber() {
            const year = new Date().getFullYear();
            let maxSeq = 0;
            
            Object.keys(this.tracking).forEach(key => {
                const parts = key.split('-');
                if (parts.length === 2) {
                    const seq = parseInt(parts[1], 10);
                    if (!isNaN(seq) && seq > maxSeq) {
                        maxSeq = seq;
                    }
                }
            });
            
            const nextSeq = maxSeq + 1;
            const paddedSeq = String(nextSeq).padStart(3, '0');
            return `DO${year}-${paddedSeq}`;
        },
        // Computed property to display courses inside the selected package dynamically
        selectedPackageDetails() {
            if (!this.newDo.paketKode) return null;
            
            // Find selected package
            const selectedPkg = this.paket.find(p => p.kode === this.newDo.paketKode);
            if (!selectedPkg) return null;
            
            // Resolve course names from their codes
            const courseDetails = selectedPkg.isi.map(code => {
                const course = this.stok.find(s => s.kode === code);
                return course ? `${code} - ${course.judul}` : code;
            });
            
            return {
                nama: selectedPkg.nama,
                courses: courseDetails,
                harga: selectedPkg.harga
            };
        }
    },
    watch: {
        // Watcher 1: Watch the package selection dropdown
        // Automatically updates total price and displays a toast notice
        'newDo.paketKode'(newVal) {
            if (newVal) {
                const selectedPkg = this.paket.find(p => p.kode === newVal);
                if (selectedPkg) {
                    this.newDo.total = selectedPkg.harga;
                    this.showToast(`Memilih paket: ${selectedPkg.nama}. Harga terisi otomatis.`, 'success');
                }
            } else {
                this.newDo.total = 0;
            }
        },

        // Watcher 2: Watch the NIM input for manual typing validation
        // Sanitizes input to digits only, and validates length
        'newDo.nim'(newVal) {
            // Remove non-digit characters
            const sanitized = newVal.replace(/\D/g, '');
            if (sanitized !== newVal) {
                this.newDo.nim = sanitized;
                this.showToast("NIM hanya boleh berisi angka!", "warning");
            }
            
            // Validate length
            if (sanitized && sanitized.length !== 9) {
                this.errors.nim = "NIM harus tepat 9 digit angka.";
            } else {
                this.$delete(this.errors, 'nim');
            }
        }
    },
    mounted() {
        // Set default shipping date to today
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        this.newDo.tanggalKirim = `${yyyy}-${mm}-${dd}`;
    },
    methods: {
        showToast(message, type = 'success') {
            const id = Date.now() + Math.random().toString(36).substr(2, 9);
            this.toasts.push({ id, message, type });
            setTimeout(() => {
                this.toasts = this.toasts.filter(t => t.id !== id);
            }, 4000);
        },
        validateForm() {
            this.errors = {};
            let isValid = true;

            if (!this.newDo.nim.trim()) {
                this.errors.nim = "NIM wajib diisi.";
                isValid = false;
            } else if (this.newDo.nim.length !== 9) {
                this.errors.nim = "NIM harus berisi 9 digit angka.";
                isValid = false;
            }

            if (!this.newDo.nama.trim()) {
                this.errors.nama = "Nama Penerima wajib diisi.";
                isValid = false;
            }

            if (!this.newDo.ekspedisi) {
                this.errors.ekspedisi = "Metode Ekspedisi wajib dipilih.";
                isValid = false;
            }

            if (!this.newDo.paketKode) {
                this.errors.paketKode = "Paket Bahan Ajar wajib dipilih.";
                isValid = false;
            }

            if (!this.newDo.tanggalKirim) {
                this.errors.tanggalKirim = "Tanggal pengiriman wajib diisi.";
                isValid = false;
            }

            return isValid;
        },
        submitDo() {
            if (this.validateForm()) {
                const nextDo = this.nextDoNumber;
                
                // Get current local time for timeline step
                const now = new Date();
                const timeStr = now.getFullYear() + '-' +
                    String(now.getMonth() + 1).padStart(2, '0') + '-' +
                    String(now.getDate()).padStart(2, '0') + ' ' +
                    String(now.getHours()).padStart(2, '0') + ':' +
                    String(now.getMinutes()).padStart(2, '0') + ':' +
                    String(now.getSeconds()).padStart(2, '0');

                // Create new DO entry
                const newEntry = {
                    nim: this.newDo.nim,
                    nama: this.newDo.nama,
                    status: "Penerimaan di Loket",
                    ekspedisi: this.newDo.ekspedisi,
                    tanggalKirim: this.newDo.tanggalKirim,
                    paket: this.newDo.paketKode,
                    total: this.newDo.total,
                    perjalanan: [
                        { waktu: timeStr, keterangan: "Penerimaan di Loket: UT PUSAT" }
                    ]
                };

                // Add to reactive tracking object
                this.$set(this.tracking, nextDo, newEntry);
                this.showToast(`DO baru ${nextDo} berhasil dibuat!`, 'success');

                // Clear input form (keep date defaulted to today)
                this.newDo.nim = "";
                this.newDo.nama = "";
                this.newDo.ekspedisi = "";
                this.newDo.paketKode = "";
                this.newDo.total = 0;
                
                const today = new Date();
                const yyyy = today.getFullYear();
                const mm = String(today.getMonth() + 1).padStart(2, '0');
                const dd = String(today.getDate()).padStart(2, '0');
                this.newDo.tanggalKirim = `${yyyy}-${mm}-${dd}`;
                
                this.errors = {};
            } else {
                this.showToast("Gagal membuat DO. Harap periksa kembali input Anda.", "warning");
            }
        },
        // Simulate travel updates for demonstration/rich experience
        simulateUpdate(doNumber) {
            const doItem = this.tracking[doNumber];
            if (!doItem) return;

            const stages = [
                "Tiba di Hub Transit Wilayah",
                "Diteruskan ke Kurir Pengirim",
                "Paket Sedang Diantar ke Alamat Tujuan",
                "Paket Berhasil Diterima oleh Mahasiswa"
            ];

            const currentStagesCount = doItem.perjalanan.length;
            if (currentStagesCount >= 5) {
                this.showToast(`DO ${doNumber} sudah sukses sampai di tujuan!`, 'success');
                return;
            }

            const nextStageIndex = currentStagesCount - 1; // 0-based
            const nextStageDesc = stages[nextStageIndex];
            
            const now = new Date();
            const timeStr = now.getFullYear() + '-' +
                String(now.getMonth() + 1).padStart(2, '0') + '-' +
                String(now.getDate()).padStart(2, '0') + ' ' +
                String(now.getHours()).padStart(2, '0') + ':' +
                String(now.getMinutes()).padStart(2, '0') + ':' +
                String(now.getSeconds()).padStart(2, '0');

            doItem.perjalanan.push({
                waktu: timeStr,
                keterangan: nextStageDesc
            });

            // Update status text
            if (currentStagesCount === 4) {
                doItem.status = "Diterima";
            } else {
                doItem.status = "Dalam Perjalanan";
            }

            this.showToast(`Simulasi: Status DO ${doNumber} diperbarui!`, 'success');
        }
    }
});
