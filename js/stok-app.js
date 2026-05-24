new Vue({
    el: '#app',
    data: {
        upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
        kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
        stok: [
            {
                kode: "EKMA4116",
                judul: "Pengantar Manajemen",
                kategori: "MK Wajib",
                upbjj: "Jakarta",
                lokasiRak: "R1-A3",
                harga: 65000,
                qty: 28,
                safety: 20,
                catatanHTML: "<em>Edisi 2024, cetak ulang</em>"
            },
            {
                kode: "EKMA4115",
                judul: "Pengantar Akuntansi",
                kategori: "MK Wajib",
                upbjj: "Jakarta",
                lokasiRak: "R1-A4",
                harga: 60000,
                qty: 7,
                safety: 15,
                catatanHTML: "<strong>Cover baru</strong>"
            },
            {
                kode: "BIOL4201",
                judul: "Biologi Umum (Praktikum)",
                kategori: "Praktikum",
                upbjj: "Surabaya",
                lokasiRak: "R3-B2",
                harga: 80000,
                qty: 12,
                safety: 10,
                catatanHTML: "Buku telah dibeli oleh mahasiswa"
            },
            {
                kode: "FISIP4001",
                judul: "Dasar-Dasar Sosiologi",
                kategori: "MK Pilihan",
                upbjj: "Makassar",
                lokasiRak: "R2-C1",
                harga: 55000,
                qty: 2,
                safety: 8,
                catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder"
            }
        ],
        filters: {
            upbjj: "",
            kategori: "",
            criticalOnly: false
        },
        sortKey: "judul", // 'judul', 'qty', 'harga'
        sortOrder: "asc", // 'asc', 'desc'
        newMaterial: {
            kode: "",
            judul: "",
            kategori: "",
            upbjj: "",
            lokasiRak: "",
            harga: "",
            qty: "",
            safety: "",
            catatanHTML: ""
        },
        editingId: null,
        editingQty: 0,
        editingSafety: 0,
        errors: {},
        toasts: []
    },
    computed: {
        // Cached computed property to filter materials without needless recalculations
        filteredStok() {
            return this.stok.filter(item => {
                // Filter by UT-Daerah (UPBJJ)
                if (this.filters.upbjj && item.upbjj !== this.filters.upbjj) {
                    return false;
                }
                // Filter by Kategori Mata Kuliah (Dependent Filter)
                if (this.filters.upbjj && this.filters.kategori && item.kategori !== this.filters.kategori) {
                    return false;
                }
                // Filter critical stock: quantity < safety stock OR quantity = 0
                if (this.filters.criticalOnly) {
                    const isLow = item.qty < item.safety;
                    const isZero = item.qty === 0;
                    if (!isLow && !isZero) {
                        return false;
                    }
                }
                return true;
            });
        },
        // Cached computed property to sort the filtered list
        sortedStok() {
            const list = [...this.filteredStok];
            const key = this.sortKey;
            const order = this.sortOrder;

            list.sort((a, b) => {
                let valA = a[key];
                let valB = b[key];

                // Convert to lowercase if sorting by string
                if (typeof valA === 'string') {
                    valA = valA.toLowerCase();
                    valB = valB.toLowerCase();
                }

                if (valA < valB) return order === 'asc' ? -1 : 1;
                if (valA > valB) return order === 'asc' ? 1 : -1;
                return 0;
            });
            return list;
        }
    },
    watch: {
        // Watcher 1: Watch the UT-Daerah filter
        // If changed, reset the dependent Kategori filter, and display a notification toast
        'filters.upbjj'(newVal, oldVal) {
            if (!newVal) {
                this.filters.kategori = "";
            } else {
                this.showToast(`Memfilter wilayah: UT ${newVal}`, 'success');
            }
        },

        // Watcher 2: Deep watch the stock array to track quantity adjustments
        // If stock level drops below critical limits or reaches 0, trigger a system alert toast
        stok: {
            deep: true,
            handler(newStok, oldStok) {
                // Find items that are critical or empty to notify users
                newStok.forEach(item => {
                    if (item.qty === 0) {
                        // Check if we haven't already toasted this just now (debounce / check logic)
                        this.triggerCriticalWarning(item, 'Habis');
                    } else if (item.qty < item.safety) {
                        this.triggerCriticalWarning(item, 'Menipis');
                    }
                });
            }
        }
    },
    methods: {
        // Display toast alerts
        showToast(message, type = 'success') {
            const id = Date.now() + Math.random().toString(36).substr(2, 9);
            this.toasts.push({ id, message, type });
            setTimeout(() => {
                this.toasts = this.toasts.filter(t => t.id !== id);
            }, 4000);
        },
        triggerCriticalWarning(item, state) {
            // Check if this item warning was recently displayed to prevent spamming
            const toastMessage = state === 'Habis' 
                ? `PERINGATAN KRITIS: Stok ${item.judul} (${item.kode}) KOSONG!` 
                : `Peringatan: Stok ${item.judul} (${item.kode}) menipis di bawah safety limit (${item.qty}/${item.safety})`;
            
            // Avoid duplicate toasts for the same item in the list
            const alreadyShowing = this.toasts.some(t => t.message === toastMessage);
            if (!alreadyShowing) {
                this.showToast(toastMessage, 'warning');
            }
        },
        // Check stock level state for CSS/HTML rendering
        getStockStatus(item) {
            if (item.qty === 0) return 'Kosong';
            if (item.qty < item.safety) return 'Menipis';
            return 'Aman';
        },
        // Sort setting toggle
        setSort(key) {
            if (this.sortKey === key) {
                this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
            } else {
                this.sortKey = key;
                this.sortOrder = 'asc';
            }
        },
        // Reset all filters
        resetFilters() {
            this.filters.upbjj = "";
            this.filters.kategori = "";
            this.filters.criticalOnly = false;
            this.sortKey = "judul";
            this.sortOrder = "asc";
            this.showToast("Filter berhasil di-reset", "success");
        },
        // Inline Edit Methods
        startEdit(item) {
            this.editingId = item.kode;
            this.editingQty = item.qty;
            this.editingSafety = item.safety;
        },
        saveEdit(item) {
            if (this.editingQty === '' || this.editingQty < 0) {
                this.showToast("Kuantitas stok tidak valid!", "warning");
                return;
            }
            if (this.editingSafety === '' || this.editingSafety < 0) {
                this.showToast("Safety stock tidak valid!", "warning");
                return;
            }
            
            // Save values
            item.qty = parseInt(this.editingQty, 10);
            item.safety = parseInt(this.editingSafety, 10);
            
            this.editingId = null;
            this.showToast(`Stok ${item.judul} berhasil diperbarui.`, 'success');
        },
        cancelEdit() {
            this.editingId = null;
        },
        // Add new materials
        validateForm() {
            this.errors = {};
            let isValid = true;

            if (!this.newMaterial.kode.trim()) {
                this.errors.kode = "Kode Mata Kuliah wajib diisi.";
                isValid = false;
            } else {
                // Check for duplicate codes
                const duplicate = this.stok.some(item => item.kode.toLowerCase() === this.newMaterial.kode.trim().toLowerCase());
                if (duplicate) {
                    this.errors.kode = "Kode Mata Kuliah sudah terdaftar.";
                    isValid = false;
                }
            }

            if (!this.newMaterial.judul.trim()) {
                this.errors.judul = "Nama Mata Kuliah wajib diisi.";
                isValid = false;
            }

            if (!this.newMaterial.kategori) {
                this.errors.kategori = "Kategori wajib dipilih.";
                isValid = false;
            }

            if (!this.newMaterial.upbjj) {
                this.errors.upbjj = "UT-Daerah wajib dipilih.";
                isValid = false;
            }

            if (!this.newMaterial.lokasiRak.trim()) {
                this.errors.lokasiRak = "Lokasi Rak wajib diisi.";
                isValid = false;
            }

            if (this.newMaterial.harga === '' || this.newMaterial.harga < 0) {
                this.errors.harga = "Harga tidak boleh kosong atau negatif.";
                isValid = false;
            }

            if (this.newMaterial.qty === '' || this.newMaterial.qty < 0) {
                this.errors.qty = "Jumlah stok tidak boleh kosong atau negatif.";
                isValid = false;
            }

            if (this.newMaterial.safety === '' || this.newMaterial.safety < 0) {
                this.errors.safety = "Safety stock tidak boleh kosong atau negatif.";
                isValid = false;
            }

            return isValid;
        },
        addNewMaterial() {
            if (this.validateForm()) {
                const newItem = {
                    kode: this.newMaterial.kode.trim().toUpperCase(),
                    judul: this.newMaterial.judul.trim(),
                    kategori: this.newMaterial.kategori,
                    upbjj: this.newMaterial.upbjj,
                    lokasiRak: this.newMaterial.lokasiRak.trim().toUpperCase(),
                    harga: parseInt(this.newMaterial.harga, 10),
                    qty: parseInt(this.newMaterial.qty, 10),
                    safety: parseInt(this.newMaterial.safety, 10),
                    catatanHTML: this.newMaterial.catatanHTML.trim() || "-"
                };

                this.stok.push(newItem);
                this.showToast(`Bahan ajar ${newItem.judul} berhasil ditambahkan!`, 'success');

                // Clear Form
                this.newMaterial = {
                    kode: "",
                    judul: "",
                    kategori: "",
                    upbjj: "",
                    lokasiRak: "",
                    harga: "",
                    qty: "",
                    safety: "",
                    catatanHTML: ""
                };
                this.errors = {};
            } else {
                this.showToast("Gagal menambahkan data. Periksa input Anda.", "warning");
            }
        }
    }
});
